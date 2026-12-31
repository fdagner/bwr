/**
 * @file Aufgaben-Generator Angebotsvergleich (LB 8.2) mit Bezugskosten, Buchungssatz und Exporten.
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================
let kunde = "<i>[Modellunternehmen]</i>";
let letzteGenerierteGfListeEinkauf = [];
let letzteAngebotsvergleichDaten = null;
let avZufallsWerkstoff = null;

/**
 * Baut das graue Punkte-Tag (Badge) für die Lösungsanzeige.
 *
 * @param {number} punkte Punktzahl.
 * @returns {string} HTML des Tags.
 */
function avPunkteTag(punkte) {
  const n = Math.max(0, Number(punkte) || 0);
  return (
    '<span style="display:inline-block; padding:2px 10px; border-radius:12px; ' +
    "background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; " +
    'line-height:1.7; letter-spacing:0.02em; white-space:nowrap; vertical-align:middle; margin-left:8px;">' +
    `${n} ${n === 1 ? "Punkt" : "Punkte"}</span>`
  );
}

// ============================================================================
// STIL-DEFINITIONEN
// ============================================================================
const S = {
  kartenGrid:
    "display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:14px 0 20px;max-width: 700px;",
  loesungStack:
    "display:grid;grid-template-columns:1fr;gap:18px;margin:14px 0 20px;",
  aKarte:
    "max-width: 300px;border:2px solid #ddd;border-radius:8px;padding:16px 18px;background:#fafafa;font-size:0.93em;font-family:inherit;",
  aKarteAufgabe:
    "max-width: 300px;border:2px solid #1565c0;border-radius:8px;padding:16px 18px;background:#f0f4ff;font-size:0.93em;font-family:inherit;",
  aKarteTitel:
    "font-weight:700;font-size:1.05em;margin-bottom:10px;color:#1a237e;display:flex;align-items:center;gap:8px;flex-wrap:wrap;",
  lKarte:
    "width: 600px;border:1px solid #ccc;border-radius:6px;padding:16px 18px;background:#fff;font-size:0.93em;font-family:inherit;",
  lKarteTitel:
    "font-weight:700;font-size:1.05em;margin-bottom:10px;flex-wrap:wrap;",
  kalkTable_a:
    "width:100%;border-collapse:collapse;font-size:0.91em;margin-bottom:10px;",
  kalkTable:
    "width:500px;border-collapse:collapse;font-size:0.91em;margin-bottom:10px;",
  kalkTd: "padding:2px 4px;",
  kalkTdRight:
    "padding:2px 4px;text-align:right;font-family:Courier New,monospace;white-space:nowrap;min-width:90px;",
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
  nmAbschnitt: "font-size:0.83em;color:#666;margin:10px 0 4px;font-weight:600;",
  nmGrid:
    "display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:0.88em;margin-top:8px;",
  nmItem: "display:flex;flex-direction:column;",
  nmLabel: "color:#555;font-size:0.82em;margin-bottom:1px;",
  nmWert: "font-weight:600;color:#222;",
  sternGold: "color:#f9a825;letter-spacing:1px;",
  sternGrau: "color:#ddd;",
  fazit:
    "margin-top:16px;padding:12px 16px;background:#fff8e1;border-left:4px solid #f9a825;border-radius:0 6px 6px 0;font-size:0.93em;line-height:1.7;",
  fazitViolett:
    "margin-top:8px;padding:12px 16px;background:#f9f0ff;border-left:4px solid #7b1fa2;border-radius:0 6px 6px 0;font-size:0.93em;line-height:1.7;",
  aufgabeBox:
    "background:#fff;border:1px solid #ddd;border-radius:6px;padding:14px 18px;margin-bottom:16px;line-height:1.7;",
  aufgabeOl: "margin:6px 0 0 18px;padding:0;",
  aufgabeLi: "margin-bottom:5px;",
  bsTable:
    "max-width: 650px;border:1px solid #ccc;white-space:nowrap;background:#fff;font-family:Courier New,monospace;width:100%;font-size:0.85em;margin-top:4px;border-collapse:collapse;",
  bsTd: "padding:3px 5px;",
  bsTdRight: "padding:3px 5px;text-align:right;",
  bsTdCenter: "padding:3px 5px;text-align:center;width:36px;",
  belegZeile: "margin:14px 0 4px;padding-top:12px;border-top:1px dashed #ddd;",
  h2: "font-size:1.3em;",
  h3: "font-size:1.1em;",
  liefererLabel: "font-size:0.85em;color:#555;margin-bottom:10px;",
  zusatzLabel: "font-size:0.88em;font-weight:700;color:#888;margin:14px 0 4px;",
  bsLabel: "font-size:0.83em;color:#555;margin-bottom:4px;",
  bsLabelGrau: "font-size:0.83em;color:#888;margin-bottom:4px;",
};

// ============================================================================
// INITIALISIERUNG DER EINGABEELEMENTE
// ============================================================================

// Verdrahtet Käuferauswahl und Werkstoff-Bezeichnungsfelder nach dem Laden der Seite.
document.addEventListener("DOMContentLoaded", () => {
  const kaeuferSelect = document.getElementById("einkaufKaeufer");
  if (kaeuferSelect?.value) kunde = kaeuferSelect.value.trim();
  // Käuferwechsel übernimmt den neuen Unternehmensnamen und dessen Werkstoffe.
  kaeuferSelect.addEventListener("change", () => {
    kunde = kaeuferSelect.value.trim() || "";
    if (kaeuferSelect.value.trim())
      fillBezeichnungsfelderEinkauf(kaeuferSelect.value.trim());
  });

  // Schalter aktiviert/deaktiviert alle drei Bezeichnungsfelder einer Kategorie.
  document
    .querySelectorAll(".werkstoff-bezeichnung-toggle")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const konto = button.dataset.werkstoff;
        if (!konto) return;
        const checkboxes = [0, 1, 2]
          .map((i) => document.getElementById(`aktiv${konto}_${i}`))
          .filter(Boolean);
        if (!checkboxes.length) return;
        const neueAktivierung = !checkboxes.some((cb) => cb.checked);
        checkboxes.forEach((cb) => {
          cb.checked = neueAktivierung;
        });
        aktualisierAvWerkstoffName();
      });
    });

  // Änderungen an Checkboxen oder Bezeichnungstexten aktualisieren die Anzeige.
  document
    .querySelectorAll('.werkstoff-bezeichnung-row input[type="checkbox"]')
    .forEach((checkbox) => {
      checkbox.addEventListener("change", aktualisierAvWerkstoffName);
    });

  document
    .querySelectorAll('.werkstoff-bezeichnung-row input[type="text"]')
    .forEach((input) => {
      input.addEventListener("input", aktualisierAvWerkstoffName);
    });
});

// ============================================================================
// Material names
// ============================================================================
/**
 * Füllt die Werkstoff-Bezeichnungsfelder (AWR, AWF, AWH, AWB) mit den
 * hinterlegten Werkstoffen des ausgewählten Unternehmens.
 */
function fillBezeichnungsfelderEinkauf(unternehmensName) {
  if (!unternehmensName || !yamlData?.length) return;
  const eintrag = yamlData.find(
    (e) => e.unternehmen?.name === unternehmensName,
  );
  const werkstoffe = eintrag?.unternehmen?.werkstoffe;
  if (!werkstoffe) return;
  ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
    const liste = werkstoffe[konto];
    if (!Array.isArray(liste)) return;
    [0, 1, 2].forEach((i) => {
      const el = document.getElementById(`bezeichnung${konto}_${i}`);
      if (!el) return;
      const eintragW = liste[i];
      el.value =
        typeof eintragW === "object" && eintragW !== null
          ? (eintragW.name ?? "")
          : (eintragW ?? "");
    });
  });
  aktualisierAvWerkstoffName();
}

/**
 * Prüft, ob eine einzelne Werkstoff-Bezeichnung für die Generierung
 * angehakt ist. Fehlt die Checkbox, gilt der Eintrag als aktiv.
 *
 * @param {string} kontoKuerzel Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @param {number} index Index des Bezeichnungsfeldes (0–2).
 * @returns {boolean} true, wenn der Eintrag verwendet werden darf.
 */
function istWerkstoffAktiv(kontoKuerzel, index) {
  const checkbox = document.getElementById(`aktiv${kontoKuerzel}_${index}`);
  return !checkbox || checkbox.checked;
}

/**
 * Wählt zufällig eine aktive, nicht leere Werkstoff-Bezeichnung einer
 * Kategorie aus; liefert null, wenn keine vorhanden ist.
 */
function getBezeichnungFuerKonto(kuerzel) {
  const kandidaten = [0, 1, 2]
    .map((i) => {
      if (!istWerkstoffAktiv(kuerzel, i)) return "";
      return (
        document.getElementById(`bezeichnung${kuerzel}_${i}`)?.value?.trim() ||
        ""
      );
    })
    .filter((v) => v.length > 0);
  return kandidaten.length > 0
    ? kandidaten[Math.floor(Math.random() * kandidaten.length)]
    : null;
}

// ============================================================================
// WERKSTOFF-AUSWAHL
// ============================================================================
const AV_WERKSTOFF_KUERZEL = ["AWR", "AWF", "AWH", "AWB"];

/**
 * Liefert alle aktiven Werkstoff-Einträge über alle Kategorien hinweg.
 *
 * @returns {{kuerzel: string, name: string}[]} Verfügbare Werkstoffe.
 */
function avVerfuegbareWerkstoffe() {
  return AV_WERKSTOFF_KUERZEL.flatMap((kuerzel) =>
    avAktiveWerkstoffnamen(kuerzel).map((name) => ({ kuerzel, name })),
  );
}

/**
 * Liefert den aktuell ausgewählten Werkstoff: den zuletzt gewählten, sofern
 * er noch aktiv ist, sonst den ersten aktiven Eintrag.
 *
 * @returns {{kuerzel: string, name: string}|null} Aktueller Werkstoff.
 */
function avAktuellerWerkstoff() {
  const verfuegbar = avVerfuegbareWerkstoffe();
  if (!verfuegbar.length) return null;
  if (
    avZufallsWerkstoff &&
    verfuegbar.some(
      (w) =>
        w.kuerzel === avZufallsWerkstoff.kuerzel &&
        w.name === avZufallsWerkstoff.name,
    )
  ) {
    return { kuerzel: avZufallsWerkstoff.kuerzel, name: avZufallsWerkstoff.name };
  }
  return verfuegbar[0];
}

/**
 * Übernimmt den aktuell gewählten Werkstoff in die globale Auswahl und zeigt
 * dessen Namen im Hinweisfeld an.
 */
function aktualisierAvWerkstoffName() {
  const avWerkstoffName = document.getElementById("avWerkstoffName");
  if (!avWerkstoffName) return;
  const aktuell = avAktuellerWerkstoff();
  avZufallsWerkstoff = aktuell ? { ...aktuell } : null;
  avWerkstoffName.textContent = aktuell
    ? `→ Gewählter Werkstoff: „${aktuell.name}“`
    : "";
}

