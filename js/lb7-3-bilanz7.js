/**
 * @file Bilanz 7 – Eröffnungsbilanz mit Zufallszahlen.
 *
 * Zwei Aufgabentypen:
 * - „Bilanz (ohne Aufgabe)“: Die Bilanz zeigt alle Werte einschließlich
 *   Eigenkapital.
 * - „Bilanz (Berechnung)“: Das Eigenkapital ist ausgeblendet. Dazu kommen die
 *   Aufgabenstellung (Anlagevermögen, Eigenkapital und Fremdkapital berechnen),
 *   die Lösung mit 3 Punkten und der Export für ByCS (Lückentext, KI-Freitext,
 *   KI-Feedback).
 */

// ============================================================================
// BILANZPOSTEN
// ============================================================================

const BILANZ7_AKTIVA = [
  { id: "value-GR", label: "Grundstücke", min: 200000, max: 550000 },
  {
    id: "value-BVG",
    label: "Betriebs- und Verwaltungsgebäude",
    min: 500000,
    max: 2000000,
  },
  { id: "value-MA", label: "Maschinen und Anlagen", min: 10000, max: 200000 },
  { id: "value-FP", label: "Fuhrpark", min: 10000, max: 100000 },
  { id: "value-BM", label: "Büromaschinen", min: 5000, max: 20000 },
  {
    id: "value-BGA",
    label: "Büromöbel- und Geschäftsausstattung",
    min: 10000,
    max: 50000,
  },
];

const BILANZ7_UMLAUF = [
  { id: "value-VORR", label: "Vorräte", min: 20000, max: 100000 },
  { id: "value-FO", label: "Forderungen an Kunden", min: 2000, max: 300000 },
  { id: "value-BK", label: "Bank", min: 40000, max: 400000 },
  { id: "value-KA", label: "Kasse", min: 1000, max: 15000 },
];

const BILANZ7_FREMD = [
  {
    id: "value-LBKV",
    label: "Langfristige Bankverbindlichkeiten",
    min: 50000,
    max: 200000,
  },
  {
    id: "value-KBKV",
    label: "Kurzfristige Bankverbindlichkeiten",
    min: 1000,
    max: 50000,
  },
  {
    id: "value-VE",
    label: "Verbindlichkeiten a. LL.",
    min: 5000,
    max: 50000,
  },
];

/** Punktzahl der Berechnungsaufgabe (1 Punkt je gesuchter Größe). */
const BILANZ7_PUNKTE = 3;

/** Fragetitel-Präfix nach dem Muster `<Kapitel>-<Nr>#T<id><Thema>`. */
const BILANZ7_MOODLE_PRAEFIX = "7.3-08#T";
const BILANZ7_MOODLE_TITELENDE = "meinBwR-Berechnen";

/** Zuletzt erzeugte Bilanz (Werte und Summen). */
let bilanz7Stand = null;
let letzteBilanz7TabelleHtml = "";

// ============================================================================
// HILFSFUNKTIONEN
// ============================================================================

/**
 * Erzeugt einen Zufallswert im Bereich, auf 5.000 € aufgerundet.
 *
 * @param {number} min Untergrenze.
 * @param {number} max Obergrenze.
 * @returns {number} Zufallswert.
 */
function bilanz7Zufallswert(min, max) {
  const roh = Math.ceil(Math.random() * (max - min + 1)) + min;
  return Math.ceil(roh / 5000) * 5000;
}

/**
 * Summiert die Beträge einer Postenliste.
 *
 * @param {Array<{wert: number}>} posten Posten mit Betrag.
 * @returns {number} Summe.
 */
function bilanz7Summe(posten) {
  return posten.reduce((summe, postenEintrag) => summe + postenEintrag.wert, 0);
}

/**
 * Formatiert einen Betrag ohne Eurozeichen (die Tabelle nennt „(in €)“).
 *
 * @param {number} n Betrag.
 * @returns {string} Betrag wie „350.000,00“.
 */
function bilanz7Betrag(n) {
  return formatBetrag(n);
}

