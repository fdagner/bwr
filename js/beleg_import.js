/**
 * @file Import of digital receipts (Belege) from SVG and HTML files.
 *
 * Reads the selected file into a DOM document, detects the receipt type from
 * the SVG root ID or from a weighted ID/text pattern match, extracts the values
 * shown in the document and offers to copy them into the form of the matching
 * tab.
 *
 * Depends on: URL_PARAM_CONFIG, TAB_MAPPING, openTabFromURL(), yamlData,
 *   window.applySVGholen(), window.insolvenzApplySVGholen()
 * Used by: see including page (import UI with #belegImportInput)
 */

// ============================================================================
// RECEIPT IMPORT FUNCTIONALITY
// ============================================================================

/**
 * Maps known SVG root IDs to receipt types.
 * Based on characteristic IDs inside the SVG (e.g. "rechnungSVG").
 */
const BELEG_SVG_ID_MAPPING = {
  rechnungSVG: "rechnung",
  kontoauszugSVG: "kontoauszug",
  quittungSVG: "quittung",
  kassenbonSVG: "kassenbon",
  emailSVG: "email",
  lohnjournalSVG: "lohnjournal",
  lohnsteuertabelleSVG: "lohnsteuertabelle",
  lieferantenbewertungSVG: "lieferantenbewertung",
  bescheidSVG: "bescheid",
  mahnungSVG: "mahnung",
  anlagenkarteSVG: "anlagenkarte",
  wertpapiereSVG: "wertpapiere",
  lohnabrechnungSVG: "lohnabrechnung",
  insolvenzSVG: "insolvenz", // Source-derived values; review when the underlying legal basis changes.
  angebotSVG: "rechnung", // quotation uses the invoice tab
  gutschriftSVG: "rechnung", // credit note uses the invoice tab
};

/**
 * Additional detection patterns based on element IDs and visible texts.
 */
const BELEG_DETECTION_PATTERNS = {
  rechnung: {
    ids: [
      "rechnungsDatum",
      "rechnungsbetrag",
      "liefererInformationen",
      "zahlungsziel",
      "pos1",
      "artikel1",
    ],
    texts: ["Rechnung", "Zahlungsziel"],
    minMatches: 2,
  },
  kontoauszug: {
    ids: [
      "kontoauszugNummer",
      "kontoauszugKontostand_neu",
      "kontoauszugVorgang1",
      "kontoauszugIBAN",
    ],
    texts: ["Kontoauszug", "IBAN", "Kontostand"],
    minMatches: 2,
  },
  quittung: {
    ids: [
      "quittungNetto",
      "quittungSumme",
      "quittungZweck",
      "quittungInWorten",
    ],
    texts: ["Quittung", "In Worten"],
    minMatches: 2,
  },
  kassenbon: {
    ids: [
      "kassenbonBrutto",
      "kassenbonTransaktionsnummer",
      "kassenbonZahlungsart",
    ],
    texts: ["Kassenbon", "Transaktionsnummer"],
    minMatches: 2,
  },
  lohnjournal: {
    ids: ["lohnjournalMonat", "lohnjournalBrutto1", "lohnjournalNetto1"],
    texts: ["Lohnjournal", "Gehaltsjournal"],
    minMatches: 2,
  },
  lohnsteuertabelle: {
    ids: [
      "lohnsteuertabelleBrutto",
      "lohnsteuertabelleZeilen",
      "lohnsteuertabelleFreibetrag",
    ],
    texts: ["Lohnsteuertabelle", "Kinderfreibetrag"],
    minMatches: 2,
  },
  lieferantenbewertung: {
    ids: [
      "lieferantenbewertungUnternehmen",
      "lieferantenbewertungBewertung",
      "lieferantenbewertungQualitaet",
    ],
    texts: ["Lieferantenbewertung", "Lieferanten-Check"],
    minMatches: 2,
  },
  bescheid: {
    ids: [
      "bescheidAktenzeichen1",
      "bescheidMessbetrag",
      "bescheidJahressteuer",
    ],
    texts: ["Bescheid", "Aktenzeichen"],
    minMatches: 2,
  },
  mahnung: {
    ids: [
      "mahnungRechnungsNummer",
      "mahnungZinsen",
      "mahnungSumme",
      "mahnungFrist",
    ],
    texts: ["Mahnung", "Verzugszinsen", "Gesamtforderung"],
    minMatches: 2,
  },
  anlagenkarte: {
    ids: [
      "anlagenkarteBezeichnung",
      "anlagenkarteAnschaffungskosten",
      "anlagenkarteNutzungsdauer",
    ],
    texts: ["Anlagenkarte", "Nutzungsdauer"],
    minMatches: 2,
  },
  wertpapiere: {
    ids: ["wertpapiereISIN", "wertpapiereStueckkurs", "wertpapiereKurswert"],
    texts: ["ISIN", "Stückkurs"],
    minMatches: 2,
  },
  lohnabrechnung: {
    ids: [
      "lohnabrechnungBrutto",
      "lohnabrechnungNetto",
      "lohnabrechnungSteuerklasse",
    ],
    texts: ["Lohnabrechnung", "Steuerklasse"],
    minMatches: 2,
  },
  insolvenz: {
    ids: [
      "insolvenzGrund",
      "insolvenzOeffnungDatum",
      "insolvenzFrist",
      "insolvenzBoxZeile1",
      "insolvenzForderungZeile2",
    ],
    texts: ["Insolvenzverfahren", "Insolvenzverwalter", "Schlussverteilung"],
    minMatches: 2,
  },
};

/**
 * Parses raw SVG or HTML markup into a DOM document.
 *
 * Entities that are invalid in XML are replaced first, so SVG files that were
 * exported from an HTML context still parse as XML.
 *
 * @param {string} rawContent File content as read from disk.
 * @returns {Document} Parsed SVG document, or an HTML document as fallback.
 */
function parseBelegMarkup(rawContent) {
  const parser = new DOMParser();
  const trimmed = String(rawContent || "").trim();
  if (trimmed.startsWith("<svg") || trimmed.startsWith("<?xml")) {
    const cleaned = trimmed
      .replace(/&nbsp;/g, "&#160;")
      .replace(/&copy;/g, "&#169;")
      .replace(/&reg;/g, "&#174;")
      .replace(/&trade;/g, "&#8482;");
    const svgDoc = parser.parseFromString(cleaned, "image/svg+xml");
    if (!svgDoc.querySelector("parsererror")) return svgDoc;
  }
  return parser.parseFromString(trimmed, "text/html");
}

/**
 * Normalises text for comparing exported SVGs with template files.
 *
 * @param {string} wert Raw text.
 * @returns {string} Normalised text (whitespace collapsed, lowercase).
 */
