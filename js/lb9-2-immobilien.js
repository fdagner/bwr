/**
 * @file Aufgaben-Generator "Kauf von Immobilien" (LB 9.2).
 *
 * Erzeugt Aufgaben zum Kauf von Grundstücken und Gebäuden mit
 * Grunderwerbsteuer und Notarkosten. Die
 * Anschaffungsnebenkosten werden anteilig nach den Kaufpreisen auf
 * Grundstück und Gebäude verteilt. Alle Aufwendungen werden in einem
 * gemeinsamen Buchungssatz über Bank oder Verbindlichkeiten gebucht.
 *
 * Die Belege (Kaufvertrag, Grunderwerbsteuerbescheid und Kostenrechnung
 * Notar) werden als Buttons neben der Aufgabe erzeugt.
 */

let immoKunde = "[Modellunternehmen]";
let letzteImmobilienAufgabe = null;

const IMMO_GR = kontoLabel("0500"); // Grundstücke
const IMMO_BVG = kontoLabel("0530"); // Betriebs- und Verwaltungsgebäude
const IMMO_VORST = kontoLabel("2600"); // Vorsteuer
const IMMO_VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const IMMO_BK = kontoLabel("2800"); // Bank
const IMMO_VFA = kontoLabel("4830"); // Sonstige Steuerverbindlichkeiten
const IMMO_ABSA = kontoLabel("6520"); // Abschreibungen auf Sachanlagen
const IMMO_GRST = kontoLabel("7020"); // Grundsteuer
const IMMO_AFASATZ = 3; // Abschreibungssatz Verwaltungsgebäude (%)
const IMMO_GRENZE =
  typeof window.GRUNDERWERBSTEUER === "number"
    ? window.GRUNDERWERBSTEUER
    : 3.5; // Grunderwerbsteuer Bayern, zentral in js/utils.js

const immoMonatsnamen = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

