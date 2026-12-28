/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// BwR Realschule Bayern, Klasse 8
//
// Ablauf:
// Source-derived values; review when the underlying legal basis changes.
//  3. Aufgabe: zwei leere T-Kontos mit Kontobezeichnung (Layout wie
//     lb8-1-erfolgskonten.html: .tkonto / .tkonto-grid / Druck-CSS)
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const AKTIV_KONTEN = [
  "0500",
  "0530",
  "0700",
  "0840",
  "0860",
  "0870",
  "2400",
  "2800",
  "2880",
];
const PASSIV_KONTEN = ["4200", "4250", "4400"];

// Source-derived values; review when the underlying legal basis changes.

const BILANZ_RANGEBEN = {
  "0500": { min: 200000, max: 550000 }, // GR
  "0530": { min: 500000, max: 2000000 }, // BVG
  "0700": { min: 10000, max: 200000 }, // MA
  "0840": { min: 10000, max: 100000 }, // FP
  "0860": { min: 5000, max: 20000 }, // BM
  "0870": { min: 10000, max: 50000 }, // BGA
  2400: { min: 2000, max: 300000 }, // FO
  2800: { min: 40000, max: 400000 }, // BK
  2880: { min: 1000, max: 15000 }, // KA
  4200: { min: 1000, max: 50000 }, // KBKV
  4250: { min: 50000, max: 200000 }, // LBKV
  4400: { min: 5000, max: 50000 }, // VE
};

/**
 * Implements generateRandomBestand.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function generateRandomBestand(min, max) {
  // Wie bilanz7: auf glatte 5.000er runden
  const randomValue = Math.ceil(Math.random() * (max - min + 1)) + min;
  return Math.ceil(randomValue / 5000) * 5000;
}

/**
 * Implements erstelleZufaelligeBilanz.
 *
 * @returns {unknown}
 */