function normalisiereVorlageText(wert) {
  return String(wert || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Builds a structural signature of an SVG document for template matching.
 *
 * Shapes and static leaf texts are mostly unchanged by export, while dynamic
 * values and text splitting vary. This signature is compared with the
 * signatures of the template files belonging to a Vorlage dropdown.
 *
 * @param {Document} doc Parsed SVG document.
 * @returns {{viewBox: string, shapes: string[], phrases: string[],
 *   fullText: string}|null} Structural signature.
 */
function baueSvgSignatur(doc) {
  const svg = doc?.querySelector?.("svg");
  if (!svg) return null;

  const shapeAttrs = [
    "d",
    "x",
    "y",
    "width",
    "height",
    "rx",
    "ry",
    "cx",
    "cy",
    "r",
    "x1",
    "y1",
    "x2",
    "y2",
    "points",
    "transform",
  ];
  const shapes = [];
  doc
    .querySelectorAll(
      "path,rect,circle,ellipse,line,polyline,polygon",
    )
    .forEach((el) => {
      if (
        el.id === "logo-placeholder" ||
        el.closest("defs, .logo-svg, #uploaded-logo, #uploaded-image")
      )
        return;
      let key = el.tagName.toLowerCase();
      shapeAttrs.forEach((name) => {
        const val = el.getAttribute(name);
        if (val !== null && String(val).trim() !== "") {
          key += `|${name}=${normalisiereVorlageText(val)}`;
        }
      });
      const cls = el.getAttribute("class");
      if (cls) key += `|class=${normalisiereVorlageText(cls)}`;
      shapes.push(key);
    });

  const textElements = Array.from(doc.querySelectorAll("text"));
  const phrases = [];
  const textStyles = [];
  const ermittleStil = (el) => {
    const family = [];
    const size = [];
    const weight = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (!family.length && cur.getAttribute("font-family"))
        family.push(cur.getAttribute("font-family"));
      if (!size.length && cur.getAttribute("font-size"))
        size.push(cur.getAttribute("font-size"));
      if (!weight.length && cur.getAttribute("font-weight"))
        weight.push(cur.getAttribute("font-weight"));
      cur = cur.parentElement;
    }
    return [family, size, weight]
      .map((v) => normalisiereVorlageText(v[0] || ""))
      .join("|");
  };
  textElements.forEach((t) => {
    if (t.children.length > 0) return; // nur einfache Textknoten
    const txt = normalisiereVorlageText(t.textContent);
    if (txt) {
      phrases.push(txt);
      textStyles.push(txt + "|" + ermittleStil(t));
    }
  });

  return {
    viewBox: normalisiereVorlageText(svg.getAttribute("viewBox") || ""),
    shapes: [...new Set(shapes)],
    phrases: [...new Set(phrases)],
    textStyles: [...new Set(textStyles)],
    fullText: normalisiereVorlageText(
      textElements.map((t) => t.textContent || "").join(" "),
    ),
  };
}

const VORLAGE_SIGNATUR_CACHE = new Map();

/**
 * Loads and caches the structural signature of a template file.
 *
 * @param {string} dateiname Template file name inside `templates/`.
 * @returns {Promise<Object|null>} Signature or null when loading fails.
 */
async function ladeVorlageSignatur(dateiname) {
  if (VORLAGE_SIGNATUR_CACHE.has(dateiname)) {
    return VORLAGE_SIGNATUR_CACHE.get(dateiname);
  }
  try {
    const response = await fetch(
      "templates/" + encodeURIComponent(dateiname) + "?t=" + Date.now(),
    );
    if (!response.ok) throw new Error("HTTP " + response.status);
    const doc = parseBelegMarkup(await response.text());
    const signatur = baueSvgSignatur(doc);
    VORLAGE_SIGNATUR_CACHE.set(dateiname, signatur);
    return signatur;
  } catch (err) {
    console.warn("Vorlage-Signatur konnte nicht geladen werden:", dateiname, err);
    VORLAGE_SIGNATUR_CACHE.set(dateiname, null);
    return null;
  }
}

/**
 * Determines the template selected in a Vorlage dropdown from an imported SVG.
 *
 * First narrows candidates by matching shape geometry/viewBox, then picks the
 * best text match among structurally identical templates (e.g. invoice
 * variants that only differ in their text blocks).
 *
 * @param {Object} importSignatur Signature of the imported SVG.
 * @param {string} selectId ID of the template dropdown.
 * @returns {Promise<string|null>} Matching option value or null.
 */
async function erkenneVorlageAusSignatur(importSignatur, selectId) {
  if (!importSignatur || !importSignatur.shapes?.length) return null;
  const select = document.getElementById(selectId);
  if (!select) return null;

  const optionen = Array.from(select.options)
    .map((o) => o.value)
    .filter((v) => /\.svg$/i.test(v));
  if (!optionen.length) return null;

  const kandidaten = [];
  for (const datei of optionen) {
    const signatur = await ladeVorlageSignatur(datei);
    if (signatur) kandidaten.push({ datei, signatur });
  }
  if (!kandidaten.length) return null;

  const df = new Map();
  kandidaten.forEach(({ signatur }) => {
    new Set(signatur.phrases).forEach((p) => {
      df.set(p, (df.get(p) || 0) + 1);
    });
  });

  const importShapes = new Set(importSignatur.shapes);
  const bewertet = kandidaten.map(({ datei, signatur }) => {
    const templateShapes = new Set(signatur.shapes);
    let inter = 0;
    templateShapes.forEach((s) => {
      if (importShapes.has(s)) inter++;
    });
    const union = templateShapes.size + importShapes.size - inter;
    const jaccard = union > 0 ? inter / union : 0;
    let textScore = 0;
    signatur.phrases.forEach((p) => {
      if (importSignatur.fullText.includes(p)) {
        textScore += 1 / (df.get(p) || 1);
      }
    });
    const importStyles = new Set(importSignatur.textStyles || []);
    const templateStyles = new Set(signatur.textStyles || []);
    let styleInter = 0;
    templateStyles.forEach((s) => {
      if (importStyles.has(s)) styleInter++;
    });
    const styleUnion = templateStyles.size + importStyles.size - styleInter;
    const styleScore = styleUnion > 0 ? styleInter / styleUnion : 0;
    return {
      datei,
      jaccard,
      viewBoxOk: signatur.viewBox === importSignatur.viewBox,
      textScore,
      styleScore,
    };
  });

  let pool = bewertet.filter((x) => x.viewBoxOk);
  if (!pool.length) pool = bewertet;
  const maxJaccard = Math.max(...pool.map((x) => x.jaccard));
  const besteForm = pool.filter((x) => x.jaccard >= maxJaccard - 0.05);
  besteForm.sort(
    (a, b) =>
      b.textScore - a.textScore ||
      b.styleScore - a.styleScore ||
      b.jaccard - a.jaccard,
  );
  const gewinner = besteForm[0];
  if (!gewinner) return null;
  console.log(
    `Vorlage erkannt: ${gewinner.datei} (Form ${gewinner.jaccard.toFixed(2)}, Text ${gewinner.textScore.toFixed(2)}, Stil ${gewinner.styleScore.toFixed(2)})`,
  );
  return gewinner.datei;
}

/**
 * Main entry point of the receipt import.
 *
 * Validates the file type, parses the markup, detects the receipt type,
 * extracts the data, stores it in `window._lastImportData` and renders the
 * preview summary.
 *
 * @param {File|Event|null} [fileArg] File from the file input, or the change
 *   event of that input (events are ignored and the input is read instead).
 * @returns {Promise<void>} Resolves when the summary is shown or an error was
 *   reported.
 */
async function handleBelegImport(fileArg) {
  const fileInput = document.getElementById("belegImportInput");

  // Ignore event objects (e.g. from onchange), accept only real files.
  const file = fileArg instanceof File ? fileArg : fileInput?.files?.[0];

  if (!file) {
    updateBelegImportStatus("Keine Datei ausgewählt", "error");
    return;
  }

  // Check the file type (SVG or HTML)
  const lowerName = file.name.toLowerCase();
  if (
    !lowerName.endsWith(".svg") &&
    !lowerName.endsWith(".html") &&
    !lowerName.endsWith(".htm")
  ) {
    updateBelegImportStatus(
      "Bitte wählen Sie eine SVG- oder HTML-Datei aus",
      "error",
    );
    return;
  }

  try {
    updateBelegImportStatus("Datei wird gelesen...", "info");

    // Read the file
    const svgContent = await readFileAsText(file);

    // Parse SVG or HTML
    const svgDoc = parseBelegMarkup(svgContent);

    // Check for parser errors
    const parserError = svgDoc.querySelector("parsererror");
    if (parserError) {
      throw new Error("Datei konnte nicht gelesen werden");
    }

    updateBelegImportStatus("Belegtyp wird erkannt...", "info");

    // Detect the receipt type
    const belegType = detectBelegType(svgDoc);

    if (!belegType) {
      updateBelegImportStatus("Belegtyp konnte nicht erkannt werden", "error");
      return;
    }

    updateBelegImportStatus(
      `${belegType.toUpperCase()} erkannt, Daten werden extrahiert...`,
      "info",
    );

    const extractedData = extractBelegData(svgDoc, belegType);
    window._lastImportData = extractedData;

    console.log("Extrahierte Daten:", extractedData);

    // Compute tabName BEFORE showImportSummary
    const tabName = TAB_MAPPING[belegType] || belegType;

    showImportSummary(belegType, extractedData, tabName);
  } catch (error) {
    console.error("Fehler beim Import:", error);
    updateBelegImportStatus(`Fehler: ${error.message}`, "error");
  }
}

/**
 * Renders the import result into the status element: a table of the extracted
 * fields and a button that switches to the receipt tab and fills the form.
 *
 * @param {string} belegType Detected receipt type (key of `URL_PARAM_CONFIG`).
 * @param {Object<string, string>} extractedData Values extracted from the file.
 * @param {string} tabName Tab ID to open when the user confirms the import.
 * @returns {void}
 */
function showImportSummary(belegType, extractedData, tabName) {
  const statusEl = document.getElementById("belegImportStatus");

  // Fields shown in the preview table, per receipt type.
  const SUMMARY_FIELDS = {
    rechnung: [
      "nameLieferer",
      "nameKunde",
      "rechnungsDatum",
      "aktuellesJahr",
      "artikel1",
      "rechnungsbetrag",
    ],
    kontoauszug: [
      "kontoauszugName",
      "kontoauszugDatum",
      "aktuellesJahrKontoauszug",
      "kontoauszugNummer",
      "kontoauszugKontostand_neu",
    ],
    quittung: [
      "quittungName",
      "quittungTag",
      "quittungMonat",
      "quittungZweck",
      "quittungSumme",
    ],
    kassenbon: [
      "kassenbonName",
      "kassenbonTag",
      "kassenbonMonat",
      "kassenbonZweck",
    ],
    anlagenkarte: [
      "anlagenkarteName",
      "anlagenkarteTag",
      "anlagenkarteMonat",
      "anlagenkarteBezeichnung",
      "anlagenkarteAnschaffungskosten",
    ],
    wertpapiere: [
      "wertpapiereName",
      "wertpapiereTag",
      "wertpapiereMonat",
      "wertpapiereBezeichnung",
      "wertpapiereISIN",
      "wertpapiereStueckkurs",
    ],
    bescheid: [
      "bescheidName",
      "bescheidTag",
      "bescheidMonat",
      "bescheidMessbetrag",
      "bescheidJahressteuer",
    ],
    mahnung: [
      "mahnungName",
      "mahnungTag",
      "mahnungMonat",
      "mahnungRechnungsNummer",
      "mahnungBetrag",
      "mahnungSumme",
    ],
    lohnjournal: ["lohnjournalName", "lohnjournalMonat"],
    lohnsteuertabelle: [
      "lohnsteuertabelleBrutto",
      "lohnsteuertabelleZeilen",
      "lohnsteuertabelleFreibetrag",
    ],
    lieferantenbewertung: [
      "lieferantenbewertungUnternehmen",
      "lieferantenbewertungLayout",
      "lieferantenbewertungPlatz",
      "lieferantenbewertungBewertung",
      "lieferantenbewertungAnzahl",
      "lieferantenbewertungQualitaet",
      "lieferantenbewertungService",
      "lieferantenbewertungPreis",
      "lieferantenbewertungLieferzeit",
    ],
    lohnabrechnung: [
      "lohnabrechnungFirmaName",
      "lohnabrechnungMonat",
      "lohnabrechnungBrutto",
      "lohnabrechnungNetto",
    ],
    email: ["emailName", "emailKunde", "emailSubject"],
    newspaper: ["ueberschrift", "quelle"],
    insolvenz: [
      "_insolvenzSchuldner",
      "_insolvenzVerwalter",
      "insolvenzGrund",
      "insolvenzOeffnungDatum",
      "insolvenzFrist",
      "_insolvenzBetrag",
      "_insolvenzQuote",
    ],
  };

  // German labels for the previewed fields.
  const FIELD_LABELS = {
    nameLieferer: "Lieferer",
    nameKunde: "Kunde",
    rechnungsDatum: "Datum",
    aktuellesJahr: "Jahr",
    aktuellesJahrKontoauszug: "Jahr",
    artikel1: "Artikel",
    rechnungsbetrag: "Rechnungsbetrag",
    kontoauszugDatum: "Datum",
    kontoauszugNummer: "Auszug-Nr.",
    kontoauszugKontostand_neu: "Neuer Kontostand",
    quittungTag: "Tag",
    quittungMonat: "Monat",
    quittungZweck: "Zweck",
    quittungSumme: "Summe",
    kassenbonTag: "Tag",
    kassenbonMonat: "Monat",
    kassenbonZweck: "Artikel",
    anlagenkarteTag: "Tag",
    anlagenkarteMonat: "Monat",
    anlagenkarteBezeichnung: "Bezeichnung",
    anlagenkarteAnschaffungskosten: "Anschaffungskosten",
    wertpapiereTag: "Tag",
    wertpapiereMonat: "Monat",
    wertpapiereBezeichnung: "Bezeichnung",
    wertpapiereISIN: "ISIN",
    wertpapiereStueckkurs: "Stückkurs",
    bescheidTag: "Tag",
    bescheidMonat: "Monat",
    bescheidMessbetrag: "Messbetrag",
    bescheidJahressteuer: "Jahressteuer",
    mahnungTag: "Tag",
    mahnungMonat: "Monat",
    mahnungRechnungsNummer: "Rechnungsnummer",
    mahnungBetrag: "Rechnungsbetrag",
    mahnungSumme: "Gesamtforderung",
    lohnjournalMonat: "Monat",
    lohnsteuertabelleBrutto: "Bruttolohn/-gehalt",
    lohnsteuertabelleZeilen: "Zeilen davor/danach (je)",
    lohnsteuertabelleFreibetrag: "Kinderfreibeträge bis",
    lieferantenbewertungUnternehmen: "Unternehmen",
    lieferantenbewertungLayout: "Layout",
    lieferantenbewertungPlatz: "Platznummer",
    lieferantenbewertungBewertung: "Bewertung (Ø)",
    lieferantenbewertungAnzahl: "Bewertungen",
    lieferantenbewertungQualitaet: "Qualität (Sterne)",
    lieferantenbewertungService: "Service (Sterne)",
    lieferantenbewertungPreis: "Preis (Sterne)",
    lieferantenbewertungLieferzeit: "Lieferzeit (Sterne)",
    lohnabrechnungMonat: "Monat",
    lohnabrechnungBrutto: "Brutto",
    lohnabrechnungNetto: "Netto",
    emailName: "Absender",
    emailKunde: "Empfänger",
    emailSubject: "Betreff",
    ueberschrift: "Überschrift",
    quelle: "Quelle",
    _insolvenzSchuldner: "Schuldner/-in",
    _insolvenzVerwalter: "Insolvenzverwalter",
    _insolvenzBetrag: "Forderungsbetrag",
    _insolvenzQuote: "Insolvenzquote",
    insolvenzGrund: "Grund",
    insolvenzOeffnungDatum: "Eröffnung am",
    insolvenzFrist: "Anmeldefrist",
  };

  // Display names of the receipt types.
  const BELEG_LABELS = {
    rechnung: "Rechnung",
    kontoauszug: "Kontoauszug",
    quittung: "Quittung",
    kassenbon: "Kassenbon",
    anlagenkarte: "Anlagenkarte",
    wertpapiere: "Wertpapiere",
    bescheid: "Bescheid",
    lohnjournal: "Lohnjournal",
    lohnsteuertabelle: "Lohnsteuertabelle",
    lieferantenbewertung: "Lieferantenbewertung",
    lohnabrechnung: "Lohnabrechnung",
    mahnung: "Mahnung",
    email: "E-Mail",
    newspaper: "Zeitungsartikel",
    insolvenz: "Insolvenzverfahren",
  };

  statusEl.style.backgroundColor = "#e8f5e9";
  statusEl.innerHTML = "";

  const headerDiv = document.createElement("div");
  headerDiv.style.marginBottom = "8px";
  const strong = document.createElement("strong");
  strong.textContent = `✓ ${BELEG_LABELS[belegType] || belegType} erfolgreich erkannt`;
  headerDiv.appendChild(strong);
  statusEl.appendChild(headerDiv);

  const fields = SUMMARY_FIELDS[belegType] || [];
  let foundCount = 0;

  const table = document.createElement("table");
  table.style.borderCollapse = "collapse";
  table.style.marginBottom = "10px";

  // One table row per field that has a non-empty value.
  fields.forEach((key) => {
    const val = extractedData[key];
    if (val && val.trim() !== "") {
      const tr = document.createElement("tr");

      const tdLabel = document.createElement("td");
      tdLabel.style.cssText =
        "padding:3px 10px 3px 0;color:#555;font-size:13px;";
      tdLabel.textContent = FIELD_LABELS[key] || key;

      const tdVal = document.createElement("td");
      tdVal.style.cssText = "padding:3px 0;font-size:13px;font-weight:bold;";
      tdVal.textContent = val;

      tr.appendChild(tdLabel);
      tr.appendChild(tdVal);
      table.appendChild(tr);
      foundCount++;
    }
  });

  if (foundCount === 0) {
    // Placeholder row when no field could be read.
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 2;
    td.style.cssText = "color:#888;font-size:13px;";
    td.textContent = "Keine Vorschaudaten verfügbar";
    tr.appendChild(td);
    table.appendChild(tr);
  }

  statusEl.appendChild(table);

  const btn = document.createElement("button");
  btn.style.cssText =
    "background:#4caf50;color:#fff;border:none;padding:7px 18px;border-radius:4px;cursor:pointer;font-size:14px;";
  btn.textContent = `→ Zum ${BELEG_LABELS[belegType] || belegType} springen und Felder übernehmen`;
  btn.addEventListener("click", () => jumpToBeleg(belegType, tabName));
  statusEl.appendChild(btn);
}

/**
 * Opens the tab of the detected receipt and transfers the extracted values into
 * its form.
 *
 * The tab is opened first and the form is filled after a short delay so the tab
 * content is ready.
 *
 * @param {string} belegType Detected receipt type.
 * @param {string} tabName Tab ID to open.
 * @returns {Promise<void>} Resolves when the form has been filled.
 */
async function jumpToBeleg(belegType, tabName) {
  const tabOpened = openTabFromURL(tabName);
  if (!tabOpened) return;

  await new Promise((resolve) => setTimeout(resolve, 500));
  const fieldsSet = await fillFormWithExtractedData(
    belegType,
    window._lastImportData,
  );

  // Update the status message.
  updateBelegImportStatus(`✓ ${fieldsSet} Felder importiert`, "success");

  document.querySelector(".tab").scrollIntoView({ behavior: "smooth" });
}

/**
 * Detects the receipt type from the SVG root ID and falls back to pattern
 * matching.
 *
 * @param {Document} svgDoc Parsed receipt document.
 * @returns {string|null} Receipt type key, or `null` when nothing matched.
 */
function detectBelegType(svgDoc) {
  // 0. Recognise HTML receipts directly (e-mail, newspaper article, e-invoice)
  if (svgDoc.querySelector("#mailHtml, #emailSubject, #emailTextMessage")) {
    return "email";
  }
  if (
    svgDoc.querySelector("#newspaperDiv, #newspaperHeadline, #newspaperContent")
  ) {
    return "newspaper";
  }
  if (svgDoc.querySelector("div#rechnungSVG")) {
    return "rechnung";
  }

  // 1. Try the SVG root ID
  const svgRoot = svgDoc.querySelector("svg");
  if (svgRoot && svgRoot.id) {
    const mappedType = BELEG_SVG_ID_MAPPING[svgRoot.id];
    if (mappedType) {
      console.log(`Belegtyp erkannt via SVG-ID: ${mappedType}`);
      return mappedType;
    }
  }

  // 2. Fallback: pattern-based detection
  let bestMatch = null;
  let bestScore = 0;

  for (const [belegType, pattern] of Object.entries(BELEG_DETECTION_PATTERNS)) {
    let score = 0;

    // Count the matching IDs
    for (const id of pattern.ids) {
      const element = svgDoc.getElementById(id);
      if (element) {
        score++;
      }
    }

    // Count the matching texts
    const allText = svgDoc.documentElement.textContent || "";
    for (const text of pattern.texts) {
      if (allText.includes(text)) {
        score++;
      }
    }

    // Check whether there are enough matches
    if (score >= pattern.minMatches && score > bestScore) {
      bestScore = score;
      bestMatch = belegType;
    }
  }

  if (bestMatch) {
    console.log(
      `Belegtyp erkannt via Pattern-Matching: ${bestMatch} (Score: ${bestScore})`,
    );
  }

  return bestMatch;
}

/**
 * Extracts the displayed values from the receipt document.
 *
 * Reads every element with an ID, then inputs by ID, then a fixed list of
 * class-based fields, and finally adds derived helper values for e-mails,
 * newspaper articles, e-invoices and insolvency notices.
 *
 * @param {Document} svgDoc Parsed receipt document.
 * @param {string} belegType Detected receipt type.
 * @returns {Object<string, string>} Map of element ID (or helper key, prefixed
 *   with `_`) to extracted text.
 */
function extractBelegData(svgDoc, belegType) {
  const data = {};

  const textElements = svgDoc.querySelectorAll("[id]");
  textElements.forEach((element) => {
    const id = element.id;
    let textContent = element.textContent?.trim() || "";

    // Skip when empty
    if (textContent === "") return;

    // Skip placeholders and column headers taken from the SVG
    const PLATZHALTER = [
      "Bezeichnung",
      "Artikelbezeichnung",
      "Menge",
      "Einheit",
      "Einzelpreis",
      "Artikel",
      "Leistung",
      "Leistungen",
    ];
    // Always skip column headers (without a digit)
    if (/^(artikel|menge|einheit|einzelpreis)$/i.test(id)) return;
    if (
      /^(artikel|menge|einheit|einzelpreis)\d*$/i.test(id) &&
      PLATZHALTER.includes(textContent)
    )
      return;

    // Dunning letter: do not adopt calculated display fields as input values
    // (deadline/day values are recalculated from the form inputs)
    if (belegType === "mahnung" && /^(mahnungFrist|mahnungTage)$/i.test(id))
      return;

    // Skip when identical to the placeholder of the target input
    const targetInput =
      document.getElementById(id + "Input") || document.getElementById(id);
    if (
      targetInput &&
      targetInput.placeholder &&
      targetInput.placeholder === textContent
    )
      return;

    data[id] = textContent;
  });

  // Source-derived values; review when the underlying legal basis changes.
  // Vom Export mitgegebene Vorlage hat Vorrang vor der Signaturerkennung
  // (ältere Exporte enthalten dieses Attribut noch nicht).
  const svgRoot = svgDoc.querySelector("svg");
  const vorlageAttr =
    svgRoot?.getAttribute("data-vorlage") ||
    svgRoot?.getAttribute("data-vorlage-id");
  if (vorlageAttr) {
    const wert = String(vorlageAttr).trim();
    if (/\.svg$/i.test(wert)) data.vorlage = wert;
  }

  // Parse quantity + unit (for example: "10,5 kg").
  if (data["menge1"]) {
    const mengeMatch = data["menge1"].match(/^([\d\s]+(?:\.\d+)?)\s*(.*)$/);
    if (mengeMatch) {
      // Number: remove spaces (thousands separator), then normalise
      data["_mengeRaw"] = mengeMatch[1].replace(/\s/g, "");
      data["_einheitRaw"] = mengeMatch[2].trim();
    }
  }
  if (data["menge2"]) {
    const mengeMatch2 = data["menge2"].match(/^([\d\s]+(?:\.\d+)?)\s*(.*)$/);
    if (mengeMatch2) {
      data["_menge2Raw"] = mengeMatch2[1].replace(/\s/g, "");
      data["_einheit2Raw"] = mengeMatch2[2].trim();
    }
  }
  // Input values
  const inputElements = svgDoc.querySelectorAll("input[id]");
  inputElements.forEach((input) => {
    if (input.value) {
      data[input.id] = input.value;
    }
  });

  // Fields that are addressed by CSS class instead of ID.
  const classFields = [
    // Invoice / bank statement
    { class: "rechnungsDatum", key: "rechnungsDatum" },
    { class: "aktuellesJahr", key: "aktuellesJahr" },
    { class: "kontoauszugDatum", key: "kontoauszugDatum" },
    { class: "aktuellesJahrKontoauszug", key: "aktuellesJahrKontoauszug" },
    // Receipt
    { class: "aktuellesJahrQuittung", key: "aktuellesJahrQuittung" },
    // Cash register slip
    { class: "aktuellesJahrKassenbon", key: "aktuellesJahrKassenbon" },
    { class: "kassenbonBrutto", key: "kassenbonBrutto" },
    // Asset card
    { class: "aktuellesJahrAnlagenkarte", key: "aktuellesJahrAnlagenkarte" },
    // Securities
    { class: "aktuellesJahrWertpapiere", key: "aktuellesJahrWertpapiere" },
    // Official notice
    { class: "aktuellesJahrBescheid", key: "aktuellesJahrBescheid" },
    { class: "bescheidOrt", key: "bescheidOrt" },
    { class: "bescheidStrasse", key: "bescheidStrasse" },
    { class: "bescheidOrtInhaber", key: "bescheidOrtInhaber" },
    // Dunning letter
    { class: "aktuellesJahrMahnung", key: "aktuellesJahrMahnung" },
    { class: "mahnungKontaktzeile", key: "mahnungKontaktzeile" },
    { class: "mahnungOrt", key: "mahnungOrt" },
    // Payslip
    {
      class: "aktuellesJahrLohnabrechnung",
      key: "aktuellesJahrLohnabrechnung",
    },
  ];

  classFields.forEach(({ class: cls, key }) => {
    const el = svgDoc.querySelector("." + cls);
    if (el) {
      const text = el.textContent?.trim() || "";
      if (text !== "") {
        data[key] = text;
      }
    }
  });

  // HTML receipts: extract the additional fields for e-mail, newspaper article
  // and e-invoice
  if (belegType === "email") {
    const mailRoot = svgDoc.querySelector("#mailHtml");
    const rootStyle = mailRoot ? mailRoot.getAttribute("style") || "" : "";
    if (rootStyle.includes("#2b4a73")) data.vorlage = "mail3.html";
    else if (rootStyle.includes("#e6d8ca")) data.vorlage = "mail2.html";
    else data.vorlage = "mail1.html";
    const kundeEl = svgDoc.querySelector(
      ".emailNameKunde, #emailNameKunde, .emailAdresseKunde, #emailAdresseKunde",
    );
    if (kundeEl && kundeEl.textContent.trim())
      data.emailKunde = kundeEl.textContent.trim();
    if (svgDoc.body && svgDoc.body.innerHTML.trim())
      data._rawHtml = svgDoc.body.innerHTML;
  } else if (belegType === "newspaper") {
    const hl = svgDoc.querySelector("#newspaperHeadline");
    const ct = svgDoc.querySelector("#newspaperContent");
    const sr = svgDoc.querySelector("#newspaperSource");
    const nd = svgDoc.querySelector("#newspaperDiv");
    if (hl) data.ueberschrift = hl.textContent.trim();
    if (ct) {
      data.text = ct.textContent.trim();
      if (ct.style && ct.style.columnCount) data.spalten = ct.style.columnCount;
    }
    if (sr) data.quelle = sr.textContent.replace(/^\s*Quelle:\s*/i, "").trim();
    if (nd && nd.style && nd.style.backgroundColor) {
      const bg = nd.style.backgroundColor.trim();
      const m = bg.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/i);
      data.farbe = m
        ? "#" +
          [m[1], m[2], m[3]]
            .map((x) => Number(x).toString(16).padStart(2, "0"))
            .join("")
        : bg;
    }
  } else if (belegType === "rechnung") {
    if (svgDoc.querySelector("div#rechnungSVG")) {
      const allText = svgDoc.documentElement.textContent || "";
      if (allText.includes("E-Rechnung im Posteingang"))
        data.vorlage = "e-rechnung-er.html";
      else if (allText.includes("E-Rechnung im Postausgang"))
        data.vorlage = "e-rechnung-ar.html";
    }

    // Rabatt: Anzeige "- 5 % Rabatt" -> Formwert "5"
    if (data.rabatt !== undefined) {
      const rabattText = String(data.rabatt).trim();
      const rabattMatch = rabattText.match(/(\d+(?:[.,]\d+)?)\s*%/);
      if (rabattMatch) {
        data.rabatt = rabattMatch[1].replace(",", ".");
      } else if (/^-?\s*\d+(?:[.,]\d+)?$/.test(rabattText)) {
        data.rabatt = rabattText.replace(",", ".").replace(/\s+/g, "");
      } else {
        delete data.rabatt;
      }
    }

    // Skonto: Wert aus id="skonto"; wenn im Beleg nicht angegeben -> 0
    if (data.skonto !== undefined) {
      const skontoMatch = String(data.skonto).match(/(\d+(?:[.,]\d+)?)/);
      data.skonto = skontoMatch
        ? skontoMatch[1].replace(",", ".")
        : undefined;
    }
    if (data.skonto === undefined || data.skonto === "") {
      data.skonto = "0";
    }
    if (data.skontofrist !== undefined) {
      const fristMatch = String(data.skontofrist).match(
        /(\d+(?:[.,]\d+)?)/,
      );
      data.skontofrist = fristMatch
        ? fristMatch[1].replace(",", ".")
        : undefined;
    }
    if (data.skontofrist === undefined || data.skontofrist === "") {
      data.skontofrist = "20";
    }

    // Bezugskosten: Label (id="bezugskosten") enthält die Art, der Betrag
    // steht in id="bezugskostenSumme".
    const bzkAnzeige = data.bezugskosten;
    const bzkSumme = data.bezugskostenSumme;
    const bzkAnzeigeText =
      bzkAnzeige !== undefined ? String(bzkAnzeige).trim() : "";
    if (bzkSumme !== undefined && /\d/.test(String(bzkSumme))) {
      if (bzkAnzeigeText && !/\d/.test(bzkAnzeigeText)) {
        data.bezugskostenart = bzkAnzeigeText;
      }
      data.bezugskosten = String(bzkSumme).trim();
    } else if (bzkAnzeigeText && !/\d/.test(bzkAnzeigeText)) {
      if (!/^bezugskosten$/i.test(bzkAnzeigeText)) {
        data.bezugskostenart = bzkAnzeigeText;
      }
      delete data.bezugskosten;
    }

    // Checkboxen aus den sichtbaren Textbausteinen ableiten
    const lieferbedingungText =
      data.bezugskostenBedingung !== undefined
        ? String(data.bezugskostenBedingung).trim()
        : "";
    if (lieferbedingungText) {
      data.lieferbedingung = "true";
    } else if (svgDoc.querySelector("svg")) {
      data.lieferbedingung = "false";
    }

    const eigentumsvorbehaltText =
      data.Eigentumsvorbehalt !== undefined
        ? String(data.Eigentumsvorbehalt).trim()
        : "";
    data.eigentumsvorbehalt = eigentumsvorbehaltText ? "true" : "false";
    delete data.Eigentumsvorbehalt;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // (the raw IDs contain composed sentences, not values that can be stored
  // individually). Underscore keys are internal helpers for summary + form.
  else if (belegType === "insolvenz") {
    // Administrator (template 1: with the "Rechtsanwalt" prefix, template 2:
    // without)
    const verwalterRaw =
      data.insolvenzVerwalterName || data.insolvenzVerwalterName2 || "";
    if (verwalterRaw) data._insolvenzVerwalter = verwalterRaw;

    if (data.insolvenzBoxZeile1 || data.insolvenzForderungZeile2) {
      // Template 2 "Zweifelhafte Forderung" (doubtful claim): company from the
      // public notice
      const firmaMatch = String(data.insolvenzBoxZeile2 || "").match(
        /der Firma (.+?),\s*$/,
      );
      // Source-derived values; review when the underlying legal basis changes.
      const betragMatch = String(
        data.insolvenzForderungZeile2 || "",
      ).match(/beträgt\s+((?:\d{1,3}(?:\.\d{3})*|\d+)(?:,\d{1,2})?)/);
      // Source-derived values; review when the underlying legal basis changes.
      const quoteMatch = String(
        data.insolvenzForderungZeile3 || "",
      ).match(/Insolvenzquote von\s+(\d+(?:,\d+)?)/);
      if (firmaMatch) {
        data._insolvenzFirma = firmaMatch[1].trim();
        data._insolvenzSchuldner =
          `${data._insolvenzFirma} ${data.insolvenzBoxZeile3 || ""}`.trim();
      }
      if (betragMatch) data._insolvenzBetrag = betragMatch[1];
      if (quoteMatch) data._insolvenzQuote = quoteMatch[1].replace(",", ".");
    } else if (data.insolvenzSchuldnerZeile1) {
      // Source-derived values; review when the underlying legal basis changes.
      // postal code/town combined
      data._insolvenzSchuldner = `${data.insolvenzSchuldnerZeile1} ${data.insolvenzSchuldnerZeile2 || ""}`.trim();
    }
  }

  const svgSignatur = baueSvgSignatur(svgDoc);
  if (svgSignatur) data._svgSignatur = svgSignatur;

  return data;
}
/**
 * Finds a company in the YAML company data by name, address or other features.
 *
 * @param {string} searchText Text to search for (e.g. a name block from a
 *   receipt); normalised before matching.
 * @returns {string|null} Name of the best matching company, or `null` when no
 *   company reaches the minimum score.
 */
function findCompanyInYaml(searchText) {
  if (!searchText || !yamlData || yamlData.length === 0) {
    return null;
  }

  // Normalise the search text (remove line breaks and extra spaces)
  searchText = searchText
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();

  // Extract the significant tokens of the search text
  const searchTokens = searchText
    .split(" ")
    .filter((token) => token.length > 2);

  let bestMatch = null;
  let bestScore = 0;

  // Iterate over all companies
  for (const company of yamlData) {
    const u = company.unternehmen;
    if (!u) continue;

    let score = 0;

    // Collect all comparable fields
    const compareFields = [
      u.name,
      u.rechtsform,
      `${u.name} ${u.rechtsform}`,
      u.adresse?.strasse,
      u.adresse?.ort,
      u.adresse?.plz,
      `${u.adresse?.plz} ${u.adresse?.ort}`,
      u.inhaber,
    ];

    // Build a combined string from all fields
    const companyText = compareFields
      .filter((f) => f)
      .join(" ")
      .toLowerCase()
      .replace(/\s+/g, " ");

    // Score 1: exact name match
    if (u.name && searchText.includes(u.name.toLowerCase())) {
      score += 10;
    }

    // Score 2: legal form match
    if (u.rechtsform && searchText.includes(u.rechtsform.toLowerCase())) {
      score += 5;
    }

    // Score 3: token matching
    for (const token of searchTokens) {
      if (companyText.includes(token)) {
        score += 1;
      }
    }

    // Score 4: address match
    if (
      u.adresse?.strasse &&
      searchText.includes(u.adresse.strasse.toLowerCase())
    ) {
      score += 8;
    }

    if (u.adresse?.ort && searchText.includes(u.adresse.ort.toLowerCase())) {
      score += 6;
    }

    // Score 5: postal code match
    if (u.adresse?.plz && searchText.includes(String(u.adresse.plz))) {
      score += 4;
    }

    // Check whether this match is better
    if (score > bestScore && score >= 5) {
      // A score of at least 5 is required
      bestScore = score;
      bestMatch = u.name;
    }
  }

  if (bestMatch) {
    console.log(`✓ Unternehmen gefunden: ${bestMatch} (Score: ${bestScore})`);
    return bestMatch;
  }

  console.warn(
    `⚠ Kein Unternehmen gefunden für: "${searchText.substring(0, 50)}..."`,
  );
  return null;
}

/**
 * Cleans an extracted value so it can be written into a form field.
 *
 * Select fields for companies are matched against the YAML data, numeric fields
 * lose currency symbols, units and German number formatting.
 *
 * @param {string} value Raw extracted value.
 * @param {string} fieldType Target field type (`input`, `number`, `select`, ...).
 * @param {string} elementId ID of the target element.
 * @returns {string} Cleaned value (unchanged when no rule applies).
 */
function cleanValueForInput(value, fieldType, elementId) {
  if (!value || value === "") return value;

  // Convert the value to a string
  value = String(value).trim();

  // For dropdown fields (company selection): search in the YAML data
  if (
    fieldType === "select" &&
    (elementId.includes("daten") ||
      elementId.includes("Lieferer") ||
      elementId.includes("Kunde") ||
      elementId.includes("kontoinhaber") ||
      elementId.includes("empfaenger"))
  ) {
    const foundCompany = findCompanyInYaml(value);
    if (foundCompany) {
      return foundCompany;
    }
    // If nothing was found, return the original value
    return value;
  }

  // For numeric fields: remove the formatting
  if (fieldType === "input" || fieldType === "number") {
    // Remove currency symbols
    value = value.replace(/€/g, "").trim();

    // Source-derived values; review when the underlying legal basis changes.
    value = value.replace(/\s+(Stück|stück|kg|g|m|cm|l|ml)$/i, "").trim();

    // Source-derived values; review when the underlying legal basis changes.
    if (value.includes(",")) {
      value = value.replace(/\./g, ""); // Remove thousands separators
      value = value.replace(/,/g, "."); // Replace the decimal comma
    }

    // Try to convert the value to a number
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      return String(numValue);
    }
  }

  return value;
}