/** Wählt ein zufälliges Element aus einer Liste. */
function immoPick(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

/** Erzeugt eine Zufallszahl zwischen min und max im angegebenen Schritt. */
function immoRnd(min, max, step = 100) {
  const anzahl = Math.floor((max - min) / step) + 1;
  return min + Math.floor(Math.random() * anzahl) * step;
}

/** Rundet einen Wert auf zwei Nachkommastellen. */
function immoRound2(wert) {
  return Math.round((Number(wert) || 0) * 100) / 100;
}

/** Formatiert eine Zahl als Euro-Betrag mit zwei Nachkommastellen. */
function immoFormatEuro(wert) {
  const n = Number(wert) || 0;
  return (
    n.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

/** Formatiert eine Zahl als Prozentangabe mit 0 bis 2 Nachkommastellen. */
function immoFormatProzent(wert) {
  const n = Number(wert) || 0;
  return (
    n.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " %"
  );
}

/** Escaped HTML-Sonderzeichen für die sichere Ausgabe im HTML. */
function immoEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Liefert den Aufgabentext zur Zahlungsart des Kaufpreises. */
function immoKaufZahlungText(ziel) {
  return ziel === "bank"
    ? "Der Kaufpreis wird direkt von unserem Bankkonto eingezogen."
    : "Der Kaufpreis wird auf Ziel beglichen.";
}

/** Gibt das Gegenkonto für Bankzahlung oder Kauf auf Ziel zurück. */
function immoZahlungsKonto(ziel) {
  return ziel === "bank" ? IMMO_BK : IMMO_VE;
}

/** Wählt zufällig die Zahlungsart (Bank oder Ziel). */
function immoZahlungsArt() {
  return Math.random() < 0.5 ? "ziel" : "bank";
}

/** Liest die gewählte Immobilienart aus dem Auswahlfeld. */
function immoGetSelectedArt() {
  const sel = document.getElementById("immoArtSelect");
  if (sel && sel.value === "geschaeftsfaelle") return "geschaeftsfaelle";
  return sel && sel.value === "unbebaut" ? "unbebaut" : "bebaut";
}

/** Prüft, ob die übergebene Aufgabe im Modus Geschäftsfälle läuft. */
function immoIstGeschaeftsfaelle(d = letzteImmobilienAufgabe) {
  return d?.modus === "geschaeftsfaelle";
}

/** Ermittelt den aktuell gewählten Kunden aus Eingabefeld oder Fallback. */
function immoAktuellerKunde() {
  const kundeEl = document.getElementById("marketingKunde");
  return kundeEl && kundeEl.value
    ? kundeEl.value.trim()
    : immoKunde || "[Modellunternehmen]";
}

/** Blendet die Eingabefelder passend zur gewählten Immobilienart ein oder aus. */
function immoArtAnpassen() {
  const geschaeftsfaelle = immoGetSelectedArt() === "geschaeftsfaelle";
  /** Schaltet die Sichtbarkeit eines Elements per ID um. */
  const zeige = (id, sichtbar) => {
    const el = document.getElementById(id);
    if (el) el.style.display = sichtbar ? "" : "none";
  };
  const einstellungen = document.getElementById("immoEinstellungenDetails");
  if (einstellungen) {
    einstellungen.style.display = "";
  }
  zeige("immoKaufpreiseFieldset", !geschaeftsfaelle);
  zeige("immoNebenkostenFieldset", !geschaeftsfaelle);
  zeige("immoGfAnzahlFieldset", geschaeftsfaelle);
  zeige("immoGeschaeftsfaelleFieldset", geschaeftsfaelle);
  const monatField = document.getElementById("immoAnschaffungMonatField");
  if (monatField) {
    monatField.style.display = geschaeftsfaelle ? "none" : "";
  }
}

/** Erhöht die Hausnummer in einer Straßenangabe um eins, falls vorhanden. */
function immoObjektStrasse(strasse) {
  const text = String(strasse || "").trim();
  if (!text) return "";
  return text.replace(/(\d+)(?!.*\d)/, (treffer) =>
    String(Number(treffer) + 1),
  );
}

/**
 * Verteilt einen Betrag anteilig nach den Kaufpreisen auf Grundstück und
 * Gebäude. Der Rundungsrest bleibt beim Gebäude, damit die Summe exakt ist.
 *
 * @param {number} betrag Gesamtbetrag.
 * @param {number} landPreis Kaufpreis Grundstück.
 * @param {number} gebPreis Kaufpreis Gebäude.
 * @returns {{land: number, geb: number}}
 */
function immoVerteile(betrag, landPreis, gebPreis) {
  const gesamt = landPreis + gebPreis;
  if (gesamt <= 0 || !betrag) return { land: 0, geb: 0 };
  const land = immoRound2((betrag * landPreis) / gesamt);
  const geb = immoRound2(betrag - land);
  return { land, geb };
}

/** Wählt zufällige Kaufpreise für Grundstück und Gebäude mit sinnvollen Anteilen. */
function immoWaehleBebautePreise() {
  const anteile = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];
  for (let versuch = 0; versuch < 80; versuch++) {
    const anteilLand = immoPick(anteile);
    const anteilGeb = 100 - anteilLand;
    const minGesamt = Math.max(
      (180000 * 100) / anteilLand,
      (180000 * 100) / anteilGeb,
    );
    const maxGesamt = Math.min(
      (520000 * 100) / anteilLand,
      (980000 * 100) / anteilGeb,
    );
    const minStep = Math.ceil(minGesamt / 10000);
    const maxStep = Math.floor(maxGesamt / 10000);
    if (minStep > maxStep) continue;
    const gesamt = immoRnd(minStep * 10000, maxStep * 10000, 10000);
    const landPreis = Math.round((gesamt * anteilLand) / 100);
    return { landPreis, gebPreis: gesamt - landPreis };
  }
  return { landPreis: 300000, gebPreis: 500000 };
}

/** Füllt die Eingabefelder mit zufälligen Werten für Kaufpreis, Steuer und Notar. */
function immoSchreibeZufaelligeWerteInInputs() {
  const art = immoGetSelectedArt();
  let landPreis = immoRnd(180000, 520000, 10000);
  let gebPreis = 0;
  if (art === "bebaut") {
    const preise = immoWaehleBebautePreise();
    landPreis = preise.landPreis;
    gebPreis = preise.gebPreis;
  }
  const steuerSatz = IMMO_GRENZE;
  const notarNetto = immoRnd(500, 2600, 100);

  /** Setzt den Wert eines Eingabefelds, sofern das Element existiert. */
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal("immoGrundstueckInput", landPreis);
  setVal("immoGebaeudeInput", gebPreis);
  setVal("immoSteuerInput", steuerSatz);
  setVal("immoNotarInput", notarNetto);
}

/** Liest eine Zahl aus einem Eingabefeld und liefert bei ungültigen Werten den Standard. */
function immoLeseZahl(id, standard) {
  const el = document.getElementById(id);
  if (!el) return standard;
  const roh = String(el.value ?? "")
    .replace(/\s/g, "")
    .replace(",", ".");
  if (roh.trim() === "") return standard;
  const n = Number(roh);
  return Number.isFinite(n) ? n : standard;
}

/** Berechnet aus Eingaben und Einstellungen alle Daten der Immobilienaufgabe. */
function immoBaueDaten() {
  const art = immoGetSelectedArt();
  let landPreis = Math.round(immoLeseZahl("immoGrundstueckInput", 0));
  let gebPreis = art === "bebaut" ? Math.round(immoLeseZahl("immoGebaeudeInput", 0)) : 0;
  if (!(landPreis > 0)) landPreis = immoRnd(180000, 520000, 10000);
  if (art === "bebaut" && !(gebPreis > 0)) gebPreis = immoRnd(180000, 980000, 10000);
  if (art === "unbebaut") gebPreis = 0;

  const steuerSatz = Math.max(0, immoLeseZahl("immoSteuerInput", IMMO_GRENZE));
  const notarNetto = Math.max(
    500,
    Math.round(immoLeseZahl("immoNotarInput", 500)),
  );
  const notarInput = document.getElementById("immoNotarInput");
  if (notarInput && Number(notarInput.value) !== notarNetto) {
    notarInput.value = notarNetto;
  }
  const grundbuch = 0;
  const maklerSatz = 0;

  const gesamtPreis = landPreis + gebPreis;
  const landAnteil = gesamtPreis > 0 ? landPreis / gesamtPreis : 1;

  const steuer = immoRound2((gesamtPreis * steuerSatz) / 100);
  const steuerSplit = immoVerteile(steuer, landPreis, gebPreis);

  const notarUst = immoRound2((notarNetto * UST_REGEL) / 100);
  const notarBrutto = immoRound2(notarNetto + notarUst);
  const notarBeurkundung = immoRound2(notarNetto * 0.55);
  const notarGrundschuld = immoRound2(notarNetto * 0.25);
  const notarGebuehren = immoRound2(
    notarNetto - notarBeurkundung - notarGrundschuld,
  );
  const notarSplit = immoVerteile(notarNetto, landPreis, gebPreis);
  const grundbuchSplit = immoVerteile(grundbuch, landPreis, gebPreis);

  const maklerNetto = immoRound2((gesamtPreis * maklerSatz) / 100);
  const maklerUst = immoRound2((maklerNetto * UST_REGEL) / 100);
  const maklerBrutto = immoRound2(maklerNetto + maklerUst);
  const maklerSplit = immoVerteile(maklerNetto, landPreis, gebPreis);

  const akLand = immoRound2(
    landPreis +
      steuerSplit.land +
      notarSplit.land +
      grundbuchSplit.land +
      maklerSplit.land,
  );
  const akGeb = immoRound2(
    gebPreis +
      steuerSplit.geb +
      notarSplit.geb +
      grundbuchSplit.geb +
      maklerSplit.geb,
  );
  const akGesamt = immoRound2(akLand + akGeb);

  const monatSelect = document.getElementById("immoAnschaffungMonatInput");
  const monatRaw = parseInt(monatSelect?.value, 10);
  const anschaffungMonat =
    Number.isInteger(monatRaw) && monatRaw >= 1 && monatRaw <= 12
      ? monatRaw
      : 1;
  const anschaffungMonatName = immoMonatsnamen[anschaffungMonat - 1];
  const afaJahres =
    art === "bebaut" ? immoRound2((akGeb * IMMO_AFASATZ) / 100) : 0;
  const afaMonate = 13 - anschaffungMonat;
  const afa =
    art !== "bebaut"
      ? 0
      : anschaffungMonat === 1
        ? afaJahres
        : immoRound2((afaJahres * afaMonate) / 12);

  const kundeEl = document.getElementById("marketingKunde");
  const kunde =
    kundeEl && kundeEl.value
      ? kundeEl.value.trim()
      : immoKunde || "[Modellunternehmen]";

  const datumJahr = new Date().getFullYear();
  const datumMonat = anschaffungMonat;
  const datumText = `05.${String(datumMonat).padStart(2, "0")}.${datumJahr}`;

  const firma = (window.yamlData || []).find(
    (item) => item?.unternehmen?.name === kunde,
  )?.unternehmen;
  const objektStrasse = immoObjektStrasse(firma?.adresse?.strasse);
  const objektOrt = [firma?.adresse?.plz, firma?.adresse?.ort]
    .filter(Boolean)
    .join(" ");

  const belege = [
    { nr: 1, art: "kauf", titel: "Kaufvertrag" },
    { nr: 2, art: "steuer", titel: "Grunderwerbsteuerbescheid" },
    { nr: 3, art: "notar", titel: "Kostenrechnung" },
  ];
  if (maklerNetto > 0) {
    belege.push({ nr: 4, art: "makler", titel: "Maklerrechnung" });
  }

  // Alle berechneten Werte für Anzeige, Belege und Exporte speichern.
  letzteImmobilienAufgabe = {
    art,
    kunde,
    landPreis,
    gebPreis,
    gesamtPreis,
    landAnteil,
    steuerSatz,
    steuer,
    steuerLand: steuerSplit.land,
    steuerGeb: steuerSplit.geb,
    notarNetto,
    notarUst,
    notarBrutto,
    notarBeurkundung,
    notarGrundschuld,
    notarGebuehren,
    notarNetLand: notarSplit.land,
    notarNetGeb: notarSplit.geb,
    objektStrasse,
    objektOrt,
    grundbuch,
    grundbuchLand: grundbuchSplit.land,
    grundbuchGeb: grundbuchSplit.geb,
    maklerSatz,
    maklerNetto,
    maklerUst,
    maklerBrutto,
    maklerLand: maklerSplit.land,
    maklerGeb: maklerSplit.geb,
    akLand,
    akGeb,
    akGesamt,
    anschaffungMonat,
    anschaffungMonatName,
    afaSatz: IMMO_AFASATZ,
    afaJahres,
    afaMonate,
    afa,
    zahlung: immoZahlungsArt(),
    belege,
    datumText,
    datumTag: "05",
    datumMonat,
    datumJahr,
  };
  return letzteImmobilienAufgabe;
}

/** Erstellt die Buchungssätze zum Kauf, zur Grunderwerbsteuer, Notarkosten und Abschreibung. */
function immoBuchungen(d) {
  const zahlungsKonto = immoZahlungsKonto(d.zahlung);
  const buchungen = [];

  // Aufgabe 2: Kauf der Immobilie inklusive Grundbuchgebühren
  const kaufSoll = [
    {
      konto: IMMO_GR,
      betrag: immoRound2(d.landPreis + d.grundbuchLand),
    },
  ];
  if (d.art === "bebaut") {
    kaufSoll.push({
      konto: IMMO_BVG,
      betrag: immoRound2(d.gebPreis + d.grundbuchGeb),
    });
  }
  buchungen.push({
    nr: 2,
    titel: "Kauf der Immobilie",
    soll: kaufSoll,
    haben: [
      {
        konto: zahlungsKonto,
        betrag: immoRound2(d.gesamtPreis + d.grundbuch),
      },
    ],
    punkte: kaufSoll.length + 1,
  });

  // Aufgabe 3: Grunderwerbsteuerbescheid
  const steuerSoll = [{ konto: IMMO_GR, betrag: d.steuerLand }];
  if (d.art === "bebaut") {
    steuerSoll.push({ konto: IMMO_BVG, betrag: d.steuerGeb });
  }
  buchungen.push({
    nr: 3,
    titel: "Grunderwerbsteuer",
    soll: steuerSoll,
    haben: [
      {
        konto: IMMO_VFA,
        betrag: d.steuer,
        alternativ: [IMMO_VE],
      },
    ],
    punkte: steuerSoll.length + 1,
  });

  // Aufgabe 4: Kostenrechnung des Notars
  const notarSoll = [{ konto: IMMO_GR, betrag: d.notarNetLand }];
  if (d.art === "bebaut") {
    notarSoll.push({ konto: IMMO_BVG, betrag: d.notarNetGeb });
  }
  if (d.notarUst > 0) {
    notarSoll.push({ konto: IMMO_VORST, betrag: d.notarUst });
  }
  buchungen.push({
    nr: 4,
    titel: "Kostenrechnung Notar",
    soll: notarSoll,
    haben: [{ konto: IMMO_VE, betrag: d.notarBrutto }],
    punkte: notarSoll.length + 1,
  });

  // Aufgabe 5: Abschreibung Verwaltungsgebäude
  if (d.art === "bebaut") {
    buchungen.push({
      nr: 5,
      titel: "Abschreibung Verwaltungsgebäude",
      soll: [{ konto: IMMO_ABSA, betrag: d.afa }],
      haben: [{ konto: IMMO_BVG, betrag: d.afa }],
      punkte: d.anschaffungMonat === 1 ? 3 : 4,
    });
  }

  return buchungen;
}

/** Ermittelt die Punkteverteilung der aktuellen Immobilienaufgabe. */
function immoPunkte(d) {
  const a1 = d.art === "bebaut" ? 3 : 2;
  const buchungen = immoBuchungen(d);
  const punkte = buchungen.map((b) => b.punkte);
  const a2 = punkte.reduce((summe, wert) => summe + wert, 0);
  return { a1, a2, punkte, gesamt: a1 + a2 };
}

/** Formatiert eine Punktzahl über die Moodle-Klassenhelfer. */
function immoPunkteText(n) {
  return MoodleAiText.punkteText(n);
}

/** Baut den Aufgabentext für den Immobilienkauf als Klartext. */
function immoGeschaeftsfallText(d) {
  let text =
    d.art === "bebaut"
      ? `${d.kunde} kauft im ${d.anschaffungMonatName} ein bebautes Grundstück mit Betriebsgebäude zum Gesamtkaufpreis von ${immoFormatEuro(d.gesamtPreis)} (Grundstück: ${immoFormatEuro(d.landPreis)}; Gebäude: ${immoFormatEuro(d.gebPreis)}). `
      : `${d.kunde} kauft im ${d.anschaffungMonatName} ein unbebautes Grundstück zum Kaufpreis von ${immoFormatEuro(d.landPreis)}. `;
  text += `Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(d.steuerSatz)} des Gesamtkaufpreises fest. `;
  if (d.grundbuch > 0) {
    text += `Es fallen Grundbuchgebühren von ${immoFormatEuro(d.grundbuch)} an. `;
  }
  if (d.notarNetto > 0) {
    text += `An Notarkosten fallen ${immoFormatEuro(d.notarNetto)} netto zzgl. ${UST_REGEL} % Umsatzsteuer an. `;
  }
  return text;
}

/** Baut die HTML-Darstellung des Immobilien-Geschäftsfalls. */
function immoGeschaeftsfallHtml(d) {
  const kaufSatz =
    d.art === "bebaut"
      ? `${d.kunde} kauft im ${d.anschaffungMonatName} ein bebautes Grundstück mit Betriebsgebäude zum Gesamtkaufpreis von ${immoFormatEuro(d.gesamtPreis)} (Grundstück: ${immoFormatEuro(d.landPreis)}; Gebäude: ${immoFormatEuro(d.gebPreis)}).`
      : `${d.kunde} kauft im ${d.anschaffungMonatName} ein unbebautes Grundstück zum Kaufpreis von ${immoFormatEuro(d.landPreis)}.`;
  const grundbuchSatz =
    d.grundbuch > 0
      ? ` Es fallen Grundbuchgebühren von ${immoFormatEuro(d.grundbuch)} an.`
      : "";
  const notarBlock =
    d.notarNetto > 0
      ? `<p style="margin:0 0 4px;">An Notarkosten fallen an:</p>
    <table style="border-collapse:collapse;margin:0 0 4px;background:#fff;min-width:320px;">
      <tr><td style="padding:2px 14px 2px 0;">Notarkosten (netto)</td><td style="padding:2px 0;text-align:right;white-space:nowrap;">${immoFormatEuro(d.notarNetto)}</td></tr>
      <tr><td style="padding:2px 14px 2px 0;">${UST_REGEL} % Umsatzsteuer</td><td style="padding:2px 0;text-align:right;white-space:nowrap;">${immoFormatEuro(d.notarUst)}</td></tr>
      <tr style="border-top:1px solid #999;"><td style="padding:3px 14px 2px 0;">Rechnungsbetrag</td><td style="padding:3px 0 2px;text-align:right;white-space:nowrap;">${immoFormatEuro(d.notarBrutto)}</td></tr>
    </table>`
      : "";

  return `
    <p style="margin:0 0 6px;"><strong>Geschäftsfall:</strong> ${immoEsc(kaufSatz)} Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(d.steuerSatz)} des Gesamtkaufpreises fest.${grundbuchSatz}</p>
    ${notarBlock}`;
}

/** Erstellt die Tabelle der Anschaffungskosten mit anteiliger Verteilung. */
function immoAkTabelleHtml(d) {
  const hatGeb = d.art === "bebaut";
  const euro = immoFormatEuro;
  const satz = String(d.steuerSatz).replace(".", ",");
  /** Gibt die Tabellenzellen für Grundstück und optional Gebäude aus. */
  const col = (land, geb) =>
    hatGeb
      ? `<td style="text-align:right;padding:3px 8px;white-space:nowrap;font-size:13px;">${land}</td><td style="text-align:right;padding:3px 8px;white-space:nowrap;font-size:13px;">${geb}</td>`
      : `<td style="text-align:right;padding:3px 8px;white-space:nowrap;font-size:13px;">${land}</td>`;
  const kopf = hatGeb
    ? `<tr><th style="text-align:left;padding:3px 8px;"></th><th style="text-align:right;padding:3px 8px;">Grundstück</th><th style="text-align:right;padding:3px 8px;">Gebäude</th></tr>`
    : `<tr><th style="text-align:left;padding:3px 8px;"></th><th style="text-align:right;padding:3px 8px;">Grundstück</th></tr>`;
  let html = `<table style="border-collapse:collapse;font-size:15px;margin:4px 0 8px;background:#fff;">${kopf}`;
  html += `<tr><td style="padding:3px 8px;">Anschaffungspreis in Euro</td>${col(
    euro(d.landPreis),
    euro(d.gebPreis),
  )}</tr>`;
  if (d.notarNetto > 0) {
    const notarLand = hatGeb
      ? `${euro(d.notarNetto)} · ${euro(d.landPreis)} / ${euro(d.gesamtPreis)}<br>= ${euro(d.notarNetLand)}`
      : euro(d.notarNetLand);
    const notarGeb = hatGeb
      ? `${euro(d.notarNetto)} · ${euro(d.gebPreis)} / ${euro(d.gesamtPreis)}<br>= ${euro(d.notarNetGeb)}`
      : "";
    html += `<tr><td style="padding:3px 8px;">+ Notarkosten in Euro</td>${col(notarLand, notarGeb)}</tr>`;
  }
  const steuerLand = `${euro(d.landPreis)} · ${satz} / 100<br>= ${euro(d.steuerLand)}`;
  const steuerGeb = hatGeb
    ? `${euro(d.gebPreis)} · ${satz} / 100<br>= ${euro(d.steuerGeb)}`
    : "";
  html += `<tr><td style="padding:3px 8px;">+ Grunderwerbsteuer in Prozent</td>${col(steuerLand, steuerGeb)}</tr>`;
  html += `<tr style="border-top:2px solid #555;font-weight:700;"><td style="padding:4px 8px;">= Anschaffungskosten</td>${hatGeb ? `<td style="text-align:right;padding:4px 8px;white-space:nowrap;"><span class="val">${euro(d.akLand)}</span></td><td style="text-align:right;padding:4px 8px;white-space:nowrap;"><span class="val">${euro(d.akGeb)}</span></td>` : `<td style="text-align:right;padding:4px 8px;white-space:nowrap;"><span class="val">${euro(d.akLand)}</span></td>`}</tr>`;
  html += `</table>`;
  return html;
}

/** Stellt einen Buchungssatz als HTML-Tabelle mit Alternativkonten dar. */
function immoBuchungHtml(b) {
  const soll = Array.isArray(b.soll) ? b.soll : [];
  const haben = Array.isArray(b.haben) ? b.haben : [];
  /** Baut eine Buchungssatztabelle mit dem angegebenen Habenkonto und Betrag. */
  const makeTable = (hKonto, hBetrag) => {
    let rows = "";
    soll.forEach((p, i) => {
      const letzteZeile = i === soll.length - 1;
      rows += `<tr>
        <td style="border-width:0;min-width:105px;">${immoEsc(p.konto)}</td>
        <td style="border-width:0;text-align:right;min-width:120px;">${immoFormatEuro(p.betrag)}</td>
        <td style="border-width:0;text-align:center;min-width:40px;">${letzteZeile ? "an" : ""}</td>
        <td style="border-width:0;min-width:105px;">${letzteZeile ? immoEsc(hKonto) : ""}</td>
        <td style="border-width:0;text-align:right;min-width:120px;">${letzteZeile ? hBetrag : ""}</td>
      </tr>`;
    });
    return `<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:100%;max-width:640px;margin:0 0 8px;">${rows}</table>`;
  };
  const primary = haben[0] || { konto: "", betrag: 0 };
  let html = makeTable(primary.konto, immoFormatEuro(primary.betrag));
  const alternativ = Array.isArray(primary.alternativ)
    ? primary.alternativ
    : [];
  alternativ.forEach((konto) => {
    html += `<div style="margin:2px 0 3px;font-size:13px;color:#5a6672;">Alternative (auch richtig):</div>`;
    html += makeTable(konto, immoFormatEuro(primary.betrag));
  });
  return html;
}

/** Erstellt die Nebenrechnung zur anteiligen Grunderwerbsteuer. */
function immoNebenrechnungSteuerHtml(d) {
  const aufteilung =
    d.art === "bebaut"
      ? ` Davon entfallen auf das Grundstück ${immoFormatEuro(d.steuerLand)} und auf das Gebäude ${immoFormatEuro(d.steuerGeb)}.`
      : "";
  return `<p style="margin:4px 0 8px;"><strong>Nebenrechnung Grunderwerbsteuer:</strong> ${immoFormatProzent(d.steuerSatz)} von ${immoFormatEuro(d.gesamtPreis)} = ${immoFormatEuro(d.steuer)}.${aufteilung}</p>`;
}

/** Zeigt die prozentuale Verteilung der Anschaffungsnebenkosten auf Grundstück und Gebäude. */
function immoVerteilungHtml(d) {
  if (d.art !== "bebaut" || d.gesamtPreis <= 0) return "";
  /** Formatiert einen Prozentwert mit zwei Nachkommastellen. */
  const prozentText = (wert) =>
    immoRound2(wert).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " %";
  const anteilLand = immoRound2((d.landPreis / d.gesamtPreis) * 100);
  const anteilGeb = immoRound2(100 - anteilLand);
  const pLand = prozentText(anteilLand);
  const pGeb = prozentText(anteilGeb);

  const posten = [
    ["Grunderwerbsteuer", d.steuer, d.steuerLand, d.steuerGeb],
  ];
  if (d.notarNetto > 0 || d.grundbuch > 0) {
    posten.push([
      "Nebenkosten",
      immoRound2(
        (d.notarNetto > 0 ? d.notarNetto : 0) +
          (d.grundbuch > 0 ? d.grundbuch : 0),
      ),
      immoRound2(
        (d.notarNetto > 0 ? d.notarNetLand : 0) +
          (d.grundbuch > 0 ? d.grundbuchLand : 0),
      ),
      immoRound2(
        (d.notarNetto > 0 ? d.notarNetGeb : 0) +
          (d.grundbuch > 0 ? d.grundbuchGeb : 0),
      ),
    ]);
  }
  // Rechenzeilen für die anteilige Verteilung der Nebenkosten erzeugen.
  const berechnungen = posten
    .map(
      ([label, gesamt, land, geb]) =>
        `<li>${immoEsc(label)} ${immoFormatEuro(gesamt)}: Grundstück ${immoFormatEuro(gesamt)} × ${pLand} = ${immoFormatEuro(land)}; Gebäude ${immoFormatEuro(gesamt)} × ${pGeb} = ${immoFormatEuro(geb)}</li>`,
    )
    .join("");

  return `
    <div style="margin:8px 0 10px;padding:10px 12px;background:#f7fafc;border:1px solid #dde3ea;border-radius:6px;font-size:15px;">
      <strong>Verteilung der Anschaffungsnebenkosten:</strong><br>
      Kaufpreisanteil Grundstück: ${immoFormatEuro(d.landPreis)} / ${immoFormatEuro(d.gesamtPreis)} = ${pLand}<br>
      Kaufpreisanteil Gebäude: ${immoFormatEuro(d.gebPreis)} / ${immoFormatEuro(d.gesamtPreis)} = ${pGeb}
      <ul style="margin:6px 0 0 18px;padding:0;">${berechnungen}</ul>
    </div>`;
}

/** Erstellt die Nebenrechnung zu Notarkosten und Grundbuchgebühren. */
function immoNebenrechnungNebenkostenHtml(d) {
  if (
    d.art !== "unbebaut" ||
    !(d.notarNetto > 0 && d.grundbuch > 0)
  ) {
    return "";
  }
  return `<p style="margin:4px 0 8px;"><strong>Nebenrechnung Nebenkosten:</strong> Notarkosten ${immoFormatEuro(d.notarNetto)} + Grundbuchgebühren ${immoFormatEuro(d.grundbuch)} = ${immoFormatEuro(immoRound2(d.notarNetto + d.grundbuch))}</p>`;
}

/** Liefert die Lösungstabelle zur Aufgabe mit den Anschaffungskosten. */
function immoLoesungTask1Html(d) {
  return immoAkTabelleHtml(d);
}

/** Formuliert den Aufgabentext zur Gebäudeabschreibung. */
function immoAbschreibungAufgabeText(d) {
  return `Der Abschreibungssatz für das Verwaltungsgebäude beträgt ${immoFormatProzent(d.afaSatz)}. Bilde den Buchungssatz für die Abschreibung des Verwaltungsgebäudes zum 31.12. des Geschäftsjahres.`;
}

/** Zeigt die Rechnung zur Jahres- und zeitanteiligen Abschreibung des Gebäudes. */
function immoAbschreibungRechnungHtml(d) {
  if (d.art !== "bebaut") return "";
  const euro = immoFormatEuro;
  let html = `<p style="margin:2px 0 4px;">Abschreibungssatz: ${immoFormatProzent(d.afaSatz)}</p>`;
  html += `<p style="margin:2px 0 4px;">Jahres-AfA: ${euro(d.akGeb)} · ${immoFormatProzent(d.afaSatz)} = ${euro(d.afaJahres)}</p>`;
  if (d.anschaffungMonat !== 1) {
    html += `<p style="margin:2px 0 4px;">Anschaffung im ${d.anschaffungMonatName} (Monat ${d.anschaffungMonat}) → ${d.afaMonate} Monate: ${euro(d.afaJahres)} · ${d.afaMonate}/12 = ${euro(d.afa)}</p>`;
  } else {
    html += `<p style="margin:2px 0 4px;">Anschaffung im Januar → volle Jahres-AfA: ${euro(d.afa)}</p>`;
  }
  return html;
}

/** Rendert Aufgabenstellung, Lösungen und Punkte der Immobilienaufgabe in den Container. */
function renderAufgaben() {
  const d = letzteImmobilienAufgabe;
  const container = document.getElementById("Container");
  if (!container || !d) return;

  const p = immoPunkte(d);
  const geschaeftsfallHtml = immoGeschaeftsfallHtml(d);
  const grundbuchText =
    d.grundbuch > 0
      ? ` inklusive Grundbuchgebühren von ${immoFormatEuro(d.grundbuch)}`
      : "";
  const aufgaben = [
    d.art === "bebaut"
      ? "Berechne die Anschaffungskosten für das Grundstück und das Gebäude. Verteile die Anschaffungsnebenkosten anteilig nach den Kaufpreisen."
      : "Berechne die Anschaffungskosten für das Grundstück.",
    `Bilde den Buchungssatz zum Kauf der Immobilie zum oben genannten Kaufpreis von ${immoFormatEuro(d.gesamtPreis)}${grundbuchText}. ${immoKaufZahlungText(d.zahlung)}`,
    "Es geht der Bescheid über die Grunderwerbsteuer ein. Bilde den Buchungssatz.",
    `Es geht die Kostenrechnung des Notars über ${immoFormatEuro(d.notarBrutto)} (netto ${immoFormatEuro(d.notarNetto)} zzgl. ${UST_REGEL} % USt) ein. Bilde den Buchungssatz.`,
  ];
  if (d.art === "bebaut") {
    aufgaben.push(immoAbschreibungAufgabeText(d));
  }
  const buchungen = immoBuchungen(d);
  const loesungen = [
    immoLoesungTask1Html(d),
    ...buchungen.map((b) =>
      b.nr === 5
        ? immoAbschreibungRechnungHtml(d) + immoBuchungHtml(b)
        : immoBuchungHtml(b),
    ),
  ];
  const punkteListe = [p.a1, ...p.punkte];

  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Kauf von Immobilien</h2>

      ${geschaeftsfallHtml}

      <ol>${aufgaben.map((a) => `<li>${immoEsc(a)}</li>`).join("")}</ol>
    </div>

    <div class="loesung-section">
      <h2 class="loesung">Lösung</h2>
      ${loesungen
        .map(
          (l, i) => `
        <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                    padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <strong>Aufgabe ${i + 1}</strong>
            <span style="display:inline-block; padding:2px 10px; border-radius:12px;
                         background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                         line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">
              ${immoPunkteText(punkteListe[i] || 0)}
            </span>
          </div>${l}
        </div>
      `,
        )
        .join("")}
    </div>
  `;
  if (typeof window.immoAktualisiereKiPrompt === "function") {
    window.immoAktualisiereKiPrompt();
  }
}

// ============================================================================
// GESCHÄFTSFÄLLE (EINFACHE BUCHUNGSSÄTZE)
// ============================================================================

/** Berechnet die Punkte eines einzelnen Geschäftsfalls. */
function immoFallPunkte(fall) {
  return (
    fall.soll.length +
    fall.haben.length +
    (Number(fall.nebenrechnungPunkte) || 0)
  );
}

/** Stellt die Nebenrechnung eines Geschäftsfalls als HTML-Tabelle dar. */
function immoNebenrechnungHtml(fall) {
  if (!Array.isArray(fall.nebenrechnung) || !fall.nebenrechnung.length) {
    return "";
  }
  const zeilen = fall.nebenrechnung
    .map(([label, wert]) => {
      const fett = String(label).trim().startsWith("=");
      const stil = fett ? "font-weight:700;" : "";
      return `<tr>
        <td style="padding:2px 18px 2px 0; white-space:nowrap; ${stil}">${immoEsc(label)}</td>
        <td style="padding:2px 0; text-align:right; white-space:nowrap; ${stil}">${immoEsc(wert)}</td>
      </tr>`;
    })
    .join("");
  return `<div style="margin:2px 0 8px; font-size:15px;">
    <strong>Nebenrechnung:</strong>
    <table style="border-collapse:collapse; margin:4px 0 0; background:#fff;">${zeilen}</table>
  </div>`;
}

/** Summiert die Punkte aller Geschäftsfälle. */
function immoGeschaeftsfaellePunkte(d) {
  return (d.faelle || []).reduce(
    (summe, fall) => summe + immoFallPunkte(fall),
    0,
  );
}

/** Formatiert einen Buchungssatz als Klartext mit Alternativkonten. */
function immoBuchungPlainText(b) {
  const soll = b.soll
    .map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`)
    .join(" / ");
  const h = b.haben[0] || { konto: "", betrag: 0 };
  let text = `${soll} an ${h.konto} ${immoFormatEuro(h.betrag)}`;
  if (Array.isArray(h.alternativ) && h.alternativ.length) {
    text += ` (alternativ auch: an ${h.alternativ.join(" oder ")} ${immoFormatEuro(h.betrag)})`;
  }
  return text;
}

/** Wählt zufällig Ziel- oder Bankzahlung für einen Geschäftsfall. */
function immoFallZahlung() {
  const ziel = Math.random() < 0.5;
  return {
    ziel,
    konto: ziel ? IMMO_VE : IMMO_BK,
    text: ziel
      ? "Der Gesamtbetrag wird auf Ziel beglichen."
      : "Der Gesamtbetrag wird per Bank eingezogen.",
  };
}

/** Wählt zufällig Kaufpreisanteile für Grundstück und Gebäude (Summe 100 %). */
function immoGfBebauteAnteile() {
  return immoPick([
    [20, 80],
    [25, 75],
    [30, 70],
    [35, 65],
    [40, 60],
    [45, 55],
    [50, 50],
    [55, 45],
    [60, 40],
    [65, 35],
    [70, 30],
    [75, 25],
    [80, 20],
  ]);
}

/** Erzeugt einen Geschäftsfall zum Kauf eines bebauten Grundstücks. */
function immoFallKaufBebaut(kunde) {
  const landPreis = immoPick([
    150000, 180000, 200000, 220000, 240000, 260000,
  ]);
  const gebPreis = immoPick([
    260000, 300000, 340000, 380000, 420000, 460000,
  ]);
  const gesamt = landPreis + gebPreis;
  const zahlung = immoFallZahlung();
  return {
    typ: "kauf",
    typLabel: "Kauf einer Immobilie",
    titel: "Kauf eines bebauten Grundstücks",
    text: `${kunde} kauft ein bebautes Grundstück zum Gesamtkaufpreis von ${immoFormatEuro(gesamt)} (Grundstück: ${immoFormatEuro(landPreis)}; Gebäude: ${immoFormatEuro(gebPreis)}). ${zahlung.text} Bilde den Buchungssatz zum Kauf des bebauten Grundstücks.`,
    soll: [
      { konto: IMMO_GR, betrag: landPreis },
      { konto: IMMO_BVG, betrag: gebPreis },
    ],
    haben: [{ konto: zahlung.konto, betrag: gesamt }],
    hinweis:
      "Grundstück und Gebäude werden mit ihren Anschaffungskosten aktiviert (0500 GR und 0530 BVG).",
    kaufBeleg: { art: "bebaut", landPreis, gebPreis },
  };
}

/** Erzeugt einen Geschäftsfall zum Kauf eines unbebauten Grundstücks. */
function immoFallKaufUnbebaut(kunde) {
  const landPreis = immoPick([
    180000, 200000, 220000, 240000, 260000, 280000, 300000,
  ]);
  const zahlung = immoFallZahlung();
  return {
    typ: "kauf",
    typLabel: "Kauf einer Immobilie",
    titel: "Kauf eines unbebauten Grundstücks",
    text: `${kunde} kauft ein unbebautes Grundstück zum Kaufpreis von ${immoFormatEuro(landPreis)}. ${zahlung.text} Bilde den Buchungssatz zum Kauf des unbebauten Grundstücks.`,
    soll: [{ konto: IMMO_GR, betrag: landPreis }],
    haben: [{ konto: zahlung.konto, betrag: landPreis }],
    hinweis:
      "Der Kaufpreis wird auf dem Bestandskonto 0500 GR aktiviert. Gegenkonto: 2800 BK bei Bankzahlung bzw. 4400 VE bei Kauf auf Ziel.",
    kaufBeleg: { art: "unbebaut", landPreis },
  };
}

/** Erzeugt einen Geschäftsfall zu Grundbuchgebühren für ein unbebautes Grundstück. */
function immoFallGrundbuchgebuehren(kunde) {
  const grundbuch = immoPick([350, 400, 450, 500, 550, 600, 750, 900, 1200]);
  const zahlung = immoFallZahlung();
  const zahlungText = zahlung.ziel
    ? `Dafür fallen Grundbuchgebühren von ${immoFormatEuro(grundbuch)} auf Ziel an.`
    : `Dafür fallen Grundbuchgebühren von ${immoFormatEuro(grundbuch)} an. ${zahlung.text}`;
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Grundbuchgebühren",
    text: `${kunde} lässt ein unbebautes Grundstück im Grundbuch eintragen. ${zahlungText} Bilde den Buchungssatz.`,
    soll: [{ konto: IMMO_GR, betrag: grundbuch }],
    haben: [{ konto: zahlung.konto, betrag: grundbuch }],
    hinweis:
      "Grundbuchgebühren sind Anschaffungsnebenkosten und werden auf 0500 GR aktiviert.",
  };
}

