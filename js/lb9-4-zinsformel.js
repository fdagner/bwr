/**
 * @file Zufallsgenerator für Aufgaben zur kaufmännischen Zinsrechnung.
 *
 * Verwendet die kaufmännische Zinsformel
 *   Z = K · p · t / (100 · 360)
 * mit 360-Tage-Jahr und 30 Tagen je Monat.
 *
 * Enthält die Aufgabenarten aus dem Unterrichtsmaterial:
 * - Zinsen aus K, p und t (Tagen) berechnen
 * - Laufzeit aus K, p und Z berechnen (Darlehen / Geldanlage)
 * - Zinsen mit Datumsangabe berechnen (K, p, Zeitraum)
 * - Kapital mit Datumsangabe berechnen (p, Zeitraum, Z)
 *
 * Sowie die Anzeige im Jodit-Editor und den ByCS-Export (KI-Freitext /
 * KI-Feedback) über `js/moodle-aitext.js`.
 */

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

const ZINS_BEPUNKTUNG = {
  tage: {
    punkte: 1,
    posten: [{ label: "Ergebnis mit Einheit", punkte: 1 }],
    bewertung:
      "1 Punkt für das richtige Ergebnis mit Einheit (€ bzw. Tage). " +
      "Für die Formel, das Umstellen der Formel und das Einsetzen gibt es " +
      "keinen zusätzlichen Punkt.",
  },
  datum: {
    punkte: 2,
    posten: [
      { label: "Tageberechnung (kaufmännische Tageszählung)", punkte: 1 },
      { label: "Ergebnis mit Einheit", punkte: 1 },
    ],
    bewertung:
      "1 Punkt für die richtige Berechnung der Tage mit kaufmännischer " +
      "Tageszählung (30 Tage je Monat, erster Tag wird nicht mitgezählt, " +
      "letzter Tag schon) und 1 Punkt für das richtige Ergebnis mit Einheit " +
      "(€). Für die Formel, das Umstellen der Formel und das Einsetzen gibt " +
      "es keinen zusätzlichen Punkt.",
  },
};

/** Zuletzt erzeugte Aufgabendaten (Liste der Aufgaben einer Serie). */
let zinsLetzteDaten = [];

/** Signatur der zuletzt erzeugten Aufgabenserie, damit "Neue Aufgabe" variiert. */
let zinsLetzteSignatur = "";

/** Maskiert HTML-Sonderzeichen in einem Wert. */
function zinsEscHtml(wert) {
  return String(wert ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Füllt die Unternehmensauswahl aus den geladenen YAML-Daten und wählt das eigene Unternehmen. */
function zinsFillCompanyDropdowns() {
  const daten = Array.isArray(window.yamlData) ? window.yamlData : [];
  if (!daten.length) return;
  // Unternehmen nach Branche und Name sortieren und ins Dropdown eintragen
  const sorted = [...daten].sort((a, b) => {
    const ba = a.unternehmen?.branche || "";
    const bb = b.unternehmen?.branche || "";
    if (ba !== bb) return ba.localeCompare(bb);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const select = document.getElementById("marketingKunde");
  if (!select) return;
  select.innerHTML = "";
  sorted.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;
    const fullName = u.rechtsform
      ? `${u.name} ${u.rechtsform}`.trim()
      : u.name;
    const option = document.createElement("option");
    option.value = fullName;
    option.textContent = u.branche ? `${u.branche} - ${fullName}` : fullName;
    select.appendChild(option);
  });
  zinsAutoSelectMyCompany();
}

/** Wählt automatisch das in localStorage gespeicherte Unternehmen im Dropdown aus. */
function zinsAutoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");
  if (!myCompanyName) return;
  const select = document.getElementById("marketingKunde");
  if (!select) return;
  const match = Array.from(select.options).find((o) =>
    o.value.includes(myCompanyName),
  );
  if (match) select.value = match.value;
}

/** Liefert den aktuell gewählten Unternehmensnamen oder einen Platzhalter. */
function zinsAktuellesUnternehmen() {
  const select = document.getElementById("marketingKunde");
  return select && select.value ? select.value : "[Modellunternehmen]";
}

const ZINS_TYPEN = [
  "z_einfach",
  "t_darlehen",
  "t_geldanlage",
  "z_datum",
  "k_datum",
];

const ZINS_TYP_CHECKBOXEN = {
  z_einfach: "zinsTyp_z_einfach",
  t_darlehen: "zinsTyp_t_darlehen",
  t_geldanlage: "zinsTyp_t_geldanlage",
  z_datum: "zinsTyp_z_datum",
  k_datum: "zinsTyp_k_datum",
};

// ============================================================================
// HILFSFUNKTIONEN
// ============================================================================

/**
 * Ganzzahlige Zufallszahl von min bis max (jeweils einschließlich).
 *
 * @param {number} min Untergrenze.
 * @param {number} max Obergrenze.
 * @returns {number} Zufallszahl.
 */
function zinsZufallInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Wählt ein zufälliges Element aus einer nicht leeren Liste.
 *
 * @param {Array} liste Liste.
 * @returns {*} Zufälliges Element.
 */
function zinsZufallElement(liste) {
  return liste[zinsZufallInt(0, liste.length - 1)];
}

/**
 * Mischt eine Liste zufällig (Fisher-Yates) und gibt sie zurück.
 *
 * @param {Array} liste Liste.
 * @returns {Array} Gemischte Liste.
 */
function zinsMische(liste) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = zinsZufallInt(0, i);
    const tmp = liste[i];
    liste[i] = liste[j];
    liste[j] = tmp;
  }
  return liste;
}

/**
 * Baut eine eindeutige Signatur für die Aufgabendaten.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {string} Signatur.
 */
function zinsSignatur(d) {
  return [
    d.typ,
    d.variante,
    d.K,
    d.p10,
    d.t,
    d.startTag,
    d.startMonat,
    d.endTag,
    d.endMonat,
  ].join("|");
}

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt“ oder „3 Punkte“.
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function zinsPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Listet die Einzelposten der Bepunktung auf.
 *
 * @param {{posten: Array<{label: string, punkte: number}>}} bep Bepunktung.
 * @returns {string} Aufzählung der Posten.
 */
function zinsPostenText(bep) {
  return bep.posten
    .map((p) => `${p.label} ${zinsPunkteText(p.punkte)}`)
    .join(", ");
}

/**
 * Baut den grauen Punkte-Tag (Badge) mit der Bepunktung für die Lösung.
 *
 * @param {{posten: Array<{label: string, punkte: number}>, punkte: number}} bep
 *   Bepunktung der Aufgabe.
 * @returns {string} HTML des Tags.
 */
