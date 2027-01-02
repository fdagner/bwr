"use strict";
/**
 * @file Aufgaben-Generator Organigramm (LB 9.1).
 */
// ============================================================================
// Company from data/unternehmen.yml (or localStorage). Die Spitze des Organigramms
// richtet sich nach der Rechtsform (Inhaber/-in, Gesellschafter →
// Geschäftsführer/-in, Hauptversammlung → Aufsichtsrat → Vorstand …).
// ============================================================================

const VORNAMEN = [
  "Anna",
  "Lukas",
  "Sarah",
  "Max",
  "Lena",
  "Ahmet",
  "Marie",
  "Tom",
  "Julia",
  "Tim",
  "Laura",
  "Simon",
  "Sophie",
  "Felix",
  "Emma",
  "Paul",
  "Hannah",
  "Elias",
  "Mia",
  "Noah",
  "Clara",
  "Ben",
  "Lea",
  "Jan",
  "Katharina",
  "Stefan",
  "Medina",
  "Markus",
  "Eren",
  "Ali",
];
const NACHNAMEN = [
  "Konrad",
  "Schmidt",
  "Weber",
  "Bauer",
  "Müller",
  "Wagner",
  "Fischer",
  "Becker",
  "Yilmaz",
  "Trung",
  "Richter",
  "Kaya",
  "Popescu",
  "Schneider",
  "Keller",
  "Vogel",
  "Holomir",
  "Maier",
  "Lang",
  "Krüger",
  "Baumann",
  "Roth",
  "Winter",
  "Ziegler",
  "Yilmaz",
  "Khan",
  "Gruber",
  "Berger",
];

const ABTEILUNGEN = [
  { name: "Verwaltung", team: "Verwaltungsteam" },
  { name: "Einkauf", team: "Einkaufsteam" },
  { name: "Verkauf", team: "Verkaufsteam" },
  { name: "Produktion", team: "Produktionsteam" },
  { name: "Marketing", team: "Marketingteam" },
  { name: "Personal", team: "Personalteam" },
  { name: "Logistik", team: "Logistikteam" },
  { name: "Rechnungswesen", team: "Buchhaltung" },
];
const STAB_TITEL = [
  ["Stabsstelle", "Recht"],
  ["Stabsstelle", "Controlling"],
  ["Stabsstelle", "Qualität"],
  ["Stabsstelle", "Datenschutz"],
];

const FARBSCHEMEN = {
  weiss: {
    0: ["#ffffff", "#000000"],
    1: ["#ffffff", "#000000"],
    2: ["#ffffff", "#000000"],
    produkt: ["#ffffff", "#000000"],
    stab: ["#eeeeee", "#000000"],
  },
  pastell: {
    0: ["#dbeafe", "#1e3a8a"],
    1: ["#dcfce7", "#14532d"],
    2: ["#fef9c3", "#713f12"],
    produkt: ["#fce7f3", "#831843"],
    stab: ["#f3f4f6", "#1f2937"],
  },
  retro: {
    0: ["#fde68a", "#1c1917"],
    1: ["#fdba74", "#1c1917"],
    2: ["#fca5a5", "#1c1917"],
    produkt: ["#c4b5fd", "#1c1917"],
    stab: ["#d6d3d1", "#1c1917"],
  },
  kontrast: {
    0: ["#1e3a8a", "#ffffff"],
    1: ["#166534", "#ffffff"],
    2: ["#7c2d12", "#ffffff"],
    produkt: ["#581c87", "#ffffff"],
    stab: ["#374151", "#ffffff"],
  },
};
/** Liefert die Farben (Füllung, Text) für eine Ebene aus dem gewählten Farbschema. */
const farbeEbene = (schema, key) =>
  (FARBSCHEMEN[schema] || FARBSCHEMEN.weiss)[key] || ["#ffffff", "#000000"];
// Eigene Symbolfarben, wo die Textfarbe des Farbschemas für alle Ebenen gleich
// (und damit zu dunkel/uneindeutig) wäre – z. B. Retro.
const SYMBOLFARBEN = {
  retro: {
    0: "#b45309",
    1: "#c2410c",
    2: "#b91c1c",
    produkt: "#6d28d9",
    stab: "#57534e",
  },
};
/** Bestimmt die Symbolfarbe für stilisierte Personensymbole, abhängig vom Farbschema. */
const symbolFarbeFuer = (schema, key, f, t) =>
  (SYMBOLFARBEN[schema] && SYMBOLFARBEN[schema][key]) ||
  (t === "#ffffff" ? f : t);