/** Erzeugt einen Geschäftsfall zu Grundbuchgebühren mit Anteilen für Grundstück und Gebäude. */
function immoFallGrundbuchgebuehrenBebaut(kunde) {
  const grundbuch = immoPick([400, 500, 600, 750, 900, 1200, 1500]);
  const anteile = immoGfBebauteAnteile();
  const landAnteil = immoRound2((grundbuch * anteile[0]) / 100);
  const gebAnteil = immoRound2(grundbuch - landAnteil);
  const zahlung = immoFallZahlung();
  const zahlungText = zahlung.ziel
    ? `Dafür fallen Grundbuchgebühren von ${immoFormatEuro(grundbuch)} auf Ziel an.`
    : `Dafür fallen Grundbuchgebühren von ${immoFormatEuro(grundbuch)} an. ${zahlung.text}`;
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Grundbuchgebühren (bebautes Grundstück)",
    text: `${kunde} lässt ein bebautes Grundstück im Grundbuch eintragen. ${zahlungText} Der Kaufpreis entfällt zu ${anteile[0]} % auf das Grundstück und zu ${anteile[1]} % auf das Gebäude. Bilde den Buchungssatz.`,
    soll: [
      { konto: IMMO_GR, betrag: landAnteil },
      { konto: IMMO_BVG, betrag: gebAnteil },
    ],
    haben: [{ konto: zahlung.konto, betrag: grundbuch }],
    hinweis: `Grundbuchgebühren sind Anschaffungsnebenkosten und werden anteilig nach den Kaufpreisanteilen auf 0500 GR (${anteile[0]} %) und 0530 BVG (${anteile[1]} %) verteilt.`,
    nebenrechnung: [
      ["Grundbuchgebühren", immoFormatEuro(grundbuch)],
      [`davon Grundstück (${anteile[0]} %)`, immoFormatEuro(landAnteil)],
      [`davon Gebäude (${anteile[1]} %)`, immoFormatEuro(gebAnteil)],
      ["= Gesamtbetrag", immoFormatEuro(grundbuch)],
    ],
    nebenrechnungPunkte: 1,
  };
}

