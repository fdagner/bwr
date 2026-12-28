/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================
let kunde = "<i>[Modellunternehmen]</i>";
let letzteGenerierteGfListeEinkauf = []; // Source-derived values; review when the underlying legal basis changes.

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

const KV_BEPUNKTUNG = {
  einzel: {
    variante: "einzel",
    punkte: 4,
    aufgaben: [
      {
        titel: "Effektiven Zinssatz berechnen",
        punkte: 4,
        posten: [
          { label: "Auszahlungsbetrag", punkte: 1 },
          { label: "Zinsen in Euro", punkte: 1 },
          { label: "Kreditkosten", punkte: 1 },
          { label: "Effektiver Zinssatz", punkte: 1 },
        ],
      },
    ],
  },
  vergleich: {
    variante: "vergleich",
    punkte: 6,
    aufgaben: [
      {
        titel: "Effektiven Zinssatz für Angebot B berechnen",
        punkte: 4,
        posten: [
          { label: "Auszahlungsbetrag", punkte: 1 },
          { label: "Zinsen in Euro", punkte: 1 },
          { label: "Kreditkosten", punkte: 1 },
          { label: "Effektiver Zinssatz", punkte: 1 },
        ],
      },
      {
        titel: "Angebote vergleichen und entscheiden",
        punkte: 2,
        posten: [
          { label: "günstigeres Angebot mit effektivem Zinssatz", punkte: 1 },
          { label: "Begründung (Disagio und Auszahlungsbetrag)", punkte: 1 },
        ],
      },
    ],
  },
};

/** Bepunktung der aktuell angezeigten Aufgabe (wird beim Erzeugen gesetzt). */
let kvLetzteBepunktung = null;

/** Zuletzt erzeugte Aufgabendaten für den SCORM-Export. */
let letzteKreditvergleichDaten = null;

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „4 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function kvPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Listet die Einzelposten einer Aufgabe auf, z. B.
 * „Auszahlungsbetrag 1 Punkt, Zinsen in Euro 1 Punkt".
 *
 * @param {{posten: Array<{label: string, punkte: number}>}} aufgabe Aufgabe.
 * @returns {string} Aufzählung der Posten.
 */
function kvPostenText(aufgabe) {
  return aufgabe.posten
    .map((p) => `${p.label} ${kvPunkteText(p.punkte)}`)
    .join(", ");
}

/**
 * Baut den grauen Punkte-Tag (Badge) mit der Bepunktung für die Lösung – wie
 * auf der Seite „Sachanlagen".
 *
 * @param {{punkte: number, posten: Array<{label: string, punkte: number}>}} aufgabe
 *   Aufgabe mit Bepunktung.
 * @returns {string} HTML des Tags.
 */
