"use strict";
/**
 * @file Global helper functions and shared reference data.
 *
 * Pure utilities without business logic: interest anchor values (ECB main
 * refinancing rate, basis rate for default interest), social security
 * contribution ceilings, tax and family allowances, the central chart of
 * accounts (`KONTENPLAN`), `data-on-*` event delegation, the modal dialogs and
 * the generic input validation.
 *
 * Depends on: none (plain browser APIs; `zeigeModal` is used by
 *   `validateInputs` and is defined in this file as well)
 * Used by: all pages (included after js-yaml.min.js and before the page
 *   scripts) and the page scripts in js/
 */
// js/helpers/utils.js
// Global helper functions (pure utilities, no business logic).
// Included in all pages (after js-yaml.min.js, before the page scripts).

// ============================================================================
// INTEREST ANCHOR VALUE: MAIN REFINANCING RATE (HRS)
// ============================================================================
// Central anchor value for all interest calculations on the website (ECB
// main refinancing rate, in % p. a.). Simply adjust it HERE:
//
//   HAUPTREFINANZIERUNGSSATZ = 2.9   <-- change the default value
//
// User override: a value changed on one page applies ONLY to the current
// session (memory, no localStorage) and is reset to the default
// (HAUPTREFINANZIERUNGSSATZ) on reload.
//
//   Corporate loans, good credit rating:  factor 1.5 to 2.5
//   (with HRS = 2.9 % this yields about 4.4 % to 7.3 %)
// Minimum nominal interest rate (MINDEST_NOMINALZINS): banks calculate a
// therefore never ends below this value. With HRS = 0 the following applies:
// ============================================================================
const HAUPTREFINANZIERUNGSSATZ = 2.9; // Default anchor value in % p. a. (valid since 23.12.2026)
const HAUPTREFINANZIERUNGSSATZ_SEIT = "23.12.2026"; // Start of validity of the default value
const MINDEST_NOMINALZINS = 0.5;
let hrsNutzerWert = null; // Session override (not persistent)
const HRS_STANDARDS = {
  // Factors (loan factor = nominal rate / main refinancing rate)
  "unternehmenskredit-gut": { min: 1.5, max: 2.5 }, // Corporate loans, good credit rating
};

/**
 * Return the currently valid anchor value (session override > default).
 *
 * @returns {number} Main refinancing rate in % p. a.
 */
function getHauptrefinanzierungssatz() {
  if (
    hrsNutzerWert !== null &&
    !Number.isNaN(Number(hrsNutzerWert)) &&
    hrsNutzerWert >= 0 &&
    hrsNutzerWert <= 20
  ) {
    return hrsNutzerWert;
  }
  return HAUPTREFINANZIERUNGSSATZ;
}

/**
 * Set the anchor value for this session and notify all pages via the
 * 'hrschange' event. Invalid values are rejected.
 *
 * @param {string|number} wert New main refinancing rate in % p. a.
 * @returns {number} The applied rate, or the current rate if rejected.
 */
function setHauptrefinanzierungssatz(wert) {
  const v = parseFloat(wert);
  if (Number.isNaN(Number(v)) || v < 0 || v > 20)
    return getHauptrefinanzierungssatz();
  hrsNutzerWert = v;
  document.dispatchEvent(new CustomEvent("hrschange", { detail: { satz: v } }));
  return v;
}

/**
 * Calculate the interest corridor for a loan type (anchor value × factor),
 * rounded to one decimal place.
 *
 * The corridor never ends below MINDEST_NOMINALZINS – if the formula collapses
 * (HRS ≈ 0), a proportional remaining width is kept based on the factor ratio.
 *
 * @param {string} [art] Loan type, e.g. 'unternehmenskredit-gut' (default when
 *   omitted or unknown).
 * @returns {{min: number, max: number}} Lower and upper nominal rate in % p. a.
 */
function zinsbereich(art) {
  const art_ = art || "unternehmenskredit-gut";
  const faktor = HRS_STANDARDS[art_] || { min: 0, max: 0 };
  const h = getHauptrefinanzierungssatz();
  let min = h * faktor.min;
  let max = h * faktor.max;
  if (min < MINDEST_NOMINALZINS) {
    min = MINDEST_NOMINALZINS;
    // proportional remaining width (factor upper / factor lower), so that two
    // different nominal rates remain possible even at the bottom of the anchor value
    const breite = faktor.min > 0 ? faktor.max / faktor.min : 1;
    max = Math.max(max, MINDEST_NOMINALZINS * breite);
  }
  return {
    min: Math.round(min * 10) / 10,
    max: Math.round(max * 10) / 10,
  };
}

/**
 * Pick a random interest rate from the corridor of a loan type
 * (steps of 0.1 %).
 *
 * @param {string} [art] Loan type passed to `zinsbereich`.
 * @returns {number} Random nominal rate in % p. a.
 */
function zufallsZinsWert(art) {
  const b = zinsbereich(art);
  const schritte = Math.max(0, Math.round((b.max - b.min) * 10));
  const zufallsschritt = Math.floor(Math.random() * (schritte + 1)); // whole tenth steps
  return Math.round((b.min + zufallsschritt / 10) * 10) / 10;
}

/**
 * Short alias without umlaut problems for `getHauptrefinanzierungssatz`.
 *
 * @returns {number} Main refinancing rate in % p. a.
 */
function getHRS() {
  return getHauptrefinanzierungssatz();
}

/**
 * Short alias without umlaut problems for `setHauptrefinanzierungssatz`.
 *
 * @param {string|number} wert New main refinancing rate in % p. a.
 * @returns {number} The applied rate, or the current rate if rejected.
 */
function setHRS(wert) {
  return setHauptrefinanzierungssatz(wert);
}

/**
 * Remove the user override and fall back to the central default value.
 *
 * @returns {number} The default main refinancing rate in % p. a.
 */
function resetHauptrefinanzierungssatz() {
  hrsNutzerWert = null;
  document.dispatchEvent(
    new CustomEvent("hrschange", {
      detail: { satz: HAUPTREFINANZIERUNGSSATZ },
    }),
  );
  return HAUPTREFINANZIERUNGSSATZ;
}

window.getHauptrefinanzierungssatz = getHauptrefinanzierungssatz;
window.setHauptrefinanzierungssatz = setHauptrefinanzierungssatz;
window.resetHauptrefinanzierungssatz = resetHauptrefinanzierungssatz;
window.zinsbereich = zinsbereich;
window.zufallsZinsWert = zufallsZinsWert;
window.getHRS = getHRS;
window.setHRS = setHRS;

// ============================================================================
// (currently valid year: see the jahr field below)
// ============================================================================
// Statutory health/nursing care insurance and pension/unemployment insurance:
// monthly/annual ceilings in the data set below.
// values HERE once the federal ministry publishes new figures.
// ============================================================================
const BEITRAGSBEMESSUNGSGRENZEN = {
  jahr: 2027,
  kvPvMonat: 6375.0, // HI & NC, monthly ceiling
  kvPvJahr: 76500.0, // HI & NC, annual ceiling
  rvAvMonat: 8850.0, // PI & UI, monthly ceiling (uniform nationwide)
  rvAvJahr: 106200.0, // PI & UI, annual ceiling
};

/**
 * General assessment basis: contributions are only calculated up to the
 * ceiling amount.
 *
 * @param {string|number} brutto Gross pay.
 * @param {number} grenze Applicable contribution ceiling.
 * @returns {number} Amount between 0 and `grenze`.
 */
function bbgBasis(brutto, grenze) {
  const b = parseFloat(brutto) || 0;
  return Math.min(Math.max(0, b), grenze);
}

/**
 * Assessment basis for health/nursing care insurance (monthly pay).
 *
 * @param {string|number} brutto Gross monthly pay.
 * @returns {number} Amount capped at the monthly HI/NC ceiling.
 */
function bbgBasisKVPV(brutto) {
  return bbgBasis(brutto, BEITRAGSBEMESSUNGSGRENZEN.kvPvMonat);
}

/**
 * Assessment basis for pension/unemployment insurance (monthly pay).
 *
 * @param {string|number} brutto Gross monthly pay.
 * @returns {number} Amount capped at the monthly PI/UI ceiling.
 */
function bbgBasisRVALV(brutto) {
  return bbgBasis(brutto, BEITRAGSBEMESSUNGSGRENZEN.rvAvMonat);
}

window.BEITRAGSBEMESSUNGSGRENZEN = BEITRAGSBEMESSUNGSGRENZEN;
window.bbgBasis = bbgBasis;
window.bbgBasisKVPV = bbgBasisKVPV;
window.bbgBasisRVALV = bbgBasisRVALV;

// ============================================================================
// MINIMUM TRAINING ALLOWANCE (currently valid year: see the jahr field below)
// ============================================================================
// Statutory minimum training allowance for apprentices in recorded dual
// monthly amounts per training year. Simply replace HERE as soon as the
// values for subsequent years are known (adjust the jahr field as well!).
// NOTE: collective agreement rules and further statutory special cases may
// absolute lower bound.
// ============================================================================
const MINDESTAUSBILDUNGSVERGUETUNG = {
  jahr: 2027,
  monatlich: { 1: 764.0, 2: 902.0, 3: 1031.0, 4: 1070.0 }, // per training year
};

