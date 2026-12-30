/**
 * @file Aufgaben „Begriffe abgrenzen“ (BwR 10, Lernbereich 10.1): erzeugt
 * vollständige Geschäftsvorfälle, die nach Ausgabe/Aufwand, Einnahme/Ertrag
 * sowie bestandswirksam/erfolgswirksam eingeordnet werden müssen.
 *
 * Verwendet: DOM, `zeigeModal()`, `yamlData`/`yamlDataLoaded`,
 * `window.JoditEditor`, `MoodleAiText`.
 */

const BA_FAELLE = [
  {
    id: "buerausstattung",
    text: (f, b) =>
      `Das Unternehmen ${f} kauft eine Büroausstattung für ${baBetrag(b)} netto und bezahlt per Lastschrift.`,
    bereich: [1200, 5000, 100],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Die Büroausstattung ist ein Vermögensgegenstand und wird aktiviert → kein Aufwand. Aktivtausch → bestandswirksam.",
  },
  {
    id: "maschine-ziel",
    text: (f, b) =>
      `Das Unternehmen ${f} kauft eine neue Maschine für ${baBetrag(b)} netto auf Ziel; die Rechnung wird erst im nächsten Monat bezahlt.`,
    bereich: [25000, 60000, 1000],
    ausgabe: false,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Es fließt noch kein Geld → keine Ausgabe. Die Maschine wird aktiviert, es entsteht kein Verbrauch → kein Aufwand. Bilanzverlängerung (Maschine +, Verbindlichkeit +) → bestandswirksam.",
  },
  {
    id: "maschine-bar",
    text: (f, b) =>
      `Das Unternehmen ${f} kauft eine neue Maschine für ${baBetrag(b)} netto und bezahlt den Rechnungsbetrag sofort per Bank.`,
    bereich: [20000, 50000, 1000],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Die Maschine wird aktiviert → kein Aufwand. Es handelt sich um einen Aktivtausch → bestandswirksam.",
  },
  {
    id: "rohstoffe-verbrauch",
    text: (f, b) =>
      `Das Unternehmen ${f} kauft Rohstoffe für ${baBetrag(b)} netto auf Ziel. Die Rohstoffe werden sofort in der Produktion verbraucht.`,
    bereich: [5000, 20000, 1000],
    ausgabe: false,
    aufwand: true,
    einnahme: false,
    ertrag: false,
    wirkung: "erfolg",
    begruendung:
      "Es fließt noch kein Geld → keine Ausgabe. Die Rohstoffe werden verbraucht → Aufwand. Erfolgswirksam.",
  },
  {
    id: "gehalt",
    text: (f, b) =>
      `Das Unternehmen ${f} überweist die Gehälter für November in Höhe von ${baBetrag(b)} brutto per Bank an die Beschäftigten.`,
    bereich: [8000, 25000, 500],
    ausgabe: true,
    aufwand: true,
    einnahme: false,
    ertrag: false,
    wirkung: "erfolg",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Der Personalaufwand wird als Aufwand gebucht. Erfolgswirksam.",
  },
  {
    id: "miete",
    text: (f, b) =>
      `Das Unternehmen ${f} überweist die Miete für Dezember in Höhe von ${baBetrag(b)} per Bank.`,
    bereich: [1500, 4500, 100],
    ausgabe: true,
    aufwand: true,
    einnahme: false,
    ertrag: false,
    wirkung: "erfolg",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Der Mietaufwand wird als Aufwand gebucht. Erfolgswirksam.",
  },
  {
    id: "versicherung-ara",
    text: (f, b) =>
      `Das Unternehmen ${f} überweist am 28. Dezember die Versicherungsprämie für Januar des Folgejahres in Höhe von ${baBetrag(b)} per Bank.`,
    bereich: [800, 2400, 100],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Der Aufwand entsteht erst im Januar; im Dezember wird der Betrag als aktiver Rechnungsabgrenzungsposten (ARA) abgegrenzt → kein Aufwand, bestandswirksam.",
  },
  {
    id: "verkauf-ziel",
    text: (f, b) =>
      `Das Unternehmen ${f} verkauft Fertigerzeugnisse für ${baBetrag(b)} netto auf Ziel.`,
    bereich: [6000, 30000, 500],
    ausgabe: false,
    aufwand: false,
    einnahme: false,
    ertrag: true,
    wirkung: "erfolg",
    begruendung:
      "Es fließt noch kein Geld → keine Einnahme. Mit Rechnungsstellung wird der Umsatzerlös gebucht → Ertrag. Erfolgswirksam.",
  },
  {
    id: "barverkauf",
    text: (f, b) =>
      `Das Unternehmen ${f} verkauft Fertigerzeugnisse für ${baBetrag(b)} netto und erhält den Rechnungsbetrag sofort auf das Bankkonto.`,
    bereich: [2000, 9000, 100],
    ausgabe: false,
    aufwand: false,
    einnahme: true,
    ertrag: true,
    wirkung: "erfolg",
    begruendung:
      "Die Bank nimmt zu → Einnahme. Der Umsatzerlös wird als Ertrag gebucht. Erfolgswirksam.",
  },
  {
    id: "zinsertrag",
    text: (f, b) =>
      `Die Bank schreibt dem Unternehmen ${f} Zinsen für ein Festgeldkonto in Höhe von ${baBetrag(b)} gut.`,
    bereich: [150, 900, 10],
    ausgabe: false,
    aufwand: false,
    einnahme: true,
    ertrag: true,
    wirkung: "erfolg",
    begruendung:
      "Die Bank schreibt die Zinsen gut → Einnahme. Der Zinsertrag wird als Ertrag gebucht. Erfolgswirksam.",
  },
  {
    id: "anlagenverkauf-buchwert",
    text: (f, b) =>
      `Das Unternehmen ${f} verkauft eine nicht mehr benötigte Maschine zum Buchwert von ${baBetrag(b)} und erhält den Betrag auf das Bankkonto.`,
    bereich: [5000, 20000, 1000],
    ausgabe: false,
    aufwand: false,
    einnahme: true,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank nimmt zu → Einnahme. Der Verkauf zum Buchwert erzielt keinen Erfolg → kein Ertrag. Aktivtausch → bestandswirksam.",
  },
  {
    id: "abschreibung",
    text: (f, b) =>
      `Das Unternehmen ${f} schreibt eine Maschine planmäßig mit ${baBetrag(b)} ab.`,
    bereich: [1200, 4800, 100],
    ausgabe: false,
    aufwand: true,
    einnahme: false,
    ertrag: false,
    wirkung: "erfolg",
    begruendung:
      "Es fließt kein Geld → keine Ausgabe. Der Wertverzehr wird als Aufwand gebucht. Erfolgswirksam.",
  },
  {
    id: "forderung-eingang",
    text: (f, b) =>
      `Ein Kunde überweist eine offene Rechnung in Höhe von ${baBetrag(b)} auf das Bankkonto des Unternehmens ${f}.`,
    bereich: [800, 4500, 100],
    ausgabe: false,
    aufwand: false,
    einnahme: true,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Der Kunde überweist → Einnahme. Der Ertrag wurde bereits bei der Rechnungsstellung gebucht → kein Ertrag. Aktivtausch → bestandswirksam.",
  },
  {
    id: "lieferantenrechnung-zahlung",
    text: (f, b) =>
      `Das Unternehmen ${f} bezahlt eine offene Lieferantenrechnung in Höhe von ${baBetrag(b)} per Bank.`,
    bereich: [800, 6000, 100],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Wir überweisen den Betrag → Ausgabe. Der Aufwand wurde bereits mit dem Rechnungseingang verbucht → kein Aufwand. Passivtausch → bestandswirksam.",
  },
  {
    id: "darlehen-aufnahme",
    text: (f, b) =>
      `Das Unternehmen ${f} nimmt bei der Bank ein Darlehen über ${baBetrag(b)} auf; der Betrag wird dem Bankkonto gutgeschrieben.`,
    bereich: [10000, 50000, 1000],
    ausgabe: false,
    aufwand: false,
    einnahme: true,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Der Darlehensbetrag wird dem Bankkonto gutgeschrieben → Einnahme. Es entsteht kein Ertrag, da das Darlehen zurückgezahlt werden muss → kein Ertrag. Bilanzverlängerung → bestandswirksam.",
  },
  {
    id: "darlehen-tilgung",
    text: (f, b) =>
      `Das Unternehmen ${f} tilgt ein Darlehen über ${baBetrag(b)} per Banküberweisung.`,
    bereich: [5000, 25000, 1000],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank wird belastet → Ausgabe. Es entsteht kein Aufwand, da nur das Darlehen zurückgezahlt wird → kein Aufwand. Bilanzverkürzung → bestandswirksam.",
  },
  {
    id: "grundstueck-kauf",
    text: (f, b) =>
      `Das Unternehmen ${f} kauft ein unbebautes Grundstück für ${baBetrag(b)} und bezahlt den Kaufpreis per Bank.`,
    bereich: [30000, 90000, 5000],
    ausgabe: true,
    aufwand: false,
    einnahme: false,
    ertrag: false,
    wirkung: "bestand",
    begruendung:
      "Die Bank nimmt ab → Ausgabe. Das Grundstück wird aktiviert → kein Aufwand. Aktivtausch → bestandswirksam.",
  },
];

