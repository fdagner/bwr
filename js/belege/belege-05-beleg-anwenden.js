"use strict";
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
  * Converts an `rgb(r,g,b)` string to an RGB tuple.
  *
  * @param {string} rgb RGB string.
  * @returns {[number, number, number]} RGB values.
  */
function rgbToArray(rgb) {
  const result = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(rgb);
  return result
    ? [parseInt(result[1], 10), parseInt(result[2], 10), parseInt(result[3], 10)]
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
  const newspaperContent = document.getElementById("newspaperContent");
  if (newspaperContent) newspaperContent.style.columnCount = newspaperColumnRange.value;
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

 /**
  * Loads an SVG/HTML template file from `templates/`.
  *
  * @param {string} templateName Template file name (without query string).
  * @returns {Promise<string>} Template content as text.
  */
async function loadSVGTemplate(templateName) {
  const response = await fetch("templates/" + templateName, {
    cache: "no-cache",
  });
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

 /**
  * Builds an ISO-like date string (`YYYY-MM-DD`).
  *
  * @returns {string} Date string.
  */
function exportDatumString() {
  const d = new Date();
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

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

 /**
  * Builds the human-readable export title.
  *
  * @param {string} typ Export key (must exist in `EXPORT_CONFIG`).
  * @returns {string} Export title.
  */
function buildExportTitel(typ) {
  const config = EXPORT_CONFIG[typ];
  const label = getExportLabel(config);
  const firma = getExportFirmenName(config.firmaSelect);
  return firma ? `${label} ${config.praep || "von"} ${firma}` : label;
}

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
// ============================================================================
// Erzeugt aus dem aktuell erzeugten Beleg im Rechnungs-Tab eine elektronische
// Rechnung nach XRechnung 3.0 (UBL, EN 16931) als XML-Download. Die Datei kann
// z. B. im ELSTER-e-Rechnungsportal (www.elster.de/eportal/e-rechnung)

// XRechnung-3.0-CIUS-Kennung (BT-24): exakt wie in den offiziellen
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

/**
  * Collects the values needed for the XRechnung UBL export.
  *
  * @returns {Object|null} Prepared export data or null when missing.
  */
function xrechnungDatenSammeln() {
  const lieferer = xrechnungUnternehmenHolen("datenLieferer");
  const kunde = xrechnungUnternehmenHolen("datenKunde");
  if (!lieferer || !kunde) return null;

  /** Liest einen numerischen Feldwert (deutsche Schreibweise) aus oder liefert 0. */
  const getZahl = (id) => belegeZahlWert(document.getElementById(id)?.value, 0);
  /** Liest einen Textfeldwert aus oder liefert einen leeren String. */
  const getWert = (id) => (document.getElementById(id)?.value || "").trim();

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

  let faelligkeit = null;
  if (zahlungszielRaw !== "") {
    const d = new Date(`${monat}/${tag}/${jahr}`);
    d.setDate(d.getDate() + zahlungszielTage);
    /** Formatiert eine Zahl zweistellig mit führender Null. */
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
  const dateiname = `${exportDatumString()}_${sanitizeFilenamePart(
    buildExportTitel(typ),
  )}_xrechnung.xml`;
  ladeDateiHerunter(xml, dateiname, "application/xml;charset=utf-8");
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
  ladeDateiHerunter(emailHTML, buildExportFilename("email", "html"), "text/html;charset=utf-8");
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
  ladeDateiHerunter(emailHTML, buildExportFilename("newspaper", "html"), "text/html;charset=utf-8");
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
  ladeDateiHerunter(emailHTML, buildExportFilename("lohnjournalBS", "html"), "text/html;charset=utf-8");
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
function clearBelegValidierungsfehler(feld) {
  const felder = feld
    ? [feld]
    : Array.from(document.querySelectorAll('[aria-invalid="true"]'));
  felder.forEach(function (el) {
    el.removeAttribute("aria-invalid");
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter(function (id) {
        return id && !id.startsWith("beleg-fehler-");
      });
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
    const fehler = el.id
      ? document.getElementById("beleg-fehler-" + el.id)
      : null;
    if (fehler) fehler.remove();
  });
}

function belegeValidierungsfehler(feld, nachricht) {
  if (feld) {
    feld.setAttribute("aria-invalid", "true");
    let fehler = feld.id
      ? document.getElementById("beleg-fehler-" + feld.id)
      : null;
    if (!fehler && feld.id) {
      fehler = document.createElement("p");
      fehler.id = "beleg-fehler-" + feld.id;
      fehler.className = "field-error";
      const wrapper = feld.closest(".form-field") || feld.parentElement;
      if (wrapper) wrapper.appendChild(fehler);
    }
    if (fehler) {
      fehler.textContent = nachricht;
      const vorhanden = (feld.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter(Boolean);
      if (!vorhanden.includes(fehler.id)) vorhanden.push(fehler.id);
      feld.setAttribute("aria-describedby", vorhanden.join(" "));
    }
    if (feld.offsetParent !== null && typeof feld.focus === "function") {
      feld.focus();
    }
  }
  zeigeModal(nachricht);
}

document.addEventListener("input", function (e) {
  if (
    e.target &&
    e.target.getAttribute &&
    e.target.getAttribute("aria-invalid") === "true"
  ) {
    clearBelegValidierungsfehler(e.target);
  }
});
document.addEventListener("change", function (e) {
  if (
    e.target &&
    e.target.getAttribute &&
    e.target.getAttribute("aria-invalid") === "true"
  ) {
    clearBelegValidierungsfehler(e.target);
  }
});

/**
 * Validiert alle relevanten Eingaben gemäß `VALIDATION_RULES`.
 *
 * @param {boolean} still Wenn true, werden keine Meldungen angezeigt.
 * @returns {boolean} `true`, wenn die Validierung erfolgreich ist.
 */
function validateBelegFormular(still = false) {
  if (!still) clearBelegValidierungsfehler();

  // Deutsche Dezimalzahlen: Komma erlaubt, Dezimalpunkt nicht
  if (!pruefeDeutscheDezimalEingaben(still)) return false;

  // Textfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.text)) {
    const input = document.getElementById(inputId);
    if (input && !isValidText(input.value, rule.max)) {
      if (!still) {
        belegeValidierungsfehler(
          input,
          `Bitte geben Sie eine gültige ${rule.label} ein. Maximal ${rule.max} Zeichen!`,
        );
      }
      return false;
    }
  }

  // Zahlenfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.number)) {
    const input = document.getElementById(inputId);
    if (input && !isValidNumber(input.value, rule.min, rule.max)) {
      if (!still) {
        belegeValidierungsfehler(
          input,
          `Bitte geben Sie bei ${rule.label} gültige Werte zwischen ${rule.min} und ${rule.max} ein.`,
        );
      }
      return false;
    }
  }

  // Prozentfelder validieren
  for (const [inputId, rule] of Object.entries(VALIDATION_RULES.percentage)) {
    const input = document.getElementById(inputId);
    if (input && !isValidPercentage(input.value)) {
      if (!still) {
        belegeValidierungsfehler(
          input,
          `Bitte geben Sie bei ${rule.label} gültige Werte zwischen 0 und 100 ein.`,
        );
      }
      return false;
    }
  }

  // Spezielle Validierung: Kraftfahrzeugsteuer-Zulassungsdatum
  const zulassungInput = document.getElementById("bescheidZulassungInput");
  if (
    zulassungInput &&
    zulassungInput.value.trim() &&
    bescheidKfzFristen(zulassungInput.value).length === 0
  ) {
    if (!still) {
      belegeValidierungsfehler(
        zulassungInput,
        "Bitte geben Sie bei der Zulassung ein gültiges Datum ein (z. B. 15.03.2025).",
      );
    }
    return false;
  }

  // Spezielle Validierung: Gesamtpreis-Check
  const mengeInput1 = document.getElementById("mengeInput");
  const menge1 = belegeZahlWert(mengeInput1?.value, 0);
  const preis1 = belegeZahlWert(
    document.getElementById("einzelpreisInput")?.value,
    0,
  );
  if (menge1 * preis1 > 999999999) {
    if (!still) {
      belegeValidierungsfehler(
        mengeInput1,
        "Die Gesamtsumme (Menge * Einzelpreis) Pos. 1 darf nicht höher als 999.999.999,00 sein.",
      );
    }
    return false;
  }

  const mengeInput2 = document.getElementById("mengeInput2");
  const menge2 = belegeZahlWert(mengeInput2?.value, 0);
  const preis2 = belegeZahlWert(
    document.getElementById("einzelpreisInput2")?.value,
    0,
  );
  if (menge2 * preis2 > 999999999) {
    if (!still) {
      belegeValidierungsfehler(
        mengeInput2,
        "Die Gesamtsumme (Menge * Einzelpreis) Pos. 2 darf nicht höher als 999.999.999,00 sein.",
      );
    }
    return false;
  }

  const insolvenzBetragInput = document.getElementById(
    "insolvenzForderungBetragInput",
  );
  if (insolvenzBetragInput && insolvenzBetragInput.value.trim()) {
    const betrag = insolvenzParseBetrag(insolvenzBetragInput.value);
    if (betrag === null || betrag > 999999) {
      if (!still) {
        belegeValidierungsfehler(
          insolvenzBetragInput,
          "Bitte geben Sie beim Forderungsbetrag einen gültigen Wert bis max. 999.999,00 € ein.",
        );
      }
      return false;
    }
  }

  return true;
}

// ============================================================================
// ============================================================================

const VALIDATION_RULES = {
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

 /**
  * Checks whether a text field is valid.
  *
  * @param {string} value Input value.
  * @param {number} maxLength Maximum allowed length.
  * @returns {boolean} `true` if valid.
  */
function isValidText(value, maxLength) {
  const regex = /<.*?>/g;
  if (regex.test(value)) return false;

  if (value.trim() === "") return true;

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
  const regex = /<.*?>/g;
  if (regex.test(value)) return false;

  if (String(value).trim() === "") return true;

  // Zahlencheck (deutsche Schreibweise mit Komma)
  const numericValue = parseDeutscheZahl(value);
  return (
    !Number.isNaN(numericValue) &&
    numericValue >= minValue &&
    numericValue <= maxValue
  );
}

/**
 * Prüft alle als `data-decimal="de"` markierten Eingabefelder auf gültige
 * deutsche Zahlenformatierung (Komma als Dezimalzeichen, kein Dezimalpunkt).
 *
 * @param {boolean} [still=false] Unterdrückt die Fehlermeldung.
 * @returns {boolean} `true`, wenn alle Werte gültig sind.
 */
function pruefeDeutscheDezimalEingaben(still = false) {
  const felder = document.querySelectorAll('[data-decimal="de"]');
  for (const feld of felder) {
    const raw = String(feld.value ?? "").trim();
    if (raw === "") continue;
    if (!Number.isNaN(parseDeutscheZahl(raw))) continue;
    if (!still) {
      const label = document.querySelector(`label[for="${feld.id}"]`);
      const name = (label?.textContent || feld.id).trim();
      belegeValidierungsfehler(
        feld,
        `Bitte bei „${name}“ ein Komma als Dezimalzeichen verwenden (z. B. 1.234,56) – Dezimalpunkte sind nicht erlaubt.`,
      );
    }
    return false;
  }
  return true;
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

window.isValidText = isValidText;
window.isValidNumber = isValidNumber;
window.isValidPercentage = isValidPercentage;