/**
 * Return the minimum allowance for one training year in € per month.
 *
 * @param {string|number} ausbildungsjahr Training year (1–4).
 * @returns {number|null} Monthly amount, or `null` when unknown.
 */
function mindestAusbildungsverguetung(ausbildungsjahr) {
  const j = parseInt(ausbildungsjahr, 10);
  if (
    !Number.isNaN(Number(j)) &&
    MINDESTAUSBILDUNGSVERGUETUNG.monatlich[j] !== undefined
  ) {
    return MINDESTAUSBILDUNGSVERGUETUNG.monatlich[j];
  }
  return null;
}

window.MINDESTAUSBILDUNGSVERGUETUNG = MINDESTAUSBILDUNGSVERGUETUNG;
window.mindestAusbildungsverguetung = mindestAusbildungsverguetung;

// ============================================================================
// CHILD ALLOWANCES (currently valid year: see the jahr field below)
// ============================================================================
// Tax allowances for children including the allowance for care, upbringing or
// education (BEA). The total allowance per child is split equally between both
// parents when they are assessed jointly.
// Simply replace HERE as soon as the values for subsequent years are known
// (adjust the jahr field as well!).
// ============================================================================
const KINDERFREIBETRAG = {
  jahr: 2026,
  einschlBeaEUR: 9756.0, // per child and year (both parents together)
  jeElternteilEUR: 4878.0, // per child and year, per parent
};

window.KINDERFREIBETRAG = KINDERFREIBETRAG;

// ============================================================================
// ============================================================================
// ============================================================================
const KINDERGELD = 259;
window.KINDERGELD = KINDERGELD;

// ============================================================================
// ============================================================================
// Simply adjust HERE when the statutory rates change.
// ============================================================================
const UST_REGEL = 19;
const UST_ERMAESSIGT = 7; // % reduced rate
window.UST_REGEL = UST_REGEL;
window.UST_ERMAESSIGT = UST_ERMAESSIGT;

// Grunderwerbsteuer in Bayern (3,5 %). Bei Änderung der gesetzlichen
// Grundlage hier anpassen; die Aufgaben-Seiten lesen den Wert über
// window.GRUNDERWERBSTEUER.
const GRUNDERWERBSTEUER = 3.5;
window.GRUNDERWERBSTEUER = GRUNDERWERBSTEUER;

// Geringwertige Wirtschaftsgüter: Anschaffungskosten netto pro Stück.
// Die Seiten lesen die Werte über window.GWG_KLEINGUT_BIS / window.GWG_BIS.
const GWG_KLEINGUT_BIS = 250; // bis 250,00 €: sofort Aufwand (6800 BMK)
const GWG_BIS = 800; // 250,01 € bis 800,00 €: GWG (0890 GWG), am Jahresende voll abschreiben
window.GWG_KLEINGUT_BIS = GWG_KLEINGUT_BIS;
window.GWG_BIS = GWG_BIS;

// ============================================================================
// AUFBEWAHRUNGSFRISTEN FÜR BELEGE (HGB, AO, UStG)
// ============================================================================
const AUFBEWAHRUNG_BUCHUNGSBELEGE = 8; // Ein- und Ausgangsrechnungen, Quittungen, Kontoauszüge
const AUFBEWAHRUNG_BUECHER = 10; // Bücher, Inventare, Jahresabschlüsse, Zollunterlagen
const AUFBEWAHRUNG_GESCHAEFTSBRIEFE = 6; // Handels- und Geschäftsbriefe, Angebote, Lieferscheine
window.AUFBEWAHRUNG_BUCHUNGSBELEGE = AUFBEWAHRUNG_BUCHUNGSBELEGE;
window.AUFBEWAHRUNG_BUECHER = AUFBEWAHRUNG_BUECHER;
window.AUFBEWAHRUNG_GESCHAEFTSBRIEFE = AUFBEWAHRUNG_GESCHAEFTSBRIEFE;

// rate, C = tax-free (0 %).
const UST_CODE_REGEL = "A";
const UST_CODE_ERMAESSIGT = "B";
const UST_CODE_NULL = "C";
/**
 * Map a sales tax rate to its receipt code.
 *
 * @param {string|number|null} satz Sales tax rate, comma or dot as decimal
 *   separator.
 * @returns {string} "A", "B", "C" or an empty string for unknown rates.
 */
function UST_KENNZEICHEN(satz) {
  const v = parseFloat(String(satz ?? "").replace(",", "."));
  if (v === UST_REGEL) return UST_CODE_REGEL;
  if (v === UST_ERMAESSIGT) return UST_CODE_ERMAESSIGT;
  if (v === 0) return UST_CODE_NULL;
  return "";
}
window.UST_KENNZEICHEN = UST_KENNZEICHEN;

// ============================================================================
// INCOME TAX TARIFF (currently valid year: see the jahr field below)
// ============================================================================
// Basic allowance (single) according to the jahr field; married couples get
// twice the amount (splitting). Between the entry rate and the top rate the
// progression zone applies; above it the wealth tax surcharge applies.
// simply replace HERE once the tariff is adjusted (adjust the jahr field as
// well!).
// ============================================================================
const EINKOMMENSTEUERTARIF = {
  jahr: 2026,
  grundfreibetragLedig: 12348.0, // single
  grundfreibetragVerheiratet: 24696.0, // splitting (double basic allowance)
  eingangssteuersatz: 14, // %
  spitzensteuersatz: 42, // %
  reichensteuersatz: 45, // %
  // Zone boundaries (simplified tariff formula):
  zone1Bis: 17799.0,
  zone2Bis: 69878.0,
  proportionalBis: 277825.0,
  // Formula coefficients of the base tariff (§ 32a EStG):
  formel: {
    zone1: { a: 914.51, b: 1400 }, // (a * y + b) * y, y = (zvE - Grundfreibetrag) / 10000
    zone2: { a: 173.1, b: 2397, c: 1034.87 }, // (a * z + b) * z + c, z = (zvE - zone1Bis) / 10000
    proportional: { abzug: 11135.63 }, // Spitzensteuersatz * zvE - abzug
    reichensteuer: { abzug: 19470.38 }, // Reichensteuersatz * zvE - abzug
  },
};

// Entlastungsbetrag für Alleinerziehende (§ 24b EStG), € per year.
const ENTLASTUNGSBETRAG_ALLEINERZIEHENDE = 4260.0;

// ============================================================================
// WAGE TAX PARAMETERS (Lohnsteuer, currently valid year: 2026)
// ============================================================================
// Fixed table allowances and Vorsorgepauschale according to § 39b EStG /
// PAP 2026. Simply replace HERE once the legal basis changes.
// ============================================================================
const LOHNSTEUER_PARAMETER = {
  jahr: 2026,
  arbeitnehmerPauschbetrag: 1230.0, // Arbeitnehmer-Pauschbetrag, € per year
  sonderausgabenPauschbetrag: 36.0, // Sonderausgaben-Pauschbetrag, € per year
  vorsorgepauschale: {
    bbgKvPv: 69750.0, // BBG KV/PV, € per year
    bbgRvAlv: 101400.0, // BBG RV/ALV, € per year
    rvSatzAn: 0.093, // Rentenversicherung AN-Anteil (9,3 %)
    alvSatzAn: 0.013, // Arbeitslosenversicherung AN-Anteil (1,3 %)
    kvSatzAnBasis: 0.07, // Krankenversicherung AN-Basisanteil (7 %)
    zusatzbeitragSatz: 2.9, // Zusatzbeitrag KV gesamt (%), halb vom AN
    pvSatzAnMitKind: 0.018, // Pflegeversicherung AN-Anteil mit Kind (1,8 %)
    pvSatzAnKinderlos: 0.024, // Pflegeversicherung AN-Anteil kinderlos (2,4 %)
    alvHoechstbetrag: 1900.0, // Höchstbetrag ALV in der Vorsorgepauschale, €
  },
  w1stkl5: 14071.0, // W1 StKl V/VI, €
  w2stkl5: 34939.0, // W2 StKl V/VI, €
  w3stkl5: 222260.0, // W3 StKl V/VI, €
};

window.EINKOMMENSTEUERTARIF = EINKOMMENSTEUERTARIF;
window.ENTLASTUNGSBETRAG_ALLEINERZIEHENDE = ENTLASTUNGSBETRAG_ALLEINERZIEHENDE;
window.LOHNSTEUER_PARAMETER = LOHNSTEUER_PARAMETER;