// Nur Platzhalter, falls weder localStorage noch data/unternehmen.yml Daten liefern
const FALLBACK_UNTERNEHMEN = [
  {
    unternehmen: {
      name: "Konrad Outdoor",
      rechtsform: "GmbH",
      branche: "Handel",
      inhaber: "Anna Konrad",
    },
  },
  {
    unternehmen: {
      name: "Fahrradhaus Berger",
      rechtsform: "e. K.",
      branche: "Handel",
      inhaber: "Thomas Berger",
    },
  },
];

const GX = 36,
  GY = 60,
  M = 24,
  ZH = 16;

/**
 * Liefert die Hierarchie über den Abteilungen passend zur Rechtsform.
 *
 * Der letzte Eintrag ist die Geschäftsleitung; sie erhält den Namen der Person.
 * Alle Ebenen darüber sind Organe (ohne Personennamen), z. B. Gesellschafter
 * oder Aufsichtsrat – analog zum hierarchischen Organigramm.
 *
 * @param {string} rechtsform
 * @returns {string[]}
 */
function spitzeFuerRechtsform(rechtsform) {
  const r = String(rechtsform ?? "")
    .toLowerCase()
    .replace(/[\s.]/g, "");
  if (r.startsWith("ag"))
    return ["Hauptversammlung", "Aufsichtsrat", "Vorstand"];
  if (r.startsWith("ev")) return ["Mitgliederversammlung", "Vorstand"];
  if (r.startsWith("kg") || r.includes("&co"))
    return ["Komplementäre", "Geschäftsführer/-in"];
  if (r.startsWith("ohg")) return ["Gesellschafter", "Geschäftsführer/-in"];
  if (r.includes("gmbh") || r.startsWith("ug"))
    return ["Gesellschafter", "Geschäftsführer/-in"];
  // Einzelunternehmen (e. K., e. Kfr., e. Kfm.) und Datensätze ohne Angabe
  return ["Inhaber/-in"];
}

let modell = null;

/** Kurzhelfer für document.getElementById. */
const $ = (id) => document.getElementById(id);
/** Wählt ein zufälliges Element aus einem Array aus. */
const zufall = (a) => a[Math.floor(Math.random() * a.length)];
/** Erstellt eine gemischte Kopie eines Arrays (Fisher-Yates). */
const mischen = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
/** Escaped HTML-Sonderzeichen für die sichere Ausgabe in SVG/HTML. */
const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Erzeugt einen Dateinamen für den exportierten Organigramm-Download. */
window.exportDateiname = function (format) {
  const d = new Date();
  /** Ergänzt eine Zahl auf zwei Stellen mit führender Null. */
  const pad = (n) => String(n).padStart(2, "0");
  const datum = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const firma = (modell && modell.firma ? modell.firma : "organigramm")
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9äöüÄÖÜß_\-]/g, "");
  return `${datum}-organigramm-${firma || "organigramm"}.${format}`;
};

/** Erzeugt einen zufälligen, noch nicht verwendeten Vor- und Nachnamen. */
function neuePerson(used) {
  let p;
  do {
    p = zufall(VORNAMEN) + " " + zufall(NACHNAMEN);
  } while (used.has(p));
  used.add(p);
  return p;
}


/** Füllt das Unternehmens-Auswahlfeld und wählt das eigene Unternehmen vor. */
function fuelleUnternehmenDropdown() {
  const sel = $("unternehmen");
  if (!sel) return;
  BwRCompanies.fuelleDropdown(sel, {
    wert: "index",
    sortierung: "none",
    platzhalter: false,
    dataset: false,
    meineFirma: false,
  });
  const mein = getMyCompany();
  const idx = yamlData.findIndex((c) => c.unternehmen.name === mein);
  sel.value = idx >= 0 ? idx : 0;
}

