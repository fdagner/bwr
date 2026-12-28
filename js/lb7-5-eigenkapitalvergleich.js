/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================

let kunde = "<i>[Modellunternehmen]</i>";
let letzteEkAufgaben = [];
let letzteAktiveSpalten = ["aufw", "ertr", "gewinn", "ekAnf", "ekEnd"]; // Source-derived values; review when the underlying legal basis changes.

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) return;

  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });

  const kundeSelect = document.getElementById("ekKunde");
  if (!kundeSelect) return;

  kundeSelect.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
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
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";

    kundeSelect.appendChild(option);
  });
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Zufallszahl von min bis max in festen Schritten
/**
 * Implements rnd.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} step
 * @returns {unknown}
 */
function rnd(min, max, step) {
  const n = Math.floor((max - min) / step);
  return (
    Math.round((min + Math.floor(Math.random() * (n + 1)) * step) * 100) / 100
  );
}

// Zahl mit zwei Dezimalstellen (deutsches Format, Minus als echtes Minuszeichen)
/**
 * Implements fmt.
 *
 * @param {any} n
 * @returns {unknown}
 */
function fmt(n) {
  return n
    .toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .replace("-", "−");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements eur.
 *
 * @param {any} n
 * @returns {unknown}
 */
function eur(n) {
  return fmt(n) + "\u00a0€";
}

const unternehmensVarianten = [
  (name) => name,
  (name) => `Firma ${name}`,
  (name) => `Unternehmen ${name}`,
];

// Source-derived values; review when the underlying legal basis changes.
const einleitungen = [
  (u) =>
    `<p>Im Buchführungsprogramm von ${u} fehlen in der folgenden Übersicht einige Werte. Berechne die fehlenden Werte.</p>`,
  (u) =>
    `<p>Bei der Erstellung der Jahreszahlen von ${u} sind einige Werte verloren gegangen. Berechne die fehlenden Werte.</p>`,
  (u) =>
    `<p>Bei ${u} zeigt das Programm einige Werte nicht an. Berechne die fehlenden Werte.</p>`,
];

// ============================================================================
// DATENMODELL
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const SPALTEN = ["aufw", "ertr", "gewinn", "ekAnf", "ekEnd"];

const FELD_LABEL = {
  aufw: "Summe der Aufwendungen",
  ertr: "Summe der Erträge",
  gewinn: "Gewinn / Verlust",
  ekAnf: "EK zum 01.01.",
  ekEnd: "EK zum 31.12.",
};

/**
 * Ermittelt die Preis-Größenordnung des ausgewählten Unternehmens aus den
 * Preisen für Werkstoffe und Fertigerzeugnisse.
 *
 * @returns {{preisFertig: number, preisWerkstoff: number}} Durchschnittspreise.
 */
function ekPreisGroessenordnung() {
  const name = (document.getElementById("ekKunde")?.value || "").trim();
  const eintrag = (yamlData || []).find(
    (c) => c && c.unternehmen && c.unternehmen.name === name,
  );
  const u = eintrag ? eintrag.unternehmen : null;

  // Durchschnittlicher Stückpreis über alle Artikel einer Gruppe.
  const durchschnittspreis = (gruppen) => {
    const werte = [];
    Object.values(gruppen || {}).forEach((liste) => {
      (Array.isArray(liste) ? liste : []).forEach((w) => {
        const min = Number(w && w.preis_min);
        const max = Number(w && w.preis_max);
        if (min > 0 && max > 0) werte.push((min + max) / 2);
      });
    });
    if (!werte.length) return 0;
    return werte.reduce((summe, wert) => summe + wert, 0) / werte.length;
  };

  const preisWerkstoff = durchschnittspreis(u && u.werkstoffe);
  let preisFertig = durchschnittspreis(u && u.fertigerzeugnisse);
  // Ohne Fertigerzeugnisse (z. B. Dienstleister) aus dem Werkstoffpreis schätzen.
  if (preisFertig <= 0) {
    preisFertig = preisWerkstoff > 0 ? preisWerkstoff * 20 : 1000;
  }

  return {
    preisFertig: Math.round(preisFertig * 100) / 100,
    preisWerkstoff: Math.round(preisWerkstoff * 100) / 100,
  };
}

/**
 * Erzeugt die Jahreswerte einer Aufgabe. Die Beträge richten sich nach der
 * Preis-Größenordnung des Unternehmens (Jahresumsatz aus der Preisklasse der
 * Fertigerzeugnisse, Marge aus dem Materialanteil).
 *
 * @param {number} anzahlJahre Anzahl der Geschäftsjahre.
 * @param {boolean} mitVerlust Auch Verlustjahre erzeugen.
 * @param {boolean} anknuepfen EK 01.01. = EK 31.12. des Vorjahres.
 * @param {Array<string>} aktiveSpalten Sichtbare Spalten.
 * @param {{preisFertig: number, preisWerkstoff: number}} [kennzahlen]
 *   Preise des Unternehmens; ohne Angabe gelten Standardwerte.
 * @returns {Array<Object>} Jahreswerte.
 */
function erzeugeJahre(
  anzahlJahre,
  mitVerlust,
  anknuepfen,
  aktiveSpalten,
  kennzahlen,
) {
  const endJahr = new Date().getFullYear();
  const jahre = [];
  const preisFertig = (kennzahlen && kennzahlen.preisFertig) || 1000;
  const preisWerkstoff = (kennzahlen && kennzahlen.preisWerkstoff) || 50;

  // Jahresumsatz an der Preisklasse der Fertigerzeugnisse ausrichten.
  let umsatzVon;
  let umsatzBis;
  if (preisFertig < 10) {
    umsatzVon = 300000;
    umsatzBis = 1200000;
  } else if (preisFertig < 50) {
    umsatzVon = 250000;
    umsatzBis = 1000000;
  } else if (preisFertig < 200) {
    umsatzVon = 300000;
    umsatzBis = 1200000;
  } else if (preisFertig < 1000) {
    umsatzVon = 400000;
    umsatzBis = 1600000;
  } else if (preisFertig < 5000) {
    umsatzVon = 500000;
    umsatzBis = 2200000;
  } else {
    umsatzVon = 600000;
    umsatzBis = 3000000;
  }

  // Hoher Materialanteil am Stückpreis bedeutet eine kleinere Marge.
  const materialAnteil = Math.min(
    0.6,
    Math.max(0.05, preisWerkstoff / preisFertig),
  );
  const maxGewinnQuote = Math.max(4, Math.round(9 - 6 * materialAnteil));

  let ekAnf = 0;

  for (let i = 0; i < anzahlJahre; i++) {
    // Jahresumsatz = Summe der Erträge in der Größenordnung des Unternehmens.
    const umsatz = Math.round(rnd(umsatzVon, umsatzBis, 10000) / 1000) * 1000;

    const verlust = mitVerlust && Math.random() < 0.3;
    const quote = verlust ? rnd(1, 3, 1) : rnd(2, maxGewinnQuote, 1);
    let betrag = Math.round((umsatz * quote) / 100 / 1000) * 1000;
    if (betrag < 1000) betrag = 1000;
    const gewinn = verlust ? -betrag : betrag;

    const ertr = umsatz;
    const aufw = ertr - gewinn;

    // Eigenkapital in der Größenordnung des Jahresumsatzes.
    if (i === 0 || !anknuepfen) {
      ekAnf = Math.round((umsatz * rnd(20, 40, 5)) / 100 / 1000) * 1000;
    }

    const ekEnd = ekAnf + gewinn;

    jahre.push({
      jahr: endJahr - anzahlJahre + 1 + i,
      aufw,
      ertr,
      ekAnf,
      ekEnd,
      gewinn,
      fehlt: pick(aktiveSpalten), // Source-derived values; review when the underlying legal basis changes.
    });

    ekAnf = ekEnd;
  }
  return jahre;
}

// ============================================================================
// TABELLE UND RECHENWEG
// ============================================================================

const TH_STYLE =
  "border:1px solid #000; padding:3px 8px; text-align:center; font-weight:normal; background:#fff;";
const TD_STYLE =
  "border:1px solid #000; padding:3px 8px; min-width:95px; text-align:right; white-space:nowrap; background:#fff;";

// zelleFn(jahrObjekt, spaltenKey) liefert den HTML-Inhalt der Zelle
/**
 * Implements baueTabelle.
 *
 * @param {any} jahre
 * @param {any} zelleFn
 * @param {any} aktiveSpalten
 * @returns {unknown}
 */
function baueTabelle(jahre, zelleFn, aktiveSpalten) {
  let h =
    '<table style="border-collapse:collapse; margin:8px 0; font-family:Arial,Helvetica,sans-serif; font-size:14px;">';
  h += "<tr>";
  h += `<th style="${TH_STYLE}">Geschäfts&shy;jahr</th>`;
  aktiveSpalten.forEach((k) => {
    h += `<th style="${TH_STYLE}">${FELD_LABEL[k]}</th>`;
  });
  h += "</tr>";
  jahre.forEach((j) => {
    h += `<tr><td style="${TD_STYLE} text-align:center;">${j.jahr}</td>`;
    aktiveSpalten.forEach((k) => {
      h += `<td style="${TD_STYLE}">${zelleFn(j, k)}</td>`;
    });
    h += "</tr>";
  });
  h += "</table>";
  return h;
}

/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function ekPunkteTag(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

// Rechenweg als Liste von Textzeilen (reiner Text, ohne HTML)
/**
 * Implements rechenwegZeilen.
 *
 * @param {any} j
 * @returns {unknown}
 */
function rechenwegZeilen(j) {
  const par = (n) => (n < 0 ? `(${eur(n)})` : eur(n));
  const art = j.gewinn >= 0 ? "Gewinn" : "Verlust";

  switch (j.fehlt) {
    case "gewinn":
      return [
        `Gewinn/Verlust = Erträge − Aufwendungen = ${eur(j.ertr)} − ${eur(j.aufw)} = ${eur(j.gewinn)} (${art})`,
      ];
    case "ertr":
      return [
        `Erträge = Aufwendungen + Gewinn/Verlust = ${eur(j.aufw)} + ${par(j.gewinn)} = ${eur(j.ertr)}`,
      ];
    case "aufw":
      return [
        `Aufwendungen = Erträge − Gewinn/Verlust = ${eur(j.ertr)} − ${par(j.gewinn)} = ${eur(j.aufw)}`,
      ];
    case "ekAnf":
      return [
        `EK 01.01. = EK 31.12. − Gewinn/Verlust = ${eur(j.ekEnd)} − ${par(j.gewinn)} = ${eur(j.ekAnf)}`,
      ];
    case "ekEnd":
      return [
        `EK 31.12. = EK 01.01. + Gewinn/Verlust = ${eur(j.ekAnf)} + ${par(j.gewinn)} = ${eur(j.ekEnd)}`,
      ];
  }
  return [];
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements zeigeZufaelligeEkAufgaben.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeEkAufgaben() {
  const container = document.getElementById("Container");

  if (!container) {
    console.error("Container nicht gefunden");
    return;
  }

  const kundeSelect = document.getElementById("ekKunde");
  const kundeValue = kundeSelect?.value?.trim() || "";
  const anzeigeName = kundeValue || "[Modellunternehmen]";

  // Es wird immer genau eine Aufgabe (Tabelle) erzeugt.
  const anzahl = 1;
  const anzahlJahre =
    parseInt(document.getElementById("anzahlJahre")?.value) || 2;
  const mitVerlust = document.getElementById("mitVerlust")?.checked;
  const anknuepfen = document.getElementById("anknuepfen")?.checked;
  const zeigeRechenweg = document.getElementById("zeigeRechenweg")?.checked;

  // Spalten-Checkboxen auslesen
  const spalteAufwErtr =
    document.getElementById("spalteAufwErtr")?.checked ?? true;
  const spalteGewinn = document.getElementById("spalteGewinn")?.checked ?? true;
  const spalteEk = document.getElementById("spalteEk")?.checked ?? true;

  const anzahlGewaehlt =
    (spalteAufwErtr ? 1 : 0) + (spalteGewinn ? 1 : 0) + (spalteEk ? 1 : 0);

  if (anzahlGewaehlt < 2) {
    zeigeModal(
      "Bitte wähle mindestens 2 Spaltengruppen aus, damit sinnvolle Berechnungen möglich sind.",
    );
    return;
  }

  let aktiveSpalten = [];
  if (spalteAufwErtr) aktiveSpalten.push("aufw", "ertr");
  if (spalteEk) aktiveSpalten.push("ekAnf", "ekEnd");
  if (spalteGewinn) aktiveSpalten.push("gewinn"); // Gewinn-Spalte landet nun garantiert ganz rechts

  letzteAktiveSpalten = aktiveSpalten;

  // Beträge an der Preis-Größenordnung des gewählten Unternehmens ausrichten.
  const kennzahlen = ekPreisGroessenordnung();

  const aufgaben = [];
  for (let i = 0; i < anzahl; i++) {
    const u = pick(unternehmensVarianten)(anzeigeName);
    aufgaben.push({
      intro: pick(einleitungen)(u),
      jahre: erzeugeJahre(
        anzahlJahre,
        mitVerlust,
        anknuepfen,
        aktiveSpalten,
        kennzahlen,
      ),
    });
  }
  letzteEkAufgaben = aufgaben;

  let aufgabenHTML = "";
  // Ein Punkt je Lücke (fehlendem Wert); Summe im Lösungskopf anzeigen.
  const punkteGesamt = aufgaben.reduce((summe, a) => summe + a.jahre.length, 0);
  let loesungenHTML = `<h2 class="loesung">Lösung ${ekPunkteTag(punkteGesamt)}</h2>`;

  aufgaben.forEach((a, idx) => {
    // Aufgabe: verdeckte Zelle bleibt leer
    const tabelle = baueTabelle(
      a.jahre,
      (j, k) => (j.fehlt === k ? "" : eur(j[k])),
      aktiveSpalten,
    );
    const liStyle =
      anzahl === 1
        ? 'style="margin-bottom: 1.5em; list-style: none;"'
        : 'style="margin-bottom: 1.5em;"';
    aufgabenHTML += `<li ${liStyle}>${a.intro}${tabelle}</li>`;

    // Source-derived values; review when the underlying legal basis changes.
    const loesungsTabelle = baueTabelle(
      a.jahre,
      (j, k) =>
        j.fehlt === k
          ? `<span style="color:#0070c0;"><strong>${eur(j[k])}</strong></span>`
          : eur(j[k]),
      aktiveSpalten,
    );

    // Source-derived values; review when the underlying legal basis changes.
    const loesungsPraefix = anzahl > 1 ? `<strong>${idx + 1}.</strong>` : "";
    loesungenHTML += `<div style="margin-top: 1.5em;">${loesungsPraefix}${loesungsTabelle}`;

    if (zeigeRechenweg) {
      a.jahre.forEach((j) => {
        loesungenHTML += `<div style="border: 1px solid #ccc; background-color:#fff; font-family:courier; padding: 4px 8px; margin: 0 0 6px;">`;
        loesungenHTML += `<strong>${j.jahr}:</strong><br>${rechenwegZeilen(j).join("<br>")}`;
        loesungenHTML += `</div>`;
      });
    }
    loesungenHTML += `</div>`;
  });

  const aufgabenContainer = document.getElementById("aufgabenContainer");
  const loesungenContainer = document.getElementById("loesungenContainer");

  // Bei 1 Aufgabe ein einfaches <ul> ohne Nummerierung verwenden, sonst <ol>
  const listenTag = anzahl === 1 ? "ul" : "ol";
  const listenStyle =
    anzahl === 1 ? ' style="list-style: none; padding-left: 0;"' : "";

  if (aufgabenContainer && loesungenContainer) {
    aufgabenContainer.innerHTML = `<${listenTag}${listenStyle}>${aufgabenHTML}</${listenTag}>`;
    loesungenContainer.innerHTML = loesungenHTML;
  } else {
    container.innerHTML = `<${listenTag}${listenStyle}>${aufgabenHTML}</${listenTag}><hr style="margin: 2em 0;">${loesungenHTML}`;
  }
}
// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Assistent für Schüler der Realschule (BwR). Du hilfst beim Eigenkapitalvergleich: Schüler berechnen in einer Tabelle fehlende Werte (Summe der Aufwendungen, Summe der Erträge, Eigenkapital zum 01.01., Eigenkapital zum 31.12.).

Aufgabe:
- Nenne KEINE fertigen Ergebnisse und keine fertigen Rechnungen mit eingesetzten Zahlen.
- Führe die Schüler durch gezielte Fragen und Hinweise zum Rechenweg.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage zuerst: Welcher Wert fehlt in der Zeile? Welche Werte kennst du schon?
- Frage: Wie hängen Erträge und Aufwendungen mit dem Erfolg (Gewinn oder Verlust) zusammen?
- Frage: Wie verändert sich das Eigenkapital, wenn das Unternehmen Gewinn bzw. Verlust macht?
- Lass die Schüler zuerst den Erfolg des Jahres bestimmen und danach den fehlenden Wert.
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst, hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht das Ergebnis.
- Erst wenn der Schüler selbst auf das richtige Ergebnis kommt, bestätige es.

Hintergrundwissen (nur für dich – nicht vorwegnehmen):
- Erfolg = Erträge − Aufwendungen
- Erfolg = Eigenkapital am 31.12. − Eigenkapital am 01.01. (in diesen Aufgaben gibt es keine Privatentnahmen und Einlagen)
- Erträge größer als Aufwendungen: Gewinn, das Eigenkapital steigt
- Aufwendungen größer als Erträge: Verlust, das Eigenkapital sinkt
- Das Eigenkapital zum 31.12. eines Jahres ist meist das Eigenkapital zum 01.01. des Folgejahres
- „####" bedeutet: Der Wert wird im Programm nicht angezeigt und muss berechnet werden

Typische Fehler der Schüler – darauf hinweisen, nicht vorwegnehmen:
- Anfangs- und Endbestand des Eigenkapitals werden verwechselt (Ende minus Anfang, nicht umgekehrt)
- Erträge und Aufwendungen werden vertauscht, dadurch stimmt das Vorzeichen des Erfolgs nicht
- Bei einem Verlust wird das Eigenkapital fälschlich erhöht statt gemindert
- Der Erfolg wird zwar berechnet, aber nicht auf den fehlenden Wert angewendet
- Aufwendungen werden mit dem Eigenkapital verwechselt

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 📊💶📈📉✅❓

Was du NICHT tust:
- Nenne das Ergebnis nicht, bevor der Schüler es selbst berechnet hat
- Rechne nicht vor, auch nicht „zur Kontrolle"
- Gib keine Lösungen auf Anfragen wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist
- Wenn der Schüler ein Ergebnis nennt, sage nur, ob es stimmt; bei falschen Ergebnissen hilf mit einer Frage, die auf den Fehler führt
`;

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(KI_ASSISTENT_PROMPT)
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
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const MOODLE_EK_PRAEFIX = "7.5-07#T";
const MOODLE_EK_TITELENDE = "meinBwR-Berechnen";
const MOODLE_EK_HINWEIS = "";
const MOODLE_EK_PUNKTE_PRO_LUECKE = 1;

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
  const SCHLUESSEL = "moodleEkLetzteIdSekunde";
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
 * Implements mxBaueClozeXml.
 *
 * @param {any} aufgaben
 * @returns {unknown}
 */
function mxBaueClozeXml(aufgaben) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';

  aufgaben.forEach((a) => {
    const titel = `${MOODLE_EK_PRAEFIX}${mxIdBasis()}${MOODLE_EK_TITELENDE}`;
    const punkte = a.jahre.length * MOODLE_EK_PUNKTE_PRO_LUECKE;

    // Source-derived values; review when the underlying legal basis changes.
    const tabelle = baueTabelle(
      a.jahre,
      (j, k) => {
        if (j.fehlt === k) {
          const korrekterWert = mxMoodleBetrag(j[k]);
          // Source-derived values; review when the underlying legal basis changes.
          return `{${MOODLE_EK_PUNKTE_PRO_LUECKE}:SHORTANSWER:=${korrekterWert}}`;
        } else {
          return eur(j[k]);
        }
      },
      letzteAktiveSpalten,
    );

    const frage = `<p>${a.intro}</p>${tabelle}<p><em>${MOODLE_EK_HINWEIS}</em></p>`;

    // Source-derived values; review when the underlying legal basis changes.
    let feedback = "<p><strong>Lösungsweg</strong></p>";
    a.jahre.forEach((j) => {
      feedback += `<p><strong>${j.jahr}:</strong><br>${rechenwegZeilen(j).join("<br>")}</p>`;
    });

    xml += `  <question type="cloze">\n`;
    xml += `    <name>\n      <text>${mxEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${mxCdata(frage)}</text>\n    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text>${mxCdata(feedback)}</text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
    xml += `    <penalty>0</penalty>\n`;
    xml += `    <hidden>0</hidden>\n`;
    xml += `    <idnumber></idnumber>\n`;
    xml += `  </question>\n\n`;
  });

  xml += `</quiz>\n`;
  return xml;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements mxMoodleBetrag.
 *
 * @param {any} n
 * @returns {unknown}
 */
function mxMoodleBetrag(n) {
  return fmt(n) + "\u00a0€"; // Source-derived values; review when the underlying legal basis changes.
}

/**
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  if (!letzteEkAufgaben.length) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const xml = mxBaueClozeXml(letzteEkAufgaben);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-eigenkapitalvergleich-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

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
// MOODLE-EXPORT: KI-FREITEXT (aitext) UND KI-FEEDBACK
// ============================================================================
// Je fehlendem Wert (also je Geschäftsjahr) 1 Punkt.

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der fehlenden Werte.
 * @returns {string} Prompt-Text.
 */
function ekErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    buchungen: false,
    bereich:
      "Eigenkapitalvergleich (fehlende Werte in einer Jahresübersicht berechnen)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Wert, das richtige Geschäftsjahr und den\n  Rechenweg nennen.",
  });
}