// ============================================================================
// ============================================================================
// Central anchor value for default interest on the website (ECB basis rate,
// in % p. a.). Simply adjust it HERE when the rate changes:
//
//
// User override: a value changed on one page applies ONLY to the current
// session (memory, no localStorage) and is reset to the default
//
// Interest method: commercial interest calculation (360-day interest year):
// ============================================================================
const BASISZINSSATZ = 2.02; // Default anchor value in % p. a. (since 01.01.2027)
const BASISZINSSATZ_SEIT = "01.01.2027"; // Start of validity of the default value
const VERZUGSZAUSCHLAG_VERBRAUCHER = 5;
const VERZUGSZAUSCHLAG_B2B = 9;
let basiszinsNutzerWert = null; // Session override (not persistent)

/**
 * Return the currently valid basis rate (session override > default).
 *
 * @returns {number} Basis rate in % p. a.
 */
function getBasiszinssatz() {
  if (
    basiszinsNutzerWert !== null &&
    !Number.isNaN(Number(basiszinsNutzerWert)) &&
    basiszinsNutzerWert >= 0 &&
    basiszinsNutzerWert <= 20
  ) {
    return basiszinsNutzerWert;
  }
  return BASISZINSSATZ;
}

/**
 * Set the basis rate for this session and notify all pages via the
 * 'basiszinschange' event. Invalid values are rejected.
 *
 * @param {string|number} wert New basis rate in % p. a.
 * @returns {number} The applied rate, or the current rate if rejected.
 */
function setBasiszinssatz(wert) {
  const v = parseFloat(wert);
  if (Number.isNaN(Number(v)) || v < 0 || v > 20) return getBasiszinssatz();
  basiszinsNutzerWert = v;
  document.dispatchEvent(
    new CustomEvent("basiszinschange", { detail: { satz: v } }),
  );
  return v;
}

/**
 * Remove the user override and fall back to the central default basis rate.
 *
 * @returns {number} The default basis rate in % p. a.
 */
function resetBasiszinssatz() {
  basiszinsNutzerWert = null;
  document.dispatchEvent(
    new CustomEvent("basiszinschange", { detail: { satz: BASISZINSSATZ } }),
  );
  return BASISZINSSATZ;
}

/**
 * Calculate the default interest rate according to § 288 BGB.
 *
 * 'verbraucher' → basis rate + 5 pp, (default) 'unternehmen'/'b2b' → basis
 * rate + 9 pp, rounded to 0.01.
 *
 * @param {string} [wer] Debtor type ('verbraucher' for consumers).
 * @returns {number} Default interest rate in % p. a.
 */
function verzugszinsSatz(wer) {
  const aufschlag =
    String(wer).toLowerCase() === "verbraucher"
      ? VERZUGSZAUSCHLAG_VERBRAUCHER
      : VERZUGSZAUSCHLAG_B2B;
  return Math.round((getBasiszinssatz() + aufschlag) * 100) / 100;
}

/**
 * Commercial interest calculation (360-day year), rounded to 2 decimals:
 * interest = amount × rate (in %) × days / (360 × 100).
 *
 * @param {string|number} betrag Amount the interest is calculated on.
 * @param {string|number} satz Interest rate in % p. a.
 * @param {string|number} tage Number of days (negative values count as 0).
 * @returns {number} Interest amount rounded to 2 decimals.
 */
function verzugszinsen(betrag, satz, tage) {
  const b = parseFloat(betrag) || 0;
  const s = parseFloat(satz) || 0;
  const t = Math.max(0, parseInt(tage, 10) || 0);
  return Math.round(((b * s * t) / (360 * 100)) * 100) / 100;
}

// ============================================================================
// ============================================================================
// Once a business falls behind with a payment, the creditor may demand a flat
// top of that.
// Simply adjust HERE when the statutory flat amount changes.
// ============================================================================
const MAHNPAUSCHALE = 40;
window.MAHNPAUSCHALE = MAHNPAUSCHALE;

window.HAUPTREFINANZIERUNGSSATZ_SEIT = HAUPTREFINANZIERUNGSSATZ_SEIT;
window.BASISZINSSATZ = BASISZINSSATZ;
window.BASISZINSSATZ_SEIT = BASISZINSSATZ_SEIT;
window.MAHNPAUSCHALE = MAHNPAUSCHALE;
window.getBasiszinssatz = getBasiszinssatz;
window.setBasiszinssatz = setBasiszinssatz;
window.resetBasiszinssatz = resetBasiszinssatz;
window.verzugszinsSatz = verzugszinsSatz;
window.verzugszinsen = verzugszinsen;
window.getBasiszins = getBasiszinssatz;
window.setBasiszins = setBasiszinssatz;

/**
 * Format a currency amount according to DIN 5008 (e.g. "1.234,56 €").
 *
 * @param {number} value Amount to format.
 * @returns {string} Formatted currency string.
 */