/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function bilanz7PunkteTag(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

/**
 * Liefert das Jahr der Eröffnungsbilanz.
 *
 * @returns {number} Aktuelles Jahr.
 */
function bilanz7Jahr() {
  return new Date().getFullYear();
}

/**
 * Liest den gewählten Aufgabentyp aus dem Dropdown.
 *
 * @returns {"bilanz"|"berechnung"} Aufgabentyp.
 */
function bilanz7Typ() {
  const select = document.getElementById("bilanz7Typ");
  return select && select.value === "berechnung" ? "berechnung" : "bilanz";
}

/**
 * Liest den Firmennamen aus der Unternehmensauswahl.
 *
 * @returns {string} Firmenname oder „Modellunternehmen“.
 */
function bilanz7FirmenName() {
  const select = document.getElementById("bilanz7Kunde");
  const name = select && select.value ? select.value.trim() : "";
  return name || "Modellunternehmen";
}

/**
 * Baut die Aufgabenstellung der Berechnungsaufgabe.
 *
 * @param {string} name Firmenname.
 * @returns {string} Aufgabentext.
 */
function bilanz7AuftragText(name) {
  return (
    `Es liegt dir die Eröffnungsbilanz von „${name}“ vor. Berechne die Höhe ` +
    "des Anlagevermögens, des Eigenkapitals und des Fremdkapitals."
  );
}

/**
 * Baut die drei Rechenwege als Text.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {{av: string, ek: string, fk: string}} Rechenwege.
 */
function bilanz7Rechenwege(stand) {
  /** Formatiert einen Betrag für die Rechenwege. */
  const betrag = (n) => bilanz7Betrag(n);
  const av =
    stand.av.map((posten) => betrag(posten.wert)).join(" + ") +
    " = " +
    betrag(stand.avSumme);
  const fk =
    stand.fk.map((posten) => betrag(posten.wert)).join(" + ") +
    " = " +
    betrag(stand.fkSumme);
  const ekTeile = stand.fk
    .slice()
    .reverse()
    .map((posten) => "\u2212 " + betrag(posten.wert));
  const ek =
    [betrag(stand.bilanzsumme)].concat(ekTeile).join(" ") +
    " = " +
    betrag(stand.ek);
  return { av: av, ek: ek, fk: fk };
}

/**
 * Baut die Lösungsanzeige unter der Bilanz.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} HTML der Lösung.
 */
function bilanz7LoesungHtml(stand) {
  const wege = bilanz7Rechenwege(stand);
  /** Erzeugt eine Lösungszeile im Monospace-Stil. */
  const zeile = (text) =>
    `<p style="font-family:'Courier New',monospace; font-size:0.95em; margin:6px 0;">${text}</p>`;
  // Rechenwege als Lösungszeilen ausgeben
  let html = `<h2 class="loesung">Lösung ${bilanz7PunkteTag(BILANZ7_PUNKTE)}</h2>`;
  html += zeile("Anlagevermögen = " + wege.av);
  html += zeile("Eigenkapital = " + wege.ek);
  html += zeile("Fremdkapital = " + wege.fk);
  return html;
}

/**
 * Liefert die aktuell angezeigte Bilanz als HTML-Ausschnitt für den Export.
 *
 * Die Tabelle wird aus der Seite kopiert, damit Export und Anzeige identisch
 * bleiben; die IDs der Zellen werden dafür entfernt.
 *
 * @returns {string} HTML der Tabelle.
 */
function bilanz7TabelleHtml() {
  if (letzteBilanz7TabelleHtml) return letzteBilanz7TabelleHtml;
  const quelle = document.querySelector("#bilanz7Container table");
  if (!quelle) return "";
  const kopie = quelle.cloneNode(true);
  kopie.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  kopie.removeAttribute("id");
  return kopie.outerHTML;
}

// ============================================================================
// ANZEIGE
// ============================================================================

/**
 * Liefert ein Element der angezeigten Bilanz.
 *
 * Die Seite wandelt den Bearbeitungsbereich automatisch in einen Jodit-Editor
 * um. Dabei existiert der Inhalt zweimal (versteckter Original-Container und
 * sichtbare Editor-Kopie). Deshalb wird zuerst im Original-Container gesucht;
 * dessen Inhalt wird in den Editor gespiegelt.
 *
 * @param {string} id Element-ID.
 * @returns {HTMLElement|null} Gefundenes Element.
 */
function bilanz7El(id) {
  const wurzel = document.getElementById("bilanz7Container");
  const treffer = wurzel ? wurzel.querySelector("#" + id) : null;
  return treffer || document.getElementById(id);
}

/**
 * Spiegelt den Inhalt der Bilanz in den Jodit-Editor.
 *
 * Der Bearbeitungsbereich wird von `joditeditor.js` in einen Jodit-Editor
 * umgewandelt. Weil die Werte programmgesteuert gesetzt werden (nicht durch
 * Tippen), muss der Inhalt ausdrücklich in den Editor übernommen werden –
 * sonst bleibt die sichtbare Editor-Kopie leer.
 *
 * @returns {void}
 */
function bilanz7SyncEditor() {
  const container = document.getElementById("bilanz7Container");
  if (!container) return;
  if (typeof JoditEditor === "undefined") return;
  JoditEditor.setContent(container, container.innerHTML);
}

/**
 * Schreibt die aktuelle Bilanz, Aufgabe, Lösung und Exportbox auf die Seite.
 *
 * @returns {void}
 */
function zeigeBilanz7() {
  if (!bilanz7Stand) return;
  letzteBilanz7TabelleHtml = "";
  const stand = bilanz7Stand;
  const berechnung = bilanz7Typ() === "berechnung";

  // Werte und Summen in die Bilanzzellen schreiben
  Object.keys(stand.werte).forEach((id) => {
    const zelle = bilanz7El(id);
    if (zelle) zelle.textContent = bilanz7Betrag(stand.werte[id]);
  });

  ["value-AVUV", "value-AVUV2"].forEach((id) => {
    const zelle = bilanz7El(id);
    if (zelle) zelle.textContent = bilanz7Betrag(stand.bilanzsumme);
  });

  const ekZelle = bilanz7El("value-EK");
  if (ekZelle) {
    ekZelle.textContent = berechnung ? "?" : bilanz7Betrag(stand.ek);
  }

  const datum = bilanz7El("bilanz7Datum");
  if (datum) datum.textContent = "01.01." + bilanz7Jahr();

  // Aufgabenstellung, Lösung und Exportbereich ein-/ausblenden
  const auftrag = bilanz7El("bilanz7Auftrag");
  if (auftrag) {
    auftrag.hidden = !berechnung;
    auftrag.textContent = "";
    if (berechnung) {
      auftrag.appendChild(
        document.createTextNode(bilanz7AuftragText(bilanz7FirmenName())),
      );
    }
  }

  const loesung = bilanz7El("bilanz7Loesung");
  if (loesung) {
    loesung.hidden = !berechnung;
    loesung.innerHTML = berechnung ? bilanz7LoesungHtml(stand) : "";
  }

  const exportBox = document.getElementById("bilanz7ExportBox");
  if (exportBox) exportBox.hidden = !berechnung;

  letzteBilanz7TabelleHtml = bilanz7TabelleHtml();
  bilanz7SyncEditor();
}

/**
 * Erzeugt eine neue Bilanz mit Zufallszahlen und zeigt sie an.
 *
 * @returns {void}
 */
function generateRandomBilanz7() {
  // Zufallswerte für alle Bilanzposten erzeugen
  const werte = {};
  BILANZ7_AKTIVA.concat(BILANZ7_UMLAUF, BILANZ7_FREMD).forEach((posten) => {
    werte[posten.id] = bilanz7Zufallswert(posten.min, posten.max);
  });

  /** Erstellt die Postenobjekte einer Bilanzliste mit Wert. */
  const posten = (liste) =>
    liste.map((eintrag) => ({
      id: eintrag.id,
      label: eintrag.label,
      wert: werte[eintrag.id],
    }));

  // Summen und Eigenkapital berechnen
  const av = posten(BILANZ7_AKTIVA);
  const uv = posten(BILANZ7_UMLAUF);
  const fk = posten(BILANZ7_FREMD);
  const avSumme = bilanz7Summe(av);
  const uvSumme = bilanz7Summe(uv);
  const bilanzsumme = avSumme + uvSumme;
  const fkSumme = bilanz7Summe(fk);

  bilanz7Stand = {
    werte: werte,
    av: av,
    uv: uv,
    fk: fk,
    avSumme: avSumme,
    uvSumme: uvSumme,
    bilanzsumme: bilanzsumme,
    fkSumme: fkSumme,
    ek: bilanzsumme - fkSumme,
  };

  zeigeBilanz7();
}

/**
 * Wechselt den Aufgabentyp, ohne neue Zufallszahlen zu erzeugen.
 *
 * @returns {void}
 */
function wechsleBilanz7Typ() {
  zeigeBilanz7();
}

/**
 * Aktualisiert die Aufgabenstellung nach einem Wechsel des Unternehmens.
 *
 * @returns {void}
 */
function aktualisiereBilanz7Auftrag() {
  zeigeBilanz7();
}

// ============================================================================
// UNTERNEHMENSAUSWAHL
// ============================================================================

/**
 * Füllt das Unternehmen-Dropdown aus den geladenen Modellunternehmen.
 *
 * @returns {void}
 */
function bilanz7Fuellen() {
  const select = document.getElementById("bilanz7Kunde");
  if (!select || typeof yamlData === "undefined" || !yamlData?.length) return;

  select.innerHTML = "";
  const platzhalter = document.createElement("option");
  platzhalter.value = "";
  platzhalter.text = "— bitte Unternehmen auswählen —";
  platzhalter.disabled = true;
  platzhalter.selected = true;
  select.appendChild(platzhalter);

  // Unternehmen sortiert ins Dropdown eintragen
  [...yamlData]
    .sort((a, b) => {
      const brancheA = a.unternehmen?.branche || "";
      const brancheB = b.unternehmen?.branche || "";
      if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
      return (a.unternehmen?.name || "").localeCompare(
        b.unternehmen?.name || "",
      );
    })
    .forEach((company) => {
      const u = company.unternehmen;
      if (!u?.name) return;
      const option = document.createElement("option");
      option.value = u.name;
      option.textContent =
        (u.branche ? `${u.branche} – ` : "") +
        `${u.name} ${u.rechtsform || ""}`.trim();
      select.appendChild(option);
    });

  const eigenes = localStorage.getItem("myCompany");
  if (eigenes && [...select.options].some((o) => o.value === eigenes)) {
    select.value = eigenes;
  }

  zeigeBilanz7();
}

// ============================================================================
// MOODLE-EXPORT: LÜCKENTEXT
// ============================================================================

/** Maskiert einen Wert für XML-Textknoten und Attribute. */
function bilanz7Esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Verpackt einen Wert in einen CDATA-Block für Moodle-XML. */
function bilanz7Cdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Liefert eine eindeutige ID-Basis für den Fragetitel (Zeitstempel, sekunden-
 * genau und ohne Wiederholung innerhalb einer Sitzung).
 *
 * @returns {string} ID-Basis im Format `JJMMTTHHmmss`.
 */
function bilanz7IdBasis() {
  const schluessel = "bilanz7MoodleLetzteIdSekunde";
  let sekunde = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(schluessel)) || 0;
    if (sekunde <= letzte) sekunde = letzte + 1;
    localStorage.setItem(schluessel, String(sekunde));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sekunde * 1000);
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Baut ein Lückentext-Feld mit den üblichen Schreibweisen des Betrags.
 *
 * @param {number} wert Richtiger Betrag.
 * @returns {string} Cloze-Feld für Moodle.
 */