const BA_OHNE_KREUZ_IDS = ["maschine-ziel"];

let letzteBegriffeFaelle = [];

/**
 * Escaped Text für die HTML-Ausgabe.
 *
 * @param {string} text Text.
 * @returns {string} HTML-sicherer Text.
 */
function baEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Formatiert einen Betrag mit zwei Nachkommastellen und Eurozeichen.
 *
 * @param {number} wert Betrag.
 * @returns {string} Formatierter Betrag, z. B. `1.250,00 €`.
 */
function baBetrag(wert) {
  return Number(wert).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " €";
}

/**
 * Zufälliger Betrag im angegebenen Bereich.
 *
 * @param {number} min Minimum.
 * @param {number} max Maximum.
 * @param {number} schritt Schrittweite.
 * @returns {number} Betrag.
 */
function baZufallsBetrag(min, max, schritt) {
  const anzahl = Math.floor((max - min) / schritt);
  return min + Math.floor(Math.random() * (anzahl + 1)) * schritt;
}

/**
 * Mischt eine Liste (Fisher-Yates).
 *
 * @param {Array} liste Liste.
 * @returns {Array} Gemischte Kopie.
 */
function baMische(liste) {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/**
 * Wählt Fälle ohne Wiederholung aus; höchstens zwei Fälle ohne Kreuz.
 *
 * @param {number} anzahl Anzahl der gewünschten Fälle.
 * @returns {Array<Object>} Ausgewählte Fälle.
 */
function baWaehleFaelle(anzahl) {
  const gemischt = baMische(BA_FAELLE);
  const auswahl = [];
  let ohneKreuz = 0;
  for (let i = 0; i < gemischt.length && auswahl.length < anzahl; i++) {
    const fall = gemischt[i];
    if (BA_OHNE_KREUZ_IDS.includes(fall.id)) {
      if (ohneKreuz >= 2) continue;
      ohneKreuz++;
    }
    auswahl.push(fall);
  }
  return baMische(auswahl);
}

/**
 * Grauer Punkte-Tag für den Lösungskopf.
 *
 * @param {number} punkte Punkte.
 * @returns {string} HTML.
 */
function baPunkteTag(punkte) {
  return (
    `<span style="display:inline-block;padding:2px 10px;border-radius:12px;` +
    `background:#eceff3;color:#5a6672;font-size:12px;font-weight:600;` +
    `line-height:1.7;letter-spacing:0.02em;white-space:nowrap;vertical-align:middle;">` +
    `${punkte} ${punkte === 1 ? "Punkt" : "Punkte"}</span>`
  );
}

/**
 * Baut die Ankreuztabelle für Aufgabe oder Lösung.
 *
 * @param {Array<Object>} faelle Fälle mit Text.
 * @param {boolean} loesung `true` für die Lösungstabelle.
 * @returns {string} HTML.
 */
function baTabelleHtml(faelle, loesung) {
  const th =
    "border:1px solid #b8c0c8;background-color:#e9edf1;padding:5px 4px;" +
    "font-size:14px;line-height:1.25;text-align:center;vertical-align:middle;font-weight:600;";
  const tdNr =
    "border:1px solid #b8c0c8;padding:5px 4px;text-align:center;" +
    "vertical-align:middle;font-size:14px;width:26px;";
  const tdText =
    "border:1px solid #b8c0c8;padding:5px 6px;text-align:left;" +
    "vertical-align:middle;font-size:15px;line-height:1.4;";
  const tdBox =
    "border:1px solid #b8c0c8;padding:4px;text-align:center;" +
    "vertical-align:middle;font-size:20px;width:54px;";
  const tdBoxTrenner =
    tdBox + "border-left:3px solid #4a5560;";
  const thTrenner =
    th + "border-left:3px solid #4a5560;";
  const kreuz = (ja) =>
    ja
      ? '<span style="color:#1b7f3b;font-weight:bold;">X</span>'
      : '<span style="color:#8a949e;">–</span>';
  const zelle = (ja) => (loesung ? kreuz(ja) : "&nbsp;");

  const zeilen = faelle
    .map(
      (fall, index) =>
        `<tr>` +
        `<td style="${tdNr}">${index + 1}</td>` +
        `<td style="${tdText}">${baEsc(fall.text)}</td>` +
        `<td style="${tdBox}">${zelle(fall.ausgabe)}</td>` +
        `<td style="${tdBox}">${zelle(fall.aufwand)}</td>` +
        `<td style="${tdBox}">${zelle(fall.einnahme)}</td>` +
        `<td style="${tdBox}">${zelle(fall.ertrag)}</td>` +
        `<td style="${tdBoxTrenner}">${zelle(fall.wirkung === "bestand")}</td>` +
        `<td style="${tdBox}">${zelle(fall.wirkung === "erfolg")}</td>` +
        `</tr>`,
    )
    .join("");

  return (
    `<table style="border-collapse:collapse;font-family:calibri, sans-serif;` +
    `background-color:#fff;width:100%;min-width:680px;line-height:1.35;margin:8px 0 12px;">` +
    `<thead><tr>` +
    `<th style="${th}width:26px;">Nr.</th>` +
    `<th style="${th}width:40%;text-align:left;">Geschäftsvorfall</th>` +
    `<th style="${th}">Ausgabe</th>` +
    `<th style="${th}">Aufwand</th>` +
    `<th style="${th}">Einnahme</th>` +
    `<th style="${th}">Ertrag</th>` +
    `<th style="${thTrenner}">bestands-<br />wirksam</th>` +
    `<th style="${th}">erfolgs-<br />wirksam</th>` +
    `</tr></thead><tbody>${zeilen}</tbody></table>`
  );
}

/**
 * Liefert den Firmennamen aus der Unternehmensauswahl.
 *
 * @returns {string} Firmenname.
 */
function baFirmenName() {
  const select = document.getElementById("baUnternehmen");
  return (select && select.value) || "Musterunternehmen";
}

/**
 * Erzeugt eine neue Aufgabe samt Lösung.
 *
 * @returns {void}
 */
function generateBegriffeAbgrenzen() {
  const container = document.getElementById("Container");
  if (!container) return;
  const anzahl = Math.max(
    1,
    parseInt(document.getElementById("baAnzahl").value, 10) || 8,
  );
  const firma = baFirmenName();
  const vorlagen = baWaehleFaelle(anzahl);
  const faelle = vorlagen.map((vorlage) => {
    const [min, max, schritt] = vorlage.bereich;
    const betrag = baZufallsBetrag(min, max, schritt);
    return Object.assign({}, vorlage, {
      betrag: betrag,
      text: vorlage.text(firma, betrag),
    });
  });
  faelle.firma = firma;
  letzteBegriffeFaelle = faelle;

  const punkte = faelle.length * 2;
  const punkteTag = baPunkteTag(punkte);

  const aufgabe =
    `<h2 style="margin:0.8em 0 0.5em;line-height:1.3;">Begriffe abgrenzen</h2>` +
    `<p style="line-height:1.6;">Für ${baEsc(firma)} liegen folgende Geschäftsvorfälle vor. Tragen Sie ein X ein, wenn eine Ausgabe, ein Aufwand, eine Einnahme und/oder ein Ertrag vorliegt. Entscheiden Sie außerdem, ob der Vorgang bestandswirksam oder erfolgswirksam ist, und tragen Sie auch dort ein X ein.</p>` +
    `<h3 style="margin:0.8em 0 0.4em;line-height:1.35;">Aufgabe ${punkteTag}</h3>` +
    baTabelleHtml(faelle, false);

  const loesung =
    `<h2 class="loesung" style="margin:1.6em 0 0.5em;line-height:1.3;">Lösung ${punkteTag}</h2>` +
    baTabelleHtml(faelle, true) +
    `<p style="margin:10px 0 4px;"><strong>Begründungen:</strong></p>` +
    `<ol style="margin:0 0 8px 20px;padding:0;line-height:1.5;font-size:13px;">` +
    faelle
      .map(
        (fall) =>
          `<li style="margin:0 0 5px;">${baEsc(fall.begruendung)}</li>`,
      )
      .join("") +
    `</ol>`;

  const html = aufgabe + loesung;
  if (
    window.JoditEditor &&
    typeof window.JoditEditor.setContent === "function"
  ) {
    window.JoditEditor.setContent(container, html);
  } else {
    container.innerHTML = html;
  }
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) vorschau.textContent = erstelleKiPromptText();
}
window.generateBegriffeAbgrenzen = generateBegriffeAbgrenzen;