/** Sucht im Unternehmensdatensatz nach dem Inhaber bzw. der Geschäftsführung. */
function findeInhaber(datensatz) {
  const muster = /inhaber|gesch(ä|ae)ftsf(ü|ue)hr|^ceo$|^chef/i;
  /** Wandelt verschiedene Personenangaben in einen Namenstext um. */
  const lies = (v) => {
    if (typeof v === "string") return v.trim();
    if (Array.isArray(v)) return lies(v[0]);
    if (v && typeof v === "object") {
      const vor = v.vorname || v.vornamen,
        nach = v.nachname || v.name;
      return [vor, nach]
        .filter((x) => typeof x === "string")
        .join(" ")
        .trim();
    }
    return "";
  };
  /** Durchsucht das Objekt rekursiv nach einem passenden Namenfeld. */
  const suche = (o, tiefe) => {
    if (!o || typeof o !== "object" || tiefe > 3) return "";
    for (const [k, v] of Object.entries(o))
      if (muster.test(k)) {
        const r = lies(v);
        if (r) return r;
      }
    for (const v of Object.values(o)) {
      const r = suche(v, tiefe + 1);
      if (r) return r;
    }
    return "";
  };
  return suche(datensatz, 0);
}

// Modell erzeugen

const TIEFE_TEXTE = {
  normal: [
    "1 (Abteilungen)",
    "2 (Abteilungen und Teams)",
    "3 (zusätzlich Sachbearbeitung)",
  ],
  matrix: ["2 Produktbereiche", "3 Produktbereiche", "4 Produktbereiche"],
};

/** Passt die Beschriftungen der Tiefen-Auswahl an den gewählten Organigrammtyp an. */
function passeTiefeAn() {
  const matrix = $("typ").value === "matrix",
    t = TIEFE_TEXTE[matrix ? "matrix" : "normal"];
  [...$("tiefe").options].forEach((o, i) => {
    o.textContent = t[i];
  });
  document.querySelector('label[for="tiefe"]').textContent = matrix
    ? "Produktbereiche (Zeilen):"
    : "Ebenen unter der Geschäftsleitung:";
}

/** Erstellt das Organigramm-Modell aus den Formulareinstellungen und zeichnet es neu. */
function erstelleModell() {
  passeTiefeAn();
  const datensatz = yamlData[$("unternehmen").value] || yamlData[0];
  const u = datensatz.unternehmen;
  const typ = $("typ").value,
    n = +$("anzahl").value,
    tiefe = +$("tiefe").value,
    k = +$("personen").value;
  const used = new Set();
  let inhaber = findeInhaber(datensatz);
  $("inhaberHinweis").textContent = inhaber
    ? ""
    : "Im Datensatz wurde kein Inhaber gefunden. Für die Geschäftsleitung wurde ein Zufallsname eingesetzt, Sie können ihn unten ändern.";
  if (!inhaber) inhaber = neuePerson(used);
  used.add(inhaber);
  /** Erzeugt k zufällige Personennamen unter eindeutiger Verwendung. */
  const personen = () => Array.from({ length: k }, () => neuePerson(used));
  const namenIdx = Array.from({ length: k }, (_, i) => i + 1);
  const abt = mischen(ABTEILUNGEN).slice(0, n);

  // Spitze nach Rechtsform: letzte Ebene = Geschäftsleitung mit Person,
  // darüber die Organe (Gesellschafter, Aufsichtsrat, …) ohne Personennamen.
  const rollen = spitzeFuerRechtsform(u.rechtsform);
  const spitze = rollen.map((rolle, i) => {
    const leitung = i === rollen.length - 1;
    return {
      lines: leitung ? [rolle, inhaber] : [rolle],
      namen: leitung ? [1] : [],
    };
  });

  const ebenen = [
    abt.map((a) => ({
      lines: [a.name, "Leitung", neuePerson(used)],
      namen: [2],
    })),
  ];
  let produkte = [];
  if (typ === "matrix") {
    const buch = "ABCD";
    produkte = Array.from({ length: tiefe + 1 }, (_, r) => ({
      lines: [`Produktbereich ${buch[r]}`, "Leitung", neuePerson(used)],
      namen: [2],
    }));
    produkte.forEach((pb, r) =>
      ebenen.push(
        abt.map((a, i) => ({
          lines: [`Team ${buch[r]}${i + 1}`, ...personen()],
          namen: namenIdx,
        })),
      ),
    );
  }
  for (let e = 2; typ !== "matrix" && e <= tiefe; e++) {
    ebenen.push(
      abt.map((a, i) => {
        const titel =
          typ === "mehr"
            ? `Team ${i + 1}`
            : e === 2
              ? a.team
              : "Sachbearbeitung";
        return { lines: [titel, ...personen()], namen: namenIdx };
      }),
    );
  }
  const st = zufall(STAB_TITEL);
  modell = {
    typ,
    produkte,
    firma: `${u.name} ${u.rechtsform || ""}`.trim(),
    spitze,
    ebenen,
    stab: { lines: [...st, neuePerson(used)], namen: [2] },
  };
  $("firma").value = modell.firma;
  baueEditor();
  zeichne();
}

