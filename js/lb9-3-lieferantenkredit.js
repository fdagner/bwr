/**
 * @file Lieferantenkredit: Skonto, Kontokorrentzinsen und effektiver Jahreszins.
 *
 * Provides the generator for the associated page `lb9-3-lieferantenkredit.html`:
 * random purchase cases with cash discount, a timeline as inline SVG, the
 * invoice receipt button and a step-by-step solution.
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================
let kunde = "<i>[Modellunternehmen]</i>";
let aktuellerArtikel = null;
let aktuellerLieferant = "";
let letzteLieferantenkreditAufgabe = null;
/** Strukturierte Daten der zuletzt erzeugten Aufgabe (für den SCORM-Export). */
let letzteLieferantenkreditDaten = null;

// Umsatzsteuersatz zentral aus utils.js (identisch zum Beleg).
const LK_UST_SATZ = UST_REGEL;

// ============================================================================
// ZUFALLSKONDITIONEN
// ============================================================================
const LK_NETTOBETRAEGE = [
  2400, 3200, 3800, 4500, 5200, 6000, 6800, 7500, 8400, 9600, 10800, 12000,
];

// Skonto, Skontofrist und Zahlungsziel sind so kombiniert, dass der
// Lieferantenkredit deutlich teurer ist als der Kontokorrentkredit.
const LK_KONDITIONEN = [
  { skonto: 2, frist: 10, ziel: 30 },
  { skonto: 3, frist: 10, ziel: 30 },
  { skonto: 2, frist: 14, ziel: 30 },
  { skonto: 3, frist: 14, ziel: 45 },
  { skonto: 2, frist: 10, ziel: 45 },
  { skonto: 2, frist: 10, ziel: 60 },
  { skonto: 1, frist: 10, ziel: 30 },
];

const LK_KONTOKORRENTZINSEN = [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12];

// Fallback-Werkstoffe für Unternehmen ohne hinterlegte Werkstoffe. Der Name
// nennt die konkrete Werkstoffart, damit Aufgabentext und Buchungssatz passen.
const LK_FALLBACK_WERKSTOFFE = {
  AWR: { name: "Rohstoffe", einheit: "kg" },
  AWF: { name: "Fremdbauteile", einheit: "Stk" },
  AWH: { name: "Hilfsstoffe", einheit: "kg" },
  AWB: { name: "Betriebsstoffe", einheit: "Liter" },
};

// ============================================================================
// STYLES FÜR DIE AUSGABE
// ============================================================================
const LK_STYLES = {
  h2: "font-size:1.3em;",
  h3: "font-size:1.1em;",
  aufgabeBox:
    "color: #000;padding:14px 18px;margin-bottom:16px;line-height:1.7;",
  aufgabeOl: "margin:6px 0 0 18px;padding:0;",
  aufgabeLi: "margin-bottom:5px;",
  kartenGrid:
    "display:grid;grid-template-columns:1fr;gap:14px;margin:10px 0 14px;",
  karte:
    "border:1px solid #ccc;border-radius:8px;padding:16px 18px;background:#fff;font-size:0.93em;font-family:inherit;",
  karteTitel:
    "font-weight:700;font-size:1.05em;margin-bottom:10px;color:#1a237e;",
  table:
    "width:100%;border-collapse:collapse;font-size:0.95em;margin-bottom:8px;",
  td: "padding:3px 4px;border-bottom:1px solid #eee;",
  tdR: "padding:3px 4px;border-bottom:1px solid #eee;text-align:right;font-family:'Courier New',monospace;white-space:nowrap;",
  tdErg: "padding:3px 4px;font-weight:700;border-top:1px solid #bbb;",
  tdErgR:
    "padding:3px 4px;text-align:right;font-family:'Courier New',monospace;white-space:nowrap;font-weight:700;border-top:1px solid #bbb;",
  formel: "font-size:0.8em;color:#666;margin:2px 0 10px;",
  fazitOk:
    "margin-top:16px;padding:12px 16px;background:#f1f8f1;border-left:4px solid #2e7d32;border-radius:0 6px 6px 0;font-size:0.95em;line-height:1.7;",
  fazit:
    "margin-top:12px;padding:12px 16px;background:#fff8e1;border-left:4px solid #f9a825;border-radius:0 6px 6px 0;font-size:0.95em;line-height:1.7;",
};

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

/** Punkte je Aufgabe in der Reihenfolge der Aufgabenstellung. */
const LK_PUNKTE = [3, 6, 2, 2, 2];

/** Erläuterung der Punkte je Aufgabe (für Bepunktungsschema und Tooltip). */
const LK_PUNKTE_DETAIL = [
  "Buchungssatz der Eingangsrechnung (3 Konten)",
  "4 Punkte Buchungssatz der Zahlung, 2 Punkte Nebenrechnung (Skonto netto und Überweisungsbetrag)",
  "Kreditlaufzeit in Tagen und Kreditkosten (Zinsen)",
  "Berechnung des Finanzierungsgewinns und ausdrückliche Benennung als Finanzierungsgewinn",
  "Effektiver Jahreszins des Lieferantenkredits",
];

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „3 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function lkPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Gesamtpunktzahl der Aufgabe.
 *
 * @returns {number} Summe der Punkte.
 */
function lkGesamtPunkte() {
  return LK_PUNKTE.reduce((s, p) => s + p, 0);
}

/**
 * Baut das Klartext-Label über der Lösung.
 *
 * @returns {string} Beschriftung.
 */
function lkGesamtPunkteText() {
  return `Insgesamt ${lkPunkteText(lkGesamtPunkte())}`;
}

/**
 * Baut den grauen Punkte-Tag (Badge) für die Lösung – wie auf der Seite
 * „Sachanlagen".
 *
 * @param {number} punkte Punktzahl der Aufgabe.
 * @param {string} [titel] Tooltip-Text.
 * @returns {string} HTML des Tags.
 */
function lkPunkteTag(punkte, titel) {
  const tooltip = titel ? ` title="${escapeHtml(titel)}"` : "";
  return (
    `<span${tooltip} style="display:inline-block; padding:2px 10px; border-radius:12px; ` +
    "background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; " +
    'line-height:1.7; letter-spacing:0.02em; white-space:nowrap; margin-left:8px; ' +
    `vertical-align:middle;">${lkPunkteText(punkte)}</span>`
  );
}

// ============================================================================
// HILFSFUNKTIONEN
// ============================================================================
/**
 * Escapes text for inline SVG output (shared `escapeHtml` from utils.js).
 *
 * @param {unknown} value Raw value.
 * @returns {string} Escaped string.
 */
function lkEscapeXml(value) {
  return escapeHtml(value);
}

/**
 * Returns the company object of a YAML entry.
 *
 * @param {Object} eintrag YAML entry.
 * @returns {Object} Company object.
 */
function lkGetUnternehmen(eintrag) {
  if (eintrag && eintrag.unternehmen) return eintrag.unternehmen;
  return eintrag || {};
}

/**
 * Formats a percentage.
 *
 * @param {number} value Percentage value.
 * @returns {string} Formatted percentage with HTML space.
 */
function lkFmtProzent(value) {
  return `${formatNumber(value, 0, 2)}&nbsp;%`;
}

/**
 * Reads a numeric input value.
 *
 * @param {string} id Element id.
 * @param {number} fallback Fallback value.
 * @returns {number} Parsed value.
 */
function lkLeseInput(id, fallback) {
  const el = document.getElementById(id);
  if (!el || el.value === "") return fallback;
  const value = parseFloat(String(el.value).replace(",", "."));
  return isNaN(value) ? fallback : value;
}

/**
 * Reads the purchase date from the date input.
 *
 * Falls back to today when the field is empty or contains an invalid value.
 *
 * @returns {Date} Purchase date at local midnight.
 */