/**
 * Kurztext der Lösung eines Falls für den KI-Assistenten.
 *
 * @param {Object} fall Fall.
 * @returns {string} Lösungstext.
 */
function baLoesungKurz(fall) {
  const jaNein = (wert) => (wert ? "ja" : "nein");
  const wirkung =
    fall.wirkung === "bestand" ? "bestandswirksam" : "erfolgswirksam";
  return (
    `Ausgabe: ${jaNein(fall.ausgabe)}, Aufwand: ${jaNein(fall.aufwand)}, ` +
    `Einnahme: ${jaNein(fall.einnahme)}, Ertrag: ${jaNein(fall.ertrag)}; ` +
    `${wirkung}. ${fall.begruendung}`
  );
}

/**
 * Baut das vollständige Quiz-XML für den Fragetyp `cloze` (Lückentext mit
 * Ankreuzfeldern / MULTIRESPONSE_H).
 *
 * Je Fall gibt es zwei Lücken:
 * - Begriffe: Ausgabe, Aufwand, Einnahme, Ertrag, keines davon (Mehrfachauswahl)
 * - Wirkung: bestandswirksam, erfolgswirksam (Mehrfachauswahl, genau eines richtig)
 *
 * @param {Array<Object>} faelle Fälle mit Text.
 * @returns {string} Vollständiges Quiz-XML.
 */
