/**
 * @file Receipt (Belege) data layer and UI glue for all receipt pages.
 *
 * Maintains the shared `yamlData` array of company objects and provides
 * helper functions used by the receipt form pages (dropdown updates, SVG
 * parsing/cleaning, logo loading, export helpers, and receipt import entry
 * points).
 *
 * Depends on: `js-yaml` (`jsyaml`), `window.applySVGholen()`, the
 * company/YAML loader globals (`getUserCompanies`,
 * `mergeUserCompaniesIntoYamlData`) and several receipt-specific
 * apply/load functions.
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================
let yamlData = []; // Initialize yamlData as an empty array
let nummerKunde = 0;

// Source-derived values; review when the underlying legal basis changes.
/**
 * Builds a stable deduplication key for receipt (Belege) company objects.
 *
 * The key is based on `unternehmen.id` and `unternehmen.name` (trimmed and
 * lowercased) so that duplicates can be detected across datasets.
 *
 * @param {Object} c Receipt/company wrapper object.
 * @param {Object} [c.unternehmen] Company payload.
 * @param {string|number} [c.unternehmen.id] Company id.
 * @param {string} [c.unternehmen.name] Company name.
 * @returns {string} Deduplication key in the form `<id>|<name>`.
 */
function unternehmenSchluesselBelege(c) {
  return (
    String(c?.unternehmen?.id ?? "") +
    "|" +
    String(c?.unternehmen?.name ?? "")
      .trim()
      .toLowerCase()
  );
}
/**
 * Checks whether a company already exists in the core YAML dataset.
 *
 * Equality is defined by the receipt deduplication key (id + normalized
 * name) and additionally by a normalized name-only match.
 *
 * @param {Object} unternehmen Company-like object.
 * @param {Array<Object>} coreData Core dataset list.
 * @returns {boolean} `true` when the company exists in `coreData`.
 */
function existiertInCoreBelege(unternehmen, coreData) {
  const schluessel = unternehmenSchluesselBelege(unternehmen);
  const name = String(unternehmen?.unternehmen?.name ?? "")
    .trim()
    .toLowerCase();
  return (coreData || []).some(
    (c) =>
      unternehmenSchluesselBelege(c) === schluessel ||
      String(c?.unternehmen?.name ?? "")
        .trim()
        .toLowerCase() === name,
  );
}
/**
 * Deduplicates an array of company objects using the receipt deduplication
 * key.
 *
 * @param {Array<Object>} liste Input list (may be `null`/`undefined`).
 * @returns {Array<Object>} Deduplicated list preserving first occurrence.
 */
