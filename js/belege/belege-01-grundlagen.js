"use strict";
/**
 * @file Receipt (Belege) data layer and UI glue for all receipt pages.
 *
 * Maintains the shared `yamlData` array of company objects and provides
 * helper functions used by the receipt form pages (dropdown updates, SVG
 * parsing/cleaning, logo loading, export helpers, and receipt import entry
 * points).
 *
 * Depends on: `js/helpers/company-loader.js` (`yamlData`, `getUserCompanies`,
 * `mergeUserCompaniesIntoYamlData`), `window.applySVGholen()` and several
 * receipt-specific apply/load functions.
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================
let nummerKunde = 0;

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

/**
 * Schreibt die aktuelle Rechnungsnummer (Override oder aus dem Datum berechnet) in das Anzeigeelement.
 */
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

  currency: (amount) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  },

  currencyWithSign: (amount) => {
    const formatted = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(Math.abs(amount));
    const sign = amount >= 0 ? "+" : "–";
    return `${formatted} ${sign}`;
  },
};

/**
 * Parst eine deutsche Zahleneingabe (Komma als Dezimalzeichen, optional
 * Tausenderpunkte in korrekter Gruppierung wie "1.234,56").
 *
 * Ein Dezimalpunkt wie "499999.99" ist nicht zulässig und liefert `NaN`.
 *
 * @param {string|number} wert Eingabewert.
 * @returns {number} Zahl oder `NaN` bei ungültiger Eingabe.
 */
function parseDeutscheZahl(wert) {
  const text = String(wert ?? "")
    .trim()
    .replace(/[€\s]/g, "");
  if (text === "") return NaN;
  if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(text)) return NaN;
  return parseFloat(text.replace(/\./g, "").replace(",", "."));
}

/**
 * Liest einen optionalen deutschen Zahlenwert; ungültige Eingaben ergeben den Fallback.
 *
 * @param {string|number} wert Eingabewert.
 * @param {number} [fallback=0] Rückfallwert.
 * @returns {number} Zahl oder Fallback.
 */
function belegeZahlWert(wert, fallback = 0) {
  const zahl = parseDeutscheZahl(wert);
  return Number.isNaN(zahl) ? fallback : zahl;
}

/**
 * Formatiert eine Zahl mit deutschem Dezimalkomma für Eingabefelder.
 *
 * @param {string|number} wert Wert.
 * @returns {string} Text mit Komma statt Punkt.
 */
function belegeZahlText(wert) {
  return String(wert ?? "").replace(".", ",");
}

/**
 * Reads a numeric value from an input element.
 *
 * If parsing fails (empty string, non-numeric content), it returns `0`.
 *
 * @param {string} inputId DOM id of the input element.
 * @returns {number} Parsed floating-point value, or `0` when invalid.
 */
function getNumericValue(inputId) {
  const element = document.getElementById(inputId);
  if (!element) return 0;
  return belegeZahlWert(element.value, 0);
}

// Zeigt Dezimalpunkt-Eingaben sofort als ungültig an (Komma ist erlaubt).
const BELEGE_DEZIMAL_HINWEIS =
  "Bitte Dezimalzahlen mit Komma eingeben (z. B. 1.234,56) – Dezimalpunkte sind nicht erlaubt.";

/**
 * Markiert ein Dezimal-Eingabefeld als ungültig, wenn der Wert kein deutsches
 * Zahlenformat hat (insbesondere Dezimalpunkt statt Komma).
 *
 * @param {HTMLElement} el Eingabefeld.
 * @returns {void}
 */
function belegePruefeDezimalFeld(el) {
  if (!el || el.nodeType !== 1 || !el.matches) return;
  if (!el.matches('[data-decimal="de"]')) return;
  const text = String(el.value ?? "").trim();
  const gueltig = text === "" || !Number.isNaN(parseDeutscheZahl(text));
  el.classList.toggle("input-invalid", !gueltig);
  if (gueltig) {
    if (el.title === BELEGE_DEZIMAL_HINWEIS) el.title = "";
  } else {
    el.title = BELEGE_DEZIMAL_HINWEIS;
  }
}