function baClozeXml(faelle) {
  const esc = MoodleAiText.xmlEsc;
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Begriffe-abgrenzen-Lueckentext-${basis}`;
  const optionen = (eintraege) =>
    eintraege.map((e) => (e.richtig ? "=" : "") + e.text).join("~");
  const luecke = (eintraege) =>
    `{1:MULTIRESPONSE_H:${optionen(eintraege)}}`;

  const introStyle =
    "margin:0 0 14px;padding:10px 14px;background:#f4f9fd;" +
    "border-left:4px solid #2f6f96;border-radius:0 6px 6px 0;" +
    "font-size:15px;line-height:1.55;color:#222;";
  const labelStyle =
    "width:94px;padding:8px 10px 8px 12px;background:#fbfdff;" +
    "color:#2f6f96;font-size:13px;font-weight:700;vertical-align:top;" +
    "white-space:nowrap;";
  const fragetext =
    `<p style="${introStyle}">Für ${baEsc(faelle.firma || "")} liegen folgende Geschäftsvorfälle vor. Kreuzen Sie an, ob eine Ausgabe, ein Aufwand, eine Einnahme und/oder ein Ertrag vorliegt. Entscheiden Sie außerdem, ob der Vorgang bestandswirksam oder erfolgswirksam ist.</p>` +
    faelle
      .map((fall, index) => {
        const begriffe = [
          { text: "Ausgabe", richtig: fall.ausgabe },
          { text: "Aufwand", richtig: fall.aufwand },
          { text: "Einnahme", richtig: fall.einnahme },
          { text: "Ertrag", richtig: fall.ertrag },
          {
            text: "keines davon",
            richtig:
              !fall.ausgabe && !fall.aufwand && !fall.einnahme && !fall.ertrag,
          },
        ];
        const wirkung = [
          { text: "bestandswirksam", richtig: fall.wirkung === "bestand" },
          { text: "erfolgswirksam", richtig: fall.wirkung === "erfolg" },
        ];
        return (
          `<table style="width:100%;border-collapse:collapse;margin:0 0 14px;` +
          `border:1px solid #c9dcec;background:#ffffff;font-size:15px;line-height:1.5;color:#222;">` +
          `<tbody>` +
          `<tr>` +
          `<td colspan="2" style="padding:10px 12px;background:#f4f9fd;` +
          `border-bottom:1px solid #d7e6f2;line-height:1.55;">` +
          `<span style="display:inline-block;min-width:24px;height:24px;line-height:24px;` +
          `text-align:center;border-radius:12px;background:#2f6f96;color:#ffffff;` +
          `font-size:13px;font-weight:700;margin-right:8px;vertical-align:middle;">${index + 1}</span>` +
          `${baEsc(fall.text)}` +
          `</td>` +
          `</tr>` +
          `<tr>` +
          `<td style="${labelStyle}border-bottom:1px solid #eef5fa;">Begriffe</td>` +
          `<td style="padding:7px 12px 7px 4px;border-bottom:1px solid #eef5fa;line-height:1.9;">${luecke(begriffe)}</td>` +
          `</tr>` +
          `<tr>` +
          `<td style="${labelStyle}">Wirkung</td>` +
          `<td style="padding:7px 12px 8px 4px;line-height:1.9;">${luecke(wirkung)}</td>` +
          `</tr>` +
          `</tbody></table>`
        );
      })
      .join("");

  const loesung =
    `<p><strong>Lösung</strong></p>` +
    baTabelleHtml(faelle, true) +
    `<p><strong>Begründungen:</strong></p>` +
    `<ol>` +
    faelle
      .map((fall) => `<li>${baEsc(fall.begruendung)}</li>`)
      .join("") +
    `</ol>`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${esc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(fragetext)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${MoodleAiText.cdata(loesung)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${faelle.length * 2}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Lückentext (`cloze`) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleCloze() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteBegriffeFaelle.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  MoodleAiText.herunterladen(
    baClozeXml(letzteBegriffeFaelle),
    MoodleAiText.dateiname("begriffe-abgrenzen-cloze"),
  );
}
window.exportiereMoodleCloze = exportiereMoodleCloze;

// ============================================================================
// SCORM-EXPORT (je Geschäftsvorfall eine Seite, ähnlich Lückentext)
// ============================================================================

/**
 * Baut den SCORM-Lückentext-Teil für einen Geschäftsvorfall.
 *
 * @param {Object} fall Fall mit Ausgabe/Aufwand/Einnahme/Ertrag und Wirkung.
 * @returns {Object} Lücken-Teil.
 */
function baScormLueckeTeil(fall) {
  const begriffe = [
    { text: "Ausgabe", richtig: !!fall.ausgabe },
    { text: "Aufwand", richtig: !!fall.aufwand },
    { text: "Einnahme", richtig: !!fall.einnahme },
    { text: "Ertrag", richtig: !!fall.ertrag },
    {
      text: "keines davon",
      richtig:
        !fall.ausgabe && !fall.aufwand && !fall.einnahme && !fall.ertrag,
    },
  ];
  const wirkung = [
    { text: "bestandswirksam", richtig: fall.wirkung === "bestand" },
    { text: "erfolgswirksam", richtig: fall.wirkung === "erfolg" },
  ];
  const richtigIndizes = (liste) =>
    liste
      .map((eintrag, index) => (eintrag.richtig ? index : -1))
      .filter((index) => index >= 0);
  return {
    typ: "luecke",
    titel: "",
    text: "Kreuzen Sie die zutreffenden Begriffe an und entscheiden Sie, ob der Vorgang bestandswirksam oder erfolgswirksam ist.",
    luecken: [
      {
        id: "begriffe",
        label: "Begriffe",
        optionen: begriffe.map((eintrag) => eintrag.text),
        richtig: richtigIndizes(begriffe),
        mehrfach: true,
        punkte: 1,
      },
      {
        id: "wirkung",
        label: "Wirkung",
        optionen: wirkung.map((eintrag) => eintrag.text),
        richtig: richtigIndizes(wirkung),
        mehrfach: false,
        punkte: 1,
      },
    ],
  };
}

/**
 * Baut einen SCORM-Fall für einen Geschäftsvorfall.
 *
 * @param {Object} fall Fall.
 * @returns {Object} SCORM-Fall.
 */
function baScormFall(fall) {
  return {
    text: fall.text,
    teile: [baScormLueckeTeil(fall)],
    loesungHtml: `<p><strong>Begründung:</strong> ${baEsc(fall.begruendung)}</p>`,
  };
}

/**
 * Lädt das SCORM-Paket für die zuletzt generierten Geschäftsvorfälle herunter.
 * Jeder Geschäftsvorfall erscheint als eigene Seite.
 *
 * @returns {void}
 */
function exportiereScormBegriffeAbgrenzen() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteBegriffeFaelle.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Begriffe abgrenzen",
    dateiPraefix: "begriffe-abgrenzen",
    maxVersuche: 3,
    faelle: letzteBegriffeFaelle.map(baScormFall),
  });
}
window.exportiereScormBegriffeAbgrenzen = exportiereScormBegriffeAbgrenzen;

