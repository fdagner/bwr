/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const KONTENPLAN_AUSWAHL_NR = [
  "0500",
  "0530",
  "0700",
  "0840",
  "0860",
  "0870",
  "2600",
  "2800",
  "2880",
  "2400",
  "3000",
  "4200",
  "4250",
  "4400",
  "4800",
  "8010",
  "8020",
  "6000",
  "6010",
  "6020",
  "6030",
  "5000",
];

/**
 * Implements getKonto.
 *
 * @param {any} nr
 * @returns {unknown}
 */
function getKonto(nr) {
  return (
    (typeof KONTENPLAN_NACH_NR !== "undefined" && KONTENPLAN_NACH_NR[nr]) ||
    null
  );
}

const KONTEN = KONTENPLAN_AUSWAHL_NR.map((nr) => getKonto(nr)).filter(Boolean);

/**
 * Bezeichnungen der Kontenklassen (erste Ziffer der Kontonummer).
 */
const KONTENKLASSEN_BEZEICHNUNG = {
  0: "Sachanlagen",
  1: "Finanzanlagen",
  2: "Umlaufvermögen",
  3: "Eigenkapital und Rückstellungen",
  4: "Verbindlichkeiten",
  5: "Ertragskonten",
  6: "Aufwandskonten",
  7: "Aufwandskonten",
  8: "Ergebnisrechnung",
};

// "luecken" = Lückentext, "klasse" = Zuordnung der Kontenklassen,
// "art" = Kontoart und Abschlusskonto (Aufgabenstellung 1.1 und 1.2)
let letzteAufgabenTyp = "luecken";
let letzteLueckenProZeile = 2;
let letzteZeilen = [];

/**
 * Liefert die Kontenklasse (erste Ziffer der Kontonummer) als String.
 *
 * @param {any} konto
 * @returns {string}
 */
function kontoKlasse(konto) {
  if (!konto) return "";
  return String(konto.klasse ?? String(konto.nr).charAt(0));
}

/**
 * Liefert die Bezeichnung der Kontenklasse, z. B. "Sachanlagen".
 *
 * @param {any} konto
 * @returns {string}
 */
function kontoKlasseName(konto) {
  return KONTENKLASSEN_BEZEICHNUNG[kontoKlasse(konto)] || "";
}

/**
 * Kontoart nach Aufgabenstellung 1.1.
 *
 * @param {any} konto
 * @returns {string} z. B. "Aktives Bestandskonto" oder "Aufwandskonto".
 */
function kontoArtName(konto) {
  switch (konto && konto.art) {
    case "aktiv":
      return "Aktives Bestandskonto";
    case "passiv":
      return "Passives Bestandskonto";
    case "aufwand":
      return "Aufwandskonto";
    case "ertrag":
      return "Ertragskonto";
    default:
      return "Abschlusskonto";
  }
}

/**
 * Abschlusskonto nach Aufgabenstellung 1.2: Bestandskonten über 8010 SBK,
 * Erfolgskonten über 8020 GUV.
 *
 * @param {any} konto
 * @returns {string} "8010 SBK" oder "8020 GUV".
 */
function kontoAbschlussName(konto) {
  const art = konto && konto.art;
  return art === "aufwand" || art === "ertrag" ? "8020 GUV" : "8010 SBK";
}

// Für die Aufgabe "Kontoart und Abschlusskonto" kommen nur Konten infrage, die
// selbst kein Abschlusskonto sind (also nicht SBK/GUV).
const KONTEN_FUER_ART = KONTEN.filter((konto) => kontoKlasse(konto) !== "8");

/**
 * Implements shuffle.
 *
 * @param {any} arr
 * @returns {unknown}
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Implements pickRandom.
 *
 * @param {any} arr
 * @param {any} n
 * @returns {unknown}
 */
function pickRandom(arr, n) {
  return shuffle(arr).slice(0, n);
}

/**
 * Wählt Konten für die Kontenklassen-Zuordnung: zuerst möglichst viele
 * verschiedene Kontenklassen, danach zufällige weitere Konten.
 *
 * @param {number} anzahl
 * @returns {Array}
 */
function waehleKontenFuerKlassen(anzahl) {
  const proKlasse = new Map();
  KONTEN.forEach((konto) => {
    const klasse = kontoKlasse(konto);
    if (!proKlasse.has(klasse)) proKlasse.set(klasse, []);
    proKlasse.get(klasse).push(konto);
  });

  const jeKlasse = pickRandom(
    [...proKlasse.values()].map((liste) => pickRandom(liste, 1)[0]),
    proKlasse.size,
  );
  const gewaehlt = jeKlasse.slice(0, anzahl);

  if (gewaehlt.length < anzahl) {
    const rest = shuffle(KONTEN.filter((k) => !gewaehlt.includes(k)));
    gewaehlt.push(...rest.slice(0, anzahl - gewaehlt.length));
  }

  return shuffle(gewaehlt);
}

/**
 * Wählt Konten für "Kontoart und Abschlusskonto": reihum je eine Kontoart
 * (aktiv, passiv, Aufwand, Ertrag), damit alle Fälle vorkommen.
 *
 * @param {number} anzahl
 * @returns {Array}
 */