function erstelleZufaelligeBilanz() {
  const salden = {};
  for (const [nr, { min, max }] of Object.entries(BILANZ_RANGEBEN)) {
    salden[nr] = generateRandomBestand(min, max);
  }

  const summeAktiv = AKTIV_KONTEN.reduce((s, nr) => s + salden[nr], 0);
  const summeFremdkapital = PASSIV_KONTEN.reduce((s, nr) => s + salden[nr], 0);
  const eigenkapital = summeAktiv - summeFremdkapital;

  salden["3000"] = eigenkapital; // Source-derived values; review when the underlying legal basis changes.

  return {
    salden,
    summeAktiv,
    summePassiv: summeFremdkapital + eigenkapital,
    eigenkapital,
  };
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements waehleZufallsKonten.
 *
 * @returns {unknown}
 */
function waehleZufallsKonten() {
  const aktivNr = pick(AKTIV_KONTEN);
  let passivNr = pick(PASSIV_KONTEN);
  // Source-derived values; review when the underlying legal basis changes.
  return { aktivNr, passivNr };
}

// Source-derived values; review when the underlying legal basis changes.

const formatBetrag2 = (v) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige (Inline-Styles, damit es
 * auch im Export gleich aussieht).
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function punkteTag(n) {
  const txt = n === 1 ? "1 Punkt" : `${n} Punkte`;
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${txt}</span>`;
}

/**
 * Implements tkKopf.
 *
 * @param {any} kontoLabelTitel
 * @returns {unknown}
 */
function tkKopf(kontoLabelTitel) {
  return `<table class="tkonto" style="border-collapse:collapse;width:100%;min-width:470px;background:#fff;font-size:1.0em;table-layout:fixed;">
    <thead><tr>
      <th style="width:25%;text-align:left;font-weight:600;padding:4px 0;">Soll</th>
      <th style="text-align:center;font-size:1.0em;padding:4px 0;" colspan="2"><span style="font-weight:700;">${kontoLabelTitel}</span></th>
      <th style="width:25%;text-align:right;font-weight:600;padding:4px 0;">Haben</th>
    </tr></thead><tbody>`;
}

/**
 * Implements tkZeile.
 *
 * @param {any} sLabel
 * @param {any} sBetrag
 * @param {any} hLabel
 * @param {any} hBetrag
 * @returns {unknown}
 */
function tkZeile(sLabel, sBetrag, hLabel, hBetrag) {
  const fmt = (b) =>
    b === null || b === undefined || b === "" ? "&nbsp;" : formatBetrag2(b);
  const lbl = (l) => (!l ? "&nbsp;" : l);
  return `<tr style="border-top:2px solid #ccc;">
    <td style="width:25%;padding:3px 2px;white-space:nowrap;">${lbl(sLabel)}</td>
    <td style="width:25%;text-align:right;padding:3px 4px 3px 2px;border-right:2px solid #999;min-width:100px;height:1.8em;">${fmt(sBetrag)}</td>
    <td style="width:25%;padding:3px 2px 3px 6px;min-width:100px;">${lbl(hLabel)}</td>
    <td style="width:25%;text-align:right;padding:3px 2px;min-width:100px;">${fmt(hBetrag)}</td>
  </tr>`;
}

/**
 * Implements tkSumme.
 *
 * @param {any} sSumme
 * @param {any} hSumme
 * @returns {unknown}
 */
function tkSumme(sSumme, hSumme) {
  return `<tr style="border-top:2px solid #888;border-bottom:4px double #888;">
    <td style="padding:3px 2px;"></td>
    <td style="text-align:right;padding:3px 4px;border-right:2px solid #999;font-weight:700;">${sSumme === null ? "&nbsp;" : formatBetrag2(sSumme)}</td>
    <td style="padding:3px 2px 3px 6px;"></td>
    <td style="text-align:right;padding:3px 2px;font-weight:700;">${hSumme === null ? "&nbsp;" : formatBetrag2(hSumme)}</td>
  </tr></tbody></table>`;
}

/**
 * Implements tkLeerzeilen.
 *
 * @param {any} anz
 * @returns {unknown}
 */
function tkLeerzeilen(anz) {
  let z = "";
  for (let i = 0; i < anz; i++) {
    z += tkZeile("", "", "", "");
  }
  return z;
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements renderBilanzTabelle.
 *
 * @param {any} bilanz
 * @returns {unknown}
 */
function renderBilanzTabelle(bilanz) {
  const cellLabel = 'style="width:25%;"';
  const cellWert = 'style="width:25%;text-align:right;padding-right: 4px;"';
  const cellPassiv =
    'style="width:25%;border-left: 1px solid #AAAAAA;padding-left: 6px;"';
  const leerWert = 'style="width:25%;text-align:right;padding-right: 4px;"';
  const leerPassiv =
    'style="width:25%;border-left: 1px solid #AAAAAA;padding-left: 6px;"';
  const leerWertFirst =
    'style="width:25%;text-align:right;padding-right: 4px;"';
  return `
<table style="border-collapse: collapse;font-family:calibri;background-color:#fff;width:700px;min-width: 700px;table-layout:fixed;line-height:1;">
  <tbody>
    <tr style="background-color: #ccc;">
      <th style="width:25%;text-align:left;padding-left:6px;">Aktiva</th>
      <th colspan="2" style="text-align:center;">Eröffnungsbilanz&nbsp;1. Januar</th>
      <th style="width:25%;text-align:right;padding-right:6px">Passiva</th>
    </tr>
    <tr style="border-top: 1px solid #AAAAAA;">
      <td style="width:25%"><b>I. Anlagevermögen</b></td>
      <td ${leerWert}></td>
      <td ${cellPassiv}><b>I. Eigenkapital</b></td>
      <td ${cellWert}>${formatCurrency(bilanz.eigenkapital)}</td>
    </tr>
    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Grundstücke</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0500"])}</td>
      <td ${cellPassiv}><b>II. Fremdkapital</b></td>
      <td ${cellWert}></td>
    </tr>
    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Betriebs- und Verwaltungsgebäude</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0530"])}</td>
      <td ${cellPassiv}>Langfristige Bankverbindlichkeiten
      </td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["4250"])}</td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Maschinen und Anlagen</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0700"])}</td>
      <td ${cellPassiv}>Kurzfristige Bankverbindlichkeiten
      </td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["4200"])}</td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Fuhrpark</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0840"])}</td>
      <td ${cellPassiv}>Verbindlichkeiten a. LL.
      </td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["4400"])}</td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Büromaschinen</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0860"])}</td>
      <td ${cellPassiv}></td>
      <td ${cellWert}></td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Büromöbel- und Geschäftsausst.</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["0870"])}</td>
      <td ${cellPassiv}></td>
      <td ${cellWert}></td>
    </tr>
    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}><b>II. Umlaufvermögen</b></td>
      <td ${leerWertFirst}></td>
      <td ${cellPassiv}></td>
      <td ${cellWert}></td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Forderungen an Kunden</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["2400"])}</td>
      <td ${cellPassiv}></td>
      <td ${cellWert}></td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Bank</td>
      <td ${cellWert}>${formatCurrency(bilanz.salden["2800"])}</td>
      <td ${cellPassiv}></td>
      <td style="text-align:right;"></td>
    </tr>

    <tr style="border-top: 1px solid #AAAAAA;">
      <td ${cellLabel}>Kasse</td>
      <td style="text-align:right;padding-right: 2px;">${formatCurrency(bilanz.salden["2880"])}</td>
      <td ${cellPassiv}></td>
      <td ${cellWert}></td>
    </tr>

    <tr style="border-bottom: 6px double #AAAAAA;border-top: 2px solid #AAAAAA;">
      <td style="width:25%"></td>
      <td style="text-align:right;padding-right: 2px;font-weight:bold">${formatCurrency(bilanz.summeAktiv)}</td>
      <td style="border-left: 1px solid #AAAAAA;padding-left: 6px;padding-right: 4px;"></td>
      <td style="text-align:right;padding-right: 4px;font-weight:bold">${formatCurrency(bilanz.summeAktiv)}</td>
    </tr>
  </tbody>