// Editor

/** Baut den Eingabe-Editor für alle Organigramm-Knoten auf. */
function baueEditor() {
  const el = $("editor");
  let orgaFeldNummer = 0;
  el.innerHTML = "";
  /** Erzeugt eine Editorzeile mit Titel und Eingabefeldern für die Zeilen eines Knotens. */
  const zeile = (titel, node) => {
    const d = document.createElement("div");
    d.className = "ao-zeile";
    const s = document.createElement("span");
    s.textContent = titel;
    d.appendChild(s);
    node.lines.forEach((t, k) => {
      const i = document.createElement("input");
      i.value = t;
      i.id = `orga-feld-${++orgaFeldNummer}`;
      i.name = i.id;
      i.setAttribute("aria-label", `${titel}, Zeile ${k + 1}`);
      i.addEventListener("input", () => {
        node.lines[k] = i.value;
        zeichne();
      });
      d.appendChild(i);
    });
    el.appendChild(d);
  };
  modell.spitze.forEach((nd, i) =>
    zeile(
      i === modell.spitze.length - 1 ? "Geschäftsleitung" : "Übergeordnet",
      nd,
    ),
  );
  modell.ebenen.forEach((eb, l) =>
    eb.forEach((nd, i) => zeile(`Ebene ${l + 1}, Stelle ${i + 1}`, nd)),
  );
  modell.produkte.forEach((nd, r) => zeile(`Produktbereich ${r + 1}`, nd));
  if ($("stab").checked) zeile("Stabsstelle", modell.stab);
}


/** Erzeugt die SVG-Verbindungslinien zwischen den Ebenen des Organigramms. */
function baueKanten(o) {
  const {
    typ,
    matrix,
    mitStab,
    yL,
    hL,
    S,
    E,
    n,
    cx,
    x0,
    trunkX,
    pX,
    ceoX,
    stabX,
    ln,
    pf,
    topW,
    colW,
    gy,
    gx,
  } = o;
  const leitung = S - 1; // Index der Geschäftsleitung (letzte Ebene der Spitze)
  let kanten = "";

  // Organe über der Geschäftsleitung (z. B. Gesellschafter → Geschäftsführer)
  const c0 = ceoX + topW / 2;
  for (let i = 0; i < leitung; i++)
    kanten += `<path d="M${c0} ${yL[i] + hL[i]}V${yL[i + 1]}" ${ln} ${pf}/>`;

  // Geschäftsleitung → Abteilungen
  const mid = yL[leitung] + hL[leitung] + gy / 2;
  kanten += `<path d="M${c0} ${yL[leitung] + hL[leitung]}V${mid}" ${ln}/><path d="M${cx(0)} ${mid}H${cx(n - 1)}" ${ln}/>`;
  for (let i = 0; i < n; i++)
    kanten += `<path d="M${cx(i)} ${mid}V${yL[S]}" ${ln} ${pf}/>`;

  if (matrix) {
    for (let i = 0; i < n; i++)
      for (let l = S; l < S + E - 1; l++)
        kanten += `<path d="M${cx(i)} ${yL[l] + hL[l]}V${yL[l + 1]}" ${ln} ${pf}/>`;
    let letzteMitte = 0;
    for (let l = S + 1; l < S + E; l++) {
      const my = yL[l] + hL[l] / 2;
      letzteMitte = my;
      kanten += `<path d="M${trunkX} ${my}H${pX}" ${ln} ${pf}/><path d="M${pX + colW} ${my}H${x0}" ${ln} ${pf}/>`;
      for (let i = 0; i < n - 1; i++)
        kanten += `<path d="M${x0 + i * (colW + gx) + colW} ${my}H${x0 + (i + 1) * (colW + gx)}" ${ln} ${pf}/>`;
    }
    kanten += `<path d="M${ceoX} ${yL[leitung] + hL[leitung] / 2}H${trunkX}V${letzteMitte}" ${ln}/>`;
  } else {
    for (let l = S + 1; l < S + E; l++) {
      for (let j = 0; j < n; j++) {
        const von =
          typ === "mehr"
            ? [Math.max(0, j - 1), Math.min(n - 1, j + 1)]
            : [j, j];
        for (let i = von[0]; i <= von[1]; i++)
          kanten += `<path d="M${cx(i)} ${yL[l - 1] + hL[l - 1]}L${cx(j)} ${yL[l]}" ${ln} ${pf}/>`;
      }
    }
  }
  if (mitStab)
    kanten += `<path d="M${ceoX + topW} ${yL[leitung] + hL[leitung] / 2}H${stabX}" ${ln}/>`;
  return kanten;
}