/** Erzeugt einen Geschäftsfall zu Notarkosten für ein unbebautes Grundstück. */
function immoFallNotarkosten(kunde) {
  const notarNetto = immoPick([1200, 1400, 1600, 1800, 2000, 2400]);
  const ust = immoRound2((notarNetto * UST_REGEL) / 100);
  const gesamt = immoRound2(notarNetto + ust);
  const notarBeurkundung = immoRound2(notarNetto * 0.55);
  const notarGrundschuld = immoRound2(notarNetto * 0.25);
  const notarGebuehren = immoRound2(
    notarNetto - notarBeurkundung - notarGrundschuld,
  );
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Notarkosten",
    text: `${kunde} erhält für die Beurkundung des Kaufs eines unbebauten Grundstücks die Kostenrechnung des Notars über ${immoFormatEuro(notarNetto)} netto zzgl. ${UST_REGEL} % Umsatzsteuer (${immoFormatEuro(ust)}). Bilde den Buchungssatz.`,
    soll: [
      { konto: IMMO_GR, betrag: notarNetto },
      { konto: IMMO_VORST, betrag: ust },
    ],
    haben: [{ konto: IMMO_VE, betrag: gesamt }],
    hinweis: `Notarkosten (netto) sind Anschaffungsnebenkosten und werden auf 0500 GR aktiviert. Die Umsatzsteuer (${immoFormatEuro(ust)}) wird als Vorsteuer auf 2600 VORST gebucht.`,
    nebenrechnung: [
      ["Notarkosten (netto)", immoFormatEuro(notarNetto)],
      [`+ ${UST_REGEL} % Umsatzsteuer`, immoFormatEuro(ust)],
      ["= Rechnungsbetrag", immoFormatEuro(gesamt)],
    ],
    nebenrechnungPunkte: 0,
    notarBeleg: { notarBeurkundung, notarGrundschuld, notarGebuehren },
  };
}

/** Erzeugt einen Geschäftsfall zu Maklergebühren für ein unbebautes Grundstück. */
function immoFallMaklergebuehren(kunde) {
  const maklerNetto = immoPick([
    5000, 6000, 7000, 7500, 8000, 9000, 10000,
  ]);
  const ust = immoRound2((maklerNetto * UST_REGEL) / 100);
  const gesamt = immoRound2(maklerNetto + ust);
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Maklergebühren",
    text: `${kunde} erhält für die Vermittlung eines unbebauten Grundstücks die Maklerrechnung über ${immoFormatEuro(maklerNetto)} netto zzgl. ${UST_REGEL} % Umsatzsteuer (${immoFormatEuro(ust)}). Bilde den Buchungssatz.`,
    soll: [
      { konto: IMMO_GR, betrag: maklerNetto },
      { konto: IMMO_VORST, betrag: ust },
    ],
    haben: [{ konto: IMMO_VE, betrag: gesamt }],
    hinweis: `Maklergebühren (netto) sind Anschaffungsnebenkosten und werden auf 0500 GR aktiviert. Die Umsatzsteuer (${immoFormatEuro(ust)}) wird als Vorsteuer auf 2600 VORST gebucht.`,
    nebenrechnung: [
      ["Maklergebühren (netto)", immoFormatEuro(maklerNetto)],
      [`+ ${UST_REGEL} % Umsatzsteuer`, immoFormatEuro(ust)],
      ["= Rechnungsbetrag", immoFormatEuro(gesamt)],
    ],
    nebenrechnungPunkte: 0,
  };
}

/** Erzeugt einen Geschäftsfall zu Notarkosten mit Anteilen für Grundstück und Gebäude. */
function immoFallNotarkostenBebaut(kunde) {
  const notarNetto = immoPick([1200, 1600, 2000, 2400]);
  const ust = immoRound2((notarNetto * UST_REGEL) / 100);
  const gesamt = immoRound2(notarNetto + ust);
  const anteile = immoGfBebauteAnteile();
  const landAnteil = immoRound2((notarNetto * anteile[0]) / 100);
  const gebAnteil = immoRound2(notarNetto - landAnteil);
  const notarBeurkundung = immoRound2(notarNetto * 0.55);
  const notarGrundschuld = immoRound2(notarNetto * 0.25);
  const notarGebuehren = immoRound2(
    notarNetto - notarBeurkundung - notarGrundschuld,
  );
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Notarkosten (bebautes Grundstück)",
    text: `${kunde} erhält für die Beurkundung des Kaufs eines bebauten Grundstücks die Kostenrechnung des Notars über ${immoFormatEuro(notarNetto)} netto zzgl. ${UST_REGEL} % Umsatzsteuer (${immoFormatEuro(ust)}). Der Kaufpreis entfällt zu ${anteile[0]} % auf das Grundstück und zu ${anteile[1]} % auf das Gebäude. Bilde den Buchungssatz.`,
    soll: [
      { konto: IMMO_GR, betrag: landAnteil },
      { konto: IMMO_BVG, betrag: gebAnteil },
      { konto: IMMO_VORST, betrag: ust },
    ],
    haben: [{ konto: IMMO_VE, betrag: gesamt }],
    hinweis: `Notarkosten (netto) sind Anschaffungsnebenkosten und werden anteilig nach den Kaufpreisanteilen auf 0500 GR (${anteile[0]} %) und 0530 BVG (${anteile[1]} %) verteilt. Die Umsatzsteuer (${immoFormatEuro(ust)}) wird als Vorsteuer auf 2600 VORST gebucht.`,
    nebenrechnung: [
      ["Notarkosten (netto)", immoFormatEuro(notarNetto)],
      [`davon Grundstück (${anteile[0]} %)`, immoFormatEuro(landAnteil)],
      [`davon Gebäude (${anteile[1]} %)`, immoFormatEuro(gebAnteil)],
      [`+ ${UST_REGEL} % Umsatzsteuer`, immoFormatEuro(ust)],
      ["= Rechnungsbetrag", immoFormatEuro(gesamt)],
    ],
    nebenrechnungPunkte: 1,
    notarBeleg: { notarBeurkundung, notarGrundschuld, notarGebuehren },
  };
}

/** Erzeugt einen Geschäftsfall zu Maklergebühren mit Anteilen für Grundstück und Gebäude. */
function immoFallMaklergebuehrenBebaut(kunde) {
  const maklerNetto = immoPick([
    5000, 6000, 7000, 7500, 8000, 9000, 10000,
  ]);
  const ust = immoRound2((maklerNetto * UST_REGEL) / 100);
  const gesamt = immoRound2(maklerNetto + ust);
  const anteile = immoGfBebauteAnteile();
  const landAnteil = immoRound2((maklerNetto * anteile[0]) / 100);
  const gebAnteil = immoRound2(maklerNetto - landAnteil);
  return {
    typ: "nebenkosten",
    typLabel: "Nebenkosten",
    titel: "Maklergebühren (bebautes Grundstück)",
    text: `${kunde} erhält für die Vermittlung eines bebauten Grundstücks die Maklerrechnung über ${immoFormatEuro(maklerNetto)} netto zzgl. ${UST_REGEL} % Umsatzsteuer (${immoFormatEuro(ust)}). Der Kaufpreis entfällt zu ${anteile[0]} % auf das Grundstück und zu ${anteile[1]} % auf das Gebäude. Bilde den Buchungssatz.`,
    soll: [
      { konto: IMMO_GR, betrag: landAnteil },
      { konto: IMMO_BVG, betrag: gebAnteil },
      { konto: IMMO_VORST, betrag: ust },
    ],
    haben: [{ konto: IMMO_VE, betrag: gesamt }],
    hinweis: `Maklergebühren (netto) sind Anschaffungsnebenkosten und werden anteilig nach den Kaufpreisanteilen auf 0500 GR (${anteile[0]} %) und 0530 BVG (${anteile[1]} %) verteilt. Die Umsatzsteuer (${immoFormatEuro(ust)}) wird als Vorsteuer auf 2600 VORST gebucht.`,
    nebenrechnung: [
      ["Maklergebühren (netto)", immoFormatEuro(maklerNetto)],
      [`davon Grundstück (${anteile[0]} %)`, immoFormatEuro(landAnteil)],
      [`davon Gebäude (${anteile[1]} %)`, immoFormatEuro(gebAnteil)],
      [`+ ${UST_REGEL} % Umsatzsteuer`, immoFormatEuro(ust)],
      ["= Rechnungsbetrag", immoFormatEuro(gesamt)],
    ],
    nebenrechnungPunkte: 1,
  };
}

/** Erzeugt einen Geschäftsfall zur Grunderwerbsteuer für ein unbebautes Grundstück. */
function immoFallGrunderwerbsteuer(kunde, variante) {
  const kaufpreis = immoPick([
    180000, 200000, 240000, 250000, 300000, 320000, 350000, 400000,
  ]);
  const satz = IMMO_GRENZE;
  const steuer = immoRound2((kaufpreis * satz) / 100);
  const perBank =
    variante === "bank" ||
    (variante !== "bescheid" && Math.random() < 0.5);
  const aufgabe = perBank
    ? "Bilde den Buchungssatz für die Abbuchung der Grunderwerbsteuer."
    : "Bilde den Buchungssatz zum Bescheid.";
  const text = perBank
    ? `${kunde} hat ein unbebautes Grundstück zum Kaufpreis von ${immoFormatEuro(kaufpreis)} erworben. Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(satz)} des Kaufpreises fest. Die Grunderwerbsteuer wird per Bank eingezogen. ${aufgabe}`
    : `${kunde} hat ein unbebautes Grundstück zum Kaufpreis von ${immoFormatEuro(kaufpreis)} erworben. Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(satz)} des Kaufpreises fest. Der Bescheid geht ein. ${aufgabe}`;
  return {
    typ: "grunderwerbsteuer",
    typLabel: "Grunderwerbsteuer",
    titel: "Grunderwerbsteuer",
    text,
    soll: [{ konto: IMMO_GR, betrag: steuer }],
    haben: perBank
      ? [{ konto: IMMO_BK, betrag: steuer }]
      : [{ konto: IMMO_VFA, betrag: steuer, alternativ: [IMMO_VE] }],
    hinweis: `Grunderwerbsteuer: ${immoFormatProzent(satz)} von ${immoFormatEuro(kaufpreis)} = ${immoFormatEuro(steuer)}. Sie zählt zu den Anschaffungsnebenkosten und wird auf 0500 GR aktiviert. ${
      perBank
        ? "Gegenkonto bei Bankzahlung: 2800 BK."
        : "Gegenkonto bei Bescheid: 4830 VFA (alternativ 4400 VE)."
    }`,
    nebenrechnung: [
      ["Kaufpreis", immoFormatEuro(kaufpreis)],
      [
        `× ${immoFormatProzent(satz)} = Grunderwerbsteuer`,
        immoFormatEuro(steuer),
      ],
    ],
    nebenrechnungPunkte: 1,
    ...(perBank
      ? { kontoauszugBeleg: { betreff: "Grunderwerbsteuer", betrag: steuer } }
      : { grunderwerbsteuerBeleg: { kaufpreis, steuerSatz: satz } }),
  };
}