</table>`;
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements zeigeZufaelligenAnfangsbestand.
 *
 * @returns {unknown}
 */
function zeigeZufaelligenAnfangsbestand() {
  const container = document.getElementById("Container");
  if (!container) return;
  container.innerHTML = "";

  const bilanz = erstelleZufaelligeBilanz();
  const { aktivNr, passivNr } = waehleZufallsKonten();
  const aktivBetrag = bilanz.salden[aktivNr];
  const passivBetrag = bilanz.salden[passivNr];
  const zeilenAnzahl = 2;

  letzteAnfangsbestandAufgabe = { bilanz, aktivNr, passivNr };

  // Source-derived values; review when the underlying legal basis changes.
  let html = "<h2>Es liegt die folgende Bilanz vor</h2>";
  html += `<p>Eröffne die T-Konten <strong>${kontoLabel(aktivNr)}</strong> und <strong>${kontoLabel(passivNr)}</strong>.</p>`;

  html += renderBilanzTabelle(bilanz);
  html += `<div class="tkonto-grid" style="margin-top:1.6em;">`;

  html += `<div class="tkonto-cell" style="margin-top:20px;">${tkKopf(
    kontoLabel(aktivNr),
  )}${tkLeerzeilen(zeilenAnzahl)}</tbody></table></div>`;

  html += `<div class="tkonto-cell" style="margin-top:20px;">${tkKopf(
    kontoLabel(passivNr),
  )}${tkLeerzeilen(zeilenAnzahl)}</tbody></table></div>`;

  html += `</div>`;

  // Source-derived values; review when the underlying legal basis changes.
  html += `<h2 class="loesung" style="margin-top:2.5em">Lösung ${punkteTag(MOODLE_AB_PUNKTE)}</h2>`;

  html += `<div class="tkonto-grid">`;
  html += `<div class="tkonto-cell">${tkKopf(kontoLabel(aktivNr))}${tkZeile("AB", formatCurrency(aktivBetrag), "", "")}${tkLeerzeilen(1)}</tbody></table></div>`;
  html += `<div class="tkonto-cell">${tkKopf(kontoLabel(passivNr))}${tkZeile("", "", "AB", formatCurrency(passivBetrag))}${tkLeerzeilen(1)}</tbody></table></div>`;
  html += `</div>`;

  container.innerHTML = html;

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// Source-derived values; review when the underlying legal basis changes.

let letzteAnfangsbestandAufgabe = null;

/**
 * Implements plainBilanzText.
 *
 * @param {any} bilanz
 * @returns {unknown}
 */
function plainBilanzText(bilanz) {
  const zeile = (bez, betrag) =>
    `  ${bez.padEnd(45, " ")} ${formatBetrag2(betrag)} €`;
  const ausgabe = ["  Bilanz (Mittelverwendung ⇔ Kapitalherkunft)"];
  AKTIV_KONTEN.forEach((nr) =>
    ausgabe.push(
      `  ${kontoLabel(nr).padEnd(40, " ")} ${formatBetrag2(bilanz.salden[nr])} €`,
    ),
  );
  ausgabe.push(`  Summe Aktivseite: ${formatBetrag2(bilanz.summeAktiv)} €`);
  ausgabe.push("");
  PASSIV_KONTEN.forEach((nr) =>
    ausgabe.push(
      `  ${kontoLabel(nr).padEnd(40, " ")} ${formatBetrag2(bilanz.salden[nr])} €`,
    ),
  );
  ausgabe.push(
    `  ${kontoLabel("3000")} (Restgröße): ${formatBetrag2(bilanz.eigenkapital)} €`,
  );
  ausgabe.push(`  Summe Passivseite: ${formatBetrag2(bilanz.summePassiv)} €`);
  return ausgabe.join("\n");
}

const KI_ASSISTENT_PROMPT_TEMPLATE = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis von Eröffnungsbuchungen ins T-Konto – speziell beim Eintragen des Anfangsbestands (AB) in Aktiv- und Passivkonten.

Aufgabe:
- Gib KEINE fertigen Lösungen (Soll/Haben-Seite oder Betragsplatzierung) vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage, auf welcher Bilanzseite das jeweilige Konto steht.
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst – hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn der Schüler selbst zur richtigen Seite (Soll/Haben) und zum richtigen Betrag gefunden hat, bestätige die Lösung.

Methodik bei Rückfragen:
- Auf welcher Bilanzseite steht das Konto? (Aktivseite → Aktivkonto, Passivseite → Passivkonto)
- Welche Seite des T-Kontos entspricht der Bilanzseite des jeweiligen Kontos?
- Wozu gehört der Anfangsbestand – zum Bestand des Kontos oder zu einem Umsatz?
- Welcher Betrag ist der Anfangsbestand für das jeweilige Konto?

Regeln für den AB im T-Konto (nur für dich, nicht verraten):
- Aktivkonten (Sachanlagen, Forderungen, Bank, Kasse): AB steht im SOLL.
- Passivkonten (KBKV, LBKV, VE): AB steht im HABEN.
- Betrag: aus der Bilanz ablesen, Kontowert übernehmen (kein Umrechnen, keine Prozente).

###AUFGABEN und LÖSUNGEN###
`;

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  if (!letzteAnfangsbestandAufgabe) {
    return KI_ASSISTENT_PROMPT_TEMPLATE.replace(
      "###AUFGABEN und LÖSUNGEN###",
      "(Noch keine Aufgabe generiert. Bitte zuerst „Neue Aufgabe erstellen“ klicken.)",
    );
  }
  const { bilanz, aktivNr, passivNr } = letzteAnfangsbestandAufgabe;
  const kontext = `Bilanz: ${plainBilanzText(bilanz)}
Aktivkonto für AB: ${kontoLabel(aktivNr)} → AB ${formatBetrag2(bilanz.salden[aktivNr])} € im SOLL
Passivkonto für AB: ${kontoLabel(passivNr)} → AB ${formatBetrag2(bilanz.salden[passivNr])} € im HABEN`;
  return KI_ASSISTENT_PROMPT_TEMPLATE.replace(
    "###AUFGABEN und LÖSUNGEN###",
    kontext,
  );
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
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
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
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT: Fragetyp Freitext (ohne KI)
// Die beiden T-Konten stehen als Antwortvorlage im HTML-Editor bereit.
// ============================================================================