/**
 * Fills the form of the receipt tab with the extracted data.
 *
 * Loads the SVG/HTML template first (when required), sets the date fields,
 * the company dropdowns and all configured fields (including a fuzzy fallback),
 * then handles the receipt types that need special treatment.
 *
 * @param {string} belegType Detected receipt type.
 * @param {Object<string, string>} extractedData Values extracted from the file.
 * @returns {Promise<number>} Number of fields that were written.
 */
async function fillFormWithExtractedData(belegType, extractedData) {
  const config = URL_PARAM_CONFIG[belegType];
  if (!config) {
    console.warn(`Keine Konfiguration für ${belegType} gefunden`);
    return 0;
  }

  // Set the template (e.g. e-rechnung-er.html, mail3.html) BEFORE
  // applySVGholen. Exported SVG templates are recognised by their structure.
  const vorlageParam = Object.values(config).find(
    (p) =>
      p &&
      p.type === "select" &&
      typeof p.elementId === "string" &&
      p.elementId.startsWith("svgDropdown"),
  );
  if (vorlageParam && !extractedData.vorlage && extractedData._svgSignatur) {
    const erkannteVorlage = await erkenneVorlageAusSignatur(
      extractedData._svgSignatur,
      vorlageParam.elementId,
    );
    if (erkannteVorlage) extractedData.vorlage = erkannteVorlage;
  }
  if (extractedData.vorlage && vorlageParam) {
    setFieldValue(vorlageParam.elementId, extractedData.vorlage, "select");
  }

  // IMPORTANT: load the SVG/HTML template before setting any data
  const needsSVGLoad = [
    "rechnung",
    "kontoauszug",
    "email",
    "quittung",
    "kassenbon",
    "lohnjournal",
    "bescheid",
    "mahnung",
    "anlagenkarte",
    "wertpapiere",
    "lohnabrechnung",
  ];

  if (needsSVGLoad.includes(belegType)) {
    console.log(`⏳ Lade SVG-Template für ${belegType}...`);
    if (typeof window.applySVGholen === "function") {
      await window.applySVGholen(true);
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  // Set the date fields directly (they are addressed by class, not by ID)
  const datumMappings = {
    rechnung: {
      raw: "rechnungsDatum",
      jahr: "aktuellesJahr",
      tagId: "tag",
      monatId: "monat",
      jahrId: "jahr",
    },
    kontoauszug: {
      raw: "kontoauszugDatum",
      jahr: "aktuellesJahrKontoauszug",
      tagId: "tagKontoauszug",
      monatId: "monatKontoauszug",
      jahrId: "jahrKontoauszug",
    },
    quittung: {
      tagId: "tagQuittung",
      tagKey: "quittungTag",
      monatId: "monatQuittung",
      monatKey: "quittungMonat",
      jahrId: "jahrQuittung",
      jahrKey: "aktuellesJahrQuittung",
    },
    kassenbon: {
      tagId: "tagKassenbon",
      tagKey: "kassenbonTag",
      monatId: "monatKassenbon",
      monatKey: "kassenbonMonat",
      jahrId: "jahrKassenbon",
      jahrKey: "aktuellesJahrKassenbon",
    },
    anlagenkarte: {
      tagId: "tagAnlagenkarte",
      tagKey: "anlagenkarteTag",
      monatId: "monatAnlagenkarte",
      monatKey: "anlagenkarteMonat",
      jahrId: "jahrAnlagenkarte",
      jahrKey: "aktuellesJahrAnlagenkarte",
    },
    wertpapiere: {
      tagId: "tagWertpapiereInput",
      tagKey: "wertpapiereTag",
      monatId: "monatWertpapiereInput",
      monatKey: "wertpapiereMonat",
      jahrId: "jahrWertpapiere",
      jahrKey: "aktuellesJahrWertpapiere",
    },
    bescheid: {
      tagId: "tagBescheid",
      tagKey: "bescheidTag",
      monatId: "monatBescheid",
      monatKey: "bescheidMonat",
      jahrId: "jahrBescheid",
      jahrKey: "aktuellesJahrBescheid",
    },
    mahnung: {
      tagId: "tagMahnung",
      tagKey: "mahnungTag",
      monatId: "monatMahnung",
      monatKey: "mahnungMonat",
      jahrId: "jahrMahnung",
      jahrKey: "aktuellesJahrMahnung",
    },
  };

  const dm = datumMappings[belegType];
  if (dm) {
    if (dm.raw && extractedData[dm.raw]) {
      const parts = extractedData[dm.raw].split(".");
      if (parts.length >= 2) {
        const tag = parts[0].padStart(2, "0");
        const monat = parts[1].padStart(2, "0");
        setFieldValue(dm.tagId, tag, "select");
        setFieldValue(dm.monatId, monat, "select");
      }
    } else if (dm.tagKey && extractedData[dm.tagKey]) {
      setFieldValue(dm.tagId, extractedData[dm.tagKey], "select");
      setFieldValue(dm.monatId, extractedData[dm.monatKey], "select");
    }
    // Year
    if (dm.jahrKey && extractedData[dm.jahrKey]) {
      setFieldValue(dm.jahrId, extractedData[dm.jahrKey], "input");
    } else if (dm.jahr && extractedData[dm.jahr]) {
      setFieldValue(dm.jahrId, extractedData[dm.jahr], "input");
    }
  }

  let fieldsSet = 0;

  // Rechnung: Felder, die im importierten Beleg nicht vorkommen, nicht mit
  // alten Formularwerten stehen lassen (sonst weicht die Vorschau ab).
  if (belegType === "rechnung") {
    if (extractedData.rabatt === undefined) {
      setFieldValue("rabattInput", "", "input");
    }
    if (extractedData.bezugskosten === undefined) {
      setFieldValue("bezugskostenInput", "", "input");
    }
    if (extractedData.bezugskostenart === undefined) {
      setFieldValue("bezugskostenArtInput", "Versand", "input");
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const FIRMEN_FELDER = {
    kassenbon: [{ key: "kassenbonName", elementId: "datenKassenbon" }],
    kontoauszug: [{ key: "kontoauszugName", elementId: "datenKontoauszug" }],
    quittung: [
      { key: "quittungName", elementId: "datenQuittung" },
      { key: "quittungNameKunde", elementId: "datenQuittungKunde" },
    ],
    anlagenkarte: [{ key: "anlagenkarteName", elementId: "datenAnlagenkarte" }],
    wertpapiere: [{ key: "wertpapiereName", elementId: "datenWertpapiere" }],
    bescheid: [{ key: "bescheidName", elementId: "datenBescheid" }],
    mahnung: [
      { key: "mahnungName", elementId: "datenMahnung" },
      { key: "mahnungKundeName", elementId: "datenMahnungEmpfaenger" },
    ],
    lohnjournal: [{ key: "lohnjournalName", elementId: "datenLohnjournal" }],
    lohnabrechnung: [
      { key: "lohnabrechnungFirmaName", elementId: "datenLohnabrechnung" },
    ],
    email: [
      { key: "emailName", elementId: "datenEmail" },
      { key: "emailKunde", elementId: "datenEmailKunde" },
    ],
  };

  // Resolve each company name to an option of the target dropdown.
  (FIRMEN_FELDER[belegType] || []).forEach(({ key, elementId }) => {
    const val = extractedData[key];
    console.log(`[Firma] ${key} = "${val}" → Dropdown ${elementId}`);
    if (!val) return;

    const firma = findCompanyInYaml(val);
    const ok = firma && setFieldValue(elementId, firma, "select");
    console.log(
      `[Firma] gefunden: ${firma}, gesetzt: ${ok}, Wert jetzt: "${document.getElementById(elementId)?.value}"`,
    );

    if (ok) {
      document
        .getElementById(elementId)
        .dispatchEvent(new Event("change", { bubbles: true }));
      fieldsSet++;
    }
  });

  // Explicit direct mapping for invoices
  // (fields that possibleKeys/fuzzy matching do not find reliably)
  if (belegType === "rechnung") {
    const direktMapping = {
      artikelInput: extractedData["artikel1"],
      artikelInput2: extractedData["artikel2"],
      mengeInput: extractedData["_mengeRaw"],
      einheitInput: extractedData["_einheitRaw"],
      mengeInput2: extractedData["_menge2Raw"],
      einheitInput2: extractedData["_einheit2Raw"],
      einzelpreisInput: extractedData["einzelpreis1"]
        ? extractedData["einzelpreis1"].replace(/[€\s]/g, "").replace(",", ".")
        : undefined,
      einzelpreisInput2: extractedData["einzelpreis2"]
        ? extractedData["einzelpreis2"].replace(/[€\s]/g, "").replace(",", ".")
        : undefined,
    };
    for (const [inputId, val] of Object.entries(direktMapping)) {
      if (val !== undefined && val !== "") {
        const el = document.getElementById(inputId);
        if (el) {
          el.value = val;
          fieldsSet++;
          console.log(`✓ Direkt-Mapping: ${inputId} = ${val}`);
        }
      }
    }
  }

  // Iterate over all possible fields of this receipt type
  for (const [paramName, paramConfig] of Object.entries(config)) {
    const possibleKeys = [
      paramConfig.elementId,
      paramName,
      paramConfig.elementId.replace("Input", ""),
      paramConfig.elementId.replace("Input", "1"),
      belegType + paramName.charAt(0).toUpperCase() + paramName.slice(1),
    ];

    let valueFound = false;

    for (const key of possibleKeys) {
      if (extractedData[key] !== undefined && extractedData[key] !== "") {
        let cleanedValue = cleanValueForInput(
          extractedData[key],
          paramConfig.type,
          paramConfig.elementId,
        );
        const success = setFieldValue(
          paramConfig.elementId,
          cleanedValue,
          paramConfig.type,
        );
        if (success) {
          fieldsSet++;
          valueFound = true;
          console.log(`✓ Setze ${paramConfig.elementId} = ${cleanedValue}`);
          break;
        }
      }
    }

    if (!valueFound) {
      for (const [dataKey, dataValue] of Object.entries(extractedData)) {
        // NEVER fuzzy-match year fields
        if (paramConfig.elementId.startsWith("jahr")) continue;

        const keyLower = dataKey.toLowerCase();
        const paramLower = paramName.toLowerCase();

        if (keyLower.includes(paramLower) || paramLower.includes(keyLower)) {
          let cleanedValue = cleanValueForInput(
            dataValue,
            paramConfig.type,
            paramConfig.elementId,
          );
          const success = setFieldValue(
            paramConfig.elementId,
            cleanedValue,
            paramConfig.type,
          );
          if (success) {
            fieldsSet++;
            console.log(
              `✓ Setze ${paramConfig.elementId} = ${cleanedValue} (fuzzy match)`,
            );
            break;
          }
        }
      }
    }
  }

  // Lohnsteuertabelle: Vorschau nach dem Übernehmen der Eingaben neu aufbauen
  if (belegType === "lohnsteuertabelle") {
    if (typeof window.lohnsteuertabelleErstellen === "function") {
      window.lohnsteuertabelleErstellen();
    }
  }

  // Rechnung: importierte Eingaben (inkl. Rabatt, Eigentumsvorbehalt und
  // Vorlage) direkt in die Vorschau übernehmen
  if (belegType === "rechnung" && typeof window.applySVGholen === "function") {
    await window.applySVGholen(true);
  }

  if (belegType === "lieferantenbewertung") {
    if (typeof window.lieferantenbewertungErstellen === "function") {
      window.lieferantenbewertungErstellen();
    }
  }

  if (belegType === "email" && extractedData._rawHtml) {
    const emailContainer = document.getElementById("emailContainer");
    if (emailContainer) {
      emailContainer.innerHTML = extractedData._rawHtml;
      fieldsSet++;
    }
  } else if (belegType === "newspaper") {
    const colRange = document.getElementById("newspaperColumnRange");
    const colVal = document.getElementById("newspaperColumnValue");
    if (colRange && colVal) colVal.innerText = colRange.value;
    const applyBtn = document.getElementById("newspaperApplyChangesButton");
    if (applyBtn) applyBtn.click();
    const nd = document.getElementById("newspaperDiv");
    const nc = document.getElementById("newspaperContent");
    const colorIn = document.getElementById("newspaperColorInput");
    if (nd && colorIn) nd.style.backgroundColor = colorIn.value;
    if (nc && colRange) nc.style.columnCount = colRange.value;
  }

  // Dunning letter: map the display/date values correctly (after the generic
  // run)
  if (belegType === "mahnung") {
    // Derive the dunning level from the letter title
    const titelText = String(extractedData["mahnungTitel"] || "");
    const stufeSel = document.getElementById("mahnungStufeInput");
    if (stufeSel) {
      if (/letzte/i.test(titelText)) stufeSel.value = "3";
      else if (/erinnerung/i.test(titelText)) stufeSel.value = "1";
      else if (/mahnung/i.test(titelText)) stufeSel.value = "2";
    }

    // Source-derived values; review when the underlying legal basis changes.
    const rdMatch = String(extractedData["mahnungRechnungsdatum"] || "").match(
      /(\d{1,2})\.(\d{1,2})\.(\d{2,4})/,
    );
    if (rdMatch) {
      let rdJahr = rdMatch[3];
      if (rdJahr.length === 2) rdJahr = "20" + rdJahr;
      const rdInput = document.getElementById("mahnungRechnungsdatumInput");
      if (rdInput)
        rdInput.value = `${rdJahr}-${rdMatch[2].padStart(2, "0")}-${rdMatch[1].padStart(2, "0")}`;
    }

    // Interest rate from the display in the letter ("10,52")
    const zinsText = String(extractedData["mahnungZinssatzText"] || "").replace(
      ",",
      ".",
    );
    const zinsWert = parseFloat(zinsText.replace(/[^\d.]/g, ""));
    const zinsInput = document.getElementById("mahnungZinssatzInput");
    if (zinsInput && !isNaN(zinsWert)) zinsInput.value = zinsWert;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // load+fill the template (after the generic run, so reason/date/deadline are
  // already set)
  if (belegType === "insolvenz") {
    const istVorlage2 = !!(
      extractedData.insolvenzBoxZeile1 || extractedData.insolvenzForderungZeile2
    );
    const vorlageSel = document.getElementById("svgDropdownInsolvenz");
    const zielVorlage =
      extractedData.vorlage ||
      (istVorlage2 ? "insolvenz2.svg" : "insolvenz1.svg");
    if (
      vorlageSel &&
      [...vorlageSel.options].some((o) => o.value === zielVorlage)
    ) {
      vorlageSel.value = zielVorlage;
      fieldsSet++;
    }

    // Put debtor/administrator into the dropdowns via the YAML matcher
    /**
     * Selects the option of a company dropdown that matches a text.
     *
     * @param {string} elementId ID of the company dropdown.
     * @param {string} searchText Text used to search the YAML company data.
     * @returns {boolean} `true` when a matching option was selected.
     */
    const setzeUnternehmen = (elementId, searchText) => {
      if (!searchText) return false;
      const firma = findCompanyInYaml(searchText);
      const sel = document.getElementById(elementId);
      if (firma && sel && [...sel.options].some((o) => o.value === firma)) {
        sel.value = firma;
        return true;
      }
      return false;
    };
    if (
      setzeUnternehmen(
        "datenInsolvenzSchuldner",
        extractedData._insolvenzSchuldner ||
          [
            extractedData.insolvenzSchuldnerZeile1,
            extractedData.insolvenzSchuldnerZeile2,
          ]
            .filter(Boolean)
            .join(" "),
      )
    )
      fieldsSet++;
    if (
      setzeUnternehmen(
        "datenInsolvenzVerwalter",
        extractedData._insolvenzVerwalter,
      )
    )
      fieldsSet++;

    // Amount (German notation can be taken over directly) + rate for template 2
    if (extractedData._insolvenzBetrag) {
      const betragInput = document.getElementById("insolvenzForderungBetragInput");
      if (betragInput) {
        betragInput.value = extractedData._insolvenzBetrag;
        fieldsSet++;
      }
    }
    if (extractedData._insolvenzQuote) {
      const quoteInput = document.getElementById("insolvenzQuoteInput");
      if (quoteInput) {
        quoteInput.value = String(extractedData._insolvenzQuote).replace(".", ",");
        fieldsSet++;
      }
    }

    // Load the SVG for the selected procedure type and insert the data
    if (typeof window.insolvenzApplySVGholen === "function") {
      await window.insolvenzApplySVGholen(true);
    }
  }

  console.log(`${fieldsSet} Felder wurden befüllt`);
  return fieldsSet;
}
/**
 * Helper: reads a file as text.
 *
 * @param {File} file File to read.
 * @returns {Promise<string>} Resolves with the file content.
 */
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    // Resolve with the file content once the reader has finished.
    reader.onload = (e) => {
      resolve(e.target.result);
    };

    // Reject with a German error message when reading fails.
    reader.onerror = (e) => {
      reject(new Error("Fehler beim Lesen der Datei"));
    };

    reader.readAsText(file);
  });
}

/**
 * Updates the import status line and logs the message.
 *
 * @param {string} message Status text (German UI string).
 * @param {string} [type="info"] Visual style: `info`, `success`, `error` or
 *   `warning`.
 * @returns {void}
 */
function updateBelegImportStatus(message, type = "info") {
  const statusElement = document.getElementById("belegImportStatus");
  if (!statusElement) return;

  statusElement.textContent = message;

  // Set the background colour according to the type
  const colors = {
    info: "#e3f2fd",
    success: "#e8f5e9",
    error: "#ffebee",
    warning: "#fff3e0",
  };

  statusElement.style.backgroundColor = colors[type] || colors.info;

  // Log to the console
  const logFn = type === "error" ? console.error : console.log;
  logFn(`[Beleg-Import] ${message}`);
}

// Source-derived values; review when the underlying legal basis changes.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    handleBelegImport,
    detectBelegType,
    extractBelegData,
    fillFormWithExtractedData,
  };
}