// ============================================================================
// DROPDOWN-STEUERUNG
// ============================================================================
// Initialisiert Dropdowns, Zufallswerte und Aufgabe, sobald die YAML-Daten vorliegen.
document.addEventListener("DOMContentLoaded", function () {
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    const sel = document.getElementById("einkaufKaeufer");
    if (sel?.value) fillBezeichnungsfelderEinkauf(sel.value.trim());
    befuelleZufallswerte();
    zeigeZufaelligenSatz();
  } else {
    // Wartet einmalig auf das nachgeladene YAML-Ereignis.
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        const sel = document.getElementById("einkaufKaeufer");
        if (sel?.value) fillBezeichnungsfelderEinkauf(sel.value.trim());
        befuelleZufallswerte();
        zeigeZufaelligenSatz();
      },
      { once: true },
    );
  }
});

// ============================================================================
// ZUFALLS- UND FORMATIERUNGSHELFER
// ============================================================================

/**
 * Liefert eine ganzzahlige Zufallszahl zwischen min und max (inklusive).
 */
function rndInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
/**
 * Liefert ein zufälliges Element aus einem Array.
 */
function rndOf(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Formatiert Bezugskosten als Währungsbetrag oder als "frei Haus".
 */
function bzk_anzeige(bzk) {
  return bzk > 0 ? formatCurrency(bzk) : "frei Haus";
}

// ============================================================================
// INPUT-VALIDIERUNG
// ============================================================================
const AV_INPUT_RULES = {
  avMengeA: { label: "Menge A", min: 1, max: 10000, integer: true },
  avMengeB: { label: "Menge B", min: 1, max: 10000, integer: true },
  avEinzelpreisA: {
    label: "Einzelpreis A",
    min: 0.01,
    max: 50000,
    integer: false,
  },
  avEinzelpreisB: {
    label: "Einzelpreis B",
    min: 0.01,
    max: 50000,
    integer: false,
  },
  avRabattA: { label: "Rabatt A", min: 0, max: 40, integer: true },
  avRabattB: { label: "Rabatt B", min: 0, max: 40, integer: true },
  avSkontoA: { label: "Skonto A", min: 0, max: 5, integer: false },
  avSkontoB: { label: "Skonto B", min: 0, max: 5, integer: false },
  avBzkA: { label: "Bezugskosten A", min: 0, max: 500, integer: false },
  avBzkB: { label: "Bezugskosten B", min: 0, max: 500, integer: false },
};

/**
 * Prüft, ob eine Zeichenkette potenziell gefährliche Sonderzeichen enthält.
 */
function enthaeltUnsicherenInhalt(str) {
  return /[<>"'`;&|{}()\[\]\\\/]/.test(str);
}

/**
 * Validiert alle Eingabefelder anhand der Regeln in AV_INPUT_RULES und
 * markiert fehlerhafte Felder. Liefert Gesamtergebnis und Fehlermeldungen.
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
 * Zeigt Validierungsfehler als Banner vor dem Aufgaben-Button an bzw.
 * entfernt ein altes Banner, wenn keine Fehler vorliegen.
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

/** Fügt einmalig das CSS für fehlerhafte Eingabefelder in den Dokumentkopf ein. */
(function injectValidierungsCSS() {
  if (document.getElementById("av-validierung-style")) return;
  const s = document.createElement("style");
  s.id = "av-validierung-style";
  s.textContent = `.av-input-fehler{border-color:#e53935!important;background:#fff5f5!important;}`;
  document.head.appendChild(s);
})();

// ============================================================================
// ZUFALLSDATEN FÜR ANGEBOTE
// ============================================================================
/**
 * Erzeugt zwei ähnliche, gerundete Einzelpreise aus einem festen Preis-Pool.
 */
function genAehnlicheEinzelpreise() {
  const pool = [
    5, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 75, 80, 90,
    100, 120, 150, 180, 200, 250, 300, 350, 400, 500,
  ];
  const basis = rndOf(pool);
  const delta = Math.round(basis * (rndInt(5, 15) / 100) * 2) / 2;
  return {
    epA: Math.max(0.01, Math.round(basis * 100) / 100),
    epB: Math.max(
      0.01,
      Math.round(Math.max(0.01, rndOf([basis - delta, basis + delta])) * 100) /
        100,
    ),
  };
}

/**
 * Erzeugt zwei ähnliche Einzelpreise innerhalb der in der YAML hinterlegten
 * Preisspanne.
 *
 * @param {number} min Untere Grenze der Preisspanne.
 * @param {number} max Obere Grenze der Preisspanne.
 * @returns {{epA: number, epB: number}} Einzelpreise für Angebot A und B.
 */
function genAehnlicheEinzelpreiseInSpanne(min, max) {
  const pool = [
    5, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 75, 80, 90,
    100, 120, 150, 180, 200, 250, 300, 350, 400, 500,
  ];
  /** Rundet eine Zahl auf zwei Nachkommastellen. */
  const runde = (n) => Math.round(n * 100) / 100;
  const von = Math.max(0.01, runde(Number(min)));
  const bis = Math.max(von, runde(Number(max)));
  const imBereich = pool.filter((p) => p >= von && p <= bis);
  const basis = imBereich.length
    ? rndOf(imBereich)
    : runde(von + Math.random() * (bis - von));
  if (bis <= von) return { epA: von, epB: von };
  const delta = Math.max(0.01, runde(basis * (rndInt(5, 15) / 100)));
  const kandidaten = [
    Math.max(von, runde(basis - delta)),
    Math.min(bis, runde(basis + delta)),
  ].filter((p) => p !== basis);
  let epB = kandidaten.length
    ? rndOf(kandidaten)
    : basis === von
      ? bis
      : von;
  if (epB === basis) epB = basis === von ? bis : von;
  return { epA: basis, epB };
}

/**
 * Liefert die aktiven Werkstoff-Bezeichnungen einer Kategorie.
 *
 * @param {string} kuerzel Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @returns {string[]} Aktive Bezeichnungen.
 */
function avAktiveWerkstoffnamen(kuerzel) {
  return [0, 1, 2]
    .filter((i) => istWerkstoffAktiv(kuerzel, i))
    .map(
      (i) =>
        document.getElementById(`bezeichnung${kuerzel}_${i}`)?.value?.trim() ||
        "",
    )
    .filter((v) => v.length > 0);
}

/**
 * Sucht einen Werkstoff in den YAML-Daten des ausgewählten Modellunternehmens.
 *
 * @param {string} kuerzel Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @param {string} name Anzeigename des Werkstoffs.
 * @returns {{name: string, einheit: string, preis_min: number|null,
 *   preis_max: number|null}|null} YAML-Eintrag oder null.
 */
function avFindeWerkstoffInYaml(kuerzel, name) {
  if (
    !name ||
    typeof yamlData === "undefined" ||
    !Array.isArray(yamlData)
  )
    return null;
  /** Vereinheitlicht Werkstoffnamen für den Vergleich (ohne "von", klein geschrieben). */
  const normalisiere = (wert) =>
    String(wert || "")
      .replace(/^von\s+/i, "")
      .trim()
      .toLowerCase();
  const gesucht = normalisiere(name);
  if (!gesucht) return null;
  const unternehmensName =
    document.getElementById("einkaufKaeufer")?.value?.trim() || "";
  const unternehmen = yamlData.find(
    (e) => e.unternehmen?.name === unternehmensName,
  )?.unternehmen;
  const liste = unternehmen?.werkstoffe?.[kuerzel];
  if (!Array.isArray(liste)) return null;
  for (const eintrag of liste) {
    if (!eintrag) continue;
    if (typeof eintrag === "string") {
      if (normalisiere(eintrag) === gesucht) {
        return { name: eintrag, einheit: "", preis_min: null, preis_max: null };
      }
      continue;
    }
    if (
      typeof eintrag === "object" &&
      normalisiere(eintrag.name) === gesucht
    ) {
      const min = Number(String(eintrag.preis_min ?? "").replace(",", "."));
      const max = Number(String(eintrag.preis_max ?? "").replace(",", "."));
      return {
        name: String(eintrag.name || name),
        einheit: eintrag.einheit ? String(eintrag.einheit).trim() : "",
        preis_min: Number.isFinite(min) ? min : null,
        preis_max: Number.isFinite(max) ? max : null,
      };
    }
  }
  return null;
}

/**
 * Setzt die Mengeneinheit im Auswahlfeld; fehlt sie in den Optionen, wird sie
 * aus der YAML übernommen und als eigene Option ergänzt.
 *
 * @param {string} einheit Einheit aus der YAML.
 * @returns {void}
 */
function avSetzeEinheitAusYaml(einheit) {
  const select = document.getElementById("avEinheit");
  const wert = String(einheit || "").trim();
  if (!select || !wert) return;
  const custom = select.querySelector('option[data-yaml-einheit="1"]');
  let option = Array.from(select.options).find((o) => o.value === wert);
  if (option) {
    if (custom && custom !== option) custom.remove();
  } else {
    option = custom || document.createElement("option");
    option.dataset.yamlEinheit = "1";
    option.value = wert;
    option.textContent = wert;
    if (!custom) select.appendChild(option);
  }
  select.value = wert;
}

// ============================================================================
// ZUFALLSWERTE IN FELDER SCHREIBEN
// ============================================================================
/**
 * Füllt die Aufgabenfelder mit zufälligen Werten für Werkstoff, Menge,
 * Einzelpreise, Rabatte, Skonti und Bezugskosten und aktualisiert die Anzeige.
 */
function befuelleZufallswerte() {
  const verfuegbar = avVerfuegbareWerkstoffe();
  const gewaehlt = verfuegbar.length ? rndOf(verfuegbar) : null;
  avZufallsWerkstoff = gewaehlt ? { ...gewaehlt } : null;
  const yamlWerkstoff = gewaehlt
    ? avFindeWerkstoffInYaml(gewaehlt.kuerzel, gewaehlt.name)
    : null;
  if (yamlWerkstoff?.einheit) avSetzeEinheitAusYaml(yamlWerkstoff.einheit);
  const hatPreisspanne =
    yamlWerkstoff &&
    yamlWerkstoff.preis_min !== null &&
    yamlWerkstoff.preis_max !== null &&
    yamlWerkstoff.preis_max >= yamlWerkstoff.preis_min &&
    yamlWerkstoff.preis_max > 0;
  const ep = hatPreisspanne
    ? genAehnlicheEinzelpreiseInSpanne(
        yamlWerkstoff.preis_min,
        yamlWerkstoff.preis_max,
      )
    : genAehnlicheEinzelpreise();
  const menge = rndOf([100, 200, 250, 500, 600, 800, 1000, 2000]);
  document.getElementById("avMengeA").value = menge;
  document.getElementById("avMengeB").value = menge;
  document.getElementById("avEinzelpreisA").value = ep.epA;
  document.getElementById("avEinzelpreisB").value = ep.epB;
  document.getElementById("avRabattA").value = rndOf([5, 10, 15, 20]);
  document.getElementById("avRabattB").value = rndOf([5, 10, 15, 20]);
  document.getElementById("avSkontoA").value = rndOf([0, 2, 3]);
  document.getElementById("avSkontoB").value = rndOf([0, 2, 3]);
  document.getElementById("avBzkA").value = rndOf([
    0, 0, 25, 50, 75, 100, 125, 150, 175, 200,
  ]);
  document.getElementById("avBzkB").value = rndOf([
    0, 0, 25, 50, 75, 100, 125, 150, 175, 200,
  ]);
  aktualisierAvWerkstoffName();
}

// ============================================================================
// KONTENPLAN
// ============================================================================
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const VORST = kontoLabel("2600"); // Vorsteuer
const VORST_ABK = kontoLabel("2600", true);

const kuerzelZuKonto = {
  AWR: kontoLabel("6000"),
  AWF: kontoLabel("6010"),
  AWH: kontoLabel("6020"),
  AWB: kontoLabel("6030"),
};
const kuerzelZuBZKKonto = {
  AWR: kontoLabel("6001"),
  AWF: kontoLabel("6011"),
  AWH: kontoLabel("6021"),
  AWB: kontoLabel("6031"),
};
const kuerzelZuWerkstoff = {
  AWR: "Rohstoffe",
  AWF: "Fremdbauteile",
  AWH: "Hilfsstoffe",
  AWB: "Betriebsstoffe",
};

/**
 * Entfernt bei Bedarf die führende Kontonummer aus einer Kontobezeichnung.
 */
function formatKonto(kontoStr, ohneNummern) {
  return ohneNummern ? kontoStr.replace(/^\d+\s+/, "") : kontoStr;
}

// ============================================================================
// DROPDOWNS
// ============================================================================
/**
 * Prüft, ob eine Branchenbezeichnung auf die Werkstoffbranche hinweist.
 */
function istWerkstoffBranche(b) {
  return (b || "").toLowerCase().includes("werkstoff");
}

/**
 * Füllt die Unternehmens-Dropdowns für Käufer und Lieferanten mit sortierten
 * YAML-Unternehmen; bevorzugt Werkstoffunternehmen für die Lieferanten.
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) return;
  const sorted = [...yamlData].sort((a, b) => {
    const bA = a.unternehmen?.branche || "",
      bB = b.unternehmen?.branche || "";
    return bA !== bB
      ? bA.localeCompare(bB)
      : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const wFirmen = sorted.filter((c) =>
    istWerkstoffBranche(c.unternehmen?.branche),
  );
  const liefFirmen = wFirmen.length >= 2 ? wFirmen : sorted;
  const kaeuferSel = document.getElementById("einkaufKaeufer");
  const liefASel = document.getElementById("einkaufLiefererA");
  const liefBSel = document.getElementById("einkaufLiefererB");

  /** Leert ein Dropdown und setzt eine deaktivierte Platzhalteroption. */
  const clear = (sel) => {
    if (!sel) return;
    sel.innerHTML = "";
    const o = document.createElement("option");
    o.value = "";
    o.text = "— bitte Unternehmen auswählen —";
    o.disabled = true;
    o.selected = true;
    sel.appendChild(o);
  };
  clear(kaeuferSel);
  clear(liefASel);
  clear(liefBSel);

  // Käuferauswahl erhält alle Unternehmen, Lieferantenauswahl die Werkstoffunternehmen.
  sorted.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const t = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    const o = document.createElement("option");
    o.value = u.name;
    o.textContent = t;
    if (kaeuferSel) kaeuferSel.appendChild(o.cloneNode(true));
  });
  liefFirmen.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const t = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    const oA = document.createElement("option");
    oA.value = u.name;
    oA.textContent = t;
    if (liefASel) liefASel.appendChild(oA);
    if (liefBSel) liefBSel.appendChild(oA.cloneNode(true));
  });
  if (liefASel?.options.length > 1) liefASel.selectedIndex = 1;
  if (liefBSel?.options.length > 2) liefBSel.selectedIndex = 2;
}

