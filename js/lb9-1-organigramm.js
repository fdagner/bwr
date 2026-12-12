/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// Company from js/unternehmen.yml (or localStorage). Die Spitze des Organigramms
// richtet sich nach der Rechtsform (Inhaber/-in, Gesellschafter →
// Geschäftsführer/-in, Hauptversammlung → Aufsichtsrat → Vorstand …).
// Source-derived values; review when the underlying legal basis changes.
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

// Source-derived values; review when the underlying legal basis changes.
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
const farbeEbene = (schema, key) =>
  (FARBSCHEMEN[schema] || FARBSCHEMEN.weiss)[key] || ["#ffffff", "#000000"];

// Nur Platzhalter, falls weder localStorage noch js/unternehmen.yml Daten liefern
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

// Source-derived values; review when the underlying legal basis changes.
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

let yamlData = [];
let modell = null;

const $ = (id) => document.getElementById(id);
const zufall = (a) => a[Math.floor(Math.random() * a.length)];
const mischen = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Source-derived values; review when the underlying legal basis changes.
window.exportDateiname = function (format) {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const datum = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const firma = (modell && modell.firma ? modell.firma : "organigramm")
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9äöüÄÖÜß_\-]/g, "");
  return `${datum}-organigramm-${firma || "organigramm"}.${format}`;
};

/**
 * Implements neuePerson.
 *
 * @param {any} used
 * @returns {unknown}
 */
