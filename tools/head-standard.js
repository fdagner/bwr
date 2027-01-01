/**
 * @file Zentrale Konfiguration und Helfer für den einheitlichen `<head>`-Aufbau
 * der meinbwr.de-Seiten.
 *
 * Wird von `tools/head-normalize.js` und `tools/check-heads.js` verwendet.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BASE_URL = "https://www.meinbwr.de/";
const SITE_NAME = "meinbwr.de – BwR Realschule Bayern";
const DEFAULT_OG_IMAGE = BASE_URL + "media/pic/startseite-vorschau.jpg";
const OG_IMAGE_WIDTH = "1200";
const OG_IMAGE_HEIGHT = "630";
const DEFAULT_OG_IMAGE_ALT =
  "meinbwr.de – BwR Unterrichtsmaterial und Belege für Realschule Bayern";
const DEFAULT_ROBOTS = "index, follow";
const DEFAULT_TWITTER_CARD = "summary_large_image";
const DEFAULT_THEME_COLOR = "#2c5f2d";
const DEFAULT_COLOR_SCHEME = "light";
const DEFAULT_LANGUAGE = "de-DE";
const DEFAULT_OG_LOCALE = "de_DE";

const CSP_STANDARD =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data: ws: wss: https://fdagner.de; base-uri 'self'; form-action 'self'; object-src 'none'; worker-src 'self' blob:; media-src 'self' data: blob:";
const CSP_BELEGE =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data: ws: wss: https://fdagner.de; base-uri 'self'; form-action 'self'; object-src 'none'; worker-src 'self' blob:; media-src 'self' data: blob:";

/** Seiten, die kein eigenständiges HTML-Dokument mit `<head>` sind. */
const EXCLUDED_PAGES = new Set(["partials/navigation.html", "partials/footer.html"]);

/** Redaktionelle Fallback-Beschreibungen für Seiten ohne `description`. */
const DESCRIPTION_FALLBACKS = {
  "sammlung.html":
    "Deine gespeicherten Belege und Dokumente auf meinbwr.de – lokal im Browser verwaltet.",
};

/**
 * Zielversionen aller versionierten JS-/CSS-Assets (`?v=`).
 * Zentrale Quelle; der Normalisierer und der Checker vergleichen dagegen.
 */