function dedupliziereUnternehmenBelege(liste) {
  const seen = new Set();
  const out = [];
  for (const c of liste || []) {
    const key = unternehmenSchluesselBelege(c);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
  }
  return out;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Initializes the shared `yamlData` array.
 *
 * Flow:
 * 1. Fetches `js/unternehmen.yml` with cache-busting; falls back to
 *    `localStorage.standardYamlData`.
 * 2. Loads uploaded YAML from `localStorage.uploadedYamlCompanyData`.
 *    Uploaded companies are deduplicated against core; id collisions are
 *    resolved by assigning fresh ids.
 * 3. Merges user-added companies via `mergeUserCompaniesIntoYamlData()`.
 * 4. Calls `updateAllDropdowns()` so receipt pages can render selections.
 *
 * @returns {Promise<void>} Resolves after dropdowns were updated.
 */
async function initializeYamlData() {
  // Source-derived values; review when the underlying legal basis changes.
  //    js/unternehmen.yml sofort sichtbar werden. Cache nur als Fallback.
  let coreData = [];
  try {
    const resp = await fetch("js/unternehmen.yml?v=" + Date.now());
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const text = await resp.text();
    coreData = jsyaml.load(text) || [];
    try {
      localStorage.setItem("standardYamlData", JSON.stringify(coreData));
    } catch (e) {}
  } catch (e) {
    console.warn(
      "Core-YAML konnte nicht frisch geladen werden, Fallback auf Cache",
      e,
    );
    try {
      coreData = JSON.parse(localStorage.getItem("standardYamlData") || "[]");
    } catch (_) {
      coreData = [];
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let zusaetzliche = [];
  const uploadedJSON = localStorage.getItem("uploadedYamlCompanyData");
  if (uploadedJSON) {
    try {
      const uploaded = JSON.parse(uploadedJSON);
      const verwendeteIds = new Set(coreData.map((c) => c?.unternehmen?.id));
      for (const u of uploaded) {
        if (existiertInCoreBelege(u, coreData)) continue; // Source-derived values; review when the underlying legal basis changes.
        if (verwendeteIds.has(u?.unternehmen?.id)) {
          const maxId = Math.max(
            0,
            ...[...coreData, ...zusaetzliche].map(
              (c) => Number(c?.unternehmen?.id) || 0,
            ),
          );
          let neueId = maxId + 1;
          while (
            verwendeteIds.has(neueId) ||
            zusaetzliche.some((x) => x?.unternehmen?.id === neueId)
          )
            neueId++;
          const copy = JSON.parse(JSON.stringify(u));
          if (copy.unternehmen) copy.unternehmen.id = neueId;
          verwendeteIds.add(neueId);
          zusaetzliche.push(copy);
        } else {
          verwendeteIds.add(u?.unternehmen?.id);
          zusaetzliche.push(u);
        }
      }
      if (zusaetzliche.length === 0) {
        localStorage.removeItem("uploadedYamlCompanyData");
      } else {
        localStorage.setItem(
          "uploadedYamlCompanyData",
          JSON.stringify(zusaetzliche),
        );
      }
    } catch (e) {
      localStorage.removeItem("uploadedYamlCompanyData");
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  yamlData = dedupliziereUnternehmenBelege([...coreData, ...zusaetzliche]);

  // Source-derived values; review when the underlying legal basis changes.
  mergeUserCompaniesIntoYamlData();

  // Dropdowns aktualisieren
  updateAllDropdowns();

  console.log(
    "Finale yamlData (belege) hat jetzt",
    yamlData.length,
    "Unternehmen (Core + zusätzliche + eigene)",
  );
  console.log(
    "[belege] Eigene Unternehmen:",
    getUserCompanies()
      .map((c) => c?.unternehmen?.name)
      .filter(Boolean),
  );
  console.log(
    "[belege] Gespeichertes Modellunternehmen (myCompany):",
    (localStorage.getItem("myCompany") || "").trim() || "(keines)",
  );
  console.log(
    "[belege] Liste:",
    yamlData.map((c) =>
      (
        c?.unternehmen?.id +
        " " +
        c?.unternehmen?.name +
        " " +
        (c?.unternehmen?.rechtsform || "")
      ).trim(),
    ),
  );
}

/**
 * Parses a string as SVG (preferred) or as HTML and returns a cleaned DOM
 * fragment suitable for inserting into the page.
 *
 * - For SVG input: removes `<script>` elements.
 * - For HTML input: returns a DocumentFragment containing the target’s
 *   children.
 *
 * @param {string} svgText Raw markup as loaded from file or template.
 * @returns {SVGElement|DocumentFragment|null} Parsed and cleaned content.
 */
function safelyParseSVG(svgText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, "text/html");
  const svg = doc.querySelector("svg");
  const target = svg || doc.body;
  if (!target || (target === doc.body && target.children.length === 0))
    return null;
  const scripts = target.querySelectorAll("script");
  scripts.forEach((s) => s.remove());
  if (svg) return svg;
  const fragment = document.createDocumentFragment();
  const children = [...target.children];
  children.forEach((child) => fragment.appendChild(child));
  return fragment;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const DROPDOWN_CONFIG = {
  datenKunde: { onChange: loadCompanyData, autoUpdate: true },
  datenLieferer: { onChange: loadSupplierData, autoUpdate: true },
  datenKontoauszug: { onChange: loadKontoauszugData, autoUpdate: false },
  datenEmail: { onChange: loadEmailData, autoUpdate: false },
  datenEmailKunde: { onChange: loadCompanyDataforEmail, autoUpdate: false },
  datenQuittung: { onChange: loadQuittungData, autoUpdate: false },
  datenQuittungKunde: {
    onChange: loadCompanyDataforQuittung,
    autoUpdate: false,
  },
  datenKassenbon: { onChange: loadKassenbonData, autoUpdate: false },
  datenKassenbonKunde: {
    onChange: loadCompanyDataforKassenbon,
    autoUpdate: false,
  },
  datenLohnjournal: { onChange: loadLohnjournalData, autoUpdate: false },
  datenBescheid: { onChange: loadBescheidData, autoUpdate: false },
  datenMahnung: { onChange: loadMahnungData, autoUpdate: false },
  datenMahnungEmpfaenger: {
    onChange: loadMahnungEmpfaengerData,
    autoUpdate: false,
  },
  datenAnlagenkarte: { onChange: loadAnlagenkarteData, autoUpdate: false },
  datenImmobilienNotar: { onChange: loadImmobilienData, autoUpdate: false },
  datenImmobilien: { onChange: loadImmobilienData, autoUpdate: false },
  datenWertpapiere: { onChange: loadWertpapiereData, autoUpdate: false },
  datenLohnabrechnung: { onChange: loadLohnabrechnungFirma, autoUpdate: false },
  datenLieferantenbewertung: {
    onChange: () => {
      if (typeof window.lieferantenbewertungErstellen === "function")
        window.lieferantenbewertungErstellen();
    },
    autoUpdate: false,
  },
};

// Source-derived values; review when the underlying legal basis changes.
/**
 * Creates an invoice number with an exact day-of-year prefix and random
 * suffix. This guarantees chronological ordering while allowing up to 100
 * invoice numbers per day.
 *
 * @returns {string|null} Generated invoice number or null for an invalid date.
 */
function rechnungsnummerNachDatum() {
  const tag = Number.parseInt(document.getElementById("tag")?.value, 10);
  const monat = Number.parseInt(document.getElementById("monat")?.value, 10);
  const jahrInput = document.getElementById("jahr")?.value?.trim();
  const jahr = /^\d{4}$/.test(jahrInput || "")
    ? Number.parseInt(jahrInput, 10)
    : new Date().getFullYear();

  return rechnungsnummerAusDatum(tag, monat, jahr);
}

// Rechnungsnummer aus der URL (Parameter `rechnungsnummer`). Sie hat Vorrang
// vor der Berechnung, damit Rechnung und Kontoauszug dieselbe Nummer zeigen.
let rechnungsnummerOverride = null;

/**
 * Sets the invoice number passed via URL parameter. It takes precedence over
 * the date-based calculation until the page is reloaded.
 *
 * @param {string|null} nummer Invoice number from the URL (empty = reset).
 * @returns {void}
 */
function setRechnungsnummerOverride(nummer) {
  const wert = String(nummer ?? "").trim();
  rechnungsnummerOverride = wert || null;
  aktualisiereRechnungsnummerNachDatum();
}
window.setRechnungsnummerOverride = setRechnungsnummerOverride;

function aktualisiereRechnungsnummerNachDatum() {
  const element = document.getElementById("rechnungsNummer");
  const nummer = rechnungsnummerOverride || rechnungsnummerNachDatum();
  if (element && nummer !== null) element.textContent = nummer;
}

const BELEG_FIELD_MAPPING = {
  kontoauszug: {
    fields: {
      kontoauszugBank: "unternehmen.bank",
      kontoauszugIban: "unternehmen.iban",
      kontoauszugBic: "unternehmen.bic",
      kontoauszugName: (data) =>
        (data.unternehmen.inhaber || "").trim() ||
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`.trim(),
      kontoauszugAdresse: "unternehmen.adresse.strasse",
      kontoauszugOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  quittung: {
    fields: {
      quittungName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      quittungStrasse: "unternehmen.adresse.strasse",
      quittungOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
      quittungInhaber: "unternehmen.inhaber",
      quittungOrtDatum: "unternehmen.adresse.ort",
    },
  },
  kassenbon: {
    fields: {
      kassenbonName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      kassenbonStrasse: "unternehmen.adresse.strasse",
      kassenbonUSTID: "unternehmen.ust_id",
      kassenbonSteuernummer: "unternehmen.steuernummer",
      kassenbonOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
      kassenbonInhaber: "unternehmen.inhaber",
    },
  },
  lohnjournal: {
    fields: {
      lohnjournalName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      lohnjournalStrasse: "unternehmen.adresse.strasse",
      lohnjournalOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  anlagenkarte: {
    fields: {
      anlagenkarteName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      anlagenkarteStrasse: "unternehmen.adresse.strasse",
      anlagenkarteOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  immobilien: {
    fields: {
      immobilienKundeName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform || ""}`.trim(),
      immobilienKundeInhaber: "unternehmen.inhaber",
      immobilienKundeStrasse: "unternehmen.adresse.strasse",
      immobilienKundeOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  wertpapiere: {
    fields: {
      wertpapiereName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      wertpapiereStrasse: "unternehmen.adresse.strasse",
      wertpapiereID: (data) => data.unternehmen.id * 6,
      wertpapiereBank: "unternehmen.bank",
      wertpapiereOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  bescheid: {
    fields: {
      bescheidName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      bescheidInhaber: "unternehmen.inhaber",
    },
    classFields: {
      bescheidOrtInhaber: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
      bescheidOrt: "unternehmen.adresse.ort",
      bescheidStrasse: "unternehmen.adresse.strasse",
    },
    customLogic: (data) => {
      // Aktenzeichen
      const randomNum = Math.floor(Math.random() * 9000000) + 1000000;
      const aktenzeichen = document.getElementById("bescheidAktenzeichen1");
      if (aktenzeichen) aktenzeichen.textContent = "K" + randomNum;

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const kfzNummer = document.getElementById("bescheidKfzNummer");
      if (kfzNummer) {
        const buchstaben = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const praefix =
          buchstaben.charAt(Math.floor(Math.random() * 26)) +
          buchstaben.charAt(Math.floor(Math.random() * 26));
        let seriennummer = "";
        for (let i = 0; i < 10; i++) {
          seriennummer += Math.floor(Math.random() * 10);
        }
        let summe = 0;
        for (let i = 0; i < seriennummer.length; i++) {
          let ziffer = parseInt(seriennummer.charAt(i), 10);
          if (i % 2 === 0) {
            ziffer *= 2;
            if (ziffer > 9) ziffer -= 9;
          }
          summe += ziffer;
        }
        const pruefziffer = (10 - (summe % 10)) % 10;
        kfzNummer.textContent = `${praefix} ${seriennummer}-${pruefziffer}`;
      }

      // Nummer
      const nummer = document.getElementById("bescheidNummer");
      if (nummer) nummer.textContent = FormatHelper.roundToTwo(randomNum / 3);

      if (data.unternehmen?.branche?.trim() === "Familie") {
        SafeDOM.setAttr("bescheidName", "transform", "translate(0, 20)");
      }
    },
  },
  mahnung: {
    fields: {
      mahnungName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      mahnungBank: "unternehmen.bank",
      mahnungIban: "unternehmen.iban",
      mahnungBic: "unternehmen.bic",
    },
    classFields: {
      mahnungKontaktzeile: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform || ""} * ${data.unternehmen.adresse.strasse} * ${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`.trim(),
      mahnungOrt: "unternehmen.adresse.ort",
    },
    customLogic: (data) => {
      loadLogoToSVG(
        data.unternehmen.logo,
        "mahnungSVG",
        "logo-placeholderMahnung",
      );
      // Trennlinie im Briefkopf in der Akzentfarbe des Modells
      // Source-derived values; review when the underlying legal basis changes.
      SafeDOM.setAttr(
        "mahnungAkzentlinie",
        "fill",
        data.unternehmen.akzent || "red",
      );
    },
  },
  mahnungEmpfaenger: {
    fields: {
      mahnungKundeName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform || ""}`.trim(),
      mahnungKundeInhaber: "unternehmen.inhaber",
      mahnungKundeStrasse: "unternehmen.adresse.strasse",
      mahnungKundeOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  email: {
    fields: {
      emailName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
    },
    classFields: {
      emailInhaber: "unternehmen.inhaber",
    },
    customLogic: (data) => {
      const cb = document.getElementById("emailLogoCheckbox");
      const svg = document.getElementById("emailSVG");
      const wrapper = svg?.parentElement;
      if (cb?.checked) {
        if (wrapper) wrapper.style.display = "flex";
        loadLogoToSVG(
          data.unternehmen.logo,
          "emailSVG",
          "logo-placeholderEmail",
        );
      } else {
        if (wrapper) wrapper.style.display = "none";
        svg
          ?.querySelectorAll("#uploaded-image, #uploaded-logo")
          .forEach((el) => el.remove());
        const ph = document.getElementById("logo-placeholderEmail");
        if (ph) ph.setAttribute("opacity", "0");
      }
    },
  },
  kunde: {
    fields: {
      nameKunde: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      inhaberKunde: "unternehmen.inhaber",
      strasseKunde: "unternehmen.adresse.strasse",
      plzKunde: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
    customLogic: (data) => {
      aktualisiereRechnungsnummerNachDatum();

      window.nummerKunde = data.unternehmen.id;

      // Source-derived values; review when the underlying legal basis changes.
      if (data.unternehmen?.branche?.trim() === "Familie") {
        SafeDOM.setAttr("nameKunde", "transform", "translate(0, 20)");
      }
    },
  },
  kundeQuittung: {
    fields: {
      quittungNameKunde: (data) =>
        `${data.unternehmen.inhaber}, ${data.unternehmen.name}`,
    },
  },
  kundeKassenbon: {
    fields: {
      kassenbonStrasseKunde: "unternehmen.adresse.strasse",
      kassenbonOrtKunde: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
  lohnabrechnungFirma: {
    fields: {
      lohnabrechnungFirmaName: (data) =>
        `${data.unternehmen.name} ${data.unternehmen.rechtsform}`,
      lohnabrechnungFirmaStrasse: "unternehmen.adresse.strasse",
      lohnabrechnungFirmaOrt: (data) =>
        `${data.unternehmen.adresse.plz} ${data.unternehmen.adresse.ort}`,
    },
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const FormatHelper = {
  // Auf 2 Dezimalstellen runden
  roundToTwo: (num) => Math.round(num * 100) / 100,

  // Zahl mit Tausenderpunkt formatieren
  number: (number) => new Intl.NumberFormat("de-DE").format(number),

  // Zahl mit Leerzeichen statt Punkt formatieren
  numberSpace: (number) => {
    const formatted = new Intl.NumberFormat("de-DE").format(number);
    return formatted.replace(/\./g, " ");
  },

  // Source-derived values; review when the underlying legal basis changes.
  currency: (amount) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  },

  // Source-derived values; review when the underlying legal basis changes.
  currencyWithSign: (amount) => {
    const formatted = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(Math.abs(amount));
    const sign = amount >= 0 ? "+" : "–";
    return `${formatted} ${sign}`;
  },
};

// Source-derived values; review when the underlying legal basis changes.
/**
 * Reads a numeric value from an input element.
 *
 * If parsing fails (empty string, non-numeric content), it returns `0`.
 *
 * @param {string} inputId DOM id of the input element.
 * @returns {number} Parsed floating-point value, or `0` when invalid.
 */
function getNumericValue(inputId) {
  const inputValue = document.getElementById(inputId).value;
  return parseFloat(inputValue) || 0; // Source-derived values; review when the underlying legal basis changes.
}

// Zufallsgeneratoren
const RandomHelper = {
  // Source-derived values; review when the underlying legal basis changes.
  number: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,

  // Source-derived values; review when the underlying legal basis changes.
  sevenDigit: () => Math.floor(Math.random() * 9000000) + 1000000,

  // Source-derived values; review when the underlying legal basis changes.
  time: () => {
    const hour = Math.floor(Math.random() * 7) + 10;
    const minute = Math.floor(Math.random() * 60);
    return `${hour}:${minute < 10 ? "0" + minute : minute}`;
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const SafeDOM = {
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  alleMitId: (id) => Array.from(document.querySelectorAll(`[id="${id}"]`)),
  setText: (id, text) => {
    document.querySelectorAll(`[id="${id}"]`).forEach((el) => {
      el.textContent = text;
    });
  },
  setHTML: (id, html) => {
    document.querySelectorAll(`[id="${id}"]`).forEach((el) => {
      el.innerHTML = html;
    });
  },
  setValue: (id, value) => {
    document.querySelectorAll(`[id="${id}"]`).forEach((el) => {
      el.value = value;
    });
  },
  setAttr: (id, attr, value) => {
    document
      .querySelectorAll(`[id="${id}"]`)
      .forEach((el) => el.setAttribute(attr, value));
  },
  setClass: (className, text) => {
    const els = document.getElementsByClassName(className);
    for (const el of els) el.textContent = text;
  },
  exists: (id) => {
    return document.querySelector(`[id="${id}"]`) !== null;
  },
  remove: (id) => {
    document.querySelectorAll(`[id="${id}"]`).forEach((el) => el.remove());
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Loads company data selected in a dropdown and writes it into the receipt
 * form elements.
 *
 * The mapping is configured in `BELEG_FIELD_MAPPING[belegType]` using:
 * - `fields`: DOM id → property path or function
 * - `classFields`: CSS class → property path or function
 * - `customLogic`: optional callback for additional per-receipt behaviour
 *
 * @param {string} belegType Receipt/notice type key (e.g. `rechnung`).
 * @param {string} dropdownId DOM id of the select element containing
 *   `unternehmen.name`.
 * @returns {void}
 */
function loadBelegData(belegType, dropdownId) {
  const selectedName = document.getElementById(dropdownId)?.value;
  if (!selectedName) return;

  const selectedData = yamlData.find(
    (item) => item.unternehmen.name === selectedName,
  );
  if (!selectedData) return;

  const config = BELEG_FIELD_MAPPING[belegType];
  if (!config) return;

  // Source-derived values; review when the underlying legal basis changes.
  if (config.fields) {
    Object.entries(config.fields).forEach(([elementId, path]) => {
      const elements = document.querySelectorAll(`[id="${elementId}"]`);
      if (elements.length === 0) return;

      let value;
      if (typeof path === "function") {
        value = path(selectedData);
      } else {
        value = path.split(".").reduce((obj, key) => obj?.[key], selectedData);
      }

      elements.forEach((element) => {
        element.textContent = value || "";
      });
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (config.classFields) {
    Object.entries(config.classFields).forEach(([className, path]) => {
      const elements = document.getElementsByClassName(className);

      let value;
      if (typeof path === "function") {
        value = path(selectedData);
      } else {
        value = path.split(".").reduce((obj, key) => obj?.[key], selectedData);
      }

      for (const element of elements) {
        element.textContent = value || "";
      }
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (config.customLogic) {
    config.customLogic(selectedData);
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Inserts a company logo into a target SVG container.
 *
 * The function uses a placeholder SVG rect/box element (defined by
 * `placeholderId`) to position and scale the uploaded image.
 *
 * If the logo URL is empty, the standard placeholder image
 * `media/pic/standard.svg` is used.
 *
 * @param {string} [logoUrl] URL of the uploaded logo (may be empty/undefined).
 * @param {string} svgContainerId DOM id of the element that will receive the logo.
 * @param {string} placeholderId DOM id of an SVG element holding x/y/width/height attributes.
 * @returns {void}
 */
function loadLogoToSVG(logoUrl, svgContainerId, placeholderId) {
  const svgContainer = document.getElementById(svgContainerId);
  const rectElement = document.getElementById(placeholderId);

  if (!svgContainer || !rectElement) return;

  const NS = "http://www.w3.org/2000/svg";
  const box = {
    x: parseFloat(rectElement.getAttribute("x")) || 0,
    y: parseFloat(rectElement.getAttribute("y")) || 0,
    w: parseFloat(rectElement.getAttribute("width")) || 0,
    h: parseFloat(rectElement.getAttribute("height")) || 0,
  };

  // Vorherige Logo-Varianten entfernen
  svgContainer
    .querySelectorAll("#uploaded-image, #uploaded-logo")
    .forEach((el) => el.remove());

  const standardImageURL = "media/pic/standard.svg";
  const imageUrl =
    logoUrl && logoUrl.trim() !== "" ? logoUrl : standardImageURL;

  // Fallback: Logo als <image> einbetten (contain, zentriert)
  /**
   * Builds a fallback `<image>` element in the SVG container for a logo URL.
   *
   * @param {string} url Logo URL.
   * @returns {void}
   */
  function bildeImageFallback(url) {
    const image = document.createElementNS(NS, "image");
    image.setAttribute("id", "uploaded-image");
    image.setAttribute("x", box.x);
    image.setAttribute("y", box.y);
    image.setAttribute("width", box.w);
    image.setAttribute("height", box.h);
    image.setAttribute("preserveAspectRatio", "xMidYMid meet");
    image.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
    image.setAttribute("href", url);
    svgContainer.appendChild(image);
    const probe = new Image();
    probe.onload = function () {
      const iw = probe.naturalWidth,
        ih = probe.naturalHeight;
      if (!iw || !ih) return;
      const skala = Math.min(box.w / iw, box.h / ih);
      const w = iw * skala,
        h = ih * skala;
      image.setAttribute("width", w);
      image.setAttribute("height", h);
      image.setAttribute("x", box.x + (box.w - w) / 2);
      image.setAttribute("y", box.y + (box.h - h) / 2);
    };
    probe.src = url;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Eingebettete SVG-Dokumente (<image href=".svg">) clippen auf ihren EIGENEN
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Die Kindknoten werden "hygienisiert": metadata/script raus, alle IDs mit
  // Source-derived values; review when the underlying legal basis changes.
  // und exakt per getBBox() in die Platzhalterbox eingepasst.
  const LOGO_PRÄFIX = "meinbwr-logo-";

   /**
    * Attempts to fetch and inline an SVG logo.
    *
    * When the content is not a valid SVG, the function falls back to
    * `bildeImageFallback(url)`.
    *
    * @param {string} url Logo URL (remote or data URL).
    * @returns {void}
    */
   function versucheInline(url) {
    fetch(url)
      .then((r) =>
        r.ok ? r.text() : Promise.reject(new Error("HTTP " + r.status)),
      )
      .then(function (text) {
        const doc = new DOMParser().parseFromString(text, "image/svg+xml");
        const inner = doc && doc.documentElement;
        if (
          !inner ||
          inner.nodeName.toLowerCase() !== "svg" ||
          doc.querySelector("parsererror")
        ) {
          return bildeImageFallback(url);
        }
        // Source-derived values; review when the underlying legal basis changes.
        let vw = 0,
          vh = 0,
          vx = 0,
          vy = 0;
        const vb = (inner.getAttribute("viewBox") || "").match(
          /(-?[\d.]+)[\s,]+(-?[\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/,
        );
        if (vb) {
          vx = +vb[1];
          vy = +vb[2];
          vw = +vb[3];
          vh = +vb[4];
        }
        if (!vw || !vh) {
          vw = parseFloat(inner.getAttribute("width"));
          vh = parseFloat(inner.getAttribute("height"));
          vx = 0;
          vy = 0;
        }
        if (!vw || !vh) return bildeImageFallback(url);

        const content = document.createElementNS(NS, "g");
        const aussen = document.createElementNS(NS, "g");
        aussen.setAttribute("id", "uploaded-logo");
        aussen.appendChild(content);
        let kinder = 0;
        Array.from(inner.childNodes).forEach(function (kind) {
          if (kind.nodeType === 8) return; // Kommentar
          const name = (kind.nodeName || "").toLowerCase();
          if (name === "metadata" || name === "script") return; // Lizenz-Blobs etc.
          content.appendChild(document.importNode(kind, true));
          kinder++;
        });
        if (!kinder) return bildeImageFallback(url);

        // IDs namespace-en und alle Referenzen auf sie mitziehen
        (function namespaceIds(wurzel) {
          const idMap = {};
          [wurzel]
            .concat(Array.from(wurzel.querySelectorAll("[id]")))
            .forEach(function (el) {
              const alt = el.getAttribute && el.getAttribute("id");
              if (alt && !idMap.hasOwnProperty(alt))
                idMap[alt] = LOGO_PRÄFIX + alt;
            });
          // Source-derived values; review when the underlying legal basis changes.
          [wurzel]
            .concat(Array.from(wurzel.querySelectorAll("[id]")))
            .forEach(function (el) {
              const alt = el.getAttribute("id");
              if (alt && idMap[alt]) el.setAttribute("id", idMap[alt]);
            });
           /**
            * Rewrites internal SVG references (`#id` and `url(#id)`) to match
            * the new, namespaced IDs created for the inlined logo.
            *
            * @param {string} text Raw attribute or CSS text.
            * @returns {string} Updated text.
            */
           function ersetzeRefs(text) {
            if (!text || text.indexOf("#") === -1) return text;
            return String(text)
              .replace(
                /url\(\s*['"]?#([^\s'")]+)['"]?\s*\)/g,
                function (a, id) {
                  return "url(#" + (idMap[id] || id) + ")";
                },
              )
              .replace(/^#([A-Za-z_][\w:.-]*)$/, function (a, id) {
                return "#" + (idMap[id] || id);
              })
              .replace(
                /(^|[\s,{])#([A-Za-z_][\w:.-]*)/g,
                function (a, pre, id) {
                  return pre + "#" + (idMap[id] || id);
                },
              );
          }
          [wurzel]
            .concat(Array.from(wurzel.querySelectorAll("*")))
            .forEach(function (el) {
              if (el.attributes) {
                Array.from(el.attributes).forEach(function (at) {
                  const neu = ersetzeRefs(at.value);
                  if (neu !== at.value) {
                    if (at.namespaceURI)
                      el.setAttributeNS(at.namespaceURI, at.name, neu);
                    else el.setAttribute(at.name, neu);
                  }
                });
              }
              if (el.nodeName && el.nodeName.toLowerCase() === "style") {
                el.textContent = ersetzeRefs(el.textContent);
              }
            });
        })(content);

        // Fit: measure exact content bounds, fall back to viewBox
        svgContainer.appendChild(aussen);
        let bb = null;
        try {
          const mess = content.getBBox();
          if (mess && mess.width > 0 && mess.height > 0) bb = mess;
        } catch (e) {
          /* Bounding box could not be computed/rendered – use fallback below. */
        }
        // Prevent pathological bounding boxes: some logos contain elements far
        // away; keep the computed logo box stable.
        if (bb && (bb.height > vh * 20 || bb.width > vw * 20)) {
          bb = { x: vx, y: vy, width: vw, height: vh };
        }
        if (!bb) bb = { x: vx, y: vy, width: vw, height: vh };
        const zugabe = Math.max(bb.width, bb.height) * 0.025; // Padding factor (2.5%)
        const ew = bb.width + zugabe * 2,
          eh = bb.height + zugabe * 2;
        const skala = Math.min(box.w / ew, box.h / eh);
        const tx = box.x + (box.w - ew * skala) / 2 - (bb.x - zugabe) * skala;
        const ty = box.y + (box.h - eh * skala) / 2 - (bb.y - zugabe) * skala;
        aussen.setAttribute(
          "transform",
          "translate(" + tx + " " + ty + ") scale(" + skala + ")",
        );
      })
      .catch(function () {
        bildeImageFallback(url);
      });
  }

  versucheInline(imageUrl);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Returns the appropriate registry prefix (HRA vs. HRB) for a legal form.
 *
 * @param {string} rechtsform Company legal form label.
 * @returns {string} Registry prefix (`HRA`, `HRB`) or empty string when unknown.
 */
function getHandelsregister(rechtsform) {
  const erlaubteRechtsformen = [
    "e. K.",
    "e. Kfr.",
    "OHG",
    "KG",
    "GmbH & Co. KG",
    "GmbH & Co. OHG",
  ];

  if (!rechtsform || rechtsform === "") return "";
  if (erlaubteRechtsformen.includes(rechtsform)) return "HRA";
  return "HRB";
}

// Supplier-specific logic
/**
  * Applies supplier-specific data to the receipt form and logo.
  *
  * @param {Object} data Supplier data.
  * @param {{
  *   rechtsform: string,
  *   adresse: {ort: string},
  *   id: number,
  *   akzent?: string,
  *   logo?: string
  * }} data.unternehmen
  * @returns {void}
  */
function applySupplierSpecificData(data) {
  // Registry
  const handelsregister = getHandelsregister(data.unternehmen.rechtsform);
  const amtsgericht = document.getElementById("amtsgerichtLieferer");
  if (amtsgericht) {
    amtsgericht.textContent = `Amtsgericht ${data.unternehmen.adresse.ort} ${handelsregister}`;
  }

  // Compute customer number
  const nummerKundeElement = document.getElementById("nummerKunde");
  if (nummerKundeElement && window.nummerKunde) {
    nummerKundeElement.textContent =
      window.nummerKunde * data.unternehmen.id * 9 + 133;
  }

  // Accent color (nur Rechnungsvorlagen; andere Beleg-Tabs wie Immobilien
  // setzen ihre Akzentfarbe selbst)
  const akzentColor = data.unternehmen.akzent || "#7db9f5";
  const colorSVGElements = document.querySelectorAll(
    "#rechnung1Container .colorSVG",
  );
  colorSVGElements.forEach((element) => {
    if (element instanceof SVGElement) {
      element.setAttribute("fill", akzentColor);
    } else {
      element.style.backgroundColor = akzentColor;
    }
  });
  document
    .querySelectorAll("#rechnung1Container .colorSVGStroke")
    .forEach((element) => {
      element.setAttribute("stroke", akzentColor);
    });

  const colorPicker = document.getElementById("colorPicker");
  if (colorPicker) colorPicker.value = akzentColor;

  adjustTextColor();

  // Source-derived values; review when the underlying legal basis changes.
  loadSupplierLogo(data.unternehmen.logo);
}

let supplierLogoRequestId = 0;

/**
 * Removes any previously rendered supplier logo elements from the SVG.
 *
 * @returns {void}
 */
function removeSupplierLogos() {
  const svgContainer = document.getElementById("rechnungSVG");
  if (!svgContainer) return;
  svgContainer
    .querySelectorAll("#uploaded-image, g.logo-svg, image.logo-image")
    .forEach((el) => el.remove());
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Measures the rendered bounding box of an SVG graphics element in the
  * current SVG coordinate system.
  *
  * @param {SVGGElement} g SVG group element to measure.
  * @returns {{x:number,y:number,width:number,height:number}}
  *   Bounding box in SVG coordinates.
  */
function measureRenderedBBox(g) {
  const svgRoot = g.ownerSVGElement;
  // In älteren Firefox-Versionen liefert getCTM() für ein SVG in einem
  // ausgeblendeten (display:none) Tab null. Ohne diese Prüfung würde der
  // gesamte Aufbau abbrechen, bevor das Logo transformiert wird → Logo
  // riesig oben links. Hier sauber als "nicht messbar" melden.
  const ctm = g.getCTM();
  if (!svgRoot || !ctm) return { x: 0, y: 0, width: 0, height: 0 };
  const inv = ctm.inverse();
  const pt = svgRoot.createSVGPoint();
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  g.querySelectorAll(
    "path,rect,circle,ellipse,line,polyline,polygon,text,image,use",
  ).forEach((el) => {
    if (el.closest("symbol,defs,clipPath,mask,marker,pattern")) return;
    let b;
    try {
      b = el.getBBox();
    } catch (e) {
      return;
    }
    if (b.width === 0 && b.height === 0) return;

    const elCtm = el.getCTM();
    if (!elCtm) return;
    const m = inv.multiply(elCtm); // Source-derived values; review when the underlying legal basis changes.
    [
      [b.x, b.y],
      [b.x + b.width, b.y],
      [b.x, b.y + b.height],
      [b.x + b.width, b.y + b.height],
    ].forEach(([px, py]) => {
      pt.x = px;
      pt.y = py;
      const t = pt.matrixTransform(m);
      minX = Math.min(minX, t.x);
      minY = Math.min(minY, t.y);
      maxX = Math.max(maxX, t.x);
      maxY = Math.max(maxY, t.y);
    });
  });

  if (!isFinite(minX)) return { x: 0, y: 0, width: 0, height: 0 };
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// Source-derived values; review when the underlying legal basis changes.
// die nach dem HTML-Parsing nicht mehr an einen Namespace gebunden sind
const SVG_ELEMENTS = new Set([
  // Source-derived values; review when the underlying legal basis changes.
  "svg",
  "g",
  "defs",
  "symbol",
  "use",
  "switch",
  "a",
  "view",
  // Formen
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  // Text
  "text",
  "tspan",
  "textpath",
  // Bild und Einbettung
  "image",
  "foreignobject",
  // Beschreibung
  "title",
  "desc",
  // Source-derived values; review when the underlying legal basis changes.
  "lineargradient",
  "radialgradient",
  "stop",
  "pattern",
  "clippath",
  "mask",
  "marker",
  // Stil
  "style",
  // Filter
  "filter",
  "feblend",
  "fecolormatrix",
  "fecomponenttransfer",
  "fecomposite",
  "feconvolvematrix",
  "fediffuselighting",
  "fedisplacementmap",
  "fedropshadow",
  "feflood",
  "fefunca",
  "fefuncb",
  "fefuncg",
  "fefuncr",
  "fegaussianblur",
  "feimage",
  "femerge",
  "femergenode",
  "femorphology",
  "feoffset",
  "fespecularlighting",
  "fetile",
  "feturbulence",
  "fedistantlight",
  "fepointlight",
  "fespotlight",
]);

/**
  * Removes elements and attributes that originate from foreign namespaces.
  *
  * @param {ParentNode & Element} root Root element to clean.
  * @returns {void}
  */
function stripForeignNamespaces(root) {
  [...root.querySelectorAll("*")].forEach((el) => {
    if (!root.contains(el)) return; // already removed because an ancestor was removed
    if (!SVG_ELEMENTS.has(el.localName.toLowerCase())) el.remove();
  });
  root.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const n = attr.name;
      const ok = n === "xlink:href" || n === "xml:space" || !n.includes(":");
      if (n.startsWith("xmlns") || !ok) el.removeAttribute(n);
    });
  });
}

/**
  * Loads and renders the supplier logo into the receipt SVG.
  *
  * Supports both URL-based logos and embedded base64 data URLs.
  *
  * @param {string|undefined|null} logoUrl Logo URL or data URL.
  * @returns {void}
  */
function loadSupplierLogo(logoUrl) {
  const svgContainer = document.getElementById("rechnungSVG");
  const rectElement = document.getElementById("logo-placeholder");
  if (!svgContainer || !rectElement) return;

  const requestId =
    ++supplierLogoRequestId; // Source-derived values; review when the underlying legal basis changes.
  removeSupplierLogos();

  const x = rectElement.getAttribute("x");
  const y = rectElement.getAttribute("y");
  const width = rectElement.getAttribute("width");
  const height = rectElement.getAttribute("height");
  const standardImageURL = "media/pic/standard.svg";

  const appendImage = (href) => {
    if (requestId !== supplierLogoRequestId) return; // outdated request
    removeSupplierLogos(); // safety net
    const image = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "image",
    );
    image.setAttribute("id", "uploaded-image");
    image.setAttribute("x", x);
    image.setAttribute("y", y);
    image.setAttribute("width", width);
    image.setAttribute("height", height);
    image.setAttributeNS("http://www.w3.org/1999/xlink", "href", href);
    svgContainer.appendChild(image);
  };

  // Base64 logo (own company): render synchronously
  if (logoUrl && logoUrl.startsWith("data:image")) {
    appendImage(logoUrl);
    return;
  }

  const imageUrl =
    logoUrl &&
    logoUrl.trim() !== "" &&
    (logoUrl.startsWith("http") || logoUrl.endsWith(".svg"))
      ? logoUrl
      : standardImageURL;

  const xhr = new XMLHttpRequest();
  xhr.onload = function () {
    if (requestId !== supplierLogoRequestId) return; // outdated request
    if (xhr.status !== 200) return;

    const svgElement = safelyParseSVG(xhr.responseText);
    if (!svgElement) return;

    removeSupplierLogos(); // safety net

    const bx = parseFloat(x),
      by = parseFloat(y);
    const bw = parseFloat(width),
      bh = parseFloat(height);

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.classList.add("logo-svg");

    // Source-derived values; review when the underlying legal basis changes.
    ["fill", "stroke", "stroke-width", "style"].forEach((a) => {
      if (svgElement.getAttribute?.(a))
        g.setAttribute(a, svgElement.getAttribute(a));
    });

    while (svgElement.firstChild) g.appendChild(svgElement.firstChild);
    stripForeignNamespaces(g);

    // Source-derived values; review when the underlying legal basis changes.
    svgContainer.appendChild(g);

    // Source-derived values; review when the underlying legal basis changes.
    let ref = null; // {x, y, w, h}
    const vbAttr =
      svgElement.getAttribute?.("viewBox") ||
      svgElement.getAttribute?.("viewbox");
    let vw = 0,
      vh = 0;
    if (vbAttr) {
      const p = vbAttr
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (p.length === 4 && p.every(Number.isFinite) && p[2] > 0 && p[3] > 0) {
        vw = p[2];
        vh = p[3];
      }
    }

    // Measured content (fallback). In älteren Firefox-Versionen kann die
    // Messung in einem noch ausgeblendeten Tab fehlschlagen (getCTM() → null).
    // Dann nicht abbrechen, sondern die deklarierte viewBox als Bezug nehmen.
    let bb = { x: 0, y: 0, width: 0, height: 0 };
    try {
      bb = measureRenderedBBox(g) || bb;
    } catch (e) {
      /* nicht gerendert/messbar → viewBox-Fallback unten */
    }
    // Prevent pathological bounding boxes: some logos contain elements far away.
    if (bb && vw > 0 && vh > 0 && (bb.height > vh * 20 || bb.width > vw * 20)) {
      bb = { x: 0, y: 0, width: 0, height: 0 };
    }

    if (vbAttr) {
      const p = vbAttr
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (p.length === 4 && p.every(Number.isFinite) && p[2] > 0 && p[3] > 0) {
        const [vx, vy] = p;
        const tol = 0.05; // 5% tolerance
        const inside =
          bb.width === 0 ||
          bb.height === 0 || // Source-derived values; review when the underlying legal basis changes.
          (bb.x >= vx - vw * tol &&
            bb.y >= vy - vh * tol &&
            bb.x + bb.width <= vx + vw * (1 + tol) &&
            bb.y + bb.height <= vy + vh * (1 + tol));
        if (inside) ref = { x: vx, y: vy, w: vw, h: vh };
      }
    }

    // Source-derived values; review when the underlying legal basis changes.
    if (!ref && bb.width > 0 && bb.height > 0) {
      ref = { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
    }

    if (ref) {
      const s = Math.min(bw / ref.w, bh / ref.h);
      const tx = bx + (bw - ref.w * s) / 2 - ref.x * s;
      const ty = by + (bh - ref.h * s) / 2 - ref.y * s;
      g.setAttribute("transform", `translate(${tx} ${ty}) scale(${s})`);
    } else {
      // Letzter Ausweg: weder Messung noch viewBox liefern eine Geometrie.
      // Als <image> mit Platzhaltergröße einbetten, damit die Gruppe nicht
      // unskaliert oben links über der Rechnung landet.
      g.remove();
      appendImage(imageUrl);
    }
  };
  xhr.onerror = function () {
    if (requestId !== supplierLogoRequestId) return;
    fetch(standardImageURL)
      .then((r) => r.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => appendImage(reader.result);
        reader.readAsDataURL(blob);
      });
  };
  xhr.open("GET", imageUrl);
  xhr.send();
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Writes a PNG blob to the clipboard.
  *
  * @param {Blob} blob PNG blob.
  * @returns {void}
  */
function grafikInZwischenablageSchreiben(blob) {
  if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
    zeigeModal(
      "Die Zwischenablage-Unterstützung (Grafik) ist in diesem Browser nicht verfügbar.",
    );
    return;
  }
  try {
    navigator.clipboard
      .write([new ClipboardItem({ "image/png": blob })])
      .then(() =>
        zeigeModal("Beleg-Grafik wurde in die Zwischenablage kopiert."),
      )
      .catch((err) =>
        zeigeModal("Kopieren in die Zwischenablage fehlgeschlagen: " + err),
      );
  } catch (err) {
    zeigeModal("Kopieren in die Zwischenablage fehlgeschlagen: " + err);
  }
}

/**
  * Exports a PNG of the requested container and copies it to the clipboard.
  *
  * @param {string} typ Export key (must exist in `EXPORT_CONFIG`).
  * @returns {void}
  */
function kopiereGrafikInZwischenablage(typ) {
  const config = EXPORT_CONFIG[typ];
  if (!config) {
    console.error("Unbekannter Dokumenttyp:", typ);
    zeigeModal("Unbekannter Dokumenttyp: " + typ);
    return;
  }
  const htmlTypes = ["email", "newspaper", "lohnjournalBS"];
  exportPNG(
    config.id,
    buildExportFilename(typ, "png"),
    null,
    htmlTypes.includes(typ),
    "clipboard",
  );
}

// Source-derived values; review when the underlying legal basis changes.
function exportPNG(
  containerId,
  filename = "download.png",
  exportWidth = null,
  forceRaster = false,
  ziel = "download",
) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // sonst nur dieses eine SVG-Icon rendern statt den ganzen Beleg.
  const svg = forceRaster ? null : container.querySelector(":scope > svg");
  const scale = 2;

  const download = (canvas) => {
    canvas.toBlob((blob) => {
      if (ziel === "clipboard") {
        grafikInZwischenablageSchreiben(blob);
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    }, "image/png");
  };

  // HTML-Typen (E-Mail, Zeitung, ...): wie bisher
  if (!svg) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // html2canvas den umgebenden Leerraum (Padding, gestreckter Container)
    // Source-derived values; review when the underlying legal basis changes.
    const zielBreite =
      exportWidth ||
      (container.firstElementChild &&
        container.firstElementChild.offsetWidth) ||
      container.scrollWidth;
    const prev = {
      width: container.style.width,
      padding: container.style.padding,
      outline: container.style.outline,
      margin: container.style.margin,
    };
    container.style.width = zielBreite + "px";
    container.style.padding = "0";
    container.style.outline = "none";
    container.style.margin = "0";
    html2canvas(container, { scale, backgroundColor: "#ffffff" }).then(
      (canvas) => {
        container.style.width = prev.width;
        container.style.padding = prev.padding;
        container.style.outline = prev.outline;
        container.style.margin = prev.margin;
        download(canvas);
      },
    );
    return;
  }

  const vb = svg.viewBox && svg.viewBox.baseVal;
  const hasVB = vb && vb.width > 0 && vb.height > 0;
  const rect = svg.getBoundingClientRect();

  const w = exportWidth || (hasVB ? vb.width : rect.width);
  const h = hasVB ? (w * vb.height) / vb.width : rect.height;

  const clone = svg.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clone.setAttribute("width", w);
  clone.setAttribute("height", h);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clone.querySelectorAll("script").forEach((s) => s.remove());
  const transparentHintergrund =
    svg.getAttribute("data-transparent-background") === "true";

  const data = new XMLSerializer().serializeToString(clone);
  const img = new Image();

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d");
    if (!transparentHintergrund) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    download(canvas);
  };
  img.onerror = () => zeigeModal("PNG-Export fehlgeschlagen");
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Prepares an SVG clone for export by normalising its text nodes and
 * removing unsupported or problematic attributes.
 *
 * Text is split into absolutely positioned `<text>` elements because
 * OnlyOffice/Word ignore `tspan` and `text-anchor`. To keep that layout
 * stable when a browser substitutes fonts (e.g. on mobile), each exported
 * text run gets a fixed `textLength` matching its measured width.
 *
 * @param {SVGElement} live Source SVG element.
 * @param {SVGElement} clone Cloned SVG element that will be mutated.
 * @returns {void}
 */
function prepareSvgForExport(live, clone) {
  const NS = "http://www.w3.org/2000/svg";
  const EMOJI_CHAR = /[\u2600-\u27BF\uFE0F\u200D]/;
  const EMOJI_ALL = /[\u2600-\u27BF\uFE0F\u200D]/g;

  // 1. Feste Größe statt width:100%
  const vb = live.viewBox && live.viewBox.baseVal;
  if (vb && vb.width > 0) {
    clone.setAttribute("width", vb.width);
    clone.setAttribute("height", vb.height);
  }
  clone.removeAttribute("style");
  clone.setAttribute("xmlns", NS);
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");

  // 2. Jeden Text (auch ohne tspan) in <text>-Elemente mit absoluter
  // Startposition auflösen (OnlyOffice/Word ignorieren tspan).
  const liveTexts = live.querySelectorAll("text");
  const cloneTexts = clone.querySelectorAll("text");

  const usedIds = new Set();
  liveTexts.forEach((lt, i) => {
    const ct = cloneTexts[i];
    if (!ct) return;
    if (!lt.textContent.trim()) {
      ct.remove();
      return;
    }

    // Segmente bilden, Leerzeichen wie SVG zusammenfalten
    const segs = [];
    let pos = 0,
      lastSpace = true;
    lt.childNodes.forEach((node) => {
      if (node.nodeType !== 1 && node.nodeType !== 3) return;
      let t = (node.textContent || "").replace(/\s+/g, " ");
      if (lastSpace && t.startsWith(" ")) t = t.slice(1);
      if (!t) return;
      segs.push({ t, start: pos, el: node.nodeType === 1 ? node : lt });
      pos += t.length;
      lastSpace = t.endsWith(" ");
    });

    let made = 0;
    segs.forEach((seg) => {
      // erstes Zeichen, das weder Leerraum noch Emoji ist
      let k = 0;
      while (
        k < seg.t.length &&
        (/\s/.test(seg.t[k]) || EMOJI_CHAR.test(seg.t[k]))
      )
        k++;
      // letztes Zeichen, das weder Leerraum noch Emoji ist
      let last = seg.t.length - 1;
      while (
        last >= k &&
        (/\s/.test(seg.t[last]) || EMOJI_CHAR.test(seg.t[last]))
      )
        last--;
      if (last < k) return;

      const text = seg.t
        .slice(k, last + 1)
        .replace(EMOJI_ALL, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!text) return;

      let p, pEnd;
      try {
        p = lt.getStartPositionOfChar(seg.start + k);
        pEnd = lt.getEndPositionOfChar(seg.start + last);
      } catch (e) {
        try {
          p = lt.getStartPositionOfChar(seg.start + k);
        } catch (e2) {
          return;
        }
      }

      const cs = getComputedStyle(seg.el);
      const n = document.createElementNS(NS, "text");
      n.setAttribute("x", p.x);
      n.setAttribute("y", p.y);
      n.setAttribute("font-family", cs.fontFamily);
      n.setAttribute("font-size", parseFloat(cs.fontSize));
      n.setAttribute("font-weight", cs.fontWeight);
      n.setAttribute("font-style", cs.fontStyle);
      n.setAttribute("fill", cs.fill);
      // Breite der Originaldarstellung fixieren, damit Ersatzschriften
      // (z. B. mobil) die absolute Positionierung nicht verschieben.
      if (pEnd && isFinite(pEnd.x - p.x) && pEnd.x > p.x) {
        n.setAttribute("textLength", Math.round((pEnd.x - p.x) * 100) / 100);
        n.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
      if (lt.getAttribute("transform"))
        n.setAttribute("transform", lt.getAttribute("transform"));
      n.textContent = text;
      const src = seg.el;
      if (src.id && !usedIds.has(src.id)) {
        n.setAttribute("id", src.id);
        usedIds.add(src.id);
      }
      const cls = src.getAttribute("class");
      if (cls) n.setAttribute("class", cls);
      ct.parentNode.insertBefore(n, ct);
      made++;
    });
    if (made > 0) ct.remove(); // Original nur entfernen, wenn Ersatz erzeugt wurde
  });

  // 3. text-anchor überall entfernen (Positionen sind jetzt absolut)
  clone
    .querySelectorAll("[text-anchor]")
    .forEach((el) => el.removeAttribute("text-anchor"));

  // 4. Filter-Schatten (z. B. Logo) entfernen, OnlyOffice ignoriert Filter
  clone.querySelectorAll('[style*="filter"]').forEach((el) => el.remove());
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Exports the first direct SVG inside `containerId` as a standalone `.svg`.
  *
  * @param {string} containerId DOM element ID.
  * @param {string} [filename="download.svg"] Download file name.
  * @param {string} [titel=""] Optional SVG `<title>` content.
  * @returns {void}
  */
function exportSVG(containerId, filename = "download.svg", titel = "") {
  const container = document.getElementById(containerId);
  if (!container) return;
  const svg = container.querySelector(":scope > svg");
  if (!svg) {
    const htmlData = container.innerHTML.replace(/&nbsp;/g, " ");
    const blob = new Blob([htmlData], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.replace(/\.svg$/i, ".html");
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  const clone = svg.cloneNode(true);
  const vorlageSelectId = {
    kontoauszugContainer: "svgDropdownKontoauszug",
    rechnung1Container: "svgDropdown",
    quittungContainer: "svgDropdownQuittung",
    kassenbonContainer: "svgDropdownKassenbon",
    lohnjournalContainer: "svgDropdownLohnjournal",
    bescheidContainer: "svgDropdownBescheid",
    insolvenzContainer: "svgDropdownInsolvenz",
    mahnungContainer: "svgDropdownMahnung",
    anlagenkarteContainer: "svgDropdownAnlagenkarte",
    immobilienContainer: "svgDropdownImmobilien",
    wertpapiereContainer: "svgDropdownWertpapiere",
    lohnabrechnungContainer: "svgDropdownLohnabrechnung",
    lieferantenbewertungContainer: "svgDropdownLieferantenbewertung",
  }[containerId];
  const vorlageDatei = vorlageSelectId
    ? document.getElementById(vorlageSelectId)?.value
    : "";
  if (vorlageDatei && /\.svg$/i.test(vorlageDatei)) {
    clone.setAttribute("data-vorlage", vorlageDatei);
  }
  prepareSvgForExport(svg, clone);
  if (titel) {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "title");
    t.textContent = titel;
    clone.insertBefore(t, clone.firstChild);
  }

  const svgData = new XMLSerializer().serializeToString(clone);

  const blob = new Blob([svgData], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// In Zwischenablage kopieren
/**
 * Copies an exported SVG (or HTML fallback) into the clipboard.
 *
 * @param {string} containerId DOM element ID.
 * @returns {void}
 */
function copyToClipboard(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const svg = container.querySelector(":scope > svg");
  if (!svg) return copyHTMLToClipboard(containerId);
  const svgData = new XMLSerializer().serializeToString(svg);
  const check = new DOMParser().parseFromString(svgData, "image/svg+xml");
  if (check.querySelector("parsererror")) {
    zeigeModal(
      "Das SVG enthält Fehler (vermutlich im Logo) und kann nicht exportiert werden. Tauschen Sie das Logo aus.",
    );
    return;
  }
  navigator.clipboard.writeText(svgData).then(() => {
    zeigeModal("SVG wurde in die Zwischenablage kopiert");
  });
}

/**
 * Copies the `innerHTML` of a container into the clipboard.
 *
 * @param {string} containerId DOM element ID.
 * @returns {void}
 */
function copyHTMLToClipboard(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const html = container.innerHTML.replace(/&nbsp;/g, " ");
  navigator.clipboard
    .writeText(html)
    .then(() => {
      zeigeModal("HTML wurde in die Zwischenablage kopiert");
    })
    .catch((err) => {
      console.error("Fehler beim Kopieren:", err);
    });
}

// ============================================================================
// User-defined companies - localStorage management
// ============================================================================

let uploadedLogoBase64 = null; // Source-derived values; review when the underlying legal basis changes.

// Retrieves user-defined companies from `localStorage`
/**
 * Reads user-defined companies from `localStorage`.
 *
 * @returns {Array<Object>} Parsed list of companies (empty array when none).
 */
function getUserCompanies() {
  const stored = localStorage.getItem("userCompanies");
  return stored ? JSON.parse(stored) : [];
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Merges user-defined companies (from local storage) into `yamlData`.
 *
 * @returns {void}
 */
function mergeUserCompaniesIntoYamlData() {
  const userCompanies = getUserCompanies();

  if (userCompanies.length === 0) {
    console.log("Keine eigenen Unternehmen zum Mergen");
    return;
  }

  yamlData = [...yamlData, ...userCompanies];

  // Sortieren nach Branche
  yamlData.sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    return brancheA.localeCompare(brancheB);
  });

  console.log(
    "Merged:",
    userCompanies.length,
    "eigene Unternehmen hinzugefügt → Gesamt:",
    yamlData.length,
  );
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Loads the standard YAML data file and stores the parsed result in
 * local storage.
 *
 * @returns {void}
 */
function loadStandardYamlData() {
  fetch("js/unternehmen.yml")
    .then((response) => response.text())
    .then((data) => {
      const standardData = jsyaml.load(data);
      localStorage.setItem("standardYamlData", JSON.stringify(standardData));
      console.log("Standard-YAML gespeichert");
      initializeYamlData(); // Source-derived values; review when the underlying legal basis changes.
    })
    .catch((error) => {
      console.error("Fehler beim Laden der Standard-YAML:", error);
    });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Loads uploaded YAML data from local storage (delegates to
 * `initializeYamlData()`).
 *
 * @returns {void}
 */
function loadUploadedDataFromLocalStorage() {
  initializeYamlData(); //
}

/**
 * Merges user-defined companies (from local storage) into `yamlData`.
 *
 * @returns {void}
 */
function mergeUserCompaniesIntoYamlData() {
  const userCompanies = getUserCompanies();

  if (userCompanies.length === 0) {
    console.log("Keine eigenen Unternehmen zum Mergen");
    return;
  }

  yamlData = [...yamlData, ...userCompanies];

  // Sortieren nach Branche
  yamlData.sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    return brancheA.localeCompare(brancheB);
  });

  console.log(
    "Merged:",
    userCompanies.length,
    "eigene Unternehmen hinzugefügt → Gesamt:",
    yamlData.length,
  );
}

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  // Source-derived values; review when the underlying legal basis changes.
  initializeYamlData();

  ["tag", "monat", "jahr"].forEach((feldId) => {
    document.getElementById(feldId)?.addEventListener(
      "change",
      aktualisiereRechnungsnummerNachDatum,
    );
  });
  aktualisiereRechnungsnummerNachDatum();

  initializeDropdownHandlers(); // deine Event-Listener

  // Source-derived values; review when the underlying legal basis changes.
  lohnabrechnungsBerufFeldUmschalten();
  const selLohnabrechnung = document.getElementById(
    "svgDropdownLohnabrechnung",
  );
  if (selLohnabrechnung)
    selLohnabrechnung.addEventListener(
      "change",
      lohnabrechnungsBerufFeldUmschalten,
    );

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
});

// Source-derived values; review when the underlying legal basis changes.
/**
 * Restores a previously opened receipt snapshot into the UI.
 *
 * @param {Object} item Stored receipt snapshot.
 * @returns {void}
 */
function restoreOpenedBeleg(item) {
  if (!item) return;
  const tabMap = {
    rechnung: "rechnung",
    kontoauszug: "kontoauszug",
    quittung: "quittung",
    kassenbon: "kassenbon",
    email: "email",
    newspaper: "newspaper",
    lohnabrechnung: "lohnabrechnung",
    lohnjournal: "lohnjournal",
    lohnsteuertabelle: "lohnsteuertabelle",
    lieferantenbewertung: "lieferantenbewertung",
    bescheid: "bescheid",
    anlagenkarte: "anlagenkarte",
    immobilien: "immobilien",
    wertpapiere: "wertpapiere",
    mahnung: "mahnung",
    insolvenz: "insolvenz",
  };
  const rawMarkup =
    item.htmlContent ||
    item.svgContent ||
    (item.content && item.content.trim().startsWith("<") ? item.content : null);
  if (
    !rawMarkup &&
    !item.formState &&
    item.content &&
    item.content.startsWith("data:image/")
  ) {
    zeigeModal(
      "Dieser Beleg wurde nur als Bild ohne Vorlagendaten gespeichert. Bitte neu sammeln, um ihn bearbeiten zu können.",
    );
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (item.formState && item.formState.fields) {
    const belegType = item.belegType || item.formState.belegType || "rechnung";
    const tabName = tabMap[belegType] || belegType;
    if (typeof openTabFromURL === "function") openTabFromURL(tabName);
    for (const [elId, info] of Object.entries(item.formState.fields)) {
      const el = document.getElementById(elId);
      const vorher = el ? String(el.value) : null;
      if (typeof setFieldValue === "function") {
        setFieldValue(elId, info.value, info.type);
      }
      // Selekt-Umschaltung "nachziehen": change-Event feuern, damit die
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      if (
        el &&
        el.tagName === "SELECT" &&
        info.type !== "checkbox" &&
        String(el.value) !== vorher
      ) {
        try {
          el.dispatchEvent(new Event("change", { bubbles: true }));
        } catch (e) {}
      }
    }
    const savedHtml = item.htmlContent || item.formState.containerHtml || "";
    setTimeout(async function () {
      if (belegType === "email") {
        try {
          await emailVorlageAnwenden();
        } catch (e) {
          console.warn(e);
        }
        const c = document.getElementById("emailContainer");
        if (c && savedHtml) c.innerHTML = savedHtml;
      } else if (belegType === "newspaper") {
        const colRange = document.getElementById("newspaperColumnRange");
        const colVal = document.getElementById("newspaperColumnValue");
        if (colRange && colVal) colVal.innerText = colRange.value;
        const applyBtn = document.getElementById("newspaperApplyChangesButton");
        if (applyBtn) applyBtn.click();
        const nd = document.getElementById("newspaperDiv");
        const nc = document.getElementById("newspaperContent");
        const colorIn = document.getElementById("newspaperColorInput");
        if (nd && colorIn) nd.style.backgroundColor = colorIn.value;
        if (nc && colRange) nc.style.columnCount = colRange.value;
      } else if (belegType === "rechnung" || belegType === "kontoauszug") {
        try {
          await applySVGholen(true);
        } catch (e) {
          console.warn("applySVGholen failed", e);
        }
      } else if (typeof executeApplyFunction === "function") {
        executeApplyFunction(belegType);
      }
    }, 150);
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (rawMarkup && typeof detectBelegType === "function") {
    try {
      const doc =
        typeof parseBelegMarkup === "function"
          ? parseBelegMarkup(rawMarkup)
          : new DOMParser().parseFromString(
              String(rawMarkup).replace(/&nbsp;/g, "&#160;"),
              "image/svg+xml",
            );
      const belegType = item.belegType || detectBelegType(doc);
      if (belegType) {
        const extractedData = extractBelegData(doc, belegType);
        window._lastImportData = extractedData;
        const tabName = tabMap[belegType] || belegType;
        setTimeout(function () {
          jumpToBeleg(belegType, tabName)
            .then(function () {
              if (belegType === "rechnung" || belegType === "kontoauszug") {
                try {
                  applySVGholen(true);
                } catch (e) {
                  console.warn("applySVGholen failed", e);
                }
              }
            })
            .catch(function (e) {
              console.warn("jumpToBeleg failed", e);
            });
        }, 200);
        return;
      }
    } catch (e) {
      console.warn("Beleg import failed", e);
    }
  }
  const cid = item.containerId || "rechnung1Container";
  const container = document.getElementById(cid);
  if (container) container.innerHTML = rawMarkup || item.content || "";
}

document.addEventListener(
  "yamlDataLoaded",
  function () {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("openBeleg");
    if (!id || !window.Collection) return;
    const run = function () {
      Collection.getItem(id)
        .then(function (item) {
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          // statt addItem). Reine Parameter-Links (shareUrl ohne openBeleg)
          // bleiben NEUTRAL und erzeugen einen neuen Eintrag.
          if (item && item.collectionId) {
            window.belegAusSammlung = {
              id: item.id,
              collectionId: item.collectionId,
            };
          } else {
            window.belegAusSammlung = null;
          }
          if (typeof aktualisiereSammlungButtons === "function")
            aktualisiereSammlungButtons();
          restoreOpenedBeleg(item);
        })
        .catch(function (e) {
          console.warn("openBeleg failed", e);
        });
    };
    if (window._belegeInitialisiert) run();
    else document.addEventListener("belegeInitialisiert", run, { once: true });
  },
  { once: true },
);

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("belegImportInput");

// Klick auf das Input selbst darf nicht zur Dropzone hochbubbeln
fileInput.addEventListener("click", (e) => e.stopPropagation());

// Source-derived values; review when the underlying legal basis changes.
dropZone.addEventListener("click", () => fileInput.click());

// Drag & Drop Styling
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) handleBelegImport(file);
});

// Source-derived values; review when the underlying legal basis changes.
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (file) handleBelegImport(file);
  fileInput.value = ""; // Source-derived values; review when the underlying legal basis changes.
});

// Normale Dateiauswahl
fileInput.addEventListener("change", handleBelegImport);

/**
 * Reads the currently selected import file and logs it.
 *
 * @returns {void}
 */
function handleBelegImport() {
  const file = fileInput.files[0];
  if (!file) return;

  dropZone.querySelector("p").textContent = file.name;

  console.log("Datei geladen:", file);
}

  // Modified deleteAndLoadDefaultData function
/**
 * Resets local storage data and reloads the standard YAML.
 *
 * @returns {void}
 */
function deleteAndLoadDefaultData() {
  if (
    !confirm(
      "Möchten Sie wirklich alle Daten zurücksetzen? Dies löscht auch Ihre eigenen Unternehmen!",
    )
  ) {
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  localStorage.removeItem("uploadedYamlCompanyData");
  localStorage.removeItem("userCompanies");
  localStorage.removeItem("standardYamlData");

  // Source-derived values; review when the underlying legal basis changes.
  const fileInput = document.getElementById("fileInput");
  if (fileInput) fileInput.value = "";

  // Source-derived values; review when the underlying legal basis changes.
  loadStandardYamlData();

  // Aktualisiere Anzeige
  displayUserCompanies();
  uploadedLogoBase64 = null;
  document.getElementById("logoPreview").innerHTML =
    '<small style="color: #666;">Keine Datei ausgewählt</small>';
  document.getElementById("addCompanyForm").reset();

  updateLocalStorageStatus("Alle Daten wurden erfolgreich zurückgesetzt.");
  zeigeModal("Daten erfolgreich zurückgesetzt.");
}

// ============================================================================
// DROPDOWN-VERWALTUNG
// ============================================================================
/**
 * Rebuilds all dropdowns from `yamlData`.
 *
 * @returns {void}
 */
function updateAllDropdowns() {
  if (!yamlData || yamlData.length === 0) return;

  // Sortiere Daten einmal
  const sortedData = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    return brancheA.localeCompare(brancheB);
  });

  // Source-derived values; review when the underlying legal basis changes.
  Object.keys(DROPDOWN_CONFIG).forEach((dropdownId) => {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.innerHTML = ""; // Source-derived values; review when the underlying legal basis changes.

    // Source-derived values; review when the underlying legal basis changes.
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.text = "— Bitte Unternehmen auswählen —";
    placeholder.disabled = true; // Source-derived values; review when the underlying legal basis changes.
    placeholder.selected = true; // Source-derived values; review when the underlying legal basis changes.
    dropdown.appendChild(placeholder);

    // Source-derived values; review when the underlying legal basis changes.
    sortedData.forEach((company) => {
      const option = document.createElement("option");
      option.value = company.unternehmen.name;
      option.text =
        `${company.unternehmen.branche} - ${company.unternehmen.name} ${company.unternehmen.rechtsform || ""}`.trim();
      dropdown.appendChild(option);
    });

    // Source-derived values; review when the underlying legal basis changes.
    dropdown.value = "";

    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const myCompany = (localStorage.getItem("myCompany") || "").trim();
    if (myCompany && dropdown.classList.contains("meinUnternehmen")) {
      const opt = Array.from(dropdown.options).find(
        (o) => o.value.trim() === myCompany || o.text.trim() === myCompany,
      );
      if (opt) {
        dropdown.value = opt.value;
        dropdown.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  });

  // Signal an andere Scripts (z. B. beleg_url_parameter.js), dass die
  // Source-derived values; review when the underlying legal basis changes.
  document.dispatchEvent(new Event("yamlDataLoaded"));

  // Source-derived values; review when the underlying legal basis changes.
  alleBelegeAutomatischErstellen();
}

// ============================================================================
// EVENT-HANDLER & INITIALISIERUNG
// ============================================================================
/**
 * Attaches `change` listeners for each entry in `DROPDOWN_CONFIG`.
 *
 * @returns {void}
 */
function initializeDropdownHandlers() {
  Object.entries(DROPDOWN_CONFIG).forEach(([dropdownId, config]) => {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.addEventListener("change", () => {
      config.onChange();
      // Source-derived values; review when the underlying legal basis changes.
      if (config.autoUpdate) {
        applyOrderData();
      }
    });
  });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Debounces a function call.
 *
 * @param {Function} func Function to debounce.
 * @param {number} wait Debounce delay in milliseconds.
 * @returns {(...args: unknown[]) => void} Debounced function.
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Vereinfachte reloadDropdownOptions
/**
 * Rebuilds dropdown options.
 *
 * @returns {void}
 */
function reloadDropdownOptions() {
  updateAllDropdowns();
}

// Source-derived values; review when the underlying legal basis changes.

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Loads the account statement data for the `kontoauszug` tab.
 *
 * @returns {void}
 */
function loadKontoauszugData() {
  loadBelegData("kontoauszug", "datenKontoauszug");
}

/**
 * Loads the email template data for the `email` tab.
 *
 * @returns {void}
 */
function loadEmailData() {
  loadBelegData("email", "datenEmail");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Hides/removes the email logo from the email SVG preview.
 *
 * @returns {void}
 */
function emailLogoEntfernen() {
  const svg = document.getElementById("emailSVG");
  if (!svg) return;
  svg
    .querySelectorAll("#uploaded-image, #uploaded-logo")
    .forEach((el) => el.remove());
  const ph = document.getElementById("logo-placeholderEmail");
  if (ph) ph.setAttribute("opacity", "0");
  // Source-derived values; review when the underlying legal basis changes.
  if (svg.parentElement) svg.parentElement.style.display = "none";
}

// Schaltet das Logo in der Mail-Vorschau an/aus (Checkbox).
/**
 * Toggles the email logo preview based on the checkbox state.
 *
 * @returns {void}
 */
function emailLogoUmschalten() {
  const cb = document.getElementById("emailLogoCheckbox");
  const svg = document.getElementById("emailSVG");
  const wrapper = svg?.parentElement;
  const absender = document.getElementById("datenEmail")?.value;
  const data = (yamlData || []).find((c) => c.unternehmen?.name === absender);
  if (cb?.checked && data) {
    if (wrapper) wrapper.style.display = "flex";
    loadLogoToSVG(data.unternehmen.logo, "emailSVG", "logo-placeholderEmail");
  } else {
    if (wrapper) wrapper.style.display = "none";
    svg
      ?.querySelectorAll("#uploaded-image, #uploaded-logo")
      .forEach((el) => el.remove());
    const ph = document.getElementById("logo-placeholderEmail");
    if (ph) ph.setAttribute("opacity", "0");
  }
}
window.emailLogoUmschalten = emailLogoUmschalten;

// Source-derived values; review when the underlying legal basis changes.
/**
 * Applies the selected email HTML template.
 *
 * @param {boolean} preserveText When true, preserve user-edited subject/body.
 * @returns {Promise<void>}
 */
async function emailVorlageAnwenden(preserveText = true) {
  // Aktuellen Betreff/Text sichern, damit ein Vorlagenwechsel den
  // vom Nutzer eingegebenen Text nicht verwirft.
  const savedSubject = document.getElementById("emailSubject")?.textContent;
  const savedBody = document.getElementById("emailTextMessage")?.textContent;
  const subjectEdited =
    preserveText &&
    savedSubject &&
    savedSubject.trim() !== "" &&
    !/^\[Hier Betreff einfügen\]$/i.test(savedSubject.trim());
  const bodyEdited =
    preserveText &&
    savedBody &&
    savedBody.trim() !== "" &&
    !/^\[Hier Mailtext bearbeiten\]$/i.test(savedBody.trim());

  const vorlage =
    document.getElementById("svgDropdownEmail")?.value || "mail1.html";
  await applyHTMLTemplate(vorlage, "emailContainer");
  // Source-derived values; review when the underlying legal basis changes.
  loadEmailData();
  loadCompanyDataforEmail();

  // Nutzertext nach Vorlagenwechsel wiederherstellen
  if (subjectEdited) {
    const el = document.getElementById("emailSubject");
    if (el) el.textContent = savedSubject;
  }
  if (bodyEdited) {
    const el = document.getElementById("emailTextMessage");
    if (el) el.textContent = savedBody;
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Resets the email template back to default values.
 *
 * @returns {Promise<void>}
 */
async function emailZuruecksetzen() {
  await emailVorlageAnwenden(false);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Writes company data (from `yamlData`) into the email preview fields.
 *
 * @returns {void}
 */
function loadCompanyDataforEmail() {
  const selectedName = document.getElementById("datenEmailKunde")?.value;
  if (!selectedName) return;

  const selectedData = yamlData.find(
    (item) => item.unternehmen.name === selectedName,
  );
  if (!selectedData) return;

  // Source-derived values; review when the underlying legal basis changes.
  document
    .querySelectorAll('[id="emailNameKunde"], .emailNameKunde')
    .forEach((el) => {
      el.textContent = selectedData.unternehmen.inhaber;
    });
  document
    .querySelectorAll('[id="emailAdresseKunde"], .emailAdresseKunde')
    .forEach((el) => {
      el.textContent = selectedData.unternehmen.kontakt?.email || "";
    });
}

/**
 * Loads `quittung` receipt data.
 *
 * @returns {void}
 */
function loadQuittungData() {
  loadBelegData("quittung", "datenQuittung");
}

/**
 * Loads `lohnjournal` receipt data.
 *
 * @returns {void}
 */
function loadLohnjournalData() {
  loadBelegData("lohnjournal", "datenLohnjournal");
}

/**
 * Loads `bescheid` receipt data.
 *
 * @returns {void}
 */
function objektStrasseNaechsteHausnummer(strasse) {
  const text = String(strasse || "").trim();
  if (!text) return "";
  return text.replace(/(\d+)(?!.*\d)/, (treffer) =>
    String(Number(treffer) + 1),
  );
}

function loadBescheidData() {
  loadBelegData("bescheid", "datenBescheid");
  const selectedName = document.getElementById("datenBescheid")?.value;
  const selectedData = (yamlData || []).find(
    (item) => item?.unternehmen?.name === selectedName,
  )?.unternehmen;
  if (selectedData) {
    const setAuto = (id, value) => {
      const el = document.getElementById(id);
      if (!el) return;
      const current = el.value.trim();
      if (!current || current === (el.dataset.autoValue || "")) {
        el.value = value || "";
        el.dataset.autoValue = value || "";
      }
    };
    setAuto(
      "bescheidObjektStrasseInput",
      objektStrasseNaechsteHausnummer(selectedData.adresse?.strasse),
    );
    setAuto(
      "bescheidObjektOrtInput",
      `${selectedData.adresse?.plz || ""} ${selectedData.adresse?.ort || ""}`.trim(),
    );
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Erkennt "TT.MM.JJJJ", "TT.MM.JJ", "JJJJ-MM-TT" und (ohne Jahr) "TT.MM.".
// Source-derived values; review when the underlying legal basis changes.
// Die Frist beginnt einen Monat nach der (Erst-)Zulassung und wiederholt sich
// Source-derived values; review when the underlying legal basis changes.
 /**
  * Parses the first vehicle registration/due date from a license/approval
  * string.
  *
  * @param {string} zulassungText Raw text (e.g. "31.01.2026" or "31.01.").
  * @returns {{datum: Date, mitJahr: boolean}|null}
  */
function bescheidKfzDatum(zulassungText) {
  if (!zulassungText || typeof zulassungText !== "string") return null;
  const text = zulassungText.trim();
  let tag = null;
  let monat = null;
  let jahr = null;
  let mitJahr = true;

  let treffer = text.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/);
  if (treffer) {
    tag = parseInt(treffer[1], 10);
    monat = parseInt(treffer[2], 10);
    jahr = parseInt(treffer[3], 10);
  } else if ((treffer = text.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{2})$/))) {
    tag = parseInt(treffer[1], 10);
    monat = parseInt(treffer[2], 10);
    jahr = 2000 + parseInt(treffer[3], 10);
  } else if ((treffer = text.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
    jahr = parseInt(treffer[1], 10);
    monat = parseInt(treffer[2], 10);
    tag = parseInt(treffer[3], 10);
  } else if ((treffer = text.match(/^(\d{1,2})\.\s*(\d{1,2})\.?$/))) {
    // Source-derived values; review when the underlying legal basis changes.
    tag = parseInt(treffer[1], 10);
    monat = parseInt(treffer[2], 10);
    jahr = new Date().getFullYear(); // Source-derived values; review when the underlying legal basis changes.
    mitJahr = false;
  }
  if (!tag || !monat) return null;

  // Existiert das Datum wirklich (z. B. 31.02. korrekt abfangen)
  const datum = new Date(jahr, monat - 1, tag);
  if (
    datum.getDate() !== tag ||
    datum.getMonth() !== monat - 1 ||
    datum.getFullYear() !== jahr
  ) {
    return null;
  }
  return { datum, mitJahr };
}

// Helfer: Datum als "TT.MM." oder "TT.MM.JJJJ" formatieren;
// Source-derived values; review when the underlying legal basis changes.
 /**
  * Formats a date as a German deadline string ("TT.MM." or "TT.MM.JJJJ").
  *
  * @param {Date} x Date to format.
  * @param {boolean} mitJahr When true, also show a year.
  * @param {number|string} jahrAnzeige Year to show (when `mitJahr` is true).
  * @returns {string}
  */
function bescheidKfzDatumText(x, mitJahr, jahrAnzeige) {
  return `${String(x.getDate()).padStart(2, "0")}.${String(
    x.getMonth() + 1,
  ).padStart(2, "0")}${mitJahr ? "." + (jahrAnzeige || x.getFullYear()) : "."}`;
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Computes the first deadline date and formats it.
  *
  * @param {string} zulassungText Raw approval date text.
  * @param {boolean} ohneJahrErzwungen When true, suppress year in output.
  * @param {number|string} jahrAnzeige Year to use when the year is enabled.
  * @returns {string|null}
  */
function bescheidKfzErsteFrist(zulassungText, ohneJahrErzwungen, jahrAnzeige) {
  const info = bescheidKfzDatum(zulassungText);
  if (!info) return null;
  const mitJahr = ohneJahrErzwungen === true ? false : info.mitJahr;
  const z = info.datum;
  // Source-derived values; review when the underlying legal basis changes.
  const termin = new Date(
    z.getFullYear(),
    z.getMonth() + 1,
    Math.min(
      z.getDate(),
      new Date(z.getFullYear(), z.getMonth() + 2, 0).getDate(),
    ),
  );
  return bescheidKfzDatumText(termin, mitJahr, jahrAnzeige);
}

 /**
  * Computes all relevant deadline dates and formats them.
  *
  * @param {string} zulassungText Raw approval date text.
  * @param {boolean} ohneJahrErzwungen When true, suppress year in output.
  * @param {number|string} jahrAnzeige Year to use when the year is enabled.
  * @returns {string[]}
  */
function bescheidKfzFristen(zulassungText, ohneJahrErzwungen, jahrAnzeige) {
  const info = bescheidKfzDatum(zulassungText);
  if (!info) return [];
  const zulassung = info.datum;
  // Optional: auch bei Zulassung mit Jahr die Frist ohne Jahr ausgeben,
  // wenn im Beleg kein Jahr gedruckt werden soll (Jahr-Feld leer)
  const mitJahr = ohneJahrErzwungen === true ? false : info.mitJahr;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const termin = new Date(
    zulassung.getFullYear(),
    zulassung.getMonth() + 1,
    Math.min(
      zulassung.getDate(),
      new Date(zulassung.getFullYear(), zulassung.getMonth() + 2, 0).getDate(),
    ),
  );
  const termine = [
    termin,
    new Date(termin.getFullYear() + 1, termin.getMonth(), termin.getDate()),
  ];
  return termine.map((x) => bescheidKfzDatumText(x, mitJahr, jahrAnzeige));
}

window.bescheidKfzFristen = bescheidKfzFristen;
window.bescheidKfzDatum = bescheidKfzDatum;
window.bescheidKfzErsteFrist = bescheidKfzErsteFrist;

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Loads `mahnung` receipt data.
  *
  * @returns {void}
  */
function loadMahnungData() {
  loadBelegData("mahnung", "datenMahnung");
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Loads the selected `mahnung` debtor/recipient fields.
  *
  * @returns {void}
  */
function loadMahnungEmpfaengerData() {
  const selectedName = document.getElementById("datenMahnungEmpfaenger")?.value;
  if (!selectedName) return;
  const selectedData = yamlData.find(
    (item) => item.unternehmen.name === selectedName,
  );
  if (!selectedData) return;
  loadBelegData("mahnungEmpfaenger", "datenMahnungEmpfaenger");
}

 /**
  * Loads `kassenbon` receipt data.
  *
  * @returns {void}
  */
function loadKassenbonData() {
  loadBelegData("kassenbon", "datenKassenbon");
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Loads customer company fields for the `kassenbon` preview.
  *
  * @returns {void}
  */
function loadCompanyDataforKassenbon() {
  const selectedCompanyName = document.getElementById(
    "datenKassenbonKunde",
  )?.value;
  const selectedCompany = yamlData.find(
    (company) => company.unternehmen.name === selectedCompanyName,
  );
  if (!selectedCompany) return;

  let kassenbonStrasseKunde = document.getElementById("kassenbonStrasseKunde");
  if (kassenbonStrasseKunde) {
    kassenbonStrasseKunde.textContent =
      selectedCompany.unternehmen.adresse.strasse;
  } else {
  }

  let kassenbonOrtKunde = document.getElementById("kassenbonOrtKunde");
  if (kassenbonOrtKunde) {
    kassenbonOrtKunde.textContent =
      selectedCompany.unternehmen.adresse.plz +
      " " +
      selectedCompany.unternehmen.adresse.ort;
  } else {
  }
}

 /**
  * Loads `anlagenkarte` receipt data.
  *
  * @returns {void}
  */
function loadAnlagenkarteData() {
  loadBelegData("anlagenkarte", "datenAnlagenkarte");
}

 /**
  * Loads the selected buyer company and the issuing notary for the
  * Immobilien receipt templates.
  *
  * @returns {void}
  */
function immobilienAkzentAnwenden(akzent) {
  const color = /^#[0-9a-f]{6}$/i.test(akzent || "") ? akzent : "#243746";
  const svg = document.querySelector("#immobilienContainer svg");
  if (!svg) return;
  svg.querySelectorAll(".colorSVG").forEach((element) => {
    element.setAttribute("fill", color);
  });
  const colorPicker = document.getElementById("colorPicker");
  if (colorPicker) colorPicker.value = color;
  const rgb = hexToRgb(color);
  const brightness =
    (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
  const textColor = brightness > 150 ? "#1f2933" : "#fff";
  svg
    .querySelectorAll(
      "#immobilienAussteller text, .immobilienHeaderText",
    )
    .forEach((element) => element.setAttribute("fill", textColor));
}

function immobilienFelderAnpassen() {
  const vorlage =
    document.getElementById("svgDropdownImmobilien")?.value || "";
  const kaufvertrag = vorlage === "immobilien_kaufvertrag.svg";
  const grundstueckArt =
    document.getElementById("immobilienGrundstueckArtInput")?.value ||
    "bebaut";
  const zeige = (id, sichtbar) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = sichtbar ? "" : "none";
  };

  zeige("immobilienUstField", !kaufvertrag);
  zeige("immobilienGrundstueckArtField", kaufvertrag);
  zeige("immobilienBeurkundungField", !kaufvertrag);
  zeige("immobilienGrundschuldField", !kaufvertrag);
  zeige("immobilienGebuehrenField", !kaufvertrag);
  zeige("immobilienKaufpreisGrundstueckField", kaufvertrag);
  zeige(
    "immobilienKaufpreisGebaeudeField",
    kaufvertrag && grundstueckArt === "bebaut",
  );

  const legend = document.getElementById("immobilienAufstellungLegend");
  if (legend) {
    legend.textContent = kaufvertrag ? "Kaufpreis" : "Aufstellung (netto)";
  }

  const artikel = document.getElementById("immobilienArtikelInput");
  if (artikel) {
    const aktuell = artikel.value.trim();
    if (
      kaufvertrag &&
      (aktuell === "" ||
        aktuell === "Beurkundung und Gebühren lt. Anlage")
    ) {
      artikel.value = "Grundstückskaufvertrag";
    } else if (
      !kaufvertrag &&
      aktuell === "Grundstückskaufvertrag"
    ) {
      artikel.value = "Beurkundung und Gebühren lt. Anlage";
    }
  }
}

let immobilienFlurstueck = "";
let immobilienGrundbuchblatt = "";

function immobilienFlurstueckWert() {
  if (!immobilienFlurstueck) {
    const flur = Math.floor(Math.random() * 998) + 1;
    const stueck = Math.floor(Math.random() * 99) + 1;
    immobilienFlurstueck = `${flur}/${stueck}`;
  }
  return immobilienFlurstueck;
}

function immobilienGrundbuchblattWert() {
  if (!immobilienGrundbuchblatt) {
    immobilienGrundbuchblatt = String(Math.floor(Math.random() * 9000) + 1000);
  }
  return immobilienGrundbuchblatt;
}

const IMMOBILIEN_VERKAEUFER = [
  { vorname: "Andreas", nachname: "Hofmann" },
  { vorname: "Sabine", nachname: "Wagner" },
  { vorname: "Thomas", nachname: "Schneider" },
  { vorname: "Julia", nachname: "Becker" },
];
const IMMOBILIEN_VERKAEUFER_STRASSEN = [
  "Lindenstraße",
  "Bahnhofstraße",
  "Gartenstraße",
  "Hauptstraße",
  "Schulstraße",
];
let immobilienVerkaeufer = null;
let immobilienVerkaeuferLetzterIndex = -1;
let immobilienVerkaeuferLetzteStrasse = -1;

function immobilienVerkaeuferWert() {
  if (!immobilienVerkaeufer) {
    let personIndex = Math.floor(
      Math.random() * IMMOBILIEN_VERKAEUFER.length,
    );
    if (
      IMMOBILIEN_VERKAEUFER.length > 1 &&
      personIndex === immobilienVerkaeuferLetzterIndex
    ) {
      personIndex =
        (personIndex +
          1 +
          Math.floor(
            Math.random() * (IMMOBILIEN_VERKAEUFER.length - 1),
          )) %
        IMMOBILIEN_VERKAEUFER.length;
    }
    let strasseIndex = Math.floor(
      Math.random() * IMMOBILIEN_VERKAEUFER_STRASSEN.length,
    );
    if (
      IMMOBILIEN_VERKAEUFER_STRASSEN.length > 1 &&
      strasseIndex === immobilienVerkaeuferLetzteStrasse
    ) {
      strasseIndex =
        (strasseIndex +
          1 +
          Math.floor(
            Math.random() * (IMMOBILIEN_VERKAEUFER_STRASSEN.length - 1),
          )) %
        IMMOBILIEN_VERKAEUFER_STRASSEN.length;
    }
    immobilienVerkaeuferLetzterIndex = personIndex;
    immobilienVerkaeuferLetzteStrasse = strasseIndex;
    const person = IMMOBILIEN_VERKAEUFER[personIndex];
    const strasse = IMMOBILIEN_VERKAEUFER_STRASSEN[strasseIndex];
    const hausnummer = Math.floor(Math.random() * 99) + 1;
    immobilienVerkaeufer = {
      name: `${person.vorname} ${person.nachname}`,
      strasse: `${strasse} ${hausnummer}`,
    };
  }
  return immobilienVerkaeufer;
}

function loadImmobilienData() {
  loadBelegData("immobilien", "datenImmobilien");
  const selectedName = document.getElementById("datenImmobilien")?.value;
  const selectedData = (yamlData || []).find(
    (item) => item?.unternehmen?.name === selectedName,
  )?.unternehmen;
  if (selectedData) {
    const setAuto = (id, value) => {
      const el = document.getElementById(id);
      if (!el) return;
      const current = el.value.trim();
      if (!current || current === (el.dataset.autoValue || "")) {
        el.value = value || "";
        el.dataset.autoValue = value || "";
      }
    };
    setAuto(
      "immobilienObjektStrasseInput",
      objektStrasseNaechsteHausnummer(selectedData.adresse?.strasse),
    );
    setAuto(
      "immobilienObjektOrtInput",
      `${selectedData.adresse?.plz || ""} ${selectedData.adresse?.ort || ""}`.trim(),
    );
  }

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "";
  };
  const setzeVertragspartei = (praefix, unternehmen) => {
    setText(
      `${praefix}Name`,
      unternehmen
        ? `${unternehmen.name}${unternehmen.rechtsform ? ` ${unternehmen.rechtsform}` : ""}`.trim()
        : "",
    );
    setText(
      `${praefix}StrasseOrt`,
      unternehmen
        ? [
            unternehmen.adresse?.strasse,
            `${unternehmen.adresse?.plz || ""} ${unternehmen.adresse?.ort || ""}`.trim(),
          ]
            .filter(Boolean)
            .join(", ")
        : "",
    );
    setText(
      `${praefix}Vertreter`,
      unternehmen?.inhaber ? `vertreten durch ${unternehmen.inhaber}` : "",
    );
  };
  setzeVertragspartei("kaufvertragKaeufer", selectedData);
  const verkaeufer = immobilienVerkaeuferWert();
  setText("kaufvertragVerkaeuferName", verkaeufer.name);
  setText(
    "kaufvertragVerkaeuferAdresse",
    [
      verkaeufer.strasse,
      `${selectedData?.adresse?.plz || ""} ${selectedData?.adresse?.ort || "Musterstadt"}`.trim(),
    ].join(", "),
  );
  setText(
    "kaufvertragAmtsgericht",
    selectedData?.adresse?.ort || "Musterstadt",
  );
  setText(
    "kaufvertragGemarkung",
    selectedData?.adresse?.ort || "Musterstadt",
  );
  setText("kaufvertragFlurstueck", immobilienFlurstueckWert());
  setText("kaufvertragGrundbuchblatt", immobilienGrundbuchblattWert());

  const notarSelect = document.getElementById("datenImmobilienNotar");
  let notarName = notarSelect?.value?.trim() || "";
  if (!notarName) {
    notarName = "Notariat Weidner";
    if (notarSelect) notarSelect.value = notarName;
  }
  const notar = (yamlData || []).find(
    (item) => item?.unternehmen?.name === notarName,
  )?.unternehmen;
  if (!notar) return;
  setText("immobilienNotarName", notar.name);
  setText("immobilienNotarInhaber", notar.inhaber);
  setText("immobilienNotarStrasse", notar.adresse?.strasse);
  setText(
    "immobilienNotarOrt",
    `${notar.adresse?.plz || ""} ${notar.adresse?.ort || ""}`.trim(),
  );
  setText("immobilienBank", notar.bank);
  setText("immobilienIban", `IBAN: ${notar.iban || ""}`);
  setText("immobilienBic", `BIC: ${notar.bic || ""}`);
  setText("immobilienUstId", `USt-IdNr.: ${notar.ust_id || ""}`);
  setText(
    "immobilienSteuernummer",
    `Steuernummer: ${notar.steuernummer || ""}`,
  );
  const istKaufvertrag =
    document.getElementById("svgDropdownImmobilien")?.value ===
    "immobilien_kaufvertrag.svg";
  immobilienAkzentAnwenden(
    istKaufvertrag ? selectedData?.akzent || notar.akzent : notar.akzent,
  );
}

 /**
  * Loads `wertpapiere` receipt data.
  *
  * @returns {void}
  */
function loadWertpapiereData() {
  loadBelegData("wertpapiere", "datenWertpapiere");
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Loads customer/supplier data for the current form.
  *
  * @returns {void}
  */
function loadCompanyData() {
  loadBelegData("kunde", "datenKunde");
  loadSupplierData(); // Source-derived values; review when the underlying legal basis changes.
}

 /**
  * Loads customer fields for the `quittung` receipt.
  *
  * @returns {void}
  */
function loadCompanyDataforQuittung() {
  loadBelegData("kundeQuittung", "datenQuittungKunde");
}

// ============================================================================
// LIEFERANT & KUNDE
// ============================================================================
  /**
  * Loads supplier (lieferer) data into the supplier section of the UI.
  *
  * @returns {void}
  */
function loadSupplierData() {
  const selectedName = document.getElementById("datenLieferer")?.value;
  if (!selectedName) return;

  const selectedData = yamlData.find(
    (item) => item.unternehmen.name === selectedName,
  );
  if (!selectedData) return;

  const u = selectedData.unternehmen; // Source-derived values; review when the underlying legal basis changes.

  // Basis-Textfelder
  const ohneBankbezeichnungen =
    document.getElementById("rechnungSVG")?.dataset.ohneBankbezeichnungen ===
    "true";
  const fields = {
    nameLieferer: `${u.name} ${u.rechtsform}`,
    nameMitRechtsformLieferer: `${u.name} ${u.rechtsform}`,
    mottoLieferer: u.motto,
    nameLangLieferer: u.name,
    strasseLieferer: u.adresse.strasse,
    plzLieferer: `${u.adresse.plz} ${u.adresse.ort}`,
    adresseLieferer: `${u.name} ${u.rechtsform} - ${u.adresse.strasse} - ${u.adresse.plz} ${u.adresse.ort} - ${u.adresse.land}`,
    ansprechpartnerLieferer: u.inhaber,
    telefonLieferer: u.kontakt.telefon,
    emailLieferer: u.kontakt.email,
    internetLieferer: u.kontakt.internet,
    bankLieferer: u.bank,
    ibanLieferer: ohneBankbezeichnungen ? `${u.iban}` : `IBAN: ${u.iban}`,
    bicLieferer: ohneBankbezeichnungen ? `${u.bic}` : `BIC: ${u.bic}`,
    ustidLieferer: `UST-IdNr.: ${u.ust_id}`,
    steuernummerLieferer: `Steuernummer: ${u.steuernummer}`,
  };

  Object.entries(fields).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });

  // Vorlagen mit neuem Firmenfeld: alten Fallback leeren, damit der Name
  // nicht doppelt erscheint.
  if (document.getElementById("nameMitRechtsformLieferer")) {
    const kurzname = document.getElementById("nameLangLieferer");
    if (kurzname) kurzname.textContent = "";
  }

  // Lieferanten-spezifische Logik
  applySupplierSpecificData(selectedData);
  adjustTextColor();
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Handles uploaded logo files and inserts them into the receipt SVG.
  *
  * @param {Event} event File input change event.
  * @returns {void}
  */
function loadLogo(event) {
  const svgContainer = document.getElementById("rechnungSVG");
  // Source-derived values; review when the underlying legal basis changes.
  if (!(svgContainer instanceof SVGElement)) {
    zeigeModal("In diesem Beleg kann kein Logo hochgeladen werden.");
    return;
  }
  // Entferne vorhandene Logos (sowohl <image> als auch SVGs)
  const existingImages = svgContainer.querySelectorAll(
    "#uploaded-image, g.logo-svg",
  );
  existingImages.forEach((existingImage) => {
    svgContainer.removeChild(existingImage);
  });
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const svgContainer = document.getElementById("rechnungSVG");
      const existingImage = document.getElementById("uploaded-image");
      const rectElement = document.getElementById("logo-placeholder");

      // Source-derived values; review when the underlying legal basis changes.
      const image = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image",
      );
      image.setAttribute("id", "uploaded-image");
      image.setAttribute("x", rectElement.getAttribute("x"));
      image.setAttribute("y", rectElement.getAttribute("y"));
      image.setAttribute("width", rectElement.getAttribute("width"));
      image.setAttribute("height", rectElement.getAttribute("height"));
      image.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "href",
        e.target.result,
      );

      svgContainer.appendChild(image);
    };
    reader.readAsDataURL(file);
  }
}

// ============================================================================
// BELEG-ANWENDUNG (Apply-Funktionen)
// ============================================================================
 /**
  * Applies the order/invoice line inputs to the SVG-based receipt form.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input
  *   validation.
  * @returns {void}
  */
function applyOrderData(validationUeberspringen = false) {
  if (!validationUeberspringen && !validateInputs()) {
    // Source-derived values; review when the underlying legal basis changes.
    return;
  }

  aktualisiereRechnungsnummerNachDatum();

  // Source-derived values; review when the underlying legal basis changes.

  const selectedTag = document.getElementById("tag").value;
  const selectedMonat = document.getElementById("monat").value;
  const selectedTagKontoauszug =
    document.getElementById("tagKontoauszug").value;
  const selectedMonatKontoauszug =
    document.getElementById("monatKontoauszug").value;

  // Formatieren von Tag und Monat
  const formattedDatum = `${selectedTag}.${selectedMonat}.`;
  const formattedDatumKontoauszug = `${selectedTagKontoauszug}.${selectedMonatKontoauszug}.`;

  // 7 Tage abziehen
  if (SafeDOM.exists("rechnungDatum-7")) {
    const currentYear = new Date().getFullYear();
    const selectedDatumRechnung = new Date(
      `${selectedMonat}/${selectedTag}/${currentYear}`,
    );
    const sevenDaysAgoRechnung = new Date(selectedDatumRechnung);
    sevenDaysAgoRechnung.setDate(selectedDatumRechnung.getDate() - 7);
    const formattedSevenDaysAgoRechnung = `${sevenDaysAgoRechnung.getDate().toString().padStart(2, "0")}.${(sevenDaysAgoRechnung.getMonth() + 1).toString().padStart(2, "0")}.`;
    SafeDOM.setText("rechnungDatum-7", formattedSevenDaysAgoRechnung);
  }

  // Source-derived values; review when the underlying legal basis changes.
  const zahlungszielRaw = document
    .getElementById("zahlungszielInput")
    ?.value?.trim();
  const zahlungszielInput = parseFloat(zahlungszielRaw) || 0;
  const elementsWithClassZiel = document.getElementById("rechnungDatumZiel");
  if (elementsWithClassZiel) {
    const currentYear = new Date().getFullYear();
    const selectedDatumZiel = new Date(
      `${selectedMonat}/${selectedTag}/${currentYear}`,
    );
    const datumZiel = new Date(selectedDatumZiel);
    datumZiel.setDate(selectedDatumZiel.getDate() + zahlungszielInput);
    const formattedZiel = `${datumZiel.getDate().toString().padStart(2, "0")}.${(datumZiel.getMonth() + 1).toString().padStart(2, "0")}.`;
    elementsWithClassZiel.textContent = formattedZiel;
  }

  // Annahme: Alle Elemente mit der Klasse 'rechnungsDatum' und kontoauszugDatum sollen aktualisiert werden
  SafeDOM.setClass("rechnungsDatum", formattedDatum);

  const elementsWithClassKontoauszug =
    document.getElementsByClassName("kontoauszugDatum");
  for (const element of elementsWithClassKontoauszug) {
    element.textContent = formattedDatumKontoauszug;
  }

  const currentYear = new Date().getFullYear();
  const selectedDatumKontoauszug = new Date(
    `${selectedMonatKontoauszug}/${selectedTagKontoauszug}/${currentYear}`,
  );
  // 7 Tage abziehen
  const sevenDaysAgoKontoauszug = new Date(selectedDatumKontoauszug);
  sevenDaysAgoKontoauszug.setDate(selectedDatumKontoauszug.getDate() - 7);

  // Formatieren des Datums in Format DD.MM.)
  const formattedSevenDaysAgoKontoauszug = `${sevenDaysAgoKontoauszug.getDate().toString().padStart(2, "0")}.${(sevenDaysAgoKontoauszug.getMonth() + 1).toString().padStart(2, "0")}.`;

  // Finde alle Elemente mit der Klasse 'kontoauszugDatum'
  const elementsWithClassKontoauszug7 =
    document.getElementsByClassName("kontoauszugDatum-7");

  // Source-derived values; review when the underlying legal basis changes.
  for (const element of elementsWithClassKontoauszug7) {
    element.textContent = formattedSevenDaysAgoKontoauszug;
  }

  handleYearScript({
    jahrCheckbox: "scriptJahr",
    jahrInput: "jahr",
    jahrClass: "aktuellesJahr",
    customDefs: "customDefs",
    scriptId: "customJs",
    scriptFunction: "SVGonLoad",
  });

  handleYearScript({
    jahrCheckbox: "scriptJahrKontoauszug",
    jahrInput: "jahrKontoauszug",
    jahrClass: "aktuellesJahrKontoauszug",
    customDefs: "customDefsKontoauszug",
    scriptId: "customJsKontoauszug",
    scriptFunction: "SVGonLoadKontoauszug",
  });

  // Lese die eingegebenen Daten aus den Input-Feldern
  const artikel = document.getElementById("artikelInput").value;
  const menge = getNumericValue("mengeInput");
  const einheit = document.getElementById("einheitInput").value;
  const einzelpreis = getNumericValue("einzelpreisInput");

  // Lese die eingegebenen Daten aus den Input-Feldern
  const artikel2 = document.getElementById("artikelInput2").value;
  const menge2 = parseFloat(document.getElementById("mengeInput2").value);
  const einheit2 = document.getElementById("einheitInput2").value;
  const einzelpreis2 = parseFloat(
    document.getElementById("einzelpreisInput2").value,
  );
  const angebotLieferzeit = document.getElementById(
    "angebotLieferzeitInput",
  ).value;

  // Source-derived values; review when the underlying legal basis changes.
  const rabattInput = getNumericValue("rabattInput");
  const bezugskostenInput = getNumericValue("bezugskostenInput");
  const umsatzsteuerInput = getNumericValue("umsatzsteuerInput");
  const skontoInput = getNumericValue("skontoInput");
  const skontofristInput = getNumericValue("skontofristInput");
  let gesamtpreis1 = menge * einzelpreis;
  let gesamtpreis2 = menge2 * einzelpreis2;
  const bezugskostenArtInput = document.getElementById(
    "bezugskostenArtInput",
  ).value;

  // Source-derived values; review when the underlying legal basis changes.

  const hatEinheitSpalte1 = !!document.getElementById("einheit1");

  if (menge && einzelpreis) {
    gesamtpreis1 = menge * einzelpreis;
    SafeDOM.setText("pos1", "1"); // Source-derived values; review when the underlying legal basis changes.
    SafeDOM.setText("artikel1", artikel);
    if (hatEinheitSpalte1) {
      SafeDOM.setText("menge1", FormatHelper.numberSpace(menge));
      SafeDOM.setText("einheit1", einheit);
    } else {
      SafeDOM.setText("menge1", FormatHelper.numberSpace(menge) + " " + einheit);
    }
    SafeDOM.setText("einzelpreis1", FormatHelper.currency(einzelpreis));
    SafeDOM.setText("gesamtpreis1", FormatHelper.currency(gesamtpreis1));
  } else {
    gesamtpreis1 = 0;
    SafeDOM.setText("pos1", "");
    SafeDOM.setText("artikel1", artikel);
    SafeDOM.setText("menge1", "");
    SafeDOM.setText("einheit1", "");
    SafeDOM.setText("einzelpreis1", "");
    SafeDOM.setText("gesamtpreis1", "");
  }

  // Source-derived values; review when the underlying legal basis changes.

  const hatEinheitSpalte2 = !!document.getElementById("einheit2");

  if (menge2 && einzelpreis2) {
    gesamtpreis2 = menge2 * einzelpreis2;
    SafeDOM.setText("pos2", "2");
    SafeDOM.setText("artikel2", artikel2);
    if (hatEinheitSpalte2) {
      SafeDOM.setText("menge2", FormatHelper.numberSpace(menge2));
      SafeDOM.setText("einheit2", einheit2);
    } else {
      SafeDOM.setText(
        "menge2",
        FormatHelper.numberSpace(menge2) + " " + einheit2,
      );
    }
    SafeDOM.setText("einzelpreis2", FormatHelper.currency(einzelpreis2));
    SafeDOM.setText("gesamtpreis2", FormatHelper.currency(gesamtpreis2));
  } else {
    gesamtpreis2 = 0;
    SafeDOM.setText("pos2", "");
    SafeDOM.setText("artikel2", artikel2);
    SafeDOM.setText("menge2", "");
    SafeDOM.setText("einheit2", "");
    SafeDOM.setText("einzelpreis2", "");
    SafeDOM.setText("gesamtpreis2", "");
  }

  // Source-derived values; review when the underlying legal basis changes.
  const artikel2Zeile = document.getElementById("artikel2Zeile");
  if (artikel2Zeile) {
    artikel2Zeile.style.display = menge2 && einzelpreis2 ? "" : "none";
  }

  let angebotLieferzeitSVG = document.getElementById("angebotLieferzeit");
  if (angebotLieferzeitSVG) {
    // Source-derived values; review when the underlying legal basis changes.
    angebotLieferzeitSVG.textContent = angebotLieferzeit;
  }

  const elemSkontoSuffix = document.getElementById("skontoSuffix");
  if (elemSkontoSuffix) {
    if (zahlungszielRaw !== "" && skontoInput > 0) {
      elemSkontoSuffix.textContent = `, ${skontoInput}% Skonto`;
    } else {
      elemSkontoSuffix.textContent = "";
    }
  }

  const elemZahlungsziel = document.getElementById("zahlungsziel");
  if (elemZahlungsziel) {
    if (zahlungszielRaw === "") {
      // Source-derived values; review when the underlying legal basis changes.
      SafeDOM.remove("zahlungszielSatz");
    } else if (zahlungszielInput === 0) {
      // Source-derived values; review when the underlying legal basis changes.
      const satz = document.getElementById("zahlungszielSatz");
      if (satz)
        satz.querySelector("text").textContent = "Zahlung fällig sofort";
    } else {
      elemZahlungsziel.textContent = zahlungszielInput;
    }
  }

  const elemSkonto = document.getElementById("skonto");
  if (elemSkonto) {
    document.getElementById("skonto").textContent = skontoInput;
    // Source-derived values; review when the underlying legal basis changes.
    if (skontoInput === "" || parseFloat(skontoInput) === 0) {
      // Falls 0 oder leer, das Element mit der ID "skontotext" entfernen
      const skontotextElement = document.getElementById("skontotext");
      if (skontotextElement) {
        skontotextElement.remove();
      }
    } else {
      // Source-derived values; review when the underlying legal basis changes.
      document.getElementById("skonto").textContent = skontoInput;
      document.getElementById("skontofrist").textContent = skontofristInput;
    }
  } else {
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const zwischensumme = gesamtpreis1 + gesamtpreis2;
  const rabattsumme = (zwischensumme * rabattInput) / 100;
  let nettowert;
  let umsatzsteuersumme;
  let gesamtRechnungsbetrag;

  // Source-derived values; review when the underlying legal basis changes.
  SafeDOM.setText("zwischensumme", FormatHelper.currency(zwischensumme));
  const hatWarenwertBlock = !!document.getElementById(
    "warenwertUstRechnungsbetrag",
  );
  if (bezugskostenInput > 0) {
    SafeDOM.setText("bezugskosten", bezugskostenArtInput);
    SafeDOM.setText(
      "bezugskostenSumme",
      FormatHelper.currency(bezugskostenInput),
    );
  } else if (!hatWarenwertBlock) {
    // Source-derived values; review when the underlying legal basis changes.
    if (document.getElementById("lieferbedingungInput")?.checked) {
      SafeDOM.setText("bezugskosten", "frei Haus");
    } else {
      SafeDOM.setText("bezugskosten", "");
    }
    SafeDOM.setText("bezugskostenSumme", "");
  } else {
    SafeDOM.setText("bezugskosten", bezugskostenArtInput);
    SafeDOM.setText(
      "bezugskostenSumme",
      FormatHelper.currency(bezugskostenInput),
    );
  }

  // Rabatt-Bereich
  if (rabattInput > 0) {
    SafeDOM.setText("rabatt", `- ${rabattInput} % Rabatt`);
    SafeDOM.setText("rabattsumme", FormatHelper.currency(rabattsumme));
    nettowert = zwischensumme - rabattsumme + bezugskostenInput;
  } else {
    SafeDOM.setText("rabatt", " ");
    SafeDOM.setText("rabattsumme", " ");
    nettowert = zwischensumme + bezugskostenInput;
  }

  // Nettowert
  SafeDOM.setText("nettowert", FormatHelper.currency(nettowert));

  // Umsatzsteuer
  if (umsatzsteuerInput > 0) {
    umsatzsteuersumme = (nettowert * umsatzsteuerInput) / 100;
    SafeDOM.setText("ust", `+ ${umsatzsteuerInput}`);
    SafeDOM.setText("ustsumme", FormatHelper.currency(umsatzsteuersumme));
    gesamtRechnungsbetrag = nettowert + umsatzsteuersumme;
  } else {
    umsatzsteuersumme = " "; // oder 0, je nach Logik
    SafeDOM.setText("ust", " ");
    SafeDOM.setText("ustsumme", " ");
    gesamtRechnungsbetrag = nettowert;
  }

  // Source-derived values; review when the underlying legal basis changes.
  SafeDOM.setText(
    "rechnungsbetrag",
    FormatHelper.currency(gesamtRechnungsbetrag),
  );

  // Platz machen wenn keine Bezugskosten oder Rabatt
  const warenwertUstRechnungsbetrag = document.getElementById(
    "warenwertUstRechnungsbetrag",
  );
  const warenwertUstRechnungsbetrag_quer = document.getElementById(
    "warenwertUstRechnungsbetrag_quer",
  );
  const gBezugskosten = document.getElementById("gBezugskosten");

  if (warenwertUstRechnungsbetrag) {
    if (bezugskostenInput > 0) {
      // Source-derived values; review when the underlying legal basis changes.
    } else {
      SafeDOM.setAttr(
        "warenwertUstRechnungsbetrag",
        "transform",
        "translate(0, -30)",
      );
      SafeDOM.remove("gBezugskosten");
    }

    if (rabattInput > 0) {
      // Source-derived values; review when the underlying legal basis changes.
    } else {
      SafeDOM.setAttr(
        "warenwertUstRechnungsbetrag",
        "transform",
        "translate(0, -30)",
      );
      if (gBezugskosten) {
        // Source-derived values; review when the underlying legal basis changes.
        gBezugskosten.setAttribute("transform", "translate(0, -30)");
      }
    }
  }

  const elemWarenwert = document.getElementById("warenwert");
  const elemZwischensumme = document.getElementById("zwischensumme");
  if (elemWarenwert && warenwertUstRechnungsbetrag) {
    if (bezugskostenInput > 0 || rabattInput > 0) {
      // Source-derived values; review when the underlying legal basis changes.
    } else {
      elemWarenwert.remove();
      elemZwischensumme.remove();
      warenwertUstRechnungsbetrag.setAttribute(
        "transform",
        "translate(0, -60)",
      );
    }
  }

  if (warenwertUstRechnungsbetrag_quer) {
    if (bezugskostenInput > 0) {
      // Source-derived values; review when the underlying legal basis changes.
      warenwertUstRechnungsbetrag_quer.setAttribute(
        "transform",
        "translate(0, 0)",
      );
    } else {
      // Source-derived values; review when the underlying legal basis changes.
      warenwertUstRechnungsbetrag_quer.setAttribute(
        "transform",
        "translate(200, 0)",
      );
      SafeDOM.remove("gBezugskosten");
    }
  }

  const inputLieferbedingung = document.getElementById("lieferbedingungInput");

  const elemBezugskostenBedingung = document.getElementById(
    "bezugskostenBedingung",
  );
  const elemBezugskostenBedingungZeile = document.getElementById(
    "bezugskostenBedingungZeile",
  );
  if (elemBezugskostenBedingung) {
    if (inputLieferbedingung && inputLieferbedingung.checked) {
      // Ohne Bezugskosten liefert der Verkäufer frei Haus, sonst ab Werk.
      elemBezugskostenBedingung.textContent =
        bezugskostenInput > 0 ? "ab Werk" : "frei Haus";
    } else {
      elemBezugskostenBedingung.textContent = "";
    }
    if (elemBezugskostenBedingungZeile) {
      elemBezugskostenBedingungZeile.style.display =
        inputLieferbedingung && inputLieferbedingung.checked ? "" : "none";
    }
  }

  const inputEigentumsvorbehalt = document.getElementById(
    "eigentumsvorbehaltInput",
  );
  const eigentumsvorbehalt = document.getElementById("Eigentumsvorbehalt");
  if (eigentumsvorbehalt) {
    if (inputEigentumsvorbehalt && inputEigentumsvorbehalt.checked) {
      // Source-derived values; review when the underlying legal basis changes.
      // Eigentumsvorbehalt bleibt sichtbar
    } else {
      eigentumsvorbehalt.remove();
    }
  }

  // Source-derived values; review when the underlying legal basis changes.

  const kontoauszugNummer = document.getElementById(
    "kontoauszugNummerInput",
  ).value;
  SafeDOM.setText("kontoauszugNummer", kontoauszugNummer);

  // Vorgang 1
  const kontoauszugVorgang1 = document.getElementById(
    "kontoauszugVorgang1Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang1", kontoauszugVorgang1);

  const wert1Input = document.getElementById(
    "kontoauszugWertstellung1Input",
  ).value;
  const wert1 = wert1Input ? parseFloat(wert1Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung1",
    wert1 !== 0 ? FormatHelper.currencyWithSign(wert1) : "",
  );

  // Vorgang 2
  const kontoauszugVorgang2 = document.getElementById(
    "kontoauszugVorgang2Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang2", kontoauszugVorgang2);

  const wert2Input = document.getElementById(
    "kontoauszugWertstellung2Input",
  ).value;
  const wert2 = wert2Input !== "" ? parseFloat(wert2Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung2",
    wert2 !== 0 ? FormatHelper.currencyWithSign(wert2) : "",
  );

  // Vorgang 3
  const kontoauszugVorgang3 = document.getElementById(
    "kontoauszugVorgang3Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang3", kontoauszugVorgang3);

  const wert3Input = document.getElementById(
    "kontoauszugWertstellung3Input",
  ).value;
  const wert3 = wert3Input ? parseFloat(wert3Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung3",
    wert3 !== 0 ? FormatHelper.currencyWithSign(wert3) : "",
  );

  // Alter Kontostand
  const kontostandAltInput = document.getElementById(
    "kontoauszugKontostand_altInput",
  ).value;
  const kontostandAlt = kontostandAltInput ? parseFloat(kontostandAltInput) : 0;
  SafeDOM.setText(
    "kontoauszugKontostand_alt",
    kontostandAlt !== 0 ? FormatHelper.currencyWithSign(kontostandAlt) : "",
  );

  // Source-derived values; review when the underlying legal basis changes.
  const kontostandNeu = kontostandAlt + wert1 + wert2 + wert3;
  SafeDOM.setText(
    "kontoauszugKontostand_neu",
    FormatHelper.currencyWithSign(kontostandNeu),
  );

  // Source-derived values; review when the underlying legal basis changes.
  /**
    * Removes an element by ID if it exists.
    *
    * @param {string} elementId DOM element ID.
    * @returns {void}
    */
  function removeIfExists(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.parentNode.removeChild(element);
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (wert1 === 0 && kontoauszugVorgang1.trim() === "") {
    removeIfExists("kontoauszugDatum1");
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (wert2 === 0 && kontoauszugVorgang2.trim() === "") {
    removeIfExists("kontoauszugDatum2");
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (wert3 === 0 && kontoauszugVorgang3.trim() === "") {
    removeIfExists("kontoauszugDatum3");
  }
  // Source-derived values; review when the underlying legal basis changes.
  // The text/subject inputs no longer exist: the placeholder text is embedded directly
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const emailTextInput = document.getElementById("emailInputText");
  if (emailTextInput) SafeDOM.setText("emailTextMessage", emailTextInput.value);

  const emailSubjectInput = document.getElementById("emailSubjectInput");
  if (emailSubjectInput)
    SafeDOM.setText("emailSubject", emailSubjectInput.value);

  loadCompanyData(); // Source-derived values; review when the underlying legal basis changes.
  loadSupplierData(); // Source-derived values; review when the underlying legal basis changes.
  loadKontoauszugData(); // Source-derived values; review when the underlying legal basis changes.
  loadEmailData(); // Source-derived values; review when the underlying legal basis changes.
  loadCompanyDataforEmail(); // Source-derived values; review when the underlying legal basis changes.
}

 /**
  * Applies the `quittung` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function quittungApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("quittung", validationUeberspringen);
}

 /**
  * Applies the `kassenbon` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function kassenbonApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("kassenbon", validationUeberspringen);
}

 /**
  * Applies the `lohnjournal` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function journalApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("lohnjournal", validationUeberspringen);
}

 /**
  * Applies the `anlagenkarte` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function anlagenkarteApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("anlagenkarte", validationUeberspringen);
}

 /**
  * Applies the `wertpapiere` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function wertpapiereApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("wertpapiere", validationUeberspringen);
}

/**
 * Applies the `immobilien` template and renders its SVG.
 *
 * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
 * @returns {Promise<void>}
 */
async function immobilienApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("immobilien", validationUeberspringen);
}

 /**
  * Applies the `bescheid` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function bescheidApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("bescheid", validationUeberspringen);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const INSOLVENZ_VERWALTER_BRANCHE = "Insolvenzverwaltung";

 /**
  * Returns candidate companies that can serve as insolvency administrators.
  *
  * @returns {Array<Object>} Matching companies.
  */
function insolvenzVerwalterKandidaten() {
  return (yamlData || []).filter(
    (c) =>
      (c.unternehmen?.branche || "").trim() === INSOLVENZ_VERWALTER_BRANCHE &&
      c.unternehmen?.name,
  );
}

 // Debtor: all companies from the YAML, including the model company
// Source-derived values; review when the underlying legal basis changes.
 /**
  * Returns debtor candidate companies (including all YAML companies except
  * the current user company).
  *
  * @returns {Array<Object>} Matching companies.
  */
function insolvenzSchuldnerKandidaten() {
  const myCompany = (localStorage.getItem("myCompany") || "").trim();
  return (yamlData || []).filter(
    (c) => c.unternehmen?.name && c.unternehmen.name.trim() !== myCompany,
  );
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Populates insolvency dropdowns and selects default/random values.
  *
  * @returns {void}
  */
function insolvenzOptionenBefuellen() {
  if (!Array.isArray(yamlData) || yamlData.length === 0) return;
  const schuldnerSel = document.getElementById("datenInsolvenzSchuldner");
  const verwalterSel = document.getElementById("datenInsolvenzVerwalter");
  if (!schuldnerSel || !verwalterSel) return;

  const schuldner = insolvenzSchuldnerKandidaten();
  // Wie in den anderen Beleg-Dropdowns: nach Branche (dann Name) sortiert
  schuldner.sort((a, b) => {
    const bA = a.unternehmen?.branche || "",
      bB = b.unternehmen?.branche || "";
    return bA !== bB
      ? bA.localeCompare(bB)
      : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const verwalter = insolvenzVerwalterKandidaten();

  const baue = (sel, liste) => {
    const aktuell = sel.value;
    sel.innerHTML = "";
    const leer = document.createElement("option");
    leer.value = "";
    leer.text = "— bitte auswählen —";
    leer.disabled = true;
    sel.appendChild(leer);
    liste.forEach((c) => {
      const o = document.createElement("option");
      o.value = c.unternehmen.name;
      o.text = c.unternehmen.branche
        ? `${c.unternehmen.branche} – ${c.unternehmen.name} ${c.unternehmen.rechtsform || ""}`.trim()
        : c.unternehmen.name;
      sel.appendChild(o);
    });
    if (aktuell && Array.from(sel.options).some((o) => o.value === aktuell))
      sel.value = aktuell;
  };

  if (schuldnerSel.options.length !== schuldner.length + 1)
    baue(schuldnerSel, schuldner);
  if (verwalterSel.options.length !== verwalter.length + 1)
    baue(verwalterSel, verwalter);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const zufallsAuswahl = (sel, liste) => {
    if (sel.value && Array.from(sel.options).some((o) => o.value === sel.value))
      return;
    if (liste.length === 0) {
      sel.value = "";
      return;
    }
    sel.value =
      liste[Math.floor(Math.random() * liste.length)].unternehmen.name;
  };
  zufallsAuswahl(schuldnerSel, schuldner);
  zufallsAuswahl(verwalterSel, verwalter);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // gespeicherte Modellunternehmen (myCompany).
  const modellSel = document.getElementById("datenInsolvenzModellunternehmen");
  if (modellSel) {
    const modell = (yamlData || []).filter(
      (c) =>
        (c.unternehmen?.branche || "").trim() === "Modellunternehmen" &&
        c.unternehmen?.name,
    );
    modell.sort((a, b) => {
      const bA = a.unternehmen?.branche || "",
        bB = b.unternehmen?.branche || "";
      return bA !== bB
        ? bA.localeCompare(bB)
        : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
    });
    if (modellSel.options.length !== modell.length + 1) baue(modellSel, modell);
    // Source-derived values; review when the underlying legal basis changes.
    if (
      !modellSel.value ||
      !Array.from(modellSel.options).some((o) => o.value === modellSel.value)
    ) {
      const myCompany = (localStorage.getItem("myCompany") || "").trim();
      const match = myCompany
        ? Array.from(modellSel.options).find((o) => o.value === myCompany)
        : null;
      modellSel.value = match
        ? match.value
        : modell.length > 0
          ? modell[0].unternehmen.name
          : "";
    }
  }
}

// Deutsche TT.MM.JJJJ-Daten: n Tage weiterrechnen (nur volle Jahresangabe)
 /**
  * Adds a number of days to a German date string.
  *
  * @param {string} text Date string in `TT.MM.JJJJ` format.
  * @param {number} tage Number of days to add.
  * @returns {string} Formatted date string (`TT.MM.JJJJ`) or empty string.
  */
function insolvenzDatumPlusTage(text, tage) {
  const m = String(text || "")
    .trim()
    .match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return "";
  const d = new Date(
    parseInt(m[3], 10),
    parseInt(m[2], 10) - 1,
    parseInt(m[1], 10),
  );
  d.setDate(d.getDate() + tage);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Parses a monetary amount from German notation.
  *
  * @param {string} text Raw amount text (may include `€`, spaces, `.` thousand separators and `,` decimals).
  * @returns {number|null} Parsed positive number, or null when invalid.
  */
function insolvenzParseBetrag(text) {
  const t = String(text || "")
    .replace(/€/g, "")
    .replace(/\s+/g, "");
  if (!t) return null;
  const n = Number(t.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Source-derived values; review when the underlying legal basis changes.
// existieren nur in der jeweiligen SVG; fehlende Elemente werden von
// svgText ignoriert.
 /**
  * Applies insolvency form and SVG fields based on current dropdown values.
  *
  * @returns {void}
  */
function insolvenzDatenAnwenden() {
  const schuldnerSel = document.getElementById("datenInsolvenzSchuldner");
  const verwalterSel = document.getElementById("datenInsolvenzVerwalter");
  if (!schuldnerSel || !verwalterSel) return;

  insolvenzOptionenBefuellen();

  const schuldner = (yamlData || []).find(
    (c) => c.unternehmen?.name === schuldnerSel.value,
  );
  const verwalter = (yamlData || []).find(
    (c) => c.unternehmen?.name === verwalterSel.value,
  );

  const svgText = (id, wert) => {
    const el = document.getElementById(id);
    if (el) el.textContent = wert == null ? "" : String(wert);
  };
  // Source-derived values; review when the underlying legal basis changes.
  const setzeDefault = (id, wert) => {
    const el = document.getElementById(id);
    if (el && !(el.value || "").trim()) el.value = wert;
  };
  // Source-derived values; review when the underlying legal basis changes.
  const naechsterSchritt = [0, 15, 30, 45];
  const zufallsUhrzeitVormittags = () => {
    const stunde = 8 + Math.floor(Math.random() * 4);
    const minute = naechsterSchritt[Math.floor(Math.random() * 4)];
    const p = (n) => String(n).padStart(2, "0");
    return `${p(stunde)}.${p(minute)}`;
  };

  if (schuldner) {
    const u = schuldner.unternehmen;
    setzeDefault(
      "insolvenzOeffnungDateInput",
      (() => {
        const d = new Date();
        const p = (n) => String(n).padStart(2, "0");
        return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
      })(),
    );
  }
  const datumText = (
    document.getElementById("insolvenzOeffnungDateInput")?.value || ""
  ).trim();
  setzeDefault("insolvenzFristInput", insolvenzDatumPlusTage(datumText, 42));

  const datum = datumText || "TT.MM.JJJJ";
  const zeit = zufallsUhrzeitVormittags();
  const grund =
    document.getElementById("insolvenzGrundInput")?.value ||
    "Zahlungsunfähigkeit und Überschuldung";
  // Ort des Registergerichts = Ort der Schuldner/-in
  const gericht = schuldner?.unternehmen?.adresse?.ort
    ? "Amtsgericht " + schuldner.unternehmen.adresse.ort
    : "Amtsgericht ###";
  const frist =
    (document.getElementById("insolvenzFristInput")?.value || "").trim() ||
    "TT.MM.JJJJ";

  if (schuldner) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    svgText(
      "insolvenzSchuldnerZeile1",
      `${firma}, ${u.adresse?.strasse || ""},`,
    );
    svgText(
      "insolvenzSchuldnerZeile2",
      `${u.adresse?.plz || ""} ${u.adresse?.ort || ""},`,
    );
    svgText("insolvenzSchuldnerInhaber", u.inhaber ? ` ${u.inhaber}` : "");
  }
  svgText("insolvenzRegistergericht", gericht);
  svgText("insolvenzGrund", grund);
  svgText("insolvenzOeffnungDatum", datum);
  svgText("insolvenzOeffnungZeit", zeit);
  svgText("insolvenzFrist", frist);

  if (verwalter) {
    const v = verwalter.unternehmen;
    svgText("insolvenzVerwalterName", v.name || "");
    svgText(
      "insolvenzVerwalterAdresse",
      `${v.adresse?.strasse || ""}, ${v.adresse?.plz || ""} ${v.adresse?.ort || ""}`.replace(
        /^,\s*/,
        "",
      ),
    );
    svgText("insolvenzVerwalterTelefon", v.kontakt?.telefon || "");
    svgText("insolvenzVerwalterTelefax", v.kontakt?.telefax || "");
    svgText("insolvenzVerwalterEmail", v.kontakt?.email || "");
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // IDs existieren nur in den jeweiligen Vorlagen (svgText ignoriert
  // fehlende Elemente).
  const gewaehlteVorlage =
    document.getElementById("svgDropdownInsolvenz")?.value || "";
  const vorlage2Aktiv = gewaehlteVorlage.endsWith("insolvenz2.svg");
  const vorlage3Aktiv = gewaehlteVorlage.endsWith("insolvenz3.svg");
  const vorlageSchreibenAktiv = vorlage2Aktiv || vorlage3Aktiv;
  const forderungSektion = document.getElementById("insolvenzForderungSektion");
  if (forderungSektion) {
    forderungSektion.style.display = vorlageSchreibenAktiv ? "" : "none";
  }
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const setzeSichtbar = (id, sichtbar) => {
    const el = document.getElementById(id);
    if (el) el.style.display = sichtbar ? "" : "none";
  };
  setzeSichtbar("insolvenzEroeffnungDetails", !vorlageSchreibenAktiv);
  setzeSichtbar("insolvenzEroeffnungHinweis", !vorlageSchreibenAktiv);
  const titel = document.getElementById("insolvenzEroeffnungTitel");
  if (titel)
    titel.textContent = vorlageSchreibenAktiv
      ? "Insolvenzverwalter"
      : "Eröffnungsbeschluss";
  setzeSichtbar("insolvenzVerwalterLabel", !vorlageSchreibenAktiv);
  // Source-derived values; review when the underlying legal basis changes.
  setzeSichtbar("insolvenzQuoteGruppe", !vorlage3Aktiv);
  const forderungTitel = document.getElementById("insolvenzForderungTitel");
  if (forderungTitel)
    forderungTitel.textContent = vorlage3Aktiv
      ? "Forderung"
      : "Zweifelhafte Forderung";

  if (schuldner && vorlage2Aktiv) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    const gerichtOrt = u.adresse?.ort || "###";
    // Source-derived values; review when the underlying legal basis changes.
    const azBuchstaben = ["BT", "IN", "O", "IK"];
    const zufallsInt = (min, max) =>
      min + Math.floor(Math.random() * (max - min + 1));
    const az = `${zufallsInt(50, 899)} ${
      azBuchstaben[zufallsInt(0, azBuchstaben.length - 1)]
    } ${zufallsInt(100, 499)}/${zufallsInt(1, 29)}`;
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const betragInput = document.getElementById(
      "insolvenzForderungBetragInput",
    );
    const formatBetrag = (n) =>
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    const betragEingabe = insolvenzParseBetrag(betragInput?.value);
    const betrag = betragEingabe
      ? formatBetrag(Math.min(betragEingabe, 999999))
      : `${zufallsInt(5000, 35000).toLocaleString("de-DE")},${String(zufallsInt(0, 99)).padStart(2, "0")}`;
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const quoteInput = document.getElementById("insolvenzQuoteInput");
    let quote = parseFloat((quoteInput?.value || "").replace(",", "."));
    if (!Number.isFinite(quote) || quote <= 0) quote = 20;
    quote = Math.max(1, Math.min(100, Math.round(quote * 10) / 10));
    const quoteText = quote % 1 === 0 ? String(quote) : quote.toFixed(1);
    if (quoteInput) quoteInput.value = quoteText.replace(".", ",");

    svgText("insolvenzBoxZeile1", `${az}. Im Insolvenzverfahren über`);
    svgText("insolvenzBoxZeile2", `das Vermögen der Firma ${firma},`);
    svgText(
      "insolvenzBoxZeile3",
      `${u.adresse?.strasse || ""}, ${u.adresse?.plz || ""} ${gerichtOrt}, findet mit`,
    );
    svgText("insolvenzBoxGericht", gerichtOrt);
    svgText("insolvenzForderungZeile2", `${firma} beträgt ${betrag} €. Eine`);
    svgText(
      "insolvenzForderungZeile3",
      `Insolvenzquote von ${quote} % wurde ermittelt. Die`,
    );
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (schuldner && vorlage3Aktiv) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const betragInput = document.getElementById(
      "insolvenzForderungBetragInput",
    );
    const formatBetrag = (n) =>
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    const zufallsInt = (min, max) =>
      min + Math.floor(Math.random() * (max - min + 1));
    const betragEingabe = insolvenzParseBetrag(betragInput?.value);
    const betrag = betragEingabe
      ? formatBetrag(Math.min(betragEingabe, 999999))
      : `${zufallsInt(5000, 35000).toLocaleString("de-DE")},${String(zufallsInt(0, 99)).padStart(2, "0")}`;

    svgText("insolvenzAbweisungZeile2", `der Firma ${firma},`);
    svgText("insolvenzAbweisungZeile3", "wurde abgewiesen.");
    svgText("insolvenzAbweisungForderung", `${firma} beträgt ${betrag} €.`);
  }
  if (verwalter) {
    // Source-derived values; review when the underlying legal basis changes.
    // Zusatz in einer eigenen Zeile unter dem Namen zeigt.
    const name2 = (verwalter.unternehmen?.name || "").replace(
      /^Rechtsanwalt\s+/i,
      "",
    );
    svgText("insolvenzVerwalterName2", name2);
    // Source-derived values; review when the underlying legal basis changes.
    const initialien = name2
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((wort) => `${wort[0].toUpperCase()}.`)
      .join(" ");
    svgText("insolvenzVerwalterInitialien", initialien);
  }
}

 /**
  * Applies the `insolvenz` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function insolvenzApplySVGholen(validationUeberspringen = false) {
  // Source-derived values; review when the underlying legal basis changes.
  // damit Sammlung/URL-Parameter die Werte wie bei den anderen Belegen
  // Source-derived values; review when the underlying legal basis changes.
  insolvenzOptionenBefuellen();
  await applyBelegWithSVG("insolvenz", validationUeberspringen);
}
window.insolvenzApplySVGholen = insolvenzApplySVGholen;

 /**
  * Applies the `mahnung` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function mahnungApplySVGholen(validationUeberspringen = false) {
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const absender = document.getElementById("datenMahnung");
  if (absender && !absender.value) {
    const meine = (localStorage.getItem("myCompany") || "").trim();
    const kandidat =
      yamlData.find((item) => item.unternehmen.name === meine) ||
      yamlData.find(
        (item) => item.unternehmen.branche?.trim() === "Modellunternehmen",
      ) ||
      yamlData.find((item) => item.unternehmen.name);
    if (kandidat) absender.value = kandidat.unternehmen.name;
  }
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const empfaenger = document.getElementById("datenMahnungEmpfaenger");
  if (empfaenger && !empfaenger.value) {
    const absenderName = document.getElementById("datenMahnung")?.value;
    const kandidat = yamlData.find(
      (item) => item.unternehmen.name && item.unternehmen.name !== absenderName,
    );
    if (kandidat) empfaenger.value = kandidat.unternehmen.name;
  }
  await applyBelegWithSVG("mahnung", validationUeberspringen);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
let belegStartErstellungLaeuft = false;

 /**
  * Automatically builds all relevant receipts (including SVG/templates).
  *
  * @returns {Promise<void>}
  */
async function alleBelegeAutomatischErstellen() {
  if (belegStartErstellungLaeuft) return;
  belegStartErstellungLaeuft = true;
  const still = true; // Source-derived values; review when the underlying legal basis changes.

  try {
    await applySVGholen(still);
  } catch (err) {
    console.warn("Startaufbau Rechnung/Kontoauszug/Mail fehlgeschlagen:", err);
  }

  // Source-derived values; review when the underlying legal basis changes.
  // darf die restlichen nicht mehr abbrechen.
  const jobs = [
    ["Quittung", () => quittungApplySVGholen(still)],
    ["Kassenbon", () => kassenbonApplySVGholen(still)],
    ["Bescheid", () => bescheidApplySVGholen(still)],
    ["Mahnung", () => mahnungApplySVGholen(still)],
    ["Anlagenkarte", () => anlagenkarteApplySVGholen(still)],
    ["Immobilien", () => immobilienApplySVGholen(still)],
    ["Wertpapiere", () => wertpapiereApplySVGholen(still)],
    ["Insolvenz", () => insolvenzApplySVGholen(still)],
    ["Lohnjournal", () => journalApplySVGholen(still)],
    ["Lohnabrechnung", () => lohnabrechnungApplySVGholen(still)],
  ];
  for (const [name, job] of jobs) {
    try {
      await job();
    } catch (err) {
      console.warn(`Startaufbau ${name} fehlgeschlagen:`, err);
    }
  }
  window._belegeInitialisiert = true;
  try {
    document.dispatchEvent(new Event("belegeInitialisiert"));
  } catch (e) {}
  // Source-derived values; review when the underlying legal basis changes.
}

// ============================================================================
// SPEZIALFUNKTIONEN
// ============================================================================
 /**
  * Converts a number into German words.
  *
  * @param {number|string} zahl Input number.
  * @returns {string} German text representation.
  */
function zahlwort(zahl) {
  var sonderzahlen = [];
  sonderzahlen[11] = "elf";
  sonderzahlen[12] = "zwölf";
  sonderzahlen[16] = "sechzehn";
  sonderzahlen[17] = "siebzehn";

  var zahlen = [];
  zahlen[1] = "ein";
  zahlen[2] = "zwei";
  zahlen[3] = "drei";
  zahlen[4] = "vier";
  zahlen[5] = "fünf";
  zahlen[6] = "sechs";
  zahlen[7] = "sieben";
  zahlen[8] = "acht";
  zahlen[9] = "neun";
  zahlen[10] = "zehn";
  zahlen[20] = "zwanzig";
  zahlen[30] = "dreißig";
  zahlen[40] = "vierzig";
  zahlen[50] = "fünfzig";
  zahlen[60] = "sechzig";
  zahlen[70] = "siebzig";
  zahlen[80] = "achtzig";
  zahlen[90] = "neunzig";

  var einheiten = ["", "tausend", "Million", "Milliarde", "Billion"];
  var trennschritte = 1000;
  var zahlinworten = "";

  if (zahl == 0) zahlinworten = "null";
  for (var i = 0; i < Math.ceil(zahl.toString().length / 3); i++) {
    if (i > einheiten.length - 1) return "Zahl nicht unterstützt";
    if (i == 0) zahlenblock = zahl % trennschritte;
    else
      zahlenblock =
        ((zahl % trennschritte) - (zahl % (trennschritte / 1000))) /
        (trennschritte / 1000);
    einer = zahlenblock % 10;
    zehn = zahlenblock % 100;
    hunderter = (zahlenblock - (zahlenblock % 100)) / 100;
    einheitenendung = einheiten[i].substr(einheiten[i].length - 1, 1);

    if (zahlenblock > 0) {
      if (zahlenblock > 1 && einheitenendung == "n")
        zahlinworten = " " + einheiten[i] + "en " + zahlinworten;
      else if (zahlenblock > 1 && einheitenendung == "e")
        zahlinworten = " " + einheiten[i] + "n " + zahlinworten;
      else if (zahlenblock > 0 && i == 1)
        zahlinworten = einheiten[i] + zahlinworten;
      else zahlinworten = " " + einheiten[i] + " " + zahlinworten;
    }

    if (zehn > 0) {
      if (zehn == 1 && i == 0) zahlinworten = "eins" + zahlinworten;
      else if (zehn == 1 && i == 1) zahlinworten = "ein" + zahlinworten;
      else if (zehn == 1 && i > 1) zahlinworten = "eine" + zahlinworten;
      else if (sonderzahlen[zehn])
        zahlinworten = sonderzahlen[zehn] + zahlinworten;
      else {
        if (zehn > 9) zahlinworten = zahlen[zehn - einer] + zahlinworten;
        if (zehn > 20 && einer > 0) zahlinworten = "und" + zahlinworten;
        if (einer > 0) zahlinworten = zahlen[einer] + zahlinworten;
      }
    }

    if (hunderter > 0)
      zahlinworten = zahlen[hunderter] + "hundert" + zahlinworten;

    trennschritte *= 1000;
  }
  return zahlinworten.trim();
}

// Local Storage Status anzeigen
 /**
  * Updates the local storage status message and logs it.
  *
  * @param {string} message Status message.
  * @returns {void}
  */
function updateLocalStorageStatus(message) {
  console.log("Local Storage Status:", message);
  // Optional: Status-Nachricht im UI anzeigen
  const statusElement = document.getElementById("localStorageStatus");
  if (statusElement) {
    statusElement.textContent = message;
  }
}

// ============================================================================
// UI-FUNKTIONEN
// ============================================================================
 /**
  * Updates SVG element fill colors and related UI based on the color picker.
  *
  * @returns {void}
  */
function updateColors() {
  let colorPicker = document.getElementById("colorPicker");
  let colorElements = document.querySelectorAll("#rechnung1Container .colorSVG");
  let textColorliefererInformationen2 = document.getElementById(
    "liefererInformationen2",
  );
  if (textColorliefererInformationen2 !== null) {
    textColorliefererInformationen2.setAttribute("fill", colorPicker.value);
  } else {
  }
  // Update the color of SVG elements and other elements with the color picker value
  colorElements.forEach(function (element) {
    if (element instanceof SVGElement) {
      element.setAttribute("fill", colorPicker.value);
    } else {
      element.style.backgroundColor = colorPicker.value;
    }
  });
  document
    .querySelectorAll("#rechnung1Container .colorSVGStroke")
    .forEach(function (element) {
      element.setAttribute("stroke", colorPicker.value);
    });
  adjustTextColor();
}

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  let colorPicker = document.getElementById("colorPicker");
  colorPicker.addEventListener("input", updateColors);
});

// ============================================================================
// SVG/TEMPLATE-VERWALTUNG
// ============================================================================
 /**
  * Applies the currently selected SVG/HTML template and then updates order
  * data.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
function applySVGholen(validationUeberspringen = false) {
  return applySVG().then(() => {
    applyOrderData(validationUeberspringen);
    adjustTextColor();
  });
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Randomly selects an outgoing invoice-like template and applies it.
  *
  * @returns {void}
  */
function zufaelligeAusgangsrechnungErstellen() {
  const dropdown = document.getElementById("svgDropdown");
  if (!dropdown) return;
  const options = Array.from(dropdown.options);
  const rechnungOptions = options.filter(
    (o) =>
      o.value.toLowerCase().includes("rechnung") ||
      o.value.toLowerCase().includes("angebot") ||
      o.value.toLowerCase().includes("gutschrift"),
  );
  if (rechnungOptions.length > 0) {
    const random =
      rechnungOptions[Math.floor(Math.random() * rechnungOptions.length)];
    dropdown.value = random.value;
  }
  applySVGholen();
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Randomly selects an incoming invoice-like template and applies it.
  *
  * @returns {void}
  */
function zufaelligeEingangsrechnungErstellen() {
  const dropdown = document.getElementById("svgDropdown");
  if (!dropdown) return;
  const options = Array.from(dropdown.options);
  const rechnungOptions = options.filter(
    (o) =>
      o.value.toLowerCase().includes("rechnung") ||
      o.value.toLowerCase().includes("angebot") ||
      o.value.toLowerCase().includes("gutschrift"),
  );
  if (rechnungOptions.length > 0) {
    const random =
      rechnungOptions[Math.floor(Math.random() * rechnungOptions.length)];
    dropdown.value = random.value;
  }
  applySVGholen();
}

 /**
  * Converts a hex color string to an RGB tuple.
  *
  * @param {string} hex Hex color (with optional leading `#`).
  * @returns {[number, number, number]} RGB values.
  */
function hexToRgb(hex) {
  hex = hex.replace(/^#/, "");
  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return [r, g, b];
}

 /**
  * Calculates the absolute contrast difference between two RGB colors.
  *
  * @param {[number, number, number]} rgb1 RGB tuple.
  * @param {[number, number, number]} rgb2 RGB tuple.
  * @returns {number} Contrast value.
  */
function calculateContrast(rgb1, rgb2) {
  const brightness1 = (rgb1[0] * 299 + rgb1[1] * 587 + rgb1[2] * 114) / 1000;
  const brightness2 = (rgb2[0] * 299 + rgb2[1] * 587 + rgb2[2] * 114) / 1000;

  const contrast = Math.abs(brightness1 - brightness2);

  return contrast;
}

 /**
  * Converts an `rgb(r,g,b)` string to an RGB tuple.
  *
  * @param {string} rgb RGB string.
  * @returns {[number, number, number]} RGB values.
  */
function rgbToArray(rgb) {
  const result = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(rgb);
  return result
    ? [parseInt(result[1]), parseInt(result[2]), parseInt(result[3])]
    : [0, 0, 0];
}

 /**
  * Adjusts text and footer colors based on the configured background color.
  *
  * @returns {void}
  */
function adjustTextColor() {
  const colorSVGElements = document.querySelectorAll(".colorSVG");
  const liefererInformationen = document.getElementById(
    "liefererInformationen",
  );
  const footerText = document.getElementById("footerText");
  let rgbBackground;

  if (liefererInformationen !== null) {
    // Source-derived values; review when the underlying legal basis changes.
    if (colorSVGElements.length > 0) {
      // Nehme den Hex-Wert des ersten Rechtecks mit der Klasse "colorSVG"
      if (colorSVGElements[0] instanceof SVGElement) {
        const backgroundColorHex =
          colorSVGElements[0].getAttribute("fill") || "#000000";
        rgbBackground = hexToRgb(backgroundColorHex);
      } else {
        rgbBackground = rgbToArray(colorSVGElements[0].style.backgroundColor);
      }
      if (rgbBackground && rgbBackground.length === 3) {
        const brightness =
          (rgbBackground[0] * 299 +
            rgbBackground[1] * 587 +
            rgbBackground[2] * 114) /
          1000;
        const newTextColor = brightness > 150 ? "#000" : "#fff";

        // Source-derived values; review when the underlying legal basis changes.
        if (liefererInformationen instanceof SVGElement) {
          liefererInformationen.setAttribute("fill", newTextColor);
          if (footerText) footerText.setAttribute("fill", newTextColor);
        } else {
          liefererInformationen.style.color = newTextColor;
          if (footerText) footerText.style.color = newTextColor;
        }

        document
          .querySelectorAll(".rechnungsbetrag-text")
          .forEach((element) => element.setAttribute("fill", newTextColor));
      }
    } else {
      console.log("No elements found in colorSVGElements");
    }
  }
}

// newspaper

const applyChangesButton = document.getElementById(
  "newspaperApplyChangesButton",
);

applyChangesButton.addEventListener("click", () => {
  const newspaperHeadlineInput = document.getElementById(
    "newspaperHeadlineInput",
  );
  const newspaperTextInput = document.getElementById("newspaperTextInput");
  const newspaperSourceInput = document.getElementById("newspaperSourceInput");

  document.getElementById("newspaperHeadline").innerText =
    newspaperHeadlineInput.value;
  document.getElementById("newspaperContent").innerText =
    newspaperTextInput.value;
  document.getElementById("newspaperSource").innerText =
    newspaperSourceInput.value;
});

const newspaperColumnRange = document.getElementById("newspaperColumnRange");
const newspaperColumnValue = document.getElementById("newspaperColumnValue");

newspaperColumnRange.addEventListener("input", () => {
  newspaperColumnValue.innerText = newspaperColumnRange.value;
  newspaperContent.style.columnCount = newspaperColumnRange.value;
});

const newspaperColorInput = document.getElementById("newspaperColorInput");
const newspaperDiv = document.getElementById("newspaperDiv");
newspaperColorInput.addEventListener("input", () => {
  newspaperDiv.style.backgroundColor = newspaperColorInput.value;
});

 /**
  * Applies the selected SVG/HTML templates to all relevant containers.
  *
  * @returns {Promise<void>}
  */
async function applySVG() {
  let selectedTemplate = document.getElementById("svgDropdown").value;
  let svgContainer = document.getElementById("rechnung1Container");

  try {
    let svgData = await loadSVGTemplate(selectedTemplate);
    svgContainer.innerHTML = "";
    svgContainer.appendChild(safelyParseSVG(svgData));
  } catch (error) {
    console.error("Fehler beim Anwenden der Daten:", error);
  }

  let selectedKontoauszug = document.getElementById(
    "svgDropdownKontoauszug",
  ).value;
  let svgContainerKontoauszug = document.getElementById("kontoauszugContainer");

  try {
    let svgData = await loadSVGTemplate(selectedKontoauszug);
    svgContainerKontoauszug.innerHTML = "";
    svgContainerKontoauszug.appendChild(safelyParseSVG(svgData));
  } catch (error) {
    console.error("Fehler beim Anwenden der Daten:", error);
  }

  try {
    await applyHTMLTemplate(
      document.getElementById("svgDropdownEmail").value,
      "emailContainer",
    );
  } catch (error) {
    console.error("Mail-Vorlage konnte nicht geladen werden:", error);
  }

  let selectedQuittung = document.getElementById("svgDropdownQuittung").value;
  let svgContainerQuittung = document.getElementById("quittungContainer");

  try {
    let svgData = await loadSVGTemplate(selectedQuittung);
    svgContainerQuittung.innerHTML = "";
    svgContainerQuittung.appendChild(safelyParseSVG(svgData));
  } catch (error) {
    console.error("Fehler beim Anwenden der Daten:", error);
  }
}

// Source-derived values; review when the underlying legal basis changes.
const vorlagenCacheBuster = Date.now();

 /**
  * Loads an SVG/HTML template file from `templates/`.
  *
  * @param {string} templateName Template file name (without query string).
  * @returns {Promise<string>} Template content as text.
  */
async function loadSVGTemplate(templateName) {
  const response = await fetch(
    "templates/" + templateName + "?t=" + vorlagenCacheBuster,
  );
  if (!response.ok) {
    throw new Error(
      `Vorlage nicht gefunden: ${templateName} (${response.status})`,
    );
  }
  return await response.text();
}

 /**
  * Applies an HTML template into the given container.
  *
  * @param {string} templateName Template file name.
  * @param {string} containerId Target container element ID.
  * @returns {Promise<void>}
  */
async function applyHTMLTemplate(templateName, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const html = await loadSVGTemplate(templateName);
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script").forEach((s) => s.remove());

  container.innerHTML = "";
  doc.head
    .querySelectorAll('style, link[rel="stylesheet"]')
    .forEach((el) => container.appendChild(el));
  while (doc.body.firstChild) {
    container.appendChild(doc.body.firstChild);
  }
}

// (Kein zweiter DOMContentLoaded-Handler mit setTimeout mehr: Die zentrale Pipeline
// Source-derived values; review when the underlying legal basis changes.

 /**
  * Enables/disables an input based on a checkbox state.
  *
  * @param {string} inputId Input element ID.
  * @param {string} checkboxId Checkbox element ID.
  * @returns {void}
  */
function toggleInput(inputId, checkboxId) {
  let inputElement = document.getElementById(inputId);
  let checkboxElement = document.getElementById(checkboxId);

  inputElement.disabled = checkboxElement.checked;
}

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
const EXPORT_CONFIG = {
  kontoauszug: {
    id: "kontoauszugContainer",
    name: "kontoauszug",
    label: "Kontoauszug",
    firmaSelect: "datenKontoauszug",
    praep: "von",
  },
  rechnung: {
    id: "rechnung1Container",
    name: "rechnung",
    label: "Rechnung", // Fallback
    firmaSelect: "datenLieferer",
    praep: "von",
    labelSelect: "svgDropdown",
  },
  quittung: {
    id: "quittungContainer",
    name: "quittung",
    label: "Quittung",
    firmaSelect: "datenQuittung",
    praep: "von",
  },
  kassenbon: {
    id: "kassenbonContainer",
    name: "kassenbon",
    label: "Kassenbon",
    firmaSelect: "datenKassenbon",
    praep: "von",
  },
  lohnjournal: {
    id: "lohnjournalContainer",
    name: "lohnjournal",
    label: "Lohnjournal",
    firmaSelect: "datenLohnjournal",
    praep: "von",
  },
  email: {
    id: "emailContainer",
    name: "email",
    label: "E-Mail",
    firmaSelect: "datenEmail",
    praep: "von",
  },
  newspaper: {
    id: "newspaperContainer",
    name: "newspaper",
    label: "Zeitungsartikel",
    firmaSelect: null,
  },
  lohnjournalBS: {
    id: "lohnjournalBuchungssatzContainer",
    name: "lohnjournalBuchungssatz",
    label: "Lohnjournal-Buchungssatz",
    firmaSelect: null,
  },
  bescheid: {
    id: "bescheidContainer",
    name: "bescheid",
    label: "Bescheid",
    firmaSelect: "datenBescheid",
    praep: "für",
  },
  insolvenz: {
    id: "insolvenzContainer",
    name: "insolvenzbekanntmachung",
    label: "Insolvenzbekanntmachung",
    firmaSelect: "datenInsolvenzSchuldner",
    praep: "über",
  },
  mahnung: {
    id: "mahnungContainer",
    name: "mahnung",
    label: "Mahnung",
    firmaSelect: "datenMahnung",
    praep: "für",
  },
  anlagenkarte: {
    id: "anlagenkarteContainer",
    name: "anlagenkarte",
    label: "Anlagenkarte",
    firmaSelect: "datenAnlagenkarte",
    praep: "von",
  },
  immobilien: {
    id: "immobilienContainer",
    name: "immobilien",
    label: "Immobilien",
    firmaSelect: "datenImmobilien",
    praep: "für",
    labelSelect: "svgDropdownImmobilien",
  },
  wertpapiere: {
    id: "wertpapiereContainer",
    name: "wertpapier",
    label: "Wertpapierabrechnung",
    firmaSelect: "datenWertpapiere",
    praep: "für",
  },
  lohnabrechnung: {
    id: "lohnabrechnungContainer",
    name: "lohnabrechnung",
    label: "Lohnabrechnung",
    firmaSelect: "datenLohnabrechnung",
    praep: "von",
  },
  lohnsteuertabelle: {
    id: "lohnsteuertabelleContainer",
    name: "lohnsteuertabelle",
    label: "Lohnsteuertabelle",
    firmaSelect: null,
  },
  lieferantenbewertung: {
    id: "lieferantenbewertungContainer",
    name: "lieferantenbewertung",
    label: "Lieferantenbewertung",
    firmaSelect: "datenLieferantenbewertung",
    praep: "für",
  },
};

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Builds an ISO-like date string (`YYYY-MM-DD`).
  *
  * @returns {string} Date string.
  */
function exportDatumString() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Returns the display label for an export target.
  *
  * @param {Object} config Export config entry.
  * @param {string} config.label Base label.
  * @param {string} [config.labelSelect] DOM select ID to read display text from.
  * @param {string} [config.labelPrefix] Optional prefix to prepend.
  * @returns {string} Display label.
  */
function getExportLabel(config) {
  if (config.labelSelect) {
    const select = document.getElementById(config.labelSelect);
    const text = select?.options[select.selectedIndex]?.text?.trim();
    if (text)
      return config.labelPrefix ? `${config.labelPrefix} ${text}` : text;
  }
  return config.label;
}

// Entfernt Zeichen, die in Dateinamen Probleme machen
 /**
  * Removes/normalises unsafe characters for a file name component.
  *
  * @param {string} text Raw text.
  * @returns {string} Sanitized file-name part.
  */
function sanitizeFilenamePart(text) {
  return String(text || "")
    .replace(/&/g, "und")
    .replace(/\./g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/[\\/:*?"<>|()]/g, "");
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Builds the company name used in export file titles.
  *
  * @param {string} selectId DOM select ID whose value is a company name.
  * @returns {string} Company name (and legal form when available).
  */
function getExportFirmenName(selectId) {
  if (!selectId) return "";
  const name = document.getElementById(selectId)?.value;
  if (!name) return "";
  const firma = yamlData.find((item) => item.unternehmen.name === name);
  const rechtsform = firma?.unternehmen?.rechtsform || "";
  return `${name} ${rechtsform}`.trim();
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Builds the human-readable export title.
  *
  * @param {string} typ Export key (must exist in `EXPORT_CONFIG`).
  * @returns {string} Export title.
  */
function buildExportTitel(typ) {
  const config = EXPORT_CONFIG[typ];
  const label = getExportLabel(config); // Source-derived values; review when the underlying legal basis changes.
  const firma = getExportFirmenName(config.firmaSelect);
  return firma ? `${label} ${config.praep || "von"} ${firma}` : label;
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Builds the download file name for an export.
  *
  * @param {string} typ Export key (must exist in `EXPORT_CONFIG`).
  * @param {string} extension File extension (without dot).
  * @returns {string} File name.
  */
function buildExportFilename(typ, extension) {
  return `${exportDatumString()}_${sanitizeFilenamePart(buildExportTitel(typ))}.${extension}`;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
 /**
  * Exports the selected document/container in the requested format.
  *
  * @param {string} typ Export key (must exist in `EXPORT_CONFIG`).
  * @param {string} format Output format key (`png`, `svg`, `clipboard`, `xrechnung`).
  * @returns {void}
  */
function exportDokument(typ, format) {
  const config = EXPORT_CONFIG[typ];
  if (!config) {
    console.error("Unbekannter Dokumenttyp:", typ);
    return;
  }

  // HTML-Typen, die kein SVG haben
  const htmlTypes = ["email", "newspaper", "lohnjournalBS"];

  switch (format) {
    case "png":
      exportPNG(
        config.id,
        buildExportFilename(typ, "png"),
        null,
        htmlTypes.includes(typ),
      );
      break;
    case "svg":
      if (htmlTypes.includes(typ)) {
        copyHTMLToClipboard(config.id);
      } else {
        exportSVG(
          config.id,
          buildExportFilename(typ, "svg"),
          buildExportTitel(typ),
        );
      }
      break;
    case "clipboard":
      if (htmlTypes.includes(typ)) {
        copyHTMLToClipboard(config.id);
      } else {
        copyToClipboard(config.id);
      }
      break;
    case "xrechnung":
      exportXRechnung(typ);
      break;
    default:
      console.error("Unbekanntes Format:", format);
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Erzeugt aus dem aktuell erzeugten Beleg im Rechnungs-Tab eine elektronische
// Rechnung nach XRechnung 3.0 (UBL, EN 16931) als XML-Download. Die Datei kann
// z. B. im ELSTER-e-Rechnungsportal (www.elster.de/eportal/e-rechnung)
// Source-derived values; review when the underlying legal basis changes.

// XRechnung-3.0-CIUS-Kennung (BT-24): exakt wie in den offiziellen
// Source-derived values; review when the underlying legal basis changes.
// das deutsche XRechnung-3.0-Regelwerk (BR-DE-Regeln).
const XRECHNUNG_CUSTOMIZATION_ID =
  "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0";
const XRECHNUNG_PROFILE_ID = "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0";

// Merker, damit wiederholte Downloads dieselbe Nummer zeigen, wenn der Beleg
// noch nicht neu erzeugt wurde (rechnungsNummer ist leer).
let xrechnungErsatzNummer = null;

// Vorlage im Rechnungs-Tab klassifizieren: "invoice" | "creditnote" | "angebot"
/**
  * Classifies the currently selected invoice template for XRechnung.
  *
  * @returns {"invoice"|"creditnote"|"angebot"} Beleg type.
  */
function xrechnungBelegart() {
  const vorlage = document.getElementById("svgDropdown")?.value || "";
  if (vorlage.startsWith("gutschrift")) return "creditnote";
  if (
    vorlage.startsWith("angebot") ||
    vorlage.startsWith("kostenvoranschlag")
  )
    return "angebot";
  return "invoice";
}

// XML-Sonderzeichen maskieren (& < > " ')
/**
  * Escapes XML special characters.
  *
  * @param {string} text Raw text.
  * @returns {string} Escaped XML-safe text.
  */
function xmlEscape(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Formats a number as a fixed two-decimal string.
  *
  * @param {number|string} n Numeric value.
  * @returns {string} Two-decimal amount.
  */
function xmlBetrag(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return v.toFixed(2);
}

// Freie Text-Einheit aus dem Formular auf UN/ECE Rec 20 (unitCode) abbilden.
// Source-derived values; review when the underlying legal basis changes.
/**
  * Maps a free unit label to a UN/ECE Rec 20 unit code.
  *
  * @param {string} einheit Unit label from the form.
  * @returns {string} UN/ECE unit code.
  */
function xrechnungUnitCode(einheit) {
  const e = String(einheit || "").trim().toLowerCase();
  const map = {
    stück: "H87",
    "stück.": "H87",
    stk: "H87",
    stck: "H87",
    pcs: "H87",
    piece: "H87",
    kg: "KGM",
    kgr: "KGM",
    g: "GRM",
    gramm: "GRM",
    t: "TNE",
    to: "TNE",
    tonne: "TNE",
    m: "MTR",
    meter: "MTR",
    "m²": "MTK",
    m2: "MTK",
    qm: "MTK",
    "m³": "MTQ",
    m3: "MTQ",
    cbm: "MTQ",
    l: "LTR",
    liter: "LTR",
    li: "LTR",
    ml: "MLT",
    km: "KMT",
    cm: "CMT",
    mm: "MMT",
    h: "HUR",
    std: "HUR",
    stunde: "HUR",
    stunden: "HUR",
    tag: "DAY",
    tage: "DAY",
    woche: "WEE",
    wochen: "WEE",
    monat: "MON",
    monate: "MON",
    jahr: "ANN",
    jahre: "ANN",
  };
  return map[e] || "C62";
}

 // Fetch the company from the yamlData pool based on the select value
/**
  * Loads the company selected in a dropdown from `yamlData`.
  *
  * @param {string} selectId DOM select ID.
  * @returns {Object|null} Selected company object or null.
  */
function xrechnungUnternehmenHolen(selectId) {
  const name = document.getElementById(selectId)?.value;
  const daten = (yamlData || []).find(
    (item) => item.unternehmen?.name === name,
  );
  return daten?.unternehmen || null;
}

// Rechnungsnummer des aktuell erzeugten Belegs (leer = Ersatz-Nummer merken)
/**
  * Returns the invoice number; falls back to a deterministic random
  * replacement when the visible number is empty.
  *
  * @returns {string} Invoice number.
  */
function xrechnungRechnungsnummer() {
  const el = document.getElementById("rechnungsNummer");
  const nummer = (el?.textContent || "").trim();
  if (nummer) {
    xrechnungErsatzNummer = null;
    return nummer;
  }
  if (!xrechnungErsatzNummer) {
    xrechnungErsatzNummer = String(Math.floor(Math.random() * 900) + 100);
  }
  return xrechnungErsatzNummer;
}

// Kundennummer (BT-10 BuyerReference), aus dem gerenderten Beleg gelesen
/**
  * Returns BT-10 BuyerReference.
  *
  * @returns {string} Buyer reference value.
  */
function xrechnungBuyerReference() {
  const el = document.getElementById("nummerKunde");
  const nummer = (el?.textContent || "").trim();
  return nummer ? `K${nummer}` : "keine Angabe";
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Collects the values needed for the XRechnung UBL export.
  *
  * @returns {Object|null} Prepared export data or null when missing.
  */
function xrechnungDatenSammeln() {
  const lieferer = xrechnungUnternehmenHolen("datenLieferer");
  const kunde = xrechnungUnternehmenHolen("datenKunde");
  if (!lieferer || !kunde) return null;

  const getZahl = (id) => parseFloat(document.getElementById(id)?.value) || 0;
  const getWert = (id) => (document.getElementById(id)?.value || "").trim();

  // Source-derived values; review when the underlying legal basis changes.
  const zeilen = [];
  const positionen = [
    {
      id: 1,
      name: getWert("artikelInput"),
      menge: getZahl("mengeInput"),
      einheit: getWert("einheitInput"),
      einzelpreis: getZahl("einzelpreisInput"),
    },
    {
      id: 2,
      name: getWert("artikelInput2"),
      menge: getZahl("mengeInput2"),
      einheit: getWert("einheitInput2"),
      einzelpreis: getZahl("einzelpreisInput2"),
    },
  ];
  for (const p of positionen) {
    if (p.menge > 0 && p.einzelpreis > 0) {
      zeilen.push({
        id: p.id,
        name: p.name || `Position ${p.id}`,
        menge: p.menge,
        einheit: p.einheit,
        einzelpreis: p.einzelpreis,
        summe: p.menge * p.einzelpreis,
      });
    }
  }
  if (zeilen.length === 0) return null;

  const rabattProzent = getZahl("rabattInput");
  const bezugskosten = getZahl("bezugskostenInput");
  const bezugskostenArt = getWert("bezugskostenArtInput") || "Bezugskosten";
  const ustProzent = getZahl("umsatzsteuerInput");

  const zwischensumme = zeilen.reduce((sum, z) => sum + z.summe, 0);
  const rabattsumme = (zwischensumme * rabattProzent) / 100;
  const nettowert = zwischensumme - rabattsumme + bezugskosten;
  const ustSumme = ustProzent > 0 ? (nettowert * ustProzent) / 100 : 0;
  const brutto = nettowert + ustSumme;

  // Belegdatum: Tag/Monat-Selects + Jahr-Feld (leer = aktuelles Jahr)
  const tag = getWert("tag") || "01";
  const monat = getWert("monat") || "01";
  let jahr = getWert("jahr");
  if (!/^\d{4}$/.test(jahr)) jahr = String(new Date().getFullYear());
  const datum = `${jahr}-${monat}-${tag}`;

  const zahlungszielRaw = getWert("zahlungszielInput");
  const zahlungszielTage = parseInt(zahlungszielRaw, 10) || 0;
  const skontoProzent = getZahl("skontoInput");
  const skontofristTage = getZahl("skontofristInput");

  // Source-derived values; review when the underlying legal basis changes.
  let faelligkeit = null;
  if (zahlungszielRaw !== "") {
    const d = new Date(`${monat}/${tag}/${jahr}`);
    d.setDate(d.getDate() + zahlungszielTage);
    const p = (n) => String(n).padStart(2, "0");
    faelligkeit = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  return {
    lieferer,
    kunde,
    nummer: xrechnungRechnungsnummer(),
    datum,
    faelligkeit,
    zeilen,
    zwischensumme,
    nettowert,
    rabattProzent,
    rabattsumme,
    bezugskosten,
    bezugskostenArt,
    ustProzent,
    ustSumme,
    brutto,
    zahlungszielTage,
    skontoProzent,
    skontofristTage,
  };
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Builds the `<cac:Party>` XML for a company/person.
  *
  * @param {Object} u Company data.
  * @returns {string} Party XML snippet.
  */
function xrechnungParteiXML(u) {
  const adresse = u.adresse || {};
  const kontakt = u.kontakt || {};
  const ust = u.ust_id || "";
  const steuernummer = u.steuernummer || "";
  const name = `${u.name || ""}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
  const einzug = "      ";

  return `      <cac:Party>
        <cbc:EndpointID schemeID="EM">${xmlEscape(kontakt.email || "")}</cbc:EndpointID>
        <cac:PartyName>
          <cbc:Name>${xmlEscape(name)}</cbc:Name>
        </cac:PartyName>
        <cac:PostalAddress>
          <cbc:StreetName>${xmlEscape(adresse.strasse || "")}</cbc:StreetName>
          <cbc:CityName>${xmlEscape(adresse.ort || "")}</cbc:CityName>
          <cbc:PostalZone>${xmlEscape(adresse.plz || "")}</cbc:PostalZone>
          <cac:Country>
            <cbc:IdentificationCode>DE</cbc:IdentificationCode>
          </cac:Country>
        </cac:PostalAddress>
${ust ? `        <cac:PartyTaxScheme>\n          <cbc:CompanyID>${xmlEscape(ust)}</cbc:CompanyID>\n          <cac:TaxScheme>\n            <cbc:ID>VAT</cbc:ID>\n          </cac:TaxScheme>\n        </cac:PartyTaxScheme>\n` : ""}${steuernummer ? `        <cac:PartyTaxScheme>\n          <cbc:CompanyID>${xmlEscape(steuernummer)}</cbc:CompanyID>\n          <cac:TaxScheme>\n            <cbc:ID>FC</cbc:ID>\n          </cac:TaxScheme>\n        </cac:PartyTaxScheme>\n` : ""}        <cac:PartyLegalEntity>
          <cbc:RegistrationName>${xmlEscape(u.inhaber || name)}</cbc:RegistrationName>
        </cac:PartyLegalEntity>
        <cac:Contact>
          <cbc:Name>${xmlEscape(u.inhaber || "")}</cbc:Name>
          <cbc:Telephone>${xmlEscape(kontakt.telefon || "")}</cbc:Telephone>
          <cbc:ElectronicMail>${xmlEscape(kontakt.email || "")}</cbc:ElectronicMail>
        </cac:Contact>
      </cac:Party>`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Builds the XRechnung header XML snippet.
  *
  * @param {Object} daten Collected export data.
  * @param {string} typcode Invoice/CreditNote type code.
  * @param {string} tagTyp XML tag name for the type code.
  * @returns {string} Header XML snippet.
  */
function xrechnungKopfXML(daten, typcode, tagTyp) {
  return `  <cbc:CustomizationID>${XRECHNUNG_CUSTOMIZATION_ID}</cbc:CustomizationID>
  <cbc:ProfileID>${XRECHNUNG_PROFILE_ID}</cbc:ProfileID>
  <cbc:ID>${xmlEscape(daten.nummer)}</cbc:ID>
  <cbc:IssueDate>${daten.datum}</cbc:IssueDate>
${daten.faelligkeit ? `  <cbc:DueDate>${daten.faelligkeit}</cbc:DueDate>\n` : ""}  <cbc:${tagTyp}>${typcode}</cbc:${tagTyp}>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>${xmlEscape(xrechnungBuyerReference())}</cbc:BuyerReference>`;
}

// Positionen als UBL-Zeilen (InvoiceLine bzw. CreditNoteLine)
/**
  * Builds invoice/credit note line items XML.
  *
  * @param {Object} daten Export data.
  * @param {string} zeilenTag UBL line element tag.
  * @param {string} mengenTag Quantity tag.
  * @param {number} ustProzent VAT percent.
  * @returns {string} Lines XML snippet.
  */
function xrechnungZeilenXML(daten, zeilenTag, mengenTag, ustProzent) {
  const taxId = ustProzent > 0 ? "S" : "Z";
  const percent = xmlBetrag(ustProzent);
  return daten.zeilen
    .map(
      (z) => `    <cac:${zeilenTag}>
      <cbc:ID>${z.id}</cbc:ID>
      <cbc:${mengenTag} unitCode="${xrechnungUnitCode(z.einheit)}">${z.menge}</cbc:${mengenTag}>
      <cbc:LineExtensionAmount currencyID="EUR">${xmlBetrag(z.summe)}</cbc:LineExtensionAmount>
      <cac:Item>
        <cbc:Name>${xmlEscape(z.name)}</cbc:Name>
        <cac:ClassifiedTaxCategory>
          <cbc:ID>${taxId}</cbc:ID>
          <cbc:Percent>${percent}</cbc:Percent>
          <cac:TaxScheme>
            <cbc:ID>VAT</cbc:ID>
          </cac:TaxScheme>
        </cac:ClassifiedTaxCategory>
      </cac:Item>
      <cac:Price>
        <cbc:PriceAmount currencyID="EUR">${xmlBetrag(z.einzelpreis)}</cbc:PriceAmount>
      </cac:Price>
    </cac:${zeilenTag}>`,
    )
    .join("\n");
}

// Rabatt/Bezugskosten als AllowanceCharge (nur wenn vorhanden)
/**
  * Builds allowance/charge XML for discounts and surcharges.
  *
  * @param {Object} daten Export data.
  * @param {number} ustProzent VAT percent.
  * @returns {string} Allowance/charge XML snippet.
  */
function xrechnungAllowanceChargeXML(daten, ustProzent) {
  const taxId = ustProzent > 0 ? "S" : "Z";
  const percent = xmlBetrag(ustProzent);
  const teile = [];
  if (daten.rabattsumme > 0) {
    teile.push(`    <cac:AllowanceCharge>
      <cbc:ChargeIndicator>false</cbc:ChargeIndicator>
      <cbc:AllowanceChargeReason>Rabatt</cbc:AllowanceChargeReason>
      <cbc:Amount currencyID="EUR">${xmlBetrag(daten.rabattsumme)}</cbc:Amount>
      <cac:TaxCategory>
        <cbc:ID>${taxId}</cbc:ID>
        <cbc:Percent>${percent}</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:AllowanceCharge>`);
  }
  if (daten.bezugskosten > 0) {
    teile.push(`    <cac:AllowanceCharge>
      <cbc:ChargeIndicator>true</cbc:ChargeIndicator>
      <cbc:AllowanceChargeReason>${xmlEscape(daten.bezugskostenArt)}</cbc:AllowanceChargeReason>
      <cbc:Amount currencyID="EUR">${xmlBetrag(daten.bezugskosten)}</cbc:Amount>
      <cac:TaxCategory>
        <cbc:ID>${taxId}</cbc:ID>
        <cbc:Percent>${percent}</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:AllowanceCharge>`);
  }
  return teile.length ? teile.join("\n") + "\n" : "";
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Builds payment XML (IBAN/BIC and payment terms).
  *
  * @param {Object} daten Export data.
  * @returns {string} Payment XML snippet.
  */
function xrechnungZahlungXML(daten) {
  const u = daten.lieferer;
  const bank = u.bank || "";
  const skontoText =
    daten.skontoProzent > 0
      ? `    <cac:PaymentTerms>
      <cbc:Note>SKONTO ${xmlBetrag(daten.skontoProzent)}% / ${daten.skontofristTage} TAGE</cbc:Note>
    </cac:PaymentTerms>
`
      : "";
  return `    <cac:PaymentMeans>
      <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
      <cbc:PaymentID>${xmlEscape(daten.nummer)}</cbc:PaymentID>
      <cac:PayeeFinancialAccount>
        <cbc:ID>${xmlEscape(u.iban || "")}</cbc:ID>
        <cbc:Name>${xmlEscape(bank)}</cbc:Name>
        <cac:FinancialInstitutionBranch>
          <cbc:ID>${xmlEscape(u.bic || "")}</cbc:ID>
        </cac:FinancialInstitutionBranch>
      </cac:PayeeFinancialAccount>
    </cac:PaymentMeans>
${skontoText}`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Builds tax totals and legal monetary totals XML.
  *
  * @param {Object} daten Export data.
  * @param {number} ustProzent VAT percent.
  * @returns {string} Sums XML snippet.
  */
function xrechnungSummenXML(daten, ustProzent) {
  const taxId = ustProzent > 0 ? "S" : "Z";
  const percent = xmlBetrag(ustProzent);
  return `    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="EUR">${xmlBetrag(daten.ustSumme)}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="EUR">${xmlBetrag(daten.nettowert)}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="EUR">${xmlBetrag(daten.ustSumme)}</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:ID>${taxId}</cbc:ID>
          <cbc:Percent>${percent}</cbc:Percent>
          <cac:TaxScheme>
            <cbc:ID>VAT</cbc:ID>
          </cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:LegalMonetaryTotal>
      <cbc:LineExtensionAmount currencyID="EUR">${xmlBetrag(daten.zwischensumme)}</cbc:LineExtensionAmount>
      <cbc:TaxExclusiveAmount currencyID="EUR">${xmlBetrag(daten.nettowert)}</cbc:TaxExclusiveAmount>
      <cbc:TaxInclusiveAmount currencyID="EUR">${xmlBetrag(daten.brutto)}</cbc:TaxInclusiveAmount>
${daten.rabattsumme > 0 ? `      <cbc:AllowanceTotalAmount currencyID="EUR">${xmlBetrag(daten.rabattsumme)}</cbc:AllowanceTotalAmount>\n` : ""}${daten.bezugskosten > 0 ? `      <cbc:ChargeTotalAmount currencyID="EUR">${xmlBetrag(daten.bezugskosten)}</cbc:ChargeTotalAmount>\n` : ""}      <cbc:PayableAmount currencyID="EUR">${xmlBetrag(daten.brutto)}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>`;
}

// Komplettes UBL-Dokument bauen ("invoice" | "creditnote")
// Source-derived values; review when the underlying legal basis changes.
// ob eine E-Rechnung vorliegt.
/**
  * Builds the complete UBL XML document for XRechnung.
  *
  * @param {Object} daten Export data.
  * @param {"invoice"|"creditnote"} belegart Beleg type.
  * @returns {string} Complete UBL XML document.
  */
function bauXRechnungXML(daten, belegart) {
  const istGutschrift = belegart === "creditnote";
  const wurzel = istGutschrift ? "CreditNote" : "Invoice";
  const namespace = `urn:oasis:names:specification:ubl:schema:xsd:${wurzel}-2`;
  const zeilenTag = istGutschrift ? "CreditNoteLine" : "InvoiceLine";
  const mengenTag = istGutschrift ? "CreditedQuantity" : "InvoicedQuantity";
  const typcode = istGutschrift ? "381" : "380";
  const typTag = istGutschrift ? "CreditNoteTypeCode" : "InvoiceTypeCode";
  const ustProzent = daten.ustProzent;

  return `<?xml version="1.0" encoding="UTF-8"?>
<ubl:${wurzel} xmlns:ubl="${namespace}"
                xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
                xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
${xrechnungKopfXML(daten, typcode, typTag)}
  <cac:AccountingSupplierParty>
${xrechnungParteiXML(daten.lieferer)}
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
${xrechnungParteiXML(daten.kunde)}
  </cac:AccountingCustomerParty>
${istGutschrift ? "" : `  <cac:Delivery>
    <cbc:ActualDeliveryDate>${daten.datum}</cbc:ActualDeliveryDate>
  </cac:Delivery>\n`}${xrechnungZahlungXML(daten)}${xrechnungAllowanceChargeXML(daten, ustProzent)}${xrechnungSummenXML(daten, ustProzent)}
${xrechnungZeilenXML(daten, zeilenTag, mengenTag, ustProzent)}
</ubl:${wurzel}>`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Triggers the XRechnung XML download.
  *
  * @param {string} typ Export key.
  * @returns {void}
  */
function exportXRechnung(typ) {
  const belegart = xrechnungBelegart();
  if (belegart === "angebot") {
    zeigeModal(
      "Angebote können nicht als E-Rechnung exportiert werden. E-Rechnungen gibt es nur für Rechnungen und Gutschriften.",
    );
    return;
  }

  const daten = xrechnungDatenSammeln();
  if (!daten) {
    zeigeModal(
      "Bitte zuerst Lieferer und Empfänger auswählen und mindestens eine Position mit Menge und Einzelpreis angeben.",
    );
    return;
  }

  const xml = bauXRechnungXML(daten, belegart);
  const blob = new Blob([xml], {
    type: "application/xml;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${exportDatumString()}_${sanitizeFilenamePart(
    buildExportTitel(typ),
  )}_xrechnung.xml`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
window.exportXRechnung = exportXRechnung;

/**
  * Downloads the email preview as a standalone HTML file.
  *
  * @returns {void}
  */
function emailHerunterladen() {
  const emailHTML = document
    .getElementById("emailContainer")
    .innerHTML.replace(/&nbsp;/g, " ");
  const blob = new Blob([emailHTML], { type: "html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = buildExportFilename("email", "html");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
  * Downloads the newspaper preview as a standalone HTML file.
  *
  * @returns {void}
  */
function newspaperHerunterladen() {
  const emailHTML = document
    .getElementById("newspaperContainer")
    .innerHTML.replace(/&nbsp;/g, " ");
  const blob = new Blob([emailHTML], { type: "html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = buildExportFilename("newspaper", "html");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
  * Downloads the lohnjournal booking text as a standalone HTML file.
  *
  * @returns {void}
  */
function lohnjournalBuchungssatzHerunterladen() {
  const emailHTML = document
    .getElementById("lohnjournalBuchungssatzContainer")
    .innerHTML.replace(/&nbsp;/g, " ");
  const blob = new Blob([emailHTML], { type: "html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = buildExportFilename("lohnjournalBS", "html");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

let clipboardLohnjournal = new ClipboardJS(
  "#officeButtonLohnjournalBuchungssatz",
);

clipboardLohnjournal.on("success", function (e) {
  console.log("Die Tabelle wurde in die Zwischenablage kopiert.");
  zeigeModal("Die Tabelle wurde in die Zwischenablage kopiert.");
});

clipboardLohnjournal.on("error", function (e) {
  console.error("Fehler beim Kopieren der Tabelle: ", e.action);
  zeigeModal("Fehler beim Kopieren der Tabelle.");
});

let clipboardNewspaper = new ClipboardJS("#officeButtonNewspaper");

clipboardNewspaper.on("success", function (e) {
  console.log("Die Tabelle wurde in die Zwischenablage kopiert.");
  zeigeModal("Die Tabelle wurde in die Zwischenablage kopiert.");
});

clipboardNewspaper.on("error", function (e) {
  console.error("Fehler beim Kopieren der Tabelle: ", e.action);
  zeigeModal("Fehler beim Kopieren der Tabelle.");
});

let clipboardEmail = new ClipboardJS("#officeButtonEmail");

clipboardEmail.on("success", function (e) {
  console.log("Die Tabelle wurde in die Zwischenablage kopiert.");
  zeigeModal("Die Tabelle wurde in die Zwischenablage kopiert.");
});

clipboardEmail.on("error", function (e) {
  console.error("Fehler beim Kopieren der Tabelle: ", e.action);
  zeigeModal("Fehler beim Kopieren der Tabelle.");
});

 /**
  * Validates all relevant inputs according to `VALIDATION_RULES`.
  *
  * @param {boolean} still When true, suppresses modal messages.
  * @returns {boolean} `true` when validation passes.
  */
function validateInputs(still = false) {
  // Textfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.text)) {
    const input = document.getElementById(inputId);
    if (input && !isValidText(input.value, rule.max)) {
      if (!still)
        zeigeModal(
          `Bitte geben Sie eine gültige ${rule.label} ein. Maximal ${rule.max} Zeichen!`,
        );
      return false;
    }
  }

  // Zahlenfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.number)) {
    const input = document.getElementById(inputId);
    if (input && !isValidNumber(input.value, rule.min, rule.max)) {
      if (!still)
        zeigeModal(
          `Bitte geben Sie bei ${rule.label} gültige Werte zwischen ${rule.min} und ${rule.max} ein.`,
        );
      return false;
    }
  }

  // Prozentfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.percentage)) {
    const input = document.getElementById(inputId);
    if (input && !isValidPercentage(input.value)) {
      if (!still)
        zeigeModal(
          `Bitte geben Sie bei ${rule.label} gültige Werte zwischen 0 und 100 ein.`,
        );
      return false;
    }
  }

  // Spezielle Validierung: Kraftfahrzeugsteuer-Zulassungsdatum
  // Source-derived values; review when the underlying legal basis changes.
  const zulassungInput = document.getElementById("bescheidZulassungInput");
  if (
    zulassungInput &&
    zulassungInput.value.trim() &&
    bescheidKfzFristen(zulassungInput.value).length === 0
  ) {
    if (!still)
      zeigeModal(
        "Bitte geben Sie bei der Zulassung ein gültiges Datum ein (z. B. 15.03.2025).",
      );
    return false;
  }

  // Spezielle Validierung: Gesamtpreis-Check
  const menge1 = parseFloat(document.getElementById("mengeInput")?.value || 0);
  const preis1 = parseFloat(
    document.getElementById("einzelpreisInput")?.value || 0,
  );
  if (menge1 * preis1 > 999999999) {
    if (!still)
      zeigeModal(
        "Die Gesamtsumme (Menge * Einzelpreis) Pos. 1 darf nicht höher als 999.999.999,00 sein.",
      );
    return false;
  }

  const menge2 = parseFloat(document.getElementById("mengeInput2")?.value || 0);
  const preis2 = parseFloat(
    document.getElementById("einzelpreisInput2")?.value || 0,
  );
  if (menge2 * preis2 > 999999999) {
    if (!still)
      zeigeModal(
        "Die Gesamtsumme (Menge * Einzelpreis) Pos. 2 darf nicht höher als 999.999.999,00 sein.",
      );
    return false;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const insolvenzBetragInput = document.getElementById(
    "insolvenzForderungBetragInput",
  );
  if (insolvenzBetragInput && insolvenzBetragInput.value.trim()) {
    const betrag = insolvenzParseBetrag(insolvenzBetragInput.value);
    if (betrag === null || betrag > 999999) {
      if (!still)
        zeigeModal(
          "Bitte geben Sie beim Forderungsbetrag einen gültigen Wert bis max. 999.999,00 € ein.",
        );
      return false;
    }
  }

  return true;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const VALIDATION_RULES = {
  // Source-derived values; review when the underlying legal basis changes.
  text: {
    artikelInput: { max: 28, label: "Artikelbezeichnung Pos. 1" },
    artikelInput2: { max: 28, label: "Artikelbezeichnung Pos. 2" },
    angebotLieferzeitInput: { max: 25, label: "Lieferzeit" },
    einheitInput: { max: 5, label: "Einheit Pos. 1" },
    einheitInput2: { max: 5, label: "Einheit Pos. 2" },
    kontoauszugVorgang1Input: { max: 45, label: "Kontoauszug Vorgang 1" },
    kontoauszugVorgang2Input: { max: 45, label: "Kontoauszug Vorgang 2" },
    kontoauszugVorgang3Input: { max: 45, label: "Kontoauszug Vorgang 3" },
    quittungZweckInput: { max: 50, label: "Quittung Zweck" },
    kassenbonZweckInput: { max: 20, label: "Kassenbon Artikel" },
    kassenbonZweckInput2: { max: 20, label: "Kassenbon Artikel 2" },
    kassenbonZweckInput3: { max: 20, label: "Kassenbon Artikel 3" },
    newspaperHeadlineInput: { max: 150, label: "Zeitungs-Überschrift" },
    newspaperTextInput: { max: 5000, label: "Zeitungs-Text" },
    newspaperSourceInput: { max: 150, label: "Zeitungs-Quelle" },
    anlagenkarteBezeichnungInput: {
      max: 20,
      label: "Anlagenkarte Bezeichnung",
    },
    mahnungRechnungsNrInput: { max: 8, label: "Rechnungsnummer" },
    wertpapiereBezeichnungInput: { max: 20, label: "Wertpapiere Bezeichnung" },
    wertpapiereISINInput: { max: 12, label: "ISIN" },
    bescheidFahrzeugInput: { max: 50, label: "Fahrzeug (Kfz-Bescheid)" },
    bescheidZulassungInput: { max: 25, label: "Zulassung (Kfz-Bescheid)" },
    bescheidObjektStrasseInput: {
      max: 60,
      label: "Objekt Straße (Grunderwerbsteuer)",
    },
    bescheidObjektOrtInput: {
      max: 60,
      label: "Objekt Ort (Grunderwerbsteuer)",
    },
    jahrBescheid: { max: 4, label: "Jahr (Bescheid)" },
    jahr: { max: 4, label: "Jahr (Rechnung)" },
    jahrKontoauszug: { max: 6, label: "Jahr (Kontoauszug)" },
    jahrWertpapiere: { max: 6, label: "Jahr (Wertpapiere)" },
    lohnabrechnungAusbildungsberufInput: { max: 60, label: "Ausbildungsberuf" },
  },

  // Zahlenfelder mit Min/Max
  number: {
    mengeInput: { min: 0, max: 9999, label: "Menge Pos. 1" },
    mengeInput2: { min: 0, max: 9999, label: "Menge Pos. 2" },
    einzelpreisInput: { min: 0, max: 9999999, label: "Einzelpreis Pos. 1" },
    einzelpreisInput2: { min: 0, max: 9999999, label: "Einzelpreis Pos. 2" },
    bezugskostenInput: { min: 0, max: 9999999, label: "Bezugskosten" },
    zahlungszielInput: { min: 0, max: 365, label: "Zahlungsziel" },
    skontofristInput: { min: 0, max: 365, label: "Skontofrist" },
    kontoauszugKontostand_altInput: {
      min: -999999999,
      max: 999999999,
      label: "Kontostand",
    },
    quittungNettoInput: { min: 0, max: 9999, label: "Quittung Nettobetrag" },
    quittungUSTInput: { min: 0, max: 99, label: "Quittung UST" },
    kassenbonNettoInput: { min: 0, max: 5000, label: "Kassenbon Nettobetrag" },
    kassenbonUSTInput: { min: 0, max: 99, label: "Kassenbon UST" },
    kassenbonNettoInput2: {
      min: 0,
      max: 5000,
      label: "Kassenbon Nettobetrag 2",
    },
    kassenbonUSTInput2: { min: 0, max: 99, label: "Kassenbon UST 2" },
    kassenbonNettoInput3: {
      min: 0,
      max: 5000,
      label: "Kassenbon Nettobetrag 3",
    },
    kassenbonUSTInput3: { min: 0, max: 99, label: "Kassenbon UST 3" },
    anlagenkarteAnschaffungskostenInput: {
      min: 0,
      max: 999999,
      label: "Anschaffungskosten",
    },
    anlagenkarteNutzungsdauerInput: { min: 0, max: 99, label: "Nutzungsdauer" },
    wertpapiereStueckkursInput: { min: 1, max: 5000, label: "Stückkurs" },
    wertpapiereAnzahlInput: { min: 1, max: 5000, label: "Wertpapiere Anzahl" },
    bescheidMessbetragInput: { min: 0, max: 9999, label: "Messbetrag" },
    bescheidHebesatzInput: { min: 0, max: 999, label: "Hebesatz" },
    bescheidBetragInput: { min: 0, max: 99999, label: "Betrag (Kfz-Steuer)" },
    bescheidKaufpreisInput: {
      min: 0,
      max: 99999999,
      label: "Kaufpreis (Grunderwerbsteuer)",
    },
    bescheidSteuersatzInput: {
      min: 0,
      max: 100,
      label: "Steuersatz (Grunderwerbsteuer)",
    },
    mahnungBetragInput: { min: 0, max: 9999999, label: "Rechnungsbetrag" },
    mahnungZinssatzInput: { min: 0, max: 30, label: "Verzugszinssatz" },
    mahnungPauschaleInput: { min: 0, max: 999, label: "Mahngebühren" },
    mahnungFristInput: { min: 0, max: 365, label: "Zahlungsfrist" },
    lohnabrechnungBruttoInput: { min: 0, max: 20000, label: "Bruttogehalt" },
    lohnabrechnungKVSatzInput: { min: 0, max: 20, label: "KV-Satz" },
    lohnabrechnungPVSatzInput: { min: 0, max: 5, label: "PV-Satz" },
    lohnabrechnungRVSatzInput: { min: 0, max: 20, label: "RV-Satz" },
    lohnabrechnungALVSatzInput: { min: 0, max: 10, label: "ALV-Satz" },
  },

  // Prozentfelder
  percentage: {
    rabattInput: { label: "Rabatt" },
    umsatzsteuerInput: { label: "Umsatzsteuer" },
    skontoInput: { label: "Skonto" },
  },
};

// ============================================================================
// VALIDIERUNG
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Checks whether a text field is valid.
  *
  * @param {string} value Input value.
  * @param {number} maxLength Maximum allowed length.
  * @returns {boolean} `true` if valid.
  */
function isValidText(value, maxLength) {
  // Source-derived values; review when the underlying legal basis changes.
  const regex = /<.*?>/g;
  if (regex.test(value)) return false;

  // Source-derived values; review when the underlying legal basis changes.
  if (value.trim() === "") return true;

  // Source-derived values; review when the underlying legal basis changes.
  return value.trim().length <= maxLength;
}

 /**
  * Checks whether a numeric field is valid.
  *
  * @param {string|number} value Input value.
  * @param {number} minValue Minimum allowed number.
  * @param {number} maxValue Maximum allowed number.
  * @returns {boolean} `true` if valid.
  */
function isValidNumber(value, minValue, maxValue) {
  // Source-derived values; review when the underlying legal basis changes.
  const regex = /<.*?>/g;
  if (regex.test(value)) return false;

  // Source-derived values; review when the underlying legal basis changes.
  if (value.trim() === "") return true;

  // Zahlencheck
  const numericValue = parseFloat(value);
  return (
    !isNaN(numericValue) && numericValue >= minValue && numericValue <= maxValue
  );
}

 /**
  * Checks whether a percentage field is valid (0..100).
  *
  * @param {string|number} value Input value.
  * @returns {boolean} `true` if valid.
  */
function isValidPercentage(value) {
  return isValidNumber(value, 0, 100);
}

// Source-derived values; review when the underlying legal basis changes.
window.isValidText = isValidText;
window.isValidNumber = isValidNumber;
window.isValidPercentage = isValidPercentage;

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const BELEG_APPLY_CONFIG = {
  quittung: {
    svgDropdown: "svgDropdownQuittung",
    container: "quittungContainer",
    jahrCheckbox: "scriptJahrQuittung",
    jahrInput: "jahrQuittung",
    jahrClass: "aktuellesJahrQuittung",
    customDefs: "customDefsQuittung",
    scriptId: "customJsQuittung",
    scriptFunction: "SVGonLoadQuittung",
    dataFunction: () => {
      // Quittung-spezifische Daten
      let quittungZweck = document.getElementById("quittungZweckInput").value;
      document.getElementById("quittungZweck").textContent = quittungZweck;

      const selectedTag = document.getElementById("tagQuittung").value;
      const selectedMonat = document.getElementById("monatQuittung").value;
      document.getElementById("quittungTag").textContent = selectedTag;
      document.getElementById("quittungMonat").textContent = selectedMonat;

      let quittungNetto =
        document.getElementById("quittungNettoInput").value || "0";
      quittungNetto = parseFloat(quittungNetto).toFixed(2);
      let [nettoVorKomma, nettoNachKomma] = quittungNetto.split(".");
      document.getElementById("quittungNetto").textContent = nettoVorKomma;
      document.getElementById("quittungNettoCent").textContent = nettoNachKomma;

      let quittungUST =
        document.getElementById("quittungUSTInput").value || "0";
      document.getElementById("quittungUST").textContent = quittungUST;

      let quittungUSTBetrag =
        (parseFloat(quittungNetto) * parseFloat(quittungUST)) / 100;
      quittungUSTBetrag = FormatHelper.roundToTwo(quittungUSTBetrag).toFixed(2);
      let [USTVorKomma, USTNachKomma] = quittungUSTBetrag.split(".");
      document.getElementById("quittungUSTBetrag").textContent = USTVorKomma;
      document.getElementById("quittungUSTBetragCent").textContent =
        USTNachKomma;

      let quittungSumme = (
        parseFloat(quittungUSTBetrag) + parseFloat(quittungNetto)
      ).toFixed(2);
      let [summeVorKomma, summeNachKomma] = quittungSumme.split(".");
      document.getElementById("quittungSumme").textContent = summeVorKomma;
      document.getElementById("quittungSummeCent").textContent = summeNachKomma;

      const quittungInWorten = zahlwort(parseFloat(summeVorKomma));
      document.getElementById("quittungInWorten").textContent =
        quittungInWorten;

      loadQuittungData();
      loadCompanyDataforQuittung();
    },
  },
  kassenbon: {
    svgDropdown: "svgDropdownKassenbon",
    container: "kassenbonContainer",
    jahrCheckbox: "scriptJahrKassenbon",
    jahrInput: "jahrKassenbon",
    jahrClass: "aktuellesJahrKassenbon",
    customDefs: "customDefsKassenbon",
    scriptId: "customJsKassenbon",
    scriptFunction: "SVGonLoadKassenbon",
    dataFunction: () => {
      // Kassenbon: bis zu 3 Artikel (Taxi-Vorlage nutzt nur Artikel 1)
      const artikel = [];
      for (let n = 1; n <= 3; n++) {
        const suffix = n === 1 ? "" : String(n);
        const zweckEl = document.getElementById("kassenbonZweckInput" + suffix);
        const nettoEl = document.getElementById("kassenbonNettoInput" + suffix);
        const ustEl = document.getElementById("kassenbonUSTInput" + suffix);
        if (!zweckEl || !nettoEl) continue;
        const zweck = zweckEl.value.trim();
        const nettoText = nettoEl.value.trim();
        if (zweck === "" && nettoText === "") continue;
        const ustText = ustEl ? ustEl.value.trim() : "19";
        const nettoWert = parseFloat(nettoText.replace(",", ".")) || 0;
        const ustWert = parseFloat(ustText.replace(",", ".")) || 0;
        // Source-derived values; review when the underlying legal basis changes.
        artikel.push({
          zweck,
          netto: nettoText === "" ? null : nettoWert,
          ust: ustWert,
          brutto:
            nettoText === ""
              ? null
              : FormatHelper.roundToTwo(
                  nettoWert + (nettoWert * ustWert) / 100,
                ),
          // Source-derived values; review when the underlying legal basis changes.
          mitBetrag: nettoText !== "",
        });
      }

      // Artikelzeilen 2/3 ein-/ausblenden (nur Klassisch/eBon haben sie)
      for (let n = 2; n <= 3; n++) {
        const zeile = document.getElementById("kassenbonArtikel" + n + "Zeile");
        if (zeile) zeile.style.display = artikel.length >= n ? "" : "none";
      }

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      artikel.forEach((artikelObj, idx) => {
        const n = idx + 1;
        const zweckId = "kassenbonZweck" + (n === 1 ? "" : n);
        const bruttoClass = "kassenbonBrutto" + (n === 1 ? "1" : String(n));
        const zweckElem = document.getElementById(zweckId);
        if (zweckElem) {
          const zweck = artikelObj.zweck;
          zweckElem.textContent =
            zweck.length > 20 ? zweck.slice(0, 19).trimEnd() + "…" : zweck;
        }
        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        const code =
          artikelObj.mitBetrag && typeof window.UST_KENNZEICHEN === "function"
            ? window.UST_KENNZEICHEN(artikelObj.ust)
            : "";
        document.querySelectorAll(".kassenbonUstCode" + n).forEach((el) => {
          el.textContent = code;
        });
        const nettoElem = document.getElementById("kassenbonBetrag" + n);
        if (nettoElem)
          nettoElem.textContent = artikelObj.mitBetrag
            ? FormatHelper.currency(artikelObj.netto)
            : "";
        document.querySelectorAll("." + bruttoClass).forEach((element) => {
          element.textContent = artikelObj.mitBetrag
            ? FormatHelper.currency(artikelObj.brutto)
            : "";
        });
      });

      const selectedTag = document.getElementById("tagKassenbon").value;
      const selectedMonat = document.getElementById("monatKassenbon").value;
      document.getElementById("kassenbonTag").textContent = selectedTag;
      document.getElementById("kassenbonMonat").textContent = selectedMonat;
      document.getElementById("kassenbonUhrzeit").textContent =
        RandomHelper.time() + " Uhr";
      document.getElementById("kassenbonTransaktionsnummer").textContent =
        RandomHelper.sevenDigit();

      // Source-derived values; review when the underlying legal basis changes.
      const mitBetragListe = artikel.filter((a) => a.mitBetrag);
      const summeNetto = mitBetragListe.reduce((s, a) => s + a.netto, 0);
      const summeUSTBetrag = mitBetragListe.reduce(
        (s, a) => s + FormatHelper.roundToTwo((a.netto * a.ust) / 100),
        0,
      );
      const summeBrutto = mitBetragListe.reduce((s, a) => s + a.brutto, 0);

      document.getElementById("kassenbonNetto").textContent =
        FormatHelper.currency(summeNetto);

      // UST-Satz anzeigen, wenn alle Artikel denselben Satz haben
      // (Kennzeichen A/B/C stehen an den Bezeichnungen)
      const saetze = [...new Set(artikel.map((a) => String(a.ust)))];
      document.getElementById("kassenbonUST").textContent =
        saetze.length === 1 ? saetze[0] : "";

      // Source-derived values; review when the underlying legal basis changes.
      const ustA = document.getElementById("kassenbonUstA");
      if (ustA && window.UST_REGEL !== undefined)
        ustA.textContent = String(window.UST_REGEL);
      const ustB = document.getElementById("kassenbonUstB");
      if (ustB && window.UST_ERMAESSIGT !== undefined)
        ustB.textContent = String(window.UST_ERMAESSIGT);

      document.getElementById("kassenbonUSTBetrag").textContent =
        FormatHelper.currency(FormatHelper.roundToTwo(summeUSTBetrag));

      Array.from(document.getElementsByClassName("kassenbonBrutto")).forEach(
        (element) => {
          element.textContent = FormatHelper.currency(summeBrutto);
        },
      );

      let kassenbonZahlungsart = document.getElementById(
        "kassenbonDropdownZahlungsart",
      ).value;
      document.getElementById("kassenbonZahlungsart").textContent =
        kassenbonZahlungsart;

      loadKassenbonData();
      loadCompanyDataforKassenbon();
    },
  },

  anlagenkarte: {
    svgDropdown: "svgDropdownAnlagenkarte",
    container: "anlagenkarteContainer",
    jahrCheckbox: "scriptJahrAnlagenkarte",
    jahrInput: "jahrAnlagenkarte",
    jahrClass: "aktuellesJahrAnlagenkarte",
    customDefs: "customDefsAnlagenkarte",
    scriptId: "customJsAnlagenkarte",
    scriptFunction: "SVGonLoadAnlagenkarte",
    dataFunction: () => {
      const bezeichnung = document.getElementById(
        "anlagenkarteBezeichnungInput",
      ).value;
      document.getElementById("anlagenkarteBezeichnung").textContent =
        bezeichnung;

      const anlagekonto = document.getElementById(
        "anlagenkarteAnlagenkontoInput",
      ).value;
      document.getElementById("anlagenkarteAnlagenkonto").textContent =
        anlagekonto;

      const anschaffungskosten =
        parseFloat(
          document.getElementById("anlagenkarteAnschaffungskostenInput").value,
        ) || 0;
      document.getElementById("anlagenkarteAnschaffungskosten").textContent =
        FormatHelper.currency(anschaffungskosten);

      const nutzungsdauer =
        parseFloat(
          document.getElementById("anlagenkarteNutzungsdauerInput").value,
        ) || 0;
      document.getElementById("anlagenkarteNutzungsdauer").textContent =
        nutzungsdauer;

      const tag = document.getElementById("tagAnlagenkarte").value;
      const monat = document.getElementById("monatAnlagenkarte").value;
      document.getElementById("anlagenkarteTag").textContent = tag;
      document.getElementById("anlagenkarteMonat").textContent = monat;

      // Time-proportional depreciation in year 1 (toggle via checkbox)
      const zeitanteiligCheckbox = document.getElementById(
        "anlagenkarteZeitanteiligInput",
      );
      const jahr1Elem = document.getElementById("anlagenkarteJahr1");
      const abschreibung1Elem = document.getElementById(
        "anlagenkarteAbschreibung1",
      );
      const restbuchwert1Elem = document.getElementById(
        "anlagenkarteRestbuchwert1",
      );

      if (
        zeitanteiligCheckbox &&
        zeitanteiligCheckbox.checked &&
        nutzungsdauer > 0
      ) {
        const monatNum = parseInt(monat, 10) || 1;
        const monateJahr1 = 13 - monatNum; // Monate von Anschaffung bis Jahresende
        const jahresAbschreibung = anschaffungskosten / nutzungsdauer;
        const abschreibungJahr1 = FormatHelper.roundToTwo(
          (jahresAbschreibung * monateJahr1) / 12,
        );
        const restbuchwertJahr1 = FormatHelper.roundToTwo(
          anschaffungskosten - abschreibungJahr1,
        );

        if (jahr1Elem) jahr1Elem.textContent = "1";
        if (abschreibung1Elem)
          abschreibung1Elem.textContent =
            FormatHelper.currency(abschreibungJahr1);
        if (restbuchwert1Elem)
          restbuchwert1Elem.textContent =
            FormatHelper.currency(restbuchwertJahr1);
      } else {
        if (jahr1Elem) jahr1Elem.textContent = "";
        if (abschreibung1Elem) abschreibung1Elem.textContent = "";
        if (restbuchwert1Elem) restbuchwert1Elem.textContent = "";
      }

      loadAnlagenkarteData();
    },
  },
  immobilien: {
    svgDropdown: "svgDropdownImmobilien",
    container: "immobilienContainer",
    jahrCheckbox: "scriptJahrImmobilien",
    jahrInput: "jahrImmobilien",
    jahrClass: "aktuellesJahrImmobilien",
    customDefs: "customDefsImmobilien",
    scriptId: "customJsImmobilien",
    scriptFunction: "SVGonLoadImmobilien",
    dataFunction: () => {
      immobilienVerkaeufer = null;
      const img = (id) => document.getElementById(id);
      const value = (id, fallback = "") => {
        const el = img(id);
        return el ? String(el.value || fallback).trim() : fallback;
      };
      const num = (id) => {
        const raw = value(id);
        if (!raw) return 0;
        return parseFloat(raw.replace(/\./g, "").replace(",", ".")) || 0;
      };
      const set = (id, text) => {
        const el = img(id);
        if (el) el.textContent = text;
      };

      if (typeof immobilienFelderAnpassen === "function") {
        immobilienFelderAnpassen();
      }

      const vorlage = value("svgDropdownImmobilien");
      const istKaufvertrag = vorlage === "immobilien_kaufvertrag.svg";
      const tag = value("tagImmobilien", "05");
      const monat = value("monatImmobilien", "01");
      const jahr = value("jahrImmobilien", String(new Date().getFullYear()));
      const datum = `${tag}.${monat}.${jahr}`;
      const strasse = value("immobilienObjektStrasseInput");
      const ort = value("immobilienObjektOrtInput");
      const adresse = [strasse, ort].filter(Boolean).join(", ");
      const artikel = value(
        "immobilienArtikelInput",
        istKaufvertrag
          ? "Grundstückskaufvertrag"
          : "Beurkundung und Gebühren lt. Anlage",
      );

      if (istKaufvertrag) {
        const grundstueckArt =
          value("immobilienGrundstueckArtInput", "bebaut") === "unbebaut"
            ? "unbebaut"
            : "bebaut";
        let landPreis = num("immobilienKaufpreisGrundstueckInput");
        let gebPreis =
          grundstueckArt === "bebaut"
            ? num("immobilienKaufpreisGebaeudeInput")
            : 0;
        if (landPreis <= 0 && gebPreis <= 0) {
          if (grundstueckArt === "bebaut") {
            landPreis = 350000;
            gebPreis = 500000;
          } else {
            landPreis = 850000;
          }
        }
        const gesamtPreis = FormatHelper.roundToTwo(landPreis + gebPreis);
        const euroText = (wert) =>
          `${(Number(wert) || 0).toLocaleString("de-DE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} Euro`;

        set("kaufvertragArtikel", artikel || "Grundstückskaufvertrag");
        set("kaufvertragDatum", datum);
        set("kaufvertragObjektAdresse", adresse);
        set("kaufvertragKaufpreis", euroText(gesamtPreis));
        if (grundstueckArt === "bebaut") {
          set(
            "kaufvertragObjektBeschreibung1",
            "Das Grundstück ist mit einer gewerblich genutzten Produktionshalle",
          );
          set(
            "kaufvertragObjektBeschreibung2",
            "einschließlich Büro- und Lagerflächen bebaut.",
          );
          set(
            "kaufvertragKaufpreisZeile1",
            "Der Kaufpreis für das Grundstück einschließlich der vorhandenen",
          );
          set(
            "kaufvertragKaufpreisZeile2",
            "Gebäude beträgt insgesamt:",
          );
          set(
            "kaufvertragKaufpreisAufteilung1",
            `Davon entfallen auf das Grundstück ${euroText(landPreis)} und auf das Gebäude ${euroText(gebPreis)}.`,
          );
        } else {
          set(
            "kaufvertragObjektBeschreibung1",
            "Das Grundstück ist unbebaut.",
          );
          set("kaufvertragObjektBeschreibung2", "");
          set(
            "kaufvertragKaufpreisZeile1",
            "Der Kaufpreis für das Grundstück beträgt insgesamt:",
          );
          set("kaufvertragKaufpreisZeile2", "");
          set("kaufvertragKaufpreisAufteilung1", "");
        }
        loadImmobilienData();
        return;
      }

      const beurkundung = num("immobilienBeurkundungInput");
      const grundschuld = num("immobilienGrundschuldInput");
      const gebuehren = num("immobilienGebuehrenInput");
      const netto = FormatHelper.roundToTwo(
        beurkundung + grundschuld + gebuehren,
      );
      const ustRaw = value("immobilienUstInput");
      const ustSatz =
        ustRaw === ""
          ? Number(window.UST_REGEL) || 0
          : num("immobilienUstInput");
      const ustBetrag = FormatHelper.roundToTwo((netto * ustSatz) / 100);
      const brutto = FormatHelper.roundToTwo(netto + ustBetrag);

      set("immobilienDatum", datum);
      const rechnungsnummerJahr = /^\d{4}$/.test(jahr)
        ? Number.parseInt(jahr, 10)
        : new Date().getFullYear();
      const rechnungsnummer =
        typeof rechnungsnummerAusDatum === "function"
          ? rechnungsnummerAusDatum(
              Number.parseInt(tag, 10),
              Number.parseInt(monat, 10),
              rechnungsnummerJahr,
            )
          : "";
      set("immobilienRechnungsnummer", rechnungsnummer || "");
      set("immobilienArtikel", artikel);
      set("immobilienBeurkundung", FormatHelper.currency(beurkundung));
      set("immobilienGrundschuld", FormatHelper.currency(grundschuld));
      set("immobilienGebuehren", FormatHelper.currency(gebuehren));
      set("immobilienSumme", FormatHelper.currency(netto));
      set("immobilienNettobetrag", FormatHelper.currency(netto));
      set("immobilienUstSatz", `+ ${ustSatz}`);
      set("immobilienUstBetrag", FormatHelper.currency(ustBetrag));
      set("immobilienRechnungsbetrag", FormatHelper.currency(brutto));
      loadImmobilienData();
      set("immobilienObjektAdresse", adresse);
    },
  },
  wertpapiere: {
    svgDropdown: "svgDropdownWertpapiere",
    container: "wertpapiereContainer",
    jahrCheckbox: "scriptJahrWertpapiere",
    jahrInput: "jahrWertpapiere",
    jahrClass: "aktuellesJahrWertpapiere",
    customDefs: "customDefsWertpapiere",
    scriptId: "customJsWertpapiere",
    scriptFunction: "SVGonLoadWertpapiere",
    dataFunction: () => {
      const bezeichnung = document.getElementById(
        "wertpapiereBezeichnungInput",
      ).value;
      document.getElementById("wertpapiereBezeichnung").textContent =
        bezeichnung;

      const isin = document.getElementById("wertpapiereISINInput").value;
      document.getElementById("wertpapiereISIN").textContent = isin;

      const stueckkurs = document.getElementById(
        "wertpapiereStueckkursInput",
      ).value;
      document.getElementById("wertpapiereStueckkurs").textContent =
        FormatHelper.currency(stueckkurs);

      const anzahl = document.getElementById("wertpapiereAnzahlInput").value;
      document.getElementById("wertpapiereAnzahl").textContent = anzahl;

      let kurswert = anzahl * stueckkurs;
      let spesen = kurswert * 0.01;
      let banklastschrift = kurswert + spesen;
      let bankgutschrift = kurswert - spesen;

      document.getElementById("wertpapiereKurswert").textContent =
        FormatHelper.currency(kurswert);
      document.getElementById("wertpapiereSpesen").textContent =
        FormatHelper.currency(spesen);
      document.getElementById("wertpapiereUhrzeit").textContent =
        RandomHelper.time() + " Uhr";

      const artInput = document.getElementById("wertpapiereArtInput");
      if (artInput.value === "wertpapiereKauf") {
        document.getElementById("wertpapiereArt").textContent = "gekauft";
        document.getElementById("wertpapiereBanklastschrift").textContent =
          FormatHelper.currency(banklastschrift);
        document.getElementById("wertpapiereSpesenart").textContent =
          "+ 1 % Spesen";
        document.getElementById("wertpapiereBankart").textContent =
          "Banklastschrift";
      } else {
        document.getElementById("wertpapiereArt").textContent = "verkauft";
        document.getElementById("wertpapiereBanklastschrift").textContent =
          FormatHelper.currency(bankgutschrift);
        document.getElementById("wertpapiereSpesenart").textContent =
          "- 1 % Spesen";
        document.getElementById("wertpapiereBankart").textContent =
          "Bankgutschrift";
      }

      const tag = document.getElementById("tagWertpapiereInput").value;
      const monat = document.getElementById("monatWertpapiereInput").value;
      document.getElementById("wertpapiereTag").textContent = tag;
      document.getElementById("wertpapiereMonat").textContent = monat;

      // Auftragsnummer
      let lastNum = parseInt(tag + monat);
      let timestamp = new Date().getTime();
      lastNum = Math.max(lastNum + 1, timestamp);
      let shortened = lastNum.toString().slice(6);
      document.getElementById("wertpapiereAuftragsnummer").textContent =
        parseInt(shortened, 10);

      loadWertpapiereData();
    },
  },
  bescheid: {
    svgDropdown: "svgDropdownBescheid",
    container: "bescheidContainer",
    jahrCheckbox: "scriptJahrBescheid",
    jahrInput: "jahrBescheid",
    jahrClass: "aktuellesJahrBescheid",
    customDefs: "customDefsBescheid",
    scriptId: "customJsBescheid",
    scriptFunction: "SVGonLoadBescheid",
    dataFunction: () => {
      loadBescheidData();
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      // SVG-Datum konsistent bleiben). Ohne Jahr in der Zulassung bleibt
      // Source-derived values; review when the underlying legal basis changes.
      const artDropdown = document.getElementById("svgDropdownBescheid");
      if (artDropdown && artDropdown.value === "bescheid4.svg") {
        const briefInfo = bescheidKfzDatum(
          document.getElementById("bescheidZulassungInput").value,
        );
        if (briefInfo) {
          const brief = new Date(briefInfo.datum);
          brief.setDate(brief.getDate() + 7);
          const briefTag = String(brief.getDate()).padStart(2, "0");
          const briefMonat = String(brief.getMonth() + 1).padStart(2, "0");

          const tagSelect = document.getElementById("tagBescheid");
          if (tagSelect) tagSelect.value = briefTag;
          const monatSelect = document.getElementById("monatBescheid");
          if (monatSelect) monatSelect.value = briefMonat;

          const scriptJahrCheckbox =
            document.getElementById("scriptJahrBescheid");
          const jahrFeld = document.getElementById("jahrBescheid");
          if (jahrFeld && !(scriptJahrCheckbox && scriptJahrCheckbox.checked)) {
            if (!briefInfo.mitJahr) {
              // Source-derived values; review when the underlying legal basis changes.
              jahrFeld.value = "";
            } else if (
              jahrFeld.dataset.kfzUser !== "1" &&
              (jahrFeld.dataset.kfzAuto === "1" || jahrFeld.value.trim() === "")
            ) {
              // Auto-Jahr nur solange der Nutzer das Feld nicht selbst
              // Source-derived values; review when the underlying legal basis changes.
              // Source-derived values; review when the underlying legal basis changes.
              jahrFeld.value = String(brief.getFullYear());
              jahrFeld.dataset.kfzAuto = "1";
            }
          }
        }
      }

      const tag = document.getElementById("tagBescheid").value;
      const monat = document.getElementById("monatBescheid").value;
      document.getElementById("bescheidTag").textContent = tag;
      document.getElementById("bescheidMonat").textContent = monat;

      // Grundsteuer
      const messbetrag = document.getElementById(
        "bescheidMessbetragInput",
      ).value;
      const hebesatz = document.getElementById("bescheidHebesatzInput").value;

      const messbetragElem = document.getElementById("bescheidMessbetrag");
      if (messbetragElem)
        messbetragElem.textContent = FormatHelper.currency(messbetrag);

      const hebesatzElem = document.getElementById("bescheidHebesatz");
      if (hebesatzElem) hebesatzElem.textContent = hebesatz + " %";

      const jahressteuerElem = document.getElementById("bescheidJahressteuer");
      if (jahressteuerElem) {
        const jahressteuer =
          parseFloat(messbetrag) * (parseFloat(hebesatz) / 100);
        jahressteuerElem.textContent = FormatHelper.currency(jahressteuer);

        const rate = FormatHelper.currency(jahressteuer / 4);
        const rateElements = document.getElementsByClassName("bescheidRate");
        for (const element of rateElements) {
          element.textContent = rate;
        }
      }

      // Grunderwerbsteuer
      const kaufpreisInput = document.getElementById("bescheidKaufpreisInput");
      if (kaufpreisInput) {
        const parseZahl = (id) => {
          const raw = document.getElementById(id)?.value ?? "";
          const text = String(raw).trim().replace(/\s/g, "");
          if (!text) return 0;
          if (text.includes(",")) {
            return parseFloat(text.replace(/\./g, "").replace(",", ".")) || 0;
          }
          return parseFloat(text) || 0;
        };
        const kaufpreis = parseZahl("bescheidKaufpreisInput");
        const steuersatz = parseZahl("bescheidSteuersatzInput");
        const steuer = FormatHelper.roundToTwo((kaufpreis * steuersatz) / 100);
        const kaufpreisElem = document.getElementById("bescheidKaufpreis");
        if (kaufpreisElem) {
          kaufpreisElem.textContent = FormatHelper.currency(kaufpreis);
        }
        const steuersatzElem = document.getElementById("bescheidSteuersatz");
        if (steuersatzElem) {
          steuersatzElem.textContent =
            String(steuersatz).replace(".", ",") + " %";
        }
        const steuerElem = document.getElementById("bescheidSteuerbetrag");
        if (steuerElem) {
          steuerElem.textContent = FormatHelper.currency(steuer);
        }
        const objektStrasse = document.getElementById(
          "bescheidObjektStrasse",
        );
        if (objektStrasse) {
          objektStrasse.textContent =
            document.getElementById("bescheidObjektStrasseInput")?.value || "";
        }
        const objektOrt = document.getElementById("bescheidObjektOrt");
        if (objektOrt) {
          objektOrt.textContent =
            document.getElementById("bescheidObjektOrtInput")?.value || "";
        }
      }

      // Abfallentsorgung
      const abfallgebuehr = document.getElementById(
        "bescheidAbfallgebuehrInput",
      ).value;
      const abfallgebuehrElem = document.getElementById(
        "bescheidAbfallgebuehr",
      );
      if (abfallgebuehrElem)
        abfallgebuehrElem.textContent = FormatHelper.currency(abfallgebuehr);

      const abfallbezeichnung = document.getElementById(
        "bescheidAbfallbezeichnungInput",
      ).value;
      const abfallbezeichnungElem = document.getElementById(
        "bescheidAbfallbezeichnung",
      );
      if (abfallbezeichnungElem)
        abfallbezeichnungElem.textContent = abfallbezeichnung;

      // Kraftfahrzeugsteuer
      const fahrzeugInput = document.getElementById("bescheidFahrzeugInput");
      if (fahrzeugInput) {
        const fahrzeugElem = document.getElementById("bescheidFahrzeug");
        if (fahrzeugElem) fahrzeugElem.textContent = fahrzeugInput.value || "–";
      }
      const betragInput = document.getElementById("bescheidBetragInput");
      if (betragInput) {
        const betragElem = document.getElementById("bescheidKfzBetrag");
        if (betragElem) {
          const betrag = betragInput.value.trim();
          if (betrag === "") {
            betragElem.textContent = "–";
          } else {
            // Deutsche Eingaben ("1.234,50") korrekt parsen:
            // Punkt = Tausender, Komma = Dezimalstelle
            let betragText = betrag.replace(/\s|€/g, "");
            if (betragText.includes(",")) {
              betragText = betragText.replace(/\./g, "").replace(",", ".");
            } else {
              betragText = betragText.replace(/\./g, "");
            }
            const betragWert = parseFloat(betragText);
            betragElem.textContent = !isNaN(betragWert)
              ? FormatHelper.currency(betragWert)
              : betrag;
          }
        }
      }
      const zulassungInput = document.getElementById("bescheidZulassungInput");
      if (zulassungInput) {
        const zulassungElem = document.getElementById("bescheidZulassung");
        if (zulassungElem) {
          // Source-derived values; review when the underlying legal basis changes.
          let zuText = zulassungInput.value || "–";
          const jahrFeldZul = document.getElementById("jahrBescheid");
          if (jahrFeldZul && jahrFeldZul.value.trim() === "20..") {
            zuText = zuText.replace(/\d{4}$/, "20..");
          }
          zulassungElem.textContent = zuText;
        }

        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        const scriptJahrFrist = document.getElementById("scriptJahrBescheid");
        const jahrFeldFrist = document.getElementById("jahrBescheid");
        const scriptAktivFrist = !!(scriptJahrFrist && scriptJahrFrist.checked);
        const jahrTextFrist = jahrFeldFrist ? jahrFeldFrist.value.trim() : "";
        const fristOhneJahr = !scriptAktivFrist && jahrTextFrist === "";
        const jahrAnzeige =
          !scriptAktivFrist && jahrTextFrist === "20.." ? "20.." : null;
        const fristen = bescheidKfzFristen(
          zulassungInput.value,
          fristOhneJahr,
          jahrAnzeige,
        );
        const fristText = fristen.length ? fristen.join(" und ") : "–";
        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        const fristElem = document.getElementById("bescheidFrist");
        if (fristElem) {
          fristElem.textContent = fristen[0] || "–";
        }
        const fristJahr1 = document.getElementById("bescheidFristJahr1");
        const fristJahr2 = document.getElementById("bescheidFristJahr2");
        if (fristJahr1 || fristJahr2) {
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          const jahrJetzt = new Date().getFullYear();
          const spalten = [
            {
              element: fristJahr1,
              datumId: "bescheidFristJahr1Datum",
              term: fristen[0],
              jahr: jahrJetzt,
              offset: 0,
            },
            {
              element: fristJahr2,
              datumId: "bescheidFristJahr2Datum",
              term: fristen[1],
              jahr: jahrJetzt + 1,
              offset: 1,
            },
          ];
          for (const spalte of spalten) {
            if (!spalte.element) continue;
            const ma = String(spalte.term || "").match(
              /^(\d{1,2}\.\d{1,2})\.?(.*)$/,
            );
            const datumSpan = document.getElementById(spalte.datumId);
            let jahrSpan = null;
            for (const kind of spalte.element.childNodes) {
              if (
                kind.nodeType === 1 &&
                kind.classList &&
                kind.classList.contains("bescheidFristJahr")
              ) {
                jahrSpan = kind;
                break;
              }
            }
            if (datumSpan) datumSpan.textContent = ma ? ma[1] + "." : "–";
            if (jahrSpan) {
              jahrSpan.textContent = scriptAktivFrist
                ? String(spalte.jahr)
                : ma && ma[2]
                  ? ma[2]
                  : "";
            }
          }
        }

        // Live-Anzeige im Formular mit aktualisieren
        const anzeigeElem = document.getElementById("bescheidFristAnzeige");
        if (anzeigeElem)
          anzeigeElem.textContent = fristen.length
            ? `${fristen[0]}${fristen[1] ? `, danach ${fristen[1]}` : ""}`
            : "–";
      }
    },
  },
  insolvenz: {
    svgDropdown: "svgDropdownInsolvenz",
    container: "insolvenzContainer",
    dataFunction: () => {
      insolvenzDatenAnwenden();
    },
  },
  mahnung: {
    svgDropdown: "svgDropdownMahnung",
    container: "mahnungContainer",
    jahrCheckbox: "scriptJahrMahnung",
    jahrInput: "jahrMahnung",
    jahrClass: "aktuellesJahrMahnung",
    customDefs: "customDefsMahnung",
    scriptId: "customJsMahnung",
    scriptFunction: "SVGonLoadMahnung",
    dataFunction: () => {
      // Source-derived values; review when the underlying legal basis changes.
      const STUFEN = {
        1: {
          titel: "Zahlungserinnerung",
          hinweis: "Für diese Zahlungserinnerung fallen keine Mahngebühren an.",
        },
        2: {
          titel: "Mahnung",
          hinweis: "Die Kosten des Verfahrens gehen zu Ihren Lasten.",
        },
        3: {
          titel: "Letzte Mahnung",
          hinweis:
            "Bei fruchtlosem Fristablauf leiten wir das gerichtliche Mahnverfahren ein.",
        },
      };
      const stufeNr =
        parseInt(document.getElementById("mahnungStufeInput")?.value, 10) || 1;
      const stufe = STUFEN[stufeNr] || STUFEN[1];
      const titelElem = document.getElementById("mahnungTitel");
      if (titelElem) titelElem.textContent = stufe.titel;
      const hinweisElem = document.getElementById("mahnungHinweis");
      if (hinweisElem) hinweisElem.textContent = stufe.hinweis;

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const ohneZusatz = stufeNr === 1;
      const zinsFeld = document.getElementById("mahnungZinssatzInput");
      const standardBtn = document.getElementById("mahnungZinssatzStandard");
      const pauschaleFeld = document.getElementById("mahnungPauschaleInput");
      if (zinsFeld) zinsFeld.disabled = ohneZusatz;
      if (standardBtn) standardBtn.disabled = ohneZusatz;
      if (pauschaleFeld) pauschaleFeld.disabled = ohneZusatz;

      // Source-derived values; review when the underlying legal basis changes.
      const einleitungElem = document.getElementById("mahnungEinleitungEnde");
      if (einleitungElem) {
        einleitungElem.textContent = ohneZusatz
          ? " Sicherlich handelt es sich um ein Versehen."
          : " Daher belasten wir Sie mit:";
      }
      const zahlText1 = document.getElementById("mahnungZahltext1");
      if (zahlText1) {
        zahlText1.textContent = ohneZusatz
          ? "Wir bitten Sie, den offenen Betrag spätestens bis zum "
          : "Wir bitten Sie, die Gesamtforderung spätestens bis zum ";
      }
      const zahlText2 = document.getElementById("mahnungZahltext2");
      if (zahlText2) zahlText2.textContent = " auf";

      // Briefdatum: Tag/Monat aus den Auswahllisten, Jahr aus dem Eingabefeld
      // Source-derived values; review when the underlying legal basis changes.
      const tag = document.getElementById("tagMahnung").value;
      const monat = document.getElementById("monatMahnung").value;
      const tagElem = document.getElementById("mahnungTag");
      if (tagElem) tagElem.textContent = tag;
      const monatElem = document.getElementById("mahnungMonat");
      if (monatElem) monatElem.textContent = monat;
      const jahrBrief =
        parseInt(document.getElementById("jahrMahnung")?.value, 10) ||
        new Date().getFullYear();

      // Source-derived values; review when the underlying legal basis changes.
      const p2 = (n) => String(n).padStart(2, "0");
      // ISO-Datum ('yyyy-mm-dd') als LOKALES Datum parsen, damit die
      // Source-derived values; review when the underlying legal basis changes.
      const isoZuDatum = (iso) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
        if (!m) return null;
        const d = new Date(+m[1], +m[2] - 1, +m[3]);
        return isNaN(d) ? null : d;
      };
      const de = (d) =>
        d
          ? `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`
          : "";

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const nrInput = document.getElementById("mahnungRechnungsNrInput");
      if (nrInput && nrInput.value.trim() === "") {
        nrInput.value = `${Math.floor(Math.random() * 9000) + 1000}/${String(jahrBrief).slice(-2)}`;
      }
      const nummerElem = document.getElementById("mahnungRechnungsNummer");
      if (nummerElem) nummerElem.textContent = nrInput?.value || "";

      // Rechnungsdatum
      const rechnungsdatum = isoZuDatum(
        document.getElementById("mahnungRechnungsdatumInput")?.value,
      );
      const rdElem = document.getElementById("mahnungRechnungsdatum");
      if (rdElem) rdElem.textContent = de(rechnungsdatum) || "—";

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const briefDatum = new Date(
        jahrBrief,
        parseInt(monat, 10) - 1,
        parseInt(tag, 10),
      );
      let faellig = isoZuDatum(
        document.getElementById("mahnungFaelligkeitInput")?.value,
      );
      if (!faellig && rechnungsdatum) {
        faellig = new Date(rechnungsdatum);
        faellig.setDate(faellig.getDate() + 30);
      }
      const tage = faellig
        ? Math.max(0, Math.floor((briefDatum - faellig) / 86400000))
        : 0;
      const tageElem = document.getElementById("mahnungTage");
      if (tageElem) tageElem.textContent = tage;

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const zinsEingabe = parseFloat(
        document.getElementById("mahnungZinssatzInput")?.value,
      );
      const satz = isNaN(zinsEingabe)
        ? typeof verzugszinsSatz === "function"
          ? verzugszinsSatz("unternehmen")
          : 11.02
        : zinsEingabe;
      const satzElem = document.getElementById("mahnungZinssatzText");
      if (satzElem) {
        satzElem.textContent = satz.toLocaleString("de-DE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      }

      const betrag =
        parseFloat(document.getElementById("mahnungBetragInput")?.value) || 0;
      const zinsen = ohneZusatz
        ? 0
        : typeof verzugszinsen === "function"
          ? verzugszinsen(betrag, satz, tage)
          : Math.round(((betrag * satz * tage) / (360 * 100)) * 100) / 100;
      const pauschaleEingabe = parseFloat(
        document.getElementById("mahnungPauschaleInput")?.value,
      );
      const pauschale = ohneZusatz
        ? 0
        : isNaN(pauschaleEingabe)
          ? typeof MAHNPAUSCHALE !== "undefined"
            ? MAHNPAUSCHALE
            : 40
          : pauschaleEingabe;

      const betragElem = document.getElementById("mahnungBetrag");
      if (betragElem) betragElem.textContent = FormatHelper.currency(betrag);
      const zinsenElem = document.getElementById("mahnungZinsen");
      if (zinsenElem) zinsenElem.textContent = FormatHelper.currency(zinsen);
      const pauschaleElem = document.getElementById("mahnungPauschale");
      if (pauschaleElem)
        pauschaleElem.textContent = FormatHelper.currency(pauschale);
      const summeElem = document.getElementById("mahnungSumme");
      if (summeElem)
        summeElem.textContent = FormatHelper.currency(
          FormatHelper.roundToTwo(betrag + zinsen + pauschale),
        );

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const zeige = (id, sichtbar) => {
        const el = document.getElementById(id);
        if (el) el.style.display = sichtbar ? "" : "none";
      };
      const sichtbarZins = zinsen !== 0;
      const sichtbarPauschale = pauschale !== 0;
      zeige("mahnungZeileZinsen", sichtbarZins);
      zeige("mahnungZeilePauschale", sichtbarPauschale);
      let yZeile = 470;
      const ruecke = (id, basisY) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (yZeile === basisY) el.removeAttribute("transform");
        else el.setAttribute("transform", `translate(0, ${yZeile - basisY})`);
        yZeile += 25;
      };
      if (sichtbarZins) ruecke("mahnungZeileZinsen", 470);
      if (sichtbarPauschale) ruecke("mahnungZeilePauschale", 495);
      const summeY = sichtbarZins || sichtbarPauschale ? yZeile + 5 : 475;
      ["mahnungSummeOp", "mahnungSummeLabel", "mahnungSumme"].forEach((id) => {
        document.getElementById(id)?.setAttribute("y", summeY);
      });
      const summenlinie = document.getElementById("mahnungSummeLinie");
      if (summenlinie) summenlinie.setAttribute("y", summeY + 10);
      // nur Vorlage 2 (Rahmenbox) vorhanden
      const berechnungsbox = document.getElementById("mahnungBerechnungsbox");
      if (berechnungsbox)
        berechnungsbox.setAttribute("height", summeY + 12 - 415);

      // Zahlungsfrist: Briefdatum + Frist (Tage)
      const frist =
        parseInt(document.getElementById("mahnungFristInput")?.value, 10) || 0;
      const fristDatum = new Date(briefDatum);
      fristDatum.setDate(fristDatum.getDate() + frist);
      const fristElem = document.getElementById("mahnungFrist");
      if (fristElem) fristElem.textContent = de(fristDatum);

      // Source-derived values; review when the underlying legal basis changes.
      loadMahnungData();
      loadMahnungEmpfaengerData();
    },
  },
  // Source-derived values; review when the underlying legal basis changes.
  lohnjournal: {
    svgDropdown: "svgDropdownLohnjournal",
    container: "lohnjournalContainer",
    jahrCheckbox: null, // Kein Jahr-Script
    jahrInput: null,
    jahrClass: null,
    customDefs: null,
    scriptId: null,
    scriptFunction: null,
    dataFunction: () => {
      // Mitarbeiter-Array
      const mitarbeiter = [
        { name: "Smith, John", freibetrag: "0", steuerklasse: "I" },
        { name: "Garcia, Maria", freibetrag: "0", steuerklasse: "IV" },
        { name: "Müller, Hans", freibetrag: "0", steuerklasse: "I" },
        { name: "Nguyen, Linh", freibetrag: "0", steuerklasse: "III" },
        { name: "Andersen, Erik", freibetrag: "0", steuerklasse: "I" },
        { name: "Choi, Hye-jin", freibetrag: "0", steuerklasse: "IV" },
        { name: "Gomez, Juan", freibetrag: "0", steuerklasse: "I" },
        { name: "Abdullah, Fatima", freibetrag: "0", steuerklasse: "III" },
        { name: "Bauer, Stephan", freibetrag: "0", steuerklasse: "III" },
        { name: "Kovács, István", freibetrag: "0", steuerklasse: "I" },
        { name: "Santos, Sofia", freibetrag: "0", steuerklasse: "IV" },
        { name: "Ali, Ahmed", freibetrag: "0,5", steuerklasse: "I" },
        { name: "Hernandez, Carla", freibetrag: "0,5", steuerklasse: "III" },
        { name: "Novák, Katarina", freibetrag: "0,5", steuerklasse: "IV" },
        { name: "Fischer, Tobias", freibetrag: "0,5", steuerklasse: "I" },
        { name: "Silva, Pedro", freibetrag: "0,5", steuerklasse: "III" },
        { name: "Park, Min-woo", freibetrag: "2,0", steuerklasse: "IV" },
        { name: "Zhang, Wei", freibetrag: "2,0", steuerklasse: "I" },
        { name: "Molina, Ana", freibetrag: "2,0", steuerklasse: "III" },
        { name: "Schneider, Maria", freibetrag: "2,0", steuerklasse: "IV" },
        { name: "Mikhailova, Elena", freibetrag: "2,0", steuerklasse: "I" },
      ];

      // Source-derived values; review when the underlying legal basis changes.
      const chooseRandom = (liste, anzahl) => {
        const result = [];
        const copy = [...liste];
        for (let i = 0; i < anzahl; i++) {
          const index = Math.floor(Math.random() * copy.length);
          result.push(copy.splice(index, 1)[0]);
        }
        return result;
      };

      const genBruttogehalt = () =>
        (Math.round(Math.random() * 4000 + 2000) / 100) * 100;

      const berechneSozialversicherung = (brutto) => {
        // Source-derived values; review when the underlying legal basis changes.
        // monatlichen Grenzen gelten aktuell laut BEITRAGSBEMESSUNGSGRENZEN
        // in js/utils.js. Pauschale Gesamtabgabe 38,9 %
        // (AN+AG), aufgeteilt KV+PV (18,2 von 39,4 Punkte) bzw. RV+ALV (21,2 von 39,4),
        // Source-derived values; review when the underlying legal basis changes.
        const anteilKvPv = 18.2 / 39.4;
        const anteilRvAlv = 21.2 / 39.4;
        const basisKvPv = bbgBasisKVPV(brutto);
        const basisRvAlv = bbgBasisRVALV(brutto);
        return (
          basisKvPv * 0.389 * anteilKvPv + basisRvAlv * 0.389 * anteilRvAlv
        );
      };

      // Source-derived values; review when the underlying legal basis changes.
      const ausgewählt = chooseRandom(mitarbeiter, 3);

      for (let i = 0; i < 3; i++) {
        const elem = document.getElementById(`lohnjournalArbeitnehmer${i + 1}`);
        if (elem) {
          elem.textContent = `${ausgewählt[i].name} (${ausgewählt[i].steuerklasse}/${ausgewählt[i].freibetrag})`;
        }

        const brutto = genBruttogehalt();
        const steuern = berechneLohnsteuer(
          brutto,
          ausgewählt[i].steuerklasse,
          ausgewählt[i].freibetrag,
        );
        const sv = berechneSozialversicherung(brutto);
        const anBeitrag = sv * 0.5;
        const agBeitrag = sv * 0.5;
        const netto = brutto - steuern - anBeitrag;

        const setBrutto = document.getElementById(`lohnjournalBrutto${i + 1}`);
        if (setBrutto)
          setBrutto.textContent = FormatHelper.currency(brutto.toFixed(2));

        const setSteuern = document.getElementById(
          `lohnjournalSteuern${i + 1}`,
        );
        if (setSteuern)
          setSteuern.textContent = FormatHelper.currency(steuern.toFixed(2));

        const setAN = document.getElementById(`lohnjournalAN${i + 1}`);
        if (setAN)
          setAN.textContent = FormatHelper.currency(anBeitrag.toFixed(2));

        const setAG = document.getElementById(`lohnjournalAG${i + 1}`);
        if (setAG)
          setAG.textContent = FormatHelper.currency(agBeitrag.toFixed(2));

        const setNetto = document.getElementById(`lohnjournalNetto${i + 1}`);
        if (setNetto)
          setNetto.textContent = FormatHelper.currency(netto.toFixed(2));
      }

      // Source-derived values; review when the underlying legal basis changes.
      const anzahlMitarbeiter = Math.floor(Math.random() * 31) + 15; // 15-45
      let summeBrutto = 0;
      let summeSteuern = 0;
      for (let i = 0; i < anzahlMitarbeiter; i++) {
        const brutto = genBruttogehalt();
        const mitarbeiterDaten =
          mitarbeiter[Math.floor(Math.random() * mitarbeiter.length)];
        summeBrutto += brutto;
        summeSteuern += berechneLohnsteuer(
          brutto,
          mitarbeiterDaten.steuerklasse,
          mitarbeiterDaten.freibetrag,
        );
      }
      const summeSV = berechneSozialversicherung(summeBrutto);
      const summeANBeitrag = summeSV * 0.5;
      const summeAGBeitrag = summeSV * 0.5;
      const summeNetto = summeBrutto - summeSteuern - summeANBeitrag;

      const setBruttoSumme = document.getElementById("lohnjournalBrutto4");
      if (setBruttoSumme)
        setBruttoSumme.textContent = FormatHelper.currency(
          summeBrutto.toFixed(2),
        );

      const setSteuernSumme = document.getElementById("lohnjournalSteuern4");
      if (setSteuernSumme)
        setSteuernSumme.textContent = FormatHelper.currency(
          summeSteuern.toFixed(2),
        );

      const setANSumme = document.getElementById("lohnjournalAN4");
      if (setANSumme)
        setANSumme.textContent = FormatHelper.currency(
          summeANBeitrag.toFixed(2),
        );

      const setAGSumme = document.getElementById("lohnjournalAG4");
      if (setAGSumme)
        setAGSumme.textContent = FormatHelper.currency(
          summeAGBeitrag.toFixed(2),
        );

      const setNettoSumme = document.getElementById("lohnjournalNetto4");
      if (setNettoSumme)
        setNettoSumme.textContent = FormatHelper.currency(
          summeNetto.toFixed(2),
        );

      // Source-derived values; review when the underlying legal basis changes.
      const monate = [
        "Januar",
        "Februar",
        "März",
        "April",
        "Mai",
        "Juni",
        "Juli",
        "August",
        "September",
        "Oktober",
        "November",
        "Dezember",
      ];
      const monatElem = document.getElementById("lohnjournalMonat");
      if (monatElem)
        monatElem.textContent =
          monate[Math.floor(Math.random() * monate.length)];

      // Buchungssatz-Tabelle
      let output = "<h3>Aufgabe</h3>";
      output +=
        "<p>Von der Personalabteilung liegt ein Belegauszug vor. Bilde die Buchungssätze für die Erfassung des gesamten Personalaufwands, wenn die Auszahlung per Banküberweisung erfolgt.</p>";
      output += "<h3>Lösung</h3>";
      output +=
        '<table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:550px;margin:0 0 6px;"><tbody>';
      output += "<tr>";
      output += `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px" tabindex="1">6200 LG</td>`;
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">${FormatHelper.currency(summeBrutto.toFixed(2))}</td>`;
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px" tabindex="1">an</td>';
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px;text-align:left" tabindex="1">2800 BK</td>';
      output += `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px;text-align:right" tabindex="1">${FormatHelper.currency(summeNetto.toFixed(2))}</td>`;
      output += "</tr><tr>";
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px"></td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px"></td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">4830 VFA</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">${FormatHelper.currency(summeSteuern.toFixed(2))}</td>`;
      output += "</tr><tr>";
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px"></td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px"></td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">4840 VSV</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">${FormatHelper.currency(summeANBeitrag.toFixed(2))}</td>`;
      output += "</tr></tbody></table>";
      output +=
        '<table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:550px;margin:0 0 6px;"><tbody><tr>';
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px" tabindex="1">6400 AGASV</td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px" tabindex="1">an</td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">4840 VSV</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px" tabindex="1">${FormatHelper.currency(summeAGBeitrag.toFixed(2))}</td>`;
      output += "</tr></tbody></table>";

      document.getElementById("lohnjournalBuchungssatzContainer").innerHTML =
        output;

      loadLohnjournalData();
    },
  },
};

 // Generic receipt apply function
/**
  * Applies the selected template for the given receipt type and updates
  * the container (SVG/template) and follow-up scripts.
  *
  * @param {string} belegType Receipt type key.
  * @param {boolean} validationUeberspringen When true, skip input validation.
  * @returns {Promise<void>}
  */
async function applyBelegWithSVG(belegType, validationUeberspringen = false) {
  if (!validationUeberspringen && !validateInputs()) return;

  const config = BELEG_APPLY_CONFIG[belegType];
  if (!config) {
    console.error("Unbekannter Belegtyp:", belegType);
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const selectedTemplate = document.getElementById(config.svgDropdown)?.value;
  const container = document.getElementById(config.container);

  if (selectedTemplate && container) {
    try {
      const svgData = await loadSVGTemplate(selectedTemplate);
      container.innerHTML = "";
      container.appendChild(safelyParseSVG(svgData));
    } catch (error) {
      console.error("Fehler beim Laden der SVG-Vorlage:", error);
      return;
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (config.dataFunction) {
    config.dataFunction();
  }

  // 3. Jahr-Script handhaben
  handleYearScript(config);
}

// Jahr-Script Handling (wiederverwendbar)
/**
  * Handles the optional “year script” behaviour for templates.
  *
  * @param {Object} config Apply config entry for the receipt template.
  * @returns {void}
  */
function handleYearScript(config) {
  if (!config.jahrCheckbox) return;

  const useScript = document.getElementById(config.jahrCheckbox)?.checked;
  const customDefs = config.customDefs
    ? document.getElementById(config.customDefs)
    : null;
  const rootSvg = customDefs ? customDefs.ownerSVGElement : null;
  const yearElements = document.querySelectorAll(`.${config.jahrClass}`);

  // Altes Script immer zuerst entfernen
  document.getElementById(config.scriptId)?.remove();

  if (!useScript) {
    const jahrInput = document.getElementById(config.jahrInput);
    yearElements.forEach((el) => {
      el.textContent = jahrInput?.value || "";
    });

    // Skript-Teile entfernen
    if (rootSvg) rootSvg.removeAttribute("onload");
  } else {
    const currentYear = new Date().getFullYear();
    yearElements.forEach((el) => {
      el.textContent = currentYear;
    });

    window[config.scriptFunction] = function () {
      document.querySelectorAll(`.${config.jahrClass}`).forEach((el) => {
        el.textContent = new Date().getFullYear();
      });
    };

    if (customDefs) {
      const script = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "script",
      );
      script.id = config.scriptId;
      script.textContent =
        "function " +
        config.scriptFunction +
        "() {" +
        'var elements = document.querySelectorAll(".' +
        config.jahrClass +
        '");' +
        "elements.forEach(function(el) { el.textContent = new Date().getFullYear(); });" +
        // Source-derived values; review when the underlying legal basis changes.
        // View-Jahr + Offset (data-jahroffset), damit inline SVG immer das
        // richtige Jahr zeigt
        'var fj = document.querySelectorAll(".bescheidFristJahr");' +
        'fj.forEach(function(el) { el.textContent = new Date().getFullYear() + parseInt(el.getAttribute("data-jahroffset") || "0", 10); });' +
        "}";
      customDefs.appendChild(script);
    }

    if (rootSvg) rootSvg.setAttribute("onload", config.scriptFunction + "()");
  }
}

/// ============================================================================
// LOHNABRECHNUNG
// ============================================================================
const MITARBEITER_DATEN = {
  vornamen: {
    m: [
      "Max",
      "Alexander",
      "Thomas",
      "Michael",
      "Andreas",
      "Stefan",
      "Christian",
      "Daniel",
      "Sebastian",
      "Markus",
      "Ahmet",
      "Mehmet",
      "Ali",
      "Emre",
      "Yusuf",
      "Hassan",
      "Omar",
      "Ivan",
      "Dimitri",
      "Carlos",
    ],
    w: [
      "Anna",
      "Maria",
      "Laura",
      "Sarah",
      "Julia",
      "Lisa",
      "Sophie",
      "Hannah",
      "Lena",
      "Emma",
      "Aylin",
      "Fatima",
      "Zeynep",
      "Mariam",
      "Leila",
      "Elena",
      "Natalia",
      "Sofia",
      "Irina",
      "Ana",
    ],
  },

  nachnamen: [
    // deutsch
    "Müller",
    "Schmidt",
    "Schneider",
    "Fischer",
    "Weber",
    "Meyer",
    "Wagner",
    "Becker",
    "Schulz",
    "Hoffmann",
    "Koch",
    "Bauer",
    "Richter",
    "Klein",
    "Wolf",
    "Schröder",
    "Neumann",
    "Schwarz",
    "Zimmermann",
    "Braun",
    "Yılmaz",
    "Demir",
    "Kaya",
    "Haddad",
    "Khan",
    "Hussein",
    "Petrov",
    "Ivanov",
    "Smirnov",
    "Garcia",
    "Martinez",
    "Lopez",
    "Nowak",
    "Kowalski",
  ],

  strassen: [
    "Hauptstraße",
    "Bahnhofstraße",
    "Kirchstraße",
    "Gartenstraße",
    "Schulstraße",
    "Bergstraße",
    "Dorfstraße",
    "Lindenstraße",
    "Ringstraße",
    "Waldstraße",
  ],

  banken: [
    "Sparkasse",
    "Volksbank",
    "Commerzbank",
    "Deutsche Bank",
    "Postbank",
    "HypoVereinsbank",
  ],
};

// Source-derived values; review when the underlying legal basis changes.
const AUSBILDUNGSBERUFE = [
  "Kaufmann/-frau für Büromanagement",
  "Industriekaufmann/-frau",
  "Kaufmann/-frau im Einzelhandel",
  "Verkäufer/-in",
  "Fachkraft für Lagerlogistik",
  "Steuerfachangestellte/r",
  "Kaufmann/-frau im Groß- und Außenhandel",
  "Bankkaufmann/-frau",
  "Kaufmann/-frau für Versicherungen und Finanzberatung",
  "Fachinformatiker/-in",
  "Hotelfachmann/-frau",
  "Koch/Köchin",
];

function generateMitarbeiterDaten(
  ausbildung = false,
  ausbildungsjahrSoll = null,
) {
  const geschlecht = Math.random() > 0.5 ? "m" : "w";
  const vorname =
    MITARBEITER_DATEN.vornamen[geschlecht][
      Math.floor(Math.random() * MITARBEITER_DATEN.vornamen[geschlecht].length)
    ];
  const nachname =
    MITARBEITER_DATEN.nachnamen[
      Math.floor(Math.random() * MITARBEITER_DATEN.nachnamen.length)
    ];
  const strasse =
    MITARBEITER_DATEN.strassen[
      Math.floor(Math.random() * MITARBEITER_DATEN.strassen.length)
    ];
  const hausnummer = Math.floor(Math.random() * 150) + 1;
  const bank =
    MITARBEITER_DATEN.banken[
      Math.floor(Math.random() * MITARBEITER_DATEN.banken.length)
    ];

  // Personalnummer
  const personalnr =
    String(Math.floor(Math.random() * 90000) + 10000) +
    "-" +
    String(Math.floor(Math.random() * 90) + 10);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let alter,
    dienstjahre,
    ausbildungsberuf = null,
    ausbildungsjahr = null;
  if (ausbildung) {
    const soll = parseInt(ausbildungsjahrSoll, 10);
    ausbildungsjahr =
      !isNaN(soll) && soll >= 1 && soll <= 4
        ? soll
        : Math.floor(Math.random() * 3) + 1;
    ausbildungsberuf = pick(AUSBILDUNGSBERUFE);
    alter = 16 + ausbildungsjahr + Math.floor(Math.random() * 3); // Source-derived values; review when the underlying legal basis changes.
    dienstjahre = ausbildungsjahr - 1; // Source-derived values; review when the underlying legal basis changes.
  } else {
    alter = Math.floor(Math.random() * 36) + 25;
    dienstjahre = Math.floor(Math.random() * 15) + 1;
  }
  const jahr = new Date().getFullYear() - alter;
  const monat = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
  const tag = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
  const geburtsdatum = `${tag}.${monat}.${jahr.toString().slice(2)}`;

  // Eintrittsdatum (Ausbildung: zu Beginn des aktuellen Ausbildungsjahres)
  const eintrittJahr = new Date().getFullYear() - dienstjahre;
  const eintrittMonat = String(Math.floor(Math.random() * 12) + 1).padStart(
    2,
    "0",
  );
  const eintrittTag = "01";
  const eintrittsdatum = `${eintrittTag}.${eintrittMonat}.${eintrittJahr.toString().slice(2)}`;

  // Steuer-ID (11-stellig)
  const steuerID = String(
    Math.floor(Math.random() * 90000000000) + 10000000000,
  );

  // IBAN (DE + 20 Ziffern)
  const iban =
    "DE" +
    String(Math.floor(Math.random() * 90) + 10) +
    " " +
    String(Math.floor(Math.random() * 9000) + 1000) +
    " " +
    String(Math.floor(Math.random() * 9000) + 1000) +
    " " +
    String(Math.floor(Math.random() * 9000) + 1000) +
    " " +
    String(Math.floor(Math.random() * 9000) + 1000) +
    " " +
    String(Math.floor(Math.random() * 90) + 10);

  return {
    name: `${nachname}, ${vorname}`,
    strasse: `${strasse} ${hausnummer}`,
    personalnr: personalnr,
    geburtsdatum: geburtsdatum,
    eintrittsdatum: eintrittsdatum,
    steuerID: steuerID,
    bank: bank,
    iban: iban,
    ausbildungsberuf: ausbildungsberuf,
    ausbildungsjahr: ausbildungsjahr,
  };
}

// Lohnsteuer-Berechnung nach § 39b EStG / PAP 2026; Parameter siehe
// LOHNSTEUER_PARAMETER in js/utils.js.

/**
 * Tax tariff according to § 32a EStG (PAP 2026), rounded down to full euros.
 *
 * @param {number} x Taxable income.
 * @returns {number} Annual tax in euros.
 */
function lohnsteuerTarifBetrag(x) {
  const T = EINKOMMENSTEUERTARIF;
  if (x < T.grundfreibetragLedig + 1) {
    return 0;
  }
  if (x < T.zone1Bis + 1) {
    const y = (x - T.grundfreibetragLedig) / 10000;
    return Math.floor((T.formel.zone1.a * y + T.formel.zone1.b) * y);
  }
  if (x < T.zone2Bis + 1) {
    const z = (x - T.zone1Bis) / 10000;
    return Math.floor(
      (T.formel.zone2.a * z + T.formel.zone2.b) * z +
        T.formel.zone2.c,
    );
  }
  if (x < T.proportionalBis + 1) {
    return Math.floor(
      (T.spitzensteuersatz / 100) * x - T.formel.proportional.abzug,
    );
  }
  return Math.floor(
    (T.reichensteuersatz / 100) * x - T.formel.reichensteuer.abzug,
  );
}

/**
 * Lohnsteuer formula for tax classes V and VI (§ 39b Abs. 2 Satz 7 EStG).
 *
 * @param {number} zx Taxable income.
 * @returns {number} Annual tax in euros.
 */
function lohnsteuerStkl56(zx) {
  const P = LOHNSTEUER_PARAMETER;
  const st1 = lohnsteuerTarifBetrag(Math.floor(zx * 1.25));
  const st2 = lohnsteuerTarifBetrag(Math.floor(zx * 0.75));
  const diff = (st1 - st2) * 2;
  const mindeststeuer = Math.floor(zx * 0.14);
  return Math.max(diff, mindeststeuer);
}

/**
 * Internal calculation returning both the monthly wage tax and the monthly
 * assessment base for Soli/Kirchensteuer (after Kinderfreibetrag, § 51a EStG).
 *
 * @param {number} brutto Monthly gross salary.
 * @param {string} steuerklasse Tax class ("I" to "VI").
 * @param {string|number} kinderfreibetrag Kinderfreibetrag (0 = childless).
 * @returns {{lohnsteuer: number, zuschlagsbasis: number}} Monthly amounts.
 */
function berechneLohnsteuerDetails(brutto, steuerklasse, kinderfreibetrag = "0") {
  const b = parseFloat(String(brutto ?? "0").replace(",", "."));
  const stkl = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 }[
    String(steuerklasse || "").toUpperCase()
  ];
  if (!Number.isFinite(b) || b <= 0 || !stkl) {
    return { lohnsteuer: 0, zuschlagsbasis: 0 };
  }

  const P = LOHNSTEUER_PARAMETER;
  const T = EINKOMMENSTEUERTARIF;
  const freibetragAnteile = Math.max(
    0,
    parseFloat(String(kinderfreibetrag ?? "0").replace(",", ".")) || 0,
  );
  const hatKind = freibetragAnteile > 0;
  const zre4 = b * 12;

  // Feste Tabellenfreibeträge und Kinderfreibetrag
  let kztab = 1;
  let anp = 0;
  let sap = 0;
  let efa = 0;
  let kfbFaktor = 0;
  switch (stkl) {
    case 1:
      anp = P.arbeitnehmerPauschbetrag;
      sap = P.sonderausgabenPauschbetrag;
      kfbFaktor = KINDERFREIBETRAG.einschlBeaEUR;
      break;
    case 2:
      anp = P.arbeitnehmerPauschbetrag;
      sap = P.sonderausgabenPauschbetrag;
      efa = ENTLASTUNGSBETRAG_ALLEINERZIEHENDE;
      kfbFaktor = KINDERFREIBETRAG.einschlBeaEUR;
      break;
    case 3:
      anp = P.arbeitnehmerPauschbetrag;
      sap = P.sonderausgabenPauschbetrag;
      kztab = 2;
      kfbFaktor = KINDERFREIBETRAG.einschlBeaEUR;
      break;
    case 4:
      anp = P.arbeitnehmerPauschbetrag;
      sap = P.sonderausgabenPauschbetrag;
      kfbFaktor = KINDERFREIBETRAG.jeElternteilEUR;
      break;
    case 5:
      anp = P.arbeitnehmerPauschbetrag;
      sap = P.sonderausgabenPauschbetrag;
      break;
    case 6:
      break;
  }

  // Vorsorgepauschale (§ 39b Abs. 2 Satz 5 Nr. 3 EStG, Stand 2026)
  const V = P.vorsorgepauschale;
  const kvSatzAn = V.kvSatzAnBasis + V.zusatzbeitragSatz / 2 / 100;
  const pvSatzAn = hatKind ? V.pvSatzAnMitKind : V.pvSatzAnKinderlos;
  const baseRvAlv = Math.min(zre4, V.bbgRvAlv);
  const vspr = baseRvAlv * V.rvSatzAn;
  const vspalv = baseRvAlv * V.alvSatzAn;
  const baseKvPv = Math.min(zre4, V.bbgKvPv);
  const vspkvpv = baseKvPv * (kvSatzAn + pvSatzAn);
  let vsp = Math.ceil(vspkvpv + vspr);
  if (stkl !== 6) {
    const vsphb = Math.min(vspalv + vspkvpv, V.alvHoechstbetrag);
    const vspn = Math.ceil(vspr + vsphb);
    if (vspn > vsp) {
      vsp = vspn;
    }
  }

  const zve = zre4 - (anp + sap + efa) - vsp;
  const jahressteuer = (steuerbasis) => {
    if (steuerbasis < 1) {
      return 0;
    }
    const x = steuerbasis / kztab;
    if (stkl < 5) {
      return lohnsteuerTarifBetrag(x) * kztab;
    }
    if (x <= P.w1stkl5) {
      return lohnsteuerStkl56(x);
    }
    if (x <= P.w2stkl5) {
      return Math.floor(
        Math.min(
          lohnsteuerStkl56(P.w1stkl5) + (x - P.w1stkl5) * 0.42,
          lohnsteuerStkl56(x),
        ),
      );
    }
    let st = lohnsteuerStkl56(P.w2stkl5);
    if (x > P.w3stkl5) {
      st += (P.w3stkl5 - P.w2stkl5) * 0.42 + (x - P.w3stkl5) * 0.45;
    } else {
      st += (x - P.w2stkl5) * 0.42;
    }
    return Math.floor(st);
  };

  const zuschlagsJahr =
    freibetragAnteile > 0 && kfbFaktor > 0
      ? jahressteuer(zve - freibetragAnteile * kfbFaktor)
      : jahressteuer(zve);
  const lohnsteuerJahr = jahressteuer(zve);
  const monatsanteil = (jahr) =>
    FormatHelper.roundToTwo(
      Math.floor((Math.max(0, jahr) * 100) / 12 + 1e-7) / 100,
    );

  return {
    lohnsteuer: monatsanteil(lohnsteuerJahr),
    zuschlagsbasis: monatsanteil(zuschlagsJahr),
  };
}

/**
 * Calculates monthly wage tax (Lohnsteuer) for 2026.
 *
 * @param {number} brutto Monthly gross salary.
 * @param {string} steuerklasse Tax class (e.g. "I", "VI").
 * @param {string|number} kinderfreibetrag Kinderfreibetrag (0 = childless).
 * @returns {number} Tax rounded to two decimals.
 */
function berechneLohnsteuer(brutto, steuerklasse, kinderfreibetrag = "0") {
  return berechneLohnsteuerDetails(brutto, steuerklasse, kinderfreibetrag)
    .lohnsteuer;
}

/**
 * Monthly assessment base for Soli/Kirchensteuer after deducting the
 * Kinderfreibetrag (§ 51a EStG).
 *
 * @param {number} brutto Monthly gross salary.
 * @param {string} steuerklasse Tax class (e.g. "I", "VI").
 * @param {string|number} kinderfreibetrag Kinderfreibetrag.
 * @returns {number} Monthly base rounded to two decimals.
 */
function berechneLohnsteuerZuschlagsbasis(
  brutto,
  steuerklasse,
  kinderfreibetrag = "0",
) {
  return berechneLohnsteuerDetails(brutto, steuerklasse, kinderfreibetrag)
    .zuschlagsbasis;
}

// Source-derived values; review when the underlying legal basis changes.
/**
  * Loads `lohnabrechnungFirma` receipt data.
  *
  * @returns {void}
  */
function loadLohnabrechnungFirma() {
  loadBelegData("lohnabrechnungFirma", "datenLohnabrechnung");
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
  * Toggles the Beruf/Jahr fields for apprenticeship wage templates.
  *
  * @returns {void}
  */
function lohnabrechnungsBerufFeldUmschalten() {
  const select = document.getElementById("svgDropdownLohnabrechnung");
  const sichtbar = select && select.value === "ausbildungsverguetung.svg";
  const feldBeruf = document.getElementById(
    "lohnabrechnungAusbildungsberufFeld",
  );
  const feldJahr = document.getElementById("lohnabrechnungAusbildungsjahrFeld");
  if (feldBeruf) feldBeruf.style.display = sichtbar ? "" : "none";
  if (feldJahr) feldJahr.style.display = sichtbar ? "" : "none";
}

// Source-derived values; review when the underlying legal basis changes.
// Die vier Vorlagen haben die Soli-Zeile immer vor der Kirchensteuer-Zeile;
// Source-derived values; review when the underlying legal basis changes.
/**
  * Removes the empty “Soli” row when the given soli value is 0.
  *
   * @param {number} soliWert Solidarity surcharge value.
  * @returns {void}
  */
function entferneLeereSoliZeile(soliWert) {
  if (soliWert !== 0) return;
  const wertEl = document.getElementById("lohnabrechnungSoli");
  if (!wertEl) return;
  const svg = wertEl.ownerSVGElement;
  if (!svg) return;
  const y = parseFloat(wertEl.getAttribute("y"));
  if (isNaN(y)) return;

  // 1) Rasterabstand: kleinste Text-y unterhalb der Soli-Zeile
  let naechsteY = null;
  svg.querySelectorAll("text").forEach((t) => {
    const ty = parseFloat(t.getAttribute("y"));
    if (!isNaN(ty) && ty > y + 0.5 && (naechsteY === null || ty < naechsteY))
      naechsteY = ty;
  });

  // 2) Zeileninhalt entfernen: alle <text> mit derselben y-Position (Label + Wert)
  svg.querySelectorAll("text").forEach((t) => {
    const ty = parseFloat(t.getAttribute("y"));
    if (!isNaN(ty) && Math.abs(ty - y) < 0.5) t.remove();
  });

  if (naechsteY === null) return; // Source-derived values; review when the underlying legal basis changes.
  const delta = naechsteY - y;

  // 3) Alles darunter um delta nach oben schieben (text/rect: y; line: y1/y2)
  svg.querySelectorAll("text, rect").forEach((el) => {
    const ey = parseFloat(el.getAttribute("y"));
    if (!isNaN(ey) && ey > y) el.setAttribute("y", ey - delta);
  });
  svg.querySelectorAll("line").forEach((el) => {
    const y1 = parseFloat(el.getAttribute("y1"));
    const y2 = parseFloat(el.getAttribute("y2"));
    if (!isNaN(y1) && y1 > y) el.setAttribute("y1", y1 - delta);
    if (!isNaN(y2) && y2 > y) el.setAttribute("y2", y2 - delta);
  });
}

// Hauptfunktion: Lohnabrechnung erstellen
/**
  * Applies the selected “lohnabrechnung” template and fills it with
  * computed/generated wage data.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip validation.
  * @returns {Promise<void>}
  */
async function lohnabrechnungApplySVGholen(validationUeberspringen = false) {
  if (!validationUeberspringen && !validateInputs()) return;

  // Source-derived values; review when the underlying legal basis changes.
  let selectedQuittung = document.getElementById(
    "svgDropdownLohnabrechnung",
  ).value;
  const container = document.getElementById("lohnabrechnungContainer");
  try {
    const svgData = await loadSVGTemplate(selectedQuittung);
    container.innerHTML = "";
    container.appendChild(safelyParseSVG(svgData));
  } catch (error) {
    console.error("Fehler beim Laden der SVG-Vorlage:", error);
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  loadLohnabrechnungFirma();

  // Source-derived values; review when the underlying legal basis changes.
  const istAusbildung = selectedQuittung === "ausbildungsverguetung.svg";
  // Source-derived values; review when the underlying legal basis changes.
  let azubiJahrSoll = null;
  if (istAusbildung) {
    const jahrInput = document.getElementById(
      "lohnabrechnungAusbildungsjahrInput",
    );
    const jahrWert = jahrInput ? parseInt(jahrInput.value, 10) : NaN;
    if (!isNaN(jahrWert) && jahrWert >= 1 && jahrWert <= 4)
      azubiJahrSoll = jahrWert;
  }
  const mitarbeiter = generateMitarbeiterDaten(istAusbildung, azubiJahrSoll);
  document.getElementById("lohnabrechnungMitarbeiterName").textContent =
    mitarbeiter.name;
  document.getElementById("lohnabrechnungMitarbeiterStrasse").textContent =
    mitarbeiter.strasse;
  document.getElementById("lohnabrechnungPersonalnr").textContent =
    mitarbeiter.personalnr;
  document.getElementById("lohnabrechnungGeburtsdatum").textContent =
    mitarbeiter.geburtsdatum;
  document.getElementById("lohnabrechnungEintrittsdatum").textContent =
    mitarbeiter.eintrittsdatum;
  document.getElementById("lohnabrechnungSteuerID").textContent =
    mitarbeiter.steuerID;
  document.getElementById("lohnabrechnungBank").textContent = mitarbeiter.bank;
  document.getElementById("lohnabrechnungIBAN").textContent = mitarbeiter.iban;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Fallback: Zufallsberuf aus der Liste
  const elBeruf = document.getElementById("lohnabrechnungAusbildungsberuf");
  if (elBeruf) {
    const berufInput = document.getElementById(
      "lohnabrechnungAusbildungsberufInput",
    );
    const berufManuell =
      istAusbildung && berufInput && berufInput.value.trim()
        ? berufInput.value.trim()
        : null;
    elBeruf.textContent = berufManuell || mitarbeiter.ausbildungsberuf || "";
  }
  const elJahr = document.getElementById("lohnabrechnungAusbildungsjahr");
  if (elJahr && mitarbeiter.ausbildungsjahr)
    elJahr.textContent = `${mitarbeiter.ausbildungsjahr}. Ausbildungsjahr`;

  // Monat
  const monat = document.getElementById("lohnabrechnungMonatInput").value;
  document.getElementById("lohnabrechnungMonat").textContent = monat;

  // Steuerliche Daten
  const steuerklasse = document.getElementById(
    "lohnabrechnungSteuerklasseInput",
  ).value;
  const kinderfreibetrag = document.getElementById(
    "lohnabrechnungKinderfreibetragInput",
  ).value;
  const religion = document.getElementById("lohnabrechnungKirchensteuerInput")
    .checked
    ? Math.random() < 0.5
      ? "röm.-kath."
      : "evangelisch"
    : "keine";

  document.getElementById("lohnabrechnungSteuerklasse").textContent =
    steuerklasse;
  document.getElementById("lohnabrechnungKinderfreibetrag").textContent =
    kinderfreibetrag;
  document.getElementById("lohnabrechnungReligion").textContent = religion;

  // Brutto
  const brutto = parseFloat(
    document.getElementById("lohnabrechnungBruttoInput").value,
  );
  document.getElementById("lohnabrechnungBrutto").textContent =
    FormatHelper.currency(brutto);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const minHinweis = document.getElementById(
    "lohnabrechnungMindestlohnHinweis",
  );
  if (minHinweis) {
    const minSatz =
      istAusbildung && mitarbeiter.ausbildungsjahr
        ? mindestAusbildungsverguetung(mitarbeiter.ausbildungsjahr)
        : null;
    if (minSatz !== null && brutto < minSatz) {
      minHinweis.style.display = "";
      minHinweis.innerHTML =
        "<strong>Hinweis:</strong> Die Ausbildungsvergütung von <strong>" +
        FormatHelper.currency(brutto) +
        "</strong> liegt unter der gesetzlichen <strong>Mindestausbildungsvergütung (Monatsbetrag: " +
        FormatHelper.currency(minSatz) +
        " im " +
        mitarbeiter.ausbildungsjahr +
        ". Ausbildungsjahr)</strong>. " +
        "Bitte pr&uuml;fen – tarifvertragliche Regelungen k&ouml;nnen h&ouml;here Anspr&uuml;che begr&uuml;nden.";
    } else {
      minHinweis.style.display = "none";
      minHinweis.innerHTML = "";
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const lohnsteuerGesperrt = document.getElementById(
    "lohnabrechnungLohnsteuerSperreInput",
  ).checked;

  if (!lohnsteuerGesperrt) {
    // Entsperrt: Neu berechnen
    const lohnsteuerBerechnet = berechneLohnsteuer(
      brutto,
      steuerklasse,
      kinderfreibetrag,
    );
    document.getElementById("lohnabrechnungLohnsteuerInput").value =
      lohnsteuerBerechnet.toFixed(2);
  }
  // Sonst: Gesperrt - manueller Wert bleibt im Input-Feld

  // Wert aus dem Input-Feld verwenden
  const lohnsteuer = parseFloat(
    document.getElementById("lohnabrechnungLohnsteuerInput").value,
  );
  document.getElementById("lohnabrechnungLohnsteuer").textContent =
    FormatHelper.currency(lohnsteuer);

  // Source-derived values; review when the underlying legal basis changes.
  const soliAktiv = document.getElementById("lohnabrechnungSoliInput").checked;
  const soli = soliAktiv ? FormatHelper.roundToTwo(lohnsteuer * 0.055) : 0;
  document.getElementById("lohnabrechnungSoli").textContent = soliAktiv
    ? FormatHelper.currency(soli)
    : "0,00 €";

  // Kirchensteuer
  const kirchensteuerAktiv = document.getElementById(
    "lohnabrechnungKirchensteuerInput",
  ).checked;
  const kirchensteuer = kirchensteuerAktiv
    ? FormatHelper.roundToTwo(lohnsteuer * 0.08)
    : 0;
  document.getElementById("lohnabrechnungKirchensteuer").textContent =
    kirchensteuerAktiv ? FormatHelper.currency(kirchensteuer) : "0,00 €";

  // Source-derived values; review when the underlying legal basis changes.
  const steuerGesamt = lohnsteuer + soli + kirchensteuer;
  document.getElementById("lohnabrechnungSteuerGesamt").textContent =
    FormatHelper.currency(steuerGesamt);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  entferneLeereSoliZeile(soli);

  // Sozialversicherung AN-Anteile
  // Source-derived values; review when the underlying legal basis changes.
  // monatlichen Grenzwerte gelten jeweils aktuell laut
  // BEITRAGSBEMESSUNGSGRENZEN in js/utils.js
  // Source-derived values; review when the underlying legal basis changes.
  const kvSatz =
    parseFloat(document.getElementById("lohnabrechnungKVSatzInput").value) /
    100;
  const pvSatz =
    parseFloat(document.getElementById("lohnabrechnungPVSatzInput").value) /
    100;
  const rvSatz =
    parseFloat(document.getElementById("lohnabrechnungRVSatzInput").value) /
    100;
  const alvSatz =
    parseFloat(document.getElementById("lohnabrechnungALVSatzInput").value) /
    100;

  // Bemessungsbasis je Zweig begrenzen (KV/PV bzw. RV/ALV)
  const basisKvPv = bbgBasisKVPV(brutto);
  const basisRvAlv = bbgBasisRVALV(brutto);

  // Source-derived values; review when the underlying legal basis changes.
  const kvAN = FormatHelper.roundToTwo(basisKvPv * kvSatz);
  const pvAN = FormatHelper.roundToTwo(basisKvPv * pvSatz);
  const rvAN = FormatHelper.roundToTwo(basisRvAlv * rvSatz);
  const alvAN = FormatHelper.roundToTwo(basisRvAlv * alvSatz);

  document.getElementById("lohnabrechnungKrankenversicherung").textContent =
    FormatHelper.currency(kvAN);
  document.getElementById("lohnabrechnungPflegeversicherung").textContent =
    FormatHelper.currency(pvAN);
  document.getElementById("lohnabrechnungRentenversicherung").textContent =
    FormatHelper.currency(rvAN);
  document.getElementById(
    "lohnabrechnungArbeitslosenversicherung",
  ).textContent = FormatHelper.currency(alvAN);

  const svGesamt = kvAN + pvAN + rvAN + alvAN;
  document.getElementById("lohnabrechnungSVGesamt").textContent =
    FormatHelper.currency(svGesamt);

  // Source-derived values; review when the underlying legal basis changes.
  const abzuegeGesamt = steuerGesamt + svGesamt;
  document.getElementById("lohnabrechnungAbzuegeGesamt").textContent =
    FormatHelper.currency(abzuegeGesamt);

  // Netto
  const netto = brutto - abzuegeGesamt;
  document.getElementById("lohnabrechnungNetto").textContent =
    FormatHelper.currency(netto);
}