// Zeichnung (SVG)

/**
 * Zeichnet eine Reihe kleiner Personensymbole für ein stilisiertes
 * Organigramm.
 *
 * @param {number} centerX Mittelpunkt der Reihe (x).
 * @param {number} centerY Mittelpunkt der Reihe (y).
 * @param {number} maxW Verfügbare Breite.
 * @param {number} maxH Verfügbare Höhe.
 * @param {number} anzahl Anzahl der Personen.
 * @param {string} farbe Füllfarbe der Symbole.
 * @returns {string} SVG-Markup.
 */
function personenReihe(centerX, centerY, maxW, maxH, anzahl, farbe) {
  const n = Math.max(1, Math.round(anzahl) || 1);
  const basisW = 24;
  const basisH = 36;
  const gap = n > 2 ? 8 : 12;
  const maxSizeByWidth =
    (maxW - 12 - (n - 1) * gap) / (n * (basisW / basisH));
  const size = Math.max(16, Math.min(46, maxH - 14, maxSizeByWidth));
  const s = size / basisH;
  const symbolW = basisW * s;
  const gesamtW = n * symbolW + (n - 1) * gap;
  const startX = centerX - gesamtW / 2;
  const topY = centerY - size / 2;
  return Array.from({ length: n }, (_, i) => {
    const x = startX + i * (symbolW + gap);
    return (
      `<g transform="translate(${x} ${topY}) scale(${s})" fill="${farbe}">` +
      `<circle cx="12" cy="4.8" r="4"/>` +
      `<rect x="4.5" y="10" width="15" height="10.5" rx="4"/>` +
      `<rect x="8.5" y="10" width="7" height="14" rx="2.5"/>` +
      `<rect x="8.6" y="22" width="2.9" height="12" rx="1.45"/>` +
      `<rect x="12.5" y="22" width="2.9" height="12" rx="1.45"/>` +
      `</g>`
    );
  }).join("");
}