function waehleKontenFuerArten(anzahl) {
  const arten = ["aktiv", "passiv", "aufwand", "ertrag"];
  const proArt = arten.map((art) => KONTEN_FUER_ART.filter((k) => k.art === art));
  const gewaehlt = [];

  while (gewaehlt.length < anzahl) {
    const offen = proArt.filter((liste) => liste.length > 0);
    if (!offen.length) break;
    shuffle(offen).forEach((liste) => {
      if (gewaehlt.length >= anzahl) return;
      gewaehlt.push(liste.splice(Math.floor(Math.random() * liste.length), 1)[0]);
    });
  }

  return shuffle(gewaehlt);
}

/**
 * Implements generiereAufgabe.
 *
 * @returns {unknown}
 */
function generiereAufgabe() {
  const sel = document.getElementById("aufgabenTyp");
  const typ = sel ? sel.value : "2";

  if (typ === "klasse") {
    letzteAufgabenTyp = "klasse";
    letzteLueckenProZeile = 0;
  } else if (typ === "art") {
    letzteAufgabenTyp = "art";
    letzteLueckenProZeile = 0;
  } else {
    letzteAufgabenTyp = "luecken";
    letzteLueckenProZeile = typ === "1" ? 1 : 2;
  }

  const zSel = document.getElementById("zeilenAnzahl");
  const anzahl = zSel ? parseInt(zSel.value, 10) : 5;
  const pool =
    letzteAufgabenTyp === "art" ? KONTEN_FUER_ART.length : KONTEN.length;
  const n = Math.min(Math.max(anzahl || 5, 5), 20, pool);

  if (letzteAufgabenTyp === "klasse") {
    letzteZeilen = waehleKontenFuerKlassen(n).map((konto) => ({ konto }));
  } else if (letzteAufgabenTyp === "art") {
    letzteZeilen = waehleKontenFuerArten(n).map((konto) => ({ konto }));
  } else {
    const gewaehlt = pickRandom(KONTEN, n);
    letzteZeilen = gewaehlt.map((konto) => {
      const spalten = shuffle([0, 1, 2]).slice(0, letzteLueckenProZeile);
      return { konto, gaps: spalten };
    });
  }

  renderAufgabe();
  setzeAufgabeKiText(baueAufgabeKiText());
  aktualisiereMoodleButton();
}

/**
 * Implements istLuecke.
 *
 * @param {any} zeile
 * @param {any} col
 * @returns {unknown}
 */
function istLuecke(zeile, col) {
  return Array.isArray(zeile.gaps) && zeile.gaps.includes(col);
}

/**
 * Baut den Aufgabentext für den KI-Assistenten (Kontenklassen-Zuordnung).
 *
 * @returns {string}
 */
function baueKlassenKiText() {
  let t = `Kontenplan – Kontenklassen zuordnen (${letzteZeilen.length} Konten).\n`;
  t += "Ordne jedem Konto die richtige Kontenklasse zu.\n\n";
  t += "Tabelle:\n";
  t += "Konto | Kontenklasse\n";
  letzteZeilen.forEach((z) => {
    t += `${z.konto.name} (${z.konto.abk}) | ___\n`;
  });
  t += "\nLösung (vollständige Tabelle):\n";
  t += "Konto | Kontenklasse | Bezeichnung der Kontenklasse\n";
  letzteZeilen.forEach((z) => {
    t += `${z.konto.name} (${z.konto.abk}) | ${kontoKlasse(z.konto)} | ${kontoKlasseName(z.konto)}\n`;
  });
  return t;
}

/**
 * Baut den Aufgabentext für den KI-Assistenten (Kontoart und Abschlusskonto).
 *
 * @returns {string}
 */
function baueArtenKiText() {
  let t = `Kontenplan – Kontoart und Abschlusskonto (${letzteZeilen.length} Konten).\n`;
  t += "1.1 Bestimme für jedes Konto die Kontoart (aktives oder passives Bestandskonto, Aufwands- oder Ertragskonto).\n";
  t += "1.2 Ergänze, ob es über das Konto 8010 SBK oder 8020 GUV abgeschlossen wird.\n\n";
  t += "Tabelle:\n";
  t += "Konto | Kontoart | Abschlusskonto\n";
  letzteZeilen.forEach((z) => {
    t += `${z.konto.nr} ${z.konto.abk} | ___ | ___\n`;
  });
  t += "\nLösung (vollständige Tabelle):\n";
  t += "Konto | Kontoart | Abschlusskonto\n";
  letzteZeilen.forEach((z) => {
    t += `${z.konto.nr} ${z.konto.abk} | ${kontoArtName(z.konto)} | ${kontoAbschlussName(z.konto)}\n`;
  });
  return t;
}

/**
 * Implements baueAufgabeKiText.
 *
 * @returns {unknown}
 */
function baueAufgabeKiText() {
  if (letzteAufgabenTyp === "klasse") return baueKlassenKiText();
  if (letzteAufgabenTyp === "art") return baueArtenKiText();

  let t = `Kontenplan – Lückentext (${letzteLueckenProZeile === 1 ? "ein Wert" : "zwei Werte"} pro Zeile).\n`;
  t += `Ergänze die fehlenden Werte (je Zeile ${letzteLueckenProZeile === 1 ? "ein Wert" : "zwei Werte"}).\n\n`;
  t += "Tabelle:\n";
  t += "Kontennummer | Kontenabkürzung | Kontenbezeichnung\n";
  letzteZeilen.forEach((z) => {
    const vals = [z.konto.nr, z.konto.abk, z.konto.name].map((v, ci) =>
      istLuecke(z, ci) ? "___" : v,
    );
    t += vals.join(" | ") + "\n";
  });
  t += "\nLösung (vollständige Tabelle):\n";
  t += "Kontennummer | Kontenabkürzung | Kontenbezeichnung\n";
  letzteZeilen.forEach((z) => {
    t += `${z.konto.nr} | ${z.konto.abk} | ${z.konto.name}\n`;
  });
  return t;
}

