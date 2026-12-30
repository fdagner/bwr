/**
 * @file Aufgaben-Generator "Kauf von Immobilien" (LB 9.2).
 *
 * Erzeugt Aufgaben zum Kauf von Grundstücken und Gebäuden mit
 * Grunderwerbsteuer, Notar-, Grundbuch- und Maklerkosten. Die
 * Anschaffungsnebenkosten werden anteilig nach den Kaufpreisen auf
 * Grundstück und Gebäude verteilt. Nicht aktivierbare Finanzierungskosten
 * (Hypothekenzinsen, Disagio, Finanzierungskosten) werden als Fallen
 * eingebaut.
 *
 * Die Belege (Kaufvertrag, Grunderwerbsteuerbescheid, Notarrechnung, ...)
 * werden als Buttons neben der Aufgabe erzeugt.
 */

let immoKunde = "[Modellunternehmen]";
let letzteImmobilienAufgabe = null;

const IMMO_GR = kontoLabel("0500"); // Grundstücke
const IMMO_BVG = kontoLabel("0530"); // Betriebs- und Verwaltungsgebäude
const IMMO_VORST = kontoLabel("2600"); // Vorsteuer
const IMMO_VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const IMMO_BK = kontoLabel("2800"); // Bank
const IMMO_VFA = kontoLabel("4830"); // Sonstige Steuerverbindlichkeiten
const IMMO_GRENZE = 3.5; // Grunderwerbsteuer Bayern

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