/** Erstellt das vollständige SVG-Markup für das aktuelle Organigramm. */
function baueSvg() {
  const typ = modell.typ,
    mitStab = $("stab").checked,
    mitTitel = $("titel").checked;
  const ohneLinien = !!$("keineLinien")?.checked; // nur Karten sichtbar: keine Pfeile/Linien
  const stilisiert = !!$("stilisiert")?.checked; // nur Spitze mit Namen, sonst Personensymbole
  const schema = $("farbschema")?.value || "weiss";
  // Im stilisierten Modus kleinere Symbole → kompaktere Abstände und Maße.
  const gx = stilisiert ? 20 : GX;
  const gy = stilisiert ? 38 : GY;
  const ICON_H = 44;
  const matrix = typ === "matrix",
    produkte = matrix ? modell.produkte : [];
  const spitze = modell.spitze,
    S = spitze.length,
    E = modell.ebenen.length,
    n = modell.ebenen[0].length;
  const leitung = S - 1; // letzte Ebene der Spitze = Geschäftsleitung

  const alle = [
    ...spitze,
    ...modell.ebenen.flat(),
    ...produkte,
    ...(mitStab ? [modell.stab] : []),
  ];
  /** Ermittelt die größte Zeilenlänge in einer Liste von Knoten. */
  const maxTextBreite = (nodes) =>
    Math.max(...nodes.flatMap((nd) => nd.lines.map((z) => z.length)));
  /** Berechnet die benötigte Breite einer Spalte aus der Textlänge. */
  const textBreite = (len) => Math.max(160, Math.ceil(len * 7.6) + 24);
  let topW, colW;
  if (stilisiert) {
    // Untere Ebenen zeigen nur Symbole: Spaltenbreite richtet sich nach der
    // größten Personenzahl, nicht nach den ausgeblendeten Bezeichnungen.
    const symbolNodes = [
      ...modell.ebenen.flat(),
      ...produkte,
      ...(mitStab ? [modell.stab] : []),
    ];
    const maxPersonen = Math.max(
      1,
      ...symbolNodes.map((nd) => (nd.namen || []).length),
    );
    colW = Math.max(80, maxPersonen * 20 + (maxPersonen - 1) * 8 + 12);
    topW = textBreite(maxTextBreite(spitze));
  } else {
    colW = textBreite(maxTextBreite(alle));
    topW = colW;
  }
  const hL = [
    ...spitze.map((nd) => Math.max(64, nd.lines.length * ZH + 24)),
    ...modell.ebenen.map((eb) =>
      stilisiert
        ? ICON_H
        : Math.max(
            64,
            Math.max(...eb.map((nd) => nd.lines.length)) * ZH + 24,
          ),
    ),
  ];
  if (mitStab && !stilisiert)
    hL[leitung] = Math.max(hL[leitung], modell.stab.lines.length * ZH + 24);

  const top = mitTitel ? 48 : M;
  const yL = [];
  let acc = top;
  hL.forEach((h, l) => {
    yL[l] = acc;
    acc += h + gy;
  });
  const hoehe = acc - gy + M;

  const pX = M + 36,
    trunkX = M + 10;
  const x0 = matrix ? pX + colW + gx : M;
  const gridW = n * colW + (n - 1) * gx;
  /** Liefert die x-Mittelposition der i-ten Abteilungsspalte. */
  const cx = (i) => x0 + i * (colW + gx) + colW / 2;
  const ceoX = Math.max(M, x0 + (gridW - topW) / 2),
    stabX = ceoX + topW + 50;
  const breite = Math.max(
    x0 + gridW + M,
    ceoX + topW + M,
    mitStab ? stabX + colW + M : 0,
  );

  const ln = 'fill="none" stroke="#000" stroke-width="1.5"';
  const pf = 'marker-end="url(#pfeil)"';
  /** Zeichnet eine rechteckige Box mit den beschrifteten Zeilen eines Knotens. */
  const box = (
    x,
    yy,
    h,
    lines,
    fuellung = "#fff",
    textfarbe = "#000",
    w = colW,
  ) => {
    const y0 = yy + h / 2 - ((lines.length - 1) * ZH) / 2 + 5;
    return (
      `<rect x="${x}" y="${yy}" width="${w}" height="${h}" fill="${fuellung}" stroke="#000" stroke-width="2"/>` +
      lines
        .map(
          (z, k) =>
            `<text x="${x + w / 2}" y="${y0 + k * ZH}" text-anchor="middle" fill="${textfarbe}"${k === 0 ? ' font-weight="bold"' : ""}>${esc(z)}</text>`,
        )
        .join("")
    );
  };

  let kanten = "";
  if (!ohneLinien)
    kanten = baueKanten({
      typ,
      matrix,
      mitStab,
      yL,
      hL,
      S,
      E,
      n,
      cx,
      x0,
      trunkX,
      pX,
      ceoX,
      stabX,
      ln,
      pf,
      topW,
      colW,
      gy,
      gx,
    });

  let boxen = "";
  spitze.forEach((nd, i) => {
    const [f, t] = farbeEbene(schema, 0);
    boxen += box(ceoX, yL[i], hL[i], nd.lines, f, t, topW);
  });
  modell.ebenen.forEach((eb, i) =>
    eb.forEach((nd, j) => {
      const lvl = Math.min(i + 1, 2);
      const [f, t] = farbeEbene(schema, lvl);
      if (stilisiert) {
        boxen += personenReihe(
          cx(j),
          yL[S + i] + hL[S + i] / 2,
          colW,
          hL[S + i],
          (nd.namen || []).length,
          symbolFarbeFuer(schema, lvl, f, t),
        );
      } else {
        boxen += box(cx(j) - colW / 2, yL[S + i], hL[S + i], nd.lines, f, t);
      }
    }),
  );
  produkte.forEach((nd, r) => {
    const [f, t] = farbeEbene(schema, "produkt");
    if (stilisiert) {
      boxen += personenReihe(
        pX + colW / 2,
        yL[r + S + 1] + hL[r + S + 1] / 2,
        colW,
        hL[r + S + 1],
        (nd.namen || []).length,
        symbolFarbeFuer(schema, "produkt", f, t),
      );
    } else {
      boxen += box(pX, yL[r + S + 1], hL[r + S + 1], nd.lines, f, t);
    }
  });
  if (mitStab) {
    const [f, t] = farbeEbene(schema, "stab");
    if (stilisiert) {
      boxen += personenReihe(
        stabX + colW / 2,
        yL[leitung] + hL[leitung] / 2,
        colW,
        ICON_H,
        (modell.stab.namen || []).length,
        symbolFarbeFuer(schema, "stab", f, t),
      );
    } else {
      boxen += box(stabX, yL[leitung], hL[leitung], modell.stab.lines, f, t);
    }
  }

  const titel = mitTitel
    ? `<text x="${M}" y="30" font-size="17" font-weight="bold">${esc(modell.firma)}</text>`
    : "";
  const defs = ohneLinien
    ? ""
    : '<defs><marker id="pfeil" markerWidth="10" markerHeight="8" refX="10" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 4L0 8z" fill="#000"/></marker></defs>';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}" font-family="Arial, Helvetica, sans-serif" font-size="13">` +
    `${defs}` +
    `<rect width="100%" height="100%" fill="#fff"/>${titel}${kanten}${boxen}</svg>`
  );
}

