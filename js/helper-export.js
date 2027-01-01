/**
 * @file Gemeinsame Helfer für XML- und SCORM-Exporte.
 */

/**
 * Wandelt HTML-ähnlichen Text in eine einzeilige Klartextfassung für SCORM um.
 *
 * @param {unknown} wert Ausgangstext.
 * @returns {string} Bereinigter Text.
 */
function scormText(wert) {
  return String(wert || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s(?=[.,;:!?])/g, "")
    .trim();
}

/**
 * Maskiert Sonderzeichen für die Verwendung in XML-Attributen und -Texten.
 *
 * @param {unknown} wert Ausgangswert.
 * @returns {string} XML-sicher maskierter Text.
 */
function xmlEscape(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Maskiert Steuerzeichen für Moodle-Cloze-Antworten.
 *
 * @param {unknown} wert Ausgangswert.
 * @returns {string} Maskierter Text.
 */
function clozeEscape(wert) {
  return String(wert ?? "").replace(/([\\}#~\/])/g, "\\$1");
}

/**
 * Lädt eine XML-Datei als Datei-Download herunter.
 *
 * @param {string} xml XML-Inhalt.
 * @param {string} dateiname Ziel-Dateiname.
 * @returns {void}
 */
function ladeXml(xml, dateiname) {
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

/**
 * Erzeugt ein einheitliches Punkte-Badge für Aufgaben und Exporte.
 *
 * @param {number|string} punkte Anzahl der Punkte.
 * @param {Object} [optionen] Optionale Darstellung: text, title, marginLeft, verticalAlign.
 * @returns {string} HTML-Markup des Badges.
 */
function punkteTag(punkte, optionen) {
  const opts = optionen || {};
  const n = Math.max(0, Number(punkte) || 0);
  const text =
    opts.text != null ? opts.text : `${n} ${n === 1 ? "Punkt" : "Punkte"}`;
  const styles = [
    "display:inline-block",
    "padding:2px 10px",
    "border-radius:12px",
    "background:#eceff3",
    "color:#5a6672",
    "font-size:12px",
    "font-weight:600",
    "line-height:1.7",
    "letter-spacing:0.02em",
    "white-space:nowrap",
  ];
  if (opts.verticalAlign) styles.push("vertical-align:middle");
  if (opts.marginLeft) styles.push("margin-left:8px");
  const title = opts.title ? ` title="${xmlEscape(opts.title)}"` : "";
  return `<span${title} style="${styles.join("; ")};">${text}</span>`;
}