// ============================================================================
// BELEG-URL
// ============================================================================

/**
 * Baut die URL zur Belegerzeugung (Eingangsrechnung) mit allen Angebotsdaten.
 */
function erzeugeURLFuerAngebotsvergleich(d) {
  const p = new URLSearchParams();
  const now = new Date();
  p.set("beleg", "rechnung");
  const menge =
    d.menge !== undefined && !isNaN(d.menge) ? String(d.menge) : "1";
  const einheit = (d.einheit || "Stk.").trim();
  if (d.einzelpreis) {
    p.set("einzelpreis1", String(d.einzelpreis));
  } else if (d.listeneinkaufspreis) {
    p.set("einzelpreis1", parseNumericValue(d.listeneinkaufspreis));
  }
  if (d.rabattSatz && parseFloat(d.rabattSatz) > 0)
    p.set("rabatt", d.rabattSatz);
  if (
    d.bezugskostenWert &&
    parseFloat(parseNumericValue(d.bezugskostenWert)) > 0
  )
    p.set("bezugskosten", parseNumericValue(d.bezugskostenWert));
  if (d.skontoSatz && parseFloat(d.skontoSatz) > 0)
    p.set("skonto", d.skontoSatz);
  if (d.werkstoff) p.set("artikel1", d.werkstoff);
  const ks = document.getElementById("einkaufKaeufer");
  if (ks?.value) p.set("kunde", ks.value.trim());
  if (d.lieferer) p.set("lieferer", d.lieferer);
  p.set("menge1", menge);
  p.set("einheit1", einheit);
  p.set("umsatzsteuer", "19");
  p.set("tag", now.getDate().toString().padStart(2, "0"));
  p.set("monat", (now.getMonth() + 1).toString().padStart(2, "0"));
  return `belege.html?${p.toString()}`;
}

let avMailRegistrierung = [];
/**
 * Registriert die Daten eines Angebots für den Mail-Beleg und liefert den Index.
 */
function avMailQuelleAnlegen(buchstabe, daten) {
  avMailRegistrierung.push({ buchstabe: buchstabe, daten: daten });
  return avMailRegistrierung.length - 1;
}
/**
 * Erzeugt die Mail-Beleg-URL für einen zuvor registrierten Angebotsdatensatz.
 */
function avMailUrlErzeugen(quelleIdx) {
  const eintrag = avMailRegistrierung[quelleIdx] || {};
  return erzeugeMailURLAngebotsvergleich(
    eintrag.daten || {},
    eintrag.buchstabe || "A",
  );
}
window.avMailUrlErzeugen = avMailUrlErzeugen;

/**
 * Baut die URL für den Mail-Beleg eines Angebots (Absender, Empfänger,
 * Betreff und Angebotstext).
 */
function erzeugeMailURLAngebotsvergleich(d, buchstabe) {
  const p = new URLSearchParams();
  const ks = document.getElementById("einkaufKaeufer");
  const lfSel = document.getElementById(
    buchstabe === "A" ? "einkaufLiefererA" : "einkaufLiefererB",
  );
  const liefererName = (lfSel?.value || "").trim() || "Lieferant " + buchstabe;
  p.set("beleg", "email");
  p.set("vorlage", "mail3.html");
  if (liefererName) p.set("absender", liefererName);
  if (ks?.value) p.set("empfaenger", ks.value.trim());
  p.set("betreff", `Angebot ${buchstabe} – ${d.werkstoff || "Werkstoffe"}`);
  p.set("text", erzeugeAngebotsvergleichMailText(d));
  return `belege.html?${p.toString()}`;
}

/**
 * Erstellt den Angebotstext für die Mail mit Preis, Rabatt, Skonto und
 * Bezugskosten.
 */
function erzeugeAngebotsvergleichMailText(d) {
  const ep = formatCurrency(d.einzelpreis);
  const menge = d.menge;
  const einheit = d.einheit || "Stk.";
  let text = `vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen ein Angebot über ${menge} ${einheit} ${d.werkstoff || "Werkstoffe"}: `;
  text += `Der Listenpreis beträgt ${ep} je ${einheit.replace(/\.$/, "")}. `;
  if (d.rabattSatz && parseFloat(d.rabattSatz) > 0) {
    text += `Bei dieser Abnahmemenge gewähren wir Ihnen einen Rabatt von ${d.rabattSatz} %. `;
  }
  if (d.skontoSatz && parseFloat(d.skontoSatz) > 0) {
    text += `Bei Zahlung innerhalb der Skontofrist gewähren wir Ihnen ${d.skontoSatz} % Skonto. `;
  }
  if (
    d.bezugskostenWert &&
    parseFloat(parseNumericValue(d.bezugskostenWert)) > 0
  ) {
    text += `Hinzu kommen Bezugskosten in Höhe von ${d.bezugskostenWert}. `;
  }
  text += `Wir freuen uns auf Ihre Bestellung und stehen für Rückfragen gerne zur Verfügung.`;
  return text;
}

// ============================================================================
// KALKULATION
// ============================================================================
/**
 * Berechnet die Einkaufskalkulation von Listen- bis Einstandspreis inklusive
 * Vorsteuer und Bruttobetrag.
 */
function berechneKalkulation(listenpreis, rabatt, skonto, bezugskosten) {
  const lep = roundToTwoDecimals(listenpreis);
  const rabattBetrag = roundToTwoDecimals((lep * rabatt) / 100);
  const zep = roundToTwoDecimals(lep - rabattBetrag);
  const skontoBetrag = roundToTwoDecimals((zep * skonto) / 100);
  const bep = roundToTwoDecimals(zep - skontoBetrag);
  const esp = roundToTwoDecimals(bep + bezugskosten);
  const vorsteuer = roundToTwoDecimals((zep * UST_REGEL) / 100);
  const brutto = roundToTwoDecimals(zep + vorsteuer);
  return {
    lep,
    rabattBetrag,
    rabatt,
    zep,
    skontoBetrag,
    skonto,
    bep,
    bezugskosten,
    esp,
    vorsteuer,
    brutto,
  };
}

// ============================================================================
// NM-FAKTOREN
// ============================================================================
/**
 * Rendert eine Sternebewertung als farbiges HTML mit gefüllten und leeren Sternen.
 */
function sterne(n) {
  const f = Math.max(0, Math.min(5, n));
  return `<span style="${S.sternGold}">${"★".repeat(f)}</span><span style="${S.sternGrau}">${"☆".repeat(5 - f)}</span>`;
}

/**
 * Erzeugt zufällige nichtmonetäre Angebotsfaktoren (Qualität, Lieferzeit,
 * Zahlungsziel, Mindestmenge, Zuverlässigkeit und Service).
 */