// Titel-Bausteine der Moodle-Frage: <Kapitel>-<Nr>#B<id>meinBwR.de-<Thema>
const MOODLE_AB_PRAEFIX = "8.1-02#B";
const MOODLE_AB_TITELENDE = "meinBwR.de-Bestandskonten";
const MOODLE_AB_PUNKTE = 2;

/**
 * Escapes text for XML.
 *
 * @param {any} s
 * @returns {string}
 */
function abEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Wraps text in CDATA for Moodle XML.
 *
 * @param {any} s
 * @returns {string}
 */
function abCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Liefert eine eindeutige, zeitbasierte ID für den Moodle-Fragenamen.
 *
 * @returns {string}
 */
function abIdBasis() {
  const SCHLUESSEL = "moodleAnfangsbestandLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage */
  }
  const d = new Date(sek * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Baut ein einzelnes T-Konto als HTML-Tabelle mit reinen Inline-Styles, damit
 * es im Moodle-HTML-Editor unverändert dargestellt wird.
 *
 * @param {string} kontoLabelTitel z. B. "2800 BK".
 * @param {Array<Array<string>>} zeilen Je Zeile [Soll-Text, Soll-Betrag,
 *   Haben-Text, Haben-Betrag].
 * @returns {string}
 */
function tkontoEditorHtml(kontoLabelTitel, zeilen) {
  const leer = "&nbsp;";
  const kopf = `<tr>
      <th style="width:25%;text-align:left;font-weight:600;padding:4px 6px 4px 0;">Soll</th>
      <th colspan="2" style="text-align:center;font-weight:700;padding:4px 6px;">${abEsc(kontoLabelTitel)}</th>
      <th style="width:25%;text-align:right;font-weight:600;padding:4px 0 4px 6px;">Haben</th>
    </tr>`;

  const koerper = (zeilen || [])
    .map(
      ([sLabel, sBetrag, hLabel, hBetrag]) => `<tr style="border-top:2px solid #ccc;">
      <td style="width:25%;padding:6px 2px;white-space:nowrap;">${sLabel || leer}</td>
      <td style="width:25%;text-align:right;padding:6px 4px 6px 2px;border-right:2px solid #999;">${sBetrag || leer}</td>
      <td style="width:25%;padding:6px 2px 6px 6px;">${hLabel || leer}</td>
      <td style="width:25%;text-align:right;padding:6px 2px;">${hBetrag || leer}</td>
    </tr>`,
    )
    .join("");

  return `<table style="border-collapse:collapse;width:600px;max-width:600px;background-color:#fff;">
    <tbody>${kopf}${koerper}</tbody>
  </table>`;
}

/**
 * Stellt die beiden T-Konten untereinander dar (mobile first, auch im
 * Moodle-Editor eine Spalte).
 *
 * @param {string} oben
 * @param {string} unten
 * @returns {string}
 */
function tkontoUntereinanderHtml(oben, unten) {
  return `<table style="border-collapse:collapse;width:600px;max-width:600px;margin:10px 0;">
    <tbody>
      <tr><td style="padding:0 0 16px 0;">${oben}</td></tr>
      <tr><td style="padding:0;">${unten}</td></tr>
    </tbody>
  </table>`;
}

/**
 * Erzeugt leere T-Konto-Zeilen für die Antwortvorlage.
 *
 * @param {number} anzahl
 * @returns {Array<Array<string>>}
 */
function leereTkontoZeilen(anzahl) {
  return Array.from({ length: anzahl }, () => ["", "", "", ""]);
}

/**
 * Baut das Moodle-XML (Fragetyp Freitext/Essay) für die aktuelle Aufgabe.
 *
 * @returns {string|null} Vollständiges Quiz-XML oder null ohne Aufgabe.
 */
function baueAnfangsbestandEssayXml(inhalt) {
  if (!inhalt) return null;

  const frageHtml = inhalt.aufgabeHtml || "";
  const vorlage = "";
  const loesung = inhalt.loesungHtml || "";

  const titel = `${MOODLE_AB_PRAEFIX}${abIdBasis()}${MOODLE_AB_TITELENDE}`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${abEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${abCdata(frageHtml)}</text>\n    </questiontext>\n`;
  xml += `    <defaultgrade>${MOODLE_AB_PUNKTE}</defaultgrade>\n`;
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
  xml += `    <responsetemplate format="html">\n      <text>${abCdata(vorlage)}</text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${abCdata(loesung)}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n`;
  xml += `</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Freitextfrage (XML) herunter.
 *
 * @returns {void}
 */
function exportiereMoodle() {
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
  const xml = baueAnfangsbestandEssayXml(inhalt);
  if (!xml) {
    zeigeModal("Export fehlgeschlagen: keine Aufgabe vorhanden.");
    return;
  }

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `freitext-bestandskonten-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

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

// ============================================================================
// SCORM-EXPORT (T-Konten mit freier Wahl der Buchungsseite)
// ============================================================================

/**
 * Baut den SCORM-Fall mit Eröffnungsbilanz und zwei T-Konten.
 * Beide Seiten (Soll/Haben) sind eingebbar; richtig ist nur die
 * betriebswirtschaftlich korrekte Seite.
 *
 * @param {Object|null} aufgabe Gespeicherte Aufgabendaten.
 * @returns {Object|null} SCORM-Fall oder null.
 */
function baueAnfangsbestandScormFall(aufgabe) {
  if (!aufgabe) return null;
  const { bilanz, aktivNr, passivNr } = aufgabe;
  const aktivBetrag = bilanz.salden[aktivNr];
  const passivBetrag = bilanz.salden[passivNr];
  return {
    text: `Eröffne die T-Konten ${kontoLabel(aktivNr)} und ${kontoLabel(passivNr)}.`,
    beleg: {
      titel: "Eröffnungsbilanz",
      art: "html",
      inhalt: renderBilanzTabelle(bilanz),
    },
    teile: [
      {
        typ: "tkonto",
        konto: kontoLabel(aktivNr),
        eintrag: "AB",
        seite: "soll",
        betrag: aktivBetrag,
        punkte: 1,
      },
      {
        typ: "tkonto",
        konto: kontoLabel(passivNr),
        eintrag: "AB",
        seite: "haben",
        betrag: passivBetrag,
        punkte: 1,
      },
    ],
  };
}

/**
 * Lädt das SCORM-Paket für die aktuelle Anfangsbestand-Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormAnfangsbestand() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const fall = baueAnfangsbestandScormFall(letzteAnfangsbestandAufgabe);
  if (!fall) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Bestandskonten eröffnen – Anfangsbestand",
    dateiPraefix: "anfangsbestand",
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormAnfangsbestand = exportiereScormAnfangsbestand;

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements addPrintCSS.
 *
 * @returns {unknown}
 */
function addPrintCSS() {
  const style = document.createElement("style");
  style.innerHTML = `
    /* ── Bildschirm: flexibles Grid ──────────────────────────────────────── */
    .tkonto-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      margin: 1.5em 0 2em;
    }
    .tkonto-cell {
      width: 580px;
      max-width: 100%;
      box-sizing: border-box;
    }

    /* ── Druck: exakt 1 Konto pro Spalte, Aufgabe vor Lösung wechseln ───── */
    @media print {
      body * { visibility: hidden; }
      #Container, #Container * { visibility: visible; }
      #Container {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
      #Container h2:first-of-type { page-break-after: avoid; }
      #Container h2.loesung {
        page-break-before: always !important;
        margin-top: 60px !important;
      }
      .tkonto-grid {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 12px 20px !important;
        width: 100% !important;
        margin: 0.8em 0 1.2em !important;
      }
      .tkonto-cell,
      .tkonto {
        width: 100% !important;
        font-size: 0.9em !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      @page { margin: 1.5cm 0.8cm; }
      h2 { page-break-after: avoid; }
    }
  `;
  document.head.appendChild(style);
}

// Source-derived values; review when the underlying legal basis changes.

document.addEventListener("DOMContentLoaded", function () {
  zeigeZufaelligenAnfangsbestand();
  addPrintCSS();

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) vorschauEl.textContent = erstelleKiPromptText();
});

window.exportiereMoodle = exportiereMoodle;