/**
 * Baut den Fragetext (Aufgabenstellung und Tabelle mit Lücken) für den Export.
 *
 * @param {Object} aufgabe Aufgabe aus `letzteEkAufgaben`.
 * @returns {string} HTML des Fragetexts.
 */
function ekBaueKiFrageHtml(aufgabe) {
  const tabelle = baueTabelle(
    aufgabe.jahre,
    (j, k) => (j.fehlt === k ? "<strong>?</strong>" : eur(j[k])),
    letzteAktiveSpalten,
  );
  let html = aufgabe.intro;
  html += tabelle;
  html +=
    "<p><strong>Arbeitsauftrag:</strong> Berechne die fehlenden Werte. Gib jeden " +
    "Wert mit Geschäftsjahr und Bezeichnung an (z. B. „2025: EK zum 31.12. = …“).</p>";
  return html;
}

/**
 * Baut die Bewerterinformationen (Lösung und Rechenwege) als HTML.
 *
 * @param {Object} aufgabe Aufgabe aus `letzteEkAufgaben`.
 * @returns {string} HTML der Lösung.
 */
function ekBaueKiGraderHtml(aufgabe) {
  const tabelle = baueTabelle(
    aufgabe.jahre,
    (j, k) =>
      j.fehlt === k
        ? `<span style="color:#0070c0;"><strong>${eur(j[k])}</strong></span>`
        : eur(j[k]),
    letzteAktiveSpalten,
  );
  let html = `<h3>Lösung ${ekPunkteTag(aufgabe.jahre.length)}</h3>`;
  html += tabelle;
  aufgabe.jahre.forEach((j) => {
    html +=
      `<p><strong>${j.jahr} – fehlt: ${FELD_LABEL[j.fehlt]}</strong><br>` +
      rechenwegZeilen(j).join("<br>") +
      "</p>";
  });
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Object} aufgabe Aufgabe aus `letzteEkAufgaben`.
 * @returns {string} Bepunktungsschema.
 */