function nmRand() {
  const q = rndInt(2, 5);
  const qt = [
    "",
    "",
    "mangelhaft",
    "ausreichend",
    "befriedigend",
    "gut",
    "sehr gut",
  ];
  return {
    qualitaet: q,
    qualitaetText: qt[q],
    lieferzeit: rndOf([3, 5, 7, 10, 14, 21]),
    zahlungsziel: rndOf([14, 21, 30, 45, 60]),
    mindestmenge: rndOf([1, 5, 10, 20, 50, 100]),
    zuverlaessigkeit: rndInt(2, 5),
    service: rndInt(2, 5),
  };
}

/**
 * Rendert die Tabelle der nichtmonetären Angebotsfaktoren als HTML.
 */
function renderNmParameterTabelle(nm, einheit) {
  /** Baut ein einzelnes Label-Wert-Element für das Parameterraster. */
  const item = (l, w) =>
    `<div style="${S.nmItem}"><span style="${S.nmLabel}">${l}</span><span style="${S.nmWert}">${w}</span></div>`;
  return `
<div style="${S.nmAbschnitt}">Weitere Angaben</div>
<div style="${S.nmGrid}">
  ${item("Qualität", `${sterne(nm.qualitaet)} (${nm.qualitaetText})`)}
  ${item("Lieferzeit", `${nm.lieferzeit} Tage`)}
  ${item("Zahlungsziel", `${nm.zahlungsziel} Tage`)}
  ${item("Mindestbestellmenge", `${nm.mindestmenge} ${einheit || "Einh."}`)}
  ${item("Lieferzuverlässigkeit", sterne(nm.zuverlaessigkeit))}
  ${item("Service / Support", sterne(nm.service))}
</div>`;
}

// ============================================================================
// BUCHUNGSSATZ-BLOCK
// ============================================================================
/**
 * Erstellt die Buchungssatz-Tabelle mit Werkstoffkonto, optionalem
 * Bezugskostenkonto, Vorsteuer und Verbindlichkeitenkonto.
 */
function renderBuchungssatzBlock(
  kalk,
  kontoHauptStr,
  kontoBzkStr,
  konto2Str,
  ohneNummern,
) {
  const k1 = formatKonto(kontoHauptStr, ohneNummern);
  const kBzk = formatKonto(kontoBzkStr, ohneNummern);
  const k2 = formatKonto(konto2Str, ohneNummern);
  const kVst = ohneNummern ? VORST_ABK : VORST;
  /** Formatiert einen Betrag als Währung. */
  const fmt = (v) => formatCurrency(v);
  const hasBzk = kalk.bezugskosten > 0;
  const nettoGes = roundToTwoDecimals(kalk.zep + kalk.bezugskosten);
  const vstGes = roundToTwoDecimals((nettoGes * UST_REGEL) / 100);
  const bruttoGes = roundToTwoDecimals(nettoGes + vstGes);

  // Sollbuchungen: Werkstoff, bei Bedarf Bezugskosten und Vorsteuer.
  let rows = `
  <tr>
    <td style="${S.bsTd};min-width:120px;">${k1}</td>
    <td style="${S.bsTdRight}">${fmt(kalk.zep)}</td>
    <td style="${S.bsTdCenter}"></td>
    <td style="${S.bsTd}"></td>
    <td style="${S.bsTdRight}"></td>
  </tr>`;
  if (hasBzk)
    rows += `
  <tr>
    <td style="${S.bsTd}">${kBzk}</td>
    <td style="${S.bsTdRight}">${fmt(kalk.bezugskosten)}</td>
    <td style="${S.bsTdCenter}"></td>
    <td style="${S.bsTd}"></td>
    <td style="${S.bsTdRight}"></td>
  </tr>`;
  rows += `
  <tr>
    <td style="${S.bsTd}">${kVst}</td>
    <td style="${S.bsTdRight}">${fmt(hasBzk ? vstGes : kalk.vorsteuer)}</td>
    <td style="${S.bsTdCenter}">an</td>
    <td style="${S.bsTd}">${k2}</td>
    <td style="${S.bsTdRight}">${fmt(hasBzk ? bruttoGes : kalk.brutto)}</td>
  </tr>`;
  return `<table style="${S.bsTable}"><tbody>${rows}</tbody></table>`;
}

// ============================================================================
// KALKULATIONS-ZEILEN HELPER
// ============================================================================
/**
 * Baut eine normale Kalkulationszeile mit zwei Spalten (Label und Wert).
 */
function kalkZeileNormal(label, wert) {
  return `<tr><td style="${S.kalkNormalTd}">${label}</td><td style="${S.kalkNormalTdR}">${wert}</td></tr>`;
}
/**
 * Baut eine normale Kalkulationszeile mit zwei zusätzlichen Prozentspalten.
 */
function kalkZeileNormalPct(label, wert, pct1 = "", pct2 = "") {
  return `<tr><td style="${S.kalkNormalTd}">${label}</td><td style="${S.kalkNormalTdR}">${wert}</td><td style="${S.kalkPctTd}">${pct1}</td><td style="${S.kalkPctTd}">${pct2}</td></tr>`;
}
/**
 * Baut eine hervorgehobene Ergebniszeile mit zwei Spalten (Label und Wert).
 */
function kalkZeileErgebnis(label, wert) {
  return `<tr><td style="${S.kalkErgebnisTd}">${label}</td><td style="${S.kalkErgebnisTdR}">${wert}</td></tr>`;
}
/**
 * Baut eine hervorgehobene Ergebniszeile mit zwei zusätzlichen Prozentspalten.
 */
function kalkZeileErgebnisPct(label, wert, pct1 = "", pct2 = "") {
  return `<tr><td style="${S.kalkErgebnisTd}">${label}</td><td style="${S.kalkErgebnisTdR}">${wert}</td><td style="${S.kalkPctResultTd}">${pct1}</td><td style="${S.kalkPctResultTd}">${pct2}</td></tr>`;
}

// ============================================================================
// Main function: offer comparison
// ============================================================================
/**
 * Generiert den vollständigen Angebotsvergleich: Aufgabe mit beiden Angeboten,
 * Musterlösung, Buchungssätze, Beleg-Buttons und KI-Prompt-Eintrag.
 */