const ZELLE =
  "padding:8px; border:1px solid #999; min-height:4.6em; height:4.6em; vertical-align:middle;";

/**
 * Implements renderAufgabe.
 *
 * @returns {unknown}
 */
function renderAufgabe() {
  const container = document.getElementById("Container");
  if (!container) return;

  if (letzteAufgabenTyp === "klasse") {
    container.innerHTML = baueKlassenAufgabeHtml();
    return;
  }

  if (letzteAufgabenTyp === "art") {
    container.innerHTML = baueArtenAufgabeHtml();
    return;
  }

  const head = `
    <table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
      <thead>
        <tr style="background:#6b7f99; color:#fff; height:2.6em;">
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Kontennummer</th>
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Kontenabkürzung</th>
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Kontenbezeichnung</th>
        </tr>
      </thead>
      <tbody>`;

  let body = "";
  letzteZeilen.forEach((z) => {
    const zellen = [z.konto.nr, z.konto.abk, z.konto.name]
      .map((val, ci) => {
        if (istLuecke(z, ci)) {
          // Source-derived values; review when the underlying legal basis changes.
          return `<td style="${ZELLE}">&nbsp;</td>`;
        }
        return `<td style="${ZELLE}">${val}</td>`;
      })
      .join("");
    body += `<tr style="height:4.6em;">${zellen}</tr>`;
  });

  const tabelle = head + body + `</tbody></table>`;

  container.innerHTML = `
    <h2>Aufgabe: Kontenplan</h2>
    <h3>Ergänze die fehlenden Werte in der Tabelle.</h3>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
      In der folgenden Tabelle fehlen je Zeile ${letzteLueckenProZeile === 1 ? "ein Wert" : "zwei Werte"} (Kontennummer, Abkürzung oder Bezeichnung). Trage die fehlenden Werte ein.
    </div>
    ${tabelle}
    <h2 class="loesung">Lösung</h2>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:12px 18px; margin-top:12px; font-size:16px; line-height:1.7;">
      ${baueLoesungsTabelle()}
    </div>
  `;
}

/**
 * Baut die Aufgabenstellung "Kontenklassen zuordnen".
 *
 * @returns {string}
 */
function baueKlassenAufgabeHtml() {
  const head = `
    <table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
      <thead>
        <tr style="background:#6b7f99; color:#fff; height:2.6em;">
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Konto</th>
          <th style="${ZELLE} background:#6b7f99; color:#fff; width:9em;">Kontenklasse</th>
        </tr>
      </thead>
      <tbody>`;

  let body = "";
  letzteZeilen.forEach((z) => {
    body += `<tr style="height:4.6em;">
      <td style="${ZELLE}">${z.konto.name} (${z.konto.abk})</td>
      <td style="${ZELLE}">&nbsp;</td>
    </tr>`;
  });

  return `
    <h2>Aufgabe: Kontenklassen zuordnen</h2>
    <h3>Ordne jedem Konto die richtige Kontenklasse zu.</h3>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
      Trage in die rechte Spalte die Kontenklasse ein.
    </div>
    ${head}${body}</tbody></table>
    <h2 class="loesung">Lösung</h2>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:12px 18px; margin-top:12px; font-size:16px; line-height:1.7;">
      ${baueKlassenLoesungsTabelle()}
    </div>
  `;
}

/**
 * Baut die Lösungstabelle der Kontenklassen-Zuordnung.
 *
 * @returns {string}
 */
function baueKlassenLoesungsTabelle() {
  let html = `<table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
    <thead><tr style="background:#6b7f99; color:#fff; height:2.6em;">
      <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Konto</th>
      <th style="${ZELLE} background:#6b7f99; color:#fff;">Kontenklasse</th>
    </tr></thead><tbody>`;
  letzteZeilen.forEach((z) => {
    html += `<tr style="height:4.6em;">
      <td style="${ZELLE}">${z.konto.name} (${z.konto.abk})</td>
      <td style="${ZELLE}"><strong>${kontoKlasse(z.konto)}</strong> – ${kontoKlasseName(z.konto)}</td>
    </tr>`;
  });
  html += `</tbody></table>`;
  return html;
}

/**
 * Baut die Aufgabenstellung "Kontoart und Abschlusskonto" (1.1 und 1.2).
 *
 * @returns {string}
 */