const ASSET_VERSIONS = {
  "css/style.css": 80,
  "js/helpers/menu.js": 21,
  "js/helpers/utils.js": 31,
  "js/helpers/helper-export.js": 2,
  "js/helpers/company-loader.js": 3,
  "js/belege/belege-01-grundlagen.js": 133,
  "js/belege/belege-02-anzeige-und-export.js": 133,
  "js/belege/belege-03-unternehmen-und-dropdowns.js": 133,
  "js/belege/belege-04-belegtypen.js": 133,
  "js/belege/belege-05-beleg-anwenden.js": 133,
  "js/belege/belege-06-template-xrechnung.js": 133,
  "js/belege/belege-07-lohn.js": 133,
  "js/helpers/collection.js": 39,
  "js/belege/belege-zufall.js": 32,
  "js/belege/lohnsteuertabelle.js": 20,
  "js/belege/lieferantenbewertung.js": 11,
  "js/belege/beleg_url_parameter.js": 53,
  "js/belege/beleg_import.js": 21,
  "js/belege/belege-inline.js": 12,
  "js/pages/buchungssatz.js": 1,
  "js/pages/giftforstash-inline.js": 1,
  "js/pages/showroom.js": 44,
  "js/pages/news.js": 5,
  "js/pages/anleitungen.js": 9,
  "js/pages/index.js": 40,
  "js/pages/kontenplan-inline.js": 1,
  "js/helpers/helper-ki-prompt.js": 1,
  "js/libraries/jodit.min.js": 69,
  "js/helpers/joditeditor.js": 101,
  "js/helpers/moodle-aitext.js": 12,
  "js/helpers/scorm-export.js": 42,
  "js/pages/lb10-1-begriffe-abgrenzen.js": 30,
  "js/helpers/export-kommentare.js": 13,
  "js/pages/lb10-1-rechnungsabgrenzung.js": 49,
  "js/pages/lb10-2-kennzahlen-zeitvergleich.js": 31,
  "js/pages/lb10-2-kennzahlen.js": 41,
  "js/pages/lb10-3-betriebsabrechnungsbogen.js": 10,
  "js/pages/lb10-4-fremdbezug.js": 20,
  "js/pages/lb10-4-gewinnschwelle.js": 30,
  "js/pages/lb10-4-teilkostenrechnung.js": 35,
  "js/pages/lb7-1-einkommensarten.js": 6,
  "js/pages/lb7-1-infografik.js": 1,
  "js/helpers/export-buttons.js": 7,
  "js/pages/lb7-1-prozentrechnen.js": 7,
  "js/pages/lb7-1-zahlungsarten.js": 3,
  "js/pages/lb7-2-funktionsbereiche.js": 7,
  "js/helpers/download_svg.js": 1,
  "js/pages/lb7-2-leitbild.js": 13,
  "js/pages/lb7-2-name.js": 4,
  "js/pages/lb7-2-unternehmensziele.js": 4,
  "js/pages/lb7-3-bilanz-erstellen.js": 12,
  "js/pages/lb7-3-bilanz7.js": 7,
  "js/helpers/helper-kontoauswahl.js": 4,
  "js/pages/lb7-3-buchungsatz.js": 14,
  "js/pages/lb7-3-inventar.js": 1,
  "js/pages/lb7-4-buchungslesen-werkstoffe.js": 13,
  "js/pages/lb7-4-einkauf.js": 11,
  "js/pages/lb7-4-verkauf.js": 9,
  "js/pages/lb7-4-vordruck.js": 4,
  "js/pages/lb7-5-eigenkapitalvergleich.js": 12,
  "js/pages/lb8-1-abschlussbuchungssaetze.js": 15,
  "js/pages/lb8-1-anfangsbestand.js": 9,
  "js/pages/lb8-1-bestand.js": 5,
  "js/pages/lb8-1-bestandskonten.js": 1,
  "js/pages/lb8-1-einkauf.js": 41,
  "js/pages/lb8-1-erfolgskonten.js": 6,
  "js/pages/lb8-1-guv.js": 7,
  "js/pages/lb8-1-kontenplan.js": 17,
  "js/pages/lb8-1-kontle-inline.js": 2,
  "js/pages/lb8-1-kontle-scorm-export.js": 2,
  "js/pages/lb8-1-laufende-buchung.js": 11,
  "js/pages/lb8-1-rechnung-auswerten.js": 46,
  "js/pages/lb8-2-angebotsvergleich.js": 23,
  "js/pages/lb8-2-bestellmenge.js": 47,
  "js/pages/lb8-3-buchungmarketing.js": 6,
  "js/pages/lb8-3-portfolioanalyse.js": 42,
  "js/pages/lb8-3-preisdifferenzierung.js": 15,
  "js/pages/lb8-3-preisstrategien.js": 6,
  "js/pages/lb8-3-produktlebenszyklus.js": 5,
  "js/pages/lb8-3-zielkonflikte.js": 10,
  "js/pages/lb8-4-ausgangsfrachten.js": 8,
  "js/pages/lb8-4-verkauf.js": 43,
  "js/pages/lb8-5-entgeltformen.js": 11,
  "js/pages/lb8-5-personalzusatzkosten.js": 13,
  "js/pages/lb8-6-buchungenstaat.js": 8,
  "js/pages/lb8-6-gewerbesteuer.js": 4,
  "js/pages/lb9-1-aufbauorganisation.js": 4,
  "js/pages/lb9-1-fuehrung.js": 10,
  "js/pages/lb9-1-fuehrungsstil.js": 10,
  "js/pages/lb9-1-organigramm.js": 12,
  "js/pages/lb9-2-abschreibungen.js": 8,
  "js/pages/lb9-2-abschreibungskreislauf.js": 12,
  "js/pages/lb9-2-gwg.js": 40,
  "js/pages/lb9-2-immobilien.js": 81,
  "js/pages/lb9-2-investitionen.js": 20,
  "js/pages/lb9-2-investitionsrechnung.js": 22,
  "js/pages/lb9-2-sachanlagen.js": 11,
  "js/pages/lb9-2-weiterebuchungen.js": 8,
  "js/pages/lb9-3-buchungenkreditbereich.js": 7,
  "js/pages/lb9-3-darlehen.js": 10,
  "js/pages/lb9-3-kreditvergleich.js": 19,
  "js/pages/lb9-3-lieferantenkredit.js": 10,
  "js/pages/lb9-4-aktienkurs.js": 30,
  "js/pages/lb9-4-buchungenkapitalanlage.js": 8,
  "js/pages/lb9-4-magischesdreieck.js": 7,
  "js/pages/lb9-4-zinsformel.js": 17,
  "js/pages/lb9-5-ewb.js": 1,
  "js/pages/lb9-5-pwb.js": 1,
  "js/pages/parameter-uebersicht-inline.js": 22,
  "js/pages/sammlung-inline.js": 2,
  "js/pages/t-konto.js": 2,
};

/** Liefert alle HTML-Seiten mit eigenem `<head>`, alphabetisch sortiert. */
function listPages(root = ROOT) {
  return fs
    .readdirSync(root)
    .filter((f) => f.endsWith(".html") && !EXCLUDED_PAGES.has(f))
    .sort();
}

/** Erwartete kanonische URL einer Seite. */
function expectedCanonical(file) {
  return file === "index.html" ? BASE_URL : BASE_URL + file;
}

/** Erwartete CSP einer Seite. */
function expectedCsp(file) {
  return file === "belege.html" ? CSP_BELEGE : CSP_STANDARD;
}

/** Extrahiert den Inhalt zwischen `<head>` und `</head>`. */
function extractHead(html) {
  const m = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  return m ? m[1] : null;
}

/** Liest Attribute eines einzelnen Tags als Objekt. */
function parseAttributes(tag) {
  const attrs = {};
  const re = /([a-zA-Z0-9:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(tag))) attrs[m[1].toLowerCase()] = m[2];
  return attrs;
}

/** Wandelt HTML-Entities in Klartext um (für generierte JSON-LD-Werte). */
function decodeEntities(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

module.exports = {
  ROOT,
  BASE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_ROBOTS,
  DEFAULT_TWITTER_CARD,
  DEFAULT_THEME_COLOR,
  DEFAULT_COLOR_SCHEME,
  DEFAULT_LANGUAGE,
  DEFAULT_OG_LOCALE,
  CSP_STANDARD,
  CSP_BELEGE,
  EXCLUDED_PAGES,
  DESCRIPTION_FALLBACKS,
  ASSET_VERSIONS,
  listPages,
  expectedCanonical,
  expectedCsp,
  extractHead,
  parseAttributes,
  decodeEntities,
};