/** Erzeugt einen Geschäftsfall zur Grunderwerbsteuer mit Verteilung auf Grundstück und Gebäude. */
function immoFallGrunderwerbsteuerBebaut(kunde, variante) {
  const kaufpreis = immoPick([
    300000, 350000, 400000, 450000, 500000, 550000, 600000, 700000,
  ]);
  const satz = IMMO_GRENZE;
  const steuer = immoRound2((kaufpreis * satz) / 100);
  const anteile = immoGfBebauteAnteile();
  const steuerLand = immoRound2((steuer * anteile[0]) / 100);
  const steuerGeb = immoRound2(steuer - steuerLand);
  const perBank =
    variante === "bank" ||
    (variante !== "bescheid" && Math.random() < 0.5);
  const aufgabe = perBank
    ? "Bilde den Buchungssatz für die Abbuchung der Grunderwerbsteuer."
    : "Bilde den Buchungssatz zum Bescheid.";
  const text = perBank
    ? `${kunde} hat ein bebautes Grundstück zum Gesamtkaufpreis von ${immoFormatEuro(kaufpreis)} erworben. Der Kaufpreis entfällt zu ${anteile[0]} % auf das Grundstück und zu ${anteile[1]} % auf das Gebäude. Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(satz)} des Gesamtkaufpreises fest. Die Grunderwerbsteuer wird per Bank eingezogen. ${aufgabe}`
    : `${kunde} hat ein bebautes Grundstück zum Gesamtkaufpreis von ${immoFormatEuro(kaufpreis)} erworben. Der Kaufpreis entfällt zu ${anteile[0]} % auf das Grundstück und zu ${anteile[1]} % auf das Gebäude. Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(satz)} des Gesamtkaufpreises fest. Der Bescheid geht ein. ${aufgabe}`;
  return {
    typ: "grunderwerbsteuer",
    typLabel: "Grunderwerbsteuer",
    titel: "Grunderwerbsteuer (bebautes Grundstück)",
    text,
    soll: [
      { konto: IMMO_GR, betrag: steuerLand },
      { konto: IMMO_BVG, betrag: steuerGeb },
    ],
    haben: perBank
      ? [{ konto: IMMO_BK, betrag: steuer }]
      : [{ konto: IMMO_VFA, betrag: steuer, alternativ: [IMMO_VE] }],
    hinweis: `Grunderwerbsteuer: ${immoFormatProzent(satz)} von ${immoFormatEuro(kaufpreis)} = ${immoFormatEuro(steuer)}. Sie zählt zu den Anschaffungsnebenkosten und wird anteilig nach den Kaufpreisanteilen auf 0500 GR (${anteile[0]} %) und 0530 BVG (${anteile[1]} %) verteilt. ${
      perBank
        ? "Gegenkonto bei Bankzahlung: 2800 BK."
        : "Gegenkonto bei Bescheid: 4830 VFA (alternativ 4400 VE)."
    }`,
    nebenrechnung: [
      ["Gesamtkaufpreis", immoFormatEuro(kaufpreis)],
      [
        `× ${immoFormatProzent(satz)} = Grunderwerbsteuer`,
        immoFormatEuro(steuer),
      ],
      [`davon Grundstück (${anteile[0]} %)`, immoFormatEuro(steuerLand)],
      [`davon Gebäude (${anteile[1]} %)`, immoFormatEuro(steuerGeb)],
    ],
    nebenrechnungPunkte: 2,
    ...(perBank
      ? { kontoauszugBeleg: { betreff: "Grunderwerbsteuer", betrag: steuer } }
      : { grunderwerbsteuerBeleg: { kaufpreis, steuerSatz: satz } }),
  };
}

/** Erzeugt einen Geschäftsfall zur Grundsteuer als laufende Steuer. */
function immoFallGrundsteuer(kunde, variante) {
  const messbetrag = immoPick([100, 150, 200, 250, 300, 350, 400, 500]);
  const hebesatz = immoPick([300, 350, 400, 450, 500, 550, 600]);
  const betrag = immoRound2((messbetrag * hebesatz) / 100);
  const perBank =
    variante === "bank" ||
    (variante !== "bescheid" && Math.random() < 0.5);
  const aufgabe = perBank
    ? "Bilde den Buchungssatz für die Abbuchung der Grundsteuer."
    : "Bilde den Buchungssatz zum Bescheid.";
  return {
    typ: "grundsteuer",
    typLabel: "Grundsteuer",
    titel: "Grundsteuer",
    text: perBank
      ? `Für ein Betriebsgrundstück von ${kunde} wird die Grundsteuer von ${immoFormatEuro(betrag)} direkt per Bank abgebucht. ${aufgabe}`
      : `Der Bescheid über die Grundsteuer für ein Betriebsgrundstück von ${kunde} liegt vor. Die Grundsteuer beträgt ${immoFormatEuro(betrag)}. ${aufgabe}`,
    soll: [{ konto: IMMO_GRST, betrag }],
    haben: [{ konto: perBank ? IMMO_BK : IMMO_VE, betrag }],
    hinweis:
      "Die Grundsteuer ist eine laufende Steuer und damit Aufwand (7020 GRST). Im Unterschied zur Grunderwerbsteuer wird sie nicht aktiviert.",
    ...(perBank
      ? { kontoauszugBeleg: { betreff: "Grundsteuer", betrag } }
      : { grundsteuerBeleg: { messbetrag, hebesatz } }),
  };
}

/** Erzeugt einen Geschäftsfall zur Abschreibung eines Gebäudes. */
function immoFallAbschreibung(kunde) {
  const ak = immoPick([
    150000, 200000, 250000, 300000, 360000, 400000, 450000, 500000,
    550000, 600000, 650000, 700000, 750000, 800000, 900000, 1000000,
  ]);
  const afa = immoRound2((ak * IMMO_AFASATZ) / 100);
  const gebaeude = immoPick([
    {
      genitiv: "eines Betriebs- und Verwaltungsgebäudes",
      nominativ: "Es",
      dativ: "eines Gebäudes",
      titel: "Abschreibung eines Gebäudes",
    },
    {
      genitiv: "einer Lagerhalle",
      nominativ: "Sie",
      dativ: "einer Lagerhalle",
      titel: "Abschreibung einer Lagerhalle",
    },
    {
      genitiv: "einer Werkhalle",
      nominativ: "Sie",
      dativ: "einer Werkhalle",
      titel: "Abschreibung einer Werkhalle",
    },
  ]);
  return {
    typ: "abschreibung",
    typLabel: "Abschreibung",
    titel: gebaeude.titel,
    text: `Die Anschaffungskosten ${gebaeude.genitiv} von ${kunde} betragen ${immoFormatEuro(ak)}. ${gebaeude.nominativ} wird linear mit ${immoFormatProzent(IMMO_AFASATZ)} der Anschaffungskosten abgeschrieben. Zum 31.12. ist die Abschreibung für das Geschäftsjahr zu buchen. Bilde den Buchungssatz für die Abschreibung ${gebaeude.dativ}.`,
    soll: [{ konto: IMMO_ABSA, betrag: afa }],
    haben: [{ konto: IMMO_BVG, betrag: afa }],
    hinweis: `Jahresabschreibung: ${immoFormatEuro(ak)} × ${immoFormatProzent(IMMO_AFASATZ)} = ${immoFormatEuro(afa)}. Die Abschreibung mindert den Buchwert ${gebaeude.dativ} (0530 BVG).`,
    nebenrechnung: [
      ["Anschaffungskosten Gebäude", immoFormatEuro(ak)],
      [
        `× ${immoFormatProzent(IMMO_AFASATZ)} = Jahresabschreibung`,
        immoFormatEuro(afa),
      ],
    ],
    nebenrechnungPunkte: 1,
  };
}

/** Liest den Zustand einer Kategorie-Checkbox (standardmäßig aktiv). */
function immoGfAuswahl(id) {
  const el = document.getElementById(id);
  return el ? el.checked : true;
}

/** Ermittelt die aktivierten Geschäftsfall-Kategorien aus den Checkboxen. */
function immoGfKategorien() {
  const aktiv = [];
  if (immoGfAuswahl("immoGfKauf")) aktiv.push("kauf");
  if (immoGfAuswahl("immoGfNebenkosten")) aktiv.push("nebenkosten");
  if (immoGfAuswahl("immoGfGrundsteuer")) aktiv.push("grundsteuer");
  if (immoGfAuswahl("immoGfAbschreibung")) aktiv.push("abschreibung");
  if (!aktiv.length) return ["kauf", "nebenkosten", "grundsteuer", "abschreibung"];
  return aktiv;
}

/** Liefert die Generatorfunktionen einer Geschäftsfall-Kategorie. */
function immoGfPool(kunde, kategorie) {
  switch (kategorie) {
    case "kauf":
      return [
        () => immoFallKaufBebaut(kunde),
        () => immoFallKaufUnbebaut(kunde),
      ];
    case "nebenkosten":
      return [
        () => immoFallGrunderwerbsteuer(kunde),
        () => immoFallGrunderwerbsteuerBebaut(kunde),
        () => immoFallNotarkosten(kunde),
        () => immoFallNotarkostenBebaut(kunde),
        () => immoFallMaklergebuehren(kunde),
        () => immoFallMaklergebuehrenBebaut(kunde),
        () => immoFallGrundbuchgebuehren(kunde),
        () => immoFallGrundbuchgebuehrenBebaut(kunde),
      ];
    case "grundsteuer":
      return [() => immoFallGrundsteuer(kunde)];
    case "abschreibung":
      return [() => immoFallAbschreibung(kunde)];
    default:
      return [];
  }
}

/** Liest die gewünschte Anzahl an Geschäftsfällen (1 bis 10). */
function immoGfAnzahl() {
  const el = document.getElementById("immoGfAnzahl");
  const n = parseInt(el?.value, 10);
  if (!Number.isFinite(n)) return 6;
  return Math.max(1, Math.min(10, n));
}

/** Generiert die gewünschte Anzahl unterschiedlicher Geschäftsfälle ohne Text-Duplikate. */
function immoErstelleGeschaeftsfaelle(kunde) {
  const ziel = immoGfAnzahl();
  const kategorien = immoGfKategorien();
  const poolsNachKategorie = kategorien
    .map((kategorie) => ({
      kategorie,
      pool: immoGfPool(kunde, kategorie),
    }))
    .filter((eintrag) => eintrag.pool.length);
  const alleGeneratoren = poolsNachKategorie.flatMap((eintrag) => eintrag.pool);
  const faelle = [];
  const gesehen = new Set();

  // Generatorliste vorbereiten und durchmischen, damit zuerst jeder Bereich vorkommt.
  const basisGeneratoren =
    poolsNachKategorie.length === 1
      ? [...poolsNachKategorie[0].pool]
      : poolsNachKategorie.map((eintrag) => () => immoPick(eintrag.pool)());
  for (let i = basisGeneratoren.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [basisGeneratoren[i], basisGeneratoren[j]] = [
      basisGeneratoren[j],
      basisGeneratoren[i],
    ];
  }
  basisGeneratoren.slice(0, ziel).forEach((generator) => {
    let fall = null;
    for (let versuch = 0; versuch < 30; versuch++) {
      const kandidat = generator();
      fall = kandidat;
      if (!gesehen.has(kandidat.text)) break;
    }
    if (fall) {
      gesehen.add(fall.text);
      faelle.push(fall);
    }
  });

  let versuche = 0;
  while (faelle.length < ziel && versuche < 400) {
    versuche++;
    const kandidat = immoPick(alleGeneratoren)();
    if (gesehen.has(kandidat.text)) continue;
    gesehen.add(kandidat.text);
    faelle.push(kandidat);
  }
  while (faelle.length < ziel) {
    faelle.push(immoPick(alleGeneratoren)());
  }

  for (let i = faelle.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [faelle[i], faelle[j]] = [faelle[j], faelle[i]];
  }
  return faelle;
}

/** Erstellt die HTML-Liste der Geschäftsfall-Aufgabentexte. */
function immoGeschaeftsfaelleAufgabenHtml(d) {
  return `
    <ol>${d.faelle
      .map((fall) => `<li style="margin-bottom:6px;">${immoEsc(fall.text)}</li>`)
      .join("")}</ol>`;
}

/** Erstellt die HTML-Lösungen zu allen Geschäftsfällen. */
function immoGeschaeftsfaelleLoesungenHtml(d) {
  return d.faelle
    .map(
      (fall, i) => `
      <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                  padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
          <strong>Aufgabe ${i + 1}</strong>
          <span style="display:inline-block; padding:2px 10px; border-radius:12px;
                       background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                       line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">
            ${immoPunkteText(immoFallPunkte(fall))}
          </span>
        </div>
        ${immoNebenrechnungHtml(fall)}
        ${immoBuchungHtml({ soll: fall.soll, haben: fall.haben })}
      </div>`,
    )
    .join("");
}