function lkLeseKaufdatum() {
  const el = document.getElementById("lkKaufdatum");
  const raw = el ? String(el.value || "").trim() : "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Formats a date as `TT.MM.` for the task text.
 *
 * The year is intentionally omitted in the Geschäftsfall; the receipts keep it.
 *
 * @param {Date} datum Date to format.
 * @returns {string} Short date.
 */
function lkFormatiereDatumKurz(datum) {
  const tag = String(datum.getDate()).padStart(2, "0");
  const monat = String(datum.getMonth() + 1).padStart(2, "0");
  return `${tag}.${monat}.`;
}

/**
 * Returns today's date as value for `<input type="date">` (`JJJJ-MM-TT`).
 *
 * @returns {string} ISO date without time.
 */
function lkHeutigesDatumIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

// ============================================================================
// UNTERNEHMEN UND ARTIKEL
// ============================================================================
/**
 * Fills the company dropdown.
 *
 * @returns {void}
 */
function lkFillCompanyDropdown() {
  const sel = document.getElementById("lkKunde");
  if (!sel || !window.yamlData || yamlData.length === 0) return;

  const sortiert = [...yamlData].sort((a, b) => {
    const ua = lkGetUnternehmen(a);
    const ub = lkGetUnternehmen(b);
    const brancheA = ua.branche || "";
    const brancheB = ub.branche || "";
    return brancheA !== brancheB
      ? brancheA.localeCompare(brancheB)
      : (ua.name || "").localeCompare(ub.name || "");
  });

  sel.innerHTML = "";
  const leer = document.createElement("option");
  leer.value = "";
  leer.textContent = "— bitte Unternehmen auswählen —";
  leer.disabled = true;
  leer.selected = true;
  sel.appendChild(leer);

  sortiert.forEach((eintrag) => {
    const u = lkGetUnternehmen(eintrag);
    if (!u.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent =
      (u.branche ? `${u.branche} – ` : "") +
      `${u.name} ${u.rechtsform || ""}`.trim();
    sel.appendChild(option);
  });
}

/**
 * Selects the company stored as "myCompany" in localStorage.
 *
 * @returns {void}
 */
function lkAutoSelectMyCompany() {
  const myCompany = localStorage.getItem("myCompany");
  if (!myCompany) return;
  document.querySelectorAll("select.meinUnternehmen").forEach((dropdown) => {
    const match = Array.from(dropdown.options).find(
      (option) => option.value === myCompany,
    );
    if (match) {
      dropdown.value = myCompany;
      dropdown.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

/**
 * Selects a default company with raw materials when none is chosen.
 *
 * @returns {void}
 */
function lkWaehleStandardUnternehmen() {
  const sel = document.getElementById("lkKunde");
  if (!sel || sel.value) return;
  if (!window.yamlData || yamlData.length === 0) return;

  const mitWerkstoffen = yamlData.filter(
    (eintrag) => lkArtikelDesUnternehmens(lkGetUnternehmen(eintrag)).length > 0,
  );
  const auswahl = mitWerkstoffen.length > 0 ? mitWerkstoffen : yamlData;
  const eintrag = auswahl[0];
  const name = lkGetUnternehmen(eintrag).name;
  if (!name) return;

  sel.value = name;
  kunde = name;
}

/**
 * Returns all raw/auxiliary material articles of a company.
 *
 * @param {Object} unternehmen Company object.
 * @returns {Array<Object>} Article list.
 */
function lkArtikelDesUnternehmens(unternehmen) {
  const werkstoffe = unternehmen?.werkstoffe;
  if (!werkstoffe) return [];

  const artikel = [];
  ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
    const liste = werkstoffe[konto];
    if (!Array.isArray(liste)) return;
    liste.forEach((eintrag) => {
      if (typeof eintrag === "string") {
        artikel.push({
          name: eintrag,
          einheit: "Stk",
          konto: konto,
          stammlieferant: null,
        });
      } else if (eintrag && eintrag.name) {
        artikel.push({
          name: eintrag.name,
          einheit: eintrag.einheit || "Stk",
          konto: konto,
          stammlieferant: eintrag.stammlieferant || null,
        });
      }
    });
  });
  return artikel;
}

/**
 * Chooses an article for the selected company and a matching supplier.
 *
 * @param {boolean} zufaellig Whether to pick a new random article.
 * @returns {{artikel: Object, lieferant: string}} Chosen article and supplier.
 */
function lkWaehleArtikelUndLieferant(zufaellig) {
  const kundeName = document.getElementById("lkKunde")?.value?.trim() || "";
  const kundeEintrag = (window.yamlData || []).find(
    (eintrag) => lkGetUnternehmen(eintrag).name === kundeName,
  );
  const kundeU = kundeEintrag ? lkGetUnternehmen(kundeEintrag) : {};
  const artikelListe = lkArtikelDesUnternehmens(kundeU);

  let artikel = null;
  if (artikelListe.length > 0) {
    if (
      !zufaellig &&
      aktuellerArtikel &&
      artikelListe.some((a) => a.name === aktuellerArtikel.name)
    ) {
      artikel = artikelListe.find((a) => a.name === aktuellerArtikel.name);
    } else {
      artikel = pick(artikelListe);
    }
  } else {
    // Ohne hinterlegte Werkstoffe eine konkrete Werkstoffart verwenden, damit
    // Aufgabentext und Buchungssatz (Aufwandskonto) zusammenpassen.
    if (
      !zufaellig &&
      aktuellerArtikel &&
      aktuellerArtikel.fallback &&
      LK_FALLBACK_WERKSTOFFE[aktuellerArtikel.konto]
    ) {
      artikel = aktuellerArtikel;
    } else {
      const konto = pick(Object.keys(LK_FALLBACK_WERKSTOFFE));
      const vorlage = LK_FALLBACK_WERKSTOFFE[konto];
      artikel = {
        name: vorlage.name,
        einheit: vorlage.einheit,
        konto: konto,
        stammlieferant: null,
        fallback: true,
      };
    }
  }

  let lieferant = "";
  if (artikel.stammlieferant) {
    const stammlieferant = (window.yamlData || []).find(
      (eintrag) =>
        String(lkGetUnternehmen(eintrag).id).trim() ===
        String(artikel.stammlieferant).trim(),
    );
    if (stammlieferant) {
      lieferant = lkGetUnternehmen(stammlieferant).name || "";
    }
  }

  if (!lieferant) {
    const werkstoffLieferanten = (window.yamlData || []).filter((eintrag) => {
      const u = lkGetUnternehmen(eintrag);
      return (
        u.name &&
        u.name !== kundeName &&
        (u.branche === "Werkstoffe" || u.branche === "Werkstoff")
      );
    });
    if (werkstoffLieferanten.length > 0) {
      lieferant = lkGetUnternehmen(pick(werkstoffLieferanten)).name;
    }
  }

  if (!lieferant) lieferant = "Werkstoffunion";

  aktuellerArtikel = artikel;
  aktuellerLieferant = lieferant;
  return { artikel, lieferant };
}

// ============================================================================
// BELEG
// ============================================================================
/**
 * Builds the URL of the incoming invoice receipt.
 *
 * @param {Object} daten Task data.
 * @returns {string} Receipt URL.
 */
function lkErstelleBelegUrl(daten) {
  const params = new URLSearchParams();
  const kaufdatum =
    daten.kaufdatum instanceof Date ? daten.kaufdatum : new Date();

  params.set("beleg", "rechnung");
  params.set("lieferer", daten.lieferant);
  params.set("kunde", daten.kunde);
  params.set("artikel1", daten.artikel.name);
  params.set("menge1", "1");
  params.set("einheit1", daten.artikel.einheit || "Stk");
  params.set("einzelpreis1", String(daten.netto));
  params.set("umsatzsteuer", String(LK_UST_SATZ));
  params.set("zahlungsziel", String(daten.ziel));
  params.set("skonto", String(daten.skonto));
  params.set("skontofrist", String(daten.frist));
  params.set("tag", String(kaufdatum.getDate()).padStart(2, "0"));
  params.set("monat", String(kaufdatum.getMonth() + 1).padStart(2, "0"));
  params.set("jahr", String(kaufdatum.getFullYear()));

  return `belege.html?${params.toString()}`;
}

/**
 * Builds the URL of the bank statement for the invoice transfer.
 *
 * @param {Object} daten Task data.
 * @returns {string} Bank statement URL.
 */
function lkErstelleKontoauszugUrl(daten) {
  const params = new URLSearchParams();

  // Die Überweisung erfolgt innerhalb der Skontofrist, gerechnet ab Kaufdatum.
  const zahlungsDatum =
    daten.kaufdatum instanceof Date ? new Date(daten.kaufdatum) : new Date();
  zahlungsDatum.setDate(zahlungsDatum.getDate() + daten.frist);

  // Vorgangstext auf das Beleg-Limit (45 Zeichen) begrenzen.
  const skontoText =
    daten.skonto > 0
      ? ` abzgl. ${formatNumber(daten.skonto, 0, 2)} % Skonto`
      : "";
  const maxNameLaenge = Math.max(
    1,
    45 - "Rechnung ".length - skontoText.length,
  );
  let artikelName = daten.artikel.name;
  if (artikelName.length > maxNameLaenge) {
    artikelName =
      maxNameLaenge > 1
        ? `${artikelName.slice(0, maxNameLaenge - 1).trimEnd()}…`
        : artikelName.slice(0, maxNameLaenge);
  }
  const vorgang = `Rechnung ${artikelName}${skontoText}`;

  // Alter Kontostand: mindestens 20.000 € über dem Überweisungsbetrag.
  const kontostandAlt = Math.ceil((daten.ueberweisung + 20000) / 1000) * 1000;

  params.set("beleg", "kontoauszug");
  params.set("kontoinhaber", daten.kunde);
  params.set("vorgang1", vorgang);
  params.set("wertstellung1", `-${daten.ueberweisung.toFixed(2)}`);
  params.set("kontostand_alt", String(kontostandAlt));
  params.set("tag", String(zahlungsDatum.getDate()).padStart(2, "0"));
  params.set("monat", String(zahlungsDatum.getMonth() + 1).padStart(2, "0"));
  params.set("jahr", String(zahlungsDatum.getFullYear()));

  return `belege.html?${params.toString()}`;
}

/**
 * Renders the receipt buttons in the button column.
 *
 * @param {Object} daten Task data.
 * @returns {void}
 */
function lkRenderBelegButton(daten) {
  const column = document.getElementById("button-column");
  if (!column) return;

  const rechnungUrl = lkErstelleBelegUrl(daten);
  const kontoauszugUrl = lkErstelleKontoauszugUrl(daten);
  column.innerHTML = `
    <button class="geschaeftsfall-beleg-button"
      data-url="${rechnungUrl.replace(/&/g, "&amp;")}"
      data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      style="width:100%;padding:10px 12px;font-size:14px;line-height:1.35;">
      📄 Eingangsrechnung öffnen
    </button>
    <button class="geschaeftsfall-beleg-button"
      data-url="${kontoauszugUrl.replace(/&/g, "&amp;")}"
      data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      style="width:100%;padding:10px 12px;font-size:14px;line-height:1.35;margin-top:8px;">
      🏦 Kontoauszug öffnen
    </button>`;
}

// ============================================================================
// BERECHNUNG
// ============================================================================
/**
 * Calculates the supplier credit case.
 *
 * @param {number} netto Net invoice amount.
 * @param {number} skonto Skonto in percent.
 * @param {number} frist Skonto period in days.
 * @param {number} ziel Payment target in days.
 * @param {number} zins Kontokorrent interest rate p. a.
 * @returns {Object} Calculation results.
 */
function lkBerechne(netto, skonto, frist, ziel, zins) {
  const ustBetrag = roundToTwoDecimals((netto * LK_UST_SATZ) / 100);
  const brutto = roundToTwoDecimals(netto + ustBetrag);
  const skontoBetrag = roundToTwoDecimals((brutto * skonto) / 100);
  const ueberweisung = roundToTwoDecimals(brutto - skontoBetrag);
  const tage = ziel - frist;
  const zinsen =
    tage > 0
      ? roundToTwoDecimals((ueberweisung * zins * tage) / (100 * 360))
      : 0;
  // Im Skontobetrag steckt Umsatzsteuer. Sie wird beim Kunden als Vorsteuer
  // berichtigt und ist deshalb kein echter Vorteil: Nettoskonto = Skonto
  // ohne Umsatzsteueranteil.
  const skontoUst = roundToTwoDecimals(
    (skontoBetrag * LK_UST_SATZ) / (100 + LK_UST_SATZ),
  );
  const nettoSkonto = roundToTwoDecimals(skontoBetrag - skontoUst);
  const ersparnis = roundToTwoDecimals(nettoSkonto - zinsen);
  const effektivzins =
    tage > 0 && ueberweisung > 0
      ? roundToTwoDecimals((nettoSkonto * 100 * 360) / (ueberweisung * tage))
      : 0;

  return {
    netto,
    skonto,
    frist,
    ziel,
    zins,
    ustBetrag,
    brutto,
    skontoBetrag,
    skontoUst,
    ueberweisung,
    tage,
    zinsen,
    nettoSkonto,
    ersparnis,
    effektivzins,
  };
}

// ============================================================================
// ZEITSTRAHL (SVG)
// ============================================================================
/**
 * Builds the payment-terms timeline as inline SVG.
 *
 * @param {Object} info Calculated task data.
 * @param {string} datum Rechnung date as text.
 * @returns {string} SVG markup.
 */
function lkErstelleZeitstrahlSvg(info, datum) {
  const width = 820;
  const height = 360;
  const xStart = 110;
  const xEnd = 738;
  const yLine = 158;
  const span = xEnd - xStart;
  const anteil = info.ziel > 1 ? (info.frist - 1) / (info.ziel - 1) : 0;
  const xFrist = Math.max(
    xStart + 95,
    Math.min(xEnd - 95, xStart + anteil * span),
  );
  const mitteSkonto = (xStart + xFrist) / 2;
  const mitteKredit = (xFrist + xEnd) / 2;
  const fristLabel = `Skonto: ${info.frist} Tage`;
  const kreditLabel = `Kredit: ${info.tage} Tage · Zinsen ${formatCurrency(info.zinsen)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="lkZeitstrahlTitel lkZeitstrahlBeschreibung" style="max-width:100%;height:auto;background:#ffffff;border:1px solid #d8dde3;border-radius:8px;font-family:Arial,Helvetica,sans-serif;">
  <title id="lkZeitstrahlTitel">Zeitstrahl: Zahlungsbedingungen und Lieferantenkredit</title>
  <desc id="lkZeitstrahlBeschreibung">Rechnungseingang am Tag 1, Skontofrist am Tag ${info.frist}, Zahlungsziel am Tag ${info.ziel}.</desc>
  <rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff"/>

  <text x="24" y="34" font-size="18" font-weight="700" fill="#1a237e">Zahlungsbedingungen im Zeitverlauf</text>
  <text x="24" y="55" font-size="12" fill="#555">Rechnung vom ${lkEscapeXml(datum)} · Bruttobetrag ${lkEscapeXml(formatCurrency(info.brutto))}</text>

  <!-- Zonen -->
  <rect x="${xStart}" y="143" width="${xFrist - xStart}" height="30" fill="#2e7d32" opacity="0.09"/>
  <rect x="${xFrist}" y="143" width="${xEnd - xFrist}" height="30" fill="#1565c0" opacity="0.09"/>

  <!-- Zeitachse -->
  <line x1="${xStart}" y1="${yLine}" x2="${xEnd}" y2="${yLine}" stroke="#333333" stroke-width="3"/>
  <polygon points="${xEnd},${yLine - 7} ${xEnd + 14},${yLine} ${xEnd},${yLine + 7}" fill="#333333"/>

  <!-- Tag 1: Rechnungseingang -->
  <circle cx="${xStart}" cy="${yLine}" r="9" fill="#333333"/>
  <text x="${xStart}" y="100" font-size="14" font-weight="700" fill="#333333" text-anchor="middle">Tag 1</text>
  <text x="${xStart}" y="119" font-size="12" fill="#333333" text-anchor="middle">Rechnungseingang</text>
  <text x="${xStart}" y="136" font-size="11" fill="#666666" text-anchor="middle">${lkEscapeXml(formatCurrency(info.brutto))} brutto</text>

  <!-- Skontofrist -->
  <circle cx="${xFrist}" cy="${yLine}" r="9" fill="#2e7d32"/>
  <text x="${xFrist}" y="188" font-size="14" font-weight="700" fill="#2e7d32" text-anchor="middle">Tag ${info.frist}</text>
  <text x="${xFrist}" y="207" font-size="12" fill="#2e7d32" text-anchor="middle">Skontofrist</text>
  <text x="${xFrist}" y="225" font-size="11" fill="#2e7d32" text-anchor="middle">${formatNumber(info.skonto, 0, 2)} % Skonto = ${lkEscapeXml(formatCurrency(info.skontoBetrag))}</text>

  <!-- Zahlungsziel -->
  <circle cx="${xEnd}" cy="${yLine}" r="9" fill="#1565c0"/>
  <text x="${xEnd}" y="188" font-size="14" font-weight="700" fill="#1565c0" text-anchor="end">Tag ${info.ziel}</text>
  <text x="${xEnd}" y="207" font-size="12" fill="#1565c0" text-anchor="end">Zahlungsziel</text>
  <text x="${xEnd}" y="225" font-size="11" fill="#1565c0" text-anchor="end">brutto ${lkEscapeXml(formatCurrency(info.brutto))}</text>

  <!-- Klammern -->
  <path d="M ${xStart} 246 v 10 H ${xFrist} v -10" fill="none" stroke="#2e7d32" stroke-width="2"/>
  <text x="${mitteSkonto}" y="274" font-size="12" font-weight="700" fill="#2e7d32" text-anchor="middle">${lkEscapeXml(fristLabel)}</text>

  <path d="M ${xFrist} 246 v 10 H ${xEnd} v -10" fill="none" stroke="#1565c0" stroke-width="2"/>
  <text x="${mitteKredit}" y="274" font-size="12" font-weight="700" fill="#1565c0" text-anchor="middle">${lkEscapeXml(kreditLabel)}</text>

  <text x="${width / 2}" y="306" font-size="12" fill="#555555" text-anchor="middle">Überweisungsbetrag bei Skonto: ${lkEscapeXml(formatCurrency(info.ueberweisung))} (${lkEscapeXml(formatCurrency(info.brutto))} − ${lkEscapeXml(formatCurrency(info.skontoBetrag))})</text>
  <text x="${width / 2}" y="326" font-size="12" fill="#555555" text-anchor="middle">Kontokorrentzinsen: ${lkEscapeXml(formatCurrency(info.zinsen))} für ${info.tage} Tage bei ${formatNumber(info.zins, 0, 2)} % p. a.</text>
</svg>`;
}

/**
 * Renders the timeline into its own block outside the editor.
 *
 * @param {Object} info Calculated task data.
 * @param {string} datum Rechnung date as text.
 * @returns {void}
 */
function lkRenderZeitstrahl(info, datum) {
  const ziel = document.getElementById("lkZeitstrahl");
  if (!ziel) return;
  ziel.innerHTML = lkErstelleZeitstrahlSvg(info, datum);
}

/**
 * Returns the timeline SVG element.
 *
 * @returns {SVGElement|null} SVG element or null.
 */
function lkZeitstrahlSvg() {
  const container = document.getElementById("lkZeitstrahl");
  return container ? container.querySelector("svg") : null;
}

/**
 * Downloads the timeline as a standalone SVG file.
 *
 * @returns {void}
 */
function downloadZeitstrahlSvg() {
  const svg = lkZeitstrahlSvg();
  if (!svg) return zeigeModal("Kein Zeitstrahl vorhanden.");
  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lieferantenkredit-zeitstrahl.svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * Downloads the timeline as a PNG file (2x resolution).
 *
 * @returns {void}
 */
function downloadZeitstrahlPng() {
  const svg = lkZeitstrahlSvg();
  if (!svg) return zeigeModal("Kein Zeitstrahl vorhanden.");

  const clone = svg.cloneNode(true);
  const viewBox = (clone.getAttribute("viewBox") || "0 0 820 360")
    .trim()
    .split(/\s+/)
    .map(Number);
  const breite = viewBox[2] || 820;
  const hoehe = viewBox[3] || 360;
  clone.setAttribute("width", String(breite));
  clone.setAttribute("height", String(hoehe));

  const svgData = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const bild = new Image();

  bild.onload = () => {
    const skalierung = 2;
    const canvas = document.createElement("canvas");
    canvas.width = breite * skalierung;
    canvas.height = hoehe * skalierung;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bild, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "lieferantenkredit-zeitstrahl.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  bild.onerror = () => {
    URL.revokeObjectURL(url);
    zeigeModal("PNG-Export des Zeitstrahls fehlgeschlagen.");
  };

  bild.src = url;
}

// ============================================================================
// VALIDIERUNG
// ============================================================================
const LK_INPUT_RULES = {
  lkRechnungsbetrag: {
    label: "Rechnungsbetrag (netto)",
    min: 100,
    max: 1000000,
    integer: false,
  },
  lkSkonto: { label: "Skonto", min: 0, max: 10, integer: false },
  lkSkontofrist: {
    label: "Skontofrist (Tage)",
    min: 1,
    max: 90,
    integer: true,
  },
  lkZahlungsziel: {
    label: "Zahlungsziel (Tage)",
    min: 2,
    max: 180,
    integer: true,
  },
  lkZins: { label: "Kontokorrentzins", min: 0, max: 30, integer: false },
};

/**
 * Validates the numeric inputs.
 *
 * @returns {{valid: boolean, errors: string[]}} Validation result.
 */
function lkValidiereInputs() {
  const errors = [];

  Object.entries(LK_INPUT_RULES).forEach(([id, rule]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const raw = String(el.value).trim();
    if (raw === "") {
      el.classList.remove("lk-input-fehler");
      return;
    }
    if (/[<>"'`;&|{}()\[\]\\/]/.test(raw)) {
      errors.push(`„${rule.label}“: Ungültige Zeichen.`);
      el.classList.add("lk-input-fehler");
      return;
    }
    const value = parseFloat(raw.replace(",", "."));
    if (isNaN(value)) {
      errors.push(`„${rule.label}“: Bitte eine gültige Zahl.`);
      el.classList.add("lk-input-fehler");
      return;
    }
    if (rule.integer && !Number.isInteger(value)) {
      errors.push(`„${rule.label}“: Bitte eine ganze Zahl.`);
      el.classList.add("lk-input-fehler");
      return;
    }
    if (value < rule.min || value > rule.max) {
      errors.push(
        `„${rule.label}“: Muss zwischen ${rule.min} und ${rule.max} liegen.`,
      );
      el.classList.add("lk-input-fehler");
      return;
    }
    el.classList.remove("lk-input-fehler");
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Shows or removes the validation banner.
 *
 * @param {string[]} errors Error messages.
 * @returns {void}
 */
function lkZeigeValidierungsFehler(errors) {
  document.getElementById("lk-validierungs-banner")?.remove();
  if (!errors || errors.length === 0) return;

  const banner = document.createElement("div");
  banner.id = "lk-validierungs-banner";
  banner.style.cssText =
    "background:#fdecea;border:1px solid #e53935;border-radius:6px;padding:10px 14px;margin:10px 0;font-size:0.88em;color:#b71c1c;line-height:1.7;";
  banner.innerHTML = `<strong>⚠️ Eingabefehler:</strong><ul style="margin:4px 0 0 16px;padding:0;">${errors
    .map((error) => `<li>${escapeHtml(error)}</li>`)
    .join("")}</ul>`;

  const actions = document.querySelector(".btn-aktion-row");
  if (actions) actions.insertAdjacentElement("beforebegin", banner);
}

/** Fügt die CSS-Regeln für fehlerhafte Eingabefelder einmalig in den Dokumentkopf ein. */
(function lkInjectValidierungsCss() {
  if (document.getElementById("lk-validierung-style")) return;
  const style = document.createElement("style");
  style.id = "lk-validierung-style";
  style.textContent =
    ".lk-input-fehler{border-color:#e53935!important;background:#fff5f5!important;}";
  document.head.appendChild(style);
})();

// ============================================================================
// AUSGABE
// ============================================================================
/**
 * Builds a normal table row.
 *
 * @param {string} label Row label.
 * @param {string} value Formatted value.
 * @returns {string} Table row markup.
 */
function lkZeile(label, value) {
  return `<tr><td style="${LK_STYLES.td}">${label}</td><td style="${LK_STYLES.tdR}">${value}</td></tr>`;
}

/**
 * Builds an emphasized result row.
 *
 * @param {string} label Row label.
 * @param {string} value Formatted value.
 * @returns {string} Table row markup.
 */
function lkZeileErgebnis(label, value) {
  return `<tr><td style="${LK_STYLES.tdErg}">${label}</td><td style="${LK_STYLES.tdErgR}">${value}</td></tr>`;
}

// Aufwands- und Nachlasskonten je Werkstoffart (analog lb8-1-einkauf.js).
const LK_KONTEN = {
  AWR: { aufwand: "6000", nachlass: "6002" },
  AWF: { aufwand: "6010", nachlass: "6012" },
  AWH: { aufwand: "6020", nachlass: "6022" },
  AWB: { aufwand: "6030", nachlass: "6032" },
};

/**
 * Returns the account labels needed for the booking sets.
 *
 * @param {Object} artikel Chosen article.
 * @returns {Object} Account labels.
 */
function lkBuchungsKonten(artikel) {
  const eintrag = (artikel && LK_KONTEN[artikel.konto]) || LK_KONTEN.AWR;
  return {
    aufwand: kontoLabel(eintrag.aufwand),
    nachlass: kontoLabel(eintrag.nachlass),
    ve: kontoLabel("4400"),
    vorst: kontoLabel("2600"),
    bank: kontoLabel("2800"),
  };
}

/**
 * Builds a two-sided booking table (Soll | Betrag | an | Haben | Betrag).
 *
 * @param {Array<Array<string>>} links Debit entries [account, amount].
 * @param {Array<Array<string>>} rechts Credit entries [account, amount].
 * @returns {string} Booking table markup.
 */
function lkBuchungHtml(links, rechts) {
  // Die Haben-Seite steht unten: Gibt es weniger Haben- als Soll-Zeilen,
  // rutscht „an" mit der Buchung eine Zeile nach unten.
  const versatz = Math.max(0, links.length - rechts.length);
  const zeilen = Math.max(links.length, rechts.length);
  const rows = [];
  for (let i = 0; i < zeilen; i++) {
    const l = links[i] || ["", ""];
    const r = rechts[i - versatz] || ["", ""];
    const an = rechts.length > 0 && i === versatz ? "an" : "";
    rows.push(`<tr>
      <td style="padding:2px 6px;white-space:nowrap;">${escapeHtml(l[0])}</td>
      <td style="padding:2px 6px;text-align:right;white-space:nowrap;">${l[1]}</td>
      <td style="padding:2px 6px;text-align:center;width:48px;">${an}</td>
      <td style="padding:2px 6px;white-space:nowrap;">${escapeHtml(r[0])}</td>
      <td style="padding:2px 6px;text-align:right;white-space:nowrap;">${r[1]}</td>
    </tr>`);
  }
  return `<table style="border:1px solid #ccc;background:#fff;font-family:'Courier New',monospace;font-size:0.85em;width:100%;border-collapse:collapse;margin:6px 0 4px;">${rows.join("")}</table>`;
}

/**
 * Renders the task, the timeline and the solution.
 *
 * @returns {void}
 */
function zeigeLieferantenkreditAufgabe() {
  const validierung = lkValidiereInputs();

  const netto = lkLeseInput("lkRechnungsbetrag", 6000);
  const skonto = lkLeseInput("lkSkonto", 2);
  const frist = lkLeseInput("lkSkontofrist", 10);
  const ziel = lkLeseInput("lkZahlungsziel", 30);
  const zins = lkLeseInput("lkZins", 10);

  const errors = [...validierung.errors];
  if (ziel <= frist) {
    errors.push("Das Zahlungsziel muss größer als die Skontofrist sein.");
  }
  lkZeigeValidierungsFehler(errors);
  if (errors.length > 0) return;

  const kundeName =
    document.getElementById("lkKunde")?.value?.trim() ||
    String(kunde)
      .replace(/<[^>]+>/g, "")
      .trim() ||
    "Das Modellunternehmen";

  const { artikel, lieferant } = lkWaehleArtikelUndLieferant(false);
  const info = lkBerechne(netto, skonto, frist, ziel, zins);

  const kaufdatum = lkLeseKaufdatum();
  const datum = lkFormatiereDatumKurz(kaufdatum);

  const artikelSatz = artikel.fallback
    ? `${escapeHtml(artikel.name)}`
    : `${escapeHtml(artikel.name)}`;

  const aufgabeHtml = `
<h2 style="${LK_STYLES.h2}">Aufgabe</h2>
<div style="${LK_STYLES.aufgabeBox}">
  <p>${escapeHtml(kundeName)} kauft am ${datum} ${artikelSatz} auf Ziel. Der Rechnungsbetrag beträgt ${formatCurrency(info.netto)} netto. Zuzüglich ${LK_UST_SATZ}&nbsp;% USt ergibt sich ein Bruttobetrag von ${formatCurrency(info.brutto)}.</p>
  <p>Zahlungsbedingungen: ${lkFmtProzent(info.skonto)} Skonto bei Zahlung innerhalb von ${info.frist} Tagen, sonst zahlbar innerhalb von ${info.ziel} Tagen netto.</p>
  <ol style="${LK_STYLES.aufgabeOl}">
    <li style="${LK_STYLES.aufgabeLi}">Bilde den Buchungssatz für die Eingangsrechnung.</li>
    <li style="${LK_STYLES.aufgabeLi}">Bilde den Buchungssatz für die Zahlung unter Ausnutzung des Skontos.</li>
    <li style="${LK_STYLES.aufgabeLi}">${escapeHtml(kundeName)} hat derzeit nicht genügend flüssige Mittel. Um Skonto auszunutzen, müsste ein Kontokorrentkredit zu ${lkFmtProzent(info.zins)} p.&nbsp;a. aufgenommen werden. Berechne die Kreditkosten.</li>
    <li style="${LK_STYLES.aufgabeLi}">Entscheide rechnerisch, ob ${escapeHtml(kundeName)} den Skonto nutzen sollte.</li>
    <li style="${LK_STYLES.aufgabeLi}">Berechne den effektiven Jahreszins des Lieferantenkredits.</li>
  </ol>
</div>`;

  const konten = lkBuchungsKonten(artikel);
  const buchungEinkaufText = ``;
  const buchungSkontoText = ``;

  const karteRechnung = `
<div style="${LK_STYLES.karte}">
  <div style="${LK_STYLES.karteTitel}">1. Buchungssatz der Eingangsrechnung${lkPunkteTag(LK_PUNKTE[0], LK_PUNKTE_DETAIL[0])}</div>
  ${lkBuchungHtml(
    [
      [konten.aufwand, formatCurrency(info.netto)],
      [konten.vorst, formatCurrency(info.ustBetrag)],
    ],
    [[konten.ve, formatCurrency(info.brutto)]],
  )}
  <div style="${LK_STYLES.formel};margin-top:-2px;">${escapeHtml(buchungEinkaufText)}</div>
</div>`;

  const karteSkonto = `
<div style="${LK_STYLES.karte}">
  <div style="${LK_STYLES.karteTitel}">2. Skonto (netto) und Buchungssatz${lkPunkteTag(LK_PUNKTE[1], LK_PUNKTE_DETAIL[1])}</div>
  <table style="${LK_STYLES.table}">
    ${lkZeile(`Skonto (brutto) = ${formatNumber(info.skonto, 0, 2)} % von ${formatCurrency(info.brutto)}`, formatCurrency(info.skontoBetrag))}
    ${lkZeile(`− USt-Anteil (${LK_UST_SATZ} / ${100 + LK_UST_SATZ})`, `− ${formatCurrency(info.skontoUst)}`)}
    ${lkZeileErgebnis("= Skonto (netto)", formatCurrency(info.nettoSkonto))}
  </table>
  <div style="${LK_STYLES.formel}">Skonto (brutto) = ${formatCurrency(info.brutto)} · ${formatNumber(info.skonto, 0, 2)} ÷ 100 = ${formatCurrency(info.skontoBetrag)}; USt-Anteil = ${formatCurrency(info.skontoBetrag)} · ${LK_UST_SATZ} ÷ ${100 + LK_UST_SATZ} = ${formatCurrency(info.skontoUst)}</div>
  <table style="${LK_STYLES.table}">
    ${lkZeile("Rechnungsbetrag brutto", formatCurrency(info.brutto))}
    ${lkZeile(`− ${formatNumber(info.skonto, 0, 2)} % Skonto (brutto)`, `− ${formatCurrency(info.skontoBetrag)}`)}
    ${lkZeileErgebnis("= Überweisungsbetrag", formatCurrency(info.ueberweisung))}
  </table>
  ${
    info.skonto > 0
      ? `<div style="font-weight:600;margin:12px 0 0;">Buchungssatz der Zahlung</div>
  ${lkBuchungHtml(
    [[konten.ve, formatCurrency(info.brutto)]],
    [
      [konten.bank, formatCurrency(info.ueberweisung)],
      [konten.nachlass, formatCurrency(info.nettoSkonto)],
      [konten.vorst, formatCurrency(info.skontoUst)],
    ],
  )}
  <div style="${LK_STYLES.formel};margin-top:-2px;">${escapeHtml(buchungSkontoText)}</div>`
      : `<div style="${LK_STYLES.formel}">Es wurde kein Skonto vereinbart; die Rechnung wird zum Zahlungsziel beglichen.</div>`
  }
</div>`;

  const karteZinsen = `
<div style="${LK_STYLES.karte}">
  <div style="${LK_STYLES.karteTitel}">3. Kreditkosten (Kontokorrentzinsen)${lkPunkteTag(LK_PUNKTE[2], LK_PUNKTE_DETAIL[2])}</div>
  <table style="${LK_STYLES.table}">
    ${lkZeile("Kreditbetrag (= Überweisungsbetrag)", formatCurrency(info.ueberweisung))}
    ${lkZeile("Zinssatz p. a.", lkFmtProzent(info.zins))}
    ${lkZeile("Kreditlaufzeit", `${info.ziel} − ${info.frist} = ${info.tage} Tage`)}
  </table>
  <div style="${LK_STYLES.formel}">Zinsen = ${formatCurrency(info.ueberweisung)} · ${formatNumber(info.zins, 0, 2)} · ${info.tage} ÷ (100 · 360)</div>
  <table style="${LK_STYLES.table}">
    ${lkZeileErgebnis("= Kontokorrentzinsen (Kreditkosten)", formatCurrency(info.zinsen))}
  </table>
</div>`;

  const karteVergleich = `
<div style="${LK_STYLES.karte}">
  <div style="${LK_STYLES.karteTitel}">4. Finanzierungsgewinn${lkPunkteTag(LK_PUNKTE[3], LK_PUNKTE_DETAIL[3])}</div>
  <table style="${LK_STYLES.table}">
    ${lkZeile("Skonto (netto) = Skontoertrag", formatCurrency(info.nettoSkonto))}
    ${lkZeile("− Kreditkosten (Kontokorrentzinsen)", `− ${formatCurrency(info.zinsen)}`)}
    ${lkZeileErgebnis("= Finanzierungsgewinn", formatCurrency(info.ersparnis))}
  </table>
  <div style="${LK_STYLES.formel}">Finanzierungsgewinn = Skonto (netto) − Kreditkosten. Ein positiver Wert spricht für die Ausnutzung des Skontos.</div>
</div>`;

  const karteEffektiv = `
<div style="${LK_STYLES.karte}">
  <div style="${LK_STYLES.karteTitel}">5. Effektiver Jahreszins des Lieferantenkredits${lkPunkteTag(LK_PUNKTE[4], LK_PUNKTE_DETAIL[4])}</div>
  <table style="${LK_STYLES.table}">
    ${lkZeile("Skonto (netto) = Kosten des Lieferantenkredits", formatCurrency(info.nettoSkonto))}
    ${lkZeile("Tatsächlich überwiesener Betrag", formatCurrency(info.ueberweisung))}
    ${lkZeile("Kreditlaufzeit", `${info.tage} Tage`)}
  </table>
  <div style="${LK_STYLES.formel}">Effektivzins = ${formatCurrency(info.nettoSkonto)} · 100 · 360 ÷ (${formatCurrency(info.ueberweisung)} · ${info.tage})</div>
  <table style="${LK_STYLES.table}">
    ${lkZeileErgebnis("= Effektiver Jahreszins", `${formatNumber(info.effektivzins, 2, 2)}&nbsp;%`)}
  </table>
  <div style="${LK_STYLES.formel}">Vergleich: Kontokorrentkredit ${lkFmtProzent(info.zins)} p.&nbsp;a. – Lieferantenkredit ${formatNumber(info.effektivzins, 2, 2)}&nbsp;% p.&nbsp;a.</div>
</div>`;

  let fazitHtml;
  if (info.skonto <= 0) {
    fazitHtml = `<div style="${LK_STYLES.fazit}">
      <strong>Ergebnis:</strong> Es wurde kein Skonto vereinbart. Die Rechnung wird erst zum Zahlungsziel beglichen; ein Kontokorrentkredit ist für die Skontoausnutzung nicht erforderlich.
    </div>`;
  } else if (info.ersparnis > 0) {
    fazitHtml = `<div style="${LK_STYLES.fazitOk}">
      <strong>Entscheidung:</strong> ${escapeHtml(kundeName)} sollte das Skonto <strong>nutzen</strong>. Dem Skontoertrag (netto) von <strong>${formatCurrency(info.nettoSkonto)}</strong> stehen Kreditkosten von nur <strong>${formatCurrency(info.zinsen)}</strong> gegenüber. Es bleibt ein Finanzierungsgewinn von <strong>${formatCurrency(info.ersparnis)}</strong>.
    </div>
    <div style="${LK_STYLES.fazit}">
      <strong>Hohe Kosten des Lieferantenkredits:</strong> Wer auf das Skonto verzichtet und erst am Tag ${info.ziel} zahlt, zahlt für ${info.tage} Tage faktisch einen Jahreszins von <strong>${formatNumber(info.effektivzins, 2, 2)}&nbsp;%</strong>. Der Kontokorrentkredit kostet dagegen nur <strong>${lkFmtProzent(info.zins)}</strong>. Deshalb ist es günstiger, den Kontokorrentkredit aufzunehmen und das Skonto zu ziehen.
    </div>`;
  } else if (info.ersparnis === 0) {
    fazitHtml = `<div style="${LK_STYLES.fazit}">
      <strong>Ergebnis:</strong> Skontoertrag (netto) und Kreditkosten sind gleich hoch. Die Skontoausnutzung bringt keinen rechnerischen Vorteil; weitere Faktoren (z.&nbsp;B. Liquidität, Bankbeziehung) entscheiden.
    </div>`;
  } else {
    fazitHtml = `<div style="${LK_STYLES.fazit}">
      <strong>Ergebnis:</strong> Die Kreditkosten von <strong>${formatCurrency(info.zinsen)}</strong> sind höher als der Skontoertrag (netto) von <strong>${formatCurrency(info.nettoSkonto)}</strong>. Ein Finanzierungsgewinn entsteht nicht; ${escapeHtml(kundeName)} sollte das Skonto in diesem Fall nicht ausnutzen.
    </div>`;
  }

  const loesungHtml = `
<h2 style="${LK_STYLES.h2}" class="loesung">Lösung</h2>
<div style="${LK_STYLES.kartenGrid}">
  ${karteRechnung}
  ${karteSkonto}
  ${karteZinsen}
  ${karteVergleich}
  ${karteEffektiv}
</div>
${fazitHtml}`;

  lkRenderZeitstrahl(info, datum);

  const container = document.getElementById("Container");
  if (!container) return;
  const gesamtHtml = aufgabeHtml + loesungHtml;
  if (
    window.JoditEditor &&
    typeof window.JoditEditor.setContent === "function"
  ) {
    window.JoditEditor.setContent(container, gesamtHtml);
  } else {
    container.innerHTML = gesamtHtml;
  }

  lkRenderBelegButton({
    kunde: kundeName,
    lieferant: lieferant,
    artikel: artikel,
    netto: info.netto,
    skonto: info.skonto,
    frist: info.frist,
    ziel: info.ziel,
    ueberweisung: info.ueberweisung,
    kaufdatum: kaufdatum,
  });

  letzteLieferantenkreditAufgabe = {
    aufgabe: `${kundeName} kauft am ${datum} bei ${lieferant} ${artikel.fallback ? artikel.name : `den Artikel ${artikel.name}`} auf Rechnung. Rechnungsbetrag: ${formatCurrency(
      info.netto,
    )} netto, ${formatCurrency(info.brutto)} brutto. Zahlungsbedingungen: ${formatNumber(
      info.skonto,
      0,
      2,
    )} % Skonto bei Zahlung innerhalb von ${info.frist} Tagen, sonst ${info.ziel} Tage netto. Für die Skontoausnutzung wäre ein Kontokorrentkredit zu ${formatNumber(
      info.zins,
      0,
      2,
    )} % p. a. für ${info.tage} Tage nötig.`,
    loesung: [
      `Buchungssatz Einkauf: ${buchungEinkaufText}`,
      `Skonto (brutto) = ${formatCurrency(info.brutto)} · ${formatNumber(info.skonto, 0, 2)} ÷ 100 = ${formatCurrency(info.skontoBetrag)}.`,
      `Skonto (netto) = ${formatCurrency(info.skontoBetrag)} − ${formatCurrency(info.skontoUst)} (USt-Anteil) = ${formatCurrency(info.nettoSkonto)}.`,
      `Überweisungsbetrag = ${formatCurrency(info.brutto)} − ${formatCurrency(info.skontoBetrag)} = ${formatCurrency(info.ueberweisung)}.`,
      info.skonto > 0
        ? `Buchungssatz Zahlung mit Skonto: ${buchungSkontoText}`
        : "",
      `Kreditkosten = ${formatCurrency(info.ueberweisung)} · ${formatNumber(info.zins, 0, 2)} · ${info.tage} ÷ (100 · 360) = ${formatCurrency(info.zinsen)}.`,
      `Finanzierungsgewinn = ${formatCurrency(info.nettoSkonto)} (Skonto netto) − ${formatCurrency(info.zinsen)} (Kreditkosten) = ${formatCurrency(info.ersparnis)}.`,
      `Effektiver Jahreszins des Lieferantenkredits = ${formatCurrency(info.nettoSkonto)} · 100 · 360 ÷ (${formatCurrency(info.ueberweisung)} · ${info.tage}) = ${formatNumber(info.effektivzins, 2, 2)} %.`,
      info.ersparnis > 0
        ? `Das Skonto sollte genutzt werden, weil der Skontoertrag die Kreditkosten übersteigt.`
        : `Das Skonto sollte nicht genutzt werden, weil die Kreditkosten den Skontoertrag übersteigen.`,
    ]
      .filter(Boolean)
      .join("\n"),
  };

  letzteLieferantenkreditDaten = Object.assign(
    {
      kundeName,
      lieferant,
      artikel,
      datum,
      konten,
    },
    info,
  );

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = lkErstelleKiPromptText();
  }
}

/**
 * Fills all inputs with random values and renders the task.
 *
 * @returns {void}
 */
function zufallswerteSetzenLieferantenkredit() {
  const netto = pick(LK_NETTOBETRAEGE);
  const kondition = pick(LK_KONDITIONEN);
  const zins = pick(LK_KONTOKORRENTZINSEN);

  document.getElementById("lkRechnungsbetrag").value = netto;
  document.getElementById("lkSkonto").value = kondition.skonto;
  document.getElementById("lkSkontofrist").value = kondition.frist;
  document.getElementById("lkZahlungsziel").value = kondition.ziel;
  document.getElementById("lkZins").value = zins;

  // Kaufdatum nur vorbelegen; eine bewusste Eingabe bleibt erhalten.
  const datumInput = document.getElementById("lkKaufdatum");
  if (datumInput && !datumInput.value) {
    datumInput.value = lkHeutigesDatumIso();
  }

  lkWaehleArtikelUndLieferant(true);
  zeigeLieferantenkreditAufgabe();
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================
const LK_KI_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR). Du hilfst beim Verständnis des Lieferantenkredits, des Skontos und des Kontokorrentkredits.

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Beträge, KEINE Prozentwerte und KEINE fertigen Nebenrechnungen vor.
- Führe den Schüler ausschließlich durch gezielte, offene Fragen und kurze Denkanstöße.
- Warte immer auf die richtige Antwort des Schülers, bevor du die nächste Frage stellst.
- Bei Fehlern erkläre das zugrundeliegende Prinzip, ohne die richtige Lösung zu nennen.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige das vollständige Ergebnis.

---
Pädagogischer Ablauf:
Begrüße den Schüler freundlich und starte mit der folgenden Aufgabe:

###AUFGABEN und LÖSUNGEN###

---

AUFGABENTYP: LIEFERANTENKREDIT UND SKONTO

Schritt 1 – Buchungssatz der Eingangsrechnung:
- Wie setzt sich der Rechnungsbetrag aus Netto, Umsatzsteuer und Brutto zusammen?
- Welches Konto steht im Soll, welches im Haben?
- Wie buchst du den Einkauf auf Ziel (Aufwand, Vorsteuer, Verbindlichkeiten)?

Schritt 2 – Skonto (netto) und Buchungssatz der Zahlung:
- Gib an wovon der Skonto berechnet wird – vom Netto- oder vom Bruttobetrag?
- Berechne den Skonto brutto
- Wie viel Umsatzsteuer steckt darin, wie viel bleibt als Skonto (netto)?
- Berechne den Überweisungsbetrag
- Bilde den Buchungssatz der Zahlung

Schritt 3 – Kreditkosten:
- Welcher Betrag muss für wie viele Tage finanziert werden?
- Berechne die Kreditlaufzeit aus Skontofrist und Zahlungsziel
- Wie lautet die Zinsformel bei einer Laufzeit in Tagen?
- Wie viele Tage hat ein Jahr in der kaufmännischen Zinsrechnung?

Schritt 4 – Finanzierungsgewinn:
- Was bleibt vom Skonto (netto) übrig, wenn du die Kreditkosten abziehst?
- Ist der Finanzierungsgewinn positiv? Was bedeutet das für die Entscheidung?

Schritt 5 – Effektiver Jahreszins des Lieferantenkredits:
- Welche Kosten entstehen, wenn das Unternehmen auf das Skonto verzichtet?
- Auf welchen Betrag und für wie viele Tage beziehst du diese Kosten?
- Wie rechnest du das auf ein Jahr hoch?
- Vergleiche den effektiven Jahreszins des Lieferantenkredits mit dem Kontokorrentzins.

Formel-Gerüst (nicht vorsagen, nur bei Bedarf schrittweise erarbeiten):
  Bruttobetrag = Nettobetrag · 1,19
  Skonto = Bruttobetrag · Skontosatz ÷ 100
  Überweisungsbetrag = Bruttobetrag − Skonto
  Kreditlaufzeit = Zahlungsziel − Skontofrist
  Zinsen = Überweisungsbetrag · Zinssatz · Tage ÷ (100 · 360)
  USt im Skonto = Skonto · 19 ÷ 119
  Skontoertrag (netto) = Skonto − USt im Skonto
  Finanzierungsgewinn = Skontoertrag (netto) − Kreditkosten
  Effektivzins Lieferantenkredit = Skontoertrag (netto) · 100 · 360 ÷ (Überweisungsbetrag · Tage)
  Einkauf: Aufwandskonto netto / Vorsteuer USt an Verbindlichkeiten brutto
  Zahlung: Verbindlichkeiten brutto an Bank Überweisungsbetrag / Nachlasskonto Skontoertrag / Vorsteuer USt-Anteil

Allgemeine Hinweise:
- Das Skonto wird in der Regel vom Bruttobetrag berechnet.
- Der Skontoertrag (netto) ist der Skontoanteil ohne Umsatzsteuer, weil die Umsatzsteuer als Vorsteuer ohnehin verrechnet wird.
- Der Finanzierungsgewinn ist Skontoertrag (netto) minus Kreditkosten.
- Die Zinsen werden nach der 360-Tage-Methode berechnet.
- Der Lieferantenkredit ist oft deutlich teurer als der Kontokorrentkredit.
- Der effektive Jahreszins wird auf zwei Nachkommastellen gerundet.
- Beim Skonto wird die Vorsteuer um den im Skonto enthaltenen USt-Anteil berichtigt.

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 🧾✅❓🏦
Gib die fertige Lösung erst, wenn der Schüler selbst darauf gekommen ist.
Weise am Schluss auf DIN 5008 hin: Tausenderpunkt, zwei Nachkommastellen, €-Zeichen (z. B. 12.000,00 €).
`;

/**
 * Builds the complete system prompt with the current task.
 *
 * @returns {string} Prompt text.
 */
function lkErstelleKiPromptText() {
  const aufgaben =
    letzteLieferantenkreditAufgabe === null
      ? "(Noch keine Aufgabe generiert.)"
      : `Aufgabe 1:\n${letzteLieferantenkreditAufgabe.aufgabe}\n\nMusterlösung 1:\n${letzteLieferantenkreditAufgabe.loesung}`;
  return LK_KI_PROMPT.replace("###AUFGABEN und LÖSUNGEN###", aufgaben);
}

/**
 * Copies the system prompt to the clipboard.
 *
 * @returns {void}
 */
function kopiereKiPromptLieferantenkredit() {
  navigator.clipboard
    .writeText(lkErstelleKiPromptText())
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const original = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = original;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
}

/**
 * Toggles the prompt preview.
 *
 * @returns {void}
 */
function toggleKiPromptVorschauLieferantenkredit() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const hidden = getComputedStyle(vorschau).display === "none";
  if (hidden) {
    vorschau.style.display = "block";
    vorschau.textContent = lkErstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_LK_PRAEFIX = "9.3-03#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_LK_TITELENDE = "meinBwR-Lieferantenkredit-KI";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function lkIdBasis() {
  const SCHLUESSEL = "moodleLkLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Liest den Container-Inhalt und trennt Aufgabe und Lösung am Element mit der
 * Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function lkLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @returns {string} HTML der Lösung.
 */
function lkBaueKiGraderHtml(inhalt) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  html += "<h3>Bepunktung</h3><ul>";
  LK_PUNKTE.forEach((p, i) => {
    html += `<li><strong>Aufgabe ${i + 1}:</strong> ${lkPunkteText(p)} – ${LK_PUNKTE_DETAIL[i]}</li>`;
  });
  html += "</ul>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @returns {string} Bepunktungsschema.
 */
function lkErstelleKiMarkscheme(inhalt) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "LIEFERANTENKREDIT – SKONTO UND KONTOKORRENTKREDIT\n";
  ms += `Insgesamt ${lkPunkteText(lkGesamtPunkte())} in ${LK_PUNKTE.length} Aufgaben.\n\n`;
  ms += "PUNKTE JE AUFGABE\n";
  LK_PUNKTE.forEach((p, i) => {
    ms += `Aufgabe ${i + 1}: ${lkPunkteText(p)} – ${LK_PUNKTE_DETAIL[i]}\n`;
  });
  ms += "\nFORMELN\n";
  ms += "Skonto (brutto) = Bruttobetrag · Skonto ÷ 100\n";
  ms += "USt-Anteil = Skonto (brutto) · 19 ÷ 119\n";
  ms += "Skonto (netto) = Skonto (brutto) − USt-Anteil\n";
  ms += "Kreditlaufzeit = Zahlungsziel − Skontofrist\n";
  ms += "Kontokorrentzinsen = Überweisungsbetrag · Zinssatz · Tage ÷ (100 · 360)\n";
  ms += "Finanzierungsgewinn = Skonto (netto) − Kontokorrentzinsen\n";
  ms +=
    "Effektiver Jahreszins = Skonto (netto) · 100 · 360 ÷ (Überweisungsbetrag · Tage)\n\n";
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms +=
    "- Buchungssätze: Je 1 Punkt für jedes erforderliche Konto mit richtiger\n  Kontonummer bzw. Abkürzung, richtigem Betrag und richtiger Seite. Ist der\n  Buchungssatz durchgehend spiegelverkehrt (Drehfehler), gibt es dafür\n  0 Punkte.\n";
  ms +=
    "- Aufgabe 2: 4 Punkte für den Buchungssatz (Verbindlichkeiten an Bank,\n  Nachlass und Vorsteuer) und 2 Punkte für die Nebenrechnung (Skonto netto und\n  Überweisungsbetrag).\n";
  ms +=
    "- Aufgabe 3: 1 Punkt für die richtige Kreditlaufzeit in Tagen, 1 Punkt für die\n  richtig berechneten Kreditkosten (Zinsen).\n";
  ms +=
    "- Aufgabe 4: 1 Punkt für die richtige Berechnung des Finanzierungsgewinns,\n  1 Punkt dafür, dass das Ergebnis ausdrücklich als Finanzierungsgewinn\n  benannt wird. Fehlt die Benennung, entfällt dieser Punkt.\n";
  ms += "- Aufgabe 5: 2 Punkte für den richtig berechneten effektiven Jahreszins.\n\n";
  ms += `GESAMT: ${lkPunkteText(lkGesamtPunkte())} (${LK_PUNKTE.length} Aufgaben)\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n  sind kein Fehler.\n";
  ms +=
    "- Rechenwege dürfen einzeilig, als Nebenrechnung oder als kleine Tabelle\n  dargestellt werden.\n";
  ms +=
    "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @returns {string} Prompt-Text.
 */
function lkErstelleKiPrompt() {
  return MoodleAiText.basisPrompt(LK_PUNKTE.length, {
    typen: ["buchen", "rechnen"],
    bereich:
      "Lieferantenkredit und Skonto (Buchungssätze, Kontokorrentzinsen, Finanzierungsgewinn und effektiver Jahreszins)",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Lösung, das richtige Konto und die richtige\n  Seite (Soll/Haben) nennen.",
  });
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @returns {string} Vollständiges Quiz-XML.
 */
function lkBaueKiXml(inhalt) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_LK_PRAEFIX}${lkIdBasis()}${MOODLE_LK_TITELENDE}`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: lkBaueKiGraderHtml(inhalt),
    aiprompt: lkErstelleKiPrompt(),
    markscheme: lkErstelleKiMarkscheme(inhalt),
    punkte: lkGesamtPunkte(),
    dateiPraefix: "lieferantenkredit",
  });
}

/**
 * Prüft, ob eine Aufgabe vorhanden ist, und meldet sonst einen Hinweis.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}|null} inhalt Container-Inhalt.
 * @returns {boolean} `true`, wenn exportiert werden kann.
 */
function lkExportBereit(inhalt) {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return false;
  }
  if (
    !inhalt ||
    !letzteLieferantenkreditAufgabe ||
    !String(inhalt.loesungHtml || "").trim()
  ) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return false;
  }
  return true;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = lkLeseInhalt();
  if (!lkExportBereit(inhalt)) return;
  const xml = lkBaueKiXml(inhalt);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("lieferantenkredit-ki"));
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = lkLeseInhalt();
  if (!lkExportBereit(inhalt)) return;
  const text = MoodleAiText.promptText(
    lkErstelleKiPrompt(),
    lkErstelleKiMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe, Schema wie in der Lösung)
// ============================================================================

/**
 * Baut eine Betrags-Eingabezelle.
 *
 * @param {number} wert Erwarteter Betrag.
 * @param {string} id Feld-ID.
 * @returns {Object} Zelle.
 */
function lkScormBetrag(wert, id) {
  return { art: "betrag", wert, id };
}

/**
 * Baut eine feste Betragszelle.
 *
 * @param {number} wert Angezeigter Betrag.
 * @returns {Object} Zelle.
 */
function lkScormBetragFest(wert) {
  return { art: "betrag", wert, fest: true };
}

/**
 * Baut eine feste Prozentzelle.
 *
 * @param {number} wert Angezeigter Prozentwert.
 * @returns {Object} Zelle.
 */
function lkScormProzentFest(wert) {
  return { art: "prozent", wert, fest: true };
}

/**
 * Baut eine Mengen-Eingabezelle (Tage).
 *
 * @param {number} wert Erwartete Menge.
 * @param {string} id Feld-ID.
 * @returns {Object} Zelle.
 */
function lkScormMenge(wert, id) {
  return { art: "menge", wert, id, einheit: "Tage" };
}

/**
 * Baut die Tabelle für Skonto (netto) und Überweisungsbetrag.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function lkScormSkontoTabelle(d) {
  return {
    typ: "tabelle",
    titel: "2. Skonto (netto) und Überweisungsbetrag",
    text: "Ermittle Skonto (brutto), USt-Anteil, Skonto (netto) und den Überweisungsbetrag.",
    spalten: [],
    zeilen: [
      {
        label: `Skonto (brutto) = ${formatNumber(d.skonto, 0, 2)} % von ${formatCurrency(d.brutto)}`,
        zellen: [lkScormBetrag(d.skontoBetrag, "skonto_brutto")],
      },
      {
        label: `− USt-Anteil (${LK_UST_SATZ} / ${100 + LK_UST_SATZ})`,
        zellen: [lkScormBetrag(d.skontoUst, "skonto_ust")],
      },
      {
        label: "= Skonto (netto)",
        zellen: [lkScormBetrag(d.nettoSkonto, "skonto_netto")],
      },
      {
        label: "Rechnungsbetrag brutto",
        zellen: [lkScormBetragFest(d.brutto)],
      },
      {
        label: `− ${formatNumber(d.skonto, 0, 2)} % Skonto (brutto)`,
        zellen: [{ art: "betrag", verweis: "skonto_brutto" }],
      },
      {
        label: "= Überweisungsbetrag",
        zellen: [lkScormBetrag(d.ueberweisung, "ueberweisung")],
      },
    ],
    schritte: [
      { felder: ["skonto_netto"] },
      { felder: ["ueberweisung"] },
    ],
  };
}

/**
 * Baut die Tabelle für Kreditlaufzeit und Kontokorrentzinsen.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function lkScormKreditkostenTabelle(d) {
  return {
    typ: "tabelle",
    titel: "3. Kreditkosten (Kontokorrentzinsen)",
    text: "Berechne die Kreditlaufzeit und die Kreditkosten (Kontokorrentzinsen).",
    spalten: [],
    zeilen: [
      {
        label: "Kreditbetrag (= Überweisungsbetrag)",
        zellen: [lkScormBetrag(d.ueberweisung, "kreditbetrag")],
      },
      {
        label: "Zinssatz p. a.",
        zellen: [lkScormProzentFest(d.zins)],
      },
      {
        label: "Kreditlaufzeit (Zahlungsziel − Skontofrist)",
        zellen: [lkScormMenge(d.tage, "kreditlaufzeit")],
      },
      {
        label: "= Kontokorrentzinsen (Kreditkosten)",
        zellen: [lkScormBetrag(d.zinsen, "kreditkosten")],
      },
    ],
    schritte: [
      { felder: ["kreditlaufzeit"] },
      { felder: ["kreditkosten"] },
    ],
  };
}

/**
 * Baut die Tabelle für den Finanzierungsgewinn.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function lkScormFinanzierungTabelle(d) {
  return {
    typ: "tabelle",
    titel: "4. Finanzierungsgewinn",
    text: "Berechne den Finanzierungsgewinn.",
    spalten: [],
    zeilen: [
      {
        label: "Skonto (netto) = Skontoertrag",
        zellen: [lkScormBetrag(d.nettoSkonto, "skontoertrag")],
      },
      {
        label: "− Kreditkosten (Kontokorrentzinsen)",
        zellen: [lkScormBetrag(d.zinsen, "kreditkosten_abzug")],
      },
      {
        label: "= Finanzierungsgewinn",
        zellen: [lkScormBetrag(d.ersparnis, "finanzierungsgewinn")],
      },
    ],
    schritte: [{ felder: ["finanzierungsgewinn"] }],
  };
}

/**
 * Baut die Tabelle für den effektiven Jahreszins.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function lkScormEffektivzinsTabelle(d) {
  return {
    typ: "tabelle",
    titel: "5. Effektiver Jahreszins des Lieferantenkredits",
    text: "Berechne den effektiven Jahreszins des Lieferantenkredits.",
    spalten: [],
    zeilen: [
      {
        label: "Skonto (netto) = Kosten des Lieferantenkredits",
        zellen: [lkScormBetrag(d.nettoSkonto, "kosten_lieferantenkredit")],
      },
      {
        label: "Tatsächlich überwiesener Betrag",
        zellen: [lkScormBetrag(d.ueberweisung, "ueberweisung_kredit")],
      },
      {
        label: "Kreditlaufzeit",
        zellen: [lkScormMenge(d.tage, "laufzeit_kredit")],
      },
      {
        label: "= Effektiver Jahreszins",
        zellen: [
          { art: "prozent", wert: d.effektivzins, id: "effektivzins" },
        ],
      },
    ],
    schritte: [
      { felder: ["effektivzins"] },
      { felder: ["effektivzins"] },
    ],
  };
}

/**
 * Baut den Lösungstext mit Rechenwegen und Entscheidung.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {string} HTML des Lösungstexts.
 */
function lkScormLoesungHtml(d) {
  let entscheidung;
  if (d.skonto <= 0) {
    entscheidung =
      "Es wurde kein Skonto vereinbart. Die Rechnung wird erst zum Zahlungsziel " +
      "beglichen; ein Kontokorrentkredit ist für die Skontoausnutzung nicht erforderlich.";
  } else if (d.ersparnis > 0) {
    entscheidung =
      `${d.kundeName} sollte das Skonto nutzen: Dem Skontoertrag (netto) von ` +
      `${formatCurrency(d.nettoSkonto)} stehen Kreditkosten von ${formatCurrency(d.zinsen)} ` +
      `gegenüber; es bleibt ein Finanzierungsgewinn von ${formatCurrency(d.ersparnis)}.`;
  } else if (d.ersparnis === 0) {
    entscheidung =
      "Skontoertrag (netto) und Kreditkosten sind gleich hoch; die Skontoausnutzung " +
      "bringt keinen rechnerischen Vorteil.";
  } else {
    entscheidung =
      `Die Kreditkosten von ${formatCurrency(d.zinsen)} sind höher als der Skontoertrag ` +
      `(netto) von ${formatCurrency(d.nettoSkonto)}; ein Finanzierungsgewinn entsteht nicht. ` +
      `${d.kundeName} sollte das Skonto nicht nutzen.`;
  }
  return (
    `<p><b>Skonto (brutto):</b> ${formatCurrency(d.brutto)} · ${formatNumber(d.skonto, 0, 2)} ÷ 100 = ${formatCurrency(d.skontoBetrag)}</p>` +
    `<p><b>USt-Anteil:</b> ${formatCurrency(d.skontoBetrag)} · ${LK_UST_SATZ} ÷ ${100 + LK_UST_SATZ} = ${formatCurrency(d.skontoUst)}</p>` +
    `<p><b>Skonto (netto):</b> ${formatCurrency(d.skontoBetrag)} − ${formatCurrency(d.skontoUst)} = ${formatCurrency(d.nettoSkonto)}</p>` +
    `<p><b>Überweisungsbetrag:</b> ${formatCurrency(d.brutto)} − ${formatCurrency(d.skontoBetrag)} = ${formatCurrency(d.ueberweisung)}</p>` +
    `<p><b>Kreditlaufzeit:</b> ${d.ziel} − ${d.frist} = ${d.tage} Tage</p>` +
    `<p><b>Kontokorrentzinsen:</b> ${formatCurrency(d.ueberweisung)} · ${formatNumber(d.zins, 0, 2)} · ${d.tage} ÷ (100 · 360) = ${formatCurrency(d.zinsen)}</p>` +
    `<p><b>Finanzierungsgewinn:</b> ${formatCurrency(d.nettoSkonto)} − ${formatCurrency(d.zinsen)} = ${formatCurrency(d.ersparnis)}</p>` +
    `<p><b>Effektiver Jahreszins:</b> ${formatCurrency(d.nettoSkonto)} · 100 · 360 ÷ (${formatCurrency(d.ueberweisung)} · ${d.tage}) = ${formatNumber(d.effektivzins, 2, 2)} %</p>` +
    `<p><b>Entscheidung:</b> ${entscheidung}</p>`
  );
}

/**
 * Baut den SCORM-Fall für die aktuell gewählte Lieferantenkredit-Aufgabe.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function lkScormFall(d) {
  const k = d.konten;
  return {
    text:
      `${d.kundeName} kauft am ${d.datum} ${d.artikel.name} auf Ziel. ` +
      `Der Rechnungsbetrag beträgt ${formatCurrency(d.netto)} netto. Zuzüglich ` +
      `${LK_UST_SATZ} % USt ergibt sich ein Bruttobetrag von ${formatCurrency(d.brutto)}.\n` +
      `Zahlungsbedingungen: ${formatNumber(d.skonto, 0, 2)} % Skonto bei Zahlung ` +
      `innerhalb von ${d.frist} Tagen, sonst zahlbar innerhalb von ${d.ziel} Tagen netto.`,
    teile: [
      {
        typ: "buchungssatz",
        titel: "1. Buchungssatz der Eingangsrechnung",
        text: "Bilde den Buchungssatz für die Eingangsrechnung.",
        soll: [
          { konto: k.aufwand, betrag: d.netto },
          { konto: k.vorst, betrag: d.ustBetrag },
        ],
        haben: [{ konto: k.ve, betrag: d.brutto }],
        punkte: 3,
      },
      lkScormSkontoTabelle(d),
      {
        typ: "buchungssatz",
        titel: "2. Buchungssatz der Zahlung",
        text: "Bilde den Buchungssatz für die Zahlung unter Ausnutzung des Skontos.",
        soll: [{ konto: k.ve, betrag: d.brutto }],
        haben: [
          { konto: k.bank, betrag: d.ueberweisung },
          { konto: k.nachlass, betrag: d.nettoSkonto },
          { konto: k.vorst, betrag: d.skontoUst },
        ],
        punkte: 4,
      },
      lkScormKreditkostenTabelle(d),
      lkScormFinanzierungTabelle(d),
      {
        typ: "auswahl",
        titel: "4. Bezeichnung des Ergebnisses",
        text: "Wie wird der Betrag aus Skontoertrag minus Kreditkosten bezeichnet?",
        label: "Bezeichnung",
        optionen: [
          "Finanzierungsgewinn",
          "Skontoertrag",
          "Kontokorrentzins",
          "Lieferantenkredit",
        ],
        richtig: 0,
        punkte: 1,
      },
      lkScormEffektivzinsTabelle(d),
    ],
    loesungHtml: lkScormLoesungHtml(d),
  };
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormLieferantenkredit() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const daten = letzteLieferantenkreditDaten;
  if (!daten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Lieferantenkredit – Skonto und Kontokorrentkredit",
    dateiPraefix: "lieferantenkredit",
    konten,
    maxVersuche: 3,
    faelle: [lkScormFall(daten)],
  });
}
window.exportiereScormLieferantenkredit = exportiereScormLieferantenkredit;

// ============================================================================
// INITIALISIERUNG
// ============================================================================
window.exportDateiname = (format) => `lieferantenkredit-skonto.${format}`;

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("lkKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "<i>[Modellunternehmen]</i>";
      aktuellerArtikel = null;
      lkWaehleArtikelUndLieferant(false);
      zeigeLieferantenkreditAufgabe();
    });
  }

  /** Füllt Dropdown, wählt Standardunternehmen und rendert die erste Zufallsaufgabe. */
  const starten = () => {
    lkFillCompanyDropdown();
    lkAutoSelectMyCompany();
    lkWaehleStandardUnternehmen();
    zufallswerteSetzenLieferantenkredit();
  };

  if (window.yamlData && window.yamlData.length > 0) {
    starten();
  } else {
    document.addEventListener("yamlDataLoaded", starten, { once: true });
  }

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) vorschau.textContent = lkErstelleKiPromptText();
});
