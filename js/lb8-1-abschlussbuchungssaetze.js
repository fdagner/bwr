/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
//
// Regeln (wie in lb8-1-guv.js / lb8-1-bestandskonten.js / lb8-1-erfolgskonten.js):
// Source-derived values; review when the underlying legal basis changes.
//
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const SBK_KONTO = kontoLabel("8010"); // Schlussbilanzkonto
const GUV_KONTO = kontoLabel("8020"); // Gewinn- und Verlustkonto
const UEFE_KONTO = kontoLabel("5000"); // Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements zufallsSaldo.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function zufallsSaldo(min, max) {
  return Math.round((Math.random() * (max - min) + min) / 100) * 100;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const ABSCHLUSS_GRUPPEN = [
  {
    id: "aufwand",
    titel: "Erfolgskonten – Aufwand",
    hinweis: "Saldo im Soll → abgeschlossen über 8020 GUV (im Soll)",
    konten: [
      { nr: "6000", typ: "aufwand", range: [80000, 250000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6010", typ: "aufwand", range: [30000, 150000] }, // Fremdbauteile
      { nr: "6020", typ: "aufwand", range: [5000, 30000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6030", typ: "aufwand", range: [3000, 15000] }, // Source-derived values; review when the underlying legal basis changes.
    ],
  },
  {
    id: "erloes",
    titel: "Erfolgskonten – Ertrag",
    hinweis: "Saldo im Haben → abgeschlossen über 8020 GUV (im Haben)",
    konten: [
      { nr: "5000", typ: "erloes", range: [150000, 600000] }, // Source-derived values; review when the underlying legal basis changes.
    ],
  },
  {
    id: "berichtigung",
    titel: "Erlösberichtigungen",
    hinweis:
      "Saldo im Soll → abgeschlossen über das Ertragskonto (5000 UEFE im Soll)",
    konten: [
      { nr: "5001", typ: "berichtigung", range: [2000, 30000] }, // kleine Korrekturposten
    ],
  },
  {
    id: "unekonten",
    titel: "Unterkonten (Bezugskosten / Nachlässe)",
    hinweis:
      "Bezugskosten → Hauptkonto im Soll · Nachlässe → Hauptkonto im Haben",
    konten: [
      { nr: "6001", typ: "bzk", haupt: "6000", range: [3000, 25000] }, // BZK Rohstoffe
      { nr: "6011", typ: "bzk", haupt: "6010", range: [1500, 15000] }, // BZK Fremdbauteile
      { nr: "6021", typ: "bzk", haupt: "6020", range: [500, 5000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6031", typ: "bzk", haupt: "6030", range: [500, 4000] }, // BZK Betriebsstoffe
      { nr: "6002", typ: "nachlass", haupt: "6000", range: [1000, 12000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6012", typ: "nachlass", haupt: "6010", range: [500, 6000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6022", typ: "nachlass", haupt: "6020", range: [300, 3000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "6032", typ: "nachlass", haupt: "6030", range: [300, 2500] }, // Source-derived values; review when the underlying legal basis changes.
    ],
  },
  {
    id: "bestand",
    titel: "Bestandskonten",
    hinweis:
      "Aktiv (Soll) → 8010 SBK an Konto · Passiv (Haben) → Konto an 8010 SBK",
    konten: [
      { nr: "0500", typ: "bestandAktiv", range: [300000, 800000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "0530", typ: "bestandAktiv", range: [250000, 600000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "0700", typ: "bestandAktiv", range: [150000, 500000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "0840", typ: "bestandAktiv", range: [40000, 120000] }, // Fuhrpark
      { nr: "0860", typ: "bestandAktiv", range: [8000, 30000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "0870", typ: "bestandAktiv", range: [10000, 40000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "2800", typ: "bestandAktiv", range: [80000, 400000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "2880", typ: "bestandAktiv", range: [500, 5000] }, // Source-derived values; review when the underlying legal basis changes.
      { nr: "2400", typ: "bestandAktiv", range: [20000, 150000] }, // Forderungen
      { nr: "4200", typ: "bestandPassiv", range: [50000, 300000] }, // kurzfr. Bankverbindlichkeiten
      { nr: "4250", typ: "bestandPassiv", range: [150000, 500000] }, // langfr. Bankverbindlichkeiten
      { nr: "4400", typ: "bestandPassiv", range: [20000, 150000] }, // Verbindlichkeiten aus LL
    ],
  },
];

// Source-derived values; review when the underlying legal basis changes.
const SALDO_UMFANG = {
  aufwand: [10000, 300000],
  erloes: [10000, 300000],
  berichtigung: [2000, 60000],
  bzk: [2000, 60000],
  nachlass: [2000, 60000],
  bestandAktiv: [5000, 250000],
  bestandPassiv: [5000, 250000],
};

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements saldoTitel.
 *
 * @param {any} typ
 * @returns {unknown}
 */
function saldoTitel(typ) {
  switch (typ) {
    case "aufwand":
      return "Soll"; // Aufwandskonto
    case "berichtigung":
      return "Soll"; // Source-derived values; review when the underlying legal basis changes.
    case "erloes":
      return "Haben"; // Ertragskonto
    case "bzk":
      return "Soll"; // Bezugskosten-Unterkonto
    case "nachlass":
      return "Haben"; // Nachlass-Unterkonto
    case "bestandAktiv":
      return "Soll";
    case "bestandPassiv":
      return "Haben";
  }
  return "Soll";
}

// Er macht aus einem Auswahl-Eintrag {nr, typ, haupt?} den Abschlussbuchungssatz
/**
 * Implements abschlussSatz.
 *
 * @param {any} k
 * @returns {unknown}
 */
function abschlussSatz(k) {
  const eigen = kontoLabel(k.nr);
  const haupt = k.haupt ? kontoLabel(k.haupt) : null;
  switch (k.typ) {
    case "aufwand":
      return {
        soll: GUV_KONTO,
        haben: eigen,
        merk: "Saldo im Soll → Aufwand ins Soll der GuV",
      };
    case "berichtigung":
      return {
        soll: UEFE_KONTO,
        haben: eigen,
        merk: "Erlösberichtigung → Übertrag ins Soll des Ertragskontos (5000 UEFE)",
      };
    case "erloes":
      return {
        soll: eigen,
        haben: GUV_KONTO,
        merk: "Saldo im Haben → Ertrag ins Haben der GuV",
      };
    case "bzk":
      return {
        soll: haupt,
        haben: eigen,
        merk: "Bezugskosten → Übertrag ins Soll des Hauptkontos",
      };
    case "nachlass":
      return {
        soll: eigen,
        haben: haupt,
        merk: "Nachlässe → Übertrag ins Haben des Hauptkontos",
      };
    case "bestandAktiv":
      return {
        soll: SBK_KONTO,
        haben: eigen,
        merk: "Bestandskonto aktiv (Sollsaldo) → ins Soll des SBK",
      };
    case "bestandPassiv":
      return {
        soll: eigen,
        haben: SBK_KONTO,
        merk: "Bestandskonto passiv (Habensaldo) → ins Haben des SBK",
      };
  }
  return null;
}

// ============================================================================
// KONTEN-CHECKBOXEN (Formular) mit Speicherung der Auswahl
// ============================================================================

/**
 * Implements erstelleKontoCheckboxes.
 *
 * @returns {unknown}
 */
function erstelleKontoCheckboxes() {
  const box = document.getElementById("kontoCheckboxes");
  if (!box) return;

  const gespeichert = (function () {
    try {
      return JSON.parse(localStorage.getItem("abKontenAuswahl") || "null");
    } catch (e) {
      return null;
    }
  })();
  const vorher = Array.isArray(gespeichert) ? gespeichert : null;

  const typen = [
    { art: "aktiv", label: "Aktivkonten" },
    { art: "passiv", label: "Passivkonten" },
    { art: "ertrag", label: "Ertragskonten" },
    { art: "aufwand", label: "Aufwandskonten" },
    { art: "abschluss", label: "Abschlusskonten" },
  ];

  const nachArt = new Map();
  ABSCHLUSS_GRUPPEN.forEach((gruppe) => {
    gruppe.konten.forEach((k) => {
      const konto = getKonto(k.nr);
      let art = konto?.art;
      if (!art) {
        if (k.typ === "bestandAktiv") art = "aktiv";
        else if (k.typ === "bestandPassiv") art = "passiv";
        else if (k.typ === "erloes" || k.typ === "berichtigung") art = "ertrag";
        else art = "aufwand";
      }
      if (!nachArt.has(art)) nachArt.set(art, []);
      nachArt.get(art).push({ ...k, gruppe });
    });
  });

  let html = "";
  typen.forEach(({ art, label }) => {
    const eintraege = nachArt.get(art);
    if (!eintraege || !eintraege.length) return;
    html += `<fieldset class="field-card"><legend>${label}</legend>`;
    html += `<div class="checkbox-list">`;
    eintraege.forEach((k) => {
      const text = kontoLabel(k.nr);
      const checked = !vorher
        ? "checked"
        : vorher.includes(k.nr)
          ? "checked"
          : "";
      html += `<label><input type="checkbox" class="ab-konto-check" value="${k.nr}" ${checked}><span>${text}</span></label>`;
    });
    html += `</div></fieldset>`;
  });
  box.innerHTML = html;

  // Auswahl merken
  box.querySelectorAll(".ab-konto-check").forEach((cb) => {
    cb.addEventListener("change", () => {
      const aktiv = [...box.querySelectorAll(".ab-konto-check:checked")].map(
        (x) => x.value,
      );
      try {
        localStorage.setItem("abKontenAuswahl", JSON.stringify(aktiv));
      } catch (e) {
        /* egal */
      }
    });
  });
}

/**
 * Implements auswahlKonten.
 *
 * @returns {unknown}
 */
function auswahlKonten() {
  const box = document.getElementById("kontoCheckboxes");
  if (!box) return ABSCHLUSS_GRUPPEN.flatMap((g) => g.konten);
  const nrListe = [...box.querySelectorAll(".ab-konto-check:checked")].map(
    (x) => x.value,
  );
  const pool = ABSCHLUSS_GRUPPEN.flatMap((g) => g.konten);
  const ausgewaehlt = pool.filter((k) => nrListe.includes(k.nr));
  return ausgewaehlt.length ? ausgewaehlt : pool; // Fallback: alle
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

let letzteGefaehlle = []; // Source-derived values; review when the underlying legal basis changes.

/**
 * Implements generiereAufgabe.
 *
 * @returns {unknown}
 */
function generiereAufgabe() {
  const anzahlSel = document.getElementById("anzGefaehlle");
  const n = anzahlSel ? Math.max(1, parseInt(anzahlSel.value, 10) || 4) : 4;

  // Auswahl mischen; jedes Konto nur einmal (keine doppelten Zeilen in der Aufgabe).
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const pool = auswahlKonten()
    .slice()
    .sort(() => Math.random() - 0.5);
  const ausgewaehlt = pool.slice(0, Math.min(n, pool.length));
  if (ausgewaehlt.length === 0) return;
  if (ausgewaehlt.length < n) {
    zeigeModal(
      "Es sind nur " +
        ausgewaehlt.length +
        " Konten ausgewählt – es werden " +
        ausgewaehlt.length +
        " Aufgaben generiert (kein Konto doppelt).",
      "Hinweis",
    );
  }

  const gefaehlle = ausgewaehlt.map((k) => {
    const [min, max] = k.range || SALDO_UMFANG[k.typ]; // Source-derived values; review when the underlying legal basis changes.
    const saldo = zufallsSaldo(min, max);
    const satz = abschlussSatz(k);
    return {
      nr: k.nr,
      label: kontoLabel(k.nr),
      name: kontoName(k.nr),
      saldo,
      saldoSeite: saldoTitel(k.typ),
      satz,
    };
  });
  letzteGefaehlle = gefaehlle;
  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(erstelleScormFaelleAbschluss());
  }

  const container = document.getElementById("Container");
  if (container) container.innerHTML = renderAufgabeHtml(gefaehlle);

  setzeAufgabeKiText(erstelleAufgabenText());
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl && getComputedStyle(vorschauEl).display !== "none") {
    vorschauEl.textContent = erstelleKiPromptText();
  }
}

/**
 * Implements renderAufgabeHtml.
 *
 * @param {any} gefaehlle
 * @returns {unknown}
 */
/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function punkteTagAbschluss(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

function renderAufgabeHtml(gefaehlle) {  // Source-derived values; review when the underlying legal basis changes.
  let html = "<h2>Aufgabe: Abschlussbuchungssätze</h2>";
  html += `<div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
              padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
    Am Bilanzstichtag liegen folgende Salden im Hauptbuch vor.<br>
    Bilde zu jedem Konto den Buchungssatz zur Vorabschluss- bzw. Abschlussbuchung.
  </div>`;

  html += `<table style="border:1px solid #999; font-size:16px; width:640px; max-width:100%;
        background-color:#fff;
        border-collapse:collapse; margin-bottom:14px;">
    <tr style="background-color:#ccc; font-weight:bold;">
      <th style="padding:6px 10px; text-align:left; width:22%;">Konto</th>
      <th style="padding:6px 10px; text-align:left;">Kontobezeichnung</th>
      <th style="padding:6px 10px; text-align:right; width:22%;">Saldo</th>
    </tr>`;
  gefaehlle.forEach((g) => {
    html += `<tr style="border:1px solid #999;">
      <td style="padding:4px 10px; white-space:nowrap;">${g.label}</td>
      <td style="padding:4px 10px;">${g.name}</td>
      <td style="padding:4px 10px; text-align:right; white-space:nowrap;">${formatBetrag(g.saldo)}&nbsp;€</td>
    </tr>`;
  });
  html += `</table>`;

  // Source-derived values; review when the underlying legal basis changes.
  const anzahlSaetze = gefaehlle.filter((g) => !!g.satz).length;
  html += `<h2 class="loesung">Lösung ${punkteTagAbschluss(anzahlSaetze * 2)}</h2>`;

  html += `
  <table style="white-space:nowrap; background-color:#fff; font-family:courier; min-width:700px;
        border-collapse:collapse; margin:0.6em 0 1.4em 0; max-width:100%;">
    <tbody>`;
  gefaehlle.forEach((g) => {
    if (!g.satz) return;
    const bold = "font-weight:normal;";
    html += `
    <tr>
      <td style="border:0;white-space:nowrap;width:190px;max-width:190px;${bold}" tabindex="1">${g.satz.soll}</td>
      <td style="border:0;text-align:right;white-space:nowrap;width:150px;max-width:150px;${bold}" tabindex="1">${formatBetrag(g.saldo)}</td>
      <td style="border:0;text-align:center;white-space:nowrap;width:60px;${bold}" tabindex="1">an</td>
      <td style="border:0;white-space:nowrap;width:190px;max-width:190px;${bold}" tabindex="1">${g.satz.haben}</td>
      <td style="border:0;text-align:right;white-space:nowrap;width:150px;max-width:150px;${bold}" tabindex="1">${formatBetrag(g.saldo)}</td>
      <td style="border:0;white-space:nowrap;padding-left:14px;font-family:sans-serif;" tabindex="1">${punkteTagAbschluss(2)}</td>
    </tr>`;
  });
  html += `
    </tbody>
  </table>`;

  return html;
}

// ============================================================================
// KI-ASSISTENT (Prompt mit dynamischem Aufgabenteil)
// ============================================================================

const KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis des Jahresabschlusses – speziell beim Bilden von Abschlussbuchungssätzen (ohne T-Konten).

Aufgabe:
- Gib die erstellte Aufgabe an den Schüler weiter: Wähle eine Zeile mit Konto und Saldo aus, der Schüler muss dann den Buchungssatz bilden.
- Gib KEINE fertigen Buchungssätze vor, solange der Schüler nicht selbst abgeschlossen hat.
- Führe den Schüler durch gezielte Fragen zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn der Schüler die Rechnung selbst erarbeitet hat, vergleichst du schrittweise mit der unten stehenden Musterlösung.

Arbeitsauftrag: „Bilde zu jedem Konto den passenden Abschlussbuchungssatz bzw. Vorabschlussbuchungssatz. Lösungshinweis: Unterkonten werden zuerst über das zugehörige Hauptkonto, Erfolgskonten über das GuV-Konto und Bestandskonten über das Schlussbilanzkonto abgeschlossen."

Regeln (Merkhilfe für dich – erst andeuten, dann erklären):
- Aufwandskonto (Saldo im Soll) → 8020 GUV an <Konto> (GuV im Soll)
- Erlösberichtigungen (Saldo im Soll) → 5000 UEFE an <Konto> (Übertrag ins Soll des Ertragskontos)
- Ertragskonto (Saldo im Haben) → <Konto> an 8020 GUV (GuV im Haben)
- Unterkonto Bezugskosten (Saldo im Soll) → <Hauptkonto> an <Unterkonto>
- Unterkonto Nachlässe (Saldo im Haben) → <Unterkonto> an <Hauptkonto>
- Bestandskonto aktiv (Saldo im Soll) → 8010 SBK an <Konto>
- Bestandskonto passiv (Saldo im Haben) → <Konto> an 8010 SBK

Typische Fehler der Schüler:
- Bestandskonten über 8020 GUV statt über 8010 SBK abgeschlossen
- Erfolgskonten über 8010 SBK statt über 8020 GUV abgeschlossen
- Unterkonto (Bezugskosten/Nachlässe) direkt über GuV statt über das Hauptkonto abgeschlossen
- Buchungssatz seitenverkehrt (Soll/Haben getauscht)
- Betrag falsch übernommen

Wichtige Konten:
- 8010 SBK – Schlussbilanzkonto (Bestandskonten aktiv im SOLL, Bestandskonten passiv im HABEN)
- 8020 GUV – Gewinn- und Verlustkonto (Aufwand im SOLL, Ertrag im HABEN)

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe – du-Ansprache
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis 📊✅❓💡

Am Ende einer erfolgreich gelösten Übung:
- Frage immer: „Möchtest du noch eine weitere Aufgabe üben?"

Du wartest stets auf die Eingabe des Schülers und gibst nichts vor.

Aufgabe mit Lösung:

###AUFGABEN und LOESUNGEN###`;

// Source-derived values; review when the underlying legal basis changes.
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
  if (vorschauEl && getComputedStyle(vorschauEl).display !== "none") {
    vorschauEl.textContent = erstelleKiPromptText();
  }
}

/**
 * Implements erstelleAufgabenText.
 *
 * @returns {unknown}
 */
function erstelleAufgabenText() {
  let text = "Gegeben sind folgende Konten mit Salden:\n\n";
  letzteGefaehlle.forEach((g, i) => {
    text += `Geschäftsfall ${i + 1}: ${g.label} (${g.name}) – Saldo ${formatBetrag(g.saldo)} €\n`;
  });
  text +=
    "\nGesucht: die Abschlussbuchungssätze zu jedem Konto.\n\nMusterlösung:\n";
  letzteGefaehlle.forEach((g, i) => {
    if (!g.satz) return;
    text += `Geschäftsfall ${i + 1}: ${g.satz.soll} an ${g.satz.haben} | ${formatBetrag(g.saldo)} – ${g.satz.merk}\n`;
  });
  return text;
}

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  return KI_ASSISTENT_PROMPT.replace(
    "###AUFGABEN und LOESUNGEN###",
    letzteAufgabeKiText || "(Noch keine Aufgabe generiert.)",
  );
}

// ============================================================================
// MOODLE-EXPORT (Fragetyp KI-Freitext / aitext)
// ============================================================================

/**
 * Baut den Namen der Moodle-Frage: `8.1-05#B<id>meinBwR.de-Buchungssatz`.
 *
 * @returns {string} Fragename.
 */
function moodleFrageName() {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  return `8.1-05#B${basis}meinBwR.de-Buchungssatz`;
}

/**
 * Baut das Klartext-Bepunktungsschema (ein Punkt je Buchungssatz).
 *
 * @returns {string} Bepunktungsschema.
 */
function erstelleMarkschemeAbschluss(inhalt) {
  if (!letzteGefaehlle || letzteGefaehlle.length === 0) return "";

  let ms = "ABSCHLUSSBUCHUNGSSÄTZE\n";
  ms += "Je Konto ist der Vorabschluss- bzw. Abschlussbuchungssatz zu bilden.\n\n";
  ms +=
    "Die hier genannten Konten und Beträge sind verbindlich. Sie sind mit den\n";
  ms += "Angaben der Schülerantwort zu vergleichen, nicht nachzurechnen.\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    letzteGefaehlle.forEach((g, i) => {
      if (!g.satz) return;
      ms += `TEILAUFGABE ${i + 1} (2 Punkte)\n`;
      ms += `Aufgabenstellung: Bilde den Buchungssatz für ${g.label} (${g.name}) bei einem Saldo von ${formatBetrag(g.saldo)} €.\n`;
      ms += `Musterlösung: ${g.satz.soll} an ${g.satz.haben} ${formatBetrag(g.saldo)}\n`;
      ms += "Bewertung: 1 P – Soll- und Habenkonto richtig;\n";
      ms += "  1 P – Betrag auf beiden Seiten richtig\n\n";
    });
  }

  const anzahl = letzteGefaehlle.filter((g) => !!g.satz).length;
  ms += `GESAMT: ${MoodleAiText.punkteText(anzahl * 2)} (${anzahl * 2})\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Buchungssatz und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Ein Buchungssatz ist richtig, wenn Sollkonto, Habenkonto und Betrag stimmen.\n";
  ms +=
    "- Falsches oder fehlendes Konto bzw. falscher Betrag: Punkt für diesen Teil fehlt.\n";
  ms +=
    "- Drehfehler (Soll und Haben vertauscht): Punkt für die Konten entfällt.\n";
  ms += "- Geringfügige Abweichung (Rundung, Kontoabkürzung): minus 0,5 Punkte.\n";
  return ms;
}

/**
 * Exportiert die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext).
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (!letzteGefaehlle || letzteGefaehlle.length === 0) {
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

  const anzahl = letzteGefaehlle.filter((g) => !!g.satz).length;
  const xml = MoodleAiText.erstelleXml({
    titel: moodleFrageName(),
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: MoodleAiText.basisPrompt(anzahl),
    markscheme: erstelleMarkschemeAbschluss(inhalt),
    punkte: anzahl * 2,
    dateiPraefix: "abschluss",
  });
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("abschlussbuchungen"));
}
window.exportiereMoodle = exportiereMoodle;

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/**
 * Exports the currently generated closing booking cases as SCORM package.
 *
 * @returns {void}
 */
function erstelleScormFaelleAbschluss() {
  return (letzteGefaehlle || [])
    .filter((g) => !!g.satz)
    .map((g) => ({
      text:
        "Am Bilanzstichtag liegen Salden im Hauptbuch vor. Bilde für das Konto " +
        g.label +
        " (" +
        g.name +
        ") den Buchungssatz zur Vorabschluss- bzw. Abschlussbuchung bei einem Saldo von " +
        formatBetrag(g.saldo) +
        " €.",
      soll: [{ konto: g.satz.soll, betrag: g.saldo }],
      haben: [{ konto: g.satz.haben, betrag: g.saldo }],
    }));
}

function exportiereScormAbschluss() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGefaehlle || letzteGefaehlle.length === 0) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }

  const faelle = erstelleScormFaelleAbschluss();

  if (!faelle.length) {
    zeigeModal("Keine exportierbaren Aufgaben vorhanden.");
    return;
  }

  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );

  window.SCORMExport.exportiereScormPaket({
    titel: "Abschlussbuchungssätze – Buchungssätze üben",
    dateiPraefix: "abschlussbuchungssaetze",
    konten: konten,
    maxVersuche: 3,
    faelle: faelle,
  });
}
window.exportiereScormAbschluss = exportiereScormAbschluss;

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (!letzteGefaehlle || letzteGefaehlle.length === 0) {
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
    MoodleAiText.basisPrompt(letzteGefaehlle.length),
    erstelleMarkschemeAbschluss(inhalt),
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
    .catch((err) => {
      console.error("Fehler beim Kopieren:", err);
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
        "Kopieren",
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
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// Source-derived values; review when the underlying legal basis changes.
window.exportDateiname = function (format) {
  return "abschlussbuchungssaetze." + format;
};

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const anzahlSel = document.getElementById("anzGefaehlle");
  if (anzahlSel) {
    anzahlSel.addEventListener("change", () => generiereAufgabe());
  }

  erstelleKontoCheckboxes();
  generiereAufgabe();

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = erstelleKiPromptText();
  }
});