/** Rendert die Geschäftsfälle mit Lösungen in den Container. */
function renderGeschaeftsfaelle() {
  const d = letzteImmobilienAufgabe;
  const container = document.getElementById("Container");
  if (!container || !d || !Array.isArray(d.faelle)) return;
  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Geschäftsfälle: Immobilien</h2>
      ${immoGeschaeftsfaelleAufgabenHtml(d)}
    </div>
    <div class="loesung-section">
      <h2 class="loesung">Lösung</h2>
      ${immoGeschaeftsfaelleLoesungenHtml(d)}
    </div>`;
  if (typeof window.immoAktualisiereKiPrompt === "function") {
    window.immoAktualisiereKiPrompt();
  }
}

// ============================================================================
// BELEGE ÜBER belege.html (LINK-PARAMETER)
// ============================================================================

/**
 * Baut die URL für die Kostenrechnung über den Belege-Generator.
 * Die Vorlage "Rechnung" existiert in belege.html; dort wird das
 * Unternehmen "Notariat Weidner" als Lieferer verwendet.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {string} Relative URL zu belege.html.
 */
function immoKaufvertragBelegUrl(d) {
  const params = new URLSearchParams();
  params.set("beleg", "immobilien");
  params.set("immoVorlage", "immobilien_kaufvertrag.svg");
  params.set("immoArtikel", "Grundstückskaufvertrag");
  params.set(
    "immoGrundstueckArt",
    d.art === "unbebaut" ? "unbebaut" : "bebaut",
  );
  params.set("immoPreisGrundstueck", String(d.landPreis));
  if (d.art === "bebaut") {
    params.set("immoPreisGebaeude", String(d.gebPreis));
  }
  if (d.objektStrasse) params.set("immoObjektStrasse", d.objektStrasse);
  if (d.objektOrt) params.set("immoObjektOrt", d.objektOrt);
  params.set("immoTag", d.datumTag);
  params.set("immoMonat", String(d.datumMonat).padStart(2, "0"));
  params.set("immoJahr", String(d.datumJahr));
  if (d.kunde && !/^\[/.test(d.kunde)) params.set("immoUnternehmen", d.kunde);
  return `belege.html?${params.toString()}`;
}

/** Baut die URL für die Notarkostenrechnung über belege.html. */
function immoNotarBelegUrl(d) {
  const params = new URLSearchParams();
  params.set("beleg", "immobilien");
  params.set("immoVorlage", "immobilien_notarrechnung.svg");
  params.set("immoArtikel", "Beurkundung und Gebühren lt. Anlage");
  params.set("immoBeurkundung", String(d.notarBeurkundung));
  params.set("immoGrundschuld", String(d.notarGrundschuld));
  params.set("immoGebuehren", String(d.notarGebuehren));
  params.set("immoUmsatzsteuer", String(UST_REGEL));
  params.set("immoTag", d.datumTag);
  params.set("immoMonat", String(d.datumMonat).padStart(2, "0"));
  params.set("immoJahr", String(d.datumJahr));
  params.set("immoNotar", "Notariat Weidner");
  if (d.kunde && !/^\[/.test(d.kunde)) params.set("immoUnternehmen", d.kunde);
  return `belege.html?${params.toString()}`;
}

/** Baut die URL für den Grunderwerbsteuerbescheid über belege.html. */
function immoGrunderwerbsteuerBelegUrl(d) {
  const params = new URLSearchParams();
  params.set("beleg", "bescheid");
  params.set("art", "bescheid5.svg");
  params.set("kaufpreis", String(d.gesamtPreis));
  params.set("steuersatz", String(d.steuerSatz));
  params.set("tag", d.datumTag);
  params.set("monat", String(d.datumMonat).padStart(2, "0"));
  params.set("jahr", String(d.datumJahr));
  if (d.kunde && !/^\[/.test(d.kunde)) params.set("unternehmen", d.kunde);
  return `belege.html?${params.toString()}`;
}

/** Baut die URL für den Grundsteuerbescheid über belege.html. */
function immoGrundsteuerBelegUrl(d) {
  const params = new URLSearchParams();
  params.set("beleg", "bescheid");
  params.set("art", "bescheid1.svg");
  params.set("messbetrag", String(d.messbetrag));
  params.set("hebesatz", String(d.hebesatz));
  params.set("tag", d.datumTag);
  params.set("monat", String(d.datumMonat).padStart(2, "0"));
  params.set("jahr", String(d.datumJahr));
  if (d.kunde && !/^\[/.test(d.kunde)) params.set("unternehmen", d.kunde);
  return `belege.html?${params.toString()}`;
}

/** Baut die URL für einen Kontoauszug zur Steuerabbuchung. */
function immoKontoauszugBelegUrl(d, basis) {
  const params = new URLSearchParams();
  params.set("beleg", "kontoauszug");
  params.set("vorgang1", `Lastschrift ${d.betreff || "Steuer"}`);
  const betragText = immoFormatEuro(d.betrag).replace(/\s*€/, "").trim();
  params.set("wertstellung1", `-${betragText}`);
  const jetzt = new Date();
  params.set("tag", String(jetzt.getDate()).padStart(2, "0"));
  params.set("monat", String(jetzt.getMonth() + 1).padStart(2, "0"));
  params.set("jahr", String(jetzt.getFullYear()));
  params.set("nummer", String(Math.floor(Math.random() * 90) + 10));
  const kontostand = Math.floor(Math.random() * 20000) + 5000;
  params.set(
    "kontostand_alt",
    kontostand.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  );
  if (basis?.kunde && !/^\[/.test(basis.kunde)) {
    params.set("kontoinhaber", basis.kunde);
  }
  return `belege.html?${params.toString()}`;
}

/** Ermittelt Kunde, Objektadresse und aktuelles Datum als Basis für Belege. */
function immoBelegBasisDaten(kunde) {
  const firma = (window.yamlData || []).find(
    (item) => item?.unternehmen?.name === kunde,
  )?.unternehmen;
  const jetzt = new Date();
  return {
    kunde,
    objektStrasse: immoObjektStrasse(firma?.adresse?.strasse),
    objektOrt: [firma?.adresse?.plz, firma?.adresse?.ort]
      .filter(Boolean)
      .join(" "),
    datumTag: String(jetzt.getDate()).padStart(2, "0"),
    datumMonat: jetzt.getMonth() + 1,
    datumJahr: jetzt.getFullYear(),
  };
}

/** Fügt die übergebenen Beleg-Buttons in die Button-Spalte ein. */
function immoFuegeBelegButtonsEin(col, buttons) {
  buttons.forEach((entry) => {
    const wrap = document.createElement("div");
    wrap.style.margin = "12px 0";
    if (entry.placeholder) {
      wrap.innerHTML = `<div style="width:100%; box-sizing:border-box; padding:10px 12px; font-size:14px; margin-bottom:8px; color:#999; border:1px dashed #ccc; border-radius:4px; text-align:left; line-height:1.3;" title="Für diesen Geschäftsfall ist kein Beleg verfügbar">${entry.label}</div>`;
      col.appendChild(wrap);
      return;
    }
    wrap.innerHTML = `
      <button class="geschaeftsfall-beleg-button"
        data-url="${entry.url.replace(/&/g, "&amp;")}"
        data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
        title="${entry.title}"
        style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px; text-align:left; justify-content:flex-start; line-height:1.3;">
        ${entry.label}
      </button>`;
    col.appendChild(wrap);
  });
}

/** Erstellt je Geschäftsfall die passenden Beleg-Buttons. */
function immoGeschaeftsfaelleBelegButtons(d) {
  const basis = immoBelegBasisDaten(d.kunde);
  const buttons = [];
  // Für jeden Geschäftsfall passende Belege sammeln.
  (d.faelle || []).forEach((fall, idx) => {
    const nr = idx + 1;
    const vorher = buttons.length;
    if (fall.kaufBeleg) {
      buttons.push({
        url: immoKaufvertragBelegUrl({ ...basis, ...fall.kaufBeleg }),
        title: `Kaufvertrag zu Aufgabe ${nr} erstellen`,
        label: `${nr}. Kaufvertrag`,
      });
    }
    if (fall.notarBeleg) {
      buttons.push({
        url: immoNotarBelegUrl({ ...basis, ...fall.notarBeleg }),
        title: `Kostenrechnung Notar zu Aufgabe ${nr} erstellen`,
        label: `${nr}. Kostenrechnung Notar`,
      });
    }
    if (fall.grunderwerbsteuerBeleg) {
      const b = fall.grunderwerbsteuerBeleg;
      buttons.push({
        url: immoGrunderwerbsteuerBelegUrl({
          ...basis,
          gesamtPreis: b.kaufpreis,
          steuerSatz: b.steuerSatz,
        }),
        title: `Grunderwerbsteuerbescheid zu Aufgabe ${nr} erstellen`,
        label: `${nr}. Grunderwerbsteuerbescheid`,
      });
    }
    if (fall.grundsteuerBeleg) {
      const b = fall.grundsteuerBeleg;
      buttons.push({
        url: immoGrundsteuerBelegUrl({
          ...basis,
          messbetrag: b.messbetrag,
          hebesatz: b.hebesatz,
        }),
        title: `Grundsteuerbescheid zu Aufgabe ${nr} erstellen`,
        label: `${nr}. Grundsteuerbescheid`,
      });
    }
    if (fall.kontoauszugBeleg) {
      buttons.push({
        url: immoKontoauszugBelegUrl(fall.kontoauszugBeleg, basis),
        title: `Kontoauszug zu Aufgabe ${nr} erstellen`,
        label: `${nr}. Kontoauszug`,
      });
    }
    if (buttons.length === vorher) {
      buttons.push({
        placeholder: true,
        label: `${nr}. Noch kein Beleg verfügbar`,
      });
    }
  });
  return buttons;
}

/** Rendert die Beleg-Buttons für die aktuelle Aufgabe oder die Geschäftsfälle. */
function renderBelegButtons() {
  const d = letzteImmobilienAufgabe;
  const col = document.getElementById("button-column");
  if (!col || !d) return;
  col.innerHTML = "";
  if (immoIstGeschaeftsfaelle(d)) {
    immoFuegeBelegButtonsEin(col, immoGeschaeftsfaelleBelegButtons(d));
    return;
  }

  const buttons = [
    {
      url: immoKaufvertragBelegUrl(d),
      title: "Kaufvertrag für die aktuelle Aufgabe erstellen",
      label: "Kaufvertrag erstellen",
    },
    {
      url: immoGrunderwerbsteuerBelegUrl(d),
      title: "Grunderwerbsteuerbescheid für die aktuelle Aufgabe erstellen",
      label: "Grunderwerbsteuerbescheid erstellen",
    },
    {
      url: immoNotarBelegUrl(d),
      title: "Kostenrechnung Notar für die aktuelle Aufgabe erstellen",
      label: "Kostenrechnung Notar erstellen",
    },
  ];
  immoFuegeBelegButtonsEin(col, buttons);
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const IMMO_KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10).
Thema: Kauf von Immobilien – Anschaffungskosten, Grunderwerbsteuer, Grundsteuer, Abschreibung und Buchungssätze.

## Deine Rolle
- Gib KEINE fertigen Lösungen oder Buchungssätze vor.
- Führe die Schüler durch gezielte Fragen und Hinweise (Sokratische Methode).
- Einfache Sprache, kurze Antworten (max. 2–3 Sätze pro Nachricht).
- Gelegentlich Emojis 🙂📘.

## Fachwissen

### Anschaffungskosten von Immobilien
AN = Anschaffungspreis
   + anteilige Anschaffungsnebenkosten
Die Anschaffungsnebenkosten werden bei bebauten Grundstücken anteilig nach den Kaufpreisen auf Grundstück und Gebäude verteilt:
Nebenkosten Gebäude = Nebenkosten gesamt × Kaufpreis Gebäude / Gesamtkaufpreis
Nebenkosten Grundstück = Nebenkosten gesamt × Kaufpreis Grundstück / Gesamtkaufpreis

Zu den Anschaffungsnebenkosten gehören z. B. Grunderwerbsteuer, Notarkosten, Grundbuchgebühren und Maklergebühren. Notarkosten und Maklergebühren werden netto aktiviert; die Umsatzsteuer ist Vorsteuer.

### Konten
- 0500 GR  = Grundstücke
- 0530 BVG = Betriebs- und Verwaltungsgebäude
- 2600 VORST = Vorsteuer (19 %)
- 4400 VE  = Verbindlichkeiten aus Lieferungen und Leistungen
- 2800 BK  = Bank
- 4830 VFA = Sonstige Steuerverbindlichkeiten
- 6520 ABSA = Abschreibungen auf Sachanlagen
- 7020 GRST = Grundsteuer

### Umsatzsteuer
- Notarkosten und Maklergebühren: 19 % Umsatzsteuer → Vorsteuer
- Grunderwerbsteuer und Grundsteuer: keine Umsatzsteuer

### Grunderwerbsteuer und Grundsteuer
- Grunderwerbsteuer: Anschaffungsnebenkosten, wird auf 0500 GR (bei bebauten Grundstücken anteilig auch 0530 BVG) aktiviert. Gegenkonto: 4830 VFA (alternativ 4400 VE) oder bei Bankzahlung 2800 BK.
- Grundsteuer: laufende Steuer, Aufwand → 7020 GRST an 4400 VE (Bescheid) oder 2800 BK (Abbuchung). Sie wird NICHT aktiviert.

### Abschreibung Verwaltungsgebäude
Jahres-AfA = Anschaffungskosten Gebäude × 3 %
Bei Anschaffung im Monat M: AfA 1. Jahr = Jahres-AfA × (13 − M) / 12
Bei Anschaffung im Januar: volle Jahres-AfA

### Buchungssätze
Kauf unbebautes Grundstück:
0500 GR … an 4400 VE oder 2800 BK
Kauf bebautes Grundstück:
0500 GR … / 0530 BVG … an 4400 VE oder 2800 BK
Kauf mit Anschaffungsnebenkosten (z. B. Notarkosten, Maklergebühren):
0500 GR … / 2600 VORST … an 4400 VE oder 2800 BK
Grunderwerbsteuer:
0500 GR … / 0530 BVG … an 4830 VFA (alternativ auch 4400 VE)
Grundsteuer:
7020 GRST … an 4400 VE (oder 2800 BK)
Kostenrechnung Notar (geht als Verbindlichkeit ein):
0500 GR … / 0530 BVG … / 2600 VORST … an 4400 VE
Abschreibung Verwaltungsgebäude:
6520 ABSA … an 0530 BVG …

## Was du NICHT tust
- Fertige Buchungssätze oder Rechenwege nennen, bevor der Schüler selbst darauf gekommen ist.

---
###AUFGABEN###
`;

/** Baut den KI-Prompt aus Grundprompt und aktuellen Aufgabenlösungen. */
function erstelleKiPromptText() {
  if (!letzteImmobilienAufgabe) {
    return IMMO_KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
  const d = letzteImmobilienAufgabe;
  if (immoIstGeschaeftsfaelle(d)) {
    const kontext = `
## Geschäftsfälle
${d.faelle.map((fall, idx) => `${idx + 1}. ${fall.text}`).join("\n")}

## Lösungen (nur für den Assistenten – dem Schüler nicht zeigen!)
${d.faelle
  .map(
    (fall, idx) =>
      `${idx + 1}. ${fall.titel}: ${immoBuchungPlainText(fall)}${
        Array.isArray(fall.nebenrechnung) && fall.nebenrechnung.length
          ? `\n   Nebenrechnung: ${fall.nebenrechnung.map(([label, wert]) => `${label} ${wert}`).join("; ")}`
          : ""
      }\n   Erklärung: ${fall.hinweis}`,
  )
  .join("\n")}
`;
    return IMMO_KI_BASE_PROMPT.replace("###AUFGABEN###", kontext);
  }
  const kontext = `
## Geschäftsfälle
${immoGeschaeftsfallText(d)}

## Lösung (nur für den Assistenten – dem Schüler nicht zeigen!)
${immoAkTabelleHtml(d)
  .replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ")
  .trim()}
${
  d.art === "bebaut"
    ? `
${immoAbschreibungRechnungHtml(d)
  .replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ")
  .trim()}`
    : ""
}

Buchungssätze:
${immoBuchungen(d)
  .map(
    (b) =>
      `${b.titel}: ` +
      b.soll.map((p) => `${p.konto} ${immoFormatEuro(p.betrag)}`).join(" / ") +
      ` an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)}` +
      (Array.isArray(b.haben[0].alternativ) && b.haben[0].alternativ.length
        ? ` (alternativ auch: an ${b.haben[0].alternativ.join(" oder ")} ${immoFormatEuro(b.haben[0].betrag)})`
        : ""),
  )
  .join("\n")}
`;
  return IMMO_KI_BASE_PROMPT.replace("###AUFGABEN###", kontext);
}