// Mermaid-Export (Blockdiagramm)

/** Maskiert Sonderzeichen für Mermaid-Knotenbeschriftungen. */
const mermaidText = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/#/g, "#35;")
    .replace(/"/g, "#quot;");

/**
 * Fügt die Beschriftungszeilen eines Knotens als echte Zeilenumbrüche
 * innerhalb des Mermaid-Labels zusammen (Folgezeilen mit `einzug` eingerückt).
 */
const mermaidLabel = (lines, einzug) =>
  lines.map(mermaidText).join(`\n${einzug}`);

/**
 * Erzeugt Mermaid-Code für das aktuelle Organigramm: Matrix als block-beta-Raster
 * ohne Pfeile und Farbangaben, die übrigen Typen als flowchart TB mit rechteckigen Blöcken.
 */
function baueMermaid() {
  if (!modell) return "";
  const mitStab = $("stab").checked,
    mitTitel = $("titel").checked,
    ohneLinien = !!$("keineLinien")?.checked,
    matrix = modell.typ === "matrix";
  const ids = new Map();
  const knoten = [];
  /** Registriert einen Knoten und gibt seine Mermaid-ID zurück. */
  const id = (nd) => {
    if (!ids.has(nd)) {
      const k = `N${ids.size + 1}`;
      ids.set(nd, k);
      if (!matrix)
        knoten.push(`  ${k}["${mermaidLabel(nd.lines, "  ")}"]`);
    }
    return ids.get(nd);
  };
  /** Gibt die block-beta-Deklaration eines Knotens zurück. */
  const block = (nd) => `${id(nd)}["${mermaidLabel(nd.lines, "    ")}"]`;
  const titel = mitTitel && modell.firma ? `title: ${JSON.stringify(modell.firma)}\n` : "";
  const frontmatter = `---\n${titel}config:\n  htmlLabels: false\n  flowchart:\n    htmlLabels: false\n---\n`;

  if (matrix) {
    const n = modell.ebenen[0].length,
      spalten = n + 1,
      zeilen = ["block-beta", `    columns ${spalten}`];
    /** Fügt eine mit Leerfeldern zentrierte Zeile hinzu. */
    const zentriert = (bloecke) => {
      const frei = spalten - bloecke.length,
        links = Math.floor(frei / 2);
      zeilen.push(
        "    " +
          [
            links > 0 ? `space:${links}` : "",
            ...bloecke,
            frei - links > 0 ? `space:${frei - links}` : "",
          ]
            .filter(Boolean)
            .join(" "),
      );
    };
    modell.spitze.forEach((nd, i) =>
      zentriert(
        i === modell.spitze.length - 1 && mitStab
          ? [block(nd), block(modell.stab)]
          : [block(nd)],
      ),
    );
    zeilen.push(`    space ${modell.ebenen[0].map(block).join(" ")}`);
    modell.produkte.forEach((nd, r) =>
      zeilen.push(
        `    ${[block(nd), ...modell.ebenen[r + 1].map(block)].join(" ")}`,
      ),
    );
    return `${frontmatter}${zeilen.join("\n")}\n`;
  }

  const kanten = [];
  /** Fügt eine Verbindung zwischen zwei Mermaid-IDs hinzu. */
  const verbinde = (von, nach, pfeil = "-->") =>
    kanten.push(`  ${von} ${pfeil} ${nach}`);

  [
    ...modell.spitze,
    ...modell.ebenen.flat(),
    ...modell.produkte,
    ...(mitStab ? [modell.stab] : []),
  ].forEach(id);

  if (!ohneLinien) {
    const S = modell.spitze.length,
      leitung = id(modell.spitze[S - 1]),
      n = modell.ebenen[0].length;
    for (let i = 0; i < S - 1; i++)
      verbinde(id(modell.spitze[i]), id(modell.spitze[i + 1]));
    modell.ebenen[0].forEach((nd) => verbinde(leitung, id(nd)));
    for (let l = 1; l < modell.ebenen.length; l++)
      for (let j = 0; j < n; j++) {
        const von =
          modell.typ === "mehr"
            ? [Math.max(0, j - 1), Math.min(n - 1, j + 1)]
            : [j, j];
        for (let i = von[0]; i <= von[1]; i++)
          verbinde(id(modell.ebenen[l - 1][i]), id(modell.ebenen[l][j]));
      }
    if (mitStab) verbinde(leitung, id(modell.stab), "---");
  }

  return `${frontmatter}flowchart TB\n${[...knoten, ...kanten].join("\n")}\n`;
}

/** Kopiert den Mermaid-Code des aktuellen Organigramms in die Zwischenablage. */
window.exportMermaidCustom = async function () {
  const ok = await kopiereText(baueMermaid());
  zeigeModal(
    ok
      ? "Mermaid-Code wurde in die Zwischenablage kopiert."
      : "Mermaid-Code konnte nicht kopiert werden.",
  );
};

/** Zeichnet das aktuelle Organigramm in den Container. */
function zeichne() {
  if (modell) $("Container").innerHTML = baueSvg();
}

// Start

/** Lädt die Unternehmen, registriert die Formularereignisse und erstellt das erste Organigramm. */
async function startOrganigramm() {
  await BwRCompanies.companiesReady();
  yamlData = yamlData.filter(
    (c) => c && c.unternehmen && c.unternehmen.name,
  );
  if (!yamlData.length) yamlData = [...FALLBACK_UNTERNEHMEN];
  yamlData.sort(
    (a, b) =>
      (a.unternehmen.branche || "").localeCompare(
        b.unternehmen.branche || "",
      ) || a.unternehmen.name.localeCompare(b.unternehmen.name),
  );
  fuelleUnternehmenDropdown();
  ["unternehmen", "typ", "anzahl", "tiefe", "personen"].forEach((id) =>
    $(id).addEventListener("change", erstelleModell),
  );
  ["stab", "titel"].forEach((id) =>
    $(id).addEventListener("change", () => {
      baueEditor();
      zeichne();
    }),
  );
  $("keineLinien").addEventListener("change", zeichne);
  $("stilisiert").addEventListener("change", zeichne);
  $("farbschema").addEventListener("change", zeichne);
  $("firma").addEventListener("input", () => {
    modell.firma = $("firma").value;
    zeichne();
  });
  erstelleModell();
}

(function () {
  if (typeof startOrganigramm === "function") {
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", startOrganigramm, {
        once: true,
      });
    else startOrganigramm();
  }
})();