function zeigeZufaelligenSatz() {
  // Eingaben prüfen und bei Fehlern abbrechen.
  const validierung = validiereAlleInputs();
  zeigeValidierungsFehler(validierung.errors);
  if (!validierung.valid) return;
  const aktuellerWerkstoff = avAktuellerWerkstoff();
  const alleNamenLeer = AV_WERKSTOFF_KUERZEL.every((k) =>
    [0, 1, 2].every(
      (i) =>
        !document.getElementById(`bezeichnung${k}_${i}`)?.value?.trim(),
    ),
  );
  if (!aktuellerWerkstoff && !alleNamenLeer) {
    zeigeModal("Bitte haken Sie mindestens eine Werkstoff-Bezeichnung an.");
    return;
  }

  // Ausgabecontainer und Beleg-Button-Spalte leeren.
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column");
  if (!container || !buttonColumn) return;
  container.innerHTML = "";
  buttonColumn.innerHTML = "";
  letzteGenerierteGfListeEinkauf = [];

  // Werkstoffkonto, Bezugskostenkonto und Anzeigenamen aus der Auswahl ableiten.
  const kuerzel = aktuellerWerkstoff?.kuerzel || "AWR";
  if (aktuellerWerkstoff) avZufallsWerkstoff = { ...aktuellerWerkstoff };
  const kontoHauptStr = kuerzelZuKonto[kuerzel] || kontoLabel("6000");
  const kontoBzkStr = kuerzelZuBZKKonto[kuerzel] || kontoLabel("6001");
  const werkstoffTypName = kuerzelZuWerkstoff[kuerzel] || "Rohstoffe";
  const werkstoffAnzeige = aktuellerWerkstoff?.name || werkstoffTypName;
  const konto2Str = VE;
  const ohneNummern =
    document.getElementById("avOhneKontonummern")?.checked || false;

  const nameA =
    document.getElementById("einkaufLiefererA")?.value || "Lieferant A";
  const nameB =
    document.getElementById("einkaufLiefererB")?.value || "Lieferant B";
  const kaeuferName =
    document.getElementById("einkaufKaeufer")?.value?.trim() ||
    String(kunde).replace(/<[^>]+>/g, "");
  const einheit = (
    document.getElementById("avEinheit")?.value || "Stk."
  ).trim();

  /**
   * Liest einen numerischen Wert aus einem Eingabefeld oder liefert den Standardwert.
   */
  function leseInput(id, def) {
    const el = document.getElementById(id);
    if (!el || el.value === "") return def;
    const v = parseFloat(el.value);
    return isNaN(v) ? def : v;
  }

  // Eingabewerte beider Angebote lesen und Kalkulationen berechnen.
  const mengeA = leseInput("avMengeA", 100);
  const mengeB = leseInput("avMengeB", mengeA);
  const epA = leseInput("avEinzelpreisA", 50);
  const epB = leseInput("avEinzelpreisB", 50);
  const lepA = roundToTwoDecimals(mengeA * epA);
  const lepB = roundToTwoDecimals(mengeB * epB);

  const rabattA = leseInput("avRabattA", 10);
  const skontoA = leseInput("avSkontoA", 2);
  const bzkA = leseInput("avBzkA", 0);
  const kalkA = berechneKalkulation(lepA, rabattA, skontoA, bzkA);

  const rabattB = leseInput("avRabattB", 10);
  const skontoB = leseInput("avSkontoB", 2);
  const bzkB = leseInput("avBzkB", 0);
  const kalkB = berechneKalkulation(lepB, rabattB, skontoB, bzkB);

  // Zufällige nichtmonetäre Faktoren und günstigstes Angebot bestimmen.
  const nmA = nmRand();
  const nmB = nmRand();

  const istAGuenstig = kalkA.esp <= kalkB.esp;
  const guenstigerName = istAGuenstig ? nameA : nameB;
  const guenstigerBrief = istAGuenstig ? "A" : "B";
  const teuerEsp = istAGuenstig ? kalkB.esp : kalkA.esp;
  const diff = formatCurrency(Math.abs(kalkA.esp - kalkB.esp));

  // Belegdaten und URLs für Mail-Angebote und Eingangsrechnung vorbereiten.
  const belegDatenA = {
    listeneinkaufspreis: formatCurrency(kalkA.lep),
    rabattSatz: String(kalkA.rabatt),
    bezugskostenWert: formatCurrency(kalkA.bezugskosten),
    skontoSatz: String(kalkA.skonto),
    werkstoff: werkstoffAnzeige,
    lieferer: nameA,
    einzelpreis: epA,
    menge: mengeA,
    einheit: einheit,
  };
  const belegDatenB = {
    listeneinkaufspreis: formatCurrency(kalkB.lep),
    rabattSatz: String(kalkB.rabatt),
    bezugskostenWert: formatCurrency(kalkB.bezugskosten),
    skontoSatz: String(kalkB.skonto),
    werkstoff: werkstoffAnzeige,
    lieferer: nameB,
    einzelpreis: epB,
    menge: mengeB,
    einheit: einheit,
  };
  const belegDaten = istAGuenstig ? belegDatenA : belegDatenB;
  const belegUrl = erzeugeURLFuerAngebotsvergleich(belegDaten);
  const mailQuelleA = avMailQuelleAnlegen("A", belegDatenA);
  const mailQuelleB = avMailQuelleAnlegen("B", belegDatenB);

  // Hinweis zur Kaufentscheidung anhand der nichtmonetären Faktoren formulieren.
  const guenstigerNm = istAGuenstig ? nmA : nmB;
  const teurerNm = istAGuenstig ? nmB : nmA;
  const teuereName = istAGuenstig ? nameB : nameA;
  let nmHinweis = "";
  if (teurerNm.qualitaet > guenstigerNm.qualitaet)
    nmHinweis = `${teuereName} bietet jedoch eine höhere Qualität (${teurerNm.qualitaetText}) – das kann je nach Produktionsanforderungen die Entscheidung beeinflussen.`;
  else if (teurerNm.lieferzeit < guenstigerNm.lieferzeit)
    nmHinweis = `${teuereName} liefert schneller (${teurerNm.lieferzeit} vs. ${guenstigerNm.lieferzeit} Tage) – bei engen Produktionsterminen kann das ausschlaggebend sein.`;
  else
    nmHinweis = `Bei ähnlichen nichtmonetären Faktoren spricht der günstigere Preis klar für ${guenstigerName}.`;

  // Generierte Daten für spätere Exporte (SCORM/Moodle) zwischenspeichern.
  letzteAngebotsvergleichDaten = {
    kaeuferName,
    nameA,
    nameB,
    einheit,
    mengeA,
    mengeB,
    epA,
    epB,
    rabattA,
    rabattB,
    skontoA,
    skontoB,
    bzkA,
    bzkB,
    kalkA,
    kalkB,
    nmA,
    nmB,
    werkstoffAnzeige,
    werkstoffTypName,
    kontoHauptStr,
    kontoBzkStr,
    konto2Str,
    ohneNummern,
    istAGuenstig,
    guenstigerName,
    guenstigerBrief,
    teurerName: istAGuenstig ? nameB : nameA,
    teurerBrief: istAGuenstig ? "B" : "A",
    diff,
  };

  // Aufgabenkarten für Angebot A und B sowie Aufgabenstellung aufbauen.
  const karteA_aufgabe = `
<div style="${S.aKarte}">
  <div style="${S.aKarteTitel}">Angebot A </div>
  <div style="${S.liefererLabel}">Lieferer: <strong>${nameA}</strong></div>
  <table style="${S.kalkTable_a}">
    ${kalkZeileErgebnis("<strong>Einstandspreis (ESP)</strong>", `<strong>${formatCurrency(kalkA.esp)}</strong>`)}
    <tr>
      <td style="${S.kalkNormalTd};color:#555;font-size:0.92em;">Lieferung</td>
      <td style="${S.kalkNormalTdR};color:#555;font-size:0.92em;">${bzk_anzeige(kalkA.bezugskosten)}</td>
    </tr>
  </table>
  ${renderNmParameterTabelle(nmA, einheit)}
</div>`;

  const karteB_aufgabe = `
<div style="${S.aKarteAufgabe}">
  <div style="${S.aKarteTitel}">Angebot B</div>
  <div style="${S.liefererLabel}">Lieferer: <strong>${nameB}</strong></div>
  <table style="${S.kalkTable_a}">
    ${kalkZeileNormal("Einzelpreis", formatCurrency(epB))}
    ${kalkZeileNormal("Liefererrabatt", `${kalkB.rabatt}&nbsp;%`)}
    ${kalkZeileNormal("Liefererskonto", `${kalkB.skonto}&nbsp;%`)}
    ${kalkZeileNormal("Lieferung", bzk_anzeige(bzkB))}
  </table>
  ${renderNmParameterTabelle(nmB, einheit)}
</div>`;

  const aufgabeHtml = `
<h2 style="${S.h2}">Aufgabe – Angebotsvergleich</h2>
<div style="${S.aufgabeBox}">
  <p>${kaeuferName} benötigt ${mengeB}&nbsp;${einheit} ${werkstoffAnzeige} (${werkstoffTypName}) und erhält zwei Angebote:</p>
  <ol style="${S.aufgabeOl}">
    <li style="${S.aufgabeLi}">Erstelle für das Angebot von <i>${nameB}</i> die vollständige Einkaufskalkulation und berechne den Einstandspreis.</li>
    <li style="${S.aufgabeLi}">Vergleiche beide Angebote und triff eine begründete Kaufentscheidung unter Berücksichtigung eines nichtmonetären Faktors.</li>
    <li style="${S.aufgabeLi}">Bilde den Buchungssatz für den Einkauf der ${werkstoffAnzeige}, wenn sich ${kaeuferName} für das Angebot von <i>${guenstigerName}</i> entscheidet. Es geht eine Eingangsrechnung ein.</li>
  </ol>
</div>`;

  // Buttons für Mail-Angebote und Eingangsrechnung erzeugen.
  const belegHtml = `
  <div style="${S.belegZeile}; margin-top:20px;">
    <button class="geschaeftsfall-beleg-button" data-url="${avMailUrlErzeugen(mailQuelleA).replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            style="width:100%;padding:10px 12px;font-size:14px;margin-bottom:8px;">
      📧 Angebot A per Mail (${nameA})
    </button>
    <button class="geschaeftsfall-beleg-button" data-url="${avMailUrlErzeugen(mailQuelleB).replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            style="width:100%;padding:10px 12px;font-size:14px;margin-bottom:8px;">
      📧 Angebot B per Mail (${nameB})
    </button>
    <button class="geschaeftsfall-beleg-button" data-url="${belegUrl.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            style="width:100%;padding:10px 12px;font-size:14px;">
      📄 Eingangsrechnung erstellen
    </button>
  </div>`;

  // Musterlösung zur Einkaufskalkulation von Angebot B.
  const karteB_loesung = `
<div style="${S.lKarte}">
  <div style="${S.lKarteTitel}">
    Lösung: Kalkulation Angebot B – ${nameB}
    ${!istAGuenstig ? "<strong>(günstigster Einstandspreis)</strong>" : ""}
  </div>
  <table style="${S.kalkTable}">
    ${kalkZeileNormalPct("Listeneinkaufspreis (gesamt)", formatCurrency(kalkB.lep), "100&nbsp;%")}
    ${kalkZeileNormalPct("− Liefererrabatt", `− ${formatCurrency(kalkB.rabattBetrag)}`, `${kalkB.rabatt}&nbsp;%`)}
    ${kalkZeileErgebnisPct("= Zieleinkaufspreis", formatCurrency(kalkB.zep), `${100 - kalkB.rabatt}&nbsp;%`, "100&nbsp;%")}
    ${kalkZeileNormalPct("− Liefererskonto", `− ${formatCurrency(kalkB.skontoBetrag)}`, "", `${kalkB.skonto}&nbsp;%`)}
    ${kalkZeileErgebnisPct("= Bareinkaufspreis", formatCurrency(kalkB.bep), "", `${100 - kalkB.skonto}&nbsp;%`)}
    ${kalkZeileNormalPct("+ Bezugskosten", bzk_anzeige(kalkB.bezugskosten))}
    ${kalkZeileErgebnisPct("= Einstandspreis", `<strong>${formatCurrency(kalkB.esp)}</strong>`)}
  </table>
</div>`;

  let lieferzeitHinweis = "";
  if (nmA.lieferzeit < nmB.lieferzeit) {
    lieferzeitHinweis =
      `Angebot A (${nameA}) liefert in ${nmA.lieferzeit} Tagen und damit schneller ` +
      `als Angebot B (${nmB.lieferzeit} Tage) – die Lieferzeit spricht für Angebot A.`;
  } else if (nmB.lieferzeit < nmA.lieferzeit) {
    lieferzeitHinweis =
      `Angebot B (${nameB}) liefert in ${nmB.lieferzeit} Tagen und damit schneller ` +
      `als Angebot A (${nmA.lieferzeit} Tage) – die Lieferzeit spricht für Angebot B.`;
  } else {
    lieferzeitHinweis =
      `Beide Angebote liefern in ${nmA.lieferzeit} Tagen – die Lieferzeit spricht ` +
      `für keines der beiden Angebote.`;
  }

  const fazitHtml = `
<div style="margin-top:16px;line-height:1.7;">
  <strong>Preisvergleich:</strong>
  Angebot ${guenstigerBrief} (${guenstigerName}) ist mit einem Einstandspreis von
  <strong>${formatCurrency(istAGuenstig ? kalkA.esp : kalkB.esp)}</strong>
  um <strong>${diff}</strong> günstiger als Angebot ${istAGuenstig ? "B" : "A"}
  (${formatCurrency(teuerEsp)}).
</div>
<div style="margin-top:8px;line-height:1.7;">
  <strong>Nichtmonetärer Faktor (Beispiel Lieferzeit):</strong> ${lieferzeitHinweis}<br>
  <strong>Kaufentscheidung:</strong> ${nmHinweis}
</div>`;

  const kalkGuenstig = istAGuenstig ? kalkA : kalkB;
  const kalkNichtGewaehlt = istAGuenstig ? kalkB : kalkA;
  const nameNichtGewaehlt = istAGuenstig ? nameB : nameA;
  const briefNichtGewaehlt = istAGuenstig ? "B" : "A";
  const kVorstLabel = ohneNummern
    ? kontoLabel("2600", true)
    : kontoLabel("2600");

  // Buchungssatz-Blöcke für das gewählte und das nicht gewählte Angebot.
  const buchungssatzGewaehlt_html = `
<div style="margin-top:4px;">
  <div style="${S.bsLabel}">Zugang ${werkstoffAnzeige} auf Ziel – Angebot&nbsp;${guenstigerBrief} (${guenstigerName})</div>
  ${renderBuchungssatzBlock(kalkGuenstig, kontoHauptStr, kontoBzkStr, konto2Str, ohneNummern)}
</div>`;

  const buchungssatzNichtGewaehlt_html = `
<div style="margin-top:4px;">
  <div style="${S.bsLabelGrau}">Zugang ${werkstoffAnzeige} auf Ziel – Angebot&nbsp;${briefNichtGewaehlt} (${nameNichtGewaehlt})</div>
  ${renderBuchungssatzBlock(kalkNichtGewaehlt, kontoHauptStr, kontoBzkStr, konto2Str, ohneNummern)}
</div>`;

  const avBep = avBepunktung();
  const loesungHtml = `
<h2 style="${S.h2}" class="loesung">Lösung ${avPunkteTag(avBep.punkte)}</h2>
<h3 style="${S.h3}">Aufgabe 1 – Einkaufskalkulation Angebot B (${nameB}) ${avPunkteTag(avBep.kalkulation)}</h3>
<div style="${S.loesungStack}">${karteB_loesung}</div>
<h3 style="${S.h3}">Aufgabe 2 – Nichtmonetärer Faktor &amp; Kaufentscheidung ${avPunkteTag(avBep.vergleich)}</h3>
${fazitHtml}
<h3 style="${S.h3}">Aufgabe 3 – Buchungssatz ${avPunkteTag(avBep.buchung)}</h3>
${buchungssatzGewaehlt_html}
<p style="${S.zusatzLabel}">Zusatz: Buchungssatz für das nicht gewählte Angebot (Vergleich)</p>
${buchungssatzNichtGewaehlt_html}`;

  container.innerHTML =
    aufgabeHtml +
    `<div style="${S.kartenGrid}">${karteA_aufgabe}${karteB_aufgabe}</div>` +
    loesungHtml;
  buttonColumn.innerHTML = belegHtml;
  // KI-Prompt
  letzteGenerierteGfListeEinkauf.push({
    aufgabe: `Angebotsvergleich – ${werkstoffAnzeige}: Angebot A (${nameA}): ${mengeA}&nbsp;${einheit} × ${formatCurrency(epA)}, Rabatt ${rabattA} %, Skonto ${skontoA} %, BZK ${bzk_anzeige(bzkA)}. Angebot B (${nameB}): ${mengeB}&nbsp;${einheit} × ${formatCurrency(epB)}, Rabatt ${rabattB} %, Skonto ${skontoB} %, BZK ${bzk_anzeige(bzkB)}.`,
    loesung: [
      `Kalkulation A: LEP ${formatCurrency(kalkA.lep)} − Rabatt ${formatCurrency(kalkA.rabattBetrag)} = ZEP ${formatCurrency(kalkA.zep)} − Skonto ${formatCurrency(kalkA.skontoBetrag)} = BEP ${formatCurrency(kalkA.bep)} + BZK ${bzk_anzeige(kalkA.bezugskosten)} = ESP ${formatCurrency(kalkA.esp)}.`,
      `Kalkulation B: LEP ${formatCurrency(kalkB.lep)} − Rabatt ${formatCurrency(kalkB.rabattBetrag)} = ZEP ${formatCurrency(kalkB.zep)} − Skonto ${formatCurrency(kalkB.skontoBetrag)} = BEP ${formatCurrency(kalkB.bep)} + BZK ${bzk_anzeige(kalkB.bezugskosten)} = ESP ${formatCurrency(kalkB.esp)}.`,
      `Günstigeres Angebot: ${guenstigerBrief} (${guenstigerName}), Differenz ${diff}.`,
      `Buchungssatz (Angebot ${guenstigerBrief}): ${formatKonto(kontoHauptStr, ohneNummern)} ${formatCurrency(kalkGuenstig.zep)}${kalkGuenstig.bezugskosten > 0 ? " / " + formatKonto(kontoBzkStr, ohneNummern) + " " + formatCurrency(kalkGuenstig.bezugskosten) : ""} / ${kVorstLabel} ${formatCurrency(kalkGuenstig.bezugskosten > 0 ? roundToTwoDecimals(((kalkGuenstig.zep + kalkGuenstig.bezugskosten) * UST_REGEL) / 100) : kalkGuenstig.vorsteuer)} an ${formatKonto(konto2Str, ohneNummern)} ${formatCurrency(kalkGuenstig.bezugskosten > 0 ? roundToTwoDecimals((kalkGuenstig.zep + kalkGuenstig.bezugskosten) * (1 + UST_REGEL / 100)) : kalkGuenstig.brutto)}.`,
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
 * Wählt in jedem Unternehmens-Dropdown das im localStorage gespeicherte
 * eigene Unternehmen aus und löst die abhängige Aktualisierung aus.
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
      fillBezeichnungsfelderEinkauf(myCompanyName);
      dropdown.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

// ============================================================================
// KI-PROMPT
// ============================================================================
/**
 * Setzt die zuletzt generierten Aufgaben und Lösungen in den KI-Prompt ein.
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
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis von Angebotsvergleichen und der Einkaufskalkulation.

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Buchungssätze, KEINE Beträge, KEINE Konten und KEINE fertigen Nebenrechnungen vor.
- Führe den Schüler ausschließlich durch gezielte, offene Fragen und kurze Denkanstöße.
- Warte immer auf die richtige Antwort des Schülers, bevor du die nächste Frage stellst.
- Bei Fehlern erkläre das zugrundeliegende Prinzip, ohne die richtige Lösung zu nennen.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige die vollständige Kalkulation oder den Buchungssatz.

---
Pädagogischer Ablauf:
Begrüße den Schüler freundlich und starte mit der folgenden Aufgabe:

###AUFGABEN und LÖSUNGEN###

---

AUFGABENTYP: ANGEBOTSVERGLEICH MIT EINKAUFSKALKULATION

Schritt 1 – Kalkulation beider Angebote:
- Womit beginnt die Kalkulation?
- Welche Abzüge gibt es (Rabatt, Skonto)?
- Was addiert man am Ende (Bezugskosten)?

Kalkulationsschema:
  Listeneinkaufspreis  100 %
  − Liefererrabatt      ? %
  = Zieleinkaufspreis  (= 100 % für Skonto)
  − Liefererskonto      ? %
  = Bareinkaufspreis
  + Bezugskosten
  = Einstandspreis

Schritt 2 – Preisvergleich:
- Welches Angebot hat den niedrigeren Einstandspreis?
- Welche nichtmonetären Faktoren (Qualität, Lieferzeit, Zahlungsziel, Zuverlässigkeit) spielen eine Rolle?
- Für welches Angebot entscheidest du dich und warum?

Schritt 3 – Buchungssatz (nur für das gewählte, günstigere Angebot):
- Welches Konto für den Werkstoff? (Soll)
- Vorsteuer ${UST_REGEL} % auf den Zieleinkaufspreis? (Soll)
- Gegenkonto Verbindlichkeiten auf Ziel (Haben)?

Kontenplan:
Aufwandskonten (Soll): 6000 AWR, 6010 AWF, 6020 AWH, 6030 AWB
Vorsteuer (Soll): 2600 VORST (${UST_REGEL} %)
Kauf auf Ziel (Haben): 4400 VE

Buchungssatz-Schema:
  Werkstoffkonto | ZEP (netto)
  2600 VORST     | Vorsteuer
  an 4400 VE     | Bruttobetrag

---

Allgemeine Hinweise:
- Netto × ${1 + UST_REGEL / 100} = Brutto; Brutto ÷ ${1 + UST_REGEL / 100} = Netto
- Aufwandskonten immer im Soll; Verbindlichkeiten immer im Haben
- Skonto bezieht sich auf den Zieleinkaufspreis, nicht den Listenpreis
- Bezugskosten werden absolut addiert

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 📦✅❓⚖️
Gib die fertige Lösung erst, wenn der Schüler selbst darauf gekommen ist.
Weise am Schluss auf DIN 5008 hin: Tausenderpunkt, zwei Nachkommastellen, €-Zeichen (z. B. 12.000,00 €).
`;

/**
 * Kopiert den erzeugten KI-Prompt in die Zwischenablage und zeigt kurz
 * eine Erfolgsmeldung am Button an; bei Fehlern erscheint ein Modal.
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
 * Blendet die KI-Prompt-Vorschau ein oder aus und aktualisiert den Buttontext.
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
// SCORM-EXPORT
// ============================================================================
/** Escapet Text für HTML im SCORM-Beleg (&, < und >). */
function avScormEsc(wert) {
  return String(wert ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Stellt eine Sternebewertung als Text dar.
 *
 * @param {number} anzahl Anzahl der gefüllten Sterne (0–5).
 * @returns {string} Sterne-Text.
 */
function avScormSterne(anzahl) {
  const f = Math.max(0, Math.min(5, Number(anzahl) || 0));
  return "\u2605".repeat(f) + "\u2606".repeat(5 - f);
}

/**
 * Baut die Auswahloptionen einer Lücke: richtige Antwort plus Ablenker.
 *
 * @param {string} richtig Richtige Antwort.
 * @param {Array<string>} ablenker Falsche Antworten.
 * @returns {Array<string>} Eindeutige, gemischte Optionen.
 */
function avScormOptionen(richtig, ablenker) {
  const unique = Array.from(
    new Set([richtig, ...(ablenker || [])].filter(Boolean)),
  );
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  return unique;
}

/**
 * Baut die Angebotsübersicht als HTML-Beleg für das SCORM-Paket.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {string} HTML-Tabelle mit beiden Angeboten.
 */
function avScormBelegHtml(d) {
  const zelle =
    "border:1px solid #cfe0ee;padding:5px 7px;font-size:0.86rem;";
  const wertRechts = zelle + "text-align:right;white-space:nowrap;";
  const karte =
    "border:2px solid #d7e6f2;border-radius:8px;padding:10px 12px;background:#fff;";
  const karteTitel =
    "font-weight:700;color:#1a237e;margin-bottom:6px;font-size:0.95rem;";
  /** Baut eine Tabellenzeile für einen nichtmonetären Faktor. */
  const nmZeile = (label, wert) =>
    `<tr><td style="padding:2px 4px;color:#555;font-size:0.84rem;">${label}</td>` +
    `<td style="padding:2px 4px;text-align:right;font-size:0.84rem;">${wert}</td></tr>`;
  /** Rendert den kompletten Block "Weitere Angaben" eines Angebots. */
  const nmBlock = (nm) => `
    <div style="margin-top:9px;padding-top:6px;border-top:1px solid #e3edf5;font-weight:700;color:#1a237e;font-size:0.86rem;">Weitere Angaben</div>
    <table style="border-collapse:collapse;width:100%;">
      ${nmZeile("Qualität", `${avScormSterne(nm.qualitaet)} (${avScormEsc(nm.qualitaetText)})`)}
      ${nmZeile("Lieferzeit", `${nm.lieferzeit} Tage`)}
      ${nmZeile("Zahlungsziel", `${nm.zahlungsziel} Tage`)}
      ${nmZeile("Mindestbestellmenge", `${nm.mindestmenge} ${avScormEsc(d.einheit)}`)}
      ${nmZeile("Lieferzuverlässigkeit", avScormSterne(nm.zuverlaessigkeit))}
      ${nmZeile("Service / Support", avScormSterne(nm.service))}
    </table>`;

  const karteA = `
    <div style="${karte}">
      <div style="${karteTitel}">Angebot A</div>
      <div style="margin-bottom:6px;font-size:0.88rem;">Lieferer: <strong>${avScormEsc(d.nameA)}</strong></div>
      <table style="border-collapse:collapse;width:100%;">
        <tr><td style="${zelle}">Einstandspreis (ESP)</td><td style="${wertRechts}"><strong>${formatCurrency(d.kalkA.esp)}</strong></td></tr>
        <tr><td style="${zelle}">Lieferung</td><td style="${wertRechts}">${bzk_anzeige(d.kalkA.bezugskosten)}</td></tr>
      </table>
      ${nmBlock(d.nmA)}
    </div>`;

  const karteB = `
    <div style="${karte}">
      <div style="${karteTitel}">Angebot B</div>
      <div style="margin-bottom:6px;font-size:0.88rem;">Lieferer: <strong>${avScormEsc(d.nameB)}</strong></div>
      <table style="border-collapse:collapse;width:100%;">
        <tr><td style="${zelle}">Einzelpreis</td><td style="${wertRechts}">${formatCurrency(d.epB)} je ${avScormEsc(d.einheit)}</td></tr>
        <tr><td style="${zelle}">Menge</td><td style="${wertRechts}">${d.mengeB} ${avScormEsc(d.einheit)}</td></tr>
        <tr><td style="${zelle}">Liefererrabatt</td><td style="${wertRechts}">${d.kalkB.rabatt}&nbsp;%</td></tr>
        <tr><td style="${zelle}">Liefererskonto</td><td style="${wertRechts}">${d.kalkB.skonto}&nbsp;%</td></tr>
        <tr><td style="${zelle}">Lieferung</td><td style="${wertRechts}">${bzk_anzeige(d.kalkB.bezugskosten)}</td></tr>
      </table>
      ${nmBlock(d.nmB)}
    </div>`;

  return (
    `<table style="border-collapse:collapse;width:100%;background:transparent;font-size:0.9rem;"><tbody><tr>` +
    `<td style="vertical-align:top;width:50%;padding:4px 6px 4px 0;">${karteA}</td>` +
    `<td style="vertical-align:top;width:50%;padding:4px 0 4px 6px;">${karteB}</td>` +
    `</tr></tbody></table>`
  );
}

/**
 * Baut den SCORM-Fall mit drei Teilaufgaben:
 * 1) vollständige Einkaufskalkulation für Angebot B,
 * 2) Lückentext zum Vergleich und zur Kaufentscheidung,
 * 3) Buchungssatz für den Entscheidungslieferer.
 *
 * @param {Object|null} d Gespeicherte Aufgabendaten.
 * @returns {Object|null} SCORM-Fall oder null.
 */
function avBaueScormFall(d) {
  if (!d || !d.kalkA || !d.kalkB) return null;
  const kalkA = d.kalkA;
  const kalkB = d.kalkB;
  const bzkB = roundToTwoDecimals(kalkB.bezugskosten);
  const zepProzent = roundToTwoDecimals(100 - kalkB.rabatt);
  const bepProzent = roundToTwoDecimals(100 - kalkB.skonto);

  // Teilaufgabe 1: Lückentabelle zur Einkaufskalkulation von Angebot B.
  const tabelleB = {
    typ: "tabelle",
    titel: `Aufgabe 1 – Einkaufskalkulation für Angebot B (${d.nameB})`,
    labelSpalte: "Position",
    spalten: ["Betrag", "% (Listenpreis)", "% (Basis)"],
    zeilen: [
      {
        label: "Listeneinkaufspreis (gesamt)",
        zellen: [
          { art: "betrag", id: "b_lep", wert: kalkB.lep },
          { art: "prozent", wert: 100, fest: true },
          { art: "leer" },
        ],
      },
      {
        label: "− Liefererrabatt",
        zellen: [
          { art: "betrag", id: "b_rabatt", wert: kalkB.rabattBetrag },
          { art: "prozent", wert: kalkB.rabatt, fest: true },
          { art: "leer" },
        ],
      },
      {
        label: "= Zieleinkaufspreis",
        zellen: [
          { art: "betrag", id: "b_zep", wert: kalkB.zep },
          {
            art: "prozent",
            id: "b_zep_prozent",
            wert: zepProzent,
          },
          { art: "prozent", wert: 100, fest: true },
        ],
      },
      {
        label: "− Liefererskonto",
        zellen: [
          { art: "betrag", id: "b_skonto", wert: kalkB.skontoBetrag },
          { art: "leer" },
          { art: "prozent", wert: kalkB.skonto, fest: true },
        ],
      },
      {
        label: "= Bareinkaufspreis",
        zellen: [
          { art: "betrag", id: "b_bep", wert: kalkB.bep },
          { art: "leer" },
          {
            art: "prozent",
            id: "b_bep_prozent",
            wert: bepProzent,
          },
        ],
      },
      {
        label: "+ Bezugskosten",
        zellen: [
          { art: "betrag", id: "b_bzk", wert: bzkB },
          { art: "leer" },
          { art: "leer" },
        ],
      },
      {
        label: "= Einstandspreis",
        zellen: [
          { art: "betrag", id: "b_esp", wert: kalkB.esp },
          { art: "leer" },
          { art: "leer" },
        ],
      },
    ],
    punkte: 4,
    schritte: [
      { felder: ["b_lep"] },
      { felder: ["b_zep"] },
      { felder: ["b_bep"] },
      { felder: ["b_esp"] },
    ],
  };

  const bIstGuenstiger = !d.istAGuenstig;
  const vergleichWort = bIstGuenstiger ? "günstiger" : "teurer";
  const keinPreisFaktor = "Qualität, Lieferzeit und Zahlungsziel";

  // Teilaufgabe 2: Lückentext zu Preisvergleich und nichtmonetären Faktoren.
  const lueckentext = {
    typ: "lueckentext",
    titel: "Aufgabe 2 – Vergleich und Kaufentscheidung",
    text:
      `Angebot B ist {0} als Angebot A. ` +
      `Neben dem Preis sind bei der Kaufentscheidung auch nichtmonetäre Faktoren wie {1} zu berücksichtigen.`,
    luecken: [
      {
        id: "vergleich",
        optionen: avScormOptionen(vergleichWort, ["günstiger", "teurer"]),
        richtig: vergleichWort,
        punkte: 1,
      },
      {
        id: "nm_faktoren",
        optionen: avScormOptionen(keinPreisFaktor, [
          "nur der Listenpreis",
          "die Kontonummer des Lieferanten",
          "die Höhe der Umsatzsteuer",
        ]),
        richtig: keinPreisFaktor,
        punkte: 1,
      },
    ],
    punkte: 2,
  };

  const kalkGuenstig = d.istAGuenstig ? kalkA : kalkB;
  const bzkGuenstig = roundToTwoDecimals(kalkGuenstig.bezugskosten);
  const nettoGes = roundToTwoDecimals(kalkGuenstig.zep + bzkGuenstig);
  const vorsteuerGes = roundToTwoDecimals((nettoGes * UST_REGEL) / 100);
  const bruttoGes = roundToTwoDecimals(nettoGes + vorsteuerGes);
  const sollPosten = [
    { konto: d.kontoHauptStr, betrag: kalkGuenstig.zep },
  ];
  if (bzkGuenstig > 0) {
    sollPosten.push({ konto: d.kontoBzkStr, betrag: bzkGuenstig });
  }
  sollPosten.push({ konto: VORST, betrag: vorsteuerGes });
  const habenPosten = [{ konto: d.konto2Str, betrag: bruttoGes }];

  // Teilaufgabe 3: Buchungssatz für das gewählte Angebot.
  const buchung = {
    typ: "buchungssatz",
    titel: `Aufgabe 3 – Buchungssatz für den Entscheidungslieferer (${d.guenstigerName})`,
    text:
      `Bilde den Buchungssatz für den Einkauf der ${d.werkstoffAnzeige} bei ` +
      `${d.guenstigerName} (Angebot ${d.guenstigerBrief}) auf Ziel. ` +
      `Es geht eine Eingangsrechnung ein.`,
    soll: sollPosten,
    haben: habenPosten,
  };

  return {
    text: `${d.kaeuferName} benötigt ${d.mengeB} ${d.einheit} ${d.werkstoffAnzeige} (${d.werkstoffTypName}) und erhält zwei Angebote.`,
    alleFelderPflicht: true,
    beleg: {
      titel: "Angebote im Vergleich",
      art: "html",
      inhalt: avScormBelegHtml(d),
    },
    teile: [tabelleB, lueckentext, buchung],
  };
}

/**
 * Lädt das SCORM-Paket für die aktuelle Angebotsvergleich-Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormAngebotsvergleich() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const fall = avBaueScormFall(letzteAngebotsvergleichDaten);
  if (!fall) {
    zeigeModal(
      "Bitte zuerst eine Aufgabe erstellen (Daten übernehmen), bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Angebotsvergleich – Einkaufskalkulation und Buchungssatz",
    dateiPraefix: "angebotsvergleich",
    konten: konten,
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormAngebotsvergleich = exportiereScormAngebotsvergleich;

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT, FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_AV_PRAEFIX = "8.2-04#T";
const MOODLE_AV_TITELENDE = "meinBwR-Angebotsvergleich";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function avIdBasis() {
  const SCHLUESSEL = "moodleAvLetzteIdSekunde";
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
 * Liest den Editorinhalt und trennt Aufgabe und Lösung an der
 * Lösungsüberschrift. Zeigt bei Problemen einen Hinweis.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennter Editorinhalt oder `null`, wenn der Export nicht möglich ist.
 */
function avHoleEditorInhalt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return null;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return null;
  }
  return inhalt;
}

/**
 * Ermittelt die Bepunktung der aktuellen Aufgabe.
 *
 * @returns {{kalkulation: number, vergleich: number, buchung: number,
 *   punkte: number}} Bepunktung je Teilaufgabe und Gesamtpunktzahl.
 */
function avBepunktung() {
  let buchung = 4;
  const d = letzteAngebotsvergleichDaten;
  if (d && d.kalkA && d.kalkB) {
    const kalk = d.istAGuenstig ? d.kalkA : d.kalkB;
    buchung = roundToTwoDecimals(kalk.bezugskosten) > 0 ? 4 : 3;
  }
  return {
    kalkulation: 5,
    vergleich: 2,
    buchung: buchung,
    punkte: 5 + 2 + buchung,
  };
}

/**
 * Baut die Bewerterinformationen (Musterlösung plus Bepunktung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Editorinhalt.
 * @param {Object} bep Bepunktung.
 * @returns {string} HTML der Lösung.
 */
function avBaueGraderHtml(inhalt, bep) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  html += "<h3>Bepunktung</h3><ul>";
  html +=
    `<li><strong>Aufgabe 1 – Einkaufskalkulation Angebot B:</strong> ` +
    `${MoodleAiText.punkteText(bep.kalkulation)} (je 1 Punkt für ` +
    `Listeneinkaufspreis (gesamt), Zieleinkaufspreis, Bareinkaufspreis und ` +
    `Einstandspreis sowie 1 Punkt für das vollständige Kalkulationsschema ` +
    `mit Prozentangaben und Zwischenschritten)</li>`;
  html +=
    `<li><strong>Aufgabe 2 – Vergleich und Kaufentscheidung:</strong> ` +
    `${MoodleAiText.punkteText(bep.vergleich)} (1 Punkt für den Preisvergleich, ` +
    `1 Punkt für einen nichtmonetären Faktor, z. B. Lieferzeit)</li>`;
  html +=
    `<li><strong>Aufgabe 3 – Buchungssatz für den Entscheidungslieferer:</strong> ` +
    `${MoodleAiText.punkteText(bep.buchung)} (je 1 Punkt für Werkstoffkonto, ` +
    `Vorsteuerkonto und Verbindlichkeitenkonto` +
    (bep.buchung === 4 ? " sowie Bezugskostenkonto" : "") +
    `)</li>`;
  html += "</ul>";
  return html;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @returns {string} Prompt-Text.
 */
function avErstelleKiPrompt() {
  return MoodleAiText.basisPrompt(3, {
    typen: ["buchen", "rechnen", "theorie"],
    bereich:
      "Angebotsvergleich mit Einkaufskalkulation und Buchungssatz (Beschaffung, BwR 8.2)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Wert, das richtige Konto und die richtige\n  Seite nennen und in einem Satz begründen.",
  });
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Editorinhalt.
 * @param {Object} bep Bepunktung.
 * @returns {string} Bepunktungsschema.
 */
function avErstelleKiMarkscheme(inhalt, bep) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "ANGEBOTSVERGLEICH MIT EINKAUFSKALKULATION UND BUCHUNGSSATZ\n";
  ms += `Insgesamt ${MoodleAiText.punkteText(bep.punkte)} in 3 Teilaufgaben.\n\n`;
  ms += "PUNKTE\n";
  ms += `Aufgabe 1 – Einkaufskalkulation Angebot B: ${MoodleAiText.punkteText(bep.kalkulation)}\n`;
  ms += `Aufgabe 2 – Vergleich und Kaufentscheidung: ${MoodleAiText.punkteText(bep.vergleich)}\n`;
  ms += `Aufgabe 3 – Buchungssatz für den Entscheidungslieferer: ${MoodleAiText.punkteText(bep.buchung)}\n\n`;
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms +=
    `- Aufgabe 1 (${bep.kalkulation} Punkte): Je 1 Punkt für\n` +
    "  Listeneinkaufspreis (gesamt) (Menge × Einzelpreis), Zieleinkaufspreis,\n" +
    "  Bareinkaufspreis und Einstandspreis sowie 1 Punkt für das vollständige\n" +
    "  Kalkulationsschema mit Prozentangaben und Zwischenschritten\n" +
    "  (Listeneinkaufspreis − Liefererrabatt = Zieleinkaufspreis\n" +
    "  − Liefererskonto = Bareinkaufspreis + Bezugskosten = Einstandspreis).\n" +
    "  Eine Berechnung von Angebot A ist nicht verlangt.\n";
  ms +=
    "- Aufgabe 2 (2 Punkte): 1 Punkt für den Preisvergleich (günstigeres Angebot\n" +
    "  mit seinem Einstandspreis), 1 Punkt für die Nennung und Begründung eines\n" +
    "  nichtmonetären Faktors (z. B. Lieferzeit, Qualität oder Zahlungsziel).\n";
  if (bep.buchung === 4) {
    ms +=
      "- Aufgabe 3 (4 Punkte): Je 1 Punkt für Werkstoffkonto (Soll),\n" +
      "  Bezugskostenkonto (Soll), Vorsteuer (Soll) und Verbindlichkeiten (Haben)\n" +
      "  mit jeweils richtigem Betrag.\n";
  } else {
    ms +=
      "- Aufgabe 3 (3 Punkte): Je 1 Punkt für Werkstoffkonto (Soll), Vorsteuer\n" +
      "  (Soll) und Verbindlichkeiten (Haben) mit jeweils richtigem Betrag. Es\n" +
      "  fallen keine Bezugskosten an, daher kein Bezugskostenkonto.\n";
  }
  ms +=
    "- In der Musterlösung ist zur Vollständigkeit zusätzlich der Buchungssatz\n" +
    "  des nicht gewählten Angebots enthalten. Bewertet wird nur die verlangte\n" +
    "  Leistung: Angebot B, Kaufentscheidung und Buchungssatz für den\n" +
    "  Entscheidungslieferer.\n";
  ms += `\nGESAMT: ${MoodleAiText.punkteText(bep.punkte)}\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n" +
    "  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n" +
    "  sind kein Fehler.\n";
  ms +=
    "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n" +
    "  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Editorinhalt.
 * @param {Object} bep Bepunktung.
 * @returns {string} Vollständiges Quiz-XML.
 */
function avBaueKiXml(inhalt, bep) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_AV_PRAEFIX}${avIdBasis()}${MOODLE_AV_TITELENDE}-KI`,
    frageHtml: inhalt.aufgabeHtml || "",
    graderHtml: avBaueGraderHtml(inhalt, bep),
    aiprompt: avErstelleKiPrompt(),
    markscheme: avErstelleKiMarkscheme(inhalt, bep),
    punkte: bep.punkte,
    dateiPraefix: "angebotsvergleich",
  });
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (`essay`).
 * Die Lösung wird in den Bewerterinformationen abgelegt.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Editorinhalt.
 * @param {Object} bep Bepunktung.
 * @returns {string} Vollständiges Quiz-XML.
 */
function avErstelleEssayXml(inhalt, bep) {
  const titel = `${MOODLE_AV_PRAEFIX}${avIdBasis()}${MOODLE_AV_TITELENDE}-Freitext`;
  const frage = MoodleAiText.grafikenAlsDateien(
    inhalt.aufgabeHtml || "",
    "angebotsvergleich",
  );
  const loesung = MoodleAiText.grafikenAlsDateien(
    avBaueGraderHtml(inhalt, bep),
    "loesung",
  );
  /** Serialisiert eingebettete Dateien als Moodle-XML-Einträge. */
  const dateienXml = (liste) =>
    liste
      .map(
        (d) =>
          `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
      )
      .join("");
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(frage.html)}</text>\n${dateienXml(frage.dateien)}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${bep.punkte}</defaultgrade>\n`;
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
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(loesung.html)}</text>\n${dateienXml(loesung.dateien)}    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Editor-Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext)
 * herunter. Änderungen im Editor werden übernommen.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = avHoleEditorInhalt();
  if (!inhalt) return;
  const bep = avBepunktung();
  MoodleAiText.herunterladen(
    avBaueKiXml(inhalt, bep),
    MoodleAiText.dateiname("angebotsvergleich-ki"),
  );
}
window.exportiereMoodleKi = exportiereMoodleKi;

/**
 * Lädt die aktuelle Editor-Aufgabe als Moodle-Fragetyp Freitext (`essay`)
 * herunter. Änderungen im Editor werden übernommen.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  const inhalt = avHoleEditorInhalt();
  if (!inhalt) return;
  const bep = avBepunktung();
  MoodleAiText.herunterladen(
    avErstelleEssayXml(inhalt, bep),
    MoodleAiText.dateiname("angebotsvergleich-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

/**
 * Kopiert Bewertungs-Prompt und Bepunktungsschema als Text in die
 * Zwischenablage. Änderungen im Editor werden übernommen.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = avHoleEditorInhalt();
  if (!inhalt) return;
  const bep = avBepunktung();
  const text = MoodleAiText.promptText(
    avErstelleKiPrompt(),
    avErstelleKiMarkscheme(inhalt, bep),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// INIT
// ============================================================================
// Ergänzt bei Bedarf einen Button für neue Zufallswerte und füllt die Prompt-Vorschau.
document.addEventListener("DOMContentLoaded", function () {
  const aufgabeBtn = document.querySelector(
    'button[data-on-click*="zeigeZufaelligenSatz"]',
  );
  if (aufgabeBtn && !document.getElementById("avNeueZufallswerteBtn")) {
    const DICE_PATH =
      "M205.4 66.3C167 56 127.5 78.8 117.3 117.2L66.5 306.7C56.2 345.1 79 384.6 117.4 394.9L306.9 445.7C345.3 456 384.8 433.2 395.1 394.8L445.9 205.3C456.2 166.9 433.4 127.4 395 117.1L205.4 66.3zM228.4 272C222.3 262.1 222.1 249.6 227.8 239.5C233.5 229.4 244.3 223.2 256 223.3C267.6 223.4 278.2 229.8 283.8 240C289.9 249.9 290.1 262.4 284.4 272.5C278.7 282.6 267.9 288.8 256.2 288.7C244.6 288.6 234 282.2 228.4 272zM143.2 284.3C153.1 278.2 165.6 278 175.7 283.7C185.8 289.4 192 300.2 191.9 311.9C191.8 323.5 185.4 334.1 175.2 339.7C165.3 345.8 152.8 346 142.7 340.3C132.6 334.6 126.4 323.8 126.5 312.1C126.6 300.5 133 289.9 143.2 284.3zM328.2 380.7C318.3 386.8 305.8 387 295.7 381.3C285.6 375.6 279.4 364.8 279.5 353.1C279.6 341.5 286 330.9 296.2 325.3C306.1 319.2 318.6 319 328.7 324.7C338.8 330.4 345 341.2 344.9 352.9C344.8 364.5 338.4 375.1 328.2 380.7zM337.2 172.3C347.1 166.2 359.6 166 369.7 171.7C379.8 177.4 386 188.2 385.9 199.9C385.8 211.5 379.4 222.1 369.2 227.7C359.3 233.8 346.8 234 336.7 228.3C326.6 222.6 320.4 211.8 320.5 200.1C320.6 188.5 327 177.9 337.2 172.3zM216.2 186.7C206.3 192.8 193.8 193 183.7 187.3C173.6 181.6 167.4 170.8 167.5 159.1C167.6 147.5 174 136.9 184.2 131.3C194.1 125.2 206.6 125 216.7 130.7C226.8 136.4 233 147.2 232.9 158.9C232.8 170.5 226.4 181.1 216.2 186.7zM482 256L441.4 407.2C424.2 471.2 358.4 509.2 294.4 492.1L256.1 481.8L256.1 512C256.1 547.3 284.8 576 320.1 576L512.1 576C547.4 576 576.1 547.3 576.1 512L576.1 320C576.1 284.7 547.4 256 512.1 256L482 256z";
    const zBtn = document.createElement("button");
    zBtn.id = "avNeueZufallswerteBtn";
    zBtn.type = "button";
    zBtn.className = "btn-zufall";
    zBtn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" fill="currentColor" height="16" width="16" aria-hidden="true"><path d="' +
      DICE_PATH +
      '"/></svg> Neue Zufallswerte';
    zBtn.onclick = befuelleZufallswerte;
    aufgabeBtn.insertAdjacentElement("beforebegin", zBtn);
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) vorschauEl.textContent = erstelleKiPromptText();
});