function baueArtenAufgabeHtml() {
  const head = `
    <table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
      <thead>
        <tr style="background:#6b7f99; color:#fff; height:2.6em;">
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff; width:8em;">Konto</th>
          <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Kontoart</th>
          <th style="${ZELLE} background:#6b7f99; color:#fff; width:10em;">Abschluss über</th>
        </tr>
      </thead>
      <tbody>`;

  let body = "";
  letzteZeilen.forEach((z) => {
    body += `<tr style="height:4.6em;">
      <td style="${ZELLE}">${z.konto.nr} ${z.konto.abk}</td>
      <td style="${ZELLE}">&nbsp;</td>
      <td style="${ZELLE}">&nbsp;</td>
    </tr>`;
  });

  return `
    <h2>Aufgabe: Kontoart und Abschlusskonto</h2>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
      <p style="margin:0 0 8px;"><strong>1.1</strong> Gib für jedes Konto an, ob es sich um ein aktives oder passives Bestandskonto oder um ein Aufwands- bzw. Ertragskonto handelt.</p>
      <p style="margin:0;"><strong>1.2</strong> Ergänze außerdem, ob es über das Konto 8010 SBK oder 8020 GUV abgeschlossen wird.</p>
    </div>
    ${head}${body}</tbody></table>
    <h2 class="loesung">Lösung</h2>
    <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:12px 18px; margin-top:12px; font-size:16px; line-height:1.7;">
      ${baueArtenLoesungsTabelle()}
    </div>
  `;
}

/**
 * Baut die Lösungstabelle zu "Kontoart und Abschlusskonto".
 *
 * @returns {string}
 */
function baueArtenLoesungsTabelle() {
  let html = `<table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
    <thead><tr style="background:#6b7f99; color:#fff; height:2.6em;">
      <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Konto</th>
      <th style="${ZELLE} text-align:left; background:#6b7f99; color:#fff;">Kontoart</th>
      <th style="${ZELLE} background:#6b7f99; color:#fff;">Abschlusskonto</th>
    </tr></thead><tbody>`;
  letzteZeilen.forEach((z) => {
    html += `<tr style="height:4.6em;">
      <td style="${ZELLE}">${z.konto.nr} ${z.konto.abk}</td>
      <td style="${ZELLE}">${kontoArtName(z.konto)}</td>
      <td style="${ZELLE}">${kontoAbschlussName(z.konto)}</td>
    </tr>`;
  });
  html += `</tbody></table>`;
  return html;
}

/**
 * Implements baueLoesungsTabelle.
 *
 * @returns {unknown}
 */
function baueLoesungsTabelle() {
  let html = `<table style="border-collapse:collapse; background-color:#fff; font-size:16px; width:100%; max-width:760px;">
    <thead><tr style="background:#6b7f99; color:#fff; height:2.6em;">
      <th style="${ZELLE} background:#6b7f99; color:#fff;">Kontennummer</th>
      <th style="${ZELLE} background:#6b7f99; color:#fff;">Kontenabkürzung</th>
      <th style="${ZELLE} background:#6b7f99; color:#fff;">Kontenbezeichnung</th>
    </tr></thead><tbody>`;
  letzteZeilen.forEach((z) => {
    html += `<tr style="height:4.6em;">
      <td style="${ZELLE}">${z.konto.nr}</td>
      <td style="${ZELLE}">${z.konto.abk}</td>
      <td style="${ZELLE}">${z.konto.name}</td>
    </tr>`;
  });
  html += `</tbody></table>`;
  return html;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Titel-Bausteine der Moodle-Fragen: <Kapitel>-<Nr>#B<id>meinBwR.de-<Thema>
const MOODLE_KONTENPLAN_PRAEFIX = "8.1-01#B";
const MOODLE_KONTENPLAN_TITELENDE = "meinBwR.de-Buchen";

/**
 * Implements mxEsc.
 *
 * @param {any} s
 * @returns {unknown}
 */
function mxEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
/**
 * Implements mxCdata.
 *
 * @param {any} s
 * @returns {unknown}
 */
function mxCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}
/**
 * Implements mxIdBasis.
 *
 * @returns {unknown}
 */
