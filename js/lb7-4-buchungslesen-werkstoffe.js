/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements fillUnternehmenSelect.
 *
 * @returns {unknown}
 */
function fillUnternehmenSelect() {
  const select = document.getElementById("unternehmenSelect");
  if (!select || !yamlData.length) return;

  select.innerHTML = "";

  // Platzhalter (wie auf den anderen Generator-Seiten):
  // Source-derived values; review when the underlying legal basis changes.
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
  opt.disabled = true;
  opt.selected = true;
  select.appendChild(opt);

  [...yamlData]
    .sort((a, b) => {
      const ba = a.unternehmen?.branche || "",
        bb = b.unternehmen?.branche || "";
      if (ba !== bb) return ba.localeCompare(bb);
      return (a.unternehmen?.name || "").localeCompare(
        b.unternehmen?.name || "",
      );
    })
    .forEach((c) => {
      const u = c.unternehmen;
      if (!u?.name) return;
      const opt = document.createElement("option");
      opt.value = u.name;
      opt.textContent =
        (u.branche ? `${u.branche} – ` : "") +
        `${u.name} ${u.rechtsform || ""}`.trim();
      select.appendChild(opt);
    });

  // Source-derived values; review when the underlying legal basis changes.
  const mein = localStorage.getItem("myCompany");
  if (mein && [...select.options].some((o) => o.value === mein))
    select.value = mein;
}

// Liefert die Werkstoffnamen eines Kontos als Strings
// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getWerkstoffNamenListe.
 *
 * @param {any} eintrag
 * @param {any} key
 * @returns {unknown}
 */