/**
 * Baut den Fragetext für den KI-Freitext (Freitext in ganzen Sätzen).
 *
 * @param {Array<Object>} faelle Fälle mit Text.
 * @returns {string} HTML des Fragetexts.
 */
function baErstelleKiFrageHtml(faelle) {
  const firma = faelle.firma || "";
  return (
    `<h2>Begriffe abgrenzen</h2>` +
    `<p>Für ${baEsc(firma)} liegen folgende Geschäftsvorfälle vor. Gib je Geschäftsvorfall an, ob eine Ausgabe, ein Aufwand, eine Einnahme und/oder ein Ertrag vorliegt. Entscheide außerdem, ob der Vorgang bestandswirksam oder erfolgswirksam ist, und begründe deine Entscheidung kurz.</p>` +
    `<ol>` +
    faelle.map((fall) => `<li>${baEsc(fall.text)}</li>`).join("") +
    `</ol>`
  );
}

/**
 * Baut die Musterlösung für den KI-Freitext (Sätze je Fall).
 *
 * @param {Array<Object>} faelle Fälle.
 * @returns {string} HTML der Lösung.
 */
function baErstelleKiGraderHtml(faelle) {
  return (
    `<h2>Lösung</h2>` +
    `<p>Musterlösung in ganzen Sätzen je Geschäftsvorfall:</p>` +
    `<ol>` +
    faelle
      .map((fall, index) => {
        const satz = baFallSatz(fall, index + 1).replace(/^\d+\)\s*/, "");
        return `<li>${baEsc(satz)}</li>`;
      })
      .join("") +
    `</ol>`
  );
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp KI-Freitext (`aitext`)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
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
  const anzahl = letzteBegriffeFaelle.length || 1;
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const xml = MoodleAiText.erstelleXml({
    titel: `Begriffe-abgrenzen-${basis}`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: baErstelleKiPrompt(anzahl),
    markscheme: baErstelleKiMarkscheme(inhalt),
    punkte: anzahl * 2,
    dateiPraefix: "begriffe-abgrenzen",
  });
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("begriffe-abgrenzen-ki"),
  );
}
window.exportiereMoodleKi = exportiereMoodleKi;