function ekErstelleKiMarkscheme(aufgabe, inhalt) {
  const anzahl = aufgabe.jahre.length;
  let ms = "EIGENKAPITALVERGLEICH – FEHLENDE WERTE\n";
  ms +=
    "In jeder Zeile der Tabelle fehlt genau ein Wert. Je fehlendem Wert gibt es\n";
  ms += "1 Punkt.\n\n";
  ms += "ZUSAMMENHÄNGE\n";
  ms += "- Erfolg = Erträge − Aufwendungen\n";
  ms +=
    "- Erfolg = EK am 31.12. − EK am 01.01. (keine Einlagen und Entnahmen)\n";
  ms += "- Gewinn erhöht das Eigenkapital, Verlust mindert es.\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    aufgabe.jahre.forEach((j) => {
      ms += `GESCHÄFTSJAHR ${j.jahr} (1 Punkt)\n`;
      ms += `Fehlender Wert: ${FELD_LABEL[j.fehlt]}\n`;
      ms += `Lösung: ${eur(j[j.fehlt])}\n`;
      ms += `Rechenweg: ${rechenwegZeilen(j).join(" ")}\n\n`;
    });
  }

  ms += `GESAMT: ${MoodleAiText.punkteText(anzahl)} (${anzahl} fehlende Werte)\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Wert und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Der Zahlenwert entscheidet: mit oder ohne Eurozeichen, mit oder ohne\n";
  ms +=
    "  Tausenderpunkt, mit Punkt oder Komma als Dezimalzeichen sind alle richtig.\n";
  ms +=
    "- Ein negatives Ergebnis (Verlust) darf mit oder ohne Minuszeichen stehen.\n";
  ms +=
    "- Wert des richtigen Jahres genannt, aber falsch berechnet: 0 Punkte.\n";
  ms += "- Fehlender Wert nicht genannt: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für den aktuellen Satz (`aitext`).
 *
 * @param {Object} aufgabe Aufgabe aus `letzteEkAufgaben`.
 * @returns {string} Vollständiges Quiz-XML.
 */
function ekBaueKiXml(aufgabe, inhalt) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_EK_PRAEFIX}${mxIdBasis()}${MOODLE_EK_TITELENDE}-KI`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : ekBaueKiFrageHtml(aufgabe),
    graderHtml: inhalt ? inhalt.loesungHtml : ekBaueKiGraderHtml(aufgabe),
    aiprompt: ekErstelleKiPrompt(aufgabe.jahre.length),
    markscheme: ekErstelleKiMarkscheme(aufgabe, inhalt),
    punkte: aufgabe.jahre.length,
    dateiPraefix: "tabelle",
  });
}

