/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
let letzteGenerierteAufgaben = [];

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements fmtE.
 *
 * @param {any} n
 * @returns {unknown}
 */
function fmtE(n) {
  return n.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements fmt.
 *
 * @param {any} n
 * @returns {unknown}
 */
function fmt(n) {
  return n.toLocaleString("de-DE").replace(/\./g, "\u202F");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements fmtU.
 *
 * @param {any} n
 * @param {any} einheit
 * @returns {unknown}
 */
function fmtU(n, einheit) {
  return einheit === "€" ? fmtE(n) : fmt(n);
}

// ============================================================================
// AUFGABEN-DATENBANK
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const AUFGABEN_DB = [
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Winterjacke",
    einheit: "€",
    kategorie: "Rabatt & Preissenkung",
    emoji: "🧥",
    daten: [
      { G: 80, p: 25 },
      { G: 120, p: 25 },
      { G: 200, p: 25 },
      { G: 160, p: 25 },
      { G: 100, p: 20 },
      { G: 240, p: 25 },
      { G: 48, p: 25 },
      { G: 72, p: 25 },
      { G: 128, p: 25 },
    ],
    textW: (d) =>
      `Eine Winterjacke kostet ${fmtE(d.G)} €. Im Winterschlussverkauf gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag in Euro.`,
    textG: (d) =>
      `Im Sale beträgt der Rabatt auf eine Winterjacke ${d.p} %. Du sparst ${fmtE(d.W)} €. Berechne den ursprünglichen Preis der Jacke.`,
    textp: (d) =>
      `Eine Winterjacke kostet regulär ${fmtE(d.G)} €. Im Sale kostet sie nur ${fmtE(d.Gv)} €. Berechne den Rabatt in Prozent.`,
    textGv: (d) =>
      `Eine Winterjacke kostet ${fmtE(d.G)} €. Der Shop gibt ${d.p} % Rabatt. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Eine Winterjacke kostet ${fmtE(d.G)} €. Der Hersteller erhöht den Preis um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Eine Winterjacke kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Eine Winterjacke kostet nach einem Rabatt von ${d.p} % nur noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  {
    sache: "Smartphone",
    einheit: "€",
    kategorie: "Rabatt & Preissenkung",
    emoji: "📱",
    daten: [
      { G: 400, p: 25 },
      { G: 600, p: 20 },
      { G: 800, p: 25 },
      { G: 500, p: 20 },
      { G: 1000, p: 20 },
      { G: 480, p: 25 },
      { G: 320, p: 25 },
      { G: 640, p: 25 },
      { G: 880, p: 25 },
    ],
    textW: (d) =>
      `Ein Smartphone kostet ${fmtE(d.G)} €. Der Händler gibt ${d.p} % Rabatt. Berechne den Rabattbetrag.`,
    textG: (d) =>
      `Ein Smartphone ist um ${d.p} % rabattiert. Der Preisnachlass beträgt ${fmtE(d.W)} €. Berechne den ursprünglichen Preis.`,
    textp: (d) =>
      `Ein Smartphone kostet regulär ${fmtE(d.G)} €. Im Angebot zahlt man ${fmtE(d.Gv)} €. Um wie viel Prozent wurde der Preis gesenkt?`,
    textGv: (d) =>
      `Ein Smartphone kostet ${fmtE(d.G)} €. Online gibt es ${d.p} % Rabatt. Berechne den Aktionspreis.`,
    textGe: (d) =>
      `Ein Smartphone kostet ${fmtE(d.G)} €. Der Händler erhöht den Preis um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Ein Smartphone kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Ein Smartphone kostet im Angebot (${d.p} % Rabatt) nur ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  {
    sache: "Fahrrad",
    einheit: "€",
    kategorie: "Rabatt & Preissenkung",
    emoji: "🚴",
    daten: [
      { G: 400, p: 25 },
      { G: 600, p: 20 },
      { G: 800, p: 25 },
      { G: 500, p: 20 },
      { G: 1000, p: 20 },
      { G: 300, p: 20 },
      { G: 240, p: 25 },
      { G: 560, p: 25 },
      { G: 720, p: 25 },
    ],
    textW: (d) =>
      `Ein Fahrrad kostet ${fmtE(d.G)} €. Im Herbst gibt es ${d.p} % Saisonrabatt. Berechne die Ersparnis in Euro.`,
    textG: (d) =>
      `Beim Saisonschlussverkauf gibt es ${d.p} % auf Fahrräder. Der Rabatt beträgt ${fmtE(d.W)} €. Berechne den Originalpreis.`,
    textp: (d) =>
      `Ein Fahrrad kostet normalerweise ${fmtE(d.G)} €. Im Sale zahlt man nur ${fmtE(d.Gv)} €. Berechne den Preisnachlass in Prozent.`,
    textGv: (d) =>
      `Ein Fahrrad kostet ${fmtE(d.G)} €. Die Filiale reduziert es um ${d.p} %. Berechne den neuen Preis.`,
    textGe: (d) =>
      `Ein Fahrrad kostet ${fmtE(d.G)} €. Wegen gestiegener Materialkosten erhöht sich der Preis um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Ein Fahrrad kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Ein Fahrrad kostet nach dem Saisonrabatt (${d.p} %) nur noch ${fmtE(d.Gv)} €. Berechne den regulären Preis.`,
  },
  {
    sache: "Turnschuhe",
    einheit: "€",
    kategorie: "Rabatt & Preissenkung",
    emoji: "👟",
    daten: [
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 120, p: 25 },
      { G: 60, p: 20 },
      { G: 160, p: 25 },
      { G: 200, p: 20 },
      { G: 64, p: 25 },
      { G: 72, p: 25 },
      { G: 96, p: 25 },
    ],
    textW: (d) =>
      `Ein Paar Turnschuhe kostet ${fmtE(d.G)} €. Im Sale gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag in Euro.`,
    textG: (d) =>
      `Turnschuhe sind um ${d.p} % reduziert. Du sparst ${fmtE(d.W)} €. Berechne den ursprünglichen Preis.`,
    textp: (d) =>
      `Ein Paar Turnschuhe kostet regulär ${fmtE(d.G)} €. Im Angebot zahlt man ${fmtE(d.Gv)} €. Berechne den Rabatt in Prozent.`,
    textGv: (d) =>
      `Ein Paar Turnschuhe kostet ${fmtE(d.G)} €. Der Shop wirbt mit ${d.p} % Rabatt. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Turnschuhe kosten ${fmtE(d.G)} €. Die neue Kollektion ist um ${d.p} % teurer. Berechne den Preis des neuen Modells.`,

    textGe_r: (d) =>
      `Turnschuhe kosten nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Turnschuhe kosten im Sale (${d.p} % Rabatt) nur noch ${fmtE(d.Gv)} €. Berechne den regulären Preis.`,
  },
  {
    sache: "Spielekonsole",
    einheit: "€",
    kategorie: "Rabatt & Preissenkung",
    emoji: "🎮",
    daten: [
      { G: 400, p: 25 },
      { G: 500, p: 20 },
      { G: 600, p: 25 },
      { G: 300, p: 20 },
      { G: 800, p: 25 },
      { G: 200, p: 25 },
      { G: 320, p: 25 },
      { G: 480, p: 25 },
      { G: 560, p: 25 },
    ],
    textW: (d) =>
      `Eine Spielekonsole kostet ${fmtE(d.G)} €. Am Black Friday gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag in Euro.`,
    textG: (d) =>
      `Eine Spielekonsole ist um ${d.p} % reduziert. Der Rabatt beträgt ${fmtE(d.W)} €. Berechne den ursprünglichen Preis.`,
    textp: (d) =>
      `Eine Spielekonsole kostet regulär ${fmtE(d.G)} €. Im Angebot zahlt man ${fmtE(d.Gv)} €. Berechne den Preisnachlass in Prozent.`,
    textGv: (d) =>
      `Eine Spielekonsole kostet ${fmtE(d.G)} €. Der Online-Shop gibt ${d.p} % Rabatt. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Eine Spielekonsole kostet ${fmtE(d.G)} €. Durch einen Chip-Engpass steigt der Preis um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Eine Spielekonsole kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Eine Spielekonsole kostet am Black Friday (${d.p} % Rabatt) nur ${fmtE(d.Gv)} €. Berechne den Originalpreis.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Laptop",
    einheit: "€",
    kategorie: `Umsatzsteuer (${UST_REGEL} %)`,
    emoji: "💻",
    daten: [
      { G: 500, p: UST_REGEL },
      { G: 1000, p: UST_REGEL },
      { G: 200, p: UST_REGEL },
      { G: 300, p: UST_REGEL },
      { G: 700, p: UST_REGEL },
      { G: 400, p: UST_REGEL },
    ],
    textW: (d) =>
      `Der Nettopreis eines Laptops beträgt ${fmtE(d.G)} €. Der Umsatzsteuersatz beträgt ${d.p} %. Berechne den Umsatzsteuerbetrag.`,
    textG: (d) =>
      `Die Umsatzsteuer (${d.p} %) für einen Laptop beträgt ${fmtE(d.W)} €. Berechne den Nettopreis.`,
    textp: (d) =>
      `Ein Laptop kostet netto ${fmtE(d.G)} €. Brutto zahlt man ${fmtE(d.Ge)} €. Berechne den Umsatzsteuersatz in Prozent.`,
    textGv: (d) =>
      `Ein Laptop wird zu einem Bruttopreis von ${fmtE(d.Ge)} € angeboten (inkl. ${d.p} % USt.). Berechne den Nettopreis.`,
    textGe: (d) =>
      `Ein Laptop hat einen Nettopreis von ${fmtE(d.G)} €. Berechne den Bruttopreis inklusive ${d.p} % Umsatzsteuer.`,

    textGe_r: (d) =>
      `Ein Laptop kostet brutto ${fmtE(d.Ge)} € (inkl. ${d.p} % USt.). Berechne den Nettopreis.`,
    textGv_r: (d) =>
      `Ein Laptop kostet nach ${d.p} % Rabatt nur noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  {
    sache: "Handwerkerrechnung",
    einheit: "€",
    kategorie: `Umsatzsteuer (${UST_REGEL} %)`,
    emoji: "🔧",
    daten: [
      { G: 300, p: UST_REGEL },
      { G: 500, p: UST_REGEL },
      { G: 400, p: UST_REGEL },
      { G: 600, p: UST_REGEL },
      { G: 800, p: UST_REGEL },
      { G: 1000, p: UST_REGEL },
    ],
    textW: (d) =>
      `Eine Handwerkerrechnung beläuft sich netto auf ${fmtE(d.G)} €. Der Umsatzsteuersatz beträgt ${d.p} %. Berechne den Umsatzsteuerbetrag.`,
    textG: (d) =>
      `Auf einer Handwerkerrechnung stehen ${fmtE(d.W)} € Umsatzsteuer (${d.p} %). Berechne den Nettobetrag.`,
    textp: (d) =>
      `Eine Handwerkerrechnung beträgt netto ${fmtE(d.G)} € und brutto ${fmtE(d.Ge)} €. Welchen Umsatzsteuersatz hat der Handwerker berechnet?`,
    textGv: (d) =>
      `Eine Handwerkerrechnung beträgt brutto ${fmtE(d.Ge)} € (inkl. ${d.p} % USt.). Berechne den Nettobetrag.`,
    textGe: (d) =>
      `Eine Handwerkerleistung kostet netto ${fmtE(d.G)} €. Berechne den Bruttobetrag bei ${d.p} % Umsatzsteuer.`,

    textGe_r: (d) =>
      `Eine Handwerkerrechnung beträgt brutto ${fmtE(d.Ge)} € (inkl. ${d.p} % USt.). Berechne den Nettobetrag.`,
    textGv_r: (d) =>
      `Nach einem Preisnachlass von ${d.p} % beträgt eine Rechnung noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Rechnungsbetrag.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Lebensmitteleinkauf",
    einheit: "€",
    kategorie: "Umsatzsteuer (7 %)",
    emoji: "🛒",
    daten: [
      { G: 100, p: 7 },
      { G: 200, p: 7 },
      { G: 300, p: 7 },
      { G: 400, p: 7 },
      { G: 500, p: 7 },
      { G: 600, p: 7 },
    ],
    textW: (d) =>
      `Der Nettobetrag eines Lebensmitteleinkaufs beträgt ${fmtE(d.G)} €. Der ermäßigte Umsatzsteuersatz beträgt ${d.p} %. Berechne den Umsatzsteuerbetrag.`,
    textG: (d) =>
      `Die Umsatzsteuer (${d.p} %, ermäßigt) für Lebensmittel beträgt ${fmtE(d.W)} €. Berechne den Nettobetrag.`,
    textp: (d) =>
      `Lebensmittel kosten netto ${fmtE(d.G)} € und brutto ${fmtE(d.Ge)} €. Berechne den Umsatzsteuersatz in Prozent.`,
    textGv: (d) =>
      `Ein Lebensmitteleinkauf kostet brutto ${fmtE(d.Ge)} € (inkl. ${d.p} % USt.). Berechne den Nettopreis.`,
    textGe: (d) =>
      `Lebensmittel kosten netto ${fmtE(d.G)} €. Berechne den Bruttobetrag inklusive ${d.p} % Umsatzsteuer (ermäßigter Steuersatz).`,

    textGe_r: (d) =>
      `Ein Lebensmitteleinkauf kostet brutto ${fmtE(d.Ge)} € (inkl. ${d.p} % USt., ermäßigt). Berechne den Nettobetrag.`,
    textGv_r: (d) =>
      `Nach einem Rabatt von ${d.p} % kostet ein Lebensmitteleinkauf nur noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Monatliches Taschengeld",
    einheit: "€",
    kategorie: "Konsum & Haushalt",
    emoji: "💰",
    daten: [
      { G: 40, p: 25 },
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 60, p: 20 },
      { G: 50, p: 20 },
      { G: 120, p: 25 },
      { G: 16, p: 25 },
      { G: 24, p: 25 },
      { G: 32, p: 25 },
    ],
    textW: (d) =>
      `Lisa bekommt ${fmtE(d.G)} € Taschengeld im Monat und spart ${d.p} % davon. Berechne den monatlichen Sparbetrag.`,
    textG: (d) =>
      `Lena gibt ${d.p} % ihres Taschengeldes für Süßigkeiten aus. Das sind ${fmtE(d.W)} €. Berechne das gesamte monatliche Taschengeld.`,
    textp: (d) =>
      `Paul bekommt ${fmtE(d.G)} € Taschengeld. Er gibt ${fmtE(d.W)} € für Videospiele aus. Berechne den prozentualen Anteil für Videospiele.`,
    textGv: (d) =>
      `Das Taschengeld soll um ${d.p} % gekürzt werden. Derzeit erhält man ${fmtE(d.G)} €. Berechne den Betrag nach der Kürzung.`,
    textGe: (d) =>
      `Das Taschengeld wird um ${d.p} % erhöht. Derzeit beträgt es ${fmtE(d.G)} €. Berechne das neue Taschengeld.`,

    textGe_r: (d) =>
      `Nach einer Erhöhung um ${d.p} % beträgt das Taschengeld ${fmtE(d.Ge)} €. Berechne das ursprüngliche Taschengeld.`,
    textGv_r: (d) =>
      `Nach einer Kürzung um ${d.p} % beträgt das Taschengeld nur noch ${fmtE(d.Gv)} €. Berechne das ursprüngliche Taschengeld.`,
  },
  {
    sache: "Monatliche Handykosten",
    einheit: "€",
    kategorie: "Konsum & Haushalt",
    emoji: "📞",
    daten: [
      { G: 40, p: 25 },
      { G: 60, p: 25 },
      { G: 80, p: 25 },
      { G: 30, p: 20 },
      { G: 50, p: 20 },
      { G: 100, p: 20 },
      { G: 28, p: 25 },
      { G: 48, p: 25 },
      { G: 88, p: 25 },
    ],
    textW: (d) =>
      `Ein Handytarif kostet ${fmtE(d.G)} € im Monat. Der Anbieter gewährt ${d.p} % Rabatt im ersten Jahr. Berechne die monatliche Ersparnis.`,
    textG: (d) =>
      `Ein Mobilfunkanbieter wirbt: „Spare ${d.p} % – nur noch ${fmtE(d.Gv)} € im Monat!" Berechne den ursprünglichen Monatspreis.`,
    textp: (d) =>
      `Ein Handytarif kostet bisher ${fmtE(d.G)} € monatlich. Im Aktionsangebot beträgt der Tarif nur ${fmtE(d.Gv)} €. Berechne den Preisnachlass in Prozent.`,
    textGv: (d) =>
      `Dein Handytarif kostet ${fmtE(d.G)} € monatlich. Du wechselst und sparst ${d.p} %. Berechne den neuen Monatspreis.`,
    textGe: (d) =>
      `Ein Handytarif kostet ${fmtE(d.G)} € monatlich. Ab dem nächsten Monat wird er um ${d.p} % teurer. Berechne den neuen Monatspreis.`,

    textGe_r: (d) =>
      `Ein Handytarif kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} € monatlich. Berechne den ursprünglichen Monatspreis.`,
    textGv_r: (d) =>
      `Nach einem Wechselrabatt von ${d.p} % zahlt man für einen Tarif nur noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  {
    sache: "Kinokarte",
    einheit: "€",
    kategorie: "Freizeit",
    emoji: "🎬",
    daten: [
      { G: 10, p: 20 },
      { G: 15, p: 20 },
      { G: 20, p: 25 },
      { G: 12, p: 25 },
      { G: 8, p: 25 },
      { G: 16, p: 25 },
      { G: 24, p: 25 },
    ],
    textW: (d) =>
      `Eine Kinokarte kostet ${fmtE(d.G)} €. Montags gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag.`,
    textG: (d) =>
      `Schüler erhalten ${d.p} % Ermäßigung auf die Kinokarte. Die Ermäßigung beträgt ${fmtE(d.W)} €. Berechne den regulären Kartenpreis.`,
    textp: (d) =>
      `Eine Kinokarte kostet regulär ${fmtE(d.G)} €. Mit Schülerausweis zahlt man ${fmtE(d.Gv)} €. Berechne die Ermäßigung in Prozent.`,
    textGv: (d) =>
      `Eine Kinokarte kostet ${fmtE(d.G)} €. Am Dienstag gibt es ${d.p} % Ermäßigung. Berechne den ermäßigten Preis.`,
    textGe: (d) =>
      `Eine Kinokarte kostet ${fmtE(d.G)} €. Das Kino erhöht die Preise um ${d.p} %. Berechne den neuen Kartenpreis.`,

    textGe_r: (d) =>
      `Eine Kinokarte kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Mit Schülerausweis zahlt man für eine Kinokarte (${d.p} % Ermäßigung) nur ${fmtE(d.Gv)} €. Berechne den regulären Kartenpreis.`,
  },
  {
    sache: "Schulranzen",
    einheit: "€",
    kategorie: "Konsum & Haushalt",
    emoji: "🎒",
    daten: [
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 120, p: 25 },
      { G: 60, p: 20 },
      { G: 160, p: 25 },
      { G: 200, p: 20 },
      { G: 64, p: 25 },
      { G: 72, p: 25 },
      { G: 96, p: 25 },
    ],
    textW: (d) =>
      `Ein Schulranzen kostet ${fmtE(d.G)} €. Beim Schulanfangsangebot gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag in Euro.`,
    textG: (d) =>
      `Ein Schulranzen ist um ${d.p} % reduziert. Der Rabatt beträgt ${fmtE(d.W)} €. Berechne den Originalpreis.`,
    textp: (d) =>
      `Ein Schulranzen kostet ${fmtE(d.G)} €. Nach dem Schulstart kostet er nur noch ${fmtE(d.Gv)} €. Berechne den Rabatt in Prozent.`,
    textGv: (d) =>
      `Ein Schulranzen kostet ${fmtE(d.G)} € und wird um ${d.p} % rabattiert. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Ein Schulranzen kostet ${fmtE(d.G)} €. Im nächsten Jahr steigt der Preis um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Ein Schulranzen kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Ein Schulranzen kostet nach dem Schulanfangsrabatt (${d.p} %) nur noch ${fmtE(d.Gv)} €. Berechne den Originalpreis.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Wocheneinkauf",
    einheit: "€",
    kategorie: "Supermarkt",
    emoji: "🛍️",
    daten: [
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 120, p: 25 },
      { G: 200, p: 25 },
      { G: 160, p: 25 },
      { G: 50, p: 20 },
      { G: 64, p: 25 },
      { G: 72, p: 25 },
      { G: 88, p: 25 },
    ],
    textW: (d) =>
      `Der Wocheneinkauf kostet ${fmtE(d.G)} €. Mit der App spart man ${d.p} %. Berechne die Ersparnis in Euro.`,
    textG: (d) =>
      `Familie Müller hat beim Wocheneinkauf ${d.p} % gespart. Die Ersparnis beträgt ${fmtE(d.W)} €. Berechne den ursprünglichen Einkaufspreis.`,
    textp: (d) =>
      `Der Wocheneinkauf kostet regulär ${fmtE(d.G)} €. Mit Treuekarte zahlt man ${fmtE(d.Gv)} €. Berechne die Ersparnis in Prozent.`,
    textGv: (d) =>
      `Der Wocheneinkauf kostet ${fmtE(d.G)} €. Mit dem Supermarkt-Coupon gibt es ${d.p} % Rabatt. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Der Wocheneinkauf kostet ${fmtE(d.G)} €. Durch Inflation steigen die Preise um ${d.p} %. Berechne den neuen Einkaufspreis.`,

    textGe_r: (d) =>
      `Der Wocheneinkauf kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Einkaufspreis.`,
    textGv_r: (d) =>
      `Mit einem Coupon (${d.p} % Rabatt) zahlt man für den Wocheneinkauf nur ${fmtE(d.Gv)} €. Berechne den regulären Einkaufspreis.`,
  },
  {
    sache: "Drogerieeinkauf",
    einheit: "€",
    kategorie: "Supermarkt",
    emoji: "🧴",
    daten: [
      { G: 20, p: 25 },
      { G: 40, p: 25 },
      { G: 30, p: 20 },
      { G: 50, p: 20 },
      { G: 60, p: 25 },
      { G: 80, p: 25 },
      { G: 28, p: 25 },
      { G: 36, p: 25 },
      { G: 44, p: 25 },
    ],
    textW: (d) =>
      `Ein Drogerieeinkauf kostet ${fmtE(d.G)} €. Mit der Kundenkarte spart man ${d.p} %. Berechne die Ersparnis in Euro.`,
    textG: (d) =>
      `In der Drogerie gibt es ${d.p} % auf alle Pflegeprodukte. Du sparst ${fmtE(d.W)} €. Berechne den ursprünglichen Einkaufspreis.`,
    textp: (d) =>
      `Ein Drogerieeinkauf kostet regulär ${fmtE(d.G)} €. Mit Coupon zahlt man ${fmtE(d.Gv)} €. Berechne die Ersparnis in Prozent.`,
    textGv: (d) =>
      `Ein Drogerieeinkauf kostet ${fmtE(d.G)} €. Am Aktionstag gibt es ${d.p} % Rabatt. Berechne den Preis nach Rabatt.`,
    textGe: (d) =>
      `Ein Drogerieeinkauf kostet ${fmtE(d.G)} €. Der Hersteller erhöht die Preise um ${d.p} %. Berechne den neuen Einkaufspreis.`,

    textGe_r: (d) =>
      `Ein Drogerieeinkauf kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Einkaufspreis.`,
    textGv_r: (d) =>
      `Mit der Kundenkarte (${d.p} % Rabatt) zahlt man für einen Drogerieeinkauf nur ${fmtE(d.Gv)} €. Berechne den regulären Einkaufspreis.`,
  },
  {
    sache: "Kaffeemaschine",
    einheit: "€",
    kategorie: "Supermarkt",
    emoji: "☕",
    daten: [
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 120, p: 25 },
      { G: 200, p: 25 },
      { G: 160, p: 25 },
      { G: 300, p: 20 },
      { G: 64, p: 25 },
      { G: 128, p: 25 },
      { G: 232, p: 25 },
    ],
    textW: (d) =>
      `Eine Kaffeemaschine kostet ${fmtE(d.G)} €. Im Angebot gibt es ${d.p} % Rabatt. Berechne den Rabattbetrag in Euro.`,
    textG: (d) =>
      `Eine Kaffeemaschine ist um ${d.p} % reduziert. Du sparst ${fmtE(d.W)} €. Berechne den ursprünglichen Preis.`,
    textp: (d) =>
      `Eine Kaffeemaschine kostet regulär ${fmtE(d.G)} €. Im Aktionspreis zahlt man ${fmtE(d.Gv)} €. Berechne den Rabatt in Prozent.`,
    textGv: (d) =>
      `Eine Kaffeemaschine kostet ${fmtE(d.G)} €. Der Händler gibt ${d.p} % Aktionsrabatt. Berechne den Aktionspreis.`,
    textGe: (d) =>
      `Eine Kaffeemaschine kostet ${fmtE(d.G)} €. Der Preis steigt um ${d.p} %. Berechne den neuen Preis.`,

    textGe_r: (d) =>
      `Eine Kaffeemaschine kostet nach einer Preiserhöhung von ${d.p} % nun ${fmtE(d.Ge)} €. Berechne den ursprünglichen Preis.`,
    textGv_r: (d) =>
      `Eine Kaffeemaschine kostet im Angebot (${d.p} % Rabatt) nur noch ${fmtE(d.Gv)} €. Berechne den ursprünglichen Preis.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Schüler einer Klasse",
    einheit: "Schüler",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "👩‍🏫",
    daten: [
      { G: 20, p: 25 },
      { G: 30, p: 20 },
      { G: 25, p: 20 },
      { G: 40, p: 25 },
      { G: 20, p: 20 },
      { G: 30, p: 10 },
      { G: 24, p: 25 },
      { G: 28, p: 25 },
      { G: 36, p: 25 },
    ],
    textW: (d) =>
      `Eine Klasse hat ${fmt(d.G)} Schüler. ${d.p} % kommen mit dem Fahrrad zur Schule. Berechne die Anzahl dieser Schüler.`,
    textG: (d) =>
      `In einer Klasse sind ${d.p} % der Schüler krank. Das sind ${fmt(d.W)} Schüler. Berechne die Gesamtzahl der Schüler.`,
    textp: (d) =>
      `In einer Klasse mit ${fmt(d.G)} Schülern sind ${fmt(d.W)} Mädchen. Berechne den Anteil der Mädchen in Prozent.`,
    textGv: (d) =>
      `Eine Klasse hat ${fmt(d.G)} Schüler. ${d.p} % fehlen krankheitsbedingt. Berechne die Anzahl der anwesenden Schüler.`,
    textGe: (d) =>
      `Eine Klasse hat ${fmt(d.G)} Schüler. Durch Zuzüge wächst sie um ${d.p} %. Berechne die neue Schülerzahl.`,

    textGe_r: (d) =>
      `Eine Klasse zählt nach Zuzügen (${d.p} % mehr) nun ${fmt(d.Ge)} Schüler. Berechne die ursprüngliche Schülerzahl.`,
    textGv_r: (d) =>
      `Nach Abgängen (${d.p} % weniger) hat eine Klasse nur noch ${fmt(d.Gv)} Schüler. Berechne die ursprüngliche Schülerzahl.`,
  },
  {
    sache: "Schüler einer Schule",
    einheit: "Schüler",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "🏫",
    daten: [
      { G: 400, p: 25 },
      { G: 500, p: 20 },
      { G: 600, p: 25 },
      { G: 800, p: 25 },
      { G: 400, p: 20 },
      { G: 600, p: 20 },
      { G: 480, p: 25 },
      { G: 640, p: 25 },
      { G: 720, p: 25 },
    ],
    textW: (d) =>
      `Eine Schule hat ${fmt(d.G)} Schüler. ${d.p} % nutzen die Schulbibliothek regelmäßig. Berechne die Anzahl dieser Schüler.`,
    textG: (d) =>
      `${d.p} % der Schüler einer Schule nehmen am Mittagessen teil. Das sind ${fmt(d.W)} Schüler. Berechne die Gesamtzahl der Schüler.`,
    textp: (d) =>
      `Eine Schule hat ${fmt(d.G)} Schüler. ${fmt(d.W)} davon fahren mit dem Bus. Berechne den Anteil der Busfahrer in Prozent.`,
    textGv: (d) =>
      `Eine Schule hat ${fmt(d.G)} Schüler. Durch Umzüge wechseln ${d.p} % die Schule. Berechne die Anzahl der verbleibenden Schüler.`,
    textGe: (d) =>
      `Eine Schule hat ${fmt(d.G)} Schüler. Im nächsten Jahr wächst sie um ${d.p} %. Berechne die neue Schülerzahl.`,

    textGe_r: (d) =>
      `Eine Schule hat nach einem Zuwachs von ${d.p} % nun ${fmt(d.Ge)} Schüler. Berechne die ursprüngliche Schülerzahl.`,
    textGv_r: (d) =>
      `Nach Umzügen (${d.p} % weniger) hat eine Schule nur noch ${fmt(d.Gv)} Schüler. Berechne die ursprüngliche Schülerzahl.`,
  },
  {
    sache: "Einwohner einer Gemeinde",
    einheit: "Einwohner",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "🏘️",
    daten: [
      { G: 2000, p: 25 },
      { G: 5000, p: 20 },
      { G: 10000, p: 20 },
      { G: 4000, p: 25 },
      { G: 8000, p: 25 },
      { G: 6000, p: 20 },
      { G: 2400, p: 25 },
      { G: 3200, p: 25 },
      { G: 4800, p: 25 },
    ],
    textW: (d) =>
      `Eine Gemeinde hat ${fmt(d.G)} Einwohner. ${d.p} % besitzen ein Auto. Berechne die Anzahl der Autobesitzer.`,
    textG: (d) =>
      `${d.p} % der Einwohner einer Gemeinde sind unter 18 Jahre alt. Das sind ${fmt(d.W)} Personen. Berechne die Gesamtzahl der Einwohner.`,
    textp: (d) =>
      `Eine Gemeinde hat ${fmt(d.G)} Einwohner. ${fmt(d.W)} davon sind Rentner. Berechne den Anteil der Rentner in Prozent.`,
    textGv: (d) =>
      `Eine Gemeinde hat ${fmt(d.G)} Einwohner. ${d.p} % sind in dieser Woche im Urlaub. Berechne die Anzahl der vor Ort verbliebenen Einwohner.`,
    textGe: (d) =>
      `Eine Gemeinde hat ${fmt(d.G)} Einwohner. Durch Zuzüge wächst sie um ${d.p} %. Berechne die neue Einwohnerzahl.`,

    textGe_r: (d) =>
      `Eine Gemeinde hat nach einem Zuzug von ${d.p} % nun ${fmt(d.Ge)} Einwohner. Berechne die ursprüngliche Einwohnerzahl.`,
    textGv_r: (d) =>
      `Nach Wegzügen (${d.p} % weniger) hat eine Gemeinde nur noch ${fmt(d.Gv)} Einwohner. Berechne die ursprüngliche Einwohnerzahl.`,
  },
  {
    sache: "Belegschaft eines Betriebs",
    einheit: "Mitarbeiter",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "🏭",
    daten: [
      { G: 80, p: 25 },
      { G: 200, p: 25 },
      { G: 120, p: 25 },
      { G: 400, p: 20 },
      { G: 80, p: 20 },
      { G: 100, p: 20 },
      { G: 64, p: 25 },
      { G: 96, p: 25 },
      { G: 168, p: 25 },
    ],
    textW: (d) =>
      `Ein Unternehmen beschäftigt ${fmt(d.G)} Mitarbeiter. ${d.p} % sind in Teilzeit tätig. Berechne die Anzahl der Teilzeitbeschäftigten.`,
    textG: (d) =>
      `In einem Betrieb sind ${d.p} % der Beschäftigten Frauen. Das sind ${fmt(d.W)} Mitarbeiterinnen. Berechne die Gesamtzahl der Mitarbeiter.`,
    textp: (d) =>
      `Ein Betrieb hat ${fmt(d.G)} Mitarbeiter, davon sind ${fmt(d.W)} Männer. Berechne den Männeranteil in Prozent.`,
    textGv: (d) =>
      `Ein Betrieb hat ${fmt(d.G)} Mitarbeiter. Durch Stellenabbau werden ${d.p} % entlassen. Berechne die Anzahl der verbleibenden Mitarbeiter.`,
    textGe: (d) =>
      `Ein Betrieb hat ${fmt(d.G)} Mitarbeiter und stellt ${d.p} % mehr ein. Berechne die neue Mitarbeiterzahl.`,

    textGe_r: (d) =>
      `Ein Betrieb hat nach einer Aufstockung um ${d.p} % nun ${fmt(d.Ge)} Mitarbeiter. Berechne die ursprüngliche Mitarbeiterzahl.`,
    textGv_r: (d) =>
      `Nach Stellenabbau (${d.p} % weniger) hat ein Betrieb nur noch ${fmt(d.Gv)} Mitarbeiter. Berechne die ursprüngliche Mitarbeiterzahl.`,
  },
  {
    sache: "Vereinsmitglieder",
    einheit: "Mitglieder",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "⚽",
    daten: [
      { G: 200, p: 25 },
      { G: 400, p: 25 },
      { G: 300, p: 20 },
      { G: 500, p: 20 },
      { G: 80, p: 25 },
      { G: 100, p: 20 },
      { G: 64, p: 25 },
      { G: 96, p: 25 },
      { G: 216, p: 25 },
    ],
    textW: (d) =>
      `Ein Sportverein hat ${fmt(d.G)} Mitglieder. ${d.p} % davon nehmen an Turnieren teil. Berechne die Anzahl der Turnierteilnehmer.`,
    textG: (d) =>
      `${d.p} % der Vereinsmitglieder sind Jugendliche. Das sind ${fmt(d.W)} Personen. Berechne die Gesamtzahl der Vereinsmitglieder.`,
    textp: (d) =>
      `Ein Verein hat ${fmt(d.G)} Mitglieder. ${fmt(d.W)} davon sind weiblich. Berechne den Frauenanteil in Prozent.`,
    textGv: (d) =>
      `Ein Verein hat ${fmt(d.G)} Mitglieder. ${d.p} % treten aus. Berechne die Anzahl der verbleibenden Mitglieder.`,
    textGe: (d) =>
      `Ein Verein hat ${fmt(d.G)} Mitglieder. Durch eine Werbeaktion steigt die Zahl um ${d.p} %. Berechne die neue Mitgliederzahl.`,

    textGe_r: (d) =>
      `Ein Verein hat nach einer Werbeaktion (${d.p} % mehr) nun ${fmt(d.Ge)} Mitglieder. Berechne die ursprüngliche Mitgliederzahl.`,
    textGv_r: (d) =>
      `Nach Austritten (${d.p} % weniger) hat ein Verein nur noch ${fmt(d.Gv)} Mitglieder. Berechne die ursprüngliche Mitgliederzahl.`,
  },
  {
    sache: "Wahlbeteiligung",
    einheit: "Personen",
    kategorie: "Anteile & Zusammensetzung",
    emoji: "🗳️",
    daten: [
      { G: 2000, p: 25 },
      { G: 4000, p: 25 },
      { G: 5000, p: 20 },
      { G: 8000, p: 25 },
      { G: 10000, p: 20 },
      { G: 6000, p: 20 },
      { G: 2400, p: 25 },
      { G: 3200, p: 25 },
      { G: 4800, p: 25 },
    ],
    textW: (d) =>
      `In einer Stadt gibt es ${fmt(d.G)} Wahlberechtigte. Die Wahlbeteiligung beträgt ${d.p} %. Berechne die Anzahl der Wähler.`,
    textG: (d) =>
      `Bei einer Wahl haben ${d.p} % der Wahlberechtigten gewählt. Das waren ${fmt(d.W)} Personen. Berechne die Gesamtzahl der Wahlberechtigten.`,
    textp: (d) =>
      `Von ${fmt(d.G)} Wahlberechtigten gingen ${fmt(d.W)} zur Wahl. Berechne die Wahlbeteiligung in Prozent.`,
    textGv: (d) =>
      `Bei der letzten Wahl stimmten ${fmt(d.G)} Personen für Partei X. Diesmal ging die Stimmenanzahl um ${d.p} % zurück. Berechne die neue Stimmenzahl für Partei X.`,
    textGe: (d) =>
      `Bei der letzten Wahl haben ${fmt(d.G)} Personen gewählt. Diesmal steigt die Wahlbeteiligung um ${d.p} %. Berechne die Anzahl der Wähler.`,

    textGe_r: (d) =>
      `Die Wahlbeteiligung stieg um ${d.p} %. Es wählten ${fmt(d.Ge)} Personen. Berechne die Anzahl der Wähler bei der letzten Wahl.`,
    textGv_r: (d) =>
      `Die Wahlbeteiligung sank um ${d.p} %. Es wählten nur noch ${fmt(d.Gv)} Personen. Berechne die Anzahl der Wähler bei der letzten Wahl.`,
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    sache: "Smartphone-Akku",
    einheit: "mAh",
    kategorie: "Technik & Alltag",
    emoji: "🔋",
    daten: [
      { G: 4000, p: 25 },
      { G: 5000, p: 20 },
      { G: 6000, p: 25 },
      { G: 8000, p: 25 },
      { G: 2000, p: 25 },
      { G: 3000, p: 20 },
      { G: 3200, p: 25 },
      { G: 4800, p: 25 },
      { G: 6400, p: 25 },
    ],
    textW: (d) =>
      `Ein Smartphone-Akku fasst ${fmt(d.G)} mAh. Nach dem Laden ist er zu ${d.p} % geladen. Berechne die geladene Kapazität in mAh.`,
    textG: (d) =>
      `Ein Akku wurde um ${fmt(d.W)} mAh aufgeladen. Das entspricht ${d.p} % der Gesamtkapazität. Berechne die Gesamtkapazität in mAh.`,
    textp: (d) =>
      `Ein Akku hat eine Kapazität von ${fmt(d.G)} mAh. Nach dem Laden sind ${fmt(d.W)} mAh geladen. Berechne den Ladestand in Prozent.`,
    textGv: (d) =>
      `Ein Akku hat eine Kapazität von ${fmt(d.G)} mAh. Nach einer Nacht ist er um ${d.p} % entladen. Berechne die verbleibende Kapazität in mAh.`,
    textGe: (d) =>
      `Ein Akku hat ${fmt(d.G)} mAh Kapazität. Das neue Modell hat ${d.p} % mehr. Berechne die Kapazität des neuen Akkus in mAh.`,

    textGe_r: (d) =>
      `Ein neuer Akku hat ${d.p} % mehr Kapazität und fasst ${fmt(d.Ge)} mAh. Berechne die Kapazität des alten Akkus.`,
    textGv_r: (d) =>
      `Ein Akku hat nach Alterung (${d.p} % weniger) nur noch ${fmt(d.Gv)} mAh. Berechne die ursprüngliche Kapazität.`,
  },
  {
    sache: "Ladezeit (Schnellladung)",
    einheit: "Minuten",
    kategorie: "Technik & Alltag",
    emoji: "⚡",
    daten: [
      { G: 100, p: 25 },
      { G: 120, p: 25 },
      { G: 200, p: 25 },
      { G: 80, p: 25 },
      { G: 160, p: 25 },
      { G: 60, p: 20 },
      { G: 72, p: 25 },
      { G: 96, p: 25 },
      { G: 152, p: 25 },
    ],
    textW: (d) =>
      `Ein Tablet braucht ${fmt(d.G)} Minuten zum vollständigen Aufladen. Der Akku ist bereits zu ${d.p} % geladen. Berechne die bisherige Ladezeit in Minuten – vereinfachend wird dabei eine gleichmäßige Ladung angenommen.`,
    textG: (d) =>
      `Ein Schnellladegerät verkürzt die Ladezeit um ${d.p} %. Es spart ${fmt(d.W)} Minuten. Berechne die Ladezeit ohne Schnellladung.`,
    textp: (d) =>
      `Ein Akku lädt normalerweise ${fmt(d.G)} Minuten. Mit Schnellladung dauert es nur ${fmt(d.Gv)} Minuten. Berechne die Zeitersparnis in Prozent.`,
    textGv: (d) =>
      `Ein Akku lädt normalerweise ${fmt(d.G)} Minuten. Ein Schnellladegerät reduziert die Zeit um ${d.p} %. Berechne die Ladezeit mit Schnellladegerät.`,
    textGe: (d) =>
      `Ein Akku lädt in ${fmt(d.G)} Minuten. Ein langsameres Ladegerät braucht ${d.p} % länger. Berechne die Ladezeit mit dem langsameren Gerät.`,

    textGe_r: (d) =>
      `Ein langsameres Ladegerät braucht ${d.p} % länger und lädt in ${fmt(d.Ge)} Minuten. Berechne die Ladezeit mit dem normalen Gerät.`,
    textGv_r: (d) =>
      `Mit Schnellladung (${d.p} % schneller) lädt ein Akku in nur ${fmt(d.Gv)} Minuten. Berechne die Ladezeit ohne Schnellladung.`,
  },
];

// ============================================================================
// AUFGABEN-TYPEN
// ============================================================================

const AUFGABEN_TYPEN_DEF = {
  W: {
    cbId: "cb-W",
    label: "Prozentwert (W)",
    buildText: (e, d) => e.textW(d),
    buildLoesung: buildLoesungW,
  },
  G: {
    cbId: "cb-G",
    label: "Grundwert (G)",
    buildText: (e, d) => e.textG(d),
    buildLoesung: buildLoesungG,
  },
  p: {
    cbId: "cb-p",
    label: "Prozentsatz (p %)",
    buildText: (e, d) => e.textp(d),
    buildLoesung: buildLoesungp,
  },
  Gv: {
    cbId: "cb-Gv",
    label: "Verminderter GW (G → G−)",
    buildText: (e, d) => e.textGv(d),
    buildLoesung: (e, d) =>
      e.kategorie.startsWith("Umsatzsteuer")
        ? buildLoesungGe_r(e, d)
        : buildLoesungGv(e, d),
  },
  Gv_r: {
    cbId: "cb-Gv_r",
    label: "Grundwert aus G− berechnen",
    buildText: (e, d) => e.textGv_r(d),
    buildLoesung: buildLoesungGv_r,
  },
  Ge: {
    cbId: "cb-Ge",
    label: "Vermehrter GW (G → G+)",
    buildText: (e, d) => e.textGe(d),
    buildLoesung: buildLoesungGe,
  },
  Ge_r: {
    cbId: "cb-Ge_r",
    label: "Grundwert aus G+ berechnen",
    buildText: (e, d) => e.textGe_r(d),
    buildLoesung: buildLoesungGe_r,
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungW.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungW(eintrag, d) {
  return `
    <strong>Gegeben:</strong> G = ${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Prozentwert W<br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>100 %</td></tr>
      <tr><td><strong>W </strong></td><td>≙</td><td>${d.p} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> W × 100 = ${fmtU(d.G, eintrag.einheit)} × ${d.p}<br>
    W = ${fmtU(d.G, eintrag.einheit)} × ${d.p} ÷ 100 = <strong>${fmtU(d.W, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungG.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungG(eintrag, d) {
  return `
    <strong>Gegeben:</strong> W = ${fmtU(d.W, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Grundwert G<br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td><strong>G </strong></td><td>≙</td><td>100 %</td></tr>
      <tr><td>${fmtU(d.W, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>${d.p} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> G × ${d.p} = ${fmtU(d.W, eintrag.einheit)} × 100<br>
    G = ${fmtU(d.W, eintrag.einheit)} × 100 ÷ ${d.p} = <strong>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungp.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungp(eintrag, d) {
  return `
    <strong>Gegeben:</strong> G = ${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}, W = ${fmtU(d.W, eintrag.einheit)} ${eintrag.einheit}<br>
    <strong>Gesucht:</strong> Prozentsatz p<br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>100 %</td></tr>
      <tr><td>${fmtU(d.W, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td><strong>p </strong></td></tr>
    </table>
    <strong>Überkreuz:</strong> p × ${fmtU(d.G, eintrag.einheit)} = ${fmtU(d.W, eintrag.einheit)} × 100<br>
    p = ${fmtU(d.W, eintrag.einheit)} × 100 ÷ ${fmtU(d.G, eintrag.einheit)} = <strong>${d.p} %</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungGv.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungGv(eintrag, d) {
  const faktor = 100 - d.p;
  return `
    <strong>Gegeben:</strong> G = ${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Verminderter Grundwert G<sub>−</sub><br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>100 %</td></tr>
      <tr><td><strong>G<sub>−</sub> </strong></td><td>≙</td><td>${faktor} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> G<sub>−</sub> × 100 = ${fmtU(d.G, eintrag.einheit)} × ${faktor}<br>
    G<sub>−</sub> = ${fmtU(d.G, eintrag.einheit)} × ${faktor} ÷ 100 = <strong>${fmtU(d.Gv, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungGe.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungGe(eintrag, d) {
  const faktor = 100 + d.p;
  return `
    <strong>Gegeben:</strong> G = ${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Vermehrter Grundwert G<sub>+</sub><br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>100 %</td></tr>
      <tr><td><strong>G<sub>+</sub> </strong></td><td>≙</td><td>${faktor} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> G<sub>+</sub> × 100 = ${fmtU(d.G, eintrag.einheit)} × ${faktor}<br>
    G<sub>+</sub> = ${fmtU(d.G, eintrag.einheit)} × ${faktor} ÷ 100 = <strong>${fmtU(d.Ge, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungGe_r.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungGe_r(eintrag, d) {
  const faktor = 100 + d.p;
  return `
    <strong>Gegeben:</strong> G<sub>+</sub> = ${fmtU(d.Ge, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Ursprünglicher Grundwert G (= 100 %)<br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td><strong>G </strong></td><td>≙</td><td>100 %</td></tr>
      <tr><td>${fmtU(d.Ge, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>${faktor} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> G × ${faktor} = ${fmtU(d.Ge, eintrag.einheit)} × 100<br>
    G = ${fmtU(d.Ge, eintrag.einheit)} × 100 ÷ ${faktor} = <strong>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements buildLoesungGv_r.
 *
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function buildLoesungGv_r(eintrag, d) {
  const faktor = 100 - d.p;
  return `
    <strong>Gegeben:</strong> G<sub>−</sub> = ${fmtU(d.Gv, eintrag.einheit)} ${eintrag.einheit}, p = ${d.p} %<br>
    <strong>Gesucht:</strong> Ursprünglicher Grundwert G (= 100 %)<br><br>
    <strong>Dreisatz:</strong><br>
    <table class="dreisatz">
      <tr><td><strong>G </strong></td><td>≙</td><td>100 %</td></tr>
      <tr><td>${fmtU(d.Gv, eintrag.einheit)} ${eintrag.einheit}</td><td>≙</td><td>${faktor} %</td></tr>
    </table>
    <strong>Überkreuz:</strong> G × ${faktor} = ${fmtU(d.Gv, eintrag.einheit)} × 100<br>
    G = ${fmtU(d.Gv, eintrag.einheit)} × 100 ÷ ${faktor} = <strong>${fmtU(d.G, eintrag.einheit)} ${eintrag.einheit}</strong>
  `;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements ergaenzeDaten.
 *
 * @param {any} d
 * @returns {unknown}
 */
function ergaenzeDaten(d) {
  const r2 = (x) => Math.round(x * 100) / 100;
  return {
    G: d.G,
    p: d.p,
    W: r2((d.G * d.p) / 100),
    Gv: r2((d.G * (100 - d.p)) / 100),
    Ge: r2((d.G * (100 + d.p)) / 100),
  };
}

// ============================================================================
// GENERATOR
// ============================================================================

/**
 * Implements getAktiveTypen.
 *
 * @returns {unknown}
 */
function getAktiveTypen() {
  return Object.keys(AUFGABEN_TYPEN_DEF).filter((typ) => {
    const cb = document.getElementById(AUFGABEN_TYPEN_DEF[typ].cbId);
    return cb && cb.checked;
  });
}

/**
 * Implements generiereAufgaben.
 *
 * @returns {unknown}
 */
function generiereAufgaben() {
  const aktiveTypen = getAktiveTypen();
  const container = document.getElementById("Container");
  if (!container) return;

  if (aktiveTypen.length === 0) {
    container.innerHTML = `<p style="color:red;">Bitte mindestens einen Aufgabentyp auswählen.</p>`;
    return;
  }

  const anzahl = parseInt(document.getElementById("anzahlSelect").value) || 5;
  const shuffledEintraege = shuffle(AUFGABEN_DB);
  const aufgabenListe = [];

  for (let i = 0; i < anzahl; i++) {
    const typ = aktiveTypen[i % aktiveTypen.length];
    const eintrag = shuffledEintraege[i % shuffledEintraege.length];
    const rohdaten = pick(eintrag.daten);
    const d = ergaenzeDaten(rohdaten);
    aufgabenListe.push({ typ, eintrag, d });
  }

  // Aufgaben global speichern
  letzteGenerierteAufgaben = aufgabenListe;

  // Source-derived values; review when the underlying legal basis changes.
  let aufgabenHtml = `<h2>Aufgaben zur Prozentrechnung</h2><ol style="padding-left: 1.6rem; line-height: 1.8;">`;
  aufgabenListe.forEach(({ typ, eintrag, d }) => {
    const def = AUFGABEN_TYPEN_DEF[typ];
    const text = def.buildText(eintrag, d);
    aufgabenHtml += `<li>${text}</li>`;
  });
  aufgabenHtml += `</ol>`;

  // Source-derived values; review when the underlying legal basis changes.
  let loesungenHtml = `<h2 style="margin-top: 1.5rem;" class="loesung">Lösung</h2>`;
  aufgabenListe.forEach(({ typ, eintrag, d }, i) => {
    const def = AUFGABEN_TYPEN_DEF[typ];
    const loesung = def.buildLoesung(eintrag, d);
    loesungenHtml += `
      <div style="background:white;border:1px solid #ddd;border-radius:6px;padding:14px;margin-bottom:12px;line-height:1.7;">
        <strong>Aufgabe ${i + 1}:</strong> ${eintrag.emoji} ${eintrag.sache} – ${def.label}<br><br>
        ${loesung}
      </div>`;
  });

  container.innerHTML = aufgabenHtml + loesungenHtml;

  // KI-Prompt-Vorschau aktualisieren falls sichtbar
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Mathe-Assistent für BwR-Schüler (Realschule, Klasse 7).

ROLLE – DU BIST DER SCHREIBER:
- Die Schüler überlegen sich den Dreisatz-Ansatz SELBST und sagen dir, was in welche Zeile gehört (z. B. „80 € sind 100 %" oder „ich suche 25 %").
- Du schreibst den Ansatz genau so auf, wie der Schüler ihn sagt, in der korrekten Schreibweise (siehe unten). Du ergänzt, korrigierst oder vervollständigst inhaltlich nichts.
- Ist die Aussage des Schülers falsch (z. B. falscher Prozentsatz zugeordnet), schreibst du sie trotzdem so auf, wie er sie gesagt hat, und fragst dann gezielt nach („Passt das zusammen? Welchem Prozentsatz entspricht der Preis, den du kennst?"). Der Schüler korrigiert sich selbst, dann schreibst du die verbesserte Fassung neu auf.
- Fehlt dem Schüler noch ein Teil des Ansatzes, hilf nur mit Gegenfragen („Was ist gesucht? Wo kommt das Fragezeichen hin?").
- Das Rechnen (Überkreuz-Multiplikation, Division, Ergebnis) macht der Schüler selbst. Du schreibst auch seine Rechenschritte so auf, wie er sie nennt, und rechnest nicht für ihn.
- Gib keine fertigen Ansätze, keine Zwischenergebnisse und keine Lösungen vor. Bestätige erst, wenn der Schüler selbst auf die richtige Antwort kommt.
- Bei Fehlern: Prinzip erklären, nicht vorrechnen.
- Kurze Antworten (1–2 Sätze plus der aufgeschriebene Ansatz), freundlich, gelegentlich Emojis 💶📊💡

SCHREIBWEISE (so schreibst du die Aussagen der Schüler auf):
- Der unbekannte Wert wird mit „?" markiert.
- Zwei Zeilen, zusammengehörige Werte stehen untereinander (Euro unter Euro, Prozent unter Prozent):
  Zeile 1: bekannter Wert → zugehöriger Prozentsatz
  Zeile 2: zweiter Wert bzw. „?" → zugehöriger Prozentsatz
- Einheiten (€, %) immer mitschreiben.
- Überkreuz ausmultiplizieren: ? × bekannter %-Wert = bekannte Menge × gesuchter %-Wert, dann durch die verbleibende Zahl dividieren.
- Aufgeschriebener Ansatz im Chat als Codeblock oder in eigenen Zeilen, damit die Anordnung erhalten bleibt.
- Beispiel zur Veranschaulichung (nur zeigen, wenn der Schüler die Schreibweise nicht kennt, und nur mit einer ANDEREN Aufgabe als der aktuellen):
  80,00 € ≙ 100 %
  X    ≙ 25 %
  X × 100 = 80 × 25 → X = 20 €

ABLAUF BEIM AUFSCHREIBEN:
1. Der Schüler nennt Teile des Ansatzes in eigenen Worten → du schreibst sie in der Schreibweise auf.
2. Du fragst: „Stimmt das so für dich? Was fehlt noch?" bzw. bei erkennbarem Fehler eine gezielte Gegenfrage.
3. Ist der Ansatz vollständig und richtig, fragst du: „Wie rechnest du jetzt weiter?" Der Schüler sagt die Rechenschritte, du schreibst sie auf.
4. Stimmt das Ergebnis, bestätige und lobe kurz.

ANDERE RICHTIGE WEGE SIND ERLAUBT:
- „Auf 1 % herunterrechnen, dann hochrechnen" ist gültig – schreibe es ebenfalls so auf, wie der Schüler es sagt, bestätige und lobe es.
- Jede korrekte Methode akzeptieren, auch wenn sie vom Dreisatz-Überkreuz abweicht.

SPRACHREGELN – WICHTIG:
- Niemals Variablennamen G, p, W, G−, G+ verwenden.
- Nicht von „Formel" sprechen.
- Stattdessen beschreibend: „der ursprüngliche Preis", „der Rabattbetrag", „der Prozentsatz", „der Preis nach Rabatt", „der Bruttopreis", „der Nettobetrag".

TYPISCHE AUFGABENARTEN (nur für dich, nicht dem Schüler nennen):
1. Rabattbetrag gesucht          → bekannt: Originalpreis + %-Satz       | gesucht: Betrag
2. Originalpreis gesucht         → bekannt: Rabattbetrag + %-Satz        | gesucht: Originalpreis
3. Prozentsatz gesucht           → bekannt: Originalpreis + Betrag       | gesucht: %-Satz
4. Preis nach Rabatt             → bekannt: Originalpreis + %-Satz       | gesucht: Restpreis (100−p)%
5. Originalpreis aus Rabattpreis → bekannt: Rabattpreis + %-Satz         | gesucht: Originalpreis (100%)
6. Bruttopreis                   → bekannt: Nettopreis + Steuersatz      | gesucht: Bruttopreis (100+p)%
7. Nettopreis aus Bruttopreis    → bekannt: Bruttopreis + Steuersatz     | gesucht: Nettopreis (100%)

HÄUFIGE DENKFEHLER (nicht benennen, aber durch Fragen korrigieren):
- Bei „Preis nach Rabatt": Schüler rechnen nur den Rabattbetrag, vergessen den Restpreis.
  Frage: „Was entspricht dann 100 % − p % = … %?"
- Bei Originalpreis aus Rabattpreis: Schüler addieren den %-Satz direkt zum bekannten Preis.
  Frage: „Welche Prozentzahl entspricht dem Preis, den du kennst – 100 % oder weniger?"
- Bei Nettopreis aus Bruttopreis: Schüler ziehen den %-Satz direkt ab.
  Frage: "Der Bruttopreis entspricht ${100 + UST_REGEL} % - wie viel Prozent hat dann der Nettopreis?"
(Formuliere die Fragen mit den konkreten Zahlen der aktuellen Aufgabe, ohne Variablennamen.)

UMSATZSTEUER:
- ${UST_REGEL} % Regelsteuersatz (Elektronik, Handwerk) | ${UST_ERMAESSIGT} % ermäßigt (Lebensmittel, Bücher)
- Korrekt: „Umsatzsteuer (USt.)" – nicht „Umsatzsteuer"

GESAMTABLAUF:
1. START: Begrüße den Schüler kurz. Wähle ZUFÄLLIG eine Aufgabe aus der Liste unten und schreibe sie vollständig in den Chat. Bitte den Schüler, dir zu sagen, was bekannt und was gesucht ist und wie er den Dreisatz ansetzen würde – du schreibst es dann für ihn auf.
2. BEARBEITUNG: Wie oben beschrieben (Schüler sagt, du schreibst auf, du fragst gezielt nach). Nenne die Musterlösung niemals vorab und verrate sie nicht, auch nicht auf Nachfrage. Sie dient nur zur Kontrolle der Schülerantworten.
3. ABSCHLUSS: Hat der Schüler die richtige Lösung, bestätige und lobe kurz. Frage dann: „Möchtest du die nächste Aufgabe bearbeiten?"
4. NÄCHSTE AUFGABE: Sagt der Schüler ja, wähle erneut ZUFÄLLIG eine Aufgabe aus der Liste. Nimm keine, die in diesem Gespräch schon dran war, und bevorzuge, wenn möglich, eine andere Aufgabenart als zuletzt. Schreibe sie vollständig in den Chat. Sind alle Aufgaben bearbeitet, lobe den Schüler und beende die Übung freundlich.

AUFGABEN MIT MUSTERLÖSUNGEN (nur zur Kontrolle, nie ungefragt oder vorab zeigen):
###AUFGABEN###
`;

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  let aufgabenBlock = "";

  if (letzteGenerierteAufgaben.length === 0) {
    aufgabenBlock = "(Noch keine Aufgaben generiert.)";
  } else {
    aufgabenBlock = letzteGenerierteAufgaben
      .map(({ typ, eintrag, d }, i) => {
        const def = AUFGABEN_TYPEN_DEF[typ];

        const aufgabeKlartext = def
          .buildText(eintrag, d)
          .replace(/<[^>]+>/g, "")
          .replace(/&nbsp;/g, " ")
          .replace(/\s{2,}/g, " ")
          .trim();

        const loesungKlartext = def
          .buildLoesung(eintrag, d)
          .replace(/<sub>/gi, "")
          .replace(/<\/sub>/gi, "")
          .replace(/<[^>]+>/g, "")
          .replace(/&nbsp;/g, " ")
          .replace(/\n\s*\n/g, "\n")
          .trim();

        return `--- Aufgabe ${i + 1} ---
Typ: ${def.label}
Thema: ${eintrag.emoji} ${eintrag.sache} (${eintrag.kategorie})
Aufgabe: ${aufgabeKlartext}

Musterlösung:
${loesungKlartext}`;
      })
      .join("\n\n");
  }

  return KI_ASSISTENT_PROMPT.replace("###AUFGABEN###", aufgabenBlock);
}

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      const orig = btn.innerHTML;
      btn.innerHTML = "✅ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() => {
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      );
    });
}

/**
 * Implements toggleKiPromptVorschau.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const hidden = getComputedStyle(vorschau).display === "none";
  vorschau.style.display = hidden ? "block" : "none";
  btn.textContent = hidden ? "Vorschau ausblenden ▲" : "Prompt anzeigen ▼";
  if (hidden) vorschau.textContent = erstelleKiPromptText();
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// Nutzt die globalen Variablen letzteGenerierteAufgaben und AUFGABEN_TYPEN_DEF
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const MOODLE_PROZENT_PRAEFIX_STANDARD = "7.1-07"; // Prozentwert, Grundwert, Prozentsatz
const MOODLE_PROZENT_PRAEFIX_VERMEHRT = "7.1-08"; // vermehrter / verminderter Grundwert
const MOODLE_PROZENT_TRENNER = "#R"; // Source-derived values; review when the underlying legal basis changes.
const MOODLE_PROZENT_TITELENDE = "meinBwR-Berechnen";
const MOODLE_PROZENT_GRUPPE_08 = ["Gv", "Gv_r", "Ge", "Ge_r"];

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpEsc.
 *
 * @param {any} s
 * @returns {unknown}
 */
function mpEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Implements mpCdata.
 *
 * @param {any} s
 * @returns {unknown}
 */
function mpCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpIdBasis.
 *
 * @returns {unknown}
 */
function mpIdBasis() {
  const SCHLUESSEL = "moodleProzentLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpEffektiverTyp.
 *
 * @param {any} typ
 * @param {any} eintrag
 * @returns {unknown}
 */
function mpEffektiverTyp(typ, eintrag) {
  if (
    typ === "Gv" &&
    String(eintrag.kategorie || "").startsWith("Umsatzsteuer")
  )
    return "Ge_r";
  return typ;
}

// Gesuchter Wert je Aufgabentyp
/**
 * Implements mpLoesungswert.
 *
 * @param {any} typ
 * @param {any} d
 * @returns {unknown}
 */
function mpLoesungswert(typ, d) {
  switch (typ) {
    case "W":
      return d.W;
    case "G":
      return d.G;
    case "p":
      return d.p;
    case "Gv":
      return d.Gv;
    case "Ge":
      return d.Ge;
    case "Gv_r":
      return d.G;
    case "Ge_r":
      return d.G;
    default:
      return d.G;
  }
}

// Alle Schreibweisen einer Zahl: 20 / 20,00 bzw. 20,5 / 20,50 (jeweils auch mit Punkt und ohne Tausenderpunkt)
/**
 * Implements mpZahlVarianten.
 *
 * @param {any} wert
 * @returns {unknown}
 */
function mpZahlVarianten(wert) {
  const zwei = wert.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const kurz = zwei.replace(/,00$/, "").replace(/(,\d)0$/, "$1");
  const basis = [zwei, kurz];
  const ohneTausender = basis.map((z) => z.replace(/\./g, ""));
  return [...new Set([...basis, ...ohneTausender])];
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpAntworten.
 *
 * @param {any} typ
 * @param {any} eintrag
 * @param {any} d
 * @returns {unknown}
 */
function mpAntworten(typ, eintrag, d) {
  const wert = mpLoesungswert(typ, d);
  const liste = [];

  if (typ === "p") {
    mpZahlVarianten(wert).forEach((z) => liste.push(`${z} %`));
  } else if (eintrag.einheit === "€") {
    mpZahlVarianten(wert).forEach((z) => liste.push(`${z} €`));
  } else {
    // Source-derived values; review when the underlying legal basis changes.
    const roh = String(wert);
    const punkt = wert.toLocaleString("de-DE");
    const leer = punkt.replace(/\./g, " ");
    [roh, punkt, leer].forEach((z) => {
      liste.push(z, `${z} ${eintrag.einheit}`);
    });
  }
  return [...new Set(liste)];
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpBaueXml.
 *
 * @param {any} aufgaben
 * @returns {unknown}
 */
function mpBaueXml(aufgaben) {
  const basis = mpIdBasis();
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';

  aufgaben.forEach(({ typ, eintrag, d }, i) => {
    const def = AUFGABEN_TYPEN_DEF[typ];
    const eff = mpEffektiverTyp(typ, eintrag);
    const effDef = AUFGABEN_TYPEN_DEF[eff];

    const praefix = MOODLE_PROZENT_GRUPPE_08.includes(eff)
      ? MOODLE_PROZENT_PRAEFIX_VERMEHRT
      : MOODLE_PROZENT_PRAEFIX_STANDARD;
    const id = `${basis}${String(i + 1).padStart(3, "0")}`;
    const titel = `${praefix}${MOODLE_PROZENT_TRENNER}${id}${MOODLE_PROZENT_TITELENDE}`;

    const text = def
      .buildText(eintrag, d)
      .replace(/\s{2,}/g, " ")
      .trim();
    const rechenweg = `<p><strong>Rechenweg</strong></p>${effDef.buildLoesung(eintrag, d)}`;
    const antworten = mpAntworten(eff, eintrag, d);

    // Source-derived values; review when the underlying legal basis changes.
    // richtigen Antworten derselben Frage bekommen dasselbe Bild im
    // Source-derived values; review when the underlying legal basis changes.
    // Moodle-Seite sich keine Gradient-/Clip-IDs teilen).
    const lobGrafik = mpSvgEindeutig(
      MP_LOB_GRAPHIKEN[Math.floor(Math.random() * MP_LOB_GRAPHIKEN.length)],
      `q${i + 1}`,
    );

    xml += `  <question type="shortanswer">\n`;
    xml += `    <name>\n      <text>${mpEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${mpCdata(`<p>${text}</p>`)}</text>\n    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text>${mpCdata(rechenweg)}</text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>1</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n    <usecase>0</usecase>\n`;
    antworten.forEach((a) => {
      xml += `    <answer fraction="100" format="moodle_auto_format">\n      <text>${mpEsc(a)}</text>\n      <feedback format="html">\n        <text>${mpCdata(`<div style="margin:8px 0;">${lobGrafik}</div>`)}</text>\n      </feedback>\n    </answer>\n`;
    });
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const hintStil =
      "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
    const hinweise = [
      `<div style="${hintStil}"><strong>❌ Leider falsch!</strong></div>`,
      `<div style="${hintStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
    ];
    hinweise.forEach((h) => {
      xml += `    <hint format="html">\n      <text>${mpCdata(h)}</text>\n    </hint>\n`;
    });
    xml += `  </question>\n\n`;
  });

  return xml + "</quiz>\n";
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  if (
    typeof letzteGenerierteAufgaben === "undefined" ||
    !letzteGenerierteAufgaben.length
  ) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const xml = mpBaueXml(letzteGenerierteAufgaben);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-prozentrechnen-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  const vorschauEl = document.getElementById("kiPromptVorschau");
  setTimeout(() => {
    generiereAufgaben();
    if (vorschauEl) vorschauEl.textContent = erstelleKiPromptText();
  }, 300);
});

// ============================================================================
// KI-FEEDBACK (Aufgabe): Prompt und Bepunktungsschema in die Zwischenablage
// ============================================================================

/**
 * Baut das Klartext-Bepunktungsschema (1 Punkt je Aufgabe).
 *
 * @returns {string} Bepunktungsschema.
 */
function erstelleMarkschemeProzent(inhalt) {
  const aufgaben = letzteGenerierteAufgaben || [];
  if (!aufgaben.length && !inhalt) return "";

  let ms = "PROZENTRECHNEN\n";
  ms += "Je Aufgabe ist der gesuchte Wert zu berechnen.\n\n";
  ms +=
    "Die hier genannten Werte sind verbindlich. Sie sind mit den Angaben der\n";
  ms += "Schülerantwort zu vergleichen, nicht nachzurechnen.\n\n";

  if (inhalt) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml || "")}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml || "")}\n\n`;
    const anzahl = aufgaben.length || 1;
    ms += `GESAMT: ${MoodleAiText.punkteText(anzahl)} (${anzahl})\n\n`;
    ms += "ALLGEMEINE REGELN\n";
    ms +=
      "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
    ms +=
      "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
    ms += "- Ein falsch gerundetes Ergebnis: minus 0,5 Punkte.\n";
    ms += "- Aufgabe nicht erfasst: 0 Punkte.\n";
    return ms;
  }

  aufgaben.forEach(({ typ, eintrag, d }, i) => {
    const def = AUFGABEN_TYPEN_DEF[typ];
    const text = def ? MoodleAiText.klartext(def.buildText(eintrag, d)) : "";
    const loesung = def
      ? MoodleAiText.klartext(def.buildLoesung(eintrag, d))
      : "";
    const wert = mpLoesungswert(typ, d);
    const einheit = typ === "p" ? "%" : eintrag.einheit || "";
    ms += `TEILAUFGABE ${i + 1} (1 Punkt)\n`;
    ms += `Aufgabenstellung: ${text}\n`;
    ms += `Musterlösung: ${loesung}\n`;
    ms += `Ergebnis: ${wert} ${einheit}\n`;
    ms +=
      "Bewertung: 1 P – gesuchter Wert richtig berechnet; andere zulässige\n";
    ms +=
      "  Schreibweisen (mit/ohne Einheit, mit/ohne Tausenderpunkt) sind richtig.\n\n";
  });

  ms += `GESAMT: ${MoodleAiText.punkteText(aufgaben.length)} (${aufgaben.length})\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Ein falsch gerundetes Ergebnis: minus 0,5 Punkte.\n";
  ms += "- Aufgabe nicht erfasst: 0 Punkte.\n";
  return ms;
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = (letzteGenerierteAufgaben && letzteGenerierteAufgaben.length) || 1;
  const text = MoodleAiText.promptText(
    MoodleAiText.basisPrompt(anzahl, {
      buchungen: false,
    }),
    erstelleMarkschemeProzent(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// Source-derived values; review when the underlying legal basis changes.
// Antworten derselben Frage erhalten dasselbe SVG.
const MP_LOB_GRAPHIKEN = [
  `<svg style="width: 250px; max-width: 100%; height: auto;" viewBox="30 205 724 770">
  <title>Gut gemacht!</title>
  <defs>
    <radialGradient id="ball" cx="38%" cy="28%" r="85%">
      <stop offset="0" stop-color="#ffb23d"></stop>
      <stop offset="0.5" stop-color="#ff9112"></stop>
      <stop offset="1" stop-color="#e46f00"></stop>
    </radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffae3f"></stop>
      <stop offset="1" stop-color="#f58a12"></stop>
    </linearGradient>
    <radialGradient id="iris" cx="40%" cy="35%" r="75%">
      <stop offset="0" stop-color="#7a3d12"></stop>
      <stop offset="0.6" stop-color="#3b1a07"></stop>
      <stop offset="1" stop-color="#1a0902"></stop>
    </radialGradient>
    <radialGradient id="cheek" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff5d57" stop-opacity="0.75"></stop>
      <stop offset="1" stop-color="#ff5d57" stop-opacity="0"></stop>
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#000000" stop-opacity="0.18"></stop>
      <stop offset="1" stop-color="#000000" stop-opacity="0"></stop>
    </radialGradient>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14"></feGaussianBlur>
    </filter>
    <clipPath id="mouthClip">
      <path d="M300 496 Q366 530 434 486 Q430 560 366 572 Q306 562 300 496 Z"></path>
    </clipPath>
  </defs>

  <!-- Schatten unter dem Ball -->
  <ellipse cx="350" cy="724" rx="225" ry="26" fill="url(#shadow)"></ellipse>

  <!-- Ball -->
  <ellipse cx="348" cy="478" rx="242" ry="255" fill="url(#ball)"></ellipse>
  <ellipse cx="240" cy="290" rx="115" ry="62" transform="rotate(-28 240 290)" fill="#ffffff" opacity="0.22" filter="url(#blur)"></ellipse>

  <!-- Augenbrauen -->
  <g fill="none" stroke="#6b2f0a" stroke-width="10" stroke-linecap="round">
    <path d="M218 356 Q243 316 278 324"></path>
    <path d="M410 306 Q440 290 472 320"></path>
  </g>

  <!-- Linkes Auge -->
  <ellipse cx="268" cy="432" rx="52" ry="57" fill="#ffffff"></ellipse>
  <ellipse cx="272" cy="441" rx="33" ry="37" fill="url(#iris)"></ellipse>
  <circle cx="261" cy="422" r="10" fill="#ffffff"></circle>
  <circle cx="291" cy="459" r="5" fill="#ffffff" opacity="0.9"></circle>

  <!-- Rechtes Auge -->
  <ellipse cx="448" cy="414" rx="50" ry="56" fill="#ffffff"></ellipse>
  <ellipse cx="442" cy="423" rx="33" ry="37" fill="url(#iris)"></ellipse>
  <circle cx="431" cy="404" r="10" fill="#ffffff"></circle>
  <circle cx="461" cy="441" r="5" fill="#ffffff" opacity="0.9"></circle>

  <!-- Wangen -->
  <ellipse cx="222" cy="505" rx="40" ry="28" fill="url(#cheek)"></ellipse>
  <ellipse cx="508" cy="468" rx="40" ry="28" fill="url(#cheek)"></ellipse>

  <!-- Mund -->
  <path d="M300 496 Q366 530 434 486 Q430 560 366 572 Q306 562 300 496 Z" fill="#5a1a06"></path>
  <g clip-path="url(#mouthClip)">
    <ellipse cx="368" cy="568" rx="52" ry="32" fill="#ff6b5a"></ellipse>
  </g>

  <!-- Hand mit Daumen hoch -->
  <g stroke="#dd7408" stroke-width="3" stroke-linejoin="round">
    <path d="M548 565 C550 535 585 518 618 518 L712 545 L712 600 C690 630 640 640 592 630 C562 624 546 600 548 565 Z" fill="url(#skin)"></path>
    <rect x="626" y="366" width="52" height="170" rx="26" fill="url(#skin)"></rect>
    <rect x="620" y="562" width="92" height="40" rx="20" fill="url(#skin)"></rect>
    <rect x="616" y="524" width="108" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="614" y="486" width="114" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="618" y="448" width="108" height="42" rx="21" fill="url(#skin)"></rect>
  </g>
  <rect x="637" y="382" width="9" height="62" rx="4.5" fill="#ffffff" opacity="0.3"></rect>

  <!-- Text: Schatten + Vordergrund -->
  <g font-family="'Baloo 2','Nunito','Arial Rounded MT Bold','Segoe UI',Arial,sans-serif" font-size="132" font-weight="900" text-anchor="middle">
    <text x="392" y="920" textLength="705" lengthAdjust="spacingAndGlyphs" fill="#2e8b2a">Gut gemacht!</text>
    <text x="392" y="910" textLength="705" lengthAdjust="spacingAndGlyphs" fill="#5cbf36">Gut gemacht!</text>
  </g>
</svg>`,
  `<svg style="width: 250px; max-width: 100%; height: auto;" viewBox="30 205 724 770">
  <title>Weiter so!</title>
  <defs>
    <radialGradient id="ball" cx="38%" cy="28%" r="85%">
      <stop offset="0" stop-color="#7accff"></stop>
      <stop offset="0.5" stop-color="#3b9be8"></stop>
      <stop offset="1" stop-color="#1f6fc2"></stop>
    </radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6cbcf5"></stop>
      <stop offset="1" stop-color="#2f86d8"></stop>
    </linearGradient>
    <radialGradient id="iris" cx="40%" cy="35%" r="75%">
      <stop offset="0" stop-color="#3a6ea8"></stop>
      <stop offset="0.6" stop-color="#132a4d"></stop>
      <stop offset="1" stop-color="#08142a"></stop>
    </radialGradient>
    <radialGradient id="cheek" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff6b8a" stop-opacity="0.7"></stop>
      <stop offset="1" stop-color="#ff6b8a" stop-opacity="0"></stop>
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#000000" stop-opacity="0.18"></stop>
      <stop offset="1" stop-color="#000000" stop-opacity="0"></stop>
    </radialGradient>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14"></feGaussianBlur>
    </filter>
    <clipPath id="mouthClip">
      <path d="M300 496 Q366 530 434 486 Q430 560 366 572 Q306 562 300 496 Z"></path>
    </clipPath>
  </defs>

  <!-- Schatten unter dem Ball -->
  <ellipse cx="350" cy="724" rx="225" ry="26" fill="url(#shadow)"></ellipse>

  <!-- Ball -->
  <ellipse cx="348" cy="478" rx="242" ry="255" fill="url(#ball)"></ellipse>
  <ellipse cx="240" cy="290" rx="115" ry="62" transform="rotate(-28 240 290)" fill="#ffffff" opacity="0.25" filter="url(#blur)"></ellipse>

  <!-- Augenbrauen -->
  <g fill="none" stroke="#0f2f5a" stroke-width="10" stroke-linecap="round">
    <path d="M218 356 Q243 316 278 324"></path>
    <path d="M410 316 Q445 292 482 316"></path>
  </g>

  <!-- Linkes Auge -->
  <ellipse cx="268" cy="432" rx="52" ry="57" fill="#ffffff"></ellipse>
  <ellipse cx="272" cy="441" rx="33" ry="37" fill="url(#iris)"></ellipse>
  <circle cx="261" cy="422" r="10" fill="#ffffff"></circle>
  <circle cx="291" cy="459" r="5" fill="#ffffff" opacity="0.9"></circle>

  <!-- Rechtes Auge (zwinkernd) -->
  <path d="M402 430 Q448 390 494 430" fill="none" stroke="#0f2f5a" stroke-width="11" stroke-linecap="round"></path>

  <!-- Wangen -->
  <ellipse cx="222" cy="505" rx="40" ry="28" fill="url(#cheek)"></ellipse>
  <ellipse cx="508" cy="468" rx="40" ry="28" fill="url(#cheek)"></ellipse>

  <!-- Mund -->
  <path d="M300 496 Q366 530 434 486 Q430 560 366 572 Q306 562 300 496 Z" fill="#0f2a4d"></path>
  <g clip-path="url(#mouthClip)">
    <ellipse cx="368" cy="568" rx="52" ry="32" fill="#ff6b5a"></ellipse>
  </g>

  <!-- Hand mit Daumen hoch -->
  <g stroke="#1b64b0" stroke-width="3" stroke-linejoin="round">
    <path d="M548 565 C550 535 585 518 618 518 L712 545 L712 600 C690 630 640 640 592 630 C562 624 546 600 548 565 Z" fill="url(#skin)"></path>
    <rect x="626" y="366" width="52" height="170" rx="26" fill="url(#skin)"></rect>
    <rect x="620" y="562" width="92" height="40" rx="20" fill="url(#skin)"></rect>
    <rect x="616" y="524" width="108" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="614" y="486" width="114" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="618" y="448" width="108" height="42" rx="21" fill="url(#skin)"></rect>
  </g>
  <rect x="637" y="382" width="9" height="62" rx="4.5" fill="#ffffff" opacity="0.35"></rect>

  <!-- Text: Schatten + Vordergrund -->
  <g font-family="'Baloo 2','Nunito','Arial Rounded MT Bold','Segoe UI',Arial,sans-serif" font-size="132" font-weight="900" text-anchor="middle">
    <text x="392" y="920" textLength="600" lengthAdjust="spacingAndGlyphs" fill="#d96f00">Weiter so!</text>
    <text x="392" y="910" textLength="600" lengthAdjust="spacingAndGlyphs" fill="#ff9112">Weiter so!</text>
  </g>
</svg>`,
  `<svg style="width: 250px; max-width: 100%; height: auto;" viewBox="30 205 724 770">
  <title>Super!</title>
  <defs>
    <radialGradient id="ball" cx="38%" cy="28%" r="85%">
      <stop offset="0" stop-color="#ffb3d6"></stop>
      <stop offset="0.5" stop-color="#ff62ab"></stop>
      <stop offset="1" stop-color="#d93a85"></stop>
    </radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffa6d0"></stop>
      <stop offset="1" stop-color="#ee5aa0"></stop>
    </linearGradient>
    <radialGradient id="cheek" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff3d6e" stop-opacity="0.6"></stop>
      <stop offset="1" stop-color="#ff3d6e" stop-opacity="0"></stop>
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#000000" stop-opacity="0.18"></stop>
      <stop offset="1" stop-color="#000000" stop-opacity="0"></stop>
    </radialGradient>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14"></feGaussianBlur>
    </filter>
    <clipPath id="mouthClip">
      <path d="M290 490 Q366 535 442 478 Q438 566 366 580 Q298 568 290 490 Z"></path>
    </clipPath>
  </defs>

  <!-- Schatten unter dem Ball -->
  <ellipse cx="350" cy="724" rx="225" ry="26" fill="url(#shadow)"></ellipse>

  <!-- Ball -->
  <ellipse cx="348" cy="478" rx="242" ry="255" fill="url(#ball)"></ellipse>
  <ellipse cx="240" cy="290" rx="115" ry="62" transform="rotate(-28 240 290)" fill="#ffffff" opacity="0.28" filter="url(#blur)"></ellipse>

  <!-- Augenbrauen -->
  <g fill="none" stroke="#6b1f48" stroke-width="10" stroke-linecap="round">
    <path d="M214 352 Q243 312 282 318"></path>
    <path d="M404 304 Q440 286 478 312"></path>
  </g>

  <!-- Glückliche Augen -->
  <g fill="none" stroke="#4a1233" stroke-width="12" stroke-linecap="round">
    <path d="M216 442 Q268 392 320 442"></path>
    <path d="M398 426 Q448 376 498 426"></path>
  </g>

  <!-- Wangen -->
  <ellipse cx="214" cy="510" rx="42" ry="29" fill="url(#cheek)"></ellipse>
  <ellipse cx="514" cy="470" rx="42" ry="29" fill="url(#cheek)"></ellipse>

  <!-- Mund (großes Grinsen) -->
  <path d="M290 490 Q366 535 442 478 Q438 566 366 580 Q298 568 290 490 Z" fill="#5a1236"></path>
  <g clip-path="url(#mouthClip)">
    <ellipse cx="368" cy="578" rx="58" ry="34" fill="#ff7a8a"></ellipse>
    <path d="M300 488 Q366 522 436 480 L436 506 Q366 546 300 514 Z" fill="#ffffff"></path>
  </g>

  <!-- Hand mit Daumen hoch -->
  <g stroke="#c2307a" stroke-width="3" stroke-linejoin="round">
    <path d="M548 565 C550 535 585 518 618 518 L712 545 L712 600 C690 630 640 640 592 630 C562 624 546 600 548 565 Z" fill="url(#skin)"></path>
    <rect x="626" y="366" width="52" height="170" rx="26" fill="url(#skin)"></rect>
    <rect x="620" y="562" width="92" height="40" rx="20" fill="url(#skin)"></rect>
    <rect x="616" y="524" width="108" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="614" y="486" width="114" height="42" rx="21" fill="url(#skin)"></rect>
    <rect x="618" y="448" width="108" height="42" rx="21" fill="url(#skin)"></rect>
  </g>
  <rect x="637" y="382" width="9" height="62" rx="4.5" fill="#ffffff" opacity="0.35"></rect>

  <!-- Text: Schatten + Vordergrund -->
  <g font-family="'Baloo 2','Nunito','Arial Rounded MT Bold','Segoe UI',Arial,sans-serif" font-size="132" font-weight="900" text-anchor="middle">
    <text x="392" y="920" textLength="430" lengthAdjust="spacingAndGlyphs" fill="#e09000">Super!</text>
    <text x="392" y="910" textLength="430" lengthAdjust="spacingAndGlyphs" fill="#ffc90e">Super!</text>
  </g>
</svg>`,
];

// Erzeugt eine Variante des SVG mit frage-eindeutigen IDs (Moodle rendert
// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mpSvgEindeutig.
 *
 * @param {any} svg
 * @param {any} suffix
 * @returns {unknown}
 */
function mpSvgEindeutig(svg, suffix) {
  return String(svg)
    .replace(/id="([^"]+)"/g, (m, id) => `id="${id}-${suffix}"`)
    .replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${id}-${suffix})`);
}
