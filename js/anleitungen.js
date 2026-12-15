/**
 * @file Anleitungs-Teaser für die Startseite.
 *
 * Einzige Quelle für Titel und Text der Anleitungen ist der Tab „Anleitungen“
 * in hilfe.html. Von dort werden alle Blöcke `<details id="anleitung-…">`
 * gelesen: Titel aus dem `<summary>`, Teaser aus dem ersten Absatz, optional
 * ein Icon aus `data-icon`. Damit muss der Text nur an einer Stelle gepflegt
 * werden.
 *
 * Depends on: fetch, DOMParser (plain browser APIs)
 * Used by: index.html
 */

/**
 * Lädt alle Anleitungen aus hilfe.html.
 *
 * @returns {Promise<Array<{id: string, icon: string, titel: string, teaser: string}>>}
 */
async function ladeAnleitungen() {
  const antwort = await fetch("hilfe.html", { cache: "no-cache" });
  if (!antwort.ok) throw new Error("hilfe.html konnte nicht geladen werden");
  const html = await antwort.text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const liste = [];
  doc.querySelectorAll('details[id^="anleitung-"]').forEach((d) => {
    const titel = (d.querySelector("summary")?.textContent || "").trim();
    const absatz = d.querySelector(".faq-antwort p");
    const teaser = (absatz?.textContent || "").replace(/\s+/g, " ").trim();
    if (!titel || !teaser) return;
    liste.push({
      id: d.id.replace(/^anleitung-/, ""),
      icon: d.getAttribute("data-icon") || "📘",
      titel: titel,
      teaser: teaser,
    });
  });
  return liste;
}

/**
 * Baut den Link zur Anleitung (öffnet den Tab „Anleitungen“ und springt zur
 * passenden Anleitung).
 *
 * @param {{id: string}} anleitung
 * @returns {string} Relative URL.
 */
function anleitungUrl(anleitung) {
  return (
    "hilfe.html?tab=anleitungen&anleitung=" + encodeURIComponent(anleitung.id)
  );
}

/**
 * Escapes text for safe insertion into HTML.
 *
 * @param {any} s
 * @returns {string}
 */
function anleitungEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Ermittelt den Index des Tipps für einen Tag (0 … anzahl-1). Dadurch sehen
 * alle Besucher am selben Tag denselben Tipp, und die Anleitungen laufen
 * tageweise durch.
 *
 * @param {number} anzahl Anzahl der Anleitungen.
 * @param {Date} [datum] Tag (Standard: heute).
 * @returns {number} Index der Anleitung.
 */
function tippDesTagesIndex(anzahl, datum) {
  if (!anzahl || anzahl < 1) return 0;
  const d = datum instanceof Date ? datum : new Date();
  // Tagesnummer seit dem 1.1.1970 (lokal, nicht UTC, damit der Wechsel um
  // Mitternacht Ortszeit erfolgt).
  const tag = Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) -
      Date.UTC(1970, 0, 1)) /
      86400000,
  );
  return ((tag % anzahl) + anzahl) % anzahl;
}

/**
 * Rendert den „Tipp des Tages“ in den angegebenen Container. Welche Anleitung
 * gezeigt wird, hängt nur vom Datum ab und wechselt täglich.
 *
 * @param {string} [containerId="anleitungTeaser"]
 * @param {Date} [datum] Optionales Datum (für Tests/Vorschau).
 * @returns {Promise<object|null>} Die angezeigte Anleitung.
 */
async function rendereAnleitungTeaser(containerId, datum) {
  const box = document.getElementById(containerId || "anleitungTeaser");
  if (!box) return null;
  let anleitungen = [];
  try {
    anleitungen = await ladeAnleitungen();
  } catch (e) {
    console.warn("Anleitungen konnten nicht geladen werden", e);
  }
  const bereich = box.closest("section");
  if (!anleitungen.length) {
    box.innerHTML = "";
    if (bereich) bereich.style.display = "none";
    return null;
  }
  if (bereich) bereich.style.display = "";
  const anleitung = anleitungen[tippDesTagesIndex(anleitungen.length, datum)];
  box.innerHTML = `
    <a href="${anleitungEsc(anleitungUrl(anleitung))}"
       style="display:block; text-decoration:none; color:inherit;">
      <div style="background:#f8f9fa; border:1px solid #dee2e6; border-left:4px solid #3498db; border-radius:10px; padding:20px 24px;">
        <div style="font-weight:700; color:#1f2d3d; margin-bottom:6px;">
          ${anleitungEsc(anleitung.icon)} ${anleitungEsc(anleitung.titel)}
        </div>
        <p style="margin:0; color:#444; line-height:1.55;">
          ${anleitungEsc(anleitung.teaser)}
        </p>
        <p style="margin:10px 0 0; font-weight:600; color:#0077cc;">
          Anleitung öffnen →
        </p>
      </div>
    </a>`;
  return anleitung;
}

// Selbst-Initialisierung auf Seiten mit einem Teaser-Container.
document.addEventListener("DOMContentLoaded", () => {
  rendereAnleitungTeaser("anleitungTeaser");
});

window.ladeAnleitungen = ladeAnleitungen;
window.anleitungUrl = anleitungUrl;
window.tippDesTagesIndex = tippDesTagesIndex;
window.rendereAnleitungTeaser = rendereAnleitungTeaser;