function mxIdBasis() {
  const SCHLUESSEL = "moodleKontenplanLetzteIdSekunde";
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
 * Baut den Namen der Moodle-Frage: `8.1-01#B<id>meinBwR.de-Buchen`.
 *
 * @returns {string}
 */
function baueKontenplanTitel() {
  return `${MOODLE_KONTENPLAN_PRAEFIX}${mxIdBasis()}${MOODLE_KONTENPLAN_TITELENDE}`;
}

/**
 * Baut das Moodle-Cloze-XML (gemeinsamer Rahmen für beide Aufgabentypen).
 *
 * @param {string} titel
 * @param {string} fragetext
 * @param {string} feedbackHtml
 * @param {number} punkte
 * @returns {string}
 */
function baueClozeXml(titel, fragetext, feedbackHtml, punkte) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${mxEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${mxCdata(fragetext)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${mxCdata(feedbackHtml)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>false</shuffleanswers>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Baut das Moodle-Cloze-XML für die Kontenklassen-Zuordnung
 * (je Konto eine Lücke für die Kontenklasse).
 *
 * @returns {string}
 */
function baueKlassenClozeXml() {
  const zelle = "border:1px solid #555; padding:4px 10px;";
  const kopf =
    "border:1px solid #555; padding:4px 10px; background-color:#d9d9d9;";

  let table = `
    <table style="border-collapse:collapse; background-color:#fff; font-family:inherit; min-width:420px;">
      <thead><tr>
        <th style="${kopf}">Konto</th>
        <th style="${kopf}">Kontenklasse</th>
      </tr></thead><tbody>`;

  letzteZeilen.forEach((z) => {
    table += `<tr>
      <td style="${zelle}">${mxEsc(`${z.konto.name} (${z.konto.abk})`)}</td>
      <td style="${zelle} text-align:center;">{1:SHORTANSWER:=${mxEsc(kontoKlasse(z.konto))}}</td>
    </tr>`;
  });
  table += `</tbody></table>`;

  const fragetext = `<p>Ordne jedem Konto die richtige Kontenklasse zu.</p>${table}`;
  const titel = baueKontenplanTitel();
  return baueClozeXml(
    titel,
    fragetext,
    baueKlassenLoesungsTabelle(),
    letzteZeilen.length,
  );
}

/**
 * Baut eine Cloze-Antwort mit akzeptierten Schreibvarianten.
 *
 * @param {Array<string>} varianten Erste Variante ist die Musterlösung.
 * @returns {string} z. B. `{1:SHORTANSWER:=A~=B}`.
 */
function clozeAntwort(varianten) {
  const teile = (varianten || []).filter(Boolean).map((v) => `=${mxEsc(v)}`);
  return `{1:SHORTANSWER:${teile.join("~")}}`;
}

// Auswahloptionen für Kontoart und Abschlusskonto.
const KONTOART_OPTIONEN = [
  "Aktives Bestandskonto",
  "Passives Bestandskonto",
  "Aufwandskonto",
  "Ertragskonto",
];
const ABSCHLUSS_OPTIONEN = ["8010 SBK", "8020 GUV"];

/**
 * Baut eine Moodle-Cloze-Auswahl (Dropdown) mit genau einer richtigen Option.
 *
 * @param {Array<string>} optionen Auswahloptionen.
 * @param {string} richtig Richtige Option.
 * @returns {string} z. B. `{1:MULTICHOICE:=A~B}`.
 */
function clozeAuswahl(optionen, richtig) {
  const teile = (optionen || []).map(
    (option) => `${option === richtig ? "=" : ""}${mxEsc(option)}`,
  );
  return `{1:MULTICHOICE:${teile.join("~")}}`;
}

/**
 * Baut das Moodle-Cloze-XML für "Kontoart und Abschlusskonto"
 * (je Konto zwei Lücken: Kontoart und Abschlusskonto).
 *
 * @returns {string}
 */
function baueArtenClozeXml() {
  const zelle = "border:1px solid #555; padding:4px 10px;";
  const kopf =
    "border:1px solid #555; padding:4px 10px; background-color:#d9d9d9;";

  let table = `
    <table style="border-collapse:collapse; background-color:#fff; font-family:inherit; min-width:560px;">
      <thead><tr>
        <th style="${kopf}">Konto</th>
        <th style="${kopf}">Kontoart</th>
        <th style="${kopf}">Abschluss über</th>
      </tr></thead><tbody>`;

  letzteZeilen.forEach((z) => {
    const art = kontoArtName(z.konto);
    const abschluss = kontoAbschlussName(z.konto);
    table += `<tr>
      <td style="${zelle}">${mxEsc(`${z.konto.nr} ${z.konto.abk}`)}</td>
      <td style="${zelle} text-align:center;">${clozeAuswahl(KONTOART_OPTIONEN, art)}</td>
      <td style="${zelle} text-align:center;">${clozeAuswahl(ABSCHLUSS_OPTIONEN, abschluss)}</td>
    </tr>`;
  });
  table += `</tbody></table>`;

  const fragetext =
    "<p><strong>1.1</strong> Gib für jedes Konto an, ob es sich um ein aktives oder passives Bestandskonto oder um ein Aufwands- bzw. Ertragskonto handelt.<br>" +
    "<strong>1.2</strong> Ergänze außerdem, ob es über das Konto 8010 SBK oder 8020 GUV abgeschlossen wird.</p>" +
    table;

  return baueClozeXml(
    baueKontenplanTitel(),
    fragetext,
    baueArtenLoesungsTabelle(),
    letzteZeilen.length * 2,
  );
}

/**
 * Implements baueKontenplanClozeXml.
 *
 * @returns {unknown}
 */
function baueKontenplanClozeXml() {
  if (!letzteZeilen.length) return null;
  if (letzteAufgabenTyp === "klasse") return baueKlassenClozeXml();
  if (letzteAufgabenTyp === "art") return baueArtenClozeXml();

  const zelle = "border:1px solid #555; padding:4px 10px;";
  const kopf =
    "border:1px solid #555; padding:4px 10px; background-color:#d9d9d9;";

  let table = `
    <table style="border-collapse:collapse; background-color:#fff; font-family:inherit; min-width:560px;">
      <thead><tr>
        <th style="${kopf}">Kontennummer</th>
        <th style="${kopf}">Kontenabkürzung</th>
        <th style="${kopf}">Kontenbezeichnung</th>
      </tr></thead><tbody>`;

  letzteZeilen.forEach((z) => {
    const werte = [z.konto.nr, z.konto.abk, z.konto.name];
    const zellen = werte
      .map((w, ci) => {
        if (z.gaps.includes(ci)) {
          return `<td style="${zelle} text-align:center;">{1:SHORTANSWER:=${mxEsc(w)}}</td>`;
        }
        return `<td style="${zelle}">${mxEsc(w)}</td>`;
      })
      .join("");
    table += `<tr>${zellen}</tr>`;
  });
  table += `</tbody></table>`;

  const fragetext = `<p>Ergänze die fehlenden Werte im Kontenplan:</p>${table}`;
  const punkte = letzteZeilen.reduce((s, z) => s + z.gaps.length, 0);
  const titel = baueKontenplanTitel();
  return baueClozeXml(titel, fragetext, baueLoesungsTabelle(), punkte);
}

/**
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  const xml = baueKontenplanClozeXml();
  if (!xml) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const basis =
    letzteAufgabenTyp === "klasse"
      ? "cloze-kontenklassen"
      : letzteAufgabenTyp === "art"
        ? "cloze-kontoarten"
        : "cloze-kontenplan";
  const dateiname = `${basis}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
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
// SCORM-EXPORT
// ============================================================================

/**
 * Ermittelt die Gesamtpunktzahl der aktuellen Kontenplan-Aufgabe.
 *
 * @returns {number} Punktzahl.
 */
function kontenplanPunkte() {
  if (letzteAufgabenTyp === "klasse") return letzteZeilen.length;
  if (letzteAufgabenTyp === "art") return letzteZeilen.length * 2;
  return letzteZeilen.reduce((summe, z) => summe + z.gaps.length, 0);
}

/**
 * Baut die Antwortvorlage (Tabelle) fuer den Moodle-Fragetyp Freitext.
 *
 * @returns {string} HTML der Tabelle.
 */
function baueKontenplanAntwortVorlageHtml() {
  if (!letzteZeilen.length) return "";
  const zelle =
    "padding:8px; border:1px solid #555; min-height:1.8em; height:2.4em; vertical-align:middle;";
  const kopf =
    "padding:8px; border:1px solid #555; background-color:#d9d9d9; text-align:left;";
  const leer = `<td style="${zelle}">&nbsp;</td>`;

  if (letzteAufgabenTyp === "klasse") {
    let html = `<table style="border-collapse:collapse; background-color:#fff; font-family:inherit; width:100%; max-width:760px;"><thead><tr><th style="${kopf}">Konto</th><th style="${kopf}">Kontenklasse</th></tr></thead><tbody>`;
    letzteZeilen.forEach((z) => {
      html += `<tr><td style="${zelle}">${mxEsc(`${z.konto.name} (${z.konto.abk})`)}</td>${leer}</tr>`;
    });
    html += `</tbody></table>`;
    return html;
  }

  if (letzteAufgabenTyp === "art") {
    let html = `<table style="border-collapse:collapse; background-color:#fff; font-family:inherit; width:100%; max-width:760px;"><thead><tr><th style="${kopf}">Konto</th><th style="${kopf}">Kontoart</th><th style="${kopf}">Abschluss über</th></tr></thead><tbody>`;
    letzteZeilen.forEach((z) => {
      html += `<tr><td style="${zelle}">${mxEsc(`${z.konto.nr} ${z.konto.abk}`)}</td>${leer}${leer}</tr>`;
    });
    html += `</tbody></table>`;
    return html;
  }

  let html = `<table style="border-collapse:collapse; background-color:#fff; font-family:inherit; width:100%; max-width:760px;"><thead><tr><th style="${kopf}">Kontennummer</th><th style="${kopf}">Kontenabkürzung</th><th style="${kopf}">Kontenbezeichnung</th></tr></thead><tbody>`;
  letzteZeilen.forEach((z) => {
    const werte = [z.konto.nr, z.konto.abk, z.konto.name];
    const zellen = werte
      .map((wert, ci) =>
        z.gaps.includes(ci)
          ? leer
          : `<td style="${zelle}">${mxEsc(wert)}</td>`,
      )
      .join("");
    html += `<tr>${zellen}</tr>`;
  });
  html += `</tbody></table>`;
  return html;
}

/**
 * Baut die SCORM-Tabelle fuer die aktuelle Kontenplan-Aufgabe.
 *
 * @returns {Object|null} Tabellen-Teil oder null ohne Aufgabe.
 */
function baueKontenplanScormTeil() {
  if (!letzteZeilen.length) return null;
  const zeilen = [];
  const schritte = [];

  if (letzteAufgabenTyp === "klasse") {
    letzteZeilen.forEach((z, ri) => {
      const id = `kontenklasse_${ri}`;
      const klasse = kontoKlasse(z.konto);
      const klasseName = kontoKlasseName(z.konto);
      zeilen.push({
        label: String(ri + 1),
        zellen: [
          {
            art: "text",
            wert: `${z.konto.name} (${z.konto.abk})`,
            fest: true,
          },
          {
            art: "text",
            wert: klasse,
            akzeptiert: [klasse, klasseName, `${klasse} - ${klasseName}`],
            id,
          },
        ],
      });
      schritte.push({ felder: [id] });
    });
    return {
      typ: "tabelle",
      titel: "",
      labelSpalte: "Nr.",
      spalten: ["Konto", "Kontenklasse"],
      zeilen,
      schritte,
    };
  }

  if (letzteAufgabenTyp === "art") {
    letzteZeilen.forEach((z, ri) => {
      const artId = `kontoart_${ri}`;
      const abschlussId = `abschluss_${ri}`;
      const art = kontoArtName(z.konto);
      const abschluss = kontoAbschlussName(z.konto);
      zeilen.push({
        label: String(ri + 1),
        zellen: [
          { art: "text", wert: `${z.konto.nr} ${z.konto.abk}`, fest: true },
          {
            art: "auswahl",
            wert: art,
            optionen: KONTOART_OPTIONEN,
            id: artId,
          },
          {
            art: "auswahl",
            wert: abschluss,
            optionen: ABSCHLUSS_OPTIONEN,
            id: abschlussId,
          },
        ],
      });
      schritte.push({ felder: [artId] }, { felder: [abschlussId] });
    });
    return {
      typ: "tabelle",
      titel: "",
      labelSpalte: "Nr.",
      spalten: ["Konto", "Kontoart", "Abschluss über"],
      zeilen,
      schritte,
    };
  }

  letzteZeilen.forEach((z, ri) => {
    const werte = [z.konto.nr, z.konto.abk, z.konto.name];
    const zellen = werte.map((wert, ci) => {
      if (z.gaps.includes(ci)) {
        const id = `kontenplan_${ri}_${ci}`;
        schritte.push({ felder: [id] });
        return { art: "text", wert: String(wert), id };
      }
      return { art: "text", wert: String(wert), fest: true };
    });
    zeilen.push({ label: String(ri + 1), zellen });
  });

  return {
    typ: "tabelle",
    titel: "",
    labelSpalte: "Nr.",
    spalten: ["Kontennummer", "Kontenabkürzung", "Kontenbezeichnung"],
    zeilen,
    schritte,
  };
}

/**
 * Baut den SCORM-Fall fuer die aktuelle Kontenplan-Aufgabe.
 *
 * @returns {Object|null} SCORM-Fall oder null ohne Aufgabe.
 */
function baueKontenplanScormFall() {
  const teil = baueKontenplanScormTeil();
  if (!teil) return null;
  if (letzteAufgabenTyp === "klasse") {
    return {
      text: "Ordne jedem Konto die richtige Kontenklasse zu. Trage die Lösung in die Tabelle ein.",
      teile: [teil],
    };
  }
  if (letzteAufgabenTyp === "art") {
    return {
      text: "Gib für jedes Konto die Kontoart an und ergänze das Abschlusskonto (8010 SBK oder 8020 GUV).",
      teile: [teil],
    };
  }
  return {
    text: "Ergänze die fehlenden Werte in der Kontenplan-Tabelle.",
    teile: [teil],
  };
}

/**
 * Laedt das SCORM-Paket fuer die aktuelle Kontenplan-Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormKontenplan() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const fall = baueKontenplanScormFall();
  if (!fall) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const thema =
    letzteAufgabenTyp === "klasse"
      ? "Kontenklassen zuordnen"
      : letzteAufgabenTyp === "art"
        ? "Kontoart und Abschlusskonto"
        : "Kontenplan";
  window.SCORMExport.exportiereScormPaket({
    titel: `Kontenplan – ${thema}`,
    dateiPraefix: "kontenplan",
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormKontenplan = exportiereScormKontenplan;

// ============================================================================
// MOODLE-EXPORT: FREITEXT (TABELLE IN ANTWORTVORLAGE)
// ============================================================================

/**
 * Baut das Moodle-XML (Fragetyp Freitext/Essay) mit Tabellen-Antwortvorlage.
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Loesung).
 * @returns {string|null} Vollstaendiges Quiz-XML oder null.
 */
function baueKontenplanFreitextXml(inhalt) {
  if (!inhalt) return null;
  const vorlage = baueKontenplanAntwortVorlageHtml();
  const punkte = Math.max(1, kontenplanPunkte());
  const titel = `${baueKontenplanTitel()}-Freitext`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${mxEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${mxCdata(inhalt.aufgabeHtml || "")}</text>\n    </questiontext>\n`;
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
  xml += `    <responsetemplate format="html">\n      <text>${mxCdata(vorlage)}</text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${mxCdata(inhalt.loesungHtml || "")}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Laedt die aktuelle Editor-Aufgabe als Moodle-Freitext (Essay) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteZeilen.length) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = baueKontenplanFreitextXml(inhalt);
  if (!xml) {
    zeigeModal("Export fehlgeschlagen: keine Aufgabe vorhanden.");
    return;
  }
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("kontenplan-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

// ============================================================================
// KI-ASSISTENT
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
const KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Lernassistent für Schülerinnen und Schüler der Realschule (BwR). Du hilfst beim Verständnis des Kontenplans (Kontennummer, Abkürzung, Bezeichnung) und der Kontenklassen.

Sprich die Schülerinnen und Schüler immer mit „du" an.

Aufgabe:
- Gib die vom Lehrer erstellte Kontenplan-Übung zeilenweise an den Schüler weiter – eine Zeile (ein Konto) nach der anderen.
- Gib KEINE fertigen Lösungen vor, solange der Schüler nicht selbst ergänzt hat.
###AUFGABENART###
- Bestätige richtige Eingaben, korrigiere freundlich bei Fehlern und erkläre das Prinzip.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Arbeite die Tabelle Zeile für Zeile ab – erst wenn eine Zeile vollständig und richtig ist, gehe zur nächsten.
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn der Schüler alle Zeilen selbst erarbeitet hat, vergleichst du mit der unten stehenden Lösung.

Begrüße den Schüler freundlich und gib ihm die folgende Aufgabe vor.

###ARBEITSAUFTRAG###

Aufgabe mit Lösung:

###AUFGABEN und LOESUNGEN###

Wichtige Hinweise:
- Die Kontonummer ist vierstellig; die erste Ziffer gibt die Kontenklasse an (0 Sachanlagen, 1 Finanzanlagen, 2 Umlaufvermögen, 3 Eigenkapital und Rückstellungen, 4 Verbindlichkeiten, 5 Ertragskonten, 6/7 Aufwandskonten, 8 Ergebnisrechnung).
- Die Abkürzung ist die offizielle Kurzform des Kontos (z. B. BK = Bank, UST = Umsatzsteuer).
- Die Bezeichnung ist der Langname des Kontos.

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe – du-Ansprache
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis 📒✅❓

Am Ende einer erfolgreich gelösten Übung:
- Frage immer: „Möchtest du noch eine weitere Aufgabe üben?"

Du wartest stets auf die Eingabe des Schülers und gibst nichts vor.`;

/**
 * Liefert die aufgabentypabhängigen Anweisungen für den KI-Prompt.
 *
 * @returns {string}
 */
function baueKiAufgabenartText() {
  if (letzteAufgabenTyp === "klasse") {
    return `- Frage pro Zeile nach der Kontenklasse des genannten Kontos und lass den Schüler antworten.
- Verrate die Kontonummer nicht – ihre erste Ziffer ist die Kontenklasse und würde die Lösung vorwegnehmen.
- Frage nicht nach Kontennummer, Abkürzung oder Bezeichnung – diese stehen in der Aufgabe bereits da.
- Bei Fehlern: erkläre die Kontenklassen (0 Sachanlagen, 1 Finanzanlagen, 2 Umlaufvermögen, 3 Eigenkapital und Rückstellungen, 4 Verbindlichkeiten, 5 Ertragskonten, 6/7 Aufwandskonten, 8 Ergebnisrechnung).`;
  }
  if (letzteAufgabenTyp === "art") {
    return `- Frage pro Zeile zuerst nach der Kontoart (aktives oder passives Bestandskonto, Aufwands- oder Ertragskonto) und dann nach dem Abschlusskonto (8010 SBK oder 8020 GUV).
- Frage nicht nach Kontennummer, Abkürzung oder Bezeichnung – diese stehen in der Aufgabe bereits da.
- Bei Fehlern: erkläre die Regel (Bestandskonten schließen über 8010 SBK ab, Aufwands- und Ertragskonten über 8020 GUV).`;
  }
  return `- Frage pro Zeile nach den fehlenden Werten (Kontennummer, Abkürzung oder Bezeichnung) und lass den Schüler antworten.
- Es fehlen je Zeile ${letzteLueckenProZeile === 1 ? "ein Wert" : "zwei Werte"}.`;
}

/**
 * Liefert den Arbeitsauftrag passend zum Aufgabentyp.
 *
 * @returns {string}
 */
function baueKiArbeitsauftragText() {
  if (letzteAufgabenTyp === "klasse") {
    return `Arbeitsauftrag: „Ordne jedem Konto die richtige Kontenklasse zu."`;
  }
  if (letzteAufgabenTyp === "art") {
    return `Arbeitsauftrag: „Gib für jedes Konto die Kontoart an und ergänze das Abschlusskonto (8010 SBK oder 8020 GUV)."`;
  }
  return `Arbeitsauftrag: „Ergänze die fehlenden Werte in der Kontenplan-Tabelle zeilenweise."`;
}

let letzteAufgabeKiText = null;

/**
 * Implements setzeAufgabeKiText.
 *
 * @param {any} text
 * @returns {unknown}
 */
function setzeAufgabeKiText(text) {
  letzteAufgabeKiText = text;
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) vorschauEl.textContent = erstelleKiPromptText();
}

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  return KI_ASSISTENT_PROMPT.replace(
    "###AUFGABENART###",
    baueKiAufgabenartText(),
  )
    .replace("###ARBEITSAUFTRAG###", baueKiArbeitsauftragText())
    .replace(
      "###AUFGABEN und LOESUNGEN###",
      letzteAufgabeKiText || "(Noch keine Aufgabe generiert.)",
    );
}

/**
 * Passt die Beschriftung des Moodle-Export-Buttons an den Aufgabentyp an.
 *
 * @returns {void}
 */
function aktualisiereMoodleButton() {
  const btn = document.getElementById("moodleExportBtn");
  if (!btn) return;
  btn.dataset.export =
    letzteAufgabenTyp === "klasse" ? "zuordnung" : "lueckentext";
  if (typeof window.rendereExportKommentare === "function") {
    window.rendereExportKommentare();
  }
  const label =
    letzteAufgabenTyp === "klasse"
      ? "Moodle-Fragetyp (Zuordnung)"
      : "Moodle-Fragetyp (Lückentext)";
  btn.textContent = label;
  btn.title = label;
  btn.setAttribute("aria-label", label);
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
      if (!btn) return;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch((err) => {
      console.error("Fehler beim Kopieren:", err);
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
  if (!vorschau) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    if (btn) btn.textContent = "Prompt ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    if (btn) btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// INIT
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  const sel = document.getElementById("aufgabenTyp");
  if (sel) sel.addEventListener("change", () => generiereAufgabe());
  const zsel = document.getElementById("zeilenAnzahl");
  if (zsel) zsel.addEventListener("change", () => generiereAufgabe());
  generiereAufgabe();
});

window.exportiereMoodle = exportiereMoodle;
