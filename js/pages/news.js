"use strict";
/**
 * @file Renders the news from `data/news.md`.
 *
 * On the start page (`#newsLatest`) only the most recent single entry is shown
 * as a card linking to all news. On `news.html` (`#newsList`) every entry is
 * listed, newest first.
 */
(function () {
  const NEWS_FILE = "data/news.md";
  const TYP = { neu: "Neu", update: "Update", info: "Info" };

  const latestBox = document.getElementById("newsLatest");
  const fullList = document.getElementById("newsList");
  if (!latestBox && !fullList) return;

  /** Escaped HTML-Sonderzeichen für die Ausgabe. */
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Inline-Markdown: erst HTML escapen, dann **fett** und [Text](url)
  /** Formatiert einfaches Inline-Markdown (fett, Links) nach HTML. */
  const inline = (s) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

  /**
   * Formats an ISO date (`YYYY-MM-DD`) as a German long date.
   *
   * The date is built from its parts so the output does not depend on the
   * browser timezone.
   *
   * @param {string} iso ISO date string.
   * @returns {string} Formatted date or the original value.
   */
  const fmt = (iso) => {
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.toLocaleDateString("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  /**
   * Parses the Markdown structure of `data/news.md`.
   *
   * The parser expects sections headed with `## <datum> | <titel>`.
   * Bullets in the following text blocks are read as `[type] text`.
   *
   * @param {string} md Raw Markdown content.
   * @returns {Array<{datum:string, titel:string, punkte:Array<{typ:string, html:string}>}>} Parsed news sections.
   */
  function parse(md) {
    md = md.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    return md
      .split(/^##\s+/m)
      .slice(1)
      .map((block) => {
        const lines = block.split("\n");
        const [datum, ...rest] = lines
          .shift()
          .split("|")
          .map((s) => s.trim());
        const titel = rest.join("|");
        const punkte = lines
          .map((l) => l.match(/^\s*[-*]\s+\[(\w+)\]\s+(.+)$/))
          .filter(Boolean)
          .map((m) => ({ typ: m[1].toLowerCase(), html: inline(m[2]) }));
        return { datum, titel, punkte };
      })
      .filter((n) => n.punkte.length);
  }

  /**
   * Builds the HTML for one news section.
   *
   * @param {{datum:string, titel:string, punkte:Array<{typ:string, html:string}>}} n News section.
   * @param {boolean} [mitAlleLink] Add link to all news inside the card.
   * @returns {string} HTML fragment.
   */
  function renderArticle(n, mitAlleLink) {
    const alleLink = mitAlleLink
      ? `
      <p class="news-more">
        <a href="news.html">Alle Neuigkeiten ansehen →</a>
      </p>`
      : "";
    return `<article class="news-entry" id="news-${n.datum}">
      <div class="news-meta">
        <time class="news-date" datetime="${n.datum}">${fmt(n.datum)}</time>
      </div>
      <ul class="news-list">
        ${n.punkte
          .map(
            (p) => `
          <li>
            <span class="news-badge ${TYP[p.typ] ? p.typ : "info"}">${TYP[p.typ] || "Info"}</span>
            <div>${p.html}</div>
          </li>`,
          )
          .join("")}
      </ul>${alleLink}
    </article>`;
  }

  fetch(NEWS_FILE, { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    })
    .then((md) => {
      const news = parse(md);
      if (!news.length) throw new Error("keine Einträge");
      // `data/news.md` is ordered newest first.
      // Neueste Meldung als Karte auf der Startseite anzeigen
      if (latestBox) {
        const neueste = news[0];
        const eine = { ...neueste, punkte: neueste.punkte.slice(0, 1) };
        latestBox.innerHTML = renderArticle(eine, true);
        const karte = latestBox.querySelector(".news-entry");
        if (karte) {
          karte.style.cursor = "pointer";
          karte.addEventListener("click", (e) => {
            if (e.target.closest("a")) return;
            window.location.href = "news.html";
          });
        }
      }
      // Auf news.html alle Meldungen auflisten und ggf. zum Anker scrollen
      if (fullList) {
        fullList.innerHTML = news.map((n) => renderArticle(n)).join("");
        if (location.hash) {
          const target = document.getElementById(
            decodeURIComponent(location.hash.slice(1)),
          );
          if (target) target.scrollIntoView();
        }
      }
    })
    .catch((err) => {
      console.warn("News konnten nicht geladen werden:", err);
      const msg =
        '<p class="news-error">Die Neuigkeiten konnten nicht geladen werden.</p>';
      if (latestBox) latestBox.innerHTML = msg;
      if (fullList) fullList.innerHTML = msg;
    });
})();