function bilanz7ClozeFeld(wert) {
  const varianten = [
    bilanz7Betrag(wert),
    wert.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }),
    String(wert),
    String(wert) + ",00",
  ].filter((variante, index, liste) => liste.indexOf(variante) === index);
  return (
    "{1:SHORTANSWER:=" +
    varianten.map((variante) => bilanz7Esc(variante)).join("~=") +
    "}"
  );
}

/**
 * Baut den Fragetext der Lückentext-Aufgabe.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} HTML des Fragetexts.
 */
function bilanz7ClozeFrageHtml(stand) {
  let html = `<p>${bilanz7Esc(
    bilanz7AuftragText(bilanz7FirmenName()),
  )}</p>`;
  html += bilanz7TabelleHtml();
  html += `<p>Anlagevermögen = ${bilanz7ClozeFeld(stand.avSumme)}</p>`;
  html += `<p>Eigenkapital = ${bilanz7ClozeFeld(stand.ek)}</p>`;
  html += `<p>Fremdkapital = ${bilanz7ClozeFeld(stand.fkSumme)}</p>`;
  return html;
}

/**
 * Baut das vollständige Quiz-XML für den Fragetyp `cloze`.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} Vollständiges Quiz-XML.
 */
function bilanz7ClozeXml(stand) {
  const wege = bilanz7Rechenwege(stand);
  const titel = `${BILANZ7_MOODLE_PRAEFIX}${bilanz7IdBasis()}${BILANZ7_MOODLE_TITELENDE}`;
  const feedback =
    `<p><strong>Lösung</strong></p>` +
    `<p>Anlagevermögen = ${bilanz7Esc(wege.av)}</p>` +
    `<p>Eigenkapital = ${bilanz7Esc(wege.ek)}</p>` +
    `<p>Fremdkapital = ${bilanz7Esc(wege.fk)}</p>`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${bilanz7Esc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${bilanz7Cdata(bilanz7ClozeFrageHtml(stand))}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${bilanz7Cdata(feedback)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${BILANZ7_PUNKTE}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die Aufgabe als Moodle-Fragetyp `cloze` (Lückentext) herunter.
 *
 * @returns {void}
 */
function exportiereBilanz7Moodle() {
  if (!bilanz7Stand) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (bilanz7Typ() !== "berechnung") {
    zeigeModal(
      "Der Export ist nur beim Aufgabentyp „Bilanz (Berechnung)“ verfügbar.",
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  MoodleAiText.herunterladen(
    bilanz7ClozeXml(bilanz7Stand),
    MoodleAiText.dateiname("bilanz-berechnung-lueckentext"),
  );
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT (aitext) UND KI-FEEDBACK
// ============================================================================

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @returns {string} Prompt-Text.
 */
function bilanz7ErstelleKiPrompt() {
  return MoodleAiText.basisPrompt(BILANZ7_PUNKTE, {
    buchungen: false,
    bereich:
      "Eröffnungsbilanz (Anlagevermögen, Eigenkapital und Fremdkapital berechnen)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Betrag, die Bezeichnung der Größe und\n  den Rechenweg nennen.",
  });
}

/**
 * Baut den Fragetext für den KI-Freitext-Export.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} HTML des Fragetexts.
 */
function bilanz7FrageHtml(stand) {
  return (
    `<p>${bilanz7Esc(
      bilanz7AuftragText(bilanz7FirmenName()),
    )}</p>` + bilanz7TabelleHtml()
  );
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} Bepunktungsschema.
 */
function bilanz7ErstelleKiMarkscheme(stand, inhalt) {
  const wege = bilanz7Rechenwege(stand);
  let ms = "ERÖFFNUNGSBILANZ – BERECHNUNGEN\n";
  ms +=
    "Gesucht sind das Anlagevermögen, das Eigenkapital und das Fremdkapital.\n";
  ms += `Je gesuchter Größe gibt es 1 Punkt, insgesamt ${BILANZ7_PUNKTE} Punkte.\n\n`;
  ms += "ZUSAMMENHÄNGE\n";
  ms += "- Anlagevermögen = Summe der Anlagewerte\n";
  ms += "- Fremdkapital = Summe der Verbindlichkeiten\n";
  ms +=
    "- Eigenkapital = Bilanzsumme − Fremdkapital (die Bilanzsumme steht in der Bilanz)\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    ms += "AUFGABE 1: ANLAGEVERMÖGEN (1 Punkt)\n";
    ms += `Lösung: ${bilanz7Betrag(stand.avSumme)}\n`;
    ms += `Rechenweg: ${wege.av}\n\n`;

    ms += "AUFGABE 2: EIGENKAPITAL (1 Punkt)\n";
    ms += `Lösung: ${bilanz7Betrag(stand.ek)}\n`;
    ms += `Rechenweg: ${wege.ek}\n\n`;

    ms += "AUFGABE 3: FREMDKAPITAL (1 Punkt)\n";
    ms += `Lösung: ${bilanz7Betrag(stand.fkSumme)}\n`;
    ms += `Rechenweg: ${wege.fk}\n\n`;
  }

  ms += `GESAMT: ${MoodleAiText.punkteText(BILANZ7_PUNKTE)} (drei gesuchte Größen)\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Größe und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Der Zahlenwert entscheidet: mit oder ohne Eurozeichen, mit oder ohne\n";
  ms +=
    "  Tausenderpunkt, mit Punkt oder Komma als Dezimalzeichen sind alle richtig.\n";
  ms += "- Betrag richtig, aber falsche Bezeichnung: 1 Punkt Abzug.\n";
  ms += "- Gesuchte Größe nicht genannt: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für den aktuellen Satz (`aitext`).
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {string} Vollständiges Quiz-XML.
 */
function bilanz7BaueKiXml(stand, inhalt) {
  return MoodleAiText.erstelleXml({
    titel: `${BILANZ7_MOODLE_PRAEFIX}${bilanz7IdBasis()}${BILANZ7_MOODLE_TITELENDE}`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : bilanz7FrageHtml(stand),
    graderHtml: inhalt ? inhalt.loesungHtml : bilanz7LoesungHtml(stand),
    aiprompt: bilanz7ErstelleKiPrompt(),
    markscheme: bilanz7ErstelleKiMarkscheme(stand, inhalt),
    punkte: BILANZ7_PUNKTE,
    dateiPraefix: "bilanz",
  });
}

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/**
 * Baut den SCORM-Fall für die Berechnungsaufgabe: Bilanz als Beleg und die
 * drei gesuchten Größen als Werteingaben.
 *
 * @param {Object} stand Aktuelle Bilanz.
 * @returns {Object} SCORM-Fall.
 */
function bilanz7ScormFall(stand) {
  const wege = bilanz7Rechenwege(stand);
  /** Formatiert einen Betrag mit Eurozeichen für die SCORM-Lösung. */
  const betrag = (n) => bilanz7Esc(bilanz7Betrag(n)) + " €";
  let loesung = "<h3>Lösung</h3><ul>";
  loesung += `<li><strong>Anlagevermögen:</strong> ${betrag(stand.avSumme)} (${bilanz7Esc(wege.av)})</li>`;
  loesung += `<li><strong>Eigenkapital:</strong> ${betrag(stand.ek)} (${bilanz7Esc(wege.ek)})</li>`;
  loesung += `<li><strong>Fremdkapital:</strong> ${betrag(stand.fkSumme)} (${bilanz7Esc(wege.fk)})</li>`;
  loesung += "</ul>";

  return {
    text: bilanz7AuftragText(bilanz7FirmenName()),
    beleg: {
      titel: "Eröffnungsbilanz",
      art: "html",
      inhalt: bilanz7TabelleHtml(),
    },
    teile: [
      {
        typ: "wert",
        titel: "Anlagevermögen",
        text: "Ermittle die Höhe des Anlagevermögens.",
        label: "Anlagevermögen in €",
        id: "anlagevermoegen",
        wert: stand.avSumme,
        punkte: 1,
      },
      {
        typ: "wert",
        titel: "Eigenkapital",
        text: "Ermittle die Höhe des Eigenkapitals.",
        label: "Eigenkapital in €",
        id: "eigenkapital",
        wert: stand.ek,
        punkte: 1,
      },
      {
        typ: "wert",
        titel: "Fremdkapital",
        text: "Ermittle die Höhe des Fremdkapitals.",
        label: "Fremdkapital in €",
        id: "fremdkapital",
        wert: stand.fkSumme,
        punkte: 1,
      },
    ],
    loesungHtml: loesung,
  };
}

/**
 * Lädt die aktuelle Berechnungsaufgabe als SCORM-Paket (ZIP) für ByCS herunter.
 *
 * @returns {void}
 */
function exportiereBilanz7Scorm() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!bilanz7Stand) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (bilanz7Typ() !== "berechnung") {
    zeigeModal(
      "Der Export ist nur beim Aufgabentyp „Bilanz (Berechnung)“ verfügbar.",
    );
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Eröffnungsbilanz – Berechnungen",
    dateiPraefix: "bilanz7-berechnung",
    maxVersuche: 3,
    faelle: [bilanz7ScormFall(bilanz7Stand)],
  });
}

/**
 * Lädt die Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereBilanz7MoodleKi() {
  if (!bilanz7Stand) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (bilanz7Typ() !== "berechnung") {
    zeigeModal(
      "Der Export ist nur beim Aufgabentyp „Bilanz (Berechnung)“ verfügbar.",
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("bilanz7Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  MoodleAiText.herunterladen(
    bilanz7BaueKiXml(bilanz7Stand, inhalt),
    MoodleAiText.dateiname("bilanz-berechnung-ki"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereBilanz7MoodleKiPrompt() {
  if (!bilanz7Stand) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (bilanz7Typ() !== "berechnung") {
    zeigeModal(
      "Das KI-Feedback ist nur beim Aufgabentyp „Bilanz (Berechnung)“ verfügbar.",
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("bilanz7Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    bilanz7ErstelleKiPrompt(),
    bilanz7ErstelleKiMarkscheme(bilanz7Stand, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", function () {
  generateRandomBilanz7();

  if (typeof yamlData !== "undefined" && yamlData && yamlData.length) {
    bilanz7Fuellen();
  } else {
    document.addEventListener("yamlDataLoaded", bilanz7Fuellen, { once: true });
  }
});