function kvBepunktungTag(aufgabe) {
  return (
    '<div style="display:flex; align-items:center; gap:10px; margin:6px 0 10px;">' +
    `<span title="${kvPostenText(aufgabe)}" style="display:inline-block; ` +
    "padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; " +
    "font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; " +
    `white-space:nowrap;">${kvPunkteText(aufgabe.punkte)}</span></div>`
  );
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const S = {
  kartenGrid:
    "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px;margin:14px 0 20px;",
  karte:
    "border:2px solid #e625cc;border-radius:8px;padding:16px 18px;background-color: #f7e5f7;font-size:0.93em;font-family:inherit;",
  karteAufgabe:
    "border:2px solid #1565c0;border-radius:8px;padding:16px 18px;background:#f0f4ff;font-size:0.93em;font-family:inherit;",
  karteGuenstig:
    "border:2px solid #2e7d32;border-radius:8px;padding:16px 18px;background:#f1f8f1;font-size:0.93em;font-family:inherit;",
  loesungStack:
    "display:grid;grid-template-columns:1fr;gap:18px;margin:14px 0 20px;",
  lKarte:
    "border:1px solid #ccc;border-radius:6px;padding:16px 18px;background:#fff;font-size:0.93em;font-family:inherit;",
  lKarteTitel: "font-weight:700;font-size:1.05em;margin-bottom:10px;",
  karteTitel:
    "font-weight:700;font-size:1.05em;margin-bottom:10px;color:#1a237e;display:flex;align-items:center;gap:8px;flex-wrap:wrap;",
  badgeGuenstig:
    "font-size:0.72em;padding:2px 8px;border-radius:10px;font-weight:600;background:#2e7d32;color:#fff;",
  kalkTable:
    "width:100%;border-collapse:collapse;font-size:0.91em;margin-bottom:10px;",
  kalkErgebnisTd: "padding:2px 4px;font-weight:700;border-top:1px solid #bbb;",
  kalkErgebnisTdR:
    "padding:2px 4px;text-align:right;font-family:Courier New,monospace;white-space:nowrap;min-width:90px;font-weight:700;border-top:1px solid #bbb;",
  kalkNormalTd: "padding:2px 4px;",
  kalkNormalTdR:
    "padding:2px 4px;text-align:right;font-family:Courier New,monospace;white-space:nowrap;min-width:90px;",
  kalkPctTd:
    "padding:2px 4px;text-align:right;white-space:nowrap;min-width:58px;",
  kalkPctResultTd:
    "padding:2px 4px;text-align:right;white-space:nowrap;min-width:58px;font-weight:700;border-top:1px solid #bbb;",
  fazit:
    "margin-top:16px;padding:12px 16px;background:#fff8e1;border-left:4px solid #f9a825;border-radius:0 6px 6px 0;font-size:0.93em;line-height:1.7;",
  fazitViolett:
    "margin-top:8px;padding:12px 16px;background:#f9f0ff;border-left:4px solid #7b1fa2;border-radius:0 6px 6px 0;font-size:0.93em;line-height:1.7;",
  aufgabeBox:
    "background:#fff;border:1px solid #ddd;border-radius:6px;padding:14px 18px;margin-bottom:16px;line-height:1.7;",
  aufgabeOl: "margin:6px 0 0 18px;padding:0;",
  aufgabeLi: "margin-bottom:5px;",
  h2: "font-size:1.3em;",
  h3: "font-size:1.1em;",
  liefererLabel: "font-size:0.85em;color:#555;margin-bottom:10px;",
  formelLabel: "font-size:0.8em;color:#666;",
};

// ============================================================================
// BANKEN (Auswahlliste)
// ============================================================================
const BANKEN = [
  "Sparbank Lenggries",
  "Bayeralpbank Bad Tölz",
  "Volksbank Chiemgau",
  "Raiffeisenbank Altmühltal",
  "Frankenbank Bamberg",
  "Allgäubank Kempten",
  "Donaubank Regensburg",
  "Isarbank München",
  "Oberpfalzbank Amberg",
  "Sparkasse Fränkische Schweiz",
];

/**
 * Implements fillBankDropdowns.
 *
 * @returns {unknown}
 */
function fillBankDropdowns() {
  ["kkBankA", "kkBankB"].forEach((id) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = "";
    BANKEN.forEach((b) => {
      const o = document.createElement("option");
      o.value = b;
      o.textContent = b;
      sel.appendChild(o);
    });
  });
  const a = document.getElementById("kkBankA");
  const b = document.getElementById("kkBankB");
  if (a) a.selectedIndex = 0;
  if (b) b.selectedIndex = 1;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements bankDesUnternehmens.
 *
 * @returns {unknown}
 */
function bankDesUnternehmens() {
  const sel = document.getElementById("kkKreditnehmer");
  const name = sel ? sel.value : "";
  if (!name || !window.yamlData || !Array.isArray(window.yamlData)) return "";
  const eintrag = window.yamlData.find((e) => e.unternehmen?.name === name);
  return eintrag && eintrag.unternehmen.bank
    ? eintrag.unternehmen.bank.trim()
    : "";
}

/**
 * Implements setzeBankA.
 *
 * @returns {unknown}
 */
function setzeBankA() {
  const selA = document.getElementById("kkBankA");
  const bank = bankDesUnternehmens();
  if (!selA || !bank) return false;
  let opt = Array.from(selA.options).find((o) => o.value === bank);
  if (!opt) {
    opt = document.createElement("option");
    opt.value = bank;
    opt.textContent = bank;
    selA.insertBefore(opt, selA.options[0] || null); // Source-derived values; review when the underlying legal basis changes.
  }
  selA.value = bank;
  return true;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements initialisiereHrsEinstellung.
 *
 * @returns {unknown}
 */
function initialisiereHrsEinstellung() {
  const input = document.getElementById("kkHrs");
  const eingabefeld = document.getElementById("kkHrsBannerWert");

  /**
   * Implements aktualisiere.
   *
   * @returns {unknown}
   */
  function aktualisiere() {
    const satz = getHauptrefinanzierungssatz();
    const txt =
      satz.toLocaleString("de-DE", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + " %";
    if (eingabefeld) eingabefeld.textContent = txt;
    if (input && document.activeElement !== input) input.value = String(satz); // type=number: Punkt-Schreibweise
  }

  if (input) {
    input.addEventListener("change", () => {
      const v = parseFloat(String(input.value).trim().replace(",", "."));
      if (!isNaN(v) && v >= 0 && v <= 20) {
        setHauptrefinanzierungssatz(v);
        // Source-derived values; review when the underlying legal basis changes.
        befuelleZufallswerte();
        if (typeof zeigeZufaelligenSatz === "function") zeigeZufaelligenSatz();
      } else {
        zeigeModal("Bitte einen Wert zwischen 0 und 20 % eingeben.");
        aktualisiere();
      }
    });
  }
  document.addEventListener("hrschange", aktualisiere);
  aktualisiere();
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  fillBankDropdowns();
  initialisiereHrsEinstellung();

  const nehmerSelect = document.getElementById("kkKreditnehmer");
  if (nehmerSelect) {
    if (nehmerSelect.value) kunde = nehmerSelect.value.trim();
    nehmerSelect.addEventListener("change", () => {
      kunde = nehmerSelect.value.trim() || "";
      // Source-derived values; review when the underlying legal basis changes.
      // (ohne Auswahl bleibt das Zufallsverhalten)
      setzeBankA();
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (window.yamlData && window.yamlData.length > 0) {
    fillCompanyDropdown();
    autoSelectMyCompany();
    befuelleZufallswerte(); // Source-derived values; review when the underlying legal basis changes.
    zeigeZufaelligenSatz(); // Aufgabe sofort rendern
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdown();
        autoSelectMyCompany();
        befuelleZufallswerte();
        zeigeZufaelligenSatz();
      },
      { once: true },
    );
  }
});

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements rndInt.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function rndInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
/**
 * Implements rndOf.
 *
 * @param {any} arr
 * @returns {unknown}
 */
function rndOf(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Implements fmtZahl.
 *
 * @param {any} v
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function fmtZahl(v, min = 0, max = 2) {
  return v.toLocaleString("de-DE", {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  });
}
/**
 * Implements fmtProzent.
 *
 * @param {any} v
 * @returns {unknown}
 */
function fmtProzent(v) {
  return `${fmtZahl(v, 0, 2)}&nbsp;%`;
}
/**
 * Implements fmtEffektiv.
 *
 * @param {any} v
 * @returns {unknown}
 */
function fmtEffektiv(v) {
  return `${fmtZahl(v, 2, 2)}&nbsp;%`;
}

// ============================================================================
// INPUT-VALIDIERUNG
// ============================================================================
const AV_INPUT_RULES = {
  kkKredit: { label: "Kreditbetrag", min: 100, max: 1000000, integer: true },
  kkTage: { label: "Laufzeit (Tage)", min: 30, max: 3600, integer: true },
  kkZinsA: { label: "Zinssatz A", min: 0, max: 15, integer: false },
  kkZinsB: { label: "Zinssatz B", min: 0, max: 15, integer: false },
  kkDisagioA: { label: "Disagio A", min: 0, max: 10, integer: false },
  kkDisagioB: { label: "Disagio B", min: 0, max: 10, integer: false },
};

/**
 * Implements enthaeltUnsicherenInhalt.
 *
 * @param {any} str
 * @returns {unknown}
 */
function enthaeltUnsicherenInhalt(str) {
  return /[<>"'`;&|{}()\[\]\\\/]/.test(str);
}

/**
 * Implements validiereAlleInputs.
 *
 * @returns {unknown}
 */
function validiereAlleInputs() {
  const errors = [];
  for (const [id, rule] of Object.entries(AV_INPUT_RULES)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const raw = el.value.trim();
    if (raw === "") {
      el.classList.remove("av-input-fehler");
      continue;
    }
    if (enthaeltUnsicherenInhalt(raw)) {
      errors.push(`„${rule.label}": Ungültige Zeichen.`);
      el.classList.add("av-input-fehler");
      continue;
    }
    const v = parseFloat(raw.replace(",", "."));
    if (isNaN(v)) {
      errors.push(`„${rule.label}": Bitte eine gültige Zahl.`);
      el.classList.add("av-input-fehler");
      continue;
    }
    if (rule.integer && !Number.isInteger(v)) {
      errors.push(`„${rule.label}": Bitte eine ganze Zahl.`);
      el.classList.add("av-input-fehler");
      continue;
    }
    if (v < rule.min || v > rule.max) {
      errors.push(
        `„${rule.label}": Muss zwischen ${rule.min} und ${rule.max} liegen.`,
      );
      el.classList.add("av-input-fehler");
      continue;
    }
    el.classList.remove("av-input-fehler");
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Implements zeigeValidierungsFehler.
 *
 * @param {any} errors
 * @returns {unknown}
 */
function zeigeValidierungsFehler(errors) {
  document.getElementById("av-validierungs-banner")?.remove();
  if (errors.length === 0) return;
  const banner = document.createElement("div");
  banner.id = "av-validierungs-banner";
  banner.style.cssText =
    "background:#fdecea;border:1px solid #e53935;border-radius:6px;padding:10px 14px;margin:10px 0;font-size:0.88em;color:#b71c1c;line-height:1.7;";
  banner.innerHTML = `<strong>⚠️ Eingabefehler:</strong><ul style="margin:4px 0 0 16px;padding:0;">${errors.map((e) => `<li>${e}</li>`).join("")}</ul>`;
  const btn = document.querySelector(
    'button[data-on-click*="zeigeZufaelligenSatz"]',
  );
  if (btn) btn.insertAdjacentElement("beforebegin", banner);
}

(function injectValidierungsCSS() {
  if (document.getElementById("av-validierung-style")) return;
  const s = document.createElement("style");
  s.id = "av-validierung-style";
  s.textContent = `.av-input-fehler{border-color:#e53935!important;background:#fff5f5!important;}`;
  document.head.appendChild(s);
})();

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements berechneKredit.
 *
 * @param {any} kredit
 * @param {any} zins
 * @param {any} disagio
 * @param {any} tage
 * @returns {unknown}
 */
function berechneKredit(kredit, zins, disagio, tage) {
  const disagioBetrag = roundToTwoDecimals((kredit * disagio) / 100);
  const auszahlung = roundToTwoDecimals(kredit - disagioBetrag);
  const zinsen = roundToTwoDecimals((kredit * zins * tage) / (100 * 360));
  const kosten = roundToTwoDecimals(zinsen + disagioBetrag);
  const effektiv = roundToTwoDecimals(
    (kosten * 100 * 360) / (auszahlung * tage),
  );
  return {
    kredit,
    zins,
    disagio,
    tage,
    disagioBetrag,
    auszahlung,
    zinsen,
    kosten,
    effektiv,
  };
}

// ============================================================================
// ZUFALLSKONDITIONEN
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// beliebiger Zufallszahlen. Ausrichtung an der 360-Tage-Methode: 360 = 1 Jahr,
// Source-derived values; review when the underlying legal basis changes.
// glatte Jahreszinsergebnisse.
const KREDIT_LAUFZEITEN = [
  90, 100, 200, 250, 300, 360, 400, 450, 500, 600, 720, 750, 800, 900, 1000,
  1080, 1200, 1250, 1440, 1500, 1800, 2000, 2250, 2500, 2700, 3000, 3600,
];
/**
 * Implements genKonditionen.
 *
 * @param {any} kredit
 * @param {any} tage
 * @returns {unknown}
 */
function genKonditionen(kredit, tage) {
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const bereich = zinsbereich("unternehmenskredit-gut");

  // SONDERFALL Ankerwert 0 (oder sehr klein): Der Faktor-Korridor kollabiert auf
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const korridorSchmal = bereich.max - bereich.min < 0.2;
  if (korridorSchmal) {
    const z = bereich.min;
    const dA = rndOf([0, 0.5, 1, 1.5, 2]);
    const dB = dA + rndOf([0.5, 1, 1.5]);
    return { zA: z, dA, zB: z, dB };
  }

  let ergebnis = null;
  for (let i = 0; i < 60; i++) {
    const zA = zufallsZinsWert("unternehmenskredit-gut");
    const dA = rndOf([0, 0.5, 1, 1.5, 2]);
    const deltaZ = rndInt(1, 4) / 10;
    const deltaD = rndOf([0.5, 1, 1.5]);
    const bNiedrigerZins = Math.random() < 0.5;
    // Angebot B im selben Korridor halten
    let zBRaw =
      Math.round((bNiedrigerZins ? zA - deltaZ : zA + deltaZ) * 10) / 10;
    const zB = Math.min(bereich.max, Math.max(bereich.min, zBRaw));
    const dB = bNiedrigerZins ? dA + deltaD : Math.max(0, dA - deltaD);
    if (zB === zA || dB === dA) continue;
    ergebnis = { zA, dA, zB, dB };
    const eA = berechneKredit(kredit, zA, dA, tage).effektiv;
    const eB = berechneKredit(kredit, zB, dB, tage).effektiv;
    if (Math.abs(eA - eB) >= 0.02) break;
  }
  return ergebnis || { zA: bereich.min, dA: 0.5, zB: bereich.max, dB: 1 };
}

/**
 * Implements befuelleZufallswerte.
 *
 * @returns {unknown}
 */
function befuelleZufallswerte() {
  const kredit = rndOf([
    10000, 15000, 20000, 25000, 30000, 40000, 45000, 50000, 60000, 75000, 80000,
    100000,
  ]);
  const tage = rndOf(KREDIT_LAUFZEITEN);
  const k = genKonditionen(kredit, tage);
  document.getElementById("kkKredit").value = kredit;
  document.getElementById("kkTage").value = tage;
  document.getElementById("kkZinsA").value = k.zA;
  document.getElementById("kkDisagioA").value = k.dA;
  document.getElementById("kkZinsB").value = k.zB;
  document.getElementById("kkDisagioB").value = k.dB;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const selA = document.getElementById("kkBankA");
  const selB = document.getElementById("kkBankB");
  if (selA && selB) {
    const hatUnternehmBankA = setzeBankA();
    if (!hatUnternehmBankA && selA.options.length > 1) {
      selA.selectedIndex = rndInt(0, selA.options.length - 1);
    }
    if (selB.options.length > 1) {
      let j = rndInt(0, selB.options.length - 1);
      while (selB.options[j].value === selA.value) {
        j = rndInt(0, selB.options.length - 1);
      }
      selB.selectedIndex = j;
    }
  }
}

// ============================================================================
// DROPDOWN KREDITNEHMER
// ============================================================================
/**
 * Implements fillCompanyDropdown.
 *
 * @returns {unknown}
 */
function fillCompanyDropdown() {
  if (!yamlData || yamlData.length === 0) return;
  const sorted = [...yamlData].sort((a, b) => {
    const bA = a.unternehmen?.branche || "",
      bB = b.unternehmen?.branche || "";
    return bA !== bB
      ? bA.localeCompare(bB)
      : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const sel = document.getElementById("kkKreditnehmer");
  if (!sel) return;
  sel.innerHTML = "";
  const leer = document.createElement("option");
  leer.value = "";
  leer.text = "— bitte Unternehmen auswählen —";
  leer.disabled = true;
  leer.selected = true;
  sel.appendChild(leer);
  sorted.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const t = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    const o = document.createElement("option");
    o.value = u.name;
    o.textContent = t;
    sel.appendChild(o);
  });
}

// ============================================================================
// KALKULATIONS-ZEILEN HELPER
// ============================================================================
/**
 * Implements kalkZeileNormal.
 *
 * @param {any} label
 * @param {any} wert
 * @returns {unknown}
 */
function kalkZeileNormal(label, wert) {
  return `<tr><td style="${S.kalkNormalTd}">${label}</td><td style="${S.kalkNormalTdR}">${wert}</td></tr>`;
}
/**
 * Implements kalkZeileNormalPct.
 *
 * @param {any} label
 * @param {any} wert
 * @param {any} pct
 * @returns {unknown}
 */
function kalkZeileNormalPct(label, wert, pct = "") {
  return `<tr><td style="${S.kalkNormalTd}">${label}</td><td style="${S.kalkNormalTdR}">${wert}</td><td style="${S.kalkPctTd}">${pct}</td></tr>`;
}
/**
 * Implements kalkZeileErgebnis.
 *
 * @param {any} label
 * @param {any} wert
 * @returns {unknown}
 */
function kalkZeileErgebnis(label, wert) {
  return `<tr><td style="${S.kalkErgebnisTd}">${label}</td><td style="${S.kalkErgebnisTdR}">${wert}</td></tr>`;
}
/**
 * Implements kalkZeileErgebnisPct.
 *
 * @param {any} label
 * @param {any} wert
 * @param {any} pct
 * @returns {unknown}
 */
function kalkZeileErgebnisPct(label, wert, pct = "") {
  return `<tr><td style="${S.kalkErgebnisTd}">${label}</td><td style="${S.kalkErgebnisTdR}">${wert}</td><td style="${S.kalkPctResultTd}">${pct}</td></tr>`;
}

// ============================================================================
// Main function: credit comparison
// ============================================================================
/**
 * Implements zeigeZufaelligenSatz.
 *
 * @returns {unknown}
 */
function zeigeZufaelligenSatz() {
  const validierung = validiereAlleInputs();
  zeigeValidierungsFehler(validierung.errors);
  if (!validierung.valid) return;

  const variante = parseInt(document.getElementById("kkVariante")?.value) || 2;
  // Source-derived values; review when the underlying legal basis changes.
  const feldB = document.getElementById("kkFeldB");
  if (feldB) feldB.style.display = variante === 1 ? "none" : "";

  // Legenden der Eingabefelder (oben) an den Fall-Typ anpassen
  const legendeA = document.querySelector("#kkFeldA legend");
  if (legendeA)
    legendeA.textContent =
      variante === 1 ? " Angebot A – zum Berechnen" : " Angebot A – vorgegeben";
  const legendeB = document.querySelector("#kkFeldB legend");
  if (legendeB) legendeB.textContent = " Angebot B – zum Berechnen";

  const container = document.getElementById("Container");
  letzteGenerierteGfListeEinkauf = [];

  const nameA = document.getElementById("kkBankA")?.value || "Bank A";
  const nameB = document.getElementById("kkBankB")?.value || "Bank B";
  const nehmer =
    document.getElementById("kkKreditnehmer")?.value?.trim() ||
    String(kunde).replace(/<[^>]+>/g, "");

  /**
   * Implements leseInput.
   *
   * @param {any} id
   * @param {any} def
   * @returns {unknown}
   */
  function leseInput(id, def) {
    const el = document.getElementById(id);
    if (!el || el.value === "") return def;
    const v = parseFloat(el.value.replace(",", "."));
    return isNaN(v) ? def : v;
  }

  const kredit = leseInput("kkKredit", 45000);
  const tage = leseInput("kkTage", 1888);
  const zinsA = leseInput("kkZinsA", 1.9);
  const disagioA = leseInput("kkDisagioA", 0.5);
  const zinsB = leseInput("kkZinsB", 1.7);
  const disagioB = leseInput("kkDisagioB", 1);

  const kalkA = berechneKredit(kredit, zinsA, disagioA, tage);
  const kalkB = berechneKredit(kredit, zinsB, disagioB, tage);

  const gleich = kalkA.effektiv === kalkB.effektiv;
  const istAGuenstig = kalkA.effektiv <= kalkB.effektiv;
  const guenstigerName = istAGuenstig ? nameA : nameB;
  const teurerName = istAGuenstig ? nameB : nameA;
  const guenstigerBrief = istAGuenstig ? "A" : "B";
  const teurerBrief = istAGuenstig ? "B" : "A";
  const kalkGuenstig = istAGuenstig ? kalkA : kalkB;
  const kalkTeuer = istAGuenstig ? kalkB : kalkA;
  const diffPP = fmtZahl(
    roundToTwoDecimals(Math.abs(kalkA.effektiv - kalkB.effektiv)),
    2,
    2,
  );

  letzteKreditvergleichDaten = {
    variante,
    nehmer,
    nameA,
    nameB,
    kredit,
    tage,
    zinsA,
    disagioA,
    zinsB,
    disagioB,
    kalkA,
    kalkB,
    gleich,
    istAGuenstig,
    guenstigerName,
    guenstigerBrief,
    teurerName,
    teurerBrief,
    diffPP,
  };

  // Source-derived values; review when the underlying legal basis changes.
  const zeilenAufgabe = (kal, effText) => `
    ${kalkZeileNormal("Kreditbetrag", formatCurrency(kredit))}
    ${kalkZeileNormal("Zinssatz p.&nbsp;a.", fmtProzent(kal.zins))}
    ${kalkZeileNormal("Disagio", fmtProzent(kal.disagio))}
    ${kalkZeileNormal("Laufzeit (Tage)", fmtZahl(tage, 0, 0))}
    ${kalkZeileErgebnis("Effektiver Zinssatz", effText)}`;

  const karteA_aufgabe = `
<div style="${S.karte}">
  <div style="${S.karteTitel}">Angebot A</div>
  <div style="${S.liefererLabel}">Bank: <strong>${nameA}</strong></div>
  <table style="${S.kalkTable}">${zeilenAufgabe(kalkA, variante === 1 ? "<strong>?</strong>" : `<strong>${fmtEffektiv(kalkA.effektiv)}</strong>`)}</table>
</div>`;

  const karteB_aufgabe =
    variante === 1
      ? ""
      : `
<div style="${S.karteAufgabe}">
  <div style="${S.karteTitel}">Angebot B</div>
  <div style="${S.liefererLabel}">Bank: <strong>${nameB}</strong></div>
  <table style="${S.kalkTable}">${zeilenAufgabe(kalkB, "<strong>?</strong>")}</table>
</div>`;

  const aufgabeHtml =
    variante === 1
      ? `
<h2 style="${S.h2}">Aufgabe – Effektiver Zinssatz</h2>
<div style="${S.aufgabeBox}">
  <p>${nehmer} benötigt ein Darlehen über ${formatCurrency(kredit)} bei der Hausbank <i>${nameA}</i> (Laufzeit ${fmtZahl(tage, 0, 0)} Tage).</p>
  <p style="margin:6px 0 0;">Berechne den effektiven Zinssatz des Darlehensangebots der <i>${nameA}</i>.</p>
</div>`
      : `
<h2 style="${S.h2}">Aufgabe – Kreditvergleich</h2>
<div style="${S.aufgabeBox}">
  <p>${nehmer} benötigt ein Darlehen über ${formatCurrency(kredit)} und holt zwei Kreditangebote ein:</p>
  <ol style="${S.aufgabeOl}">
    <li style="${S.aufgabeLi}">Berechne für das Angebot der <i>${nameB}</i> den effektiven Zinssatz.</li>
    <li style="${S.aufgabeLi}">Vergleiche beide Angebote. Für welche Bank soll sich ${nehmer} entscheiden? Begründe deine Entscheidung.</li>
  </ol>
</div>`;

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements loesungKarte.
   *
   * @param {any} brief
   * @param {any} bank
   * @param {any} kal
   * @param {any} guenstig
   * @returns {unknown}
   */
  function loesungKarte(brief, bank, kal, guenstig) {
    const proz = fmtZahl(100 - kal.disagio, 0, 2);

    return `
<div style="${S.lKarte}">
  <div style="${S.lKarteTitel}">
    Lösung: Angebot ${brief} – ${bank}
    ${guenstig && !gleich ? "<strong>(niedrigster effektiver Zins)</strong>" : ""}
  </div>
  <table style="${S.kalkTable}">
    ${kalkZeileNormalPct("Kreditbetrag", formatCurrency(kal.kredit), "100&nbsp;%")}
    ${kalkZeileNormalPct("− Disagio", `− ${formatCurrency(kal.disagioBetrag)}`, fmtProzent(kal.disagio))}
    ${kalkZeileErgebnisPct("= Auszahlungsbetrag", formatCurrency(kal.auszahlung), `${proz}&nbsp;%`)}
  </table>
  <div style="${S.formelLabel}">Zinsen in Euro: ${fmtZahl(kal.kredit, 2, 2)} · ${fmtZahl(kal.zins, 0, 2)} · ${fmtZahl(kal.tage, 0, 0)} ÷ (100 · 360)</div>
  <table style="${S.kalkTable}">
    ${kalkZeileErgebnis("= Zinsen", formatCurrency(kal.zinsen))}
    ${kalkZeileNormal("+ Disagio", formatCurrency(kal.disagioBetrag))}
    ${kalkZeileErgebnis("= Kreditkosten", formatCurrency(kal.kosten))}
  </table>
  <div style="${S.formelLabel}">Effektive Verzinsung: (${fmtZahl(kal.zinsen, 2, 2)} + ${fmtZahl(kal.disagioBetrag, 2, 2)}) · 100 · 360 ÷ (${fmtZahl(kal.auszahlung, 2, 2)} · ${fmtZahl(kal.tage, 0, 0)})</div>
  <table style="${S.kalkTable}">
    ${kalkZeileErgebnis("= Effektiver Zinssatz", `<strong>${fmtEffektiv(kal.effektiv)}</strong>`)}
  </table>
</div>`;
  }

  const karteA_loesung = loesungKarte("A", nameA, kalkA, istAGuenstig);
  const karteB_loesung = loesungKarte("B", nameB, kalkB, !istAGuenstig);

  // Source-derived values; review when the underlying legal basis changes.
  const niedrigerNominalIstA = kalkA.zins < kalkB.zins;
  const nominalGleich = kalkA.zins === kalkB.zins;
  const nominalNiedrigerName = niedrigerNominalIstA ? nameA : nameB;
  const nominalNiedrigerZins = niedrigerNominalIstA ? kalkA.zins : kalkB.zins;
  const nominalNiedrigerBrief = niedrigerNominalIstA ? "A" : "B";
  let hinweisText;
  if (gleich) {
    hinweisText =
      "Beide Angebote haben denselben effektiven Zinssatz und sind damit gleich teuer. Dann können nichtmonetäre Faktoren (z.&nbsp;B. Beratung, bestehende Kundenbeziehung, Sondertilgungsmöglichkeiten) den Ausschlag geben.";
  } else if (!nominalGleich && nominalNiedrigerBrief !== guenstigerBrief) {
    hinweisText = `Obwohl die ${nominalNiedrigerName} mit ${fmtProzent(nominalNiedrigerZins)} den niedrigeren Nominalzinssatz bietet, ist Angebot ${guenstigerBrief} (${guenstigerName}) effektiv günstiger. Der Grund: Das höhere Disagio der ${nominalNiedrigerName} verringert den Auszahlungsbetrag, die Zinsen werden aber weiterhin auf den vollen Kreditbetrag berechnet.`;
  } else if (!nominalGleich) {
    hinweisText = `Hier hat die ${guenstigerName} sowohl den niedrigeren Nominalzinssatz als auch den niedrigeren effektiven Zinssatz. Das Disagio (Abschlag bei der Auszahlung) erhöht den effektiven Zinssatz, ändert hier aber nichts an der Rangfolge.`;
  } else {
    hinweisText = `Beide Banken verlangen denselben Nominalzinssatz. Den Unterschied macht allein das Disagio: Je höher das Disagio, desto geringer der Auszahlungsbetrag und desto höher der effektive Zinssatz.`;
  }

  const fazitHtml = gleich
    ? `<div style="margin-top:16px;line-height:1.7;">
  <strong>Kreditvergleich:</strong> Beide Angebote haben einen effektiven Zinssatz von <strong>${fmtEffektiv(kalkA.effektiv)}</strong>.
</div>
<div style="margin-top:8px;line-height:1.7;"><strong>Hinweis:</strong> ${hinweisText}</div>`
    : `<div style="margin-top:16px;line-height:1.7;">
  <strong>Kreditvergleich:</strong>
  Angebot ${guenstigerBrief} (${guenstigerName}) ist mit einem effektiven Zinssatz von
  <strong>${fmtEffektiv(kalkGuenstig.effektiv)}</strong>
  um <strong>${diffPP}&nbsp;Prozentpunkte</strong> günstiger als Angebot ${teurerBrief}
  (${teurerName}, ${fmtEffektiv(kalkTeuer.effektiv)}).
  ${nehmer} sollte sich daher für die <strong>${guenstigerName}</strong> entscheiden.
</div>
<div style="margin-top:8px;line-height:1.7;"><strong>Hinweis:</strong> ${hinweisText}</div>`;

  const bepAktuell =
    variante === 1 ? KV_BEPUNKTUNG.einzel : KV_BEPUNKTUNG.vergleich;
  kvLetzteBepunktung = bepAktuell;

  const loesungHtml =
    variante === 1
      ? `
<h2 style="${S.h2}" class="loesung">Lösung</h2>
${kvBepunktungTag(bepAktuell.aufgaben[0])}
<h3 style="${S.h3}">Aufgabe – Effektiver Zinssatz ${nameA}</h3>
<div style="${S.loesungStack}">${karteA_loesung}</div>`
      : `
<h2 style="${S.h2}" class="loesung">Lösung</h2>
${kvBepunktungTag(bepAktuell.aufgaben[0])}
<h3 style="${S.h3}">Aufgabe 1 – Effektiver Zinssatz Angebot B (${nameB})</h3>
<div style="${S.loesungStack}">${karteA_loesung}${karteB_loesung}</div>
${kvBepunktungTag(bepAktuell.aufgaben[1])}
<h3 style="${S.h3}">Aufgabe 2 – Kreditvergleich &amp; Entscheidung</h3>
${fazitHtml}`;

  container.innerHTML =
    aufgabeHtml +
    `<div style="${S.kartenGrid}">${karteA_aufgabe}${karteB_aufgabe}</div>` +
    loesungHtml;

  // KI-Prompt
  letzteGenerierteGfListeEinkauf.push({
    aufgabe: `Kreditvergleich für ${nehmer}: Kreditbetrag ${formatCurrency(kredit)}, Laufzeit ${fmtZahl(tage, 0, 0)} Tage. Angebot A (${nameA}): Zinssatz ${fmtZahl(zinsA, 0, 2)} % p. a., Disagio ${fmtZahl(disagioA, 0, 2)} %, effektiver Zinssatz ${fmtZahl(kalkA.effektiv, 2, 2)} % (vorgegeben). Angebot B (${nameB}): Zinssatz ${fmtZahl(zinsB, 0, 2)} % p. a., Disagio ${fmtZahl(disagioB, 0, 2)} %, effektiver Zinssatz gesucht.`,
    loesung: [
      `Angebot B: Auszahlungsbetrag = ${formatCurrency(kalkB.kredit)} − ${formatCurrency(kalkB.disagioBetrag)} = ${formatCurrency(kalkB.auszahlung)}.`,
      `Zinsen = ${fmtZahl(kalkB.kredit, 2, 2)} · ${fmtZahl(kalkB.zins, 0, 2)} · ${fmtZahl(kalkB.tage, 0, 0)} ÷ (100 · 360) = ${formatCurrency(kalkB.zinsen)}.`,
      `Effektiver Zinssatz = (${fmtZahl(kalkB.zinsen, 2, 2)} + ${fmtZahl(kalkB.disagioBetrag, 2, 2)}) · 100 · 360 ÷ (${fmtZahl(kalkB.auszahlung, 2, 2)} · ${fmtZahl(kalkB.tage, 0, 0)}) = ${fmtZahl(kalkB.effektiv, 2, 2)} %.`,
      gleich
        ? `Beide Angebote haben denselben effektiven Zinssatz (${fmtZahl(kalkA.effektiv, 2, 2)} %).`
        : `Günstigeres Angebot: ${guenstigerBrief} (${guenstigerName}) mit ${fmtZahl(kalkGuenstig.effektiv, 2, 2)} % statt ${fmtZahl(kalkTeuer.effektiv, 2, 2)} % (Differenz ${diffPP} Prozentpunkte).`,
    ].join("\n"),
  });

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none")
    vorschau.textContent = erstelleKiPromptText();
}

// ============================================================================
// Auto-select my company
// ============================================================================
/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");
  if (!myCompanyName) return;
  document.querySelectorAll("select.meinUnternehmen").forEach((dropdown) => {
    const match = Array.from(dropdown.options).find(
      (opt) => opt.value === myCompanyName,
    );
    if (match) {
      dropdown.value = myCompanyName;
      dropdown.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

// ============================================================================
// KI-PROMPT
// ============================================================================
/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  const al =
    letzteGenerierteGfListeEinkauf.length === 0
      ? "(Noch keine Aufgaben generiert.)"
      : letzteGenerierteGfListeEinkauf
          .map(
            (e, i) =>
              `Aufgabe ${i + 1}:\n${e.aufgabe}\n\nMusterlösung ${i + 1}:\n${e.loesung}`,
          )
          .join("\n\n---\n\n");
  return KI_ASSISTENT_PROMPT.replace("###AUFGABEN und LÖSUNGEN###", al);
}

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR). Du hilfst beim Verständnis von Kreditvergleichen und der Berechnung des effektiven Zinssatzes bei einem Darlehen mit Disagio.

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Beträge, KEINE Prozentwerte und KEINE fertigen Nebenrechnungen vor.
- Führe den Schüler ausschließlich durch gezielte, offene Fragen und kurze Denkanstöße.
- Warte immer auf die richtige Antwort des Schülers, bevor du die nächste Frage stellst.
- Bei Fehlern erkläre das zugrundeliegende Prinzip, ohne die richtige Lösung zu nennen.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige das vollständige Ergebnis.

---
Pädagogischer Ablauf:
Begrüße den Schüler freundlich und starte mit der folgenden Aufgabe:

###AUFGABEN und LÖSUNGEN###

---

AUFGABENTYP: KREDITVERGLEICH MIT EFFEKTIVEM ZINSSATZ

Schritt 1 – Auszahlungsbetrag:
- Was ist ein Disagio und wie wirkt es sich auf die Auszahlung aus?
- Wie viel Prozent des Kreditbetrags werden tatsächlich ausgezahlt?

Schritt 2 – Zinsen in Euro:
- Welche Größen brauchst du für die Zinsformel (Kapital, Zinssatz, Zeit)?
- Wie viele Tage hat ein Jahr in der kaufmännischen Zinsrechnung?
- Auf welchen Betrag werden die Zinsen berechnet – auf den Kreditbetrag oder den Auszahlungsbetrag?

Schritt 3 – Effektiver Zinssatz:
- Was gehört alles zu den Kosten des Kredits (Zinsen und ...)?
- Auf welchen Betrag beziehen sich die Kosten, wenn man den effektiven Zinssatz berechnet?
- Wie lautet die Formel für den Zinssatz bei einer Laufzeit in Tagen?

Formel-Gerüst (nicht vorsagen, nur bei Bedarf schrittweise erarbeiten):
  Zinsen = Kreditbetrag · Zinssatz · Tage ÷ (100 · 360)
  Effektiver Zinssatz = (Zinsen + Disagio) · 100 · 360 ÷ (Auszahlungsbetrag · Tage)

Schritt 4 – Vergleich und Entscheidung:
- Welches Angebot hat den niedrigeren effektiven Zinssatz?
- Warum reicht der Vergleich der Nominalzinssätze allein nicht aus?
- Für welche Bank entscheidest du dich und warum?

Allgemeine Hinweise:
- Das Disagio ist ein Abschlag bei der Auszahlung und erhöht den effektiven Zinssatz.
- Der effektive Zinssatz wird auf zwei Nachkommastellen gerundet.
- Der niedrigere Nominalzinssatz ist nicht automatisch das günstigere Angebot.

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 🏦✅❓📉
Gib die fertige Lösung erst, wenn der Schüler selbst darauf gekommen ist.
Weise am Schluss auf DIN 5008 hin: Tausenderpunkt, zwei Nachkommastellen, €-Zeichen (z. B. 12.000,00 €).
`;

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
      const orig = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
}

/**
 * Implements toggleKiPromptVorschau.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const hidden = getComputedStyle(vorschau).display === "none";
  if (hidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_KV_PRAEFIX = "9.3-01#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_KV_TITELENDE = "meinBwR-Kreditvergleich";
/** Zusatz im Fragenamen, damit beide Aufgabentypen unterscheidbar bleiben. */
const MOODLE_KV_VARIANTE = {
  einzel: "Angebot-A",
  vergleich: "Vergleich",
};

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function kvIdBasis() {
  const SCHLUESSEL = "moodleKvLetzteIdSekunde";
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
 * Liest den Container-Inhalt und trennt Aufgabe und Lösung am Element mit der
 * Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function kvLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Ermittelt die Bepunktung der aktuell angezeigten Aufgabe. Maßgeblich ist die
 * zuletzt erzeugte Variante; fehlt sie (z. B. nach einem Neuladen), wird sie
 * aus dem Aufgabentext abgeleitet.
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @returns {Object} Bepunktung.
 */
function kvErkenneBepunktung(inhalt) {
  if (kvLetzteBepunktung) return kvLetzteBepunktung;
  const text = `${inhalt.aufgabeHtml || ""}`.toLowerCase();
  return text.indexOf("angebot b") >= 0 || text.indexOf("kreditvergleich") >= 0
    ? KV_BEPUNKTUNG.vergleich
    : KV_BEPUNKTUNG.einzel;
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} HTML der Lösung.
 */
function kvBaueKiGraderHtml(inhalt, bep) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  html += "<h3>Bepunktung</h3><ul>";
  bep.aufgaben.forEach((a) => {
    html += `<li><strong>${a.titel}:</strong> ${kvPunkteText(a.punkte)} – ${kvPostenText(a)}</li>`;
  });
  html += "</ul>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} Bepunktungsschema.
 */
function kvErstelleKiMarkscheme(inhalt, bep) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "KREDITVERGLEICH MIT DISAGIO – EFFEKTIVER ZINSSATZ\n";
  ms += `Insgesamt ${kvPunkteText(bep.punkte)} in ${bep.aufgaben.length} Aufgabe(n).\n\n`;
  ms += "PUNKTE\n";
  bep.aufgaben.forEach((a, i) => {
    ms += `Aufgabe ${i + 1} – ${a.titel}: ${kvPunkteText(a.punkte)} (${kvPostenText(a)})\n`;
  });
  ms += "\nFORMELN\n";
  ms += "Auszahlungsbetrag = Kreditbetrag − Disagio\n";
  ms += "Zinsen = Kreditbetrag · Zinssatz · Tage ÷ (100 · 360)\n";
  ms += "Kreditkosten = Zinsen + Disagio\n";
  ms +=
    "Effektiver Zinssatz = (Zinsen + Disagio) · 100 · 360 ÷ (Auszahlungsbetrag · Tage)\n\n";
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms +=
    "- Je richtig berechnetem Wert (Auszahlungsbetrag, Zinsen, Kreditkosten,\n  effektiver Zinssatz) gibt es 1 Punkt; der effektive Zinssatz zählt auf zwei\n  Nachkommastellen gerundet.\n";
  ms +=
    "- Beim Vergleich: 1 Punkt für das günstigere Angebot mit seinem effektiven\n  Zinssatz, 1 Punkt für die Begründung über Disagio und Auszahlungsbetrag.\n";
  ms +=
    "- Die Nennung des niedrigeren Nominalzinssatzes allein ist keine richtige\n  Begründung.\n\n";
  ms += `GESAMT: ${kvPunkteText(bep.punkte)}\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n  sind kein Fehler.\n";
  ms += "- Rechenwege dürfen einzeilig, als Nebenrechnung oder als kleine Tabelle\n  dargestellt werden.\n";
  ms +=
    "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Aufgaben.
 * @returns {string} Prompt-Text.
 */
function kvErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["rechnen", "theorie"],
    bereich:
      "Kreditvergleich mit Disagio (Auszahlungsbetrag, Zinsen, Kreditkosten und effektiver Zinssatz)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Wert nennen und in einem Satz erklären,\n  wie er sich aus Kreditbetrag, Disagio, Zinssatz und Laufzeit ergibt.",
  });
}

/**
 * Baut den Fragetext (Aufgabenstellung und die Angebotskarten) für den Export.
 * Die Karten der beiden Kreditangebote werden dabei in der Breite begrenzt
 * (max. 500 px, umbrechend), damit sie in Moodle nicht über die ganze Seite
 * laufen.
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @returns {string} HTML des Fragetexts.
 */
function kvBaueKiFrageHtml(inhalt) {
  const maxBreite = 500;
  const gridKurz =
    "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,500px));gap:18px;margin:14px 0 20px;";
  const karteA =
    `max-width:${maxBreite}px;box-sizing:border-box;` + S.karte;
  const karteB =
    `max-width:${maxBreite}px;box-sizing:border-box;` +
    S.karteAufgabe;
  let html = String(inhalt.aufgabeHtml || "");
  html = html.split(`style="${S.kartenGrid}"`).join(`style="${gridKurz}"`);
  html = html.split(`style="${S.karte}"`).join(`style="${karteA}"`);
  html = html.split(`style="${S.karteAufgabe}"`).join(`style="${karteB}"`);
  return html;
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} Vollständiges Quiz-XML.
 */
function kvBaueKiXml(inhalt, bep) {
  const zusatz =
    MOODLE_KV_VARIANTE[bep.variante] || MOODLE_KV_VARIANTE.einzel;
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_KV_PRAEFIX}${kvIdBasis()}${MOODLE_KV_TITELENDE}-${zusatz}`,
    frageHtml: kvBaueKiFrageHtml(inhalt),
    graderHtml: kvBaueKiGraderHtml(inhalt, bep),
    aiprompt: kvErstelleKiPrompt(bep.aufgaben.length),
    markscheme: kvErstelleKiMarkscheme(inhalt, bep),
    punkte: bep.punkte,
    dateiPraefix: "kredit",
  });
}

/**
 * Prüft, ob eine Aufgabe vorhanden ist, und meldet sonst einen Hinweis.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}|null} inhalt Container-Inhalt.
 * @returns {boolean} `true`, wenn exportiert werden kann.
 */
function kvExportBereit(inhalt) {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return false;
  }
  if (!inhalt || !String(inhalt.loesungHtml || "").trim()) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return false;
  }
  return true;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = kvLeseInhalt();
  if (!kvExportBereit(inhalt)) return;
  const bep = kvErkenneBepunktung(inhalt);
  const xml = kvBaueKiXml(inhalt, bep);
  const thema =
    bep.variante === "vergleich"
      ? "kreditvergleich-vergleich-ki"
      : "kreditvergleich-angebot-a-ki";
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname(thema));
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = kvLeseInhalt();
  if (!kvExportBereit(inhalt)) return;
  const bep = kvErkenneBepunktung(inhalt);
  const text = MoodleAiText.promptText(
    kvErstelleKiPrompt(bep.aufgaben.length),
    kvErstelleKiMarkscheme(inhalt, bep),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/**
 * Escapet Text für HTML in der SCORM-Beleg-Tabelle.
 *
 * @param {any} s Wert.
 * @returns {string} Escapter Text.
 */
function kvScormEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Baut die Angebotsübersicht als HTML-Beleg für das SCORM-Paket.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {string} HTML-Tabelle.
 */
function kvScormBelegHtml(d) {
  const zwei = d.variante !== 1;
  const zelle = "border:1px solid #cfe0ee;padding:6px 8px;";
  const kopf = zelle + "background:#eaf4fb;text-align:left;";
  const row = (label, a, b) =>
    `<tr><td style="${zelle}">${label}</td><td style="${zelle}text-align:right;">${a}</td>${
      zwei
        ? `<td style="${zelle}text-align:right;">${b}</td>`
        : ""
    }</tr>`;
  let html =
    `<table style="border-collapse:collapse;width:100%;background:#fff;font-size:0.9rem;"><thead><tr>` +
    `<th style="${kopf}">Angaben</th>` +
    `<th style="${kopf}">Angebot A – ${kvScormEsc(d.nameA)}</th>`;
  if (zwei) {
    html += `<th style="${kopf}">Angebot B – ${kvScormEsc(d.nameB)}</th>`;
  }
  html += `</tr></thead><tbody>`;
  html += row(
    "Kreditbetrag",
    formatCurrency(d.kredit),
    formatCurrency(d.kredit),
  );
  html += row(
    "Zinssatz p. a.",
    fmtProzent(d.zinsA),
    fmtProzent(d.zinsB),
  );
  html += row(
    "Disagio",
    fmtProzent(d.disagioA),
    fmtProzent(d.disagioB),
  );
  html += row(
    "Laufzeit",
    `${fmtZahl(d.tage, 0, 0)} Tage`,
    `${fmtZahl(d.tage, 0, 0)} Tage`,
  );
  html += row(
    "Effektiver Zinssatz",
    d.variante === 1 ? "?" : `<strong>${fmtEffektiv(d.kalkA.effektiv)}</strong>`,
    "?",
  );
  html += `</tbody></table>`;
  return html;
}

/**
 * Baut die SCORM-Tabellen für die vollständige Berechnung eines Angebots.
 * Das Schema orientiert sich an der Musterlösung (Betrag- und Prozent-Spalte).
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @param {Object} kalk Berechnung des Angebots.
 * @param {string} brief Brief des Angebots (A/B).
 * @param {string} bank Bankname.
 * @returns {Array<Object>} Tabellen-Teile.
 */
function kvScormBerechnungsTeile(d, kalk, brief, bank) {
  const prefix = brief.toLowerCase();
  const auszahlungId = prefix + "_auszahlung";
  const auszahlungProzentId = prefix + "_auszahlung_prozent";
  const zinsenId = prefix + "_zinsen";
  const kostenId = prefix + "_kosten";
  const effektivId = prefix + "_effektiv";
  const auszahlungProzent = roundToTwoDecimals(100 - kalk.disagio);

  return [
    {
      typ: "tabelle",
      titel: `Auszahlungsbetrag – Angebot ${brief} (${bank})`,
      labelSpalte: "Position",
      spalten: ["Betrag", "Prozent"],
      zeilen: [
        {
          label: "Kreditbetrag",
          zellen: [
            { art: "betrag", wert: kalk.kredit, fest: true },
            { art: "prozent", wert: 100, fest: true },
          ],
        },
        {
          label: "– Disagio",
          zellen: [
            { art: "betrag", wert: -kalk.disagioBetrag, fest: true },
            { art: "prozent", wert: kalk.disagio, fest: true },
          ],
        },
        {
          label: "= Auszahlungsbetrag",
          zellen: [
            {
              art: "betrag",
              wert: kalk.auszahlung,
              id: auszahlungId,
            },
            {
              art: "prozent",
              wert: auszahlungProzent,
              id: auszahlungProzentId,
            },
          ],
        },
      ],
      schritte: [{ felder: [auszahlungId, auszahlungProzentId] }],
    },
    {
      typ: "tabelle",
      titel: `Zinsen und Kreditkosten – Angebot ${brief} (${bank})`,
      labelSpalte: "Position",
      spalten: ["Betrag"],
      zeilen: [
        {
          label: "= Zinsen",
          zellen: [{ art: "betrag", wert: kalk.zinsen, id: zinsenId }],
        },
        {
          label: "+ Disagio",
          zellen: [
            { art: "betrag", wert: kalk.disagioBetrag, fest: true },
          ],
        },
        {
          label: "= Kreditkosten",
          zellen: [{ art: "betrag", wert: kalk.kosten, id: kostenId }],
        },
      ],
      schritte: [{ felder: [zinsenId] }, { felder: [kostenId] }],
    },
    {
      typ: "tabelle",
      titel: `Effektiver Zinssatz – Angebot ${brief} (${bank})`,
      labelSpalte: "Position",
      spalten: ["Prozent"],
      zeilen: [
        {
          label: "= Effektiver Zinssatz",
          zellen: [{ art: "prozent", wert: kalk.effektiv, id: effektivId }],
        },
      ],
      schritte: [{ felder: [effektivId] }],
    },
  ];
}

/**
 * Baut den SCORM-Fall für die aktuelle Kreditvergleich-Aufgabe.
 *
 * @param {Object|null} d Gespeicherte Aufgabendaten.
 * @returns {Object|null} SCORM-Fall oder null.
 */
function kvBaueScormFall(d) {
  if (!d) return null;
  const teile = [];
  if (d.variante === 1) {
    teile.push(...kvScormBerechnungsTeile(d, d.kalkA, "A", d.nameA));
  } else {
    teile.push(...kvScormBerechnungsTeile(d, d.kalkB, "B", d.nameB));
    const optionen = d.gleich
      ? [d.nameA, d.nameB, "Beide Angebote sind gleich günstig"]
      : [d.nameA, d.nameB];
    teile.push({
      typ: "auswahl",
      titel: "Entscheidung",
      text: `Für welche Bank sollte sich ${d.nehmer} entscheiden?`,
      label: "Günstigeres Angebot",
      optionen,
      richtig: d.gleich ? 2 : d.istAGuenstig ? 0 : 1,
      punkte: 1,
    });
  }
  return {
    text:
      d.variante === 1
        ? `Berechne den effektiven Zinssatz für das Angebot der ${d.nameA}.`
        : `Berechne den effektiven Zinssatz für das Angebot der ${d.nameB} und vergleiche beide Angebote.`,
    alleFelderPflicht: true,
    beleg: {
      titel: "Kreditangebote",
      art: "html",
      inhalt: kvScormBelegHtml(d),
    },
    teile,
  };
}

/**
 * Lädt das SCORM-Paket für die aktuelle Kreditvergleich-Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormKreditvergleich() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const fall = kvBaueScormFall(letzteKreditvergleichDaten);
  if (!fall) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Kreditvergleich – Effektiver Zinssatz",
    dateiPraefix: "kreditvergleich",
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormKreditvergleich = exportiereScormKreditvergleich;

window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// INIT
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
const DICE_PATH =
  "M205.4 66.3C167 56 127.5 78.8 117.3 117.2L66.5 306.7C56.2 345.1 79 384.6 117.4 394.9L306.9 445.7C345.3 456 384.8 433.2 395.1 394.8L445.9 205.3C456.2 166.9 433.4 127.4 395 117.1L205.4 66.3zM228.4 272C222.3 262.1 222.1 249.6 227.8 239.5C233.5 229.4 244.3 223.2 256 223.3C267.6 223.4 278.2 229.8 283.8 240C289.9 249.9 290.1 262.4 284.4 272.5C278.7 282.6 267.9 288.8 256.2 288.7C244.6 288.6 234 282.2 228.4 272zM143.2 284.3C153.1 278.2 165.6 278 175.7 283.7C185.8 289.4 192 300.2 191.9 311.9C191.8 323.5 185.4 334.1 175.2 339.7C165.3 345.8 152.8 346 142.7 340.3C132.6 334.6 126.4 323.8 126.5 312.1C126.6 300.5 133 289.9 143.2 284.3zM328.2 380.7C318.3 386.8 305.8 387 295.7 381.3C285.6 375.6 279.4 364.8 279.5 353.1C279.6 341.5 286 330.9 296.2 325.3C306.1 319.2 318.6 319 328.7 324.7C338.8 330.4 345 341.2 344.9 352.9C344.8 364.5 338.4 375.1 328.2 380.7zM337.2 172.3C347.1 166.2 359.6 166 369.7 171.7C379.8 177.4 386 188.2 385.9 199.9C385.8 211.5 379.4 222.1 369.2 227.7C359.3 233.8 346.8 234 336.7 228.3C326.6 222.6 320.4 211.8 320.5 200.1C320.6 188.5 327 177.9 337.2 172.3zM216.2 186.7C206.3 192.8 193.8 193 183.7 187.3C173.6 181.6 167.4 170.8 167.5 159.1C167.6 147.5 174 136.9 184.2 131.3C194.1 125.2 206.6 125 216.7 130.7C226.8 136.4 233 147.2 232.9 158.9C232.8 170.5 226.4 181.1 216.2 186.7zM482 256L441.4 407.2C424.2 471.2 358.4 509.2 294.4 492.1L256.1 481.8L256.1 512C256.1 547.3 284.8 576 320.1 576L512.1 576C547.4 576 576.1 547.3 576.1 512L576.1 320C576.1 284.7 547.4 256 512.1 256L482 256z";

document.addEventListener("DOMContentLoaded", function () {
  // Source-derived values; review when the underlying legal basis changes.
  const aufgabeBtn = document.querySelector(
    'button[data-on-click*="zeigeZufaelligenSatz"]',
  );
  if (aufgabeBtn && !document.getElementById("avNeueZufallswerteBtn")) {
    const zBtn = document.createElement("button");
    zBtn.id = "avNeueZufallswerteBtn";
    zBtn.type = "button";
    zBtn.className = "btn-zufall";
    zBtn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" fill="currentColor" height="16" width="16" aria-hidden="true"><path d="' +
      DICE_PATH +
      '"/></svg>Zufallswerte';
    zBtn.onclick = befuelleZufallswerte;
    aufgabeBtn.insertAdjacentElement("beforebegin", zBtn);
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) vorschauEl.textContent = erstelleKiPromptText();
});
