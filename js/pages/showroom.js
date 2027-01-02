"use strict";
/**
 * @file Showroom auf der Startseite.
 *
 * Zeigt fertige Beispiel-Vorschauen aus den Belege-, Geschäftsfall-,
 * Buchungssatz-, Grafik-, T-Konto-, Schema- und
 * KI-Chatbot-Generatoren als Karten-Grid mit Kategorie-Filter und Lightbox.
 */
(function () {
  "use strict";

  // Kategorien mit Anzeigenamen für Filter und Badges
  const CATEGORIES = [
    { id: "belege", label: "Beleg" },
    { id: "geschaeftsfaelle", label: "Geschäftsfall" },
    { id: "buchungssaetze", label: "Buchungssatz" },
    { id: "grafiken", label: "Grafik" },
    { id: "tkonten", label: "T-Konto" },
    { id: "schemata", label: "Schema" },
    { id: "scorm", label: "SCORM (ByCS)" },
    { id: "test", label: "Fragetyp (ByCS)" },
    { id: "aufgabe-bycs", label: "Aufgabe (ByCS)" },
    { id: "drive-bycs", label: "Drive (ByCS)" },
  ];

  // Reihenfolge bewusst gemischt, damit in der Startansicht alle Kategorien
  // abwechselnd erscheinen.
  // Showroom-Beispiele mit Vorschaubild und Ziel-Link
  const ITEMS = [
    {
      id: "rechnung",
      category: "belege",
      title: "Rechnung",
      description:
        "Rechnung mit Positionen, Rabatt, Umsatzsteuer und Zahlungsbedingungen – direkt im Belege-Generator anpassbar.",
      image: "showroom/rechnung.svg",
      link: "belege.html?beleg=rechnung",
    },
    {
      id: "logo",
      category: "grafiken",
      title: "Eigenes Logo",
      description:
        "Logo für ein Modellunternehmen – Form, Kürzel (max. 10 Zeichen) und Akzentfarbe sind frei wählbar.",
      image: "showroom/logo.svg",
      link: "index.html#modellunternehmen",
    },
    {
      id: "angebot",
      category: "belege",
      title: "Angebot",
      description:
        "Angebot eines Werkstofflieferanten an das Modellunternehmen – mit Positionen, Preisen und Lieferzeit.",
      image: "showroom/angebot.svg",
      link: "belege.html?beleg=rechnung&vorlage=angebot2.svg",
    },
    {
      id: "organigramm",
      category: "grafiken",
      title: "Organigramm",
      description:
        "Aufbauorganisation eines Modellunternehmens mit Leitungsstellen und Stabsstelle.",
      image: "showroom/organigramm.svg",
      link: "lb9-1-organigramm.html",
    },
    {
      id: "produktlebenszyklus",
      category: "grafiken",
      title: "Produktlebenszyklus",
      description:
        "Umsatzverlauf über die Phasen Einführung, Wachstum, Reife, Sättigung und Degeneration.",
      image: "showroom/produktlebenszyklus.svg",
      link: "lb8-3-produktlebenszyklus.html",
    },
    {
      id: "kontoauszug",
      category: "belege",
      title: "Kontoauszug",
      description:
        "Kontoauszug mit Buchungen, Wertstellung, Kontostand und Bankverbindung.",
      image: "showroom/kontoauszug.svg",
      link: "belege.html?beleg=kontoauszug",
    },
    {
      id: "portfolioanalyse",
      category: "grafiken",
      title: "Portfolio-Analyse",
      description:
        "Portfolio mit Marktwachstum und relativem Marktanteil – inklusive Zuordnung der Produkte.",
      image: "showroom/portfolio.svg",
      link: "lb8-3-portfolioanalyse.html",
    },
    {
      id: "abschreibung",
      category: "grafiken",
      title: "Abschreibungsdiagramm",
      description:
        "Lineare Abschreibung als Balkendiagramm mit Restbuchwert und Abschreibungsbetrag je Jahr.",
      image: "showroom/abschreibung.png",
      link: "lb9-2-abschreibungen.html",
    },
    {
      id: "kassenbon",
      category: "belege",
      title: "eBon",
      description:
        "eBon (digitaler Kassenbon) mit Artikeln, Umsatzsteuer, Gesamtbetrag und Zahlungsart.",
      image: "showroom/kassenbon.svg",
      link: "belege.html?beleg=kassenbon&art=kassenbon2.svg",
    },
    {
      id: "aktienkurs",
      category: "grafiken",
      title: "Aktienkursdiagramm",
      description:
        "Aktienkursverlauf mit Kurspunkten als Grundlage für Kauf- und Spesenrechnungen.",
      image: "showroom/aktienkurs.png",
      link: "lb9-4-aktienkurs.html",
    },
    {
      id: "quittung",
      category: "belege",
      title: "Quittung",
      description:
        "Quittung über den Erhalt einer Zahlung mit Betrag in Ziffern und in Worten.",
      image: "showroom/quittung.svg",
      link: "belege.html?beleg=quittung",
    },
    {
      id: "gewinnschwelle",
      category: "grafiken",
      title: "Gewinnschwelle",
      description:
        "Gewinnschwelle mit Erlös-, Gesamtkosten-, Fixkosten- und Gewinngerade.",
      image: "showroom/gewinnschwelle.png",
      link: "lb10-4-gewinnschwelle.html",
    },
    {
      id: "mahnung",
      category: "belege",
      title: "Mahnung",
      description:
        "Mahnung mit Rechnungsnummer, Verzugszinsen und Zahlungsfrist.",
      image: "showroom/mahnung.svg",
      link: "belege.html?beleg=mahnung",
    },
    {
      id: "gehaltsabrechnung",
      category: "belege",
      title: "Gehaltsabrechnung",
      description:
        "Gehaltsabrechnung mit Brutto, Steuer- und Sozialversicherungsabzügen sowie Auszahlungsbetrag.",
      image: "showroom/gehaltsabrechnung.svg",
      link: "belege.html?beleg=lohnabrechnung",
    },
    {
      id: "gutschrift",
      category: "belege",
      title: "Gutschrift",
      description:
        "Gutschrift nach Reklamation mit Positionen, Umsatzsteuer und Gesamtbetrag.",
      image: "showroom/gutschrift.svg",
      link: "belege.html?beleg=rechnung&vorlage=gutschrift1.svg",
    },
    {
      id: "infografik",
      category: "grafiken",
      title: "Infografik",
      description:
        "Infografik mit Balkendiagramm, Titel, Untertitel und Quellenangabe – im Generator anpassbar.",
      image: "showroom/infografik.png",
      link: "lb7-1-infografik.html",
    },
    {
      id: "einkauf-auf-ziel",
      category: "geschaeftsfaelle",
      title: "Einkauf auf Ziel",
      description:
        "Geschäftsfall: Das Modellunternehmen kauft Betriebsstoffe gegen Rechnung – mit Aufgabenstellung, Lösung und Buchungssatz.",
      image: "showroom/geschaeftsfall-einkauf.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "verkauf-auf-rechnung",
      category: "geschaeftsfaelle",
      title: "Verkauf auf Rechnung",
      description:
        "Geschäftsfall: Verkauf von Fertigerzeugnissen auf Ziel – mit Umsatzsteuer, Forderungen und Buchungssatz.",
      image: "showroom/geschaeftsfall-verkauf.png",
      link: "lb8-4-verkauf.html",
    },
    {
      id: "fragetyp-zuordnung-begriffe",
      category: "test",
      title: "Fachbegriffe abgrenzen",
      description:
        "Zuordnungsaufgabe in der Aktivität Test: Abgrenzung der Begriffe Ausgabe/Aufwand, Einnahme/Ertrag sowie bestandswirksam und erfolgswirksam.",
      image: "showroom/fragetyp-zuordnung-begriffe.png",
      link: "lb10-1-begriffe-abgrenzen.html",
    },
    {
      id: "laufende-buchungen",
      category: "geschaeftsfaelle",
      title: "Laufende Buchungen",
      description:
        "Geschäftsfälle mit Kontonummern: Bilde zu den Geschäftsfällen die Buchungssätze – mit Lösung und Beleg-Buttons.",
      image: "showroom/laufende-buchungen.png",
      link: "lb8-1-laufende-buchung.html",
    },
    {
      id: "einkauf-leihverpackung",
      category: "geschaeftsfaelle",
      title: "Aufwand buchen mit Rücksendung Leihverpackung",
      description:
        "Geschäftsfall: Einkauf mit Leihverpackung wird gebucht und die zurückgesendete Leihverpackung über eine Gutschrift ausgeglichen – mit Buchungssätzen und Lösung.",
      image: "showroom/leihverpackung.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "scorm-einkauf-7",
      category: "scorm",
      title: "Einkauf 7",
      description:
        "Interaktives SCORM-Paket für ByCS: Einkauf von Werkstoffen mit Buchungssatz-Eingabe, Konten-Dropdown, drei Versuchen und Punkteübergabe an die Lernplattform.",
      image: "showroom/scorm-einkauf-7.png",
      link: "lb7-4-einkauf.html",
    },
    {
      id: "scorm-einkaufskalkulation",
      category: "scorm",
      title: "Einkaufskalkulation",
      description:
        "Interaktives SCORM-Paket für ByCS: Einkaufskalkulation mit zwei Prozentspalten, drei Rechenschritten, Buchungssatz-Eingabe und Punkteübergabe an die Lernplattform.",
      image: "showroom/scorm-einkaufskalkulation.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "scorm-skontobuchungssatz-verkauf",
      category: "scorm",
      title: "Skontobuchungssatz Verkauf",
      description:
        "Interaktives SCORM-Paket für ByCS: Verkauf buchen und Rechnungsausgleich mit Skonto inklusive Nebenrechnung – mit a)/b)-Aufgaben, drei Versuchen und Punkteübergabe an die Lernplattform.",
      image: "showroom/scorm-skontobuchungssatz-verkauf.png",
      link: "lb8-4-verkauf.html",
    },
    {
      id: "scorm-buchungen-kreditbereich",
      category: "scorm",
      title: "Buchungen Kreditbereich",
      description:
        "Interaktives SCORM-Paket für ByCS: Kreditaufnahme, Zinsen und Gebühren, Kreditumwandlung, Tilgung sowie Disagio mit Nebenrechnung – mit drei Versuchen und Punkteübergabe an die Lernplattform.",
      image: "showroom/scorm-buchungen-kreditbereich.png",
      link: "lb9-3-buchungenkreditbereich.html",
    },
    {
      id: "buchungssaetze-bestandskonten",
      category: "buchungssaetze",
      title: "Buchungssätze zu Bestandskonten",
      description:
        "Aufgabe mit Geschäftsfall und Lösung: Bilde die Buchungssätze zu Bestandskonten.",
      image: "showroom/buchungssatz-bestandskonten.png",
      link: "lb7-3-buchungsatz.html",
    },
    {
      id: "skontobuchungssatz",
      category: "buchungssaetze",
      title: "Skontobuchungssatz",
      description:
        "Buchungssatz zum Skontoabzug: Die Lieferantenrechnung wird per Banküberweisung unter Abzug von Skonto ausgeglichen.",
      image: "showroom/buchungssatz-skonto.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "buchungssatz-steuern",
      category: "buchungssaetze",
      title: "Steuern & Gebühren buchen",
      description:
        "Geschäftsfälle zu Grundsteuer, KFZ-Steuer und Abfallgebühren – mit Buchungssätzen und Lösungen.",
      image: "showroom/buchungssatz-steuern.png",
      link: "lb8-6-buchungenstaat.html",
    },
    {
      id: "buchungssatz-kreditaufnahme",
      category: "buchungssaetze",
      title: "Kreditaufnahme kurzfristig",
      description:
        "Geschäftsfall: Die Hausbank schreibt einen kurzfristigen Bankkredit gut – mit Buchungssatz und Lösung.",
      image: "showroom/buchungssatz-kreditaufnahme.png",
      link: "lb9-3-buchungenkreditbereich.html",
    },
    {
      id: "buchungssatz-kredit-disagio",
      category: "buchungssaetze",
      title: "Kreditaufnahme mit Disagio",
      description:
        "Geschäftsfall: Langfristiges Darlehen mit Disagio – mit Nebenrechnung, Buchungssatz und Lösung.",
      image: "showroom/buchungssatz-disagio.png",
      link: "lb9-3-buchungenkreditbereich.html",
    },
    {
      id: "einkaufskalkulation",
      category: "schemata",
      title: "Einkaufskalkulation",
      description:
        "Kalkulationsschema vom Listeneinkaufspreis bis zum Einstandspreis – mit Beispiel und dazugehörigem Buchungssatz.",
      image: "showroom/schema-einkauf.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "verkaufskalkulation",
      category: "schemata",
      title: "Verkaufskalkulation",
      description:
        "Kalkulationsschema vom Selbstkostenpreis bis zum Listenverkaufspreis – mit Beispiel und dazugehörigem Buchungssatz.",
      image: "showroom/schema-verkauf.png",
      link: "lb8-4-verkauf.html",
    },
    {
      id: "differenzkalkulation",
      category: "schemata",
      title: "Differenzkalkulation",
      description:
        "Kalkulationsschema zur Differenzkalkulation: Vom Listenverkaufspreis zum Gewinn – mit Beispiel und Entscheidungshilfe.",
      image: "showroom/schema-differenzkalkulation.png",
      link: "lb8-4-verkauf.html",
    },
    {
      id: "zusatzauftrag",
      category: "schemata",
      title: "Zusatzauftrag",
      description:
        "Aufgabe zum Zusatzauftrag: Betriebsergebnis ermitteln und anhand von Rabatt und freier Kapazität über die Annahme entscheiden.",
      image: "showroom/schema-zusatzauftrag.png",
      link: "lb10-4-teilkostenrechnung.html",
    },
    {
      id: "abschluss-guv",
      category: "tkonten",
      title: "Abschluss GuV",
      description:
        "Aufgabe zum Abschluss der Erfolgskonten über das GuV-Konto: Salden übertragen, GuV abschließen und den Unternehmenserfolg ermitteln.",
      image: "showroom/guv.png",
      link: "lb8-1-guv.html",
    },
    {
      id: "abschluss-erfolgskonten",
      category: "tkonten",
      title: "Erfolgskonten abschließen",
      description:
        "Aufgabe mit T-Konten: Bestandskonten abschließen, Buchungssätze bilden und den Unternehmenserfolg ermitteln.",
      image: "showroom/erfolgskonten.png",
      link: "lb8-1-erfolgskonten.html",
    },
    {
      id: "anfangsbestand-tkonten",
      category: "tkonten",
      title: "Bestandskonten eröffnen",
      description:
        "Aufgabe mit Eröffnungsbilanz: Die Anfangsbestände (AB) in die T-Konten von Aktiv- und Passivkonten eintragen – mit Lösung.",
      image: "showroom/anfangsbestand.png",
      link: "lb8-1-anfangsbestand.html",
    },
    {
      id: "gewinnschwelle2",
      category: "test",
      title: "Gewinnschwelle",
      description:
        "Zuordnungsaufgabe zum Thema Gewinnschwelle direkt in die Aktivität Test auf ByCS importiert. Zum Üben, Wiederholen oder als Leistungsnachweis.",
      image: "showroom/gewinnschwelle2.png",
      link: "lb10-4-gewinnschwelle.html",
    },
    {
      id: "beleg-scorm",
      category: "scorm",
      title: "Beleg buchen",
      description:
        "Interaktives SCORM-Paket für ByCS: Buchungssatz zu einem Beleg bilden mit Punkteübertrag an die Lernplattform.",
      image: "showroom/beleg-scorm.png",
      link: "lb8-2-einkauf.html",
    },
    {
      id: "fremdbezug",
      category: "test",
      title: "Eigenfertigung oder Fremdbezug",
      description:
        "Aufgabe mit KI-Feedback zum Thema Eigenfertigung oder Fremdbezug direkt in die Aktivität Test auf ByCS importiert. Zum Üben, Wiederholen oder als Leistungsnachweis.",
      image: "showroom/fremdbezug.png",
      link: "lb10-4-fremdbezug.html",
    },
    {
      id: "aufgabe-bycs-immobilien",
      category: "aufgabe-bycs",
      title: "Kauf von Immobilien",
      description:
        "Aufgabe „Kauf von Immobilien“ als ByCS-Aktivität Aufgabe mit KI-Feedback aus Freitext.",
      image: "showroom/aufgabe-bycs-immobilien-ki-feedback.png",
      link: "lb9-2-immobilien.html",
    },
    {
      id: "drive-bycs-einkaufskalkulation",
      category: "drive-bycs",
      title: "Einkaufskalkulation in Drive (Tabellenkalkulation)",
      description:
        "Einkaufskalkulation mit Beleg in ByCS Drive: Aufgaben und Belege können nathlos in ByCS Drive eingefügt werden.",
      image: "showroom/einkaufskalkulation.png",
      link: "lb8-2-einkauf.html",
    },
  ];

  // Erhöht die Version, um geänderte Vorschaubilder neu zu laden.
  const PREVIEW_VERSION = "27";
  const RANDOM_COUNT = 4;

  let activeFilter = "alle";
  let lastFocused = null;
  let dom = {};

  /** Hängt die Preview-Versionsnummer an den Bildpfad an (Cache-Busting). */
  function previewUrl(path) {
    return path + (path.includes("?") ? "&" : "?") + "v=" + PREVIEW_VERSION;
  }

  /** Liefert die Beschriftung einer Kategorie oder die ID als Fallback. */
  function getCategoryLabel(categoryId) {
    const category = CATEGORIES.find((c) => c.id === categoryId);
    return category ? category.label : categoryId;
  }

  /** Erzeugt ein DOM-Element mit optionaler Klasse und Textinhalt. */
  function createElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** Erstellt die Filterbuttons aus den Kategorien und markiert den aktiven Filter. */
  function renderFilters() {
    dom.filters.innerHTML = "";
    const sortiert = CATEGORIES.slice().sort((a, b) =>
      a.label.localeCompare(b.label, "de", { sensitivity: "base" }),
    );
    const filters = [{ id: "alle", label: "Auswahl" }].concat(sortiert);
    filters.forEach((category) => {
      const button = createElement(
        "button",
        "showroom-filter-btn",
        category.label,
      );
      button.type = "button";
      button.dataset.filter = category.id;
      const active = activeFilter === category.id;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
      button.addEventListener("click", () => {
        if (activeFilter === category.id) return;
        activeFilter = category.id;
        renderFilters();
        renderGrid();
      });
      dom.filters.appendChild(button);
    });
  }

  /** Baut die Vorschaukarte für einen Showroom-Eintrag mit Bild, Badge, Titel, Beschreibung und Link. */
  function createCard(item) {
    const card = createElement("article", "showroom-card");
    const label = getCategoryLabel(item.category);

    const preview = createElement("button", "showroom-card-preview");
    preview.type = "button";
    preview.setAttribute("aria-label", "Vorschau vergrößern: " + item.title);
    preview.addEventListener("click", () => openLightbox(item));

    const image = document.createElement("img");
    image.src = previewUrl(item.image);
    image.alt = "";
    image.decoding = "async";
    preview.appendChild(image);

    const body = createElement("div", "showroom-card-body");
    const badge = createElement(
      "span",
      "showroom-badge showroom-badge-" + item.category,
      label,
    );

    const title = createElement("button", "showroom-card-title", item.title);
    title.type = "button";
    title.addEventListener("click", () => openLightbox(item));

    const description = createElement(
      "p",
      "showroom-card-desc",
      item.description,
    );

    const link = createElement("a", "showroom-card-link", "Jetzt erstellen →");
    link.href = item.link;
    const footer = createElement("div", "showroom-card-footer");
    footer.appendChild(link);

    body.appendChild(badge);
    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(footer);

    card.appendChild(preview);
    card.appendChild(body);
    return card;
  }

  /** Gibt eine zufällig gemischte Kopie der Liste zurück (Fisher-Yates). */
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /** Wählt zufällige Einträge aus möglichst verschiedenen Kategorien aus. */
  function pickMixedItems(count) {
    // Vier zufällige Kategorien ziehen und aus jeder genau ein zufälliges
    // Beispiel wählen – so sind möglichst verschiedene Formate vertreten.
    const categories = shuffle(
      CATEGORIES.filter((category) =>
        ITEMS.some((item) => item.category === category.id),
      ),
    ).slice(0, Math.min(count, CATEGORIES.length));
    const picked = categories.map((category) => {
      const pool = ITEMS.filter((item) => item.category === category.id);
      return pool[Math.floor(Math.random() * pool.length)];
    });
    if (picked.length >= count) return shuffle(picked);
    const pickedIds = new Set(picked.map((item) => item.id));
    const rest = ITEMS.filter((item) => !pickedIds.has(item.id));
    while (picked.length < count && rest.length > 0) {
      const index = Math.floor(Math.random() * rest.length);
      picked.push(rest.splice(index, 1)[0]);
    }
    return shuffle(picked);
  }

  /** Ermittelt die anzuzeigenden Einträge für den aktiven Filter (gemischt bzw. zufällige Auswahl der Kategorie). */
  function getVisibleItems() {
    if (activeFilter === "alle") return pickMixedItems(RANDOM_COUNT);
    const pool = ITEMS.filter((item) => item.category === activeFilter);
    return shuffle(pool).slice(0, RANDOM_COUNT);
  }

  /** Rendert die sichtbaren Einträge als Karten ins Grid. */
  function renderGrid() {
    const visibleItems = getVisibleItems();
    dom.grid.innerHTML = "";
    visibleItems.forEach((item) => {
      dom.grid.appendChild(createCard(item));
    });
  }

  /** Öffnet die Lightbox mit Bild und Details des Eintrags. */
  function openLightbox(item) {
    lastFocused = document.activeElement;
    dom.lightboxImage.src = previewUrl(item.image);
    dom.lightboxImage.alt =
      item.title + " – " + getCategoryLabel(item.category);
    dom.lightboxBadge.className =
      "showroom-badge showroom-badge-" + item.category;
    dom.lightboxBadge.textContent = getCategoryLabel(item.category);
    dom.lightboxTitle.textContent = item.title;
    dom.lightboxDesc.textContent = item.description;
    dom.lightboxLink.href = item.link;
    dom.lightbox.hidden = false;
    document.body.classList.add("showroom-lightbox-open");
    dom.lightboxClose.focus();
  }

  /** Schließt die Lightbox und stellt den Fokus wieder her. */
  function closeLightbox() {
    if (dom.lightbox.hidden) return;
    dom.lightbox.hidden = true;
    document.body.classList.remove("showroom-lightbox-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  /** Erzeugt das Lightbox-DOM und gibt die referenzierten Elemente zurück. */
  function buildLightbox() {
    const lightbox = createElement("div", "showroom-lightbox");
    lightbox.id = "showroomLightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-labelledby", "showroomLightboxTitle");
    lightbox.hidden = true;

    const box = createElement("div", "showroom-lightbox-box");

    const closeButton = createElement("button", "showroom-lightbox-close", "✕");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Schließen");
    closeButton.addEventListener("click", closeLightbox);

    const media = createElement("div", "showroom-lightbox-media");
    const image = document.createElement("img");
    image.alt = "";
    media.appendChild(image);

    const info = createElement("div", "showroom-lightbox-info");
    const head = createElement("div", "showroom-lightbox-head");
    const badge = createElement("span", "showroom-badge");
    const title = createElement("h3", "showroom-lightbox-title");
    title.id = "showroomLightboxTitle";
    head.appendChild(badge);
    head.appendChild(title);

    const description = createElement("p", "showroom-lightbox-desc");
    const link = createElement(
      "a",
      "showroom-lightbox-link",
      "Jetzt erstellen →",
    );

    info.appendChild(head);
    info.appendChild(description);
    info.appendChild(link);

    box.appendChild(closeButton);
    box.appendChild(media);
    box.appendChild(info);
    lightbox.appendChild(box);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.body.appendChild(lightbox);

    return {
      lightbox,
      lightboxClose: closeButton,
      lightboxImage: image,
      lightboxBadge: badge,
      lightboxTitle: title,
      lightboxDesc: description,
      lightboxLink: link,
    };
  }

  /** Initialisiert Filter, Grid, Lightbox und Escape-Taste, sobald die nötigen Elemente vorhanden sind. */
  function init() {
    const section = document.getElementById("showroom");
    const filters = document.getElementById("showroomFilters");
    const grid = document.getElementById("showroomGrid");
    if (!section || !filters || !grid) return;

    dom = { filters, grid, ...buildLightbox() };

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dom.lightbox.hidden) closeLightbox();
    });

    renderFilters();
    renderGrid();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