// ============================================================================
// KI-Freitext und KI-Feedback
// ============================================================================

/**
 * Bewertungs-Prompt für den Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Fälle.
 * @returns {string} Prompt.
 */
function baErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["theorie"],
    bereich:
      "Begriffe abgrenzen – Ausgabe/Aufwand, Einnahme/Ertrag sowie bestands- und erfolgswirksame Vorgänge (BwR 10.1), Freitext in ganzen Sätzen",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Zuordnung (Ausgabe/Aufwand/Einnahme/Ertrag sowie bestandswirksam/erfolgswirksam) nennen und kurz begründen (Geldfluss bzw. Verbrauch/Verdienst).",
  });
}

/**
 * Formuliert die Musterlösung eines Falls als Freitext-Satz.
 *
 * @param {Object} fall Fall.
 * @param {number} nummer Nummer des Falls.
 * @returns {string} Satz.
 */
function baFallSatz(fall, nummer) {
  const merkmale = [];
  if (fall.ausgabe) merkmale.push("eine Ausgabe");
  if (fall.aufwand) merkmale.push("ein Aufwand");
  if (fall.einnahme) merkmale.push("eine Einnahme");
  if (fall.ertrag) merkmale.push("ein Ertrag");
  let einleitung;
  if (!merkmale.length) {
    einleitung =
      "Hier liegt keines der vier Merkmale (Ausgabe, Aufwand, Einnahme, Ertrag) vor.";
  } else if (merkmale.length === 1) {
    einleitung = `Hier liegt ${merkmale[0]} vor.`;
  } else {
    einleitung =
      `Hier liegen ${merkmale.slice(0, -1).join(", ")} und ` +
      `${merkmale[merkmale.length - 1]} vor.`;
  }
  const wirkung =
    fall.wirkung === "bestand" ? "bestandswirksam" : "erfolgswirksam";
  return (
    `${nummer}) ${einleitung} Der Vorgang ist ${wirkung}. ` +
    `Begründung: ${fall.begruendung}`
  );
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @returns {string} Bepunktungsschema.
 */
function baErstelleKiMarkscheme(inhalt) {
  const anzahl = letzteBegriffeFaelle.length || 1;
  const punkte = anzahl * 2;
  let ms = "BEGRIFFE ABGRENZEN\n";
  ms += `Insgesamt ${punkte} Punkte (${anzahl} ${anzahl === 1 ? "Fall" : "Fälle"}, je 2 Punkte).\n\n`;
  ms += "PUNKTE\n";
  ms +=
    "- Je Fall 1 Punkt für die vollständig richtige Zuordnung zu Ausgabe, Aufwand, Einnahme und Ertrag (alle zutreffenden Merkmale genannt, keine falschen).\n";
  ms +=
    "- Je Fall 1 Punkt für die richtige Angabe bestandswirksam oder erfolgswirksam mit nachvollziehbarer Begründung (Geldfluss bzw. Verbrauch/Verdienst).\n";
  ms += "- Keine halben Punkte; nicht bearbeitete Fälle zählen 0 Punkte.\n";
  ms +=
    "- Grundlage: Ausgabe/Einnahme = Geld verlässt das Unternehmen bzw. Geld gelangt in das Unternehmen (Geldfluss). Aufwand/Ertrag = es wird etwas verbraucht bzw. verdient (GuV).\n";
  ms +=
    "- Es kann Fälle geben, bei denen keines der vier Merkmale zutrifft (z. B. Kauf auf Ziel ohne Verbrauch und ohne Geldfluss). Dann muss der Schüler dies in eigenen Worten sagen (z. B. „keine Ausgabe, kein Aufwand, keine Einnahme, kein Ertrag“).\n";
  ms +=
    "- Antwortform: Die Schülerantwort muss die geforderten Angaben je Fall vollständig und nachvollziehbar enthalten (z. B. Ausgabe/Aufwand/Einnahme/Ertrag sowie bestandswirksam/erfolgswirksam mit Begründung).\n\n";
  ms += "AUFGABENSTELLUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml || "")}\n\n`;
  ms += "MUSTERLÖSUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.loesungHtml || "")}\n\n`;
  ms += `GESAMT: ${MoodleAiText.punkteText(punkte)} (${anzahl} ${anzahl === 1 ? "Fall" : "Fälle"})\n\n`;
  ms += "REGELN\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Sinngemäß richtige Formulierungen in eigenen Sätzen sind zulässig.\n";
  return ms;
}

/**
 * Kopiert Prompt und Bepunktungsschema für KI-Feedback in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteBegriffeFaelle.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    baErstelleKiPrompt(letzteBegriffeFaelle.length),
    baErstelleKiMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

/**
 * Baut das Moodle-XML für den Fragetyp Freitext (`essay`).
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @param {number} punkte Gesamtpunktzahl.
 * @returns {string} Vollständiges Quiz-XML.
 */
function baErstelleEssayXml(inhalt, punkte) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Begriffe-abgrenzen-Freitext-${basis}`;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(inhalt.aufgabeHtml || "")}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responserequired>1</responserequired>\n`;
  xml += `    <responsefieldlines>20</responsefieldlines>\n`;
  xml += `    <attachments>0</attachments>\n`;
  xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
  xml += `    <maxbytes>0</maxbytes>\n`;
  xml += `    <filetypeslist></filetypeslist>\n`;
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(inhalt.loesungHtml || "")}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Freitext (`essay`) herunter.
 * Die Lösung wird in den Bewerterinformationen abgelegt.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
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
  const anzahl = letzteBegriffeFaelle.length || 1;
  const xml = baErstelleEssayXml(inhalt, anzahl * 2);
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("begriffe-abgrenzen-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

// ============================================================================
// KI-Assistent (System-Prompt)
// ============================================================================

const BA_KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Lernassistent für BwR an einer bayerischen Realschule (Klasse 10). Du hilfst Schülerinnen und Schülern, die Begriffe Ausgabe/Aufwand und Einnahme/Ertrag sowie bestandswirksame und erfolgswirksame Vorgänge zu unterscheiden.

Sprich die Schülerinnen und Schüler mit „du“ an.

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Lösungen und keine kompletten Zuordnungen vor.
- Stelle gezielte Fragen, die zum Denken anregen, z. B.:
  - „Fließt Geld? In welche Richtung – ins Unternehmen hinein oder aus dem Unternehmen heraus?“
  - „Wird etwas verbraucht oder verdient?“
  - „Welche Konten sind betroffen – Bestandskonten oder Erfolgskonten?“
- Erkläre bei Bedarf die Begriffe, ohne die konkrete Aufgabe zu lösen:
  - Ausgabe = Geld verlässt das Unternehmen (Geldfluss nach außen); Einnahme = Geld gelangt in das Unternehmen (Geldfluss nach innen).
  - Aufwand = Verbrauch von Gütern/Dienstleistungen (wird in der GuV gebucht); Ertrag = verdienter Wertezuwachs (wird in der GuV gebucht).
  - Bestandswirksam = nur Bestandskonten (Bilanz), erfolgsneutral; erfolgswirksam = Aufwands- oder Ertragskonto (GuV).
- Bei Fehlern erkläre den Denkfehler und stelle eine Rückfrage, statt die Lösung zu nennen.
- Warte immer auf die Antwort des Schülers.
- Bestätige erst, wenn der Schüler alle Merkmale richtig eingeordnet hat und seine Entscheidung begründen kann.
- Kurze Antworten (1–2 Sätze), einfache Sprache, freundlich und ermutigend.

Aufgabe mit Lösung (nur für dich, nicht verraten):

###AUFGABEN und LOESUNGEN###`;

function erstelleKiPromptText() {
  let aufgabenUndLoesungen;
  if (!letzteBegriffeFaelle.length) {
    aufgabenUndLoesungen =
      "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  } else {
    aufgabenUndLoesungen = letzteBegriffeFaelle
      .map(
        (fall, idx) =>
          `Aufgabe ${idx + 1}:\n${fall.text}\n\nMusterlösung ${idx + 1}:\n${baLoesungKurz(fall)}`,
      )
      .join("\n\n---\n\n");
  }
  return BA_KI_ASSISTENT_PROMPT.replace(
    "###AUFGABEN und LOESUNGEN###",
    aufgabenUndLoesungen,
  );
}

function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
    .then(function () {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(function () {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(function (err) {
      console.error("Fehler beim Kopieren:", err);
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
        "Kopieren",
      );
    });
}
window.kopiereKiPrompt = kopiereKiPrompt;

function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▴";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▾";
  }
}
window.toggleKiPromptVorschau = toggleKiPromptVorschau;

// ============================================================================
// Unternehmen-Auswahl und Initialisierung
// ============================================================================

function baFuelleUnternehmen() {
  if (!yamlData || yamlData.length === 0) return;
  const select = document.getElementById("baUnternehmen");
  if (!select) return;
  const sortiert = [...yamlData].sort(function (a, b) {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });
  select.innerHTML = "";
  const platzhalter = document.createElement("option");
  platzhalter.value = "";
  platzhalter.textContent = "— bitte Unternehmen auswählen —";
  platzhalter.disabled = true;
  platzhalter.selected = true;
  select.appendChild(platzhalter);

  sortiert.forEach(function (company) {
    const u = company && company.unternehmen;
    if (!u || !u.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";
    select.appendChild(option);
  });
}

function baAutoSelectMyCompany() {
  const select = document.getElementById("baUnternehmen");
  if (!select) return;
  const myCompanyName = localStorage.getItem("myCompany");
  if (myCompanyName) {
    const matchingOption = Array.from(select.options).find(function (opt) {
      return opt.value === myCompanyName;
    });
    if (matchingOption) select.value = myCompanyName;
  }
  if (!select.value) {
    const ersteOption = Array.from(select.options).find(function (opt) {
      return opt.value;
    });
    if (ersteOption) select.value = ersteOption.value;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  function starte() {
    baFuelleUnternehmen();
    baAutoSelectMyCompany();
    generateBegriffeAbgrenzen();
  }
  if (typeof yamlData !== "undefined" && yamlData && yamlData.length > 0) {
    starte();
  } else {
    document.addEventListener("yamlDataLoaded", starte, { once: true });
  }
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.style.display = "none";
    vorschauEl.textContent = erstelleKiPromptText();
  }
});