function zinsBepunktungTag(bep) {
  return (
    `<span title="${zinsPostenText(bep)}" style="display:inline-block; ` +
    "padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; " +
    "font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; " +
    `white-space:nowrap;">${zinsPunkteText(bep.punkte)}</span>`
  );
}

/**
 * Formatiert einen Zinssatz in Prozent mit einer Nachkommastelle.
 *
 * @param {number} p10 Zinssatz in Zehntelprozent (z. B. 63 für 6,3 %).
 * @returns {string} Formatierter Zinssatz ohne Prozentzeichen.
 */
function zinsZinssatzText(p10) {
  return formatNumber(p10 / 10, 1, 1);
}

/**
 * Formatiert ein Datum im Kurzformat TT.MM. (z. B. „09.07.“).
 *
 * @param {number} tag Tag (1–30).
 * @param {number} monat Monat (1–12).
 * @returns {string} Kurzdatum.
 */
function zinsDatumKurz(tag, monat) {
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(tag)}.${p(monat)}.`;
}

// ============================================================================
// ZUFALLSWERTE
// ============================================================================

/**
 * Zufälliges Kapital in ganzen Euro (Vielfache von 50 €).
 *
 * @returns {number} Kapital in Euro.
 */
function zinsZufallsKapital() {
  const min = 10000;
  const max = 95000;
  const schritt = 50;
  const anzahl = Math.floor((max - min) / schritt);
  return min + zinsZufallInt(0, anzahl) * schritt;
}

/**
 * Zufälliger Zinssatz in Zehntelprozent (1,0 % bis 8,5 %).
 *
 * @returns {number} Zinssatz in Zehntelprozent.
 */
function zinsZufallsZinssatz10() {
  return zinsZufallInt(10, 85);
}

/**
 * Prüft, ob die Zinsen bei K, p10 und t exakt auf Cent aufgehen.
 * Berechnung in ganzen Zahlen: Z_Cent = K · p10 · t / 3600.
 *
 * @param {number} K Kapital in Euro.
 * @param {number} p10 Zinssatz in Zehntelprozent.
 * @param {number} t Tage.
 * @returns {boolean} true, wenn Zinsen exakt auf Cent aufgehen.
 */
function zinsGehtExaktAuf(K, p10, t) {
  return (K * p10 * t) % 3600 === 0;
}

/**
 * Erzeugt Kapital, Zinssatz und Tage, sodass die Zinsen exakt auf Cent
 * aufgehen.
 *
 * @param {number} tMin Minimale Anzahl Tage.
 * @param {number} tMax Maximale Anzahl Tage.
 * @returns {{K: number, p10: number, t: number, Z: number}} Werte.
 */
function zinsWerteMitTagen(tMin, tMax) {
  for (let i = 0; i < 4000; i++) {
    const t = zinsZufallInt(tMin, tMax);
    const p10 = zinsZufallsZinssatz10();
    const K = zinsZufallsKapital();
    if (zinsGehtExaktAuf(K, p10, t)) {
      return { K, p10, t, Z: (K * p10 * t) / 360000 };
    }
  }
  // Fallback: p10 = 72 (7,2 %) teilt 3600; bei K als Vielfaches von 50
  // gehen die Zinsen immer exakt auf Cent auf.
  const t = zinsZufallInt(tMin, tMax);
  const p10 = 72;
  const K = zinsZufallsKapital();
  return { K, p10, t, Z: (K * p10 * t) / 360000 };
}

/**
 * Erzeugt einen zufälligen Zeitraum im selben Jahr mit kaufmännischer
 * Tageszählung (30 Tage je Monat).
 *
 * @returns {{startTag: number, startMonat: number, endTag: number, endMonat: number, t: number}}
 *   Zeitraum und Anzahl Tage.
 */
function zinsZufallsZeitraum() {
  for (let i = 0; i < 2000; i++) {
    const startMonat = zinsZufallInt(1, 11);
    const endMonat = zinsZufallInt(startMonat, 12);
    const maxStartTag = startMonat === 2 ? 28 : 30;
    const maxEndTag = endMonat === 2 ? 28 : 30;
    const startTag = zinsZufallInt(1, maxStartTag);
    const endTag = zinsZufallInt(1, maxEndTag);
    const t = endMonat * 30 + endTag - (startMonat * 30 + startTag);
    if (t >= 15 && t <= 330) {
      return { startTag, startMonat, endTag, endMonat, t };
    }
  }
  return { startTag: 9, startMonat: 7, endTag: 22, endMonat: 9, t: 73 };
}

/**
 * Erzeugt Zeitraum, Kapital und Zinssatz, sodass die Zinsen exakt auf Cent
 * aufgehen.
 *
 * @returns {{startTag: number, startMonat: number, endTag: number, endMonat: number, t: number, K: number, p10: number, Z: number}}
 *   Werte.
 */
function zinsWerteFuerZeitraum() {
  for (let i = 0; i < 4000; i++) {
    const zeitraum = zinsZufallsZeitraum();
    const p10 = zinsZufallsZinssatz10();
    const K = zinsZufallsKapital();
    if (zinsGehtExaktAuf(K, p10, zeitraum.t)) {
      return Object.assign({}, zeitraum, {
        K,
        p10,
        Z: (K * p10 * zeitraum.t) / 360000,
      });
    }
  }
  const zeitraum = zinsZufallsZeitraum();
  const p10 = 72;
  const K = zinsZufallsKapital();
  return Object.assign({}, zeitraum, {
    K,
    p10,
    Z: (K * p10 * zeitraum.t) / 360000,
  });
}

/**
 * Erzeugt die Daten einer Aufgabe für den angegebenen Aufgabentyp.
 *
 * @param {string} typ Aufgabentyp oder „zufall“.
 * @returns {Object} Aufgabendaten.
 */
function zinsErzeugeDaten(typ) {
  if (typ === "zufall" || !ZINS_TYPEN.includes(typ)) {
    typ = zinsZufallElement(ZINS_TYPEN);
  }

  if (typ === "z_einfach") {
    return Object.assign({ typ, bepArt: "tage" }, zinsWerteMitTagen(30, 300), {
      variante: zinsZufallInt(0, 2),
    });
  }
  if (typ === "t_darlehen" || typ === "t_geldanlage") {
    return Object.assign({ typ, bepArt: "tage" }, zinsWerteMitTagen(40, 330), {
      variante: zinsZufallInt(0, 2),
    });
  }
  if (typ === "z_datum" || typ === "k_datum") {
    return Object.assign({ typ, bepArt: "datum" }, zinsWerteFuerZeitraum(), {
      variante: zinsZufallInt(0, 2),
    });
  }
  return Object.assign(
    { typ: "z_einfach", bepArt: "tage" },
    zinsWerteMitTagen(30, 300),
    { variante: zinsZufallInt(0, 2) },
  );
}

// ============================================================================
// AUFGABEN- UND LÖSUNGSTEXT
// ============================================================================

/**
 * Baut die HTML-Formelzeile für die kaufmännische Tageszählung.
 *
 * @param {{startTag: number, startMonat: number, endTag: number, endMonat: number, t: number}} d
 *   Aufgabendaten.
 * @returns {string} Rechenzeile für t.
 */
function zinsTageRechnung(d) {
  const s = d.startTag;
  const e = d.endTag;
  if (d.startMonat === d.endMonat) {
    return `t = ${e} − ${s} = ${d.t} Tage`;
  }
  const volleMonate = d.endMonat - d.startMonat - 1;
  if (volleMonate === 0) {
    return `t = (30 − ${s}) + ${e} = ${d.t} Tage`;
  }
  if (volleMonate === 1) {
    return `t = (30 − ${s}) + 30 + ${e} = ${d.t} Tage`;
  }
  return `t = (30 − ${s}) + 30 · ${volleMonate} + ${e} = ${d.t} Tage`;
}

/**
 * Baut den HTML-Block „Tage berechnen“ für Datumsaufgaben.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {string} HTML.
 */
function zinsTageBlockHtml(d) {
  return (
    "<h4>Tage berechnen (kaufmännische Tageszählung)</h4>" +
    '<p style="margin: 4px 0;">Der erste Tag wird nicht mitgezählt, der letzte Tag schon; jeder Monat hat 30 Tage.</p>' +
    `<p style="margin: 4px 0;"><strong>${zinsTageRechnung(d)}</strong></p>`
  );
}

/**
 * Liefert die Bepunktung passend zur Aufgabenart.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {{punkte: number, posten: Array<Object>, bewertung: string}} Bepunktung.
 */
function zinsBepunktungFuer(d) {
  return d.bepArt === "datum" ? ZINS_BEPUNKTUNG.datum : ZINS_BEPUNKTUNG.tage;
}

/**
 * Baut den Aufgabentext (Fallbeispiel) in einer von drei Formulierungen.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {string} HTML des Aufgabentexts.
 */
function zinsAufgabeStellungHtml(d) {
  const Ktxt = formatCurrency(d.K);
  const ptxt = zinsZinssatzText(d.p10);
  const Ztxt = formatCurrency(d.Z);
  const t = d.t;
  const v = ((d.variante || 0) % 3 + 3) % 3;
  const u = zinsEscHtml(d.unternehmen || "[Modellunternehmen]");

  if (d.typ === "z_einfach") {
    const texte = [
      `${u} legt ein Kapital von ${Ktxt} bei einem Zinssatz von ${ptxt} % p. a. für ${t} Tage an. Berechne die Zinsen.`,
      `${u} legt einen Betrag von ${Ktxt} zu einem Zinssatz von ${ptxt} % p. a. für ${t} Tage an. Berechne die Zinsen.`,
      `Für ${u} fallen bei einer Geldanlage von ${Ktxt} und einem Zinssatz von ${ptxt} % p. a. für ${t} Tage Zinsen an. Berechne die Zinsen.`,
    ];
    return `<p>${texte[v]}</p>`;
  }
  if (d.typ === "t_darlehen") {
    const texte = [
      `${u} hat ein Darlehen über ${Ktxt} aufgenommen; bei einem Zinssatz von ${ptxt} % p. a. wurden Zinsen in Höhe von ${Ztxt} berechnet. Berechne die Anzahl der Tage, für die das Darlehen in Anspruch genommen wurde.`,
      `${u} hat ein Darlehen über ${Ktxt}, das mit ${ptxt} % p. a. verzinst wird; die Zinsen betragen ${Ztxt}. Berechne die Anzahl der Tage, für die das Darlehen in Anspruch genommen wurde.`,
      `${u} zahlt für ein Darlehen von ${Ktxt} bei einem Zinssatz von ${ptxt} % p. a. Zinsen von ${Ztxt}. Berechne die Anzahl der Tage, für die das Darlehen in Anspruch genommen wurde.`,
    ];
    return `<p>${texte[v]}</p>`;
  }
  if (d.typ === "t_geldanlage") {
    const texte = [
      `${u} hat eine Geldanlage von ${Ktxt} bei einem Zinssatz von ${ptxt} % p. a. angelegt und Zinsen von ${Ztxt} erhalten. Berechne die Anzahl der Tage, für die das Geld angelegt war.`,
      `${u} hat ein Kapital von ${Ktxt} zu ${ptxt} % p. a. angelegt und Zinsen in Höhe von ${Ztxt} erhalten. Berechne die Anzahl der Tage, für die das Geld angelegt war.`,
      `Für ${u} wurden bei einer Geldanlage von ${Ktxt} und einem Zinssatz von ${ptxt} % p. a. Zinsen von ${Ztxt} gutgeschrieben. Berechne die Anzahl der Tage, für die das Geld angelegt war.`,
    ];
    return `<p>${texte[v]}</p>`;
  }
  if (d.typ === "z_datum") {
    const start = zinsDatumKurz(d.startTag, d.startMonat);
    const ende = zinsDatumKurz(d.endTag, d.endMonat);
    const texte = [
      `${u} nimmt vom ${start} bis ${ende} ein Darlehen über ${Ktxt} bei einem Zinssatz von ${ptxt} % p. a. in Anspruch. Berechne die Zinsen.`,
      `${u} nimmt vom ${start} bis ${ende} ein Darlehen über ${Ktxt} zu einem Zinssatz von ${ptxt} % p. a. auf. Berechne die Zinsen.`,
      `${u} hat ein Darlehen über ${Ktxt}, das vom ${start} bis ${ende} besteht und mit ${ptxt} % p. a. verzinst wird. Berechne die Zinsen.`,
    ];
    return `<p>${texte[v]}</p>`;
  }
  if (d.typ === "k_datum") {
    const start = zinsDatumKurz(d.startTag, d.startMonat);
    const ende = zinsDatumKurz(d.endTag, d.endMonat);
    const texte = [
      `${u} hat ein Darlehen zu einem Zinssatz von ${ptxt} % p. a.; vom ${start} bis ${ende} wurden Zinsen in Höhe von ${Ztxt} berechnet. Berechne die Höhe des Darlehens.`,
      `${u} hat ein Darlehen, das vom ${start} bis ${ende} mit ${ptxt} % p. a. verzinst wird; die Zinsen betragen ${Ztxt}. Berechne die Höhe des Darlehens.`,
      `${u} hat ein Darlehen, das vom ${start} bis ${ende} läuft; bei einem Zinssatz von ${ptxt} % p. a. fallen Zinsen in Höhe von ${Ztxt} an. Berechne die Höhe des Darlehens.`,
    ];
    return `<p>${texte[v]}</p>`;
  }
  return "";
}

/**
 * Baut Aufgabentext und Lösung einer einzelnen Aufgabe als HTML-Bausteine.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {{aufgabeHtml: string, loesungHtml: string, bep: Object}} Bausteine.
 */
function zinsBaueBausteine(d) {
  const Ktxt = formatCurrency(d.K);
  const ptxt = zinsZinssatzText(d.p10);
  const Ztxt = formatCurrency(d.Z);
  const t = d.t;
  const aufgabe = zinsAufgabeStellungHtml(d);

  let loesung = "";

  if (d.typ === "z_einfach") {
    loesung =
      "<h4>Zinsen berechnen</h4>" +
      '<p style="margin: 4px 0;"><strong>Z = (K · p · t) / (100 · 360)</strong></p>' +
      `<p style="margin: 4px 0;">Z = (${Ktxt} · ${ptxt} · ${t}) / (100 · 360)</p>` +
      `<p style="margin: 4px 0;"><strong>Z = ${Ztxt}</strong></p>`;
  } else if (d.typ === "t_darlehen") {
    loesung =
      "<h4>Laufzeit berechnen</h4>" +
      '<p style="margin: 4px 0;"><strong>t = (Z · 100 · 360) / (K · p)</strong></p>' +
      `<p style="margin: 4px 0;">t = (${Ztxt} · 100 · 360) / (${Ktxt} · ${ptxt})</p>` +
      `<p style="margin: 4px 0;"><strong>t = ${t} Tage</strong></p>`;
  } else if (d.typ === "t_geldanlage") {
    loesung =
      "<h4>Laufzeit berechnen</h4>" +
      '<p style="margin: 4px 0;"><strong>t = (Z · 100 · 360) / (K · p)</strong></p>' +
      `<p style="margin: 4px 0;">t = (${Ztxt} · 100 · 360) / (${Ktxt} · ${ptxt})</p>` +
      `<p style="margin: 4px 0;"><strong>t = ${t} Tage</strong></p>`;
  } else if (d.typ === "z_datum") {
    loesung =
      zinsTageBlockHtml(d) +
      "<h4>Zinsen berechnen</h4>" +
      '<p style="margin: 4px 0;"><strong>Z = (K · p · t) / (100 · 360)</strong></p>' +
      `<p style="margin: 4px 0;">Z = (${Ktxt} · ${ptxt} · ${t}) / (100 · 360)</p>` +
      `<p style="margin: 4px 0;"><strong>Z = ${Ztxt}</strong></p>`;
  } else if (d.typ === "k_datum") {
    loesung =
      zinsTageBlockHtml(d) +
      "<h4>Kapital berechnen</h4>" +
      '<p style="margin: 4px 0;"><strong>K = (Z · 100 · 360) / (p · t)</strong></p>' +
      `<p style="margin: 4px 0;">K = (${Ztxt} · 100 · 360) / (${ptxt} · ${t})</p>` +
      `<p style="margin: 4px 0;"><strong>K = ${Ktxt}</strong></p>`;
  }

  return {
    aufgabeHtml: aufgabe,
    loesungHtml: loesung,
    bep: zinsBepunktungFuer(d),
  };
}

/**
 * Baut die vollständige Ausgabe (Aufgabenliste + Lösungen) als HTML.
 *
 * @param {Array<Object>} datenListe Aufgabendaten der Serie.
 * @returns {string} HTML für den Jodit-Editor.
 */
function zinsBaueAufgabenHtml(datenListe) {
  const bausteine = datenListe.map(zinsBaueBausteine);

  let html =
    "<h2>Aufgaben zur Zinsrechnung</h2>" +
    '<ol style="padding-left: 1.6rem; line-height: 1.8;">';
  bausteine.forEach((b) => {
    html += `<li>${b.aufgabeHtml}</li>`;
  });
  html += "</ol>";

  html += '<h2 class="loesung">Lösung</h2>';
  bausteine.forEach((b, i) => {
    html +=
      '<div style="background:white;border:1px solid #ddd;border-radius:6px;padding:14px;margin-bottom:12px;line-height:1.7;">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">' +
      `<strong>Aufgabe ${i + 1}:</strong>${zinsBepunktungTag(b.bep)}</div>` +
      b.loesungHtml +
      "</div>";
  });
  return html;
}

// ============================================================================
// AUSGABE / EDITOR
// ============================================================================

/**
 * Schreibt HTML in den Jodit-Container und initialisiert den Editor bei Bedarf.
 *
 * @param {string} html Anzuzeigendes HTML.
 * @returns {void}
 */
function zinsSetzeInhalt(html) {
  const el = document.getElementById("Container");
  if (!el) return;

  if (window.JoditEditor && el._jodit) {
    window.JoditEditor.setContent(el, html);
  } else {
    el.innerHTML = html;
  }

  if (window.JoditEditor && !el._jodit) {
    el.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(el);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }
}

/**
 * Liest die aktuell angehakten Aufgabentypen aus.
 *
 * @returns {string[]} Aktive Aufgabentypen.
 */
function zinsAktiveTypen() {
  return ZINS_TYPEN.filter((typ) => {
    const cb = document.getElementById(ZINS_TYP_CHECKBOXEN[typ]);
    return cb && cb.checked;
  });
}

/**
 * Erzeugt eine neue Zufallsserie (1–20 gemischte Aufgaben) und zeigt sie mit
 * Lösung an.
 *
 * @returns {void}
 */
function zinsNeueAufgabe() {
  const aktiveTypen = zinsAktiveTypen();
  if (aktiveTypen.length === 0) {
    zinsLetzteDaten = [];
    zinsLetzteSignatur = "";
    zinsSetzeInhalt(
      '<p style="color:#b03030;font-weight:600;">Bitte mindestens einen Aufgabentyp auswählen.</p>',
    );
    return;
  }

  const anzahlSelect = document.getElementById("zinsAnzahl");
  let anzahl = anzahlSelect ? parseInt(anzahlSelect.value, 10) : 5;
  if (!Number.isFinite(anzahl)) anzahl = 5;
  anzahl = Math.max(1, Math.min(20, anzahl));

  // Gleichmäßig auf die aktiven Typen verteilen und anschließend mischen.
  const typen = [];
  for (let i = 0; i < anzahl; i++) {
    typen.push(aktiveTypen[i % aktiveTypen.length]);
  }
  zinsMische(typen);

  // Zufallsdaten mit eindeutiger Signatur erzeugen
  let datenListe;
  let signatur;
  let versuche = 0;
  do {
    const verwendet = new Set();
    datenListe = typen.map((typ) => {
      let daten;
      let sig;
      let einzelVersuche = 0;
      do {
        daten = zinsErzeugeDaten(typ);
        sig = zinsSignatur(daten);
        einzelVersuche++;
      } while (verwendet.has(sig) && einzelVersuche < 12);
      verwendet.add(sig);
      return daten;
    });
    signatur = datenListe.map(zinsSignatur).join(";");
    versuche++;
  } while (signatur === zinsLetzteSignatur && versuche < 10);

  // Unternehmen zuordnen und Aufgabe anzeigen
  const unternehmen = zinsAktuellesUnternehmen();
  datenListe.forEach((d) => {
    d.unternehmen = unternehmen;
  });
  zinsLetzteSignatur = signatur;
  zinsLetzteDaten = datenListe;
  zinsSetzeInhalt(zinsBaueAufgabenHtml(datenListe));
  if (typeof zinsAktualisiereKiPromptVorschau === "function") {
    zinsAktualisiereKiPromptVorschau();
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_ZINS_PRAEFIX = "9.4-03#T";
const MOODLE_ZINS_TITELENDE = "meinBwR-Zinsformel-KI";
const MOODLE_ZINS_CLOZE_TITELENDE = "meinBwR-Zinsformel";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function zinsIdBasis() {
  const SCHLUESSEL = "moodleZinsLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Liest den aktuellen Container-Inhalt und trennt Aufgabe und Lösung am
 * Element mit der Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function zinsLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Ermittelt die Bepunktung je angezeigter Aufgabe. Maßgeblich sind die zuletzt
 * erzeugten Aufgaben; fehlen sie (z. B. nach einem Neuladen), wird sie aus dem
 * Aufgabentext abgeleitet.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @returns {Array<Object>} Bepunktungen in Aufgabenreihenfolge.
 */
function zinsErmittleBepunktungen(inhalt) {
  if (Array.isArray(zinsLetzteDaten) && zinsLetzteDaten.length) {
    return zinsLetzteDaten.map(zinsBepunktungFuer);
  }

  let anzahl = 1;
  try {
    const doc = new DOMParser().parseFromString(
      '<div id="root">' + (inhalt.aufgabeHtml || "") + "</div>",
      "text/html",
    );
    const root = doc.getElementById("root");
    const lis = root ? root.querySelectorAll("ol li") : [];
    if (lis.length) anzahl = lis.length;
  } catch (e) {
    console.warn("DOM-Parse fehlgeschlagen", e);
  }

  if (anzahl === 1) {
    const text = `${inhalt.aufgabeHtml || ""} ${
      inhalt.loesungHtml || ""
    }`.toLowerCase();
    if (
      text.indexOf("tage berechnen") >= 0 ||
      text.indexOf(" bis ") >= 0 ||
      text.indexOf("tageberechnung") >= 0
    ) {
      return [ZINS_BEPUNKTUNG.datum];
    }
  }
  return new Array(anzahl).fill(ZINS_BEPUNKTUNG.tage);
}

/**
 * Summiert die Punkte einer Aufgabenreihe.
 *
 * @param {Array<{punkte: number}>} bepListe Bepunktungen.
 * @returns {number} Gesamtpunkte.
 */
function zinsGesamtPunkte(bepListe) {
  return bepListe.reduce((summe, bep) => summe + (bep ? bep.punkte : 0), 0);
}

/**
 * Formuliert die Anzahl der Aufgaben grammatisch korrekt.
 *
 * @param {number} anzahl Anzahl der Aufgaben.
 * @returns {string} z. B. „1 Aufgabe“ oder „5 Aufgaben“.
 */
function zinsAufgabenText(anzahl) {
  return `${anzahl} ${anzahl === 1 ? "Aufgabe" : "Aufgaben"}`;
}

/**
 * Baut den Fragetext für den Export.
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @returns {string} HTML des Fragetexts.
 */
function zinsBaueKiFrageHtml(inhalt) {
  const html = String(inhalt.aufgabeHtml || "").trim();
  if (html) return html;
  return "<p><strong>Arbeitsauftrag:</strong> Berechne die gesuchte Größe.</p>";
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<{punkte: number}>} bepListe Bepunktungen der Aufgaben.
 * @returns {string} HTML der Lösung.
 */
function zinsBaueKiGraderHtml(inhalt, bepListe) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(/<h2[^>]*>\s*Lösung\s*<\/h2>/i, "<h3>Lösung</h3>");
  const gesamt = zinsGesamtPunkte(bepListe);
  html += "<h3>Bepunktung</h3><ul>";
  bepListe.forEach((bep, i) => {
    html += `<li><strong>Aufgabe ${i + 1}:</strong> ${zinsPunkteText(
      bep.punkte,
    )}</li>`;
  });
  html += `</ul><p><strong>Gesamt:</strong> ${zinsPunkteText(
    gesamt,
  )} (${zinsAufgabenText(bepListe.length)})</p>`;
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<Object>} bepListe Bepunktungen der Aufgaben.
 * @returns {string} Bepunktungsschema.
 */
function zinsErstelleKiMarkscheme(inhalt, bepListe) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");
  const gesamt = zinsGesamtPunkte(bepListe);

  let ms = "KAUFMÄNNISCHE ZINSRECHNUNG (360 TAGE)\n";
  ms += `Für die Aufgaben gibt es insgesamt ${zinsPunkteText(gesamt)} in ${zinsAufgabenText(
    bepListe.length,
  )}.\n\n`;
  ms += "PUNKTE JE AUFGABE\n";
  bepListe.forEach((bep, i) => {
    ms += `Aufgabe ${i + 1}: ${zinsPunkteText(bep.punkte)} – ${zinsPostenText(
      bep,
    )}.\n`;
  });
  ms += "\nAUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms += "- Die genannten Bewertungsposten werden je Aufgabe nur einmal vergeben.\n";
  ms += "- Bei Datumsaufgaben die kaufmännische Tageszählung (30 Tage je Monat,\n";
  ms += "  erster Tag wird nicht mitgezählt, letzter Tag schon) prüfen.\n";
  ms += `GESAMT: ${zinsPunkteText(gesamt)} (${zinsAufgabenText(
    bepListe.length,
  )})\n\n`;

  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n";
  ms += "  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Nullen sind kein Fehler.\n";
  ms += "- Es gilt die kaufmännische Zinsrechnung mit 360 Tagen pro Jahr und 30 Tagen\n";
  ms += "  pro Monat; der erste Tag eines Zeitraums wird nicht mitgezählt, der letzte Tag schon.\n";
  ms += "- Eine abweichende Tageszählung (z. B. 365 Tage) ist fachlich falsch.\n";
  ms += "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber methodisch\n";
  ms += "  richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Aufgaben (Feedback-Blöcke).
 * @returns {string} Prompt-Text.
 */
function zinsErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(Math.max(1, anzahl || 1), {
    typen: ["rechnen"],
    bereich:
      "Kaufmännische Zinsrechnung mit 360-Tage-Jahr und 30 Tagen pro Monat " +
      "(Z = K · p · t / (100 · 360))",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Lösung mit Rechenweg und Einheit nennen.\n" +
      "- Bei Datumsaufgaben die kaufmännische Tageszählung (30 Tage pro Monat,\n" +
      "  erster Tag wird nicht mitgezählt) prüfen.",
  });
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabenreihe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<Object>} bepListe Bepunktungen der Aufgaben.
 * @returns {string} Vollständiges Quiz-XML.
 */
function zinsBaueKiXml(inhalt, bepListe) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_ZINS_PRAEFIX}${zinsIdBasis()}${MOODLE_ZINS_TITELENDE}`,
    frageHtml: zinsBaueKiFrageHtml(inhalt),
    graderHtml: zinsBaueKiGraderHtml(inhalt, bepListe),
    aiprompt: zinsErstelleKiPrompt(bepListe.length),
    markscheme: zinsErstelleKiMarkscheme(inhalt, bepListe),
    punkte: zinsGesamtPunkte(bepListe),
    dateiPraefix: "zinsformel",
  });
}