function getWerkstoffNamenListe(eintrag, key) {
  const liste = eintrag?.unternehmen?.werkstoffe?.[key];
  if (!Array.isArray(liste)) return [];
  return liste
    .map((v) => (v && typeof v === "object" ? v.name : v))
    .map((v) => String(v ?? "").trim())
    .filter((v) => v.length > 0);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getWerkstoffName.
 *
 * @param {any} key
 * @returns {unknown}
 */
function getWerkstoffName(key) {
  const name = document.getElementById("unternehmenSelect")?.value;
  const eintrag = name
    ? yamlData.find((e) => e.unternehmen?.name === name)
    : null;
  const kandidaten = getWerkstoffNamenListe(eintrag, key);
  if (kandidaten.length > 0)
    return kandidaten[Math.floor(Math.random() * kandidaten.length)];
  return KONTEN_CONFIG[key].label;
}

/**
 * Implements rnd.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} step
 * @returns {unknown}
 */
function rnd(min, max, step) {
  return Math.round((Math.random() * (max - min) + min) / step) * step;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements kontoCfg.
 *
 * @param {any} nr
 * @param {any} label
 * @param {any} rahmen
 * @returns {unknown}
 */
function kontoCfg(nr, label, rahmen) {
  const k = getKonto(nr);
  return { nr, name: k ? k.abk : nr, label, rahmen };
}

const KONTEN_CONFIG = {
  AWR: kontoCfg("6000", "Rohstoffe", {
    VE: [5000, 20000],
    BK: [1000, 10000],
    KA: [500, 3000],
  }),
  AWF: kontoCfg("6010", "Fremdbauteile", {
    VE: [1000, 5000],
    BK: [500, 3000],
    KA: [100, 800],
  }),
  AWH: kontoCfg("6020", "Hilfsstoffe", {
    VE: [500, 3000],
    BK: [200, 1500],
    KA: [50, 500],
  }),
  AWB: kontoCfg("6030", "Betriebsstoffe", {
    VE: [500, 3000],
    BK: [200, 1500],
    KA: [50, 500],
  }),
};

const POOL = ["VE", "VE", "VE", "BK", "BK", "KA"];

/**
 * Implements geschaeftsfall.
 *
 * @param {any} key
 * @param {any} b
 * @returns {unknown}
 */
function geschaeftsfall(key, b) {
  const cfg = KONTEN_CONFIG[key];
  const wst = b.werkstoff || cfg.label;
  const unternehmenName =
    document.getElementById("unternehmenSelect")?.value || "";
  const kunde = unternehmenName
    ? ` ${unternehmenName}`
    : " [Modellunternehmen]";
  const texte = {
    VE: `${kunde} beschafft ${wst} im Wert von ${formatBetrag(b.betrag)}\u00a0€ netto auf Ziel.`,
    BK: `${kunde} kauft ${wst} im Wert von ${formatBetrag(b.betrag)}\u00a0€ netto per Banküberweisung.`,
    KA: `${kunde} beschafft ${wst} in Höhe von ${formatBetrag(b.betrag)}\u00a0€ netto in bar.`,
  };
  return texte[b.typ];
}

/**
 * Implements renderTKontoAufgabe.
 *
 * @param {any} titel
 * @param {any} buchungen
 * @returns {unknown}
 */
function renderTKontoAufgabe(titel, buchungen) {
  // Zeilenanzahl entspricht genau der Anzahl der Buchungen
  let rows = "";
  for (let i = 0; i < buchungen.length; i++) {
    const b = buchungen[i];
    rows += `<tr style="border-top:2px solid #ccc;">
          <td style="padding:3px 2px;white-space:nowrap;">${b ? `${b.nr}.) ${b.typ}` : "&nbsp;"}</td>
          <td style="text-align:right;padding:3px 4px 3px 2px;border-right:2px solid #999;min-width:100px;height:1.8em;">${b ? formatBetrag(b.betrag) + "\u00a0€" : "&nbsp;"}</td>
          <td style="padding:3px 2px 3px 6px;min-width:100px;width:25%;">&nbsp;</td>
          <td style="text-align:right;padding:3px 2px;min-width:100px;width:25%;">&nbsp;</td>
        </tr>`;
  }
  return `<table style="border-collapse:collapse;width:580px;background:#fff;font-size:1.0em;table-layout:fixed;">
        <thead><tr>
          <th style="width:25%;text-align:left;font-weight:600;padding:4px 0;">Soll</th>
          <th style="text-align:center;font-size:1.0em;padding:4px 0;" colspan="2"><span style="font-weight:700;">${titel}</span></th>
          <th style="width:25%;text-align:right;font-weight:600;padding:4px 0;">Haben</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
}

// Source-derived values; review when the underlying legal basis changes.
let letzteAufgabe = [];
let letzteBuchungslesenHtml = "";

/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function punkteTagWst(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

/**
 * Implements shuffleArray.
 *
 * @param {any} arr
 * @returns {unknown}
 */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements clozeEsc.
 *
 * @param {any} s
 * @returns {unknown}
 */
function clozeEsc(s) {
  return String(s).replace(/([\\}#~\/])/g, "\\$1");
}

/**
 * Implements clozeSelect.
 *
 * @param {any} optionen
 * @returns {unknown}
 */
function clozeSelect(optionen) {
  return (
    "{" +
    MOODLE_PREIS_PUNKTE_PRO_AUFGABE +
    ":MULTICHOICE:" +
    optionen.map((o) => (o.richtig ? "=" : "") + clozeEsc(o.text)).join("~") +
    "}"
  );
}

// Falsche Werkstoffe: Bezeichnungen der ANDEREN Konten (YAML, sonst allgemeine Form)
/**
 * Implements getFalscheWerkstoffe.
 *
 * @param {any} key
 * @param {any} richtig
 * @param {any} n
 * @returns {unknown}
 */
function getFalscheWerkstoffe(key, richtig, n = 3) {
  const name = document.getElementById("unternehmenSelect")?.value;
  const eintrag = name
    ? yamlData.find((e) => e.unternehmen?.name === name)
    : null;
  let pool = [];
  Object.keys(KONTEN_CONFIG)
    .filter((k) => k !== key)
    .forEach((k) => {
      const eigene = getWerkstoffNamenListe(eintrag, k);
      if (eigene.length) pool.push(...eigene);
      else pool.push(KONTEN_CONFIG[k].label);
    });
  pool = [...new Set(pool)].filter((v) => v !== richtig);
  return shuffleArray(pool).slice(0, n);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const MOODLE_PREIS_PRAEFIX = "8.3-01#B";
const MOODLE_PREIS_TITELENDE = "meinBwR-Buchungslesen";
const MOODLE_PREIS_PUNKTE_PRO_AUFGABE = 1; // Gewicht pro Dropdown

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
    .replace(/>/g, "&gt;");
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

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mxIdBasis.
 *
 * @returns {unknown}
 */
function mxIdBasis() {
  const SCHLUESSEL = "moodlePreisLetzteIdSekunde";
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
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  const snapshot = letzteBuchungslesenHtml;
  if (!snapshot) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const container = document.createElement("div");
  container.innerHTML = snapshot;

  // Source-derived values; review when the underlying legal basis changes.
  let beschreibung = "";
  for (const el of container.children) {
    if (el.classList.contains("loesung")) break;
    if (el.tagName === "H2") continue;
    beschreibung += el.outerHTML;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const absaetze = [...container.querySelectorAll("p")]
    .map((p) =>
      p.textContent
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\s*\d+\s*Punkte?$/, "")
        .trim(),
    )
    .filter((t) => /^\d+\.\s/.test(t));

  if (!absaetze.length) {
    zeigeModal("Keine Geschäftsfälle im Container gefunden.");
    return;
  }

  const re =
    /^(\d+)\.\s*(?:(.+?)\s+)?(beschafft|kauft)\s+(.+?)\s+(im Wert von|in Höhe von)\s+([\d.,]+)\s*€\s+(netto|brutto)\s+(auf Ziel|per Banküberweisung|in bar)\.?$/;
  const zahlungen = ["auf Ziel", "per Banküberweisung", "in bar"];

  let zeilen = "";
  const uebersprungen = [];

  absaetze.forEach((text) => {
    const m = text.match(re);
    if (!m) {
      uebersprungen.push(text.slice(0, 40) + "…");
      return;
    }
    const [
      ,
      nr,
      subjekt,
      verb,
      werkstoff,
      wertPhrase,
      betrag,
      nettoBrutto,
      zahlung,
    ] = m;

    // Source-derived values; review when the underlying legal basis changes.
    let key = null;
    letzteAufgabe.forEach((k) =>
      k.buchungen.forEach((b) => {
        if (String(b.nr) === nr) key = k.key;
      }),
    );

    const verbDD = clozeSelect(
      shuffleArray([
        { text: verb, richtig: true },
        { text: "verkauft", richtig: false },
      ]),
    );
    const werkstoffDD = clozeSelect(
      shuffleArray([
        { text: werkstoff, richtig: true },
        ...getFalscheWerkstoffe(key, werkstoff).map((t) => ({
          text: t,
          richtig: false,
        })),
      ]),
    );

    const zahlungDD = clozeSelect(
      shuffleArray(zahlungen.map((t) => ({ text: t, richtig: t === zahlung }))),
    );

    zeilen += `<p><strong>${nr}.</strong> ${subjekt ? mxEsc(subjekt) + " " : ""}${verbDD} ${werkstoffDD} ${wertPhrase} ${betrag}\u00a0€ ${nettoBrutto} ${zahlungDD}.</p>`;
  });

  if (!zeilen) {
    zeigeModal("Kein Geschäftsfall hatte das erwartete Format.");
    return;
  }
  if (uebersprungen.length) {
    zeigeModal("Nicht erkannt (übersprungen):\n" + uebersprungen.join("\n"));
  }

  const titel = `${MOODLE_PREIS_PRAEFIX}${mxIdBasis()}${MOODLE_PREIS_TITELENDE}`;
  const fragetext = beschreibung + zeilen;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<quiz>
  <question type="cloze">
    <name><text>${mxEsc(titel)}</text></name>
    <questiontext format="html"><text>${mxCdata(fragetext)}</text></questiontext>
    <generalfeedback format="html"><text></text></generalfeedback>
    <penalty>0</penalty>
    <hidden>0</hidden>
  </question>
</quiz>`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "buchungslesen_werkstoffe_cloze.xml";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

// ============================================================================
// MOODLE-EXPORT (Fragetyp KI-Freitext / aitext): Geschäftsfälle formulieren
// ============================================================================

/**
 * Gegenkonto je Zahlungsart (Haben-Seite des Buchungssatzes).
 */
const GEGEN_KONTO = {
  VE: "4400 VE (Verbindlichkeiten aus LL)",
  BK: "2800 BK (Bank)",
  KA: "2880 KA (Kasse)",
};

/**
 * Alle Buchungen der letzten Aufgabe als flache Liste.
 *
 * @returns {Array<{konto: string, kontoName: string, b: Object}>} Buchungen.
 */
function alleBuchungen() {
  const liste = [];
  (letzteAufgabe || []).forEach(({ key, buchungen }) => {
    const cfg = KONTEN_CONFIG[key];
    buchungen.forEach((b) => {
      liste.push({ konto: cfg.nr, kontoName: cfg.name, b: b });
    });
  });
  return liste;
}

/**
 * Baut den Namen der Moodle-Frage: `7.4-01#B<id>meinBwR.de-Geschaeftsfaelle`.
 *
 * @returns {string} Fragename.
 */
function moodleGeschaeftsfallName() {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  return `7.4-01#B${basis}meinBwR.de-Geschaeftsfaelle`;
}

/**
 * Baut das Klartext-Bepunktungsschema: je Geschäftsfall 2 Punkte
 * (inhaltlich richtig formuliert und daraus der Buchungssatz ableitbar).
 *
 * @returns {string} Bepunktungsschema.
 */
function erstelleMarkschemeGeschaeftsfaelle(inhalt) {
  const liste = alleBuchungen();
  if (liste.length === 0) return "";

  let ms = "GESCHÄFTSFÄLLE FORMULIEREN\n";
  ms +=
    "Die Schülerin / der Schüler formuliert zu jedem T-Konto-Eintrag einen Geschäftsfall.\n";
  ms +=
    "Wichtigstes Kriterium: Aus dem formulierten Geschäftsfall muss sich der\n";
  ms += "vorgegebene Buchungssatz eindeutig wieder bilden lassen.\n\n";

  if (inhalt) {
    const anzahl = Math.max(liste.length, 1);
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml || "")}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml || "")}\n\n`;
    ms += `GESAMT: ${MoodleAiText.punkteText(anzahl * 3)} (${anzahl})\n\n`;
    ms += "ALLGEMEINE REGELN\n";
    ms +=
      "- Höchstpunktzahl je Geschäftsfall und Gesamtpunktzahl werden nie überschritten.\n";
    ms +=
      "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
    ms +=
      "- Andere Formulierungen sind zulässig, solange sie denselben Buchungssatz ergeben.\n";
    return ms;
  }

  liste.forEach((eintrag, i) => {
    const b = eintrag.b;
    ms += `TEILAUFGABE ${i + 1} (3 Punkte)\n`;
    ms +=
      `Aufgabenstellung: Formuliere zum Eintrag ${b.nr}.) „${b.typ} ${formatBetrag(b.betrag)} €" ` +
      `im Konto ${eintrag.konto} ${eintrag.kontoName} einen Geschäftsfall.\n`;
    ms += `Musterlösung (Geschäftsfall): ${geschaeftsfallTextFuer(eintrag)}\n`;
    ms +=
      `Buchungssatz: ${eintrag.konto} ${eintrag.kontoName} ${formatBetrag(b.betrag)} ` +
      `an ${GEGEN_KONTO[b.typ]} ${formatBetrag(b.betrag)}\n`;
    ms += "Bewertung:\n";
    ms += "  1 P – Werkstoff bzw. Ware ist genannt\n";
    ms +=
      "  1 P – Zahlungsart ist genannt (auf Ziel / per Banküberweisung / in bar)\n";
    ms +=
      "  1 P – Betrag ist genannt und als netto oder brutto gekennzeichnet;\n";
    ms += "        die Nennung des Bruttobetrags ist ebenfalls richtig\n\n";
  });

  ms += `GESAMT: ${MoodleAiText.punkteText(liste.length * 3)} (${liste.length * 3})\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Geschäftsfall und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Die drei Punkte werden unabhängig voneinander vergeben: fehlt der Werkstoff,\n";
  ms +=
    "  können Zahlungsart und Betragsangabe trotzdem bepunktet werden.\n";
  ms +=
    "- Andere Formulierungen sind zulässig, solange sie denselben Buchungssatz ergeben.\n";
  ms +=
    "- Wird ein Geschäftsfall beschrieben, der nicht zum vorgegebenen Konto und Betrag\n";
  ms += "  führt, entfällt der Punkt für den Betrag.\n";
  return ms;
}

/**
 * Liefert den Mustertext des Geschäftsfalls für einen Buchungseintrag.
 *
 * @param {{konto: string, kontoName: string, b: Object}} eintrag Eintrag.
 * @returns {string} Geschäftsfall-Text.
 */
function geschaeftsfallTextFuer(eintrag) {
  const key = Object.keys(KONTEN_CONFIG).find(
    (k) => KONTEN_CONFIG[k].nr === eintrag.konto,
  );
  return geschaeftsfall(key || "AWR", eintrag.b);
}

/**
 * Exportiert die aktuelle Aufgabe als Moodle-Fragetyp `aitext`.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const liste = alleBuchungen();
  if (liste.length === 0) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  if (!inhalt || !inhalt.loesungGefunden || !inhalt.loesungHtml.trim()) {
    zeigeModal(
      (inhalt && inhalt.hinweis) ||
        "Lösung noch nicht bereit – bitte die Aufgabe neu erzeugen.",
    );
    return;
  }

  const xml = MoodleAiText.erstelleXml({
    titel: moodleGeschaeftsfallName(),
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: MoodleAiText.basisPrompt(liste.length),
    markscheme: erstelleMarkschemeGeschaeftsfaelle(),
    punkte: liste.length * 3,
    dateiPraefix: "geschaeftsfaelle",
  });
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("geschaeftsfaelle"));
}
window.exportiereMoodleKi = exportiereMoodleKi;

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
  const anzahl = Math.max((alleBuchungen() || []).length, 1);
  const text = MoodleAiText.promptText(
    MoodleAiText.basisPrompt(anzahl),
    erstelleMarkschemeGeschaeftsfaelle(inhalt),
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
 * Implements generiereAufgabe.
 *
 * @returns {unknown}
 */
function generiereAufgabe() {
  const container = document.getElementById("Container");
  if (!container) return;
  container.innerHTML = "";

  const ausgewaehlt = ["AWR", "AWF", "AWH", "AWB"].filter(
    (k) => document.getElementById("cb_" + k).checked,
  );

  if (ausgewaehlt.length === 0) {
    container.innerHTML = "<p>Bitte mindestens ein Konto auswählen.</p>";
    return;
  }

  const anzahl = parseInt(document.getElementById("anzahlSelect").value, 10);
  const showNr = document.getElementById("showKontoNr").checked;

  let globalNr = 1;
  const alleKonten = ausgewaehlt.map((key) => {
    const cfg = KONTEN_CONFIG[key];
    const buchungen = [];
    for (let i = 0; i < anzahl; i++) {
      const typ = POOL[Math.floor(Math.random() * POOL.length)];
      const [mn, mx] = cfg.rahmen[typ];
      const step = typ === "KA" ? 10 : 100;
      buchungen.push({
        nr: globalNr++,
        typ,
        betrag: rnd(mn, mx, step),
        werkstoff: getWerkstoffName(key),
      });
    }
    return { key, buchungen };
  });
  letzteAufgabe = alleKonten;
  // Source-derived values; review when the underlying legal basis changes.
  let html = "<h2>Aufgabe zum Buchungslesen</h2>";
  html += `<h3>Formuliere für die Eintragungen in den T-Konten jeweils einen Geschäftsfall.</h3>`;

  html += `<div style="display:flex;flex-wrap:wrap;gap:18px;margin:1.5em 0 2em;">`;
  alleKonten.forEach(({ key, buchungen }) => {
    const cfg = KONTEN_CONFIG[key];
    const titel = showNr ? `${cfg.nr} ${cfg.name}` : cfg.name;
    html += `<div>${renderTKontoAufgabe(titel, buchungen)}</div>`;
  });
  html += `</div>`;

  // Source-derived values; review when the underlying legal basis changes.
  const anzahlBuchungen = alleKonten.reduce(
    (summe, k) => summe + k.buchungen.length,
    0,
  );
  html += `<h2 style="margin-top:2.5em" class="loesung">Lösung ${punkteTagWst(anzahlBuchungen * 3)}</h2>`;

  // Source-derived values; review when the underlying legal basis changes.
  html += `<strong>Geschäftsfälle:</strong>`;
  let nr = 1;
  alleKonten.forEach(({ key, buchungen }) => {
    buchungen.forEach((b) => {
      html += `<p><strong>${nr}.</strong> ${geschaeftsfall(key, b)} ${punkteTagWst(3)}</p>`;
      nr++;
    });
  });

  container.innerHTML = html;
  letzteBuchungslesenHtml = html;
}

document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("unternehmenSelect")
    ?.addEventListener("change", generiereAufgabe);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // das Event kann VOR DOMContentLoaded feuern).
  if (yamlData && yamlData.length > 0) {
    fillUnternehmenSelect();
    generiereAufgabe();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillUnternehmenSelect();
        generiereAufgabe();
      },
      { once: true },
    );
  }
});