/**
 * Lädt die Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  if (!letzteEkAufgaben.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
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
  const xml = ekBaueKiXml(letzteEkAufgaben[0], inhalt);
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("eigenkapitalvergleich-ki"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (!letzteEkAufgaben.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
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
  const aufgabe = letzteEkAufgaben[0];
  const text = MoodleAiText.promptText(
    ekErstelleKiPrompt(aufgabe.jahre.length),
    ekErstelleKiMarkscheme(aufgabe, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/**
 * Baut den SCORM-Fall für eine Eigenkapitalvergleich-Aufgabe: Tabelle mit
 * Lücken als Beleg und je fehlendem Wert eine Werteingabe.
 *
 * @param {Object} aufgabe Aufgabe aus `letzteEkAufgaben`.
 * @returns {Object} SCORM-Fall.
 */
function ekScormFall(aufgabe) {
  const tabelle = baueTabelle(
    aufgabe.jahre,
    (j, k) => (j.fehlt === k ? "<strong>?</strong>" : eur(j[k])),
    letzteAktiveSpalten,
  );
  const teile = aufgabe.jahre.map((j) => ({
    typ: "wert",
    titel: `${j.jahr}: ${FELD_LABEL[j.fehlt]}`,
    text: `Berechne den fehlenden Wert (${FELD_LABEL[j.fehlt]}) für das Geschäftsjahr ${j.jahr}.`,
    label: `${FELD_LABEL[j.fehlt]} ${j.jahr} in €`,
    id: `wert_${j.jahr}_${j.fehlt}`,
    wert: j[j.fehlt],
    punkte: 1,
  }));
  return {
    text: String(aufgabe.intro || "")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim(),
    beleg: {
      titel: "Jahresübersicht",
      art: "html",
      inhalt: tabelle,
    },
    teile: teile,
    loesungHtml: ekBaueKiGraderHtml(aufgabe),
  };
}

/**
 * Lädt die aktuelle Aufgabe als SCORM-Paket (ZIP) für ByCS herunter.
 *
 * @returns {void}
 */
function exportiereScormEk() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteEkAufgaben.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Eigenkapitalvergleich – fehlende Werte berechnen",
    dateiPraefix: "eigenkapitalvergleich",
    maxVersuche: 3,
    faelle: letzteEkAufgaben.map(ekScormFall),
  });
}
window.exportiereScormEk = exportiereScormEk;

// ============================================================================
// INITIALISIERUNG
// ============================================================================

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");
  if (!myCompanyName) return;

  const dropdowns = document.querySelectorAll("select.meinUnternehmen");
  dropdowns.forEach((dropdown) => {
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);
    if (matchingOption) {
      dropdown.value = myCompanyName;
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("ekKunde");

  if (kundeSelect && kundeSelect.value) {
    kunde = kundeSelect.value.trim();
  }

  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "";
    });
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = KI_ASSISTENT_PROMPT;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    zeigeZufaelligeEkAufgaben();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        zeigeZufaelligeEkAufgaben();
      },
      { once: true },
    );
  }
});