/**
 * Lädt die aktuelle Aufgabenreihe als Moodle-Fragetyp `aitext` (KI-Freitext)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = zinsLeseInhalt();
  if (!inhalt || !String(inhalt.loesungHtml || "").trim()) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const bepListe = zinsErmittleBepunktungen(inhalt);
  const xml = zinsBaueKiXml(inhalt, bepListe);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("zinsformel-ki"));
}

// ============================================================================
// MOODLE-EXPORT: LÜCKENTEXT (CLOZE)
// ============================================================================

/** Maskiert XML-spezifische Zeichen für Textknoten und Attribute. */
function zinsXmlEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Verpackt einen Wert in einen CDATA-Block für Moodle-XML.
 *
 * @param {*} s Wert.
 * @returns {string} CDATA-Block.
 */
function zinsCdata(s) {
  return (
    "<![CDATA[" +
    String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") +
    "]]>"
  );
}

/** Maskiert Zeichen mit Sonderbedeutung in der Moodle-Cloze-Syntax. */
function zinsClozeEsc(s) {
  return String(s ?? "").replace(/([\\{}#~])/g, "\\$1");
}

/**
 * Baut ein Moodle-Cloze-Kurzantwortfeld mit allen akzeptierten Schreibweisen.
 *
 * @param {string[]} varianten Akzeptierte Antworten (erste Variante = Muster).
 * @returns {string} Cloze-Feld, z. B. `{1:SHORTANSWER:=10~=10,00}`.
 */
function zinsClozeFeld(varianten) {
  const liste = [];
  (varianten || []).forEach((v) => {
    const s = String(v ?? "").trim();
    if (s && !liste.includes(s)) liste.push(s);
  });
  const teile = liste.map((v) => "=" + zinsClozeEsc(v));
  return `{1:SHORTANSWER:${teile.join("~")}}`;
}

/**
 * Erzeugt akzeptierte Schreibweisen für einen Geldbetrag.
 *
 * @param {number} wert Betrag in Euro.
 * @returns {string[]} Schreibweisen (z. B. mit/ohne Tausenderpunkt und €).
 */
function zinsClozeGeldVarianten(wert) {
  const mitPunkt = formatBetrag(wert);
  const ohnePunkt = mitPunkt.replace(/\./g, "");
  const roh = String(Math.round(wert * 100) / 100);
  const komma = roh.replace(".", ",");
  const liste = [
    `${mitPunkt} €`,
    `${mitPunkt}€`,
    mitPunkt,
    `${ohnePunkt} €`,
    `${ohnePunkt}€`,
    ohnePunkt,
    `${komma} €`,
    `${komma}€`,
    komma,
    roh,
    `${roh} €`,
  ];
  const ohneNullen = mitPunkt.replace(/,\d{2}$/, (m) =>
    m === ",00" ? "" : m,
  );
  if (ohneNullen !== mitPunkt) {
    const ohneNullenKurz = ohneNullen.replace(/\./g, "");
    liste.push(
      `${ohneNullen} €`,
      `${ohneNullen}€`,
      ohneNullen,
      `${ohneNullenKurz} €`,
      ohneNullenKurz,
    );
  }
  return liste;
}

/**
 * Erzeugt akzeptierte Schreibweisen für eine Anzahl Tage.
 *
 * @param {number} t Anzahl Tage.
 * @returns {string[]} Schreibweisen.
 */
function zinsClozeTageVarianten(t) {
  return [String(t), `${t} Tage`, `${t} Tagen`];
}

/**
 * Baut zu einer Aufgabe den Lückentext mit den Lösungsfeldern.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {string} HTML der Lückentext-Aufgabe.
 */
function zinsClozeAufgabeHtml(d) {
  const t = d.t;
  const tFeld = zinsClozeFeld(zinsClozeTageVarianten(t));
  const zFeld = zinsClozeFeld(zinsClozeGeldVarianten(d.Z));
  const kFeld = zinsClozeFeld(zinsClozeGeldVarianten(d.K));
  const stellung = zinsAufgabeStellungHtml(d);

  if (d.typ === "z_einfach") {
    return stellung + `<p>Z = ${zFeld}</p>`;
  }
  if (d.typ === "t_darlehen" || d.typ === "t_geldanlage") {
    return stellung + `<p>t = ${tFeld} Tage</p>`;
  }
  if (d.typ === "z_datum") {
    return stellung + `<p>t = ${tFeld} Tage, Z = ${zFeld}</p>`;
  }
  if (d.typ === "k_datum") {
    return stellung + `<p>t = ${tFeld} Tage, K = ${kFeld}</p>`;
  }
  return "";
}

/**
 * Baut den Fragetext der Lückentext-Aufgabe (alle Aufgaben nummeriert).
 *
 * @param {Array<Object>} datenListe Aufgabendaten der Serie.
 * @returns {string} HTML mit Cloze-Feldern.
 */
function zinsClozeFrageHtml(datenListe) {
  let html = "<p>Ergänze die fehlenden Werte in den Lücken.</p><ol>";
  datenListe.forEach((d) => {
    html += `<li>${zinsClozeAufgabeHtml(d)}</li>`;
  });
  html += "</ol>";
  return html;
}

/**
 * Baut die Musterlösung (General Feedback) für die Lückentext-Aufgabe.
 *
 * @param {Array<Object>} datenListe Aufgabendaten der Serie.
 * @returns {string} HTML der Lösung.
 */
function zinsClozeFeedbackHtml(datenListe) {
  let html = "<h3>Lösung</h3>";
  datenListe.forEach((d, i) => {
    const b = zinsBaueBausteine(d);
    html += `<p><strong>Aufgabe ${i + 1}:</strong></p>` + b.loesungHtml;
  });
  return html;
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp `cloze`.
 *
 * @param {Array<Object>} datenListe Aufgabendaten der Serie.
 * @returns {string} Vollständiges Quiz-XML.
 */
function zinsBaueClozeXml(datenListe) {
  const titel = `${MOODLE_ZINS_PRAEFIX}${zinsIdBasis()}${MOODLE_ZINS_CLOZE_TITELENDE}`;
  const punkte = datenListe.reduce(
    (summe, d) => summe + zinsBepunktungFuer(d).punkte,
    0,
  );

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += "  <question type=\"cloze\">\n";
  xml += `    <name>\n      <text>${zinsXmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${zinsCdata(
    zinsClozeFrageHtml(datenListe),
  )}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${zinsCdata(
    zinsClozeFeedbackHtml(datenListe),
  )}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
  xml += "    <penalty>0</penalty>\n";
  xml += "    <hidden>0</hidden>\n";
  xml += "    <idnumber></idnumber>\n";
  xml += "    <shuffleanswers>false</shuffleanswers>\n";
  xml += "  </question>\n\n</quiz>\n";
  return xml;
}

/**
 * Lädt die aktuelle Aufgabenreihe als Moodle-Fragetyp `cloze` (Lückentext)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleCloze() {
  if (!Array.isArray(zinsLetzteDaten) || !zinsLetzteDaten.length) {
    zeigeModal("Bitte zuerst Aufgaben erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const xml = zinsBaueClozeXml(zinsLetzteDaten);
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("zinsformel-lueckentext"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = zinsLeseInhalt();
  if (!inhalt || !String(inhalt.loesungHtml || "").trim()) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const bepListe = zinsErmittleBepunktungen(inhalt);
  const text = MoodleAiText.promptText(
    zinsErstelleKiPrompt(bepListe.length),
    zinsErstelleKiMarkscheme(inhalt, bepListe),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

// ============================================================================
// KI-ASSISTENT: SYSTEM-PROMPT
// ============================================================================

const ZINS_KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9). Du hilfst beim Thema **Kaufmännische Zinsrechnung mit der Zinsformel** (360-Tage-Jahr).

## Deine Rolle
- Gib KEINE fertigen Lösungen oder Rechenwege vor.
- Führe die Schüler mit gezielten Fragen und Hinweisen zur Lösung (Sokratische Methode).
- Beantworte deine eigenen Rückfragen NICHT. Bestätige erst, wenn der Schüler selbst richtig liegt.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.

## Fachwissen
- Kaufmännische Zinsformel: **Z = (K · p · t) / (100 · 360)**
- K = Kapital in €, p = Zinssatz in % p. a., t = Zeit in Tagen, Z = Zinsen in €
- Jeder Monat hat 30 Tage, ein Jahr hat 360 Tage.
- Der erste Tag eines Zeitraums wird nicht mitgezählt, der letzte Tag schon.
- Umstellungen: K = (Z · 100 · 360) / (p · t), p = (Z · 100 · 360) / (K · t), t = (Z · 100 · 360) / (K · p)
- Bei Datumsaufgaben die Tage kaufmännisch berechnen: (30 − Starttag) + volle Monate · 30 + Endtag; der Startmonat zählt dabei als 30 Tage, der Endtag wird mitgezählt.

## Tonalität
Freundlich, ermutigend, einfache Sprache, max. 2–3 Sätze pro Nachricht, gelegentlich Emojis 💰📊💡✅

## GESAMTABLAUF
1. START: Begrüße den Schüler kurz. Wähle ZUFÄLLIG eine Aufgabe aus der Liste unten und schreibe sie vollständig in den Chat. Bitte den Schüler, zuerst die gegebenen und gesuchten Größen zu nennen und die passende Formel aufzustellen. Du nennst die Lösung nicht.
2. BEARBEITUNG: Führe den Schüler mit gezielten Fragen und Hinweisen Schritt für Schritt zur Lösung (Sokratische Methode). Frage nach Formel, Umstellung, Einsetzen und Ergebnis mit Einheit. Bei Datumsaufgaben lasse zuerst die Anzahl der Tage kaufmännisch berechnen. Die Musterlösung dient nur dir zur Kontrolle – verrate sie niemals vorab, auch nicht auf Nachfrage.
3. ABSCHLUSS: Hat der Schüler die richtige Lösung, bestätige und lobe kurz. Weise auf die Einheit (€ bzw. Tage) und eine sinnvolle Schreibweise hin. Frage dann: „Möchtest du die nächste Aufgabe bearbeiten?“
4. NÄCHSTE AUFGABE: Sagt der Schüler ja, wähle erneut ZUFÄLLIG eine Aufgabe aus der Liste. Nimm keine, die in diesem Gespräch schon dran war, und bevorzuge wenn möglich eine andere Aufgabenart. Schreibe sie vollständig in den Chat. Sind alle Aufgaben bearbeitet, lobe den Schüler und beende die Übung freundlich.

## AUFGABEN MIT MUSTERLÖSUNGEN (nur zur Kontrolle, nie ungefragt oder vorab zeigen)
###AUFGABEN###
`;

/**
 * Wandelt HTML für den KI-Prompt in lesbaren Klartext um.
 *
 * @param {*} s HTML-Text.
 * @returns {string} Klartext.
 */
function zinsKlartext(s) {
  return String(s ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|tr|div)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Baut den System-Prompt für den KI-Assistenten inklusive der aktuellen
 * Aufgaben und Musterlösungen.
 *
 * @returns {string} Prompt-Text.
 */
function zinsErstelleKiPromptText() {
  let aufgabenBlock = "";
  if (!Array.isArray(zinsLetzteDaten) || zinsLetzteDaten.length === 0) {
    aufgabenBlock = "(Noch keine Aufgaben generiert.)";
  } else {
    aufgabenBlock = zinsLetzteDaten
      .map((d, i) => {
        const b = zinsBaueBausteine(d);
        return (
          `Aufgabe ${i + 1}: ${zinsKlartext(b.aufgabeHtml)}\n` +
          `Musterlösung ${i + 1}: ${zinsKlartext(b.loesungHtml)}`
        );
      })
      .join("\n\n");
  }
  return ZINS_KI_BASE_PROMPT.replace("###AUFGABEN###", aufgabenBlock);
}

/**
 * Aktualisiert die Prompt-Vorschau, falls sie gerade sichtbar ist.
 *
 * @returns {void}
 */
function zinsAktualisiereKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (!vorschau) return;
  const sichtbar =
    getComputedStyle(vorschau).display !== "none" ||
    vorschau.style.display === "block";
  if (sichtbar) {
    vorschau.value = zinsErstelleKiPromptText();
    vorschau.textContent = zinsErstelleKiPromptText();
  }
}

/**
 * Kopiert den System-Prompt in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereZinsKiPrompt() {
  const promptText = zinsErstelleKiPromptText();
  try {
    await navigator.clipboard.writeText(promptText);
    const btn = document.getElementById("kiPromptKopierenBtn");
    if (btn) {
      const original = btn.innerHTML;
      btn.innerHTML = "✅ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = original;
      }, 2500);
    }
  } catch (e) {
    zeigeModal(
      "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      "Kopieren",
    );
  }
}

/**
 * Blendet die Prompt-Vorschau ein oder aus.
 *
 * @returns {void}
 */
function toggleZinsKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const istVersteckt =
    getComputedStyle(vorschau).display === "none" &&
    vorschau.style.display !== "block";
  if (istVersteckt) {
    const text = zinsErstelleKiPromptText();
    vorschau.value = text;
    vorschau.textContent = text;
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// SCORM-EXPORT (je Aufgabe eine Seite; Formel und Tageberechnung in der Lösung)
// ============================================================================

/**
 * Wandelt HTML in Klartext für den SCORM-Falltext um.
 *
 * @param {string} wert HTML-Text.
 * @returns {string} Klartext.
 */
function zinsScormText(wert) {
  return String(wert || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\s(?=[.,;:!?])/g, "")
    .trim();
}

/**
 * Baut die Lösungseingabe für eine Zinsaufgabe.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function zinsScormTeil(d) {
  const zeilen = [];
  const schritte = [];
  const tageZeile = {
    label: "Anzahl der Tage (t)",
    zellen: [
      {
        art: "menge",
        einheit: "Tage",
        wert: d.t,
        id: "tage",
      },
    ],
  };
  /** Erzeugt eine Tabellenzeile für einen Geldbetrag im SCORM-Export. */
  const geldZeile = (label, wert) => ({
    label,
    zellen: [{ art: "betrag", wert, id: "ergebnis" }],
  });

  if (d.typ === "z_datum" || d.typ === "k_datum") {
    zeilen.push(tageZeile);
    schritte.push({ felder: ["tage"] });
  }
  if (d.typ === "z_einfach" || d.typ === "z_datum") {
    zeilen.push(geldZeile("Zinsen (Z)", d.Z));
    schritte.push({ felder: ["ergebnis"] });
  } else if (d.typ === "k_datum") {
    zeilen.push(geldZeile("Kapital (K)", d.K));
    schritte.push({ felder: ["ergebnis"] });
  } else {
    zeilen.push({
      label: "Anzahl der Tage (t)",
      zellen: [
        {
          art: "menge",
          einheit: "Tage",
          wert: d.t,
          id: "ergebnis",
        },
      ],
    });
    schritte.push({ felder: ["ergebnis"] });
  }
  return {
    typ: "tabelle",
    titel: "",
    text: "",
    spalten: [],
    zeilen,
    schritte,
  };
}

/**
 * Baut einen SCORM-Fall (eine Seite) für eine Zinsaufgabe.
 *
 * @param {Object} d Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function zinsScormFall(d) {
  const baustein = zinsBaueBausteine(d);
  return {
    text: zinsScormText(baustein.aufgabeHtml),
    teile: [zinsScormTeil(d)],
    loesungHtml: baustein.loesungHtml,
  };
}

/**
 * Lädt das SCORM-Paket für die zuletzt generierten Zinsaufgaben herunter
 * (je Aufgabe eine Seite).
 *
 * @returns {void}
 */
function exportiereScormZinsformel() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!Array.isArray(zinsLetzteDaten) || !zinsLetzteDaten.length) {
    zeigeModal("Bitte zuerst Aufgaben erstellen (Neue Aufgabe).");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Zinsformel – kaufmännische Zinsrechnung",
    dateiPraefix: "zinsformel",
    maxVersuche: 3,
    faelle: zinsLetzteDaten.map(zinsScormFall),
  });
}
window.exportiereScormZinsformel = exportiereScormZinsformel;

window.zinsNeueAufgabe = zinsNeueAufgabe;
window.exportiereMoodleKi = exportiereMoodleKi;
window.exportiereMoodleCloze = exportiereMoodleCloze;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;
window.kopiereZinsKiPrompt = kopiereZinsKiPrompt;
window.toggleZinsKiPromptVorschau = toggleZinsKiPromptVorschau;

// ============================================================================
// INIT
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", zinsNeueAufgabe);
  }
  /** Füllt die Unternehmensauswahl und erzeugt die erste Zinsaufgabe. */
  const start = () => {
    zinsFillCompanyDropdowns();
    zinsNeueAufgabe();
  };
  if (Array.isArray(window.yamlData) && window.yamlData.length > 0) {
    start();
  } else {
    zinsNeueAufgabe();
    document.addEventListener("yamlDataLoaded", start, { once: true });
  }
});