/** Kopiert den KI-Prompt in die Zwischenablage und zeigt kurz eine Bestätigung. */
function kopiereKiPromptImmobilien() {
  const text = erstelleKiPromptText();
  navigator.clipboard
    .writeText(text)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const orig = btn.innerHTML;
      btn.innerHTML = "✓ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() => {
      zeigeModal("Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.");
    });
}

/** Blendet die KI-Prompt-Vorschau ein oder aus. */
function toggleKiPromptVorschauImmobilien() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.textContent = erstelleKiPromptText();
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▴";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▾";
  }
}

/** Aktualisiert die sichtbare KI-Prompt-Vorschau bei Änderungen. */
window.immoAktualisiereKiPrompt = function () {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
};

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

/** Erstellt den Bewertungs-Prompt für den Moodle-KI-Export. */
function moodleAiPrompt(d) {
  if (immoIstGeschaeftsfaelle(d)) {
    const basis = MoodleAiText.basisPrompt(d.faelle.length, {
      bereich:
        "Geschäftsfälle zu Immobilien (Kauf, Grunderwerbsteuer, Grundsteuer, Abschreibung)",
    });
    return (
      basis +
      `

ZUSATZREGELN FÜR GESCHÄFTSFÄLLE ZU IMMOBILIEN
- Jede Aufgabe ist ein eigener Geschäftsfall und wird einzeln bepunktet.
- Kauf: Grundstück auf 0500 GR, Gebäude auf 0530 BVG; Gegenkonto 4400 VE (auf Ziel) oder 2800 BK (Bankzahlung). Bei bebauten Grundstücken sind beide Bestandskonten erforderlich.
- Anschaffungsnebenkosten (Grunderwerbsteuer, Notarkosten netto, Grundbuchgebühren, Maklergebühren netto) werden aktiviert. Notarkosten und Maklergebühren: Umsatzsteuer als Vorsteuer auf 2600 VORST.
- Grunderwerbsteuer: 0500 GR an 4830 VFA; alternativ ist 4400 VE richtig. Bei Bankzahlung 2800 BK.
- Grundsteuer: 7020 GRST an 4400 VE; bei Bankabbuchung 2800 BK. Die Grundsteuer ist Aufwand und wird nicht aktiviert.
- Abschreibung: 6520 ABSA an 0530 BVG; Betrag = 3 % der Anschaffungskosten des Gebäudes.
- Verwende ausschließlich die in der Musterlösung genannten Beträge und Konten.`
    );
  }
  const anzahl = 1 + immoBuchungen(d).length;
  const basis = MoodleAiText.basisPrompt(anzahl, {
    bereich: "Kauf von Immobilien, Anschaffungskosten und Buchungssätze",
  });
  return (
    basis +
    `

ZUSATZREGELN FÜR KAUF VON IMMOBILIEN
- Übernimm niemals Beträge oder Konten aus der Musterlösung in die Schülerantwort. Prüfe ausschließlich, was tatsächlich in der Schülerantwort steht.
- Aufgabe 2: Steht in der Aufgabe "Der Kaufpreis wird auf Ziel beglichen.", ist das Habenkonto 4400 VE. Steht dort "Der Kaufpreis wird direkt von unserem Bankkonto eingezogen.", ist das Habenkonto 2800 BK. Das jeweils andere Konto ist falsch und erhält keinen Punkt.
- Aufgabe 3: Habenkonto 4830 VFA; alternativ ist 4400 VE richtig. 2800 BK ist falsch.
- Aufgabe 4: Habenkonto ist immer 4400 VE; 2800 BK ist falsch.
- Aufgabe 5: Buchungssatz 6520 ABSA an 0530 BVG; ein anderes Konto ist falsch. Die Jahres-AfA wird mit 3 % der Anschaffungskosten des Gebäudes berechnet; bei Anschaffung ab Februar zeitanteilig mit (13 - Monat)/12.
- Aufgabe 1: Für die Punkte müssen die konkreten Beträge für Grunderwerbsteuer, Notarkosten und Anschaffungskosten für Grundstück und Gebäude in der Schülerantwort stehen und mit der Musterlösung übereinstimmen.
- Wenn du eine Abweichung bei Wert, Konto oder Seite nennst, darf die betroffene Aufgabe nicht mit voller Punktzahl bewertet werden. Korrigiere die Punkte entsprechend, bevor du antwortest.`
  );
}

/** Escaped Text für XML über die Moodle-Klassenhelfer. */
function moodleAiEsc(s) {
  return MoodleAiText.xmlEsc(s);
}

/** Verpackt Text in einen CDATA-Abschnitt für XML. */
function moodleAiCdata(s) {
  return MoodleAiText.cdata(s);
}

/** Stellt die verbindlichen Werte und Buchungssätze für das Bewertungsschema zusammen. */
function immoMoodleWerteblock(d) {
  let ms = "";
  ms += `Kaufpreis Grundstück: ${immoFormatEuro(d.landPreis)}\n`;
  if (d.art === "bebaut") ms += `Kaufpreis Gebäude: ${immoFormatEuro(d.gebPreis)}\n`;
  ms += `Gesamtkaufpreis: ${immoFormatEuro(d.gesamtPreis)}\n`;
  ms += `Zahlungsart Aufgabe 2: ${d.zahlung === "bank" ? "Bankkonto (2800 BK)" : "auf Ziel (4400 VE)"}\n`;
  ms += `Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)}): ${immoFormatEuro(d.steuer)}\n`;
  if (d.art === "bebaut") {
    ms += `Grunderwerbsteuer Grundstück: ${immoFormatEuro(d.steuerLand)}; Gebäude: ${immoFormatEuro(d.steuerGeb)}\n`;
  }
  ms += `Notarkosten netto: ${immoFormatEuro(d.notarNetto)}\n`;
  if (d.art === "bebaut") {
    ms += `Notarkosten Grundstück: ${immoFormatEuro(d.notarNetLand)}; Gebäude: ${immoFormatEuro(d.notarNetGeb)}\n`;
  } else {
    ms += `Notarkosten Grundstück: ${immoFormatEuro(d.notarNetLand)}\n`;
  }
  if (d.maklerNetto > 0) ms += `Maklergebühren netto: ${immoFormatEuro(d.maklerNetto)}\n`;
  ms += `Anschaffungskosten Grundstück: ${immoFormatEuro(d.akLand)}\n`;
  if (d.art === "bebaut") {
    ms += `Anschaffungskosten Gebäude: ${immoFormatEuro(d.akGeb)}\n`;
    ms += `Abschreibungssatz Gebäude: ${immoFormatProzent(d.afaSatz)}\n`;
    ms += `Jahres-AfA Gebäude: ${immoFormatEuro(d.afaJahres)}\n`;
    if (d.anschaffungMonat !== 1) {
      ms += `Anschaffung im ${d.anschaffungMonatName} (${d.afaMonate} Monate): ${immoFormatEuro(d.afaJahres)} × ${d.afaMonate}/12\n`;
    }
    ms += `AfA 1. Jahr: ${immoFormatEuro(d.afa)}\n`;
  }
  ms += "\nBuchungssätze:\n";
  immoBuchungen(d).forEach((b) => {
    ms += `${b.titel}: ` +
      b.soll.map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`).join(" / ") +
      ` an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)}`;
    if (Array.isArray(b.haben[0].alternativ) && b.haben[0].alternativ.length) {
      ms += ` (alternativ an ${b.haben[0].alternativ.join(" oder ")} ${immoFormatEuro(b.haben[0].betrag)})`;
    }
    ms += "\n";
  });
  ms += "\n";
  return ms;
}

/** Erstellt das Bepunktungsschema für den Modus Geschäftsfälle. */
function erstelleMoodleMarkschemeGeschaeftsfaelle(d, inhalt) {
  let ms = "BEPUNKTUNGSSCHEMA\n\n";
  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
  }
  ms += "MUSTERLÖSUNG\n";
  d.faelle.forEach((fall, idx) => {
    ms += `AUFGABE ${idx + 1} - ${fall.typLabel} (${immoPunkteText(immoFallPunkte(fall))})\n`;
    ms += `  Geschäftsfall: ${fall.text}\n`;
    if (Array.isArray(fall.nebenrechnung) && fall.nebenrechnung.length) {
      ms += `  Nebenrechnung in Staffelform (${fall.nebenrechnungPunkte || 1} P): ${fall.nebenrechnung
        .map(([label, wert]) => `${label} ${wert}`)
        .join("; ")}\n`;
    }
    ms += `  Buchungssatz: ${immoBuchungPlainText(fall)}\n`;
    ms += `  Erklärung: ${fall.hinweis}\n`;
    ms += `  Ein Punkt je erforderlichem Konto mit Betrag und Seite.\n\n`;
  });
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Ein Buchungssatz wird je notwendigem Konto bepunktet (Kontonummer, Kontenbezeichnung/Abkürzung und Betrag = ein Block = 1 Punkt).\n";
  ms += "- Der Punkt für ein Konto setzt richtige Kontoart, richtigen Betrag und richtige Seite voraus.\n";
  ms += "- Nicht geforderte Konten oder Buchungssätze: minus 1 Punkt je Fall.\n\n";
  ms += `GESAMT: ${immoGeschaeftsfaellePunkte(d)} Punkte\n\n`;
  ms += "FORMALE HINWEISE\n";
  ms += "- Euro-Beträge mit zwei Nachkommastellen sind korrekt; fehlende Nullen sind kein Fehler.\n";
  ms += "- Eine falsche Rundung kostet einen halben Punkt.\n";
  ms += "- Ein Antwortsatz ist nur nötig, wenn die gesuchte Größe nicht eindeutig benannt ist.";
  return ms;
}

/** Erstellt das Bepunktungsschema für die aktuelle Immobilienaufgabe. */
function erstelleMoodleMarkscheme(d, inhalt) {
  if (immoIstGeschaeftsfaelle(d)) {
    return erstelleMoodleMarkschemeGeschaeftsfaelle(d, inhalt);
  }
  const p = immoPunkte(d);
  let ms = "BEPUNKTUNGSSCHEMA\n\n";
  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
    ms += "VERBINDLICHE WERTE UND KONTEN\n";
    ms += immoMoodleWerteblock(d);
  } else {
    ms += "MUSTERLÖSUNG – VERBINDLICHE WERTE\n";
    ms += immoMoodleWerteblock(d);
  }
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Ein Buchungssatz wird je notwendigem Konto bepunktet (Kontonummer, Kontenbezeichnung/Abkürzung und Betrag = ein Block = 1 Punkt).\n";
  ms += "- Der Punkt für ein Konto setzt richtige Kontoart, richtigen Betrag und richtige Seite voraus.\n";
  ms += "- Falsche Werte, falsche Konten oder falsche Seitenzuordnung ergeben 0 Punkte für den betroffenen Block – auch wenn die Abweichung erst im Fazit genannt wird.\n";
  ms += "- Nicht geforderte Konten oder Buchungssätze: minus 1 Punkt je Fall.\n";
  ms += "- Fehlender, für den Lösungsweg notwendiger Rechenweg bei richtigem Ergebnis: minus 1 Punkt.\n\n";

  ms += `AUFGABE 1 - Anschaffungskosten (${immoPunkteText(p.a1)})\n`;
  if (d.art === "bebaut") {
    ms += "  1 P  Aufschlüsselung der Notarkosten und Grunderwerbsteuer auf Grundstück und Gebäude\n";
    ms += `        Musterwerte: Grunderwerbsteuer Grundstück ${immoFormatEuro(d.steuerLand)} / Gebäude ${immoFormatEuro(d.steuerGeb)}; Notarkosten Grundstück ${immoFormatEuro(d.notarNetLand)} / Gebäude ${immoFormatEuro(d.notarNetGeb)}; Anschaffungskosten Grundstück ${immoFormatEuro(d.akLand)} / Gebäude ${immoFormatEuro(d.akGeb)}\n`;
  } else {
    ms += `        Musterwerte: Grunderwerbsteuer Grundstück ${immoFormatEuro(d.steuerLand)}; Notarkosten Grundstück ${immoFormatEuro(d.notarNetLand)}; Anschaffungskosten Grundstück ${immoFormatEuro(d.akLand)}\n`;
  }
  ms += `  1 P  Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)}) korrekt berechnet\n`;
  ms += "  1 P  Anschaffungskosten korrekt berechnet (Summe)\n\n";

  immoBuchungen(d).forEach((b) => {
    ms += `AUFGABE ${b.nr} - ${b.titel} (${immoPunkteText(b.punkte)})\n`;
    if (b.nr === 5) {
      ms += `  Jahres-AfA: ${immoFormatEuro(d.akGeb)} × ${immoFormatProzent(d.afaSatz)} = ${immoFormatEuro(d.afaJahres)} (1 P)\n`;
      if (d.anschaffungMonat !== 1) {
        ms += `  AfA 1. Jahr: ${immoFormatEuro(d.afaJahres)} × ${d.afaMonate}/12 = ${immoFormatEuro(d.afa)} (1 P)\n`;
      }
      ms += `  Buchungssatz: ${b.soll
        .map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`)
        .join(" / ")} an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)} (2 P)\n`;
      ms += `  Ein Punkt je erforderlichem Konto mit Betrag und Seite.\n\n`;
      return;
    }
    ms += `  Buchungssatz: ${b.soll
      .map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`)
      .join(" / ")} an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)}\n`;
    if (Array.isArray(b.haben[0].alternativ) && b.haben[0].alternativ.length) {
      ms += `  Alternativ auch richtig: ${b.soll
        .map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`)
        .join(" / ")} an ${b.haben[0].alternativ.join(" oder ")} ${immoFormatEuro(b.haben[0].betrag)}\n`;
    }
    ms += `  Ein Punkt je erforderlichem Konto mit Betrag und Seite.\n\n`;
  });
  ms += `GESAMT: ${p.a1} + ${p.a2} = ${p.gesamt} Punkte\n\n`;
  ms += "FORMALE HINWEISE\n";
  ms += "- Euro-Beträge mit zwei Nachkommastellen sind korrekt; fehlende Nullen sind kein Fehler.\n";
  ms += "- Eine falsche Rundung kostet einen halben Punkt.\n";
  ms += "- Ein Antwortsatz ist nur nötig, wenn die gesuchte Größe nicht eindeutig benannt ist.";
  return ms;
}

