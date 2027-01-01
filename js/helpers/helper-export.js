"use strict";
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
  if (typeof ladeDateiHerunter === "function") {
    ladeDateiHerunter(xml, dateiname, "application/xml;charset=utf-8");
    return;
  }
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
 * Verpackt einen Text in einen CDATA-Abschnitt für XML.
 *
 * @param {unknown} wert Ausgangstext.
 * @returns {string} CDATA-Abschnitt mit sicher maskiertem Ende.
 */
function xmlCdata(wert) {
  return (
    "<![CDATA[" +
    String(wert ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") +
    "]]>"
  );
}

/**
 * Bildet einen zeitstempelbasierten, streng aufsteigenden Basiswert
 * (`JJMMTTHHMMSS`) für Moodle-Fragenamen.
 *
 * @param {string} [speicherSchluessel] LocalStorage-Schlüssel zur
 *   Vermeidung doppelter Zeitstempel innerhalb einer Sekunde.
 * @returns {string} Basiswert für eindeutige Fragenamen.
 */
function erstelleFrageIdBasis(speicherSchluessel) {
  const SCHLUESSEL = speicherSchluessel || "moodleLetzteIdSekunde";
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
  return (
    p(d.getFullYear() % 100) +
    p(d.getMonth() + 1) +
    p(d.getDate()) +
    p(d.getHours()) +
    p(d.getMinutes()) +
    p(d.getSeconds())
  );
}

/**
 * Baut eine Moodle-Zuordnungsfrage (`<question type="matching">`) als XML.
 *
 * @param {Object} konfig Einstellungen:
 *   - `titel`: Name der Frage;
 *   - `anweisung`: HTML/Text der Aufgabenstellung;
 *   - `aufgaben`: Array `{ text, label }` der Teilfragen;
 *   - `punkteProAufgabe`: Punkte je Teilfrage;
 *   - `labelBereinigen`: optionale Funktion `(label) => label`;
 *   - `ablenker`: optionale Liste zusätzlicher Antworten ohne Fragetext.
 * @returns {string} Vollständiges Moodle-XML.
 */
function baueMoodleZuordnungXml(konfig) {
  const o = konfig || {};
  const aufgaben = Array.isArray(o.aufgaben) ? o.aufgaben : [];
  const punkte = aufgaben.length * (Number(o.punkteProAufgabe) || 1);
  const titel = o.titel || "";
  const anweisung = o.anweisung || "";
  const bereinige =
    typeof o.labelBereinigen === "function"
      ? o.labelBereinigen
      : (label) => label;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  xml += `    <name>\n      <text>${xmlEscape(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${xmlCdata(`<p>${anweisung}</p>`)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${xmlCdata("<p>Die Antwort ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${xmlCdata("<p>Die Antwort ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${xmlCdata("<p>Die Antwort ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;
  aufgaben.forEach(({ text, label }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${xmlCdata(`<p>${text}</p><hr>`)}</text>\n`;
    xml += `      <answer>\n        <text>${xmlEscape(bereinige(label))}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });
  (Array.isArray(o.ablenker) ? o.ablenker : []).forEach((antwort) => {
    xml += `    <subquestion format="html">\n      <text></text>\n`;
    xml += `      <answer>\n        <text>${xmlEscape(antwort)}</text>\n      </answer>\n    </subquestion>\n`;
  });
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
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
    opts.text ?? `${n} ${n === 1 ? "Punkt" : "Punkte"}`;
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