["input", "change", "blur"].forEach(function (eventName) {
  document.addEventListener(
    eventName,
    function (e) {
      belegePruefeDezimalFeld(e.target);
    },
    true,
  );
});

// Zufallsgeneratoren
const RandomHelper = {
  number: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,

  sevenDigit: () => Math.floor(Math.random() * 9000000) + 1000000,

  time: () => {
    const hour = Math.floor(Math.random() * 7) + 10;
    const minute = Math.floor(Math.random() * 60);
    return `${hour}:${minute < 10 ? "0" + minute : minute}`;
  },
};

// ============================================================================
// ============================================================================
const SafeDOM = {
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

  if (config.customLogic) {
    config.customLogic(selectedData);
  }
}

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

  // Eingebettete SVG-Dokumente (<image href=".svg">) clippen auf ihren EIGENEN
  // Die Kindknoten werden "hygienisiert": metadata/script raus, alle IDs mit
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
    const m = inv.multiply(elCtm);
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

// die nach dem HTML-Parsing nicht mehr an einen Namespace gebunden sind
const SVG_ELEMENTS = new Set([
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
    ++supplierLogoRequestId;
  removeSupplierLogos();

  const x = rectElement.getAttribute("x");
  const y = rectElement.getAttribute("y");
  const width = rectElement.getAttribute("width");
  const height = rectElement.getAttribute("height");
  const standardImageURL = "media/pic/standard.svg";

  /** Hängt das Logo als SVG-<image> ein, sofern die Anfrage noch aktuell ist. */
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

    ["fill", "stroke", "stroke-width", "style"].forEach((a) => {
      if (svgElement.getAttribute?.(a))
        g.setAttribute(a, svgElement.getAttribute(a));
    });

    while (svgElement.firstChild) g.appendChild(svgElement.firstChild);
    stripForeignNamespaces(g);

    svgContainer.appendChild(g);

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
          bb.height === 0 ||
          (bb.x >= vx - vw * tol &&
            bb.y >= vy - vh * tol &&
            bb.x + bb.width <= vx + vw * (1 + tol) &&
            bb.y + bb.height <= vy + vh * (1 + tol));
        if (inside) ref = { x: vx, y: vy, w: vw, h: vh };
      }
    }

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

/**
 * Exportiert einen Container als PNG (per html2canvas oder aus dem SVG) und lädt sie herunter bzw. kopiert sie.
 */
function exportPNG(
  containerId,
  filename = "download.png",
  exportWidth = null,
  forceRaster = false,
  ziel = "download",
) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // sonst nur dieses eine SVG-Icon rendern statt den ganzen Beleg.
  const svg = forceRaster ? null : container.querySelector(":scope > svg");
  const scale = 2;

  /** Wandelt die Canvas in ein PNG-Blob um und kopiert es oder startet den Download. */
  const download = (canvas) => {
    canvas.toBlob((blob) => {
      if (ziel === "clipboard") {
        grafikInZwischenablageSchreiben(blob);
        return;
      }
      ladeDateiHerunter(blob, filename);
    }, "image/png");
  };

  // HTML-Typen (E-Mail, Zeitung, ...): wie bisher
  if (!svg) {
    // html2canvas den umgebenden Leerraum (Padding, gestreckter Container)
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
    html2canvas(container, { scale, backgroundColor: "#ffffff" })
      .then((canvas) => {
        download(canvas);
      })
      .catch((err) => {
        console.error("PNG-Export mit html2canvas fehlgeschlagen:", err);
      })
      .finally(() => {
        container.style.width = prev.width;
        container.style.padding = prev.padding;
        container.style.outline = prev.outline;
        container.style.margin = prev.margin;
      });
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
    ladeDateiHerunter(
      htmlData,
      filename.replace(/\.svg$/i, ".html"),
      "text/html;charset=utf-8",
    );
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
  ladeDateiHerunter(svgData, filename, "image/svg+xml");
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