function formatCurrency(value) {
  return value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

/**
 * Format an amount with exactly 2 decimal places (without currency symbol).
 *
 * @param {number} value Amount to format.
 * @returns {string} Formatted number string.
 */
function formatBetrag(value) {
  return value.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Format a number with German separators and a configurable number of decimal
 * places (e.g. `formatNumber(3, 0, 2)` → `"3"`).
 *
 * @param {number} value Number to format.
 * @param {number} [min=2] Minimum decimal places.
 * @param {number} [max=2] Maximum decimal places.
 * @returns {string} Formatted number string.
 */
function formatNumber(value, min = 2, max = 2) {
  return value.toLocaleString("de-DE", {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  });
}

/**
 * Round a number to 2 decimal places.
 *
 * @param {number} num Number to round.
 * @returns {number} Rounded number.
 */
function roundToTwoDecimals(num) {
  return Math.round(num * 100) / 100;
}

/**
 * Creates an invoice number with an exact day-of-year prefix and random
 * suffix. This guarantees chronological ordering while allowing up to 100
 * invoice numbers per day.
 *
 * Shared by `belege.js` (invoice form) and the task generators (e.g.
 * `lb8-2-einkauf.js`), so that invoice and bank statement can show the same
 * number via the `rechnungsnummer` URL parameter.
 *
 * @param {number} tag Day of month (1-31).
 * @param {number} monat Month (1-12).
 * @param {number} jahr Four-digit year.
 * @param {number} [laufendeNummer] Optional running number (e.g. task number).
 *   When set, it is used as the two-digit suffix instead of a random value,
 *   so tasks of one set never share an invoice number.
 * @returns {string|null} Generated invoice number or null for an invalid date.
 */
function rechnungsnummerAusDatum(tag, monat, jahr, laufendeNummer = null) {
  if (
    !Number.isInteger(tag) ||
    !Number.isInteger(monat) ||
    !Number.isInteger(jahr)
  ) {
    return null;
  }

  const datum = new Date(Date.UTC(jahr, monat - 1, tag));
  if (
    datum.getUTCFullYear() !== jahr ||
    datum.getUTCMonth() !== monat - 1 ||
    datum.getUTCDate() !== tag
  ) {
    return null;
  }

  const jahresbeginn = Date.UTC(jahr, 0, 1);
  const tagDesJahres =
    Math.floor((datum.getTime() - jahresbeginn) / 86400000) + 1;
  const endziffern = Number.isInteger(laufendeNummer)
    ? String(laufendeNummer % 100).padStart(2, "0")
    : Math.floor(Math.random() * 100)
        .toString()
        .padStart(2, "0");

  return `${String(tagDesJahres).padStart(3, "0")}${endziffern}`;
}

/**
 * Parse a German number string (e.g. "1.234,56 €") into a numeric string with
 * a dot as decimal separator.
 *
 * @param {string|number} value Value to parse.
 * @returns {string} Numeric string, "0" for empty input.
 */
function parseNumericValue(value) {
  if (!value) return "0";
  return value
    .toString()
    .replace(/[€\s]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
}

const DEZIMAL_EINGABE_MSG =
  "Bitte nur Zahlen eingeben. Dezimalstellen mit Komma trennen (z. B. 1234,56). Punkte sind nicht erlaubt.";

/**
 * Parst eine deutsche Zahleneingabe (Komma als Dezimalzeichen).
 * Erlaubt: 12, 12,34, -0,5. Nicht erlaubt: 12.34 oder 1.234,56 (Punkte).
 *
 * @param {string|number} wert Eingabewert.
 * @returns {number} Zahl oder `NaN` bei ungültiger Eingabe.
 */
function parseDeutscheZahl(wert) {
  if (typeof wert === "number") return Number.isFinite(wert) ? wert : NaN;
  const text = String(wert ?? "")
    .trim()
    .replace(/[€\s]/g, "");
  if (text === "") return NaN;
  if (!/^-?\d+(?:,\d+)?$/.test(text)) return NaN;
  const n = Number(text.replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Prüft, ob ein Text eine gültige deutsche Dezimalzahl ist.
 * Leere Werte gelten als gültig.
 *
 * @param {string|number} wert
 * @returns {boolean}
 */
function istDeutscheDezimalZahl(wert) {
  const raw = String(wert ?? "").trim();
  if (!raw) return true;
  return !Number.isNaN(parseDeutscheZahl(raw));
}

/**
 * Liest einen optionalen deutschen Zahlenwert; ungültige Eingaben ergeben den
 * übergebenen Fallback.
 *
 * @param {string|number} wert Eingabewert.
 * @param {number} [fallback=0] Rückfallwert.
 * @returns {number} Zahl oder Fallback.
 */
function leseDeutscheZahl(wert, fallback = 0) {
  const zahl = parseDeutscheZahl(wert);
  return Number.isNaN(zahl) ? fallback : zahl;
}

/**
 * Formatiert eine Zahl für Eingabefelder: Dezimalkomma, keine Tausenderpunkte.
 *
 * @param {string|number} wert Wert.
 * @param {number} [minDecimals=0]
 * @param {number} [maxDecimals=6]
 * @returns {string}
 */
function formatiereDeutscheZahl(wert, minDecimals = 0, maxDecimals = 6) {
  const n = typeof wert === "number" ? wert : parseDeutscheZahl(wert);
  if (!Number.isFinite(n)) return String(wert ?? "").replace(".", ",");
  const fixed = n.toFixed(Math.max(minDecimals, maxDecimals));
  let [intPart, frac = ""] = fixed.split(".");
  frac = frac.replace(/0+$/, "");
  if (frac.length < minDecimals)
    frac = (frac + "0".repeat(minDecimals)).slice(0, minDecimals);
  return frac ? `${intPart},${frac}` : intPart;
}

/**
 * Liefert das erste als `data-decimal="de"` markierte Eingabefeld mit
 * ungültigem Wert (insbesondere Dezimalpunkt), oder `null`.
 *
 * @returns {HTMLElement|null} Erstes ungültiges Feld oder null.
 */
function ersteUngueltigeDezimalEingabe() {
  const felder = document.querySelectorAll('[data-decimal="de"]');
  for (const feld of felder) {
    const raw = String(feld.value ?? "").trim();
    if (raw === "") continue;
    if (Number.isNaN(parseDeutscheZahl(raw))) return feld;
  }
  return null;
}

/**
 * Prüft alle Dezimalfelder (`data-decimal="de"`) auf deutsches Zahlenformat
 * und zeigt bei ungültiger Eingabe eine Meldung.
 *
 * @returns {boolean} `true`, wenn alle Werte gültig sind.
 */
function validiereDezimalEingaben() {
  const feld = ersteUngueltigeDezimalEingabe();
  if (!feld) return true;
  feld.classList.add("input-invalid");
  const label = feld.id
    ? document.querySelector(`label[for="${CSS.escape(feld.id)}"]`)
    : null;
  const name = (label?.textContent || feld.id || "Eingabe").trim();
  if (typeof zeigeModal === "function") {
    zeigeModal(
      `Bitte bei „${name}“ nur Zahlen eingeben. Dezimalstellen mit Komma trennen (z. B. 1234,56) – Punkte sind nicht erlaubt.`,
    );
  }
  if (feld.offsetParent !== null && typeof feld.focus === "function") {
    feld.focus();
  }
  return false;
}

/**
 * Starts a file download for text, Blob, binary content or a data URL.
 *
 * @param {Blob|string|ArrayBuffer|Uint8Array} inhalt File content or data URL.
 * @param {string} dateiname Target file name.
 * @param {string} [mimeTyp] MIME type for non-Blob content.
 * @returns {void}
 */
function ladeDateiHerunter(inhalt, dateiname, mimeTyp) {
  const a = document.createElement("a");
  a.download = dateiname || "download";
  if (typeof inhalt === "string" && /^data:/i.test(inhalt)) {
    a.href = inhalt;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }
  const blob =
    inhalt instanceof Blob
      ? inhalt
      : new Blob([inhalt], { type: mimeTyp || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  a.href = url;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Pick a random element from an array.
 *
 * @param {Array<*>} arr Source array.
 * @returns {*} One random element.
 */
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Shuffle an array using Fisher-Yates and return a new, mixed copy.
 *
 * @param {Array<*>} arr Source array (not modified).
 * @returns {Array<*>} New shuffled array.
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Validate the value of a single form element (generic, reusable on all pages).
 *
 * @param {HTMLElement|null} el Input or textarea element.
 * @param {Object} [opts] Validation options.
 * @param {boolean} [opts.required] Value must not be empty.
 * @param {number} [opts.maxLen] Maximum length of the raw value.
 * @param {number} [opts.minLen] Minimum length of the raw value.
 * @param {boolean} [opts.numeric] Treat the value as a number even if the
 *   element is not of type "number".
 * @param {number} [opts.min] Smallest allowed number.
 * @param {number} [opts.max] Largest allowed number.
 * @param {string} [opts.pattern] Regular expression source the value must
 *   match.
 * @returns {boolean} `true` when the value is valid (also for a missing
 *   element).
 */
function validateInput(el, opts) {
  opts = opts || {};
  if (!el) return true;
  const v = String(el.value ?? "");
  const trimmed = v.trim();
  if (opts.required && !trimmed) return false;
  if (opts.maxLen && v.length > opts.maxLen) return false;
  if (opts.minLen && v.length < opts.minLen) return false;
  if (
    el.type === "number" ||
    opts.numeric ||
    el.getAttribute("data-decimal") === "de"
  ) {
    if (trimmed === "" && !opts.required) return true;
    const n =
      el.getAttribute("data-decimal") === "de"
        ? parseDeutscheZahl(trimmed)
        : Number(trimmed.replace(",", "."));
    if (Number.isNaN(Number(n))) return false;
    if (opts.min !== undefined && n < opts.min) return false;
    if (opts.max !== undefined && n > opts.max) return false;
  }
  if (opts.pattern && !new RegExp(opts.pattern).test(v)) return false;
  return true;
}
/**
 * Validate a list of `{id, opts}` entries; returns `false` if one is invalid.
 *
 * Shows the optional per-entry message in a modal and focuses the first
 * offending element.
 *
 * @param {Array<{id: string, opts: Object, message: string}>} list Entries to
 *   validate.
 * @returns {boolean} `true` when all entries are valid.
 */
function validateInputs(list) {
  for (const entry of list || []) {
    const el = document.getElementById(entry.id);
    if (!validateInput(el, entry.opts)) {
      if (entry.message) zeigeModal(entry.message, "Eingabe überprüfen");
      try {
        el && el.focus();
      } catch (e) {}
      return false;
    }
  }
  return true;
}
window.validateInput = validateInput;
window.validateInputs = validateInputs;

/**
 * Automatic validation of all inputs based on their HTML attributes
 * (min, max, maxlength, required, pattern) – runs on every page.
 */
(function () {
  /**
   * Check one element against its own HTML attributes and mark it visually.
   *
   * @param {HTMLElement} el Input or textarea element to check.
   * @returns {boolean|undefined} `true` also for elements of other types,
   *   otherwise whether the value is valid.
   */
  function pruefe(el) {
    if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    const v = String(el.value ?? "");
    let ok = true;
    // badInput: the browser could not interpret the text as a number
    // (e.g. comma values in type="number" with a non-German locale, letters)
    if (el.validity && el.validity.badInput) {
      el.classList.toggle("input-invalid", true);
      el.title = "Ungültige Eingabe";
      return true;
    }
    if (el.hasAttribute("required") && !v.trim()) ok = false;
    if (el.getAttribute("maxlength")) {
      const m = parseInt(el.getAttribute("maxlength"), 10);
      if (!Number.isNaN(Number(m)) && v.length > m) ok = false;
    }
    if (el.getAttribute("minlength")) {
      const m = parseInt(el.getAttribute("minlength"), 10);
      if (!Number.isNaN(Number(m)) && v.length < m && v.length > 0) ok = false;
    }
    const istDezimalfeld = el.getAttribute("data-decimal") === "de";
    let dezimalFormatFehler = false;
    if (
      el.type === "number" ||
      el.getAttribute("data-numeric") === "1" ||
      istDezimalfeld
    ) {
      if (v.trim() !== "") {
        const n = istDezimalfeld
          ? parseDeutscheZahl(v)
          : Number(v.replace(",", "."));
        if (Number.isNaN(Number(n))) {
          ok = false;
          if (istDezimalfeld) dezimalFormatFehler = true;
        }
        const min = el.getAttribute("min");
        const max = el.getAttribute("max");
        if (min !== null && !Number.isNaN(Number(min)) && n < Number(min))
          ok = false;
        if (max !== null && !Number.isNaN(Number(max)) && n > Number(max))
          ok = false;
      }
    }
    if (el.getAttribute("pattern")) {
      try {
        if (v !== "" && !new RegExp(el.getAttribute("pattern")).test(v))
          ok = false;
      } catch (e) {}
    }
    el.classList.toggle("input-invalid", !ok);
    el.title = ok
      ? ""
      : dezimalFormatFehler
        ? "Bitte nur Zahlen eingeben. Dezimalstellen mit Komma trennen (z. B. 1234,56). Punkte sind nicht erlaubt."
        : "Ungültige Eingabe";
    return ok;
  }
  /**
   * Register the delegated validation listeners.
   *
   * @returns {void}
   */
  function init() {
    // Event delegation: dynamically created inputs are captured automatically.
    // The capture phase is required because 'blur' does not bubble. 'change'
    // covers values set programmatically that do not fire 'input'.
    // Delegierte Validierung bei Eingabe, Fokusverlust und Änderung
    document.addEventListener(
      "input",
      function (e) {
        pruefe(e.target);
      },
      true,
    );
    document.addEventListener(
      "blur",
      function (e) {
        pruefe(e.target);
      },
      true,
    );
    document.addEventListener(
      "change",
      function (e) {
        pruefe(e.target);
      },
      true,
    );
  }
  init();
})();

// Ensure global availability explicitly
window.ladeDateiHerunter = ladeDateiHerunter;
window.formatCurrency = formatCurrency;
window.formatBetrag = formatBetrag;
window.formatNumber = formatNumber;
window.roundToTwoDecimals = roundToTwoDecimals;
window.parseNumericValue = parseNumericValue;
window.parseDeutscheZahl = parseDeutscheZahl;
window.leseDeutscheZahl = leseDeutscheZahl;
window.formatiereDeutscheZahl = formatiereDeutscheZahl;
window.validiereDezimalEingaben = validiereDezimalEingaben;
window.pick = pick;
window.shuffle = shuffle;

/**
 * Helper for `window.open` in `data-on-click` (phase 2: inline onclick removed
 * from JS templates).
 *
 * @param {HTMLElement} el Element carrying a `data-url` attribute.
 * @returns {void}
 */
window.__openDataUrl = function (el) {
  const url = el && el.dataset ? el.dataset.url : null;
  if (url) window.open(url, "_blank");
};

// ============================================================================
// EVENT DELEGATION (phase 1 of the inline handler removal)
// ============================================================================
// Instead of inline onX="..." attributes, data-on-click / data-on-change /
// data-on-input / data-on-blur / data-on-submit are used with a JSON array of
// {fn, args} entries. A global delegation handler (capture phase) calls the
// named functions. '__THIS__'/'__VALUE__'/'__EVENT__' in args are replaced at
// runtime by the element / its value / the event. data-prevent="true" calls
// preventDefault().
// ============================================================================
/**
 * Execute the actions stored in a `data-on-*` attribute for one element.
 *
 * @param {HTMLElement} el Element carrying the attribute.
 * @param {string} attr Attribute name, e.g. "data-on-click".
 * @param {Event|null} e Triggering event, or `null` for load handlers.
 * @returns {void}
 */
function dispatchDataOn(el, attr, e) {
  const raw = el.getAttribute(attr);
  if (!raw) return;
  let actions;
  try {
    actions = JSON.parse(raw);
  } catch (err) {
    return;
  }
  if (!Array.isArray(actions)) actions = [actions];
  for (const a of actions) {
    let fn = null;
    if (a.fn === "__clickElement")
      fn = (id) => {
        const t = document.getElementById(id);
        if (t) t.click();
      };
    else if (a.fn === "__print") fn = () => window.print();
    else if (a.fn === "__callMethod")
      fn = null; // (currently unused)
    else fn = window[a.fn];
    if (typeof fn !== "function") continue;
    const args = (a.args || []).map((x) =>
      x === "__THIS__"
        ? el
        : x === "__VALUE__"
          ? el.value
          : x === "__EVENT__"
            ? (() => {
                const w = Object.create(e || null);
                Object.defineProperty(w, "currentTarget", {
                  value: el,
                  writable: true,
                  configurable: true,
                });
                Object.defineProperty(w, "target", {
                  value: e && e.target ? e.target : el,
                  writable: true,
                  configurable: true,
                });
                // Bind the methods of the original event (avoids
                // "Illegal invocation" caused by a wrong this).
                if (e) {
                  w.preventDefault = () => e.preventDefault();
                  w.stopPropagation = () => e.stopPropagation();
                  w.stopImmediatePropagation = () =>
                    e.stopImmediatePropagation();
                  // Drag-Daten des Original-Events durchreichen
                  if (e.dataTransfer) {
                    Object.defineProperty(w, "dataTransfer", {
                      value: e.dataTransfer,
                      configurable: true,
                    });
                  }
                }
                return w;
              })()
            : x,
    );
    try {
      fn(...args);
    } catch (err) {
      console.error("Delegation-Fehler (" + a.fn + "):", err);
    }
  }
}

/**
 * Attach the global `data-on-*` delegation listeners and the load binders.
 *
 * @returns {void}
 */
function setupDelegation() {
  // Delegation für alle unterstützten Ereignisse registrieren
  const events = [
    "click",
    "change",
    "input",
    "blur",
    "submit",
    "paste",
    "keydown",
    "dragstart",
    "dragover",
    "dragleave",
  ];
  for (const evt of events) {
    document.addEventListener(
      evt,
      (e) => {
        const el =
          e.target && e.target.closest
            ? e.target.closest("[data-on-" + evt + "]")
            : null;
        if (!el) return;
        // Aktionen (z. B. „Neue Aufgabe“) nur bei gültigen Dezimaleingaben ausführen.
        // Seiten mit eigener Validierung (belege.html) prüfen selbst und zeigen Feldmeldungen.
        if (
          evt === "click" &&
          typeof validiereDezimalEingaben === "function" &&
          typeof pruefeDeutscheDezimalEingaben === "undefined" &&
          el.matches &&
          el.matches(".btn-zufall, .btn-uebernehmen")
        ) {
          if (!validiereDezimalEingaben()) {
            try {
              e.preventDefault();
              e.stopPropagation();
            } catch (err) {}
            return;
          }
        }
        dispatchDataOn(el, "data-on-" + evt, e);
        if (el.getAttribute("data-prevent") === "true") {
          try {
            e.preventDefault();
          } catch (err) {
            /* ignore */
          }
        }
      },
      true,
    );
  }
  // SVG/image load handlers (onload="..."): bind to every element with
  // data-on-load after DOMContentLoaded.
  /** Bindet die `data-on-load`-Aktionen an alle passenden Elemente. */
  const bindLoad = () => {
    document.querySelectorAll("[data-on-load]").forEach((el) => {
      if (el.__loadBound) return;
      el.__loadBound = true;
      /** Führt die `data-on-load`-Aktion für ein Element aus. */
      const run = () => dispatchDataOn(el, "data-on-load", null);
      // Inline SVGs/images: run the action when the page loads (onload often
      // does not fire for inline SVGs), plus a load listener as a fallback.
      run();
      el.addEventListener("load", run, { once: true });
    });
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", bindLoad);
  else bindLoad();
}
setupDelegation();

// ============================================================================
// MODAL (notice and input dialog in the style of the collection dialog)
// ============================================================================
// Replaces the browser dialogs project-wide with styled overlays:
// Structured like Collection.showCollectDialog: dark overlay, white box with
// a shadow, button in the bwr green. Closed via OK / overlay click / Escape.
// window.zeigeModal/window.frageModal are globally available.
// ============================================================================

/**
 * Escape `&`, `<` and `>` for safe insertion into the modal HTML.
 *
 * @param {string} s Raw text.
 * @returns {string} Escaped text.
 */
function escapeHtmlModal(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Escapes text for safe insertion into HTML or HTML-like markup (e.g. inline
 * SVG). Unlike `escapeHtmlModal`, quotes are escaped as well.
 *
 * @param {unknown} value Raw value.
 * @returns {string} Escaped string.
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Ensure global availability explicitly.
window.escapeHtml = escapeHtml;

/**
 * Führt den (veralteten) Copy-Befehl des Browsers aus – einzige Stelle im
 * Projekt, die `document.execCommand("copy")` verwendet.
 *
 * @returns {boolean} `true`, wenn der Browser das Kopieren ausgeführt hat.
 */
function copyBefehl() {
  try {
    return document.execCommand("copy");
  } catch (e) {
    return false;
  }
}

/**
 * Kopiert Text über ein temporäres Textfeld (Fallback ohne Clipboard-API).
 *
 * @param {string} text Zu kopierender Text.
 * @returns {boolean} `true`, wenn das Kopieren geklappt hat.
 */
function kopiereTextFallback(text) {
  try {
    const area = document.createElement("textarea");
    area.value = String(text ?? "");
    area.setAttribute("readonly", "");
    area.style.cssText =
      "position:fixed;top:-1000px;left:-1000px;opacity:0;pointer-events:none;";
    document.body.appendChild(area);
    area.select();
    const ok = copyBefehl();
    area.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

/**
 * Kopiert Text in die Zwischenablage (Clipboard-API, sonst Fallback).
 *
 * @param {string} text Zu kopierender Text.
 * @returns {Promise<boolean>} `true`, wenn das Kopieren geklappt hat.
 */
async function kopiereText(text) {
  const wert = String(text ?? "");
  try {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(wert);
      return true;
    }
  } catch (e) {
    /* Fallback unten */
  }
  return kopiereTextFallback(wert);
}

/**
 * Kopiert vorbereitetes HTML über eine Auswahl und das Copy-Event in die
 * Zwischenablage (für formatierte Inhalte z. B. in Office/Word).
 *
 * @param {string} html HTML-Inhalt.
 * @returns {boolean} `true`, wenn das Kopieren geklappt hat.
 */
function kopiereHtmlInZwischenablage(html) {
  const tmp = document.createElement("div");
  tmp.style.cssText = "position:fixed;left:-9999px;top:0;";
  tmp.innerHTML = html;
  document.body.appendChild(tmp);
  const sel = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(tmp);
  sel.removeAllRanges();
  sel.addRange(range);
  let gesetzt = false;
  const setzen = function (e) {
    try {
      if (!e.clipboardData) return;
      e.clipboardData.setData("text/html", html);
      e.clipboardData.setData(
        "text/plain",
        tmp.innerText || tmp.textContent || "",
      );
      e.preventDefault();
      gesetzt = true;
    } catch (err) {}
  };
  document.addEventListener("copy", setzen, true);
  const ok = copyBefehl();
  document.removeEventListener("copy", setzen, true);
  sel.removeAllRanges();
  tmp.remove();
  return ok || gesetzt;
}

window.copyBefehl = copyBefehl;
window.kopiereTextFallback = kopiereTextFallback;
window.kopiereText = kopiereText;
window.kopiereHtmlInZwischenablage = kopiereHtmlInZwischenablage;

/**
 * Zeigt einen Bestätigungsdialog (OK/Abbrechen) im Stil von `zeigeModal`.
 *
 * @param {string} nachricht Fragetext.
 * @param {string} [titel] Überschrift, Standard "Bestätigen".
 * @returns {Promise<boolean>} `true` bei OK, `false` bei Abbruch.
 */
function bestaetigeModal(nachricht, titel) {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999;";
    const box = document.createElement("div");
    box.style.cssText =
      "background:#fff;border-radius:10px;padding:18px;max-width:420px;width:90%;box-shadow:0 8px 24px rgba(0,0,0,.25);";
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<h3 style="margin:0 0 12px;">' +
      escapeHtmlModal(titel || "Bestätigen") +
      "</h3>" +
      '<p style="margin:0 0 14px;line-height:1.5;white-space:pre-line;">' +
      escapeHtmlModal(nachricht) +
      "</p>" +
      '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
      '<button type="button" class="zm-abbr" style="padding:6px 12px;border:1px solid #ccc;border-radius:4px;background:#f5f5f5;cursor:pointer;">Abbrechen</button>' +
      '<button type="button" class="zm-ok" style="padding:6px 12px;border:none;border-radius:4px;background:#2c5f2d;color:#fff;cursor:pointer;">OK</button>' +
      "</div>";
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    const close = (result) => {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      resolve(result);
    };
    const onKey = (e) => {
      if (e.key === "Escape") close(false);
      else if (e.key === "Enter") close(true);
    };
    box.querySelector(".zm-ok").onclick = () => close(true);
    box.querySelector(".zm-abbr").onclick = () => close(false);
    overlay.onclick = (e) => {
      if (e.target === overlay) close(false);
    };
    document.addEventListener("keydown", onKey);
    box.querySelector(".zm-ok").focus();
  });
}
window.bestaetigeModal = bestaetigeModal;

/**
 * Show a modal notice box with an OK button.
 *
 * Closes on OK, on a click on the overlay and on Escape.
 *
 * @param {string} nachricht Message text (may contain line breaks).
 * @param {string} [titel] Heading, defaults to "Hinweis".
 * @returns {void}
 */
function zeigeModal(nachricht, titel) {
  if (!nachricht) return;
  zeigeModal._id = (zeigeModal._id || 0) + 1;
  const modalId = "zm-" + zeigeModal._id;
  const vorherFokussiert = document.activeElement;
  const overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999;";
  const box = document.createElement("div");
  box.style.cssText =
    "background:#fff;border-radius:10px;padding:18px;max-width:420px;width:90%;box-shadow:0 8px 24px rgba(0,0,0,.25);";
  box.setAttribute("role", "alertdialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", modalId + "-titel");
  box.setAttribute("aria-describedby", modalId + "-text");
  box.innerHTML =
    '<h3 id="' +
    modalId +
    '-titel" style="margin:0 0 12px;">' +
    escapeHtmlModal(titel || "Hinweis") +
    "</h3>" +
    '<p id="' +
    modalId +
    '-text" style="margin:0 0 14px;line-height:1.5;white-space:pre-line;">' +
    escapeHtmlModal(nachricht) +
    "</p>" +
    '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
    '<button type="button" class="zm-ok" style="padding:6px 12px;border:none;border-radius:4px;background:#2c5f2d;color:#fff;cursor:pointer;">OK</button>' +
    "</div>";
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  /**
   * Remove the overlay and the key listener.
   *
   * @returns {void}
   */
  function close() {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
    if (
      vorherFokussiert &&
      typeof vorherFokussiert.focus === "function" &&
      document.contains(vorherFokussiert)
    ) {
      vorherFokussiert.focus();
    }
  }
  /**
   * Close the dialog on Escape.
   *
   * @param {KeyboardEvent} e Keydown event.
   * @returns {void}
   */
  function onKey(e) {
    if (e.key === "Escape") close();
  }
  box.querySelector(".zm-ok").onclick = close;
  overlay.onclick = function (e) {
    if (e.target === overlay) close();
  };
  document.addEventListener("keydown", onKey);
  box.querySelector(".zm-ok").focus();
}
window.zeigeModal = zeigeModal;

/**
 * Show a modal input dialog and resolve with the entered text.
 *
 * Closes on OK / Enter with the trimmed text, and on "Abbrechen", a click on
 * the overlay or Escape with `null`.
 *
 * @param {string} [titel] Heading, defaults to "Eingabe".
 * @param {string|number} [defaultWert] Pre-filled input value.
 * @returns {Promise<string|null>} Entered text or `null` when cancelled.
 */
function frageModal(titel, defaultWert) {
  return new Promise(function (resolve) {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999;";
    const box = document.createElement("div");
    box.style.cssText =
      "background:#fff;border-radius:10px;padding:18px;max-width:420px;width:90%;box-shadow:0 8px 24px rgba(0,0,0,.25);";
    box.innerHTML =
      '<h3 style="margin:0 0 12px;">' +
      escapeHtmlModal(titel || "Eingabe") +
      "</h3>" +
      '<input type="text" style="width:100%;padding:6px;margin-bottom:12px;border:1px solid #ccc;border-radius:4px;">' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
      '<button type="button" class="zm-abbr" style="padding:6px 12px;border:1px solid #ccc;border-radius:4px;background:#f5f5f5;cursor:pointer;">Abbrechen</button>' +
      '<button type="button" class="zm-ok" style="padding:6px 12px;border:none;border-radius:4px;background:#2c5f2d;color:#fff;cursor:pointer;">OK</button>' +
      "</div>";
    const input = box.querySelector("input");
    if (defaultWert !== null && defaultWert !== undefined && defaultWert !== "")
      input.value = defaultWert;
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    /**
     * Remove the overlay, the key listener and settle the promise.
     *
     * @param {string|null} result Value passed to the resolver.
     * @returns {void}
     */
    function close(result) {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      resolve(result);
    }
    /**
     * Close the dialog with `null` on Escape.
     *
     * @param {KeyboardEvent} e Keydown event.
     * @returns {void}
     */
    function onKey(e) {
      if (e.key === "Escape") close(null);
    }
    box.addEventListener("keydown", (e) => {
      if (e.key === "Enter") close(input.value.trim());
    });
    box.querySelector(".zm-abbr").onclick = function () {
      close(null);
    };
    box.querySelector(".zm-ok").onclick = function () {
      close(input.value.trim());
    };
    overlay.onclick = function (e) {
      if (e.target === overlay) close(null);
    };
    document.addEventListener("keydown", onKey);
    input.focus();
    input.select();
  });
}
window.frageModal = frageModal;

// ============================================================================
// ============================================================================
// THE ONE source for all accounts: account number, abbreviation, long name and
// chart-of-accounts widget in js/helpers/kontenplan.js, kontenplan.html, generators
// using kontoLabel()/kontoName()) adopt the change automatically.
//
// Fields:
//            colour/filter logic in the chart of accounts)
// ============================================================================

const KONTENPLAN = [
  // Account class 0 (tangible assets)
  { nr: "0500", abk: "GR", name: "Grundstücke" },
  { nr: "0530", abk: "BVG", name: "Betriebs- und Verwaltungsgebäude" },
  { nr: "0700", abk: "MA", name: "Maschinen und Anlagen" },
  { nr: "0840", abk: "FP", name: "Fuhrpark" },
  { nr: "0860", abk: "BM", name: "Büromaschinen" },
  { nr: "0870", abk: "BGA", name: "Büromöbel und Geschäftsausstattung" },
  { nr: "0890", abk: "GWG", name: "Geringwertige Wirtschaftsgüter" },
  // Account class 1 (financial assets)
  { nr: "1500", abk: "WP", name: "Wertpapiere des Anlagevermögens" },
  // Account class 2 (current assets)
  { nr: "2000", abk: "R", name: "Rohstoffe" },
  { nr: "2010", abk: "F", name: "Fremdbauteile" },
  { nr: "2020", abk: "H", name: "Hilfsstoffe" },
  { nr: "2030", abk: "B", name: "Betriebsstoffe" },
  { nr: "2400", abk: "FO", name: "Forderungen aus Lieferungen und Leistungen" },
  { nr: "2470", abk: "ZWFO", name: "Zweifelhafte Forderungen" },
  { nr: "2600", abk: "VORST", name: "Vorsteuer" },
  { nr: "2800", abk: "BK", name: "Bank" },
  { nr: "2880", abk: "KA", name: "Kasse" },
  { nr: "2900", abk: "ARA", name: "Aktive Rechnungsabgrenzung" },
  // Account class 3 (equity and provisions)
  { nr: "3000", abk: "EK", name: "Eigenkapital" },
  { nr: "3001", abk: "P", name: "Privatkonto" },
  { nr: "3670", abk: "EWB", name: "Einzelwertberichtigung" },
  { nr: "3680", abk: "PWB", name: "Pauschalwertberichtigung" },
  { nr: "3900", abk: "SORST", name: "Sonstige Rückstellungen" },
  // Account class 4 (liabilities)
  { nr: "4200", abk: "KBKV", name: "Kurzfristige Bankverbindlichkeiten" },
  { nr: "4250", abk: "LBKV", name: "Langfristige Bankverbindlichkeiten" },
  { nr: "4400", abk: "VE", name: "Verbindlichkeiten aus LL" },
  { nr: "4800", abk: "UST", name: "Umsatzsteuer" },
  { nr: "4830", abk: "VFA", name: "Sonst. Steuerverbindlichkeiten" },
  {
    nr: "4840",
    abk: "VSV",
    name: "Verbindlichkeiten gegenüber Sozialversicherungsträgern",
  },
  { nr: "4900", abk: "PRA", name: "Passive Rechnungsabgrenzung" },
  // Account class 5 (revenue accounts)
  { nr: "5000", abk: "UEFE", name: "Umsatzerlöse für eigene Erzeugnisse" },
  { nr: "5001", abk: "EBFE", name: "Erlösberichtigungen" },
  { nr: "5400", abk: "EMP", name: "Erlöse aus Vermietung und Verpachtung" },
  { nr: "5430", abk: "ASBE", name: "Andere sonst. betriebl. Erträge" },
  { nr: "5490", abk: "PFE", name: "Periodenfremde Erträge" },
  { nr: "5495", abk: "EFO", name: "Erträge aus abgeschriebenen Forderungen" },
  {
    nr: "5650",
    abk: "EAWP",
    name: "Erträge aus dem Abgang von Wertpapieren des Anlagevermögens",
  },
  { nr: "5710", abk: "ZE", name: "Zinserträge" },
  { nr: "5780", abk: "DDE", name: "Dividendenerträge" },
  // Account class 6 (expense accounts)
  { nr: "6000", abk: "AWR", name: "Aufwendungen für Rohstoffe" },
  { nr: "6001", abk: "BZKR", name: "Bezugskosten für Rohstoffe" },
  { nr: "6002", abk: "NR", name: "Nachlässe für Rohstoffe" },
  { nr: "6010", abk: "AWF", name: "Aufwendungen für Fremdbauteile" },
  { nr: "6011", abk: "BZKF", name: "Bezugskosten für Fremdbauteile" },
  { nr: "6012", abk: "NF", name: "Nachlässe für Fremdbauteile" },
  { nr: "6020", abk: "AWH", name: "Aufwendungen für Hilfsstoffe" },
  { nr: "6021", abk: "BZKH", name: "Bezugskosten für Hilfsstoffe" },
  { nr: "6022", abk: "NH", name: "Nachlässe für Hilfsstoffe" },
  { nr: "6030", abk: "AWB", name: "Aufwendungen für Betriebsstoffe" },
  { nr: "6031", abk: "BZKB", name: "Bezugskosten für Betriebsstoffe" },
  { nr: "6032", abk: "NB", name: "Nachlässe für Betriebsstoffe" },
  { nr: "6040", abk: "AWVM", name: "Aufwendungen für Verpackungsmaterial" },
  { nr: "6140", abk: "AFR", name: "Ausgangsfrachten" },
  { nr: "6160", abk: "FRI", name: "Fremdinstandhaltung" },
  { nr: "6200", abk: "LG", name: "Löhne und Gehälter" },
  {
    nr: "6400",
    abk: "AGASV",
    name: "Arbeitgeberanteil zur Sozialversicherung",
  },
  { nr: "6520", abk: "ABSA", name: "Abschr. auf Sachanlagen" },
  { nr: "6540", abk: "ABGWG", name: "Abschreibungen auf GWG" },
  { nr: "6700", abk: "AWMP", name: "Mieten, Pachten" },
  { nr: "6710", abk: "LS", name: "Leasingraten" },
  { nr: "6730", abk: "GEB", name: "Gebühren" },
  { nr: "6750", abk: "KGV", name: "Kosten des Geldverkehrs" },
  { nr: "6760", abk: "PROV", name: "Provisionen" },
  { nr: "6770", abk: "RBK", name: "Rechts- und Beratungskosten" },
  { nr: "6800", abk: "BMK", name: "Büromaterial und Kleingüter" },
  { nr: "6820", abk: "KOM", name: "Kommunikationsgebühren" },
  { nr: "6850", abk: "REK", name: "Reisekosten" },
  { nr: "6870", abk: "WER", name: "Werbung" },
  { nr: "6900", abk: "VBEI", name: "Versicherungsbeiträge" },
  { nr: "6950", abk: "ABFO", name: "Abschreibungen auf Forderungen" },
  { nr: "6990", abk: "PFAW", name: "Periodenfremde Aufwendungen" },
  // Account class 7 (expense accounts)
  { nr: "7000", abk: "GWST", name: "Gewerbesteuer" },
  { nr: "7020", abk: "GRST", name: "Grundsteuer" },
  { nr: "7030", abk: "KFZST", name: "Kraftfahrzeugsteuer" },
  {
    nr: "7460",
    abk: "VAWP",
    name: "Verluste aus dem Abgang von Wertpapieren des Anlagevermögens",
  },
  { nr: "7510", abk: "ZAW", name: "Zinsaufwendungen" },
  // Account class 8 (profit and loss)
  { nr: "8010", abk: "SBK", name: "Schlussbilanzkonto" },
  { nr: "8020", abk: "GUV", name: "Gewinn- und Verlustkonto" },
];

const KONTENKLASSE_ART = {
  0: "aktiv",
  1: "aktiv",
  2: "aktiv",
  3: "passiv",
  4: "passiv",
  5: "ertrag",
  6: "aufwand",
  7: "aufwand",
  8: "abschluss",
};

// Derive account class + type and build the lookup indexes
const KONTENPLAN_NACH_NR = {};
const KONTENPLAN_NACH_ABK = {};
KONTENPLAN.forEach((k) => {
  k.klasse = k.nr.charAt(0);
  k.art = KONTENKLASSE_ART[k.klasse] || null;
  KONTENPLAN_NACH_NR[k.nr] = k;
  if (!KONTENPLAN_NACH_ABK[k.abk]) KONTENPLAN_NACH_ABK[k.abk] = k;
});

// ============================================================================
// KONTENLISTE JAHRGANGSSTUFE 7
// ----------------------------------------------------------------------------
// Accounts used in Lernbereich 7: Bilanz/Inventar, Buchungssatz sowie
// Beschaffung und Absatz von Werkstoffen. Derived from KONTENPLAN so account
// number, abbreviation and long name remain consistent with the chart of
// accounts. Later grade levels can use KONTENPLAN directly.
// ============================================================================
const KONTEN_KLASSE7_ABK = [
  // Bestandskonten (Bilanz, Inventar, Buchungssatz)
  "GR",
  "BVG",
  "MA",
  "FP",
  "BM",
  "BGA",
  "FO",
  "VORST",
  "BK",
  "KA",
  "EK",
  "KBKV",
  "LBKV",
  "VE",
  "UST",
  // Erfolgskonten (Werkstoffe, Verkauf)
  "UEFE",
  "AWR",
  "AWF",
  "AWH",
  "AWB",
];

const KONTEN_KLASSE7 = KONTEN_KLASSE7_ABK.map((abk) => {
  const konto = KONTENPLAN_NACH_ABK[abk];
  return konto || { nr: "", abk: abk, name: "" };
});

window.KONTEN_KLASSE7_ABK = KONTEN_KLASSE7_ABK;
window.KONTEN_KLASSE7 = KONTEN_KLASSE7;

/**
 * Resolve an account identifier: '2800' / 2800 / 'BK' / '2800 BK' / account
 * object → account object from KONTENPLAN, otherwise `null`.
 *
 * @param {string|number|Object|null} kennzeichen Account identifier.
 * @returns {Object|null} Matching KONTENPLAN entry.
 */
function getKonto(kennzeichen) {
  if (kennzeichen === null || kennzeichen === undefined) return null;
  if (typeof kennzeichen === "object" && kennzeichen.nr) {
    return KONTENPLAN_NACH_NR[kennzeichen.nr] || null;
  }
  const s = String(kennzeichen).trim();
  if (!s) return null;
  if (KONTENPLAN_NACH_NR[s]) return KONTENPLAN_NACH_NR[s];
  if (KONTENPLAN_NACH_ABK[s]) return KONTENPLAN_NACH_ABK[s];
  const m = s.match(/^(\d{3,4})\b/);
  if (m) return KONTENPLAN_NACH_NR[m[1]] || null;
  return null;
}

/**
 * Build a short label: '2800 BK' – with `ohneNummern=true` only the
 * abbreviation ('BK'). Unknown identifiers are returned unchanged (no crash).
 *
 * @param {string|number|Object|null} kennzeichen Account identifier.
 * @param {boolean} [ohneNummern] Omit the account number.
 * @returns {string} Label for the account.
 */
function kontoLabel(kennzeichen, ohneNummern) {
  const k = getKonto(kennzeichen);
  if (!k) return String(kennzeichen ?? "");
  return ohneNummern ? k.abk : k.nr + " " + k.abk;
}

/**
 * Return the long name: kontoName('2800 BK') → 'Bank'. Unknown → empty string.
 *
 * @param {string|number|Object|null} kennzeichen Account identifier.
 * @returns {string} Long account name or an empty string.
 */
function kontoName(kennzeichen) {
  const k = getKonto(kennzeichen);
  return k ? k.name : "";
}

/**
 * Return the complete designation:
 * kontoLangBez('2800 BK') → '2800 BK (Bank)' (as on kontenplan.html).
 *
 * @param {string|number|Object|null} kennzeichen Account identifier.
 * @returns {string} Number, abbreviation and name, or the input unchanged.
 */
function kontoLangBez(kennzeichen) {
  const k = getKonto(kennzeichen);
  return k
    ? k.nr + " " + k.abk + " (" + k.name + ")"
    : String(kennzeichen ?? "");
}

/**
 * Return all accounts of one account class ('0'–'8', e.g. the account plan
 * filter).
 *
 * @param {string|number} klasse Account class; only the first character is
 *   used.
 * @returns {Array<Object>} Accounts of that class.
 */
function kontenDerKlasse(klasse) {
  const s = String(klasse).charAt(0);
  return KONTENPLAN.filter((k) => k.klasse === s);
}

/**
 * Return all accounts of one type ('aktiv' | 'passiv' | 'ertrag' | 'aufwand' |
 * 'abschluss').
 *
 * @param {string} art Account type.
 * @returns {Array<Object>} Accounts of that type.
 */
function kontenDerArt(art) {
  return KONTENPLAN.filter((k) => k.art === art);
}

/**
 * Prepares SVG markup for export, editor insertion and source view.
 *
 * Text runs are converted to absolutely positioned `<text>` elements with
 * fixed `textLength`, so substitute fonts (mobile, OnlyOffice/Word) keep the
 * layout. `tspan`, `text-anchor`, filter styles and responsive inline styles
 * are removed. Matches `prepareSvgForExport()` from belege.js.
 *
 * @param {string} markup SVG markup or HTML containing an SVG.
 * @returns {string} Prepared SVG markup, or input unchanged when no SVG.
 */
function bereiteSvgMarkupFuerExport(markup) {
  const original = String(markup ?? "").trim();
  if (!original) return original;
  const halter = document.createElement("div");
  halter.innerHTML = original;
  const svg = halter.querySelector("svg");
  if (!svg) return original;

  const NS = "http://www.w3.org/2000/svg";
  const EMOJI_CHAR = /[\u2600-\u27BF\uFE0F\u200D]/;
  const EMOJI_ALL = /[\u2600-\u27BF\uFE0F\u200D]/g;
  const vbAttr = (svg.getAttribute("viewBox") || "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const vbW = vbAttr.length === 4 && vbAttr[2] > 0 ? vbAttr[2] : 0;
  const vbH = vbAttr.length === 4 && vbAttr[3] > 0 ? vbAttr[3] : 0;

  const host = document.createElement("div");
  host.style.cssText =
    "position:absolute;left:-9999px;top:0;width:auto;height:auto;pointer-events:none;";
  (document.body || document.documentElement).appendChild(host);
  try {
    const live = document.importNode(svg, true);
    // Explicit size so getStartPositionOfChar()/getEndPositionOfChar() work
    // even if the template still carries width:100% or a responsive style.
    const attrBreite = parseFloat(live.getAttribute("width")) || 0;
    const attrHoehe = parseFloat(live.getAttribute("height")) || 0;
    const messBreite = vbW || attrBreite || 800;
    const messHoehe = vbH || attrHoehe || 600;
    live.setAttribute("width", messBreite);
    live.setAttribute("height", messHoehe);
    live.style.width = messBreite + "px";
    live.style.height = messHoehe + "px";
    live.style.maxWidth = "none";
    host.appendChild(live);

    const clone = live.cloneNode(true);
    if (vbW > 0 && vbH > 0) {
      clone.setAttribute("width", vbW);
      clone.setAttribute("height", vbH);
    }
    clone.removeAttribute("style");
    clone.setAttribute("xmlns", NS);
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");

    const liveTexts = live.querySelectorAll("text");
    const cloneTexts = clone.querySelectorAll("text");
    const usedIds = new Set();
    liveTexts.forEach(function (lt, i) {
      const ct = cloneTexts[i];
      if (!ct) return;
      if (!lt.textContent.trim()) {
        ct.remove();
        return;
      }
      const segs = [];
      let pos = 0;
      let lastSpace = true;
      lt.childNodes.forEach(function (node) {
        if (node.nodeType !== 1 && node.nodeType !== 3) return;
        let t = (node.textContent || "").replace(/\s+/g, " ");
        if (lastSpace && t.startsWith(" ")) t = t.slice(1);
        if (!t) return;
        segs.push({ t: t, start: pos, el: node.nodeType === 1 ? node : lt });
        pos += t.length;
        lastSpace = t.endsWith(" ");
      });
      let made = 0;
      segs.forEach(function (seg) {
        let k = 0;
        while (
          k < seg.t.length &&
          (/\s/.test(seg.t[k]) || EMOJI_CHAR.test(seg.t[k]))
        )
          k++;
        let last = seg.t.length - 1;
        while (
          last >= k &&
          (/\s/.test(seg.t[last]) || EMOJI_CHAR.test(seg.t[last]))
        )
          last--;
        if (last < k) return;
        const text = seg.t
          .slice(k, last + 1)
          .replace(EMOJI_ALL, "")
          .replace(/\s+/g, " ")
          .trim();
        if (!text) return;
        let p, pEnd;
        try {
          p = lt.getStartPositionOfChar(seg.start + k);
          pEnd = lt.getEndPositionOfChar(seg.start + last);
        } catch (e) {
          try {
            p = lt.getStartPositionOfChar(seg.start + k);
          } catch (e2) {
            return;
          }
        }
        const cs = getComputedStyle(seg.el);
        const n = document.createElementNS(NS, "text");
        n.setAttribute("x", p.x);
        n.setAttribute("y", p.y);
        n.setAttribute("font-family", cs.fontFamily);
        n.setAttribute("font-size", parseFloat(cs.fontSize));
        n.setAttribute("font-weight", cs.fontWeight);
        n.setAttribute("font-style", cs.fontStyle);
        n.setAttribute("fill", cs.fill);
        if (pEnd && isFinite(pEnd.x - p.x) && pEnd.x > p.x) {
          n.setAttribute("textLength", Math.round((pEnd.x - p.x) * 100) / 100);
          n.setAttribute("lengthAdjust", "spacingAndGlyphs");
        }
        if (lt.getAttribute("transform"))
          n.setAttribute("transform", lt.getAttribute("transform"));
        n.textContent = text;
        const src = seg.el;
        if (src.id && !usedIds.has(src.id)) {
          n.setAttribute("id", src.id);
          usedIds.add(src.id);
        }
        const cls = src.getAttribute("class");
        if (cls) n.setAttribute("class", cls);
        ct.parentNode.insertBefore(n, ct);
        made++;
      });
      if (made > 0) ct.remove();
    });

    clone.querySelectorAll("[text-anchor]").forEach(function (el) {
      el.removeAttribute("text-anchor");
    });
    clone.querySelectorAll('[style*="filter"]').forEach(function (el) {
      el.remove();
    });
    return new XMLSerializer().serializeToString(clone);
  } catch (e) {
    console.warn("SVG-Aufbereitung fuer Export fehlgeschlagen", e);
    return original;
  } finally {
    host.remove();
  }
}
window.bereiteSvgMarkupFuerExport = bereiteSvgMarkupFuerExport;

window.KONTENPLAN = KONTENPLAN;
window.getKonto = getKonto;
window.kontoLabel = kontoLabel;
window.kontoName = kontoName;
window.kontoLangBez = kontoLangBez;
window.kontenDerKlasse = kontenDerKlasse;
window.kontenDerArt = kontenDerArt;