function neuePerson(used) {
  let p;
  do {
    p = zufall(VORNAMEN) + " " + zufall(NACHNAMEN);
  } while (used.has(p));
  used.add(p);
  return p;
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements getUserCompanies.
 *
 * @returns {unknown}
 */
function getUserCompanies() {
  try {
    return JSON.parse(localStorage.getItem("userCompanies")) || [];
  } catch (e) {
    return [];
  }
}

/**
 * Implements ladeUnternehmen.
 *
 * @returns {unknown}
 */
async function ladeUnternehmen() {
  let coreData = null;
  try {
    const antwort = await fetch("js/unternehmen.yml?v=" + Date.now());
    if (antwort.ok) coreData = jsyaml.load(await antwort.text());
    if (Array.isArray(coreData))
      localStorage.setItem("standardYamlData", JSON.stringify(coreData));
  } catch (e) {
    console.warn("Konnte unternehmen.yml nicht laden:", e);
  }
  if (!Array.isArray(coreData)) {
    try {
      coreData = JSON.parse(localStorage.getItem("standardYamlData") || "[]");
    } catch (e) {
      coreData = [];
    }
  }
  if (!Array.isArray(coreData)) coreData = [];

  let zusaetzliche = [];
  const uploadedJSON = localStorage.getItem("uploadedYamlCompanyData");
  if (uploadedJSON) {
    try {
      const uploaded = JSON.parse(uploadedJSON);
      zusaetzliche = uploaded.filter((u) => {
        const key =
          String(u?.unternehmen?.id ?? "") +
          "|" +
          String(u?.unternehmen?.name ?? "")
            .trim()
            .toLowerCase();
        return !(coreData || []).some(
          (c) =>
            String(c?.unternehmen?.id ?? "") +
              "|" +
              String(c?.unternehmen?.name ?? "")
                .trim()
                .toLowerCase() ===
            key,
        );
      });
      if (zusaetzliche.length === 0) {
        localStorage.removeItem("uploadedYamlCompanyData");
      } else if (zusaetzliche.length !== uploaded.length) {
        localStorage.setItem(
          "uploadedYamlCompanyData",
          JSON.stringify(zusaetzliche),
        );
      }
    } catch (e) {
      localStorage.removeItem("uploadedYamlCompanyData");
    }
  }

  yamlData = [...coreData, ...zusaetzliche, ...getUserCompanies()].filter(
    (c) => c && c.unternehmen && c.unternehmen.name,
  );
  if (!yamlData.length) yamlData = FALLBACK_UNTERNEHMEN;
  yamlData.sort(
    (a, b) =>
      (a.unternehmen.branche || "").localeCompare(
        b.unternehmen.branche || "",
      ) || a.unternehmen.name.localeCompare(b.unternehmen.name),
  );
}

/**
 * Implements fuelleUnternehmenDropdown.
 *
 * @returns {unknown}
 */
function fuelleUnternehmenDropdown() {
  const sel = $("unternehmen");
  sel.innerHTML = yamlData
    .map((c, i) => {
      const u = c.unternehmen;
      const text = u.branche
        ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`
        : `${u.name} ${u.rechtsform || ""}`;
      return `<option value="${i}">${esc(text.trim())}</option>`;
    })
    .join("");
  const mein = localStorage.getItem("myCompany");
  const idx = yamlData.findIndex((c) => c.unternehmen.name === mein);
  sel.value = idx >= 0 ? idx : 0;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements findeInhaber.
 *
 * @param {any} datensatz
 * @returns {unknown}
 */
function findeInhaber(datensatz) {
  const muster = /inhaber|gesch(ä|ae)ftsf(ü|ue)hr|^ceo$|^chef/i;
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

// Source-derived values; review when the underlying legal basis changes.
// Modell erzeugen

const TIEFE_TEXTE = {
  normal: [
    "1 (Abteilungen)",
    "2 (Abteilungen und Teams)",
    "3 (zusätzlich Sachbearbeitung)",
  ],
  matrix: ["2 Produktbereiche", "3 Produktbereiche", "4 Produktbereiche"],
};

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements passeTiefeAn.
 *
 * @returns {unknown}
 */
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

/**
 * Implements erstelleModell.
 *
 * @returns {unknown}
 */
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
    // Source-derived values; review when the underlying legal basis changes.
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

// Source-derived values; review when the underlying legal basis changes.
// Editor

/**
 * Implements baueEditor.
 *
 * @returns {unknown}
 */
function baueEditor() {
  const el = $("editor");
  let orgaFeldNummer = 0; // Source-derived values; review when the underlying legal basis changes.
  el.innerHTML = "";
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

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements baueKanten.
 *
 * @param {any} o
 * @returns {unknown}
 */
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
    W,
  } = o;
  const leitung = S - 1; // Index der Geschäftsleitung (letzte Ebene der Spitze)
  let kanten = "";

  // Organe über der Geschäftsleitung (z. B. Gesellschafter → Geschäftsführer)
  const c0 = ceoX + W / 2;
  for (let i = 0; i < leitung; i++)
    kanten += `<path d="M${c0} ${yL[i] + hL[i]}V${yL[i + 1]}" ${ln} ${pf}/>`;

  // Geschäftsleitung → Abteilungen
  const mid = yL[leitung] + hL[leitung] + GY / 2;
  kanten += `<path d="M${c0} ${yL[leitung] + hL[leitung]}V${mid}" ${ln}/><path d="M${cx(0)} ${mid}H${cx(n - 1)}" ${ln}/>`;
  for (let i = 0; i < n; i++)
    kanten += `<path d="M${cx(i)} ${mid}V${yL[S]}" ${ln} ${pf}/>`;

  if (matrix) {
    // Source-derived values; review when the underlying legal basis changes.
    for (let i = 0; i < n; i++)
      for (let l = S; l < S + E - 1; l++)
        kanten += `<path d="M${cx(i)} ${yL[l] + hL[l]}V${yL[l + 1]}" ${ln} ${pf}/>`;
    let letzteMitte = 0;
    for (let l = S + 1; l < S + E; l++) {
      const my = yL[l] + hL[l] / 2;
      letzteMitte = my;
      kanten += `<path d="M${trunkX} ${my}H${pX}" ${ln} ${pf}/><path d="M${pX + W} ${my}H${x0}" ${ln} ${pf}/>`;
      for (let i = 0; i < n - 1; i++)
        kanten += `<path d="M${x0 + i * (W + GX) + W} ${my}H${x0 + (i + 1) * (W + GX)}" ${ln} ${pf}/>`;
    }
    kanten += `<path d="M${ceoX} ${yL[leitung] + hL[leitung] / 2}H${trunkX}V${letzteMitte}" ${ln}/>`;
  } else {
    // Source-derived values; review when the underlying legal basis changes.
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
    kanten += `<path d="M${ceoX + W} ${yL[leitung] + hL[leitung] / 2}H${stabX}" ${ln}/>`;
  return kanten;
}

// Source-derived values; review when the underlying legal basis changes.
// Zeichnung (SVG)

/**
 * Implements baueSvg.
 *
 * @returns {unknown}
 */
function baueSvg() {
  const typ = modell.typ,
    mitStab = $("stab").checked,
    mitTitel = $("titel").checked;
  const ohneLinien = !!$("keineLinien")?.checked; // nur Karten sichtbar: keine Pfeile/Linien
  const schema = $("farbschema")?.value || "weiss";
  const matrix = typ === "matrix",
    produkte = matrix ? modell.produkte : [];
  const spitze = modell.spitze,
    S = spitze.length,
    E = modell.ebenen.length,
    n = modell.ebenen[0].length;
  const leitung = S - 1; // letzte Ebene der Spitze = Geschäftsleitung

  // Source-derived values; review when the underlying legal basis changes.
  const alle = [
    ...spitze,
    ...modell.ebenen.flat(),
    ...produkte,
    ...(mitStab ? [modell.stab] : []),
  ];
  const maxLen = Math.max(
    ...alle.flatMap((nd) => nd.lines.map((z) => z.length)),
  );
  const W = Math.max(160, Math.ceil(maxLen * 7.6) + 24);
  const hL = [
    ...spitze.map((nd) => Math.max(64, nd.lines.length * ZH + 24)),
    ...modell.ebenen.map((eb) =>
      Math.max(64, Math.max(...eb.map((nd) => nd.lines.length)) * ZH + 24),
    ),
  ];
  if (mitStab)
    hL[leitung] = Math.max(hL[leitung], modell.stab.lines.length * ZH + 24);

  const top = mitTitel ? 48 : M;
  const yL = [];
  let acc = top;
  hL.forEach((h, l) => {
    yL[l] = acc;
    acc += h + GY;
  });
  const hoehe = acc - GY + M;

  const pX = M + 36,
    trunkX = M + 10; // Source-derived values; review when the underlying legal basis changes.
  const x0 = matrix ? pX + W + GX : M;
  const gridW = n * W + (n - 1) * GX;
  const cx = (i) => x0 + i * (W + GX) + W / 2;
  const ceoX = x0 + (gridW - W) / 2,
    stabX = ceoX + W + 50;
  const breite = Math.max(x0 + gridW + M, mitStab ? stabX + W + M : 0);

  const ln = 'fill="none" stroke="#000" stroke-width="1.5"';
  const pf = 'marker-end="url(#pfeil)"';
  const box = (x, yy, h, lines, fuellung = "#fff", textfarbe = "#000") => {
    const y0 = yy + h / 2 - ((lines.length - 1) * ZH) / 2 + 5;
    return (
      `<rect x="${x}" y="${yy}" width="${W}" height="${h}" fill="${fuellung}" stroke="#000" stroke-width="2"/>` +
      lines
        .map(
          (z, k) =>
            `<text x="${x + W / 2}" y="${y0 + k * ZH}" text-anchor="middle" fill="${textfarbe}"${k === 0 ? ' font-weight="bold"' : ""}>${esc(z)}</text>`,
        )
        .join("")
    );
  };

  // Source-derived values; review when the underlying legal basis changes.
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
      W,
    });

  let boxen = "";
  spitze.forEach((nd, i) => {
    const [f, t] = farbeEbene(schema, 0);
    boxen += box(ceoX, yL[i], hL[i], nd.lines, f, t);
  });
  modell.ebenen.forEach((eb, i) =>
    eb.forEach((nd, j) => {
      const lvl = Math.min(i + 1, 2);
      const [f, t] = farbeEbene(schema, lvl);
      boxen += box(cx(j) - W / 2, yL[S + i], hL[S + i], nd.lines, f, t);
    }),
  );
  produkte.forEach((nd, r) => {
    const [f, t] = farbeEbene(schema, "produkt");
    boxen += box(pX, yL[r + S + 1], hL[r + S + 1], nd.lines, f, t);
  });
  if (mitStab) {
    const [f, t] = farbeEbene(schema, "stab");
    boxen += box(stabX, yL[leitung], hL[leitung], modell.stab.lines, f, t);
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

/**
 * Implements zeichne.
 *
 * @returns {unknown}
 */
function zeichne() {
  if (modell) $("Container").innerHTML = baueSvg();
}

// Source-derived values; review when the underlying legal basis changes.
// Start

/**
 * Implements startOrganigramm.
 *
 * @returns {unknown}
 */
async function startOrganigramm() {
  await ladeUnternehmen();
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
  $("farbschema").addEventListener("change", zeichne);
  $("firma").addEventListener("input", () => {
    modell.firma = $("firma").value;
    zeichne();
  });
  erstelleModell();
}

// Source-derived values; review when the underlying legal basis changes.
(function () {
  if (typeof startOrganigramm === "function") {
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", startOrganigramm, {
        once: true,
      });
    else startOrganigramm();
  }
})();