function immoPick(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

function immoRnd(min, max, step = 100) {
  const anzahl = Math.floor((max - min) / step) + 1;
  return min + Math.floor(Math.random() * anzahl) * step;
}

function immoRound2(wert) {
  return Math.round((Number(wert) || 0) * 100) / 100;
}

function immoFormatEuro(wert) {
  const n = Number(wert) || 0;
  return (
    n.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

function immoFormatProzent(wert) {
  const n = Number(wert) || 0;
  return (
    n.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " %"
  );
}

function immoEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function immoKaufZahlungText(ziel) {
  return ziel === "bank"
    ? "Der Gesamtbetrag wird direkt von unserem Bankkonto eingezogen."
    : "Der Kaufpreis wird auf Ziel beglichen.";
}

function immoZahlungText(ziel) {
  return ziel === "bank"
    ? "Der Rechnungsbetrag wird direkt von unserem Bankkonto eingezogen."
    : "Der Rechnungsbetrag wird auf Ziel beglichen.";
}

function immoZahlungsKonto(ziel) {
  return ziel === "bank" ? IMMO_BK : IMMO_VE;
}

function immoZahlungsArt() {
  return Math.random() < 0.5 ? "ziel" : "bank";
}

function immoGetSelectedArt() {
  const sel = document.getElementById("immoArtSelect");
  const val = sel ? sel.value : "-1";
  if (val === "bebaut" || val === "unbebaut") return val;
  return Math.random() < 0.78 ? "bebaut" : "unbebaut";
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

function immoErzeugeZusatzkosten(landPreis, gesamtPreis) {
  const kosten = [];
  const zinsSatz = immoPick([3.2, 3.5, 3.6, 4, 4.5]);
  const zins = immoRound2((landPreis * zinsSatz) / 100);
  kosten.push({
    bezeichnung: "Hypothekenzinsen",
    detail: `${immoFormatProzent(zinsSatz)} auf den Grundstückswert`,
    betrag: zins,
  });

  if (Math.random() < 0.5) {
    const disagioSatz = immoPick([4, 4.5, 5]);
    kosten.push({
      bezeichnung: "Disagio",
      detail: `${immoFormatProzent(disagioSatz)} des Kredits`,
      betrag: immoRound2((gesamtPreis * disagioSatz) / 100),
    });
  } else {
    kosten.push({
      bezeichnung: "Finanzierungskosten",
      detail: "Bearbeitungsgebühr der Bank",
      betrag: immoRnd(800, 3500, 50),
    });
  }
  return kosten;
}

function immoSchreibeZufaelligeWerteInInputs() {
  const art = immoGetSelectedArt();
  const landPreis = immoRnd(180000, 520000, 10000);
  let gebPreis = 0;
  if (art === "bebaut") {
    gebPreis = immoRnd(180000, 980000, 10000);
  }
  const steuerSatz = IMMO_GRENZE;
  const notarNetto = immoRnd(900, 2600, 100);
  const grundbuch = immoRnd(300, 900, 50);
  const maklerSatz = Math.random() < 0.5 ? immoPick([3.5, 4]) : 0;

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  setVal("immoGrundstueckInput", landPreis);
  setVal("immoGebaeudeInput", gebPreis);
  setVal("immoSteuerInput", steuerSatz);
  setVal("immoNotarInput", notarNetto);
  setVal("immoGrundbuchInput", grundbuch);
  setVal("immoMaklerInput", maklerSatz);
}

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

function immoBaueDaten(zusatzkostenNeu) {
  const art = immoGetSelectedArt();
  let landPreis = Math.round(immoLeseZahl("immoGrundstueckInput", 0));
  let gebPreis = art === "bebaut" ? Math.round(immoLeseZahl("immoGebaeudeInput", 0)) : 0;
  if (!(landPreis > 0)) landPreis = immoRnd(180000, 520000, 10000);
  if (art === "bebaut" && !(gebPreis > 0)) gebPreis = immoRnd(180000, 980000, 10000);
  if (art === "unbebaut") gebPreis = 0;

  const steuerSatz = Math.max(0, immoLeseZahl("immoSteuerInput", IMMO_GRENZE));
  const notarNetto = Math.max(0, Math.round(immoLeseZahl("immoNotarInput", 0)));
  const grundbuch = Math.max(0, Math.round(immoLeseZahl("immoGrundbuchInput", 0)));
  const maklerSatz =
    art === "unbebaut" ? 0 : Math.max(0, immoLeseZahl("immoMaklerInput", 0));

  const gesamtPreis = landPreis + gebPreis;
  const landAnteil = gesamtPreis > 0 ? landPreis / gesamtPreis : 1;

  const steuer = immoRound2((gesamtPreis * steuerSatz) / 100);
  const steuerSplit = immoVerteile(steuer, landPreis, gebPreis);

  const notarUst = immoRound2((notarNetto * UST_REGEL) / 100);
  const notarBrutto = immoRound2(notarNetto + notarUst);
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

  const kundeEl = document.getElementById("marketingKunde");
  const kunde =
    kundeEl && kundeEl.value
      ? kundeEl.value.trim()
      : immoKunde || "[Modellunternehmen]";

  const datumJahr = new Date().getFullYear();
  const datumMonat = immoPick([2, 3, 4, 5, 9, 10, 11]);
  const datumText = `05.${String(datumMonat).padStart(2, "0")}.${datumJahr}`;

  const belege = [
    { nr: 1, art: "kauf", titel: "Kaufvertrag" },
    { nr: 2, art: "steuer", titel: "Grunderwerbsteuerbescheid" },
    { nr: 3, art: "notar", titel: "Notarrechnung" },
  ];
  if (maklerNetto > 0) {
    belege.push({ nr: 4, art: "makler", titel: "Maklerrechnung" });
  }
  belege.push({
    nr: belege.length + 1,
    art: "finanzierung",
    titel: "Finanzierungskosten",
  });

  const vorher = letzteImmobilienAufgabe;
  const zusatzkosten =
    zusatzkostenNeu === true ||
    !vorher ||
    !Array.isArray(vorher.zusatzkosten) ||
    vorher.landPreis !== landPreis ||
    vorher.gesamtPreis !== gesamtPreis
      ? immoErzeugeZusatzkosten(landPreis, gesamtPreis)
      : vorher.zusatzkosten;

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
    notarNetLand: notarSplit.land,
    notarNetGeb: notarSplit.geb,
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
    kaufZiel: immoZahlungsArt(),
    notarZiel: immoZahlungsArt(),
    maklerZiel: immoZahlungsArt(),
    zusatzkosten,
    belege,
    datumText,
    datumTag: "05",
    datumMonat,
    datumJahr,
  };
  return letzteImmobilienAufgabe;
}

function immoBuchungen(d) {
  const list = [];
  const kaufHaben = immoZahlungsKonto(d.kaufZiel);
  const notarHaben = immoZahlungsKonto(d.notarZiel);

  const kaufSoll = [{ konto: IMMO_GR, betrag: d.landPreis }];
  if (d.art === "bebaut") kaufSoll.push({ konto: IMMO_BVG, betrag: d.gebPreis });
  list.push({
    nr: 1,
    titel: "Kaufvertrag",
    soll: kaufSoll,
    haben: [{ konto: kaufHaben, betrag: d.gesamtPreis }],
  });

  const steuerSoll = [{ konto: IMMO_GR, betrag: d.steuerLand }];
  if (d.art === "bebaut") steuerSoll.push({ konto: IMMO_BVG, betrag: d.steuerGeb });
  list.push({
    nr: 2,
    titel: "Grunderwerbsteuerbescheid",
    soll: steuerSoll,
    haben: [{ konto: IMMO_VFA, betrag: d.steuer }],
  });

  const notarSoll = [
    { konto: IMMO_GR, betrag: immoRound2(d.notarNetLand + d.grundbuchLand) },
  ];
  if (d.art === "bebaut") {
    notarSoll.push({
      konto: IMMO_BVG,
      betrag: immoRound2(d.notarNetGeb + d.grundbuchGeb),
    });
  }
  if (d.notarUst > 0) notarSoll.push({ konto: IMMO_VORST, betrag: d.notarUst });
  list.push({
    nr: 3,
    titel: "Notarrechnung",
    soll: notarSoll,
    haben: [
      {
        konto: notarHaben,
        betrag: immoRound2(d.notarBrutto + d.grundbuch),
      },
    ],
  });

  if (d.maklerNetto > 0) {
    const maklerSoll = [{ konto: IMMO_GR, betrag: d.maklerLand }];
    if (d.art === "bebaut") {
      maklerSoll.push({ konto: IMMO_BVG, betrag: d.maklerGeb });
    }
    if (d.maklerUst > 0) {
      maklerSoll.push({ konto: IMMO_VORST, betrag: d.maklerUst });
    }
    list.push({
      nr: d.belege.find((b) => b.art === "makler").nr,
      titel: "Maklerrechnung",
      soll: maklerSoll,
      haben: [
        {
          konto: immoZahlungsKonto(d.maklerZiel),
          betrag: d.maklerBrutto,
        },
      ],
    });
  }
  return list;
}

function immoPunkte(d) {
  const buchungen = immoBuchungen(d);
  const a1 = d.art === "bebaut" ? 2 : 1;
  const a2 = buchungen.length * 3;
  const a3 = d.zusatzkosten.length;
  return { a1, a2, a3, gesamt: a1 + a2 + a3 };
}

function immoPunkteText(n) {
  return MoodleAiText.punkteText(n);
}

function immoGeschaeftsfallText(d) {
  let text = `Beleg 1 – Kaufvertrag: ${d.kunde} kauft ${
    d.art === "bebaut"
      ? "ein bebautes Grundstück mit Betriebsgebäude"
      : "ein unbebautes Grundstück"
  }. `;
  text += `Kaufpreis Grundstück: ${immoFormatEuro(d.landPreis)}`;
  if (d.art === "bebaut") {
    text += `; Kaufpreis Gebäude: ${immoFormatEuro(d.gebPreis)}`;
  }
  text += `; Gesamtkaufpreis: ${immoFormatEuro(d.gesamtPreis)}. `;
  text += immoKaufZahlungText(d.kaufZiel) + "\n";
  text += `Beleg 2 – Grunderwerbsteuerbescheid: Das Finanzamt setzt die Grunderwerbsteuer mit ${immoFormatProzent(d.steuerSatz)} von ${immoFormatEuro(d.gesamtPreis)} = ${immoFormatEuro(d.steuer)} fest.\n`;
  text += `Beleg 3 – Notarrechnung: Notarkosten ${immoFormatEuro(d.notarNetto)} netto zzgl. ${UST_REGEL} % USt, Grundbuchgebühren ${immoFormatEuro(d.grundbuch)}. ${immoZahlungText(d.notarZiel)}\n`;
  if (d.maklerNetto > 0) {
    text += `Beleg ${d.belege.find((b) => b.art === "makler").nr} – Maklerrechnung: ${immoFormatProzent(d.maklerSatz)} Maklergebühren vom Gesamtkaufpreis = ${immoFormatEuro(d.maklerNetto)} netto zzgl. ${UST_REGEL} % USt. ${immoZahlungText(d.maklerZiel)}\n`;
  }
  const finBeleg = d.belege.find((b) => b.art === "finanzierung");
  text += `Beleg ${finBeleg.nr} – Finanzierungskosten: `;
  text += d.zusatzkosten
    .map((k) => `${k.bezeichnung} ${immoFormatEuro(k.betrag)} (${k.detail})`)
    .join("; ");
  text += ".\n";
  return text;
}

function immoAkTabelleHtml(d) {
  const hatGeb = d.art === "bebaut";
  const col = (land, geb) =>
    hatGeb
      ? `<td style="text-align:right;padding:3px 6px;white-space:nowrap;">${immoFormatEuro(land)}</td><td style="text-align:right;padding:3px 6px;white-space:nowrap;">${immoFormatEuro(geb)}</td>`
      : `<td style="text-align:right;padding:3px 6px;white-space:nowrap;">${immoFormatEuro(land)}</td>`;
  const kopf = hatGeb
    ? `<tr><th style="text-align:left;padding:3px 6px;"></th><th style="text-align:right;padding:3px 6px;">Grundstück</th><th style="text-align:right;padding:3px 6px;">Gebäude</th></tr>`
    : `<tr><th style="text-align:left;padding:3px 6px;"></th><th style="text-align:right;padding:3px 6px;">Grundstück</th></tr>`;
  let html = `<table style="border-collapse:collapse;font-size:15px;margin:4px 0 8px;background:#fff;">${kopf}`;
  html += `<tr><td style="padding:3px 6px;">Anschaffungspreis</td>${col(d.landPreis, d.gebPreis)}</tr>`;
  html += `<tr><td style="padding:3px 6px;">+ Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)})</td>${col(d.steuerLand, d.steuerGeb)}</tr>`;
  html += `<tr><td style="padding:3px 6px;">+ Notarkosten (netto)</td>${col(d.notarNetLand, d.notarNetGeb)}</tr>`;
  html += `<tr><td style="padding:3px 6px;">+ Grundbuchgebühren</td>${col(d.grundbuchLand, d.grundbuchGeb)}</tr>`;
  if (d.maklerNetto > 0) {
    html += `<tr><td style="padding:3px 6px;">+ Maklergebühren (${immoFormatProzent(d.maklerSatz)}, netto)</td>${col(d.maklerLand, d.maklerGeb)}</tr>`;
  }
  html += `<tr style="border-top:2px solid #555;font-weight:700;"><td style="padding:4px 6px;">= Anschaffungskosten</td>${hatGeb ? `<td style="text-align:right;padding:4px 6px;white-space:nowrap;"><span class="val">${immoFormatEuro(d.akLand)}</span></td><td style="text-align:right;padding:4px 6px;white-space:nowrap;"><span class="val">${immoFormatEuro(d.akGeb)}</span></td>` : `<td style="text-align:right;padding:4px 6px;white-space:nowrap;"><span class="val">${immoFormatEuro(d.akLand)}</span></td>`}</tr>`;
  html += `</table>`;
  return html;
}

function immoBuchungHtml(b) {
  const soll = Array.isArray(b.soll) ? b.soll : [];
  const haben = Array.isArray(b.haben) ? b.haben : [];
  const hKonto = haben[0] ? haben[0].konto : "";
  const hBetrag = haben[0] ? immoFormatEuro(haben[0].betrag) : "";
  let rows = "";
  soll.forEach((p, i) => {
    rows += `<tr>
      <td style="border-width:0;min-width:105px;">${immoEsc(p.konto)}</td>
      <td style="border-width:0;text-align:right;min-width:120px;">${immoFormatEuro(p.betrag)}</td>
      <td style="border-width:0;text-align:center;min-width:40px;">${i === 0 ? "an" : ""}</td>
      <td style="border-width:0;min-width:105px;">${i === 0 ? immoEsc(hKonto) : ""}</td>
      <td style="border-width:0;text-align:right;min-width:120px;">${i === 0 ? hBetrag : ""}</td>
    </tr>`;
  });
  return `<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:100%;max-width:640px;margin:0 0 8px;">${rows}</table>`;
}

function immoLoesungTask1Html(d) {
  return immoAkTabelleHtml(d);
}

function immoLoesungTask2Html(d) {
  return immoBuchungen(d)
    .map(
      (b) =>
        `<div style="margin:0 0 10px;"><div style="font-weight:600;margin-bottom:3px;">Beleg ${b.nr} – ${b.titel}</div>${immoBuchungHtml(b)}</div>`,
    )
    .join("");
}

function immoLoesungTask3Html(d) {
  return (
    `<ul style="margin:4px 0 0 18px;padding:0;">` +
    d.zusatzkosten
      .map(
        (k) =>
          `<li><strong>${immoEsc(k.bezeichnung)}</strong> (${immoEsc(k.detail)}): ${immoFormatEuro(k.betrag)} → <strong>nicht aktivierbar</strong>, gehört nicht zu den Anschaffungskosten.</li>`,
      )
      .join("") +
    `</ul>` +
    `<p style="margin:8px 0 0;">Hypothekenzinsen, Disagio und Finanzierungskosten sind Finanzierungskosten und dürfen nicht in die Anschaffungskosten einbezogen werden.</p>`
  );
}

function renderAufgaben() {
  const d = letzteImmobilienAufgabe;
  const container = document.getElementById("Container");
  if (!container || !d) return;

  const p = immoPunkte(d);
  const belegText = immoGeschaeftsfallText(d)
    .split("\n")
    .filter(Boolean)
    .map((zeile) => `<div style="margin:2px 0;">${immoEsc(zeile)}</div>`)
    .join("");
  const finBeleg = d.belege.find((b) => b.art === "finanzierung");
  const buchungBelege = d.belege.filter((b) => b.art !== "finanzierung");
  const buchungText =
    buchungBelege.length === 3
      ? "zu den Belegen 1 bis 3"
      : `zu den Belegen 1 bis ${buchungBelege.length}`;

  const aufgaben = [
    `Berechne die Anschaffungskosten für das Grundstück${d.art === "bebaut" ? " und das Gebäude" : ""}. Verteile die Anschaffungsnebenkosten anteilig nach den Kaufpreisen.`,
    `Bilde die Buchungssätze ${buchungText}.`,
    `Prüfe die Finanzierungskosten aus Beleg ${finBeleg.nr}: Dürfen sie in die Anschaffungskosten einbezogen werden? Begründe kurz.`,
  ];

  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Kauf von Immobilien</h2>

      <div style="background:#fff; border-left:4px solid #2e7dba; border-radius:0 8px 8px 0;
                  padding:12px 18px; margin-bottom:16px; font-size:15px; line-height:1.8;max-width: 1000px">
        <strong>Geschäftsfälle / Belege:</strong><br>
        ${belegText}
      </div>

      <ol>${aufgaben.map((a) => `<li>${immoEsc(a)}</li>`).join("")}</ol>
    </div>

    <div class="loesung-section">
      <h2 class="loesung">Lösung</h2>
      ${[immoLoesungTask1Html(d), immoLoesungTask2Html(d), immoLoesungTask3Html(d)]
        .map(
          (l, i) => `
        <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                    padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <strong>Aufgabe ${i + 1}</strong>
            <span style="display:inline-block; padding:2px 10px; border-radius:12px;
                         background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                         line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">
              ${immoPunkteText([p.a1, p.a2, p.a3][i] || 0)}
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
// BELEGE ALS BUTTONS UND GENERIERTE BELEGDOKUMENTE
// ============================================================================

function renderBelegButtons() {
  const d = letzteImmobilienAufgabe;
  const col = document.getElementById("button-column");
  if (!col || !d) return;
  col.innerHTML = "";
  d.belege.forEach((beleg) => {
    const wrap = document.createElement("div");
    wrap.style.margin = "12px 0";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "geschaeftsfall-beleg-button";
    button.style.cssText =
      "width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;";
    button.textContent = `${beleg.nr}. ${beleg.titel} erstellen`;
    button.title = `${beleg.titel} für die aktuelle Aufgabe erstellen`;
    button.dataset.onClick = JSON.stringify([
      { fn: "immoOeffneBeleg", args: [beleg.art] },
    ]);
    wrap.appendChild(button);
    col.appendChild(wrap);
  });
}

function immoBelegRahmen(titel, inhalt, d) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${immoEsc(titel)}</title>
<style>
  body { margin: 0; padding: 28px; background: #eef1f5; font-family: Arial, Helvetica, sans-serif; color: #1f2933; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.16); padding: 34px 42px; line-height: 1.45; }
  .toolbar { max-width: 820px; margin: 0 auto 12px; text-align: right; }
  .toolbar button { padding: 8px 14px; border: 0; border-radius: 5px; background: #2e7dba; color: #fff; cursor: pointer; font-size: 14px; }
  .kopf { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 22px; }
  .firma { font-size: 21px; font-weight: 700; }
  .klein { font-size: 13px; color: #52606d; }
  .doktitel { font-size: 24px; font-weight: 700; margin: 18px 0 14px; }
  .zeile { display: flex; justify-content: space-between; gap: 24px; padding: 4px 0; }
  .zeile span:last-child { text-align: right; white-space: nowrap; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0; }
  th, td { border-bottom: 1px solid #d9e2ec; padding: 7px 4px; text-align: left; }
  th:last-child, td:last-child { text-align: right; white-space: nowrap; }
  .summe td { border-top: 2px solid #333; font-weight: 700; }
  .hinweis { margin-top: 16px; padding: 10px 12px; background: #f4f7fa; border-left: 3px solid #2e7dba; font-size: 14px; }
  @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .sheet { box-shadow: none; max-width: none; padding: 0; } }
</style>
</head>
<body>
<div class="toolbar"><button id="printBtn" type="button">Drucken / als PDF speichern</button></div>
<div class="sheet">${inhalt}</div>
</body>
</html>`;
}

function immoBelegHtml(art, d) {
  if (art === "kauf") {
    const zeilen = d.art === "bebaut"
      ? `<div class="zeile"><span>Kaufpreis Grundstück</span><span>${immoFormatEuro(d.landPreis)}</span></div>
         <div class="zeile"><span>Kaufpreis Betriebsgebäude</span><span>${immoFormatEuro(d.gebPreis)}</span></div>
         <div class="zeile summe"><span>Gesamtkaufpreis</span><span>${immoFormatEuro(d.gesamtPreis)}</span></div>`
      : `<div class="zeile"><span>Kaufpreis Grundstück</span><span>${immoFormatEuro(d.landPreis)}</span></div>
         <div class="zeile summe"><span>Gesamtkaufpreis</span><span>${immoFormatEuro(d.landPreis)}</span></div>`;
    const inhalt = `
      <div class="kopf"><div><div class="firma">Notariat Weidner</div><div class="klein">Dr. jur. Werner Weidner · Notarstraße 10 · 92639 Weiden</div></div><div class="klein">${d.datumText}</div></div>
      <div class="doktitel">Kaufvertrag</div>
      <p>Zwischen <strong>${immoEsc(d.kunde)}</strong> (Käufer) und dem Eigentümer (Verkäufer) wird folgender Kaufvertrag geschlossen:</p>
      <p>Der Verkäufer verkauft und übergibt dem Käufer ${d.art === "bebaut" ? "das bebaute Grundstück mit dem darauf befindlichen Betriebsgebäude" : "das unbebaute Grundstück"}.</p>
      ${zeilen}
      <div class="hinweis">${immoKaufZahlungText(d.kaufZiel)}</div>
    `;
    return immoBelegRahmen("Kaufvertrag", inhalt, d);
  }

  if (art === "steuer") {
    const inhalt = `
      <div class="kopf"><div><div class="firma">Finanzamt</div><div class="klein">Festsetzung der Grunderwerbsteuer</div></div><div class="klein">${d.datumText}</div></div>
      <div class="doktitel">Grunderwerbsteuerbescheid</div>
      <p>Für den Erwerb des Grundstücks durch <strong>${immoEsc(d.kunde)}</strong> wird die Grunderwerbsteuer wie folgt festgesetzt:</p>
      <table>
        <tr><th>Bemessungsgrundlage</th><th>Betrag</th></tr>
        <tr><td>Kaufpreis Grundstück${d.art === "bebaut" ? " und Gebäude" : ""}</td><td>${immoFormatEuro(d.gesamtPreis)}</td></tr>
        <tr><td>Steuersatz</td><td>${immoFormatProzent(d.steuerSatz)}</td></tr>
        <tr class="summe"><td>Festgesetzte Grunderwerbsteuer</td><td>${immoFormatEuro(d.steuer)}</td></tr>
      </table>
      <div class="hinweis">Die Steuer ist innerhalb eines Monats nach Bekanntgabe des Bescheids fällig.</div>
    `;
    return immoBelegRahmen("Grunderwerbsteuerbescheid", inhalt, d);
  }

  if (art === "notar") {
    const inhalt = `
      <div class="kopf"><div><div class="firma">Notariat Weidner</div><div class="klein">Dr. jur. Werner Weidner · Notarstraße 10 · 92639 Weiden</div></div><div class="klein">${d.datumText}</div></div>
      <div class="doktitel">Notarrechnung</div>
      <p>Rechnung für <strong>${immoEsc(d.kunde)}</strong> im Rahmen des Grundstückskaufs:</p>
      <table>
        <tr><th>Leistung</th><th>Betrag</th></tr>
        <tr><td>Notarkosten (netto)</td><td>${immoFormatEuro(d.notarNetto)}</td></tr>
        <tr><td>${UST_REGEL} % Umsatzsteuer</td><td>${immoFormatEuro(d.notarUst)}</td></tr>
        <tr><td>Grundbuchgebühren</td><td>${immoFormatEuro(d.grundbuch)}</td></tr>
        <tr class="summe"><td>Rechnungsbetrag</td><td>${immoFormatEuro(immoRound2(d.notarBrutto + d.grundbuch))}</td></tr>
      </table>
      <div class="hinweis">${immoZahlungText(d.notarZiel)}</div>
    `;
    return immoBelegRahmen("Notarrechnung", inhalt, d);
  }

  if (art === "makler") {
    const inhalt = `
      <div class="kopf"><div><div class="firma">Immobilienmakler</div><div class="klein">Vermittlung von Grundstücken</div></div><div class="klein">${d.datumText}</div></div>
      <div class="doktitel">Maklerrechnung</div>
      <p>Für die Vermittlung des Grundstücks an <strong>${immoEsc(d.kunde)}</strong> berechnen wir:</p>
      <table>
        <tr><th>Leistung</th><th>Betrag</th></tr>
        <tr><td>Maklergebühren (${immoFormatProzent(d.maklerSatz)} vom Gesamtkaufpreis, netto)</td><td>${immoFormatEuro(d.maklerNetto)}</td></tr>
        <tr><td>${UST_REGEL} % Umsatzsteuer</td><td>${immoFormatEuro(d.maklerUst)}</td></tr>
        <tr class="summe"><td>Rechnungsbetrag</td><td>${immoFormatEuro(d.maklerBrutto)}</td></tr>
      </table>
      <div class="hinweis">${immoZahlungText(d.maklerZiel)}</div>
    `;
    return immoBelegRahmen("Maklerrechnung", inhalt, d);
  }

  const fin = d.zusatzkosten
    .map(
      (k) =>
        `<tr><td>${immoEsc(k.bezeichnung)} (${immoEsc(k.detail)})</td><td>${immoFormatEuro(k.betrag)}</td></tr>`,
    )
    .join("");
  const inhalt = `
    <div class="kopf"><div><div class="firma">Hausbank</div><div class="klein">Finanzierung des Grundstückskaufs</div></div><div class="klein">${d.datumText}</div></div>
    <div class="doktitel">Finanzierungskosten</div>
    <p>Für die Finanzierung des Grundstückskaufs durch <strong>${immoEsc(d.kunde)}</strong> fallen folgende Kosten an:</p>
    <table><tr><th>Kostenart</th><th>Betrag</th></tr>${fin}</table>
  `;
  return immoBelegRahmen("Finanzierungskosten", inhalt, d);
}

function immoOeffneBeleg(art) {
  const d = letzteImmobilienAufgabe;
  if (!d) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const html = immoBelegHtml(art, d);
  const w = window.open("", "_blank");
  if (!w) {
    zeigeModal("Das Belegfenster wurde vom Browser blockiert. Bitte Popups erlauben.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  const printBtn = w.document.getElementById("printBtn");
  if (printBtn) printBtn.addEventListener("click", () => w.print());
  w.focus();
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const IMMO_KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10).
Thema: Kauf von Immobilien – Anschaffungskosten, Grunderwerbsteuer und Buchungssätze.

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

Zu den Anschaffungsnebenkosten gehören z. B. Grunderwerbsteuer, Notarkosten, Grundbuchgebühren, Maklergebühren, Vermessungskosten und Baugenehmigung.

NICHT aktivierbar sind Finanzierungskosten wie Hypothekenzinsen, Disagio und Finanzierungskosten.

### Konten
- 0500 GR  = Grundstücke
- 0530 BVG = Betriebs- und Verwaltungsgebäude
- 2600 VORST = Vorsteuer (19 %)
- 4400 VE  = Verbindlichkeiten aus Lieferungen und Leistungen
- 2800 BK  = Bank
- 4830 VFA = Sonstige Steuerverbindlichkeiten (z. B. Grunderwerbsteuer)

### Umsatzsteuer
- Notarkosten und Maklergebühren: 19 % Umsatzsteuer → Vorsteuer
- Grundbuchgebühren und Grunderwerbsteuer: keine Umsatzsteuer
- Grunderwerbsteuer wird über 4830 VFA gebucht.

### Buchungssätze
Kauf:
0500 GR … / 0530 BVG … an 4400 VE oder 2800 BK
Grunderwerbsteuer:
0500 GR … / 0530 BVG … an 4830 VFA
Notarrechnung:
0500 GR … / 0530 BVG … / 2600 VORST … an 4400 VE oder 2800 BK
Maklerrechnung:
0500 GR … / 0530 BVG … / 2600 VORST … an 4400 VE oder 2800 BK

## Was du NICHT tust
- Fertige Buchungssätze oder Rechenwege nennen, bevor der Schüler selbst darauf gekommen ist.

---
###AUFGABEN###
`;

function erstelleKiPromptText() {
  if (!letzteImmobilienAufgabe) {
    return IMMO_KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
  const d = letzteImmobilienAufgabe;
  const kontext = `
## Geschäftsfälle
${immoGeschaeftsfallText(d)}

## Lösung (nur für den Assistenten – dem Schüler nicht zeigen!)
${immoAkTabelleHtml(d)
  .replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ")
  .trim()}

Buchungssätze:
${immoBuchungen(d)
  .map(
    (b) =>
      `Beleg ${b.nr} – ${b.titel}: ` +
      b.soll.map((p) => `${p.konto} ${immoFormatEuro(p.betrag)}`).join(" / ") +
      ` an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)}`,
  )
  .join("\n")}

Nicht aktivierbare Kosten:
${d.zusatzkosten
  .map((k) => `- ${k.bezeichnung} ${immoFormatEuro(k.betrag)} (${k.detail}) – nicht aktivieren`)
  .join("\n")}
`;
  return IMMO_KI_BASE_PROMPT.replace("###AUFGABEN###", kontext);
}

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

window.immoAktualisiereKiPrompt = function () {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
};

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

const MOODLE_AI_AIPROMPT = MoodleAiText.basisPrompt(3, {
  bereich: "Kauf von Immobilien, Anschaffungskosten und Buchungssätze",
});

function moodleAiEsc(s) {
  return MoodleAiText.xmlEsc(s);
}

function moodleAiCdata(s) {
  return MoodleAiText.cdata(s);
}

function erstelleMoodleMarkscheme(d, inhalt) {
  const p = immoPunkte(d);
  let ms = "BEPUNKTUNGSSCHEMA\n\n";
  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    ms += "MUSTERLÖSUNG – VERBINDLICHE WERTE\n";
    ms += `Kaufpreis Grundstück: ${immoFormatEuro(d.landPreis)}\n`;
    if (d.art === "bebaut") ms += `Kaufpreis Gebäude: ${immoFormatEuro(d.gebPreis)}\n`;
    ms += `Gesamtkaufpreis: ${immoFormatEuro(d.gesamtPreis)}\n`;
    ms += `Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)}): ${immoFormatEuro(d.steuer)}\n`;
    ms += `Notarkosten netto: ${immoFormatEuro(d.notarNetto)}\n`;
    ms += `Grundbuchgebühren: ${immoFormatEuro(d.grundbuch)}\n`;
    if (d.maklerNetto > 0) ms += `Maklergebühren netto: ${immoFormatEuro(d.maklerNetto)}\n`;
    ms += `Anschaffungskosten Grundstück: ${immoFormatEuro(d.akLand)}\n`;
    if (d.art === "bebaut") ms += `Anschaffungskosten Gebäude: ${immoFormatEuro(d.akGeb)}\n`;
    ms += "\nBuchungssätze:\n";
    immoBuchungen(d).forEach((b) => {
      ms += `Beleg ${b.nr} – ${b.titel}: ` +
        b.soll.map((x) => `${x.konto} ${immoFormatEuro(x.betrag)}`).join(" / ") +
        ` an ${b.haben[0].konto} ${immoFormatEuro(b.haben[0].betrag)}\n`;
    });
    ms += "\nNicht aktivierbare Kosten:\n";
    d.zusatzkosten.forEach((k) => {
      ms += `- ${k.bezeichnung} ${immoFormatEuro(k.betrag)} (${k.detail}) – nicht aktivieren\n`;
    });
    ms += "\n";
  }
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Ein Buchungssatz wird je notwendigem Konto bepunktet (Kontonummer, Kontenbezeichnung/Abkürzung und Betrag = ein Block = 1 Punkt).\n";
  ms += "- Der Punkt für ein Konto setzt richtige Kontoart, richtigen Betrag und richtige Seite voraus.\n";
  ms += "- Nicht geforderte Konten oder Buchungssätze: minus 1 Punkt je Fall.\n";
  ms += "- Fehlender, für den Lösungsweg notwendiger Rechenweg bei richtigem Ergebnis: minus 1 Punkt.\n\n";

  ms += `AUFGABE 1 – Anschaffungskosten (${immoPunkteText(p.a1)})\n`;
  ms += "  1 P  Anschaffungskosten Grundstück korrekt berechnet\n";
  if (d.art === "bebaut") ms += "  1 P  Anschaffungskosten Gebäude korrekt berechnet\n";
  ms += "  Die anteilige Verteilung der Anschaffungsnebenkosten ist Bestandteil der Berechnung.\n\n";

  ms += `AUFGABE 2 – Buchungssätze (${immoPunkteText(p.a2)})\n`;
  immoBuchungen(d).forEach((b) => {
    ms += `  Beleg ${b.nr} – ${b.titel}: 3 P (ein Punkt je erforderlichem Konto)\n`;
  });
  ms += "\n";

  ms += `AUFGABE 3 – Nicht aktivierbare Kosten (${immoPunkteText(p.a3)})\n`;
  d.zusatzkosten.forEach((k) => {
    ms += `  1 P  ${k.bezeichnung} wird nicht aktiviert und gehört nicht zu den Anschaffungskosten\n`;
  });
  ms += `\nGESAMT: ${p.a1} + ${p.a2} + ${p.a3} = ${p.gesamt} Punkte\n\n`;
  ms += "FORMALE HINWEISE\n";
  ms += "- Euro-Beträge mit zwei Nachkommastellen sind korrekt; fehlende Nullen sind kein Fehler.\n";
  ms += "- Eine falsche Rundung kostet einen halben Punkt.\n";
  ms += "- Ein Antwortsatz ist nur nötig, wenn die gesuchte Größe nicht eindeutig benannt ist.";
  return ms;
}

function erstelleMoodleAiXml(d, inhalt) {
  const p = immoPunkte(d);
  return MoodleAiText.erstelleXml({
    titel: `Kauf von Immobilien – ${d.art === "bebaut" ? "bebautes Grundstück" : "unbebautes Grundstück"}`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : "",
    graderHtml: inhalt ? inhalt.loesungHtml : "",
    aiprompt: MOODLE_AI_AIPROMPT,
    markscheme: erstelleMoodleMarkscheme(d, inhalt),
    punkte: p.gesamt,
    dateiPraefix: "immobilien",
  });
}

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
    MOODLE_AI_AIPROMPT,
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

function immoScormFall(d) {
  const hatGeb = d.art === "bebaut";
  const spalten = hatGeb ? ["Grundstück", "Gebäude"] : ["Grundstück"];
  const fest = (wert) => ({ art: "betrag", wert: immoScormZahl(wert), fest: true });
  const zelle = (land, geb) => (hatGeb ? [land, geb] : [land]);

  const zeilen = [
    {
      label: "Anschaffungspreis",
      zellen: zelle(fest(d.landPreis), fest(d.gebPreis)),
    },
    {
      label: `+ Grunderwerbsteuer (${immoFormatProzent(d.steuerSatz)})`,
      zellen: zelle(fest(d.steuerLand), fest(d.steuerGeb)),
    },
    {
      label: "+ Notarkosten (netto)",
      zellen: zelle(fest(d.notarNetLand), fest(d.notarNetGeb)),
    },
    {
      label: "+ Grundbuchgebühren",
      zellen: zelle(fest(d.grundbuchLand), fest(d.grundbuchGeb)),
    },
  ];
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
      { art: "betrag", wert: immoScormZahl(d.akLand), id: "ak_land" },
      { art: "betrag", wert: immoScormZahl(d.akGeb), id: "ak_geb" },
    ),
  });

  const schritte = [{ felder: ["ak_land"] }];
  if (hatGeb) schritte.push({ felder: ["ak_geb"] });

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
    teile.push({
      typ: "buchungssatz",
      titel: `2. Buchungssatz – Beleg ${b.nr}: ${b.titel}`,
      text: `Bilde den Buchungssatz zu Beleg ${b.nr} (${b.titel}).`,
      soll: b.soll.map((x) => ({
        konto: x.konto,
        betrag: immoScormZahl(x.betrag),
      })),
      haben: b.haben.map((x) => ({
        konto: x.konto,
        betrag: immoScormZahl(x.betrag),
      })),
      punkte: 3,
    });
  });

  d.zusatzkosten.forEach((k, i) => {
    teile.push({
      typ: "lueckentext",
      titel: `3. ${k.bezeichnung}`,
      text: `${k.bezeichnung} (${k.detail}) ${immoFormatEuro(k.betrag)}: {0}`,
      luecken: [
        {
          id: `kosten_${i}`,
          optionen: ["in die Anschaffungskosten einbeziehen", "nicht aktivieren"],
          richtig: "nicht aktivieren",
          punkte: 1,
        },
      ],
    });
  });

  let loesungHtml = `<p><b>Anschaffungskosten:</b></p>` + immoAkTabelleHtml(d);
  immoBuchungen(d).forEach((b) => {
    loesungHtml += `<p><b>Beleg ${b.nr} – ${b.titel}:</b></p>` + immoBuchungHtml(b);
  });
  loesungHtml += `<p><b>Nicht aktivierbare Kosten:</b> ` +
    d.zusatzkosten
      .map((k) => `${immoEsc(k.bezeichnung)} ${immoFormatEuro(k.betrag)} (${immoEsc(k.detail)}) – nicht aktivieren`)
      .join("; ") +
    `</p>`;

  return {
    text: immoScormText(immoGeschaeftsfallText(d)),
    teile,
    loesungHtml,
  };
}

function exportiereScormImmobilien() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteImmobilienAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Kauf von Immobilien – Grunderwerbsteuer und Anschaffungskosten",
    dateiPraefix: "immobilien",
    konten,
    maxVersuche: 3,
    faelle: [immoScormFall(letzteImmobilienAufgabe)],
  });
}
window.exportiereScormImmobilien = exportiereScormImmobilien;

// ============================================================================
// HAUPTGENERATOR / INITIALISIERUNG
// ============================================================================

function zeigeZufaelligeImmobilienAufgabe() {
  immoSchreibeZufaelligeWerteInInputs();
  zeigeImmobilienAufgabeMitInputs(true);
}

function zeigeImmobilienAufgabeMitInputs(neueFinanzierung) {
  immoBaueDaten(neueFinanzierung === true);
  renderAufgaben();
  renderBelegButtons();
}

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

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      immoKunde = kundeSelect.value.trim() || "[Modellunternehmen]";
      if (letzteImmobilienAufgabe) {
        zeigeImmobilienAufgabeMitInputs(false);
      }
    });
  }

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
