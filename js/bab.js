/**
 * @file Generates the BAB (production overhead allocation) table for a cost
 * allocation example and injects it into the page.
 *
 * Computes random base cost amounts, distributes overhead costs across
 * internal cost centers (material, production, administration, sales) and
 * calculates overhead allocation rates.
 *
 * Depends on: `document` and an element with id `babBody`.
 * Used by: pages that display the BAB widget (e.g. lb10-3-betriebsabrechnungsbogen.html).
 */

/**
 * Formats a numeric value as German-style Euro (2 decimals) with a trailing
 * currency sign.
 *
 * @param {number} val Amount to format.
 * @returns {string} Formatted amount like `12,34 €`.
 */
function formatEuro(val) {
  return (
    val.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

/**
 * Formats a numeric percentage value as an integer percentage with a `%`
 * suffix.
 *
 * @param {number} val Percentage value.
 * @returns {string} Formatted percentage like `15 %`.
 */
function formatPercent(val) {
  return val.toFixed(0) + " %";
}

/**
 * Returns a random number rounded to the nearest 20 within `[min, max)`.
 *
 * @param {number} min Lower bound (inclusive).
 * @param {number} max Upper bound (exclusive).
 * @returns {number} Random rounded value (step size 20).
 */
function randRange(min, max) {
  return Math.round((Math.random() * (max - min) + min) / 20) * 20;
}

/** Zuletzt erzeugte BAB-Daten (für Umschalten zwischen Lang- und Kurzform). */
let babDaten = null;
/** `true`, wenn die Kurzform angezeigt wird. */
let babKurzform = false;

/**
 * Erzeugt die einzelnen Kostenarten-Zeilen aus den Zufallswerten.
 *
 * @returns {Array<{name: string, verteilung: string, basis: number, material: number, fertigung: number, verwaltung: number, vertrieb: number}>}
 *   Berechnete Zeilen.
 */
function babErzeugeZeilen() {
  const kostenarten = [
    {
      name: "Hilfsstoffe",
      verteilung: "Belege",
      basis: randRange(15000, 35000),
    },
    {
      name: "Betriebsstoffe",
      verteilung: "Belege",
      basis: randRange(8000, 18000),
    },
    {
      name: "Mietaufwendungen",
      verteilung: "Fläche",
      basis: randRange(8000, 12000),
    },
    { name: "Gehälter", verteilung: "Köpfe", basis: randRange(80000, 150000) },
    {
      name: "Sozialkosten",
      verteilung: "Köpfe",
      basis: randRange(25000, 45000),
    },
    { name: "Stromkosten", verteilung: "kWh", basis: randRange(6000, 12000) },
    {
      name: "Versicherungen",
      verteilung: "Prozentsätze",
      basis: randRange(4000, 8000),
    },
    {
      name: "Kalk. Abschreibung",
      verteilung: "Wert Sachanlagen",
      basis: randRange(15000, 25000),
    },
    {
      name: "Kalk. Unternehmerlohn",
      verteilung: "Prozentsätze",
      basis: randRange(20000, 30000),
    },
  ];

  // Distribution key (causality-based). Not all costs are allocated to every
  // location/department.
  const verteilungen = {
    // Helpers: only material & production (no administration/sales)
    Belege: { material: 0.04, fertigung: 0.96, verwaltung: 0, vertrieb: 0 },
    // Rent: material, production and sales (no administration in the example).
    Fläche: { material: 0.12, fertigung: 0.7, verwaltung: 0, vertrieb: 0.18 },
    // Salaries & social costs: all departments.
    Köpfe: {
      material: 0.08,
      fertigung: 0.62,
      verwaltung: 0.15,
      vertrieb: 0.15,
    },
    // Electricity: mainly production, some share for other departments.
    kWh: { material: 0.05, fertigung: 0.8, verwaltung: 0.05, vertrieb: 0.1 },
    // Imputed costs: all departments.
    Prozentsätze: {
      material: 0.1,
      fertigung: 0.5,
      verwaltung: 0.25,
      vertrieb: 0.15,
    },
    // Depreciation: mainly production.
    "Wert Sachanlagen": {
      material: 0.06,
      fertigung: 0.69,
      verwaltung: 0.11,
      vertrieb: 0.14,
    },
  };

  return kostenarten.map((kostenart) => {
    const verteilung = verteilungen[kostenart.verteilung];
    return {
      name: kostenart.name,
      verteilung: kostenart.verteilung,
      basis: kostenart.basis,
      material:
        Math.round((kostenart.basis * verteilung.material) / 20) * 20,
      fertigung:
        Math.round((kostenart.basis * verteilung.fertigung) / 20) * 20,
      verwaltung:
        Math.round((kostenart.basis * verteilung.verwaltung) / 20) * 20,
      vertrieb:
        Math.round((kostenart.basis * verteilung.vertrieb) / 20) * 20,
    };
  });
}

/**
 * Baut das HTML für eine Kostenarten-Zeile.
 *
 * @param {{name: string, verteilung: string, basis: number, material: number, fertigung: number, verwaltung: number, vertrieb: number}} zeile
 *   Zeilendaten.
 * @returns {string} HTML-Tabellenzeile.
 */
function babZeileHtml(zeile) {
  return `
          <tr>
            <td style="border: 1px solid #ccc;">${zeile.name}</td>
            <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(zeile.basis)}</td>
            <td style="border: 1px solid #ccc;text-align: center">${zeile.verteilung}</td>
            <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${zeile.material > 0 ? formatEuro(zeile.material) : "-"}</td>
            <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${zeile.fertigung > 0 ? formatEuro(zeile.fertigung) : "-"}</td>
            <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${zeile.verwaltung > 0 ? formatEuro(zeile.verwaltung) : "-"}</td>
            <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${zeile.vertrieb > 0 ? formatEuro(zeile.vertrieb) : "-"}</td>
          </tr>
        `;
}

/**
 * Schreibt den BAB (Lang- oder Kurzform) aus den zuletzt erzeugten Daten in
 * `#babBody`.
 *
 * @returns {void}
 */
function renderBAB() {
  if (!babDaten) return;

  const { zeilen, summen, gesamtKosten, zgMaterial, zgFertigung } = babDaten;
  let html = "";

  if (babKurzform) {
    // Kurzform: die Kostenarten von Hilfsstoffe bis Versicherungen werden
    // durch eine Zeile mit „...“ in jeder Spalte ersetzt.
    html += `
          <tr>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
            <td style="border: 1px solid #ccc;text-align: center">...</td>
          </tr>
        `;
    zeilen.slice(7).forEach((zeile) => {
      html += babZeileHtml(zeile);
    });
  } else {
    zeilen.forEach((zeile) => {
      html += babZeileHtml(zeile);
    });
  }

  // Summe der Gemeinkosten.
  html += `
        <tr style="font-weight: bold;">
          <td style="border: 1px solid #ccc">Summe der Gemeinkosten</td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(gesamtKosten)}</td>
          <td></td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(summen.material)}</td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(summen.fertigung)}</td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(summen.verwaltung)}</td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px">${formatEuro(summen.vertrieb)}</td>
        </tr>
      `;

  // Zuschlagsgrundlage.
  html += `
        <tr style="font-weight: bold;">
          <td style="border: 1px solid #ccc" colspan="3" class="center"><b>Zuschlagsgrundlage</b></td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px"><b>${formatEuro(zgMaterial)}</b></td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px"><b>${formatEuro(zgFertigung)}</b></td>
          <td colspan="2"></td>
        </tr>
      `;

  // Zuschlagssätze.
  const zsMaterial = (summen.material / zgMaterial) * 100;
  const zsFertigung = (summen.fertigung / zgFertigung) * 100;
  html += `
        <tr style="font-weight: bold;">
          <td colspan="3" class="center"><b>Zuschlagssatz</b></td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px"><b>${formatPercent(zsMaterial)}</b></td>
          <td style="border: 1px solid #ccc;text-align: right;padding-right: 6px"><b>${formatPercent(zsFertigung)}</b></td>
          <td colspan="2"></td>
        </tr>
      `;

  document.querySelectorAll('[id="babBody"]').forEach((tbody) => {
    tbody.innerHTML = html;
  });

  babSyncEditor();
}

/**
 * Synchronisiert den sichtbaren Jodit-Editor mit dem Inhalt des Containers.
 *
 * @returns {void}
 */
function babSyncEditor() {
  const container = document.getElementById("Container");
  if (container && window.JoditEditor && container._jodit) {
    window.JoditEditor.setContent(container, container.innerHTML);
  }
}

/**
 * Erzeugt einen neuen BAB mit Zufallswerten und zeigt ihn an.
 *
 * @returns {void}
 */
function generateBAB() {
  const zeilen = babErzeugeZeilen();
  const summen = { material: 0, fertigung: 0, verwaltung: 0, vertrieb: 0 };
  zeilen.forEach((z) => {
    summen.material += z.material;
    summen.fertigung += z.fertigung;
    summen.verwaltung += z.verwaltung;
    summen.vertrieb += z.vertrieb;
  });

  babDaten = {
    zeilen,
    summen,
    gesamtKosten:
      summen.material + summen.fertigung + summen.verwaltung + summen.vertrieb,
    zgMaterial: randRange(120000, 180000),
    zgFertigung: randRange(100000, 180000),
  };

  renderBAB();
}

// ============================================================================
// Wahr/Falsch-Aussagen zum BAB
// ============================================================================

/** Aussagenpool für die Wahr/Falsch-Aufgaben (mind. je eine wahre und falsche). */
const BAB_AUSSAGEN = [
  {
    text: "Der BAB dient der verursachungsgerechten Verteilung der Gemeinkosten auf die einzelnen Kostenstellen.",
    richtig: true,
  },
  {
    text: "Die betrieblichen Steuern werden direkt den einzelnen Kostenstellen zugerechnet.",
    richtig: false,
  },
  {
    text: "Dem kalkulatorischen Unternehmerlohn steht kein Wert in der Geschäftsbuchführung (Rechnungskreis I) gegenüber.",
    richtig: true,
  },
  {
    text: "Einzelkosten werden direkt auf die Kostenträger verrechnet und nicht über den BAB verteilt.",
    richtig: true,
  },
  {
    text: "Die Summe der im BAB auf die Kostenstellen verteilten Gemeinkosten entspricht der Summe der Gemeinkosten aus der Kostenartenrechnung.",
    richtig: true,
  },
  {
    text: "Zuschlagssätze geben an, wie viel Prozent der Zuschlagsgrundlage als Gemeinkosten auf die Kostenstelle entfallen.",
    richtig: true,
  },
  {
    text: "Der BAB ist Teil der Kostenstellenrechnung innerhalb der Kosten- und Leistungsrechnung.",
    richtig: true,
  },
  {
    text: "Kalkulatorische Abschreibungen werden im BAB als Gemeinkosten auf die Kostenstellen verteilt.",
    richtig: true,
  },
  {
    text: "Sozialkosten können mit der Verteilungsgrundlage „Köpfe“ auf die Kostenstellen verteilt werden.",
    richtig: true,
  },
  {
    text: "Hilfsstoffe und Betriebsstoffe werden im BAB in der Regel als Gemeinkosten verteilt.",
    richtig: true,
  },
  {
    text: "Die Verteilungsgrundlage soll einen ursächlichen Zusammenhang mit der Entstehung der Gemeinkosten haben.",
    richtig: true,
  },
  {
    text: "Gehälter werden im BAB anhand der Beschäftigtenzahl (Köpfe) auf die Kostenstellen verteilt.",
    richtig: true,
  },
  {
    text: "Stromkosten können anhand des gemessenen Verbrauchs in kWh auf die Kostenstellen verteilt werden.",
    richtig: true,
  },
  {
    text: "Die Gemeinkosten werden über die Zuschlagssätze des BAB auf die Kostenträger weiterverrechnet.",
    richtig: true,
  },
  {
    text: "Mietaufwendungen können anhand der Fläche auf die Kostenstellen verteilt werden.",
    richtig: true,
  },
  {
    text: "Kalkulatorische Abschreibungen können anhand des Werts der Sachanlagen auf die Kostenstellen verteilt werden.",
    richtig: true,
  },
  {
    text: "Der BAB dient dazu, die Einzelkosten auf die Kostenträger zu verteilen.",
    richtig: false,
  },
  {
    text: "Kalkulatorischer Unternehmerlohn wird als Einzelkosten direkt den Kostenträgern zugerechnet.",
    richtig: false,
  },
  {
    text: "Die Summe der Zuschlagssätze im BAB beträgt immer 100 %.",
    richtig: false,
  },
  {
    text: "Gehälter sind Einzelkosten und werden direkt auf die Kostenträger verrechnet.",
    richtig: false,
  },
  {
    text: "Sozialkosten werden im BAB nach dem Stromverbrauch in kWh verteilt.",
    richtig: false,
  },
  {
    text: "Im BAB werden Einzelkosten und Gemeinkosten gemeinsam auf die Kostenstellen verteilt.",
    richtig: false,
  },
  {
    text: "Kalkulatorische Abschreibungen sind in der Geschäftsbuchführung (Rechnungskreis I) in gleicher Höhe als Aufwand enthalten.",
    richtig: false,
  },
  {
    text: "Die Verteilung der Gemeinkosten im BAB erfolgt immer zu gleichen Teilen auf alle Kostenstellen.",
    richtig: false,
  },
  {
    text: "Versicherungsbeiträge werden im BAB immer nach dem Stromverbrauch verteilt.",
    richtig: false,
  },
  {
    text: "Je höher die Zuschlagsgrundlage bei gleichbleibenden Gemeinkosten ist, desto höher ist der Zuschlagssatz.",
    richtig: false,
  },
  {
    text: "Die Verteilungsgrundlage für Mietaufwendungen ist immer die Anzahl der Beschäftigten.",
    richtig: false,
  },
  {
    text: "Die Summe der im BAB verteilten Gemeinkosten ist größer als die Summe der Gemeinkosten in der Kostenartenrechnung, da die Zuschlagssätze hinzukommen.",
    richtig: false,
  },
  {
    text: "Der BAB zeigt den Gewinn bzw. Verlust des Unternehmens.",
    richtig: false,
  },
  {
    text: "Kalkulatorische Kosten werden im Rechnungskreis I als Aufwand gebucht.",
    richtig: false,
  },
];

/**
 * Mischt ein Array zufällig (Fisher-Yates-Verfahren).
 *
 * @param {Array} liste Zu mischende Liste.
 * @returns {Array} Gemischte Kopie.
 */
function babMische(liste) {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/**
 * Zieht `anzahl` verschiedene Einträge zufällig aus einer Liste.
 *
 * @param {Array} liste Quelle.
 * @param {number} anzahl Anzahl der Einträge.
 * @returns {Array} Zufällige Auswahl.
 */
function babZufallsAuswahl(liste, anzahl) {
  return babMische(liste).slice(0, anzahl);
}

/**
 * Wählt drei verschiedene Aussagen aus, sodass mindestens eine richtig und
 * mindestens eine falsch ist.
 *
 * @returns {Array<{text: string, richtig: boolean}>} Drei Aussagen in
 *   zufälliger Reihenfolge (A bis C).
 */
function babWaehleAussagen() {
  const wahre = BAB_AUSSAGEN.filter((a) => a.richtig);
  const falsche = BAB_AUSSAGEN.filter((a) => !a.richtig);
  const anzahlWahr = Math.random() < 0.5 ? 1 : 2;
  const anzahlFalsch = 3 - anzahlWahr;
  const auswahl = [
    ...babZufallsAuswahl(wahre, anzahlWahr),
    ...babZufallsAuswahl(falsche, anzahlFalsch),
  ];
  return babMische(auswahl);
}

/**
 * Erzeugt eine Aufgabe mit drei Wahr/Falsch-Aussagen (A bis C) und Lösung und
 * schreibt sie in `#ContainerAussagen`.
 *
 * @returns {void}
 */
function generateBABAussagen() {
  const aussagen = babWaehleAussagen();
  letzteBABAussagen = aussagen;
  const buchstaben = ["A", "B", "C"];

  const kasten =
    '<span style="display:inline-block;width:14px;height:14px;border:1px solid #555;vertical-align:middle;"></span>';

  const tabellenKopf = `<thead>
              <tr style="background-color:#ccc">
                <th style="border:1px solid #ddd;padding:4px 6px;text-align:left">Aussage</th>
                <th style="border:1px solid #ddd;padding:4px 6px;width:70px">richtig</th>
                <th style="border:1px solid #ddd;padding:4px 6px;width:70px">falsch</th>
              </tr>
            </thead>`;

  const zeileHtml = (aussage, index, mitLoesung) => {
    const richtigZelle = mitLoesung
      ? aussage.richtig
        ? "<strong>X</strong>"
        : ""
      : kasten;
    const falschZelle = mitLoesung
      ? !aussage.richtig
        ? "<strong>X</strong>"
        : ""
      : kasten;
    return `
              <tr>
                <td style="border:1px solid #ccc;padding:4px 6px"><strong>${buchstaben[index]}</strong> ${aussage.text}</td>
                <td style="border:1px solid #ccc;text-align:center">${richtigZelle}</td>
                <td style="border:1px solid #ccc;text-align:center">${falschZelle}</td>
              </tr>`;
  };

  const tabelleStil =
    "border-collapse:collapse;width:100%;background-color:#fff;font-family:calibri;";

  let html = `<h2>Aufgabe</h2>`;
  html += `<p>Geben Sie auf dem Lösungsblatt unter Angabe des Kennbuchstabens an, ob die Aussagen A bis C zum Betriebsabrechnungsbogen richtig oder falsch sind.</p>`;
  html += `<table style="${tabelleStil}">${tabellenKopf}<tbody>`;
  aussagen.forEach((aussage, index) => {
    html += zeileHtml(aussage, index, false);
  });
  html += `</tbody></table>`;

  html += `<h2 class="loesung">Lösung</h2>`;
  html += `<table style="${tabelleStil}">${tabellenKopf}<tbody>`;
  aussagen.forEach((aussage, index) => {
    html += zeileHtml(aussage, index, true);
  });
  html += `</tbody></table>`;

  const bloecke = document.querySelectorAll('[id="babAussagenBlock"]');
  if (!bloecke.length) return;
  bloecke.forEach((block) => {
    block.innerHTML = html;
  });
  babSyncEditor();
}

// ============================================================================
// BYCS-EXPORT: MOODLE-FRAGETYP ZUORDNUNG (WAHR/FALSCH)
// ============================================================================

/** Aussagen der aktuell angezeigten Aufgabe (für den Export). */
let letzteBABAussagen = [];

const MOODLE_BAB_PRAEFIX = "BAB-01#T";
const MOODLE_BAB_TITELENDE = "meinBwR-BAB-Zuordnung";
const MOODLE_BAB_ANWEISUNG =
  "<strong>Arbeitsauftrag:</strong> Geben Sie an, ob die folgenden Aussagen " +
  "zum Betriebsabrechnungsbogen <strong>wahr</strong> oder " +
  "<strong>falsch</strong> sind.";

/**
 * Escapes a value for XML text nodes.
 *
 * @param {any} s Wert.
 * @returns {string} Escapeter Text.
 */
function babEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Wraps a value in a CDATA section.
 *
 * @param {any} s Wert.
 * @returns {string} CDATA-Block.
 */
function babCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function babIdBasis() {
  const SCHLUESSEL = "moodleBabLetzteIdSekunde";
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

/**
 * Startet den Download einer XML-Datei.
 *
 * @param {string} xml XML-Inhalt.
 * @param {string} dateiname Dateiname.
 * @returns {void}
 */
function babLadeXml(xml, dateiname) {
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
 * Baut einen Dateinamen mit Zeitstempel.
 *
 * @param {string} thema Kurzname des Themas.
 * @returns {string} Dateiname.
 */
function babDateiname(thema) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `quiz-${thema}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
}

/**
 * Baut das Moodle-XML der Zuordnungsfrage (wahr/falsch).
 *
 * @param {Array<{text: string, richtig: boolean}>} aufgaben Aussagen.
 * @returns {string} Vollständiges Quiz-XML.
 */
function babBaueMatchingXml(aufgaben) {
  const punkte = aufgaben.length;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  const titel = `${MOODLE_BAB_PRAEFIX}${babIdBasis()}${MOODLE_BAB_TITELENDE}`;
  xml += `    <name>\n      <text>${babEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${babCdata(`<p>${MOODLE_BAB_ANWEISUNG}</p>`)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${babCdata("<p>Die Zuordnung ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${babCdata("<p>Die Zuordnung ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${babCdata("<p>Die Zuordnung ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;

  const hinweisStil =
    "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
  [
    `<div style="${hinweisStil}"><strong>❌ Leider falsch!</strong></div>`,
    `<div style="${hinweisStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
  ].forEach((h) => {
    xml += `    <hint format="html">\n      <text>${babCdata(h)}</text>\n    </hint>\n`;
  });

  aufgaben.forEach(({ text, richtig }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${babCdata(`<p>${babEsc(text)}</p>`)}</text>\n`;
    xml += `      <answer>\n        <text>${babEsc(richtig ? "wahr" : "falsch")}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });

  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuellen Aussagen als Moodle-Fragetyp `matching` (Zuordnung)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (!Array.isArray(letzteBABAussagen) || !letzteBABAussagen.length) {
    if (typeof zeigeModal === "function") {
      zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    }
    return;
  }
  babLadeXml(
    babBaueMatchingXml(letzteBABAussagen),
    babDateiname("bab-zuordnung"),
  );
}

window.exportiereMoodle = exportiereMoodle;

/**
 * Erzeugt eine neue Seite mit BAB und Wahr/Falsch-Aussagen.
 *
 * @returns {void}
 */
function generateBABSeite() {
  generateBAB();
  generateBABAussagen();
}

// Create a BAB automatically when the page loads.
document.addEventListener("DOMContentLoaded", function () {
  const kurzformCheckbox = document.getElementById("babKurzform");
  if (kurzformCheckbox) {
    babKurzform = kurzformCheckbox.checked;
    kurzformCheckbox.addEventListener("change", function () {
      babKurzform = kurzformCheckbox.checked;
      renderBAB();
    });
  }
  generateBABSeite();
});