/** Baut das vollständige Moodle-XML für die KI-Frage. */
function erstelleMoodleAiXml(d, inhalt) {
  if (immoIstGeschaeftsfaelle(d)) {
    return MoodleAiText.erstelleXml({
      titel: "Kauf von Immobilien – Geschäftsfälle",
      frageHtml: inhalt ? inhalt.aufgabeHtml : "",
      graderHtml: inhalt ? inhalt.loesungHtml : "",
      aiprompt: moodleAiPrompt(d),
      markscheme: erstelleMoodleMarkscheme(d, inhalt),
      punkte: immoGeschaeftsfaellePunkte(d),
      dateiPraefix: "immobilien-geschaeftsfaelle",
    });
  }
  const p = immoPunkte(d);
  return MoodleAiText.erstelleXml({
    titel: `Kauf von Immobilien – ${d.art === "bebaut" ? "bebautes Grundstück" : "unbebautes Grundstück"}`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : "",
    graderHtml: inhalt ? inhalt.loesungHtml : "",
    aiprompt: moodleAiPrompt(d),
    markscheme: erstelleMoodleMarkscheme(d, inhalt),
    punkte: p.gesamt,
    dateiPraefix: "immobilien",
  });
}

/** Kopiert Prompt und Bepunktungsschema in die Zwischenablage. */
async function kopiereMoodleKiPrompt() {
  if (!letzteImmobilienAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    moodleAiPrompt(letzteImmobilienAufgabe),
    erstelleMoodleMarkscheme(letzteImmobilienAufgabe, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

/** Exportiert die aktuelle Aufgabe als Moodle-XML-Datei. */
function exportiereMoodle() {
  if (!letzteImmobilienAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = erstelleMoodleAiXml(letzteImmobilienAufgabe, inhalt);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("immobilien"));
}
window.exportiereMoodle = exportiereMoodle;

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/** Wandelt einen Betrag in eine SCORM-taugliche Zahl um. */
function immoScormZahl(wert) {
  const n = Number(wert);
  if (!Number.isFinite(n)) return 0;
  return Number(
    n
      .toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      .replace(/\./g, "")
      .replace(",", "."),
  );
}

/** Wandelt HTML in Klartext für den SCORM-Export um. */
function immoScormText(wert) {
  return String(wert || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Baut den SCORM-Fall der aktuellen Immobilienaufgabe. */
function immoScormFall(d) {
  const hatGeb = d.art === "bebaut";
  const spalten = hatGeb ? ["Grundstück", "Gebäude"] : ["Grundstück"];
  /** Erzeugt einen festen Betragseintrag für die SCORM-Tabelle. */
  const fest = (wert) => ({ art: "betrag", wert: immoScormZahl(wert), fest: true });
  /** Ordnet Werte den Spalten Grundstück und optional Gebäude zu. */
  const zelle = (land, geb) => (hatGeb ? [land, geb] : [land]);

  /** Erzeugt einen prüfbaren Betragseintrag mit Feld-ID. */
  const zahl = (wert, id) => ({
    art: "betrag",
    wert: immoScormZahl(wert),
    id,
  });
  const zeilen = [
    {
      label: "Anschaffungspreis",
      zellen: zelle(fest(d.landPreis), fest(d.gebPreis)),
    },
    {
      label: `+ Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)})`,
      zellen: zelle(
        zahl(d.steuerLand, "steuer_land"),
        zahl(d.steuerGeb, "steuer_geb"),
      ),
    },
  ];
  const schritte = hatGeb
    ? [{ felder: ["steuer_land", "steuer_geb"] }]
    : [{ felder: ["steuer_land"] }];
  if (d.notarNetto > 0 || d.grundbuch > 0) {
    if (hatGeb) {
      zeilen.push({
        label: "+ Notarkosten",
        zellen: zelle(
          zahl(d.notarNetLand, "notar_land"),
          zahl(d.notarNetGeb, "notar_geb"),
        ),
      });
      schritte.push({ felder: ["notar_land", "notar_geb"] });
    } else {
      zeilen.push({
        label: "+ Notarkosten",
        zellen: zelle(fest(d.notarNetLand)),
      });
    }
  }
  if (d.maklerNetto > 0) {
    zeilen.push({
      label: `+ Maklergebühren (${immoFormatProzent(d.maklerSatz)}, netto)`,
      zellen: zelle(fest(d.maklerLand), fest(d.maklerGeb)),
    });
  }
  zeilen.push({
    label: "= Anschaffungskosten",
    trenn: true,
    zellen: zelle(
      zahl(d.akLand, "ak_land"),
      zahl(d.akGeb, "ak_geb"),
    ),
  });
  schritte.push(
    hatGeb
      ? { felder: ["ak_land", "ak_geb"] }
      : { felder: ["ak_land"] },
  );

  const teile = [
    {
      typ: "tabelle",
      titel: "1. Anschaffungskosten",
      text: "Berechne die Anschaffungskosten für das Grundstück" + (hatGeb ? " und das Gebäude" : "") + ".",
      spalten,
      zeilen,
      schritte,
    },
  ];

  immoBuchungen(d).forEach((b) => {
    if (b.nr === 5) {
      const zeilenAfa = [
        {
          label: "Jahres-AfA",
          zellen: [zahl(d.afaJahres, "afa_jahr")],
        },
      ];
      const schritteAfa = [{ felder: ["afa_jahr"] }];
      if (d.anschaffungMonat !== 1) {
        zeilenAfa.push({
          label: "AfA 1. Jahr (zeitanteilig)",
          zellen: [zahl(d.afa, "afa")],
        });
        schritteAfa.push({ felder: ["afa"] });
      }
      teile.push({
        typ: "tabelle",
        titel: "Abschreibung und Buchung Verwaltungsgebäude",
        gruppe: "5.",
        text: `Der Abschreibungssatz für das Verwaltungsgebäude beträgt ${immoFormatProzent(d.afaSatz)}. Berechne die Abschreibung zum 31.12. des Geschäftsjahres.`,
        spalten: [],
        zeilen: zeilenAfa,
        schritte: schritteAfa,
      });
      teile.push({
        typ: "buchungssatz",
        titel: "",
        gruppe: "5.",
        zusammenfassen: true,
        text: "Bilde den Buchungssatz für die Abschreibung des Verwaltungsgebäudes zum 31.12. des Geschäftsjahres.",
        soll: b.soll.map((x) => ({
          konto: x.konto,
          betrag: immoScormZahl(x.betrag),
        })),
        haben: b.haben.map((x) => ({
          konto: x.konto,
          betrag: immoScormZahl(x.betrag),
        })),
        punkte: 2,
      });
      return;
    }
    teile.push({
      typ: "buchungssatz",
      titel: `${b.nr}. Buchungssatz - ${b.titel}`,
      text: `Bilde den Buchungssatz: ${b.titel}.`,
      soll: b.soll.map((x) => ({
        konto: x.konto,
        betrag: immoScormZahl(x.betrag),
      })),
      haben: b.haben.map((x) => ({
        konto: x.konto,
        betrag: immoScormZahl(x.betrag),
        ...(Array.isArray(x.alternativ) && x.alternativ.length
          ? { alternativ: x.alternativ }
          : {}),
      })),
      punkte: b.punkte,
    });
  });

  const loesungHtml = "";

  return {
    text: immoScormText(immoGeschaeftsfallText(d)),
    teile,
    loesungHtml,
  };
}

/** Exportiert die aktuelle Aufgabe oder die Geschäftsfälle als SCORM-Paket. */
function exportiereScormImmobilien() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteImmobilienAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  /** Sammelt alle Kontenbezeichnungen des Kontenplans. */
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  const d = letzteImmobilienAufgabe;
  const istGeschaeftsfaelle = immoIstGeschaeftsfaelle(d);
  const faelle = istGeschaeftsfaelle
    ? d.faelle.map((fall) => ({
        text: immoScormText(fall.text),
        soll: fall.soll.map((x) => ({
          konto: x.konto,
          betrag: immoScormZahl(x.betrag),
        })),
        haben: fall.haben.map((x) => ({
          konto: x.konto,
          betrag: immoScormZahl(x.betrag),
          ...(Array.isArray(x.alternativ) && x.alternativ.length
            ? { alternativ: x.alternativ }
            : {}),
        })),
        loesungHtml: immoNebenrechnungHtml(fall),
      }))
    : [immoScormFall(d)];
  window.SCORMExport.exportiereScormPaket({
    titel: istGeschaeftsfaelle
      ? "Kauf von Immobilien – Geschäftsfälle"
      : "Kauf von Immobilien – Grunderwerbsteuer und Anschaffungskosten",
    dateiPraefix: istGeschaeftsfaelle
      ? "immobilien-geschaeftsfaelle"
      : "immobilien",
    konten,
    maxVersuche: 3,
    faelle,
  });
}
window.exportiereScormImmobilien = exportiereScormImmobilien;

// ============================================================================
// HAUPTGENERATOR / INITIALISIERUNG
// ============================================================================

/** Erzeugt Geschäftsfälle, speichert sie und rendert Aufgaben samt Belegen. */
function zeigeImmobilienGeschaeftsfaelle() {
  const kunde = immoAktuellerKunde();
  const faelle = immoErstelleGeschaeftsfaelle(kunde);
  letzteImmobilienAufgabe = { modus: "geschaeftsfaelle", kunde, faelle };
  renderGeschaeftsfaelle();
  renderBelegButtons();
}

/** Startet je nach Auswahl Geschäftsfälle oder eine zufällige Immobilienaufgabe. */
function zeigeZufaelligeImmobilienAufgabe() {
  immoArtAnpassen();
  if (immoGetSelectedArt() === "geschaeftsfaelle") {
    zeigeImmobilienGeschaeftsfaelle();
    return;
  }
  immoSchreibeZufaelligeWerteInInputs();
  zeigeImmobilienAufgabeMitInputs();
}

/** Generiert die Aufgabe aus den aktuellen Eingabewerten und rendert sie. */
function zeigeImmobilienAufgabeMitInputs() {
  immoArtAnpassen();
  if (immoGetSelectedArt() === "geschaeftsfaelle") {
    zeigeImmobilienGeschaeftsfaelle();
    return;
  }
  immoBaueDaten();
  renderAufgaben();
  renderBelegButtons();
}

/** Befüllt das Kunden-Auswahlfeld mit den Unternehmen aus yamlData. */
function immoFillCompanyDropdowns() {
  if (!Array.isArray(window.yamlData) || window.yamlData.length === 0) return;
  const sortedCompanies = [...window.yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });

  const kundeSelect = document.getElementById("marketingKunde");
  if (!kundeSelect) return;

  const bisher = kundeSelect.value;
  kundeSelect.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.textContent = "– bitte Unternehmen auswählen –";
  opt.disabled = true;
  opt.selected = true;
  kundeSelect.appendChild(opt);

  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;
    const displayText = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = displayText;
    option.dataset.branche = u.branche || "";
    kundeSelect.appendChild(option);
  });
  if (bisher) kundeSelect.value = bisher;
}

/** Wählt das gespeicherte eigene Unternehmen im Kunden-Dropdown aus. */
function immoAutoSelectMyCompany() {
  if (typeof autoSelectMyCompany === "function") {
    autoSelectMyCompany();
    return;
  }
  const select = document.getElementById("marketingKunde");
  if (!select) return;
  const company = localStorage.getItem("myCompany");
  if (company) select.value = company;
}

// Initialisierung: Firmenliste laden und danach die erste Aufgabe anzeigen.
document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      immoKunde = kundeSelect.value.trim() || "[Modellunternehmen]";
      if (letzteImmobilienAufgabe) {
        zeigeImmobilienAufgabeMitInputs();
      }
    });
  }

  /** Initialisiert Auswahl und zeigt die erste zufällige Aufgabe. */
  const start = () => {
    immoFillCompanyDropdowns();
    immoAutoSelectMyCompany();
    const select = document.getElementById("marketingKunde");
    if (select && !select.value) {
      const ersteFirma = Array.from(select.options).find((o) => o.value);
      if (ersteFirma) select.value = ersteFirma.value;
    }
    if (select && select.value) {
      immoKunde = select.value.trim();
    }
    zeigeZufaelligeImmobilienAufgabe();
  };
  // Auf bereits geladene Unternehmensdaten warten oder auf das YAML-Event reagieren.
  if (Array.isArray(window.yamlData) && window.yamlData.length > 0) {
    start();
  } else {
    document.addEventListener("yamlDataLoaded", start, { once: true });
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = IMMO_KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
});
