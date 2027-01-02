"use strict";
/**
 * @file Central configuration of URL parameters for all receipts (Belege).
 *
 * Maps URL parameter names to DOM element IDs and setter types, maps receipt
 * names to tab IDs and to their "apply" functions, and applies the parameters
 * of the current page URL to the matching receipt form.
 *
 * Special parameter `rechnungsnummer`: overrides the invoice number computed in
 * belege.js (see window.setRechnungsnummerOverride), so invoice and bank
 * statement can show the same number.
 *
 * Depends on: UST_REGEL, cleanValueForInput() (beleg_import.js), yamlData,
 *   window.applySVGholen(), window.setRechnungsnummerOverride() (belege.js) and
 *   the receipt-specific apply functions
 * Used by: belege.html (included together with js/belege/)
 */

// ============================================================================
// URL-PARAMETER-KONFIGURATION
// ============================================================================

/**
 * Central configuration of the URL parameters of all receipts.
 * Structure:
 * - key: parameter name in the URL
 * - elementId: ID of the input element in the HTML
 * - type: 'input' or 'select' (for the different setter methods)
 */

const URL_PARAM_CONFIG = {
  // ========== RECHNUNG / ANGEBOT / GUTSCHRIFT ==========
  rechnung: {
    // Position 1
    artikel1: { elementId: "artikelInput", type: "text" },
    menge1: { elementId: "mengeInput", type: "input" },
    einheit1: { elementId: "einheitInput", type: "input" },
    einzelpreis1: { elementId: "einzelpreisInput", type: "input" },

    // Position 2
    artikel2: { elementId: "artikelInput2", type: "text" },
    menge2: { elementId: "mengeInput2", type: "input" },
    einheit2: { elementId: "einheitInput2", type: "input" },
    einzelpreis2: { elementId: "einzelpreisInput2", type: "input" },

    // Rabatt und Bezugskosten
    rabatt: { elementId: "rabattInput", type: "input" },
    bezugskosten: { elementId: "bezugskostenInput", type: "input" },
    bezugskostenart: { elementId: "bezugskostenArtInput", type: "input" },

    // Steuer und Zahlung
    umsatzsteuer: {
      elementId: "umsatzsteuerInput",
      type: "input",
      default: String(UST_REGEL),
    },
    zahlungsziel: {
      elementId: "zahlungszielInput",
      type: "input",
      default: "30",
    },
    skonto: { elementId: "skontoInput", type: "input", default: "2" },
    skontofrist: {
      elementId: "skontofristInput",
      type: "input",
      default: "20",
    },

    // Sonstiges
    lieferbedingung: { elementId: "lieferbedingungInput", type: "checkbox" },
    eigentumsvorbehalt: {
      elementId: "eigentumsvorbehaltInput",
      type: "checkbox",
    },
    lieferzeit: { elementId: "angebotLieferzeitInput", type: "input" },
    vorlage: { elementId: "svgDropdown", type: "select" },

    // Datum
    tag: { elementId: "tag", type: "select" },
    monat: { elementId: "monat", type: "select" },
    jahr: { elementId: "jahr", type: "input" },

    // Farbe
    farbe: { elementId: "colorPicker", type: "input" },

    // Unternehmen
    lieferer: { elementId: "datenLieferer", type: "select" },
    kunde: { elementId: "datenKunde", type: "select" },
  },

  // ========== KONTOAUSZUG ==========
  kontoauszug: {
    // Buchungen
    vorgang1: { elementId: "kontoauszugVorgang1Input", type: "input" },
    wertstellung1: {
      elementId: "kontoauszugWertstellung1Input",
      type: "input",
    },
    vorgang2: { elementId: "kontoauszugVorgang2Input", type: "input" },
    wertstellung2: {
      elementId: "kontoauszugWertstellung2Input",
      type: "input",
    },
    vorgang3: { elementId: "kontoauszugVorgang3Input", type: "input" },
    wertstellung3: {
      elementId: "kontoauszugWertstellung3Input",
      type: "input",
    },

    // Belegdaten
    nummer: { elementId: "kontoauszugNummerInput", type: "input" },
    kontostand_alt: {
      elementId: "kontoauszugKontostand_altInput",
      type: "input",
    },

    // Datum
    tag: { elementId: "tagKontoauszug", type: "select" },
    monat: { elementId: "monatKontoauszug", type: "select" },
    jahr: { elementId: "jahrKontoauszug", type: "input" },

    vorlage: { elementId: "svgDropdownKontoauszug", type: "select" },

    // Unternehmen
    kontoinhaber: { elementId: "datenKontoauszug", type: "select" },
  },

  // ========== QUITTUNG ==========
  quittung: {
    // Beträge
    netto: { elementId: "quittungNettoInput", type: "input" },
    ust: {
      elementId: "quittungUSTInput",
      type: "input",
      default: String(UST_REGEL),
    },

    // Weitere Daten
    zweck: { elementId: "quittungZweckInput", type: "input" },

    // Datum
    tag: { elementId: "tagQuittung", type: "select" },
    monat: { elementId: "monatQuittung", type: "select" },
    jahr: { elementId: "jahrQuittung", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownQuittung", type: "select" },

    // Unternehmen
    empfaenger: { elementId: "datenQuittung", type: "select" },
    kunde: { elementId: "datenQuittungKunde", type: "select" },
  },

  // ========== KASSENBON ==========
  kassenbon: {
    // Vorlage (classic / eBon / taxi)
    art: { elementId: "svgDropdownKassenbon", type: "select" },
    // Beträge
    netto: { elementId: "kassenbonNettoInput", type: "input" },
    ust: {
      elementId: "kassenbonUSTInput",
      type: "input",
      default: String(UST_REGEL),
    },

    // Weitere Daten
    bezeichnung: { elementId: "kassenbonZweckInput", type: "text" },
    zahlungsart: { elementId: "kassenbonDropdownZahlungsart", type: "select" },

    // Position 2 / 3 (nur Kassenbon/eBon, nicht Taxi)
    bezeichnung2: { elementId: "kassenbonZweckInput2", type: "text" },
    netto2: { elementId: "kassenbonNettoInput2", type: "input" },
    ust2: { elementId: "kassenbonUSTInput2", type: "input" },
    bezeichnung3: { elementId: "kassenbonZweckInput3", type: "text" },
    netto3: { elementId: "kassenbonNettoInput3", type: "input" },
    ust3: { elementId: "kassenbonUSTInput3", type: "input" },

    // Datum
    tag: { elementId: "tagKassenbon", type: "select" },
    monat: { elementId: "monatKassenbon", type: "select" },
    jahr: { elementId: "jahrKassenbon", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownKassenbon", type: "select" },

    // Unternehmen
    iceer: { elementId: "datenKassenbon", type: "select" },
    kunde: { elementId: "datenKassenbonKunde", type: "select" },
  },

  // ========== E-MAIL ==========
  email: {
    // Betreff und Text werden direkt in der editierbaren Mailvorschau geändert
    // (der Platzhaltertext stammt aus der Vorlage, der „Zurücksetzen“-Button
    // stellt ihn wieder her)

    // Vorlage
    vorlage: { elementId: "svgDropdownEmail", type: "select" },

    // Unternehmen
    absender: { elementId: "datenEmail", type: "select" },
    empfaenger: { elementId: "datenEmailKunde", type: "select" },

    // Optionales Logo
    logo: { elementId: "emailLogoCheckbox", type: "checkbox" },
  },

  // ========== ZEITUNGSARTIKEL ==========
  newspaper: {
    ueberschrift: { elementId: "newspaperHeadlineInput", type: "input" },
    text: { elementId: "newspaperTextInput", type: "textarea" },
    quelle: { elementId: "newspaperSourceInput", type: "input" },
    farbe: { elementId: "newspaperColorInput", type: "input" },
    spalten: { elementId: "newspaperColumnRange", type: "input" },
  },

  // ========== LOHNABRECHNUNG ==========
  lohnabrechnung: {
    monat: { elementId: "lohnabrechnungMonatInput", type: "select" },
    brutto: { elementId: "lohnabrechnungBruttoInput", type: "input" },
    steuerklasse: {
      elementId: "lohnabrechnungSteuerklasseInput",
      type: "select",
    },
    kinderfreibetrag: {
      elementId: "lohnabrechnungKinderfreibetragInput",
      type: "select",
    },
    kvsatz: { elementId: "lohnabrechnungKVSatzInput", type: "input" },
    pvsatz: { elementId: "lohnabrechnungPVSatzInput", type: "input" },
    rvsatz: { elementId: "lohnabrechnungRVSatzInput", type: "input" },
    alvsatz: { elementId: "lohnabrechnungALVSatzInput", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownLohnabrechnung", type: "select" },

    // Unternehmen
    unternehmen: { elementId: "datenLohnabrechnung", type: "select" },
  },

  // ========== LOHNJOURNAL ==========
  lohnjournal: {
    vorlage: { elementId: "svgDropdownLohnjournal", type: "select" },
    unternehmen: { elementId: "datenLohnjournal", type: "select" },
  },

  // ========== FIKTIVE LOHNSTEUERTABELLE ==========
  lohnsteuertabelle: {
    brutto: { elementId: "lohnsteuertabelleBruttoInput", type: "input" },
    zeilen: { elementId: "lohnsteuertabelleZeilenInput", type: "input" },
    kinderfreibetrag: {
      elementId: "lohnsteuertabelleFreibetragInput",
      type: "input",
    },
  },

  // ========== LIEFERANTENBEWERTUNG ==========
  lieferantenbewertung: {
    layout: { elementId: "svgDropdownLieferantenbewertung", type: "select" },
    platz: { elementId: "lieferantenbewertungPlatzInput", type: "input" },
    bewertung: {
      elementId: "lieferantenbewertungBewertungInput",
      type: "input",
    },
    anzahl: { elementId: "lieferantenbewertungAnzahlInput", type: "input" },
    qualitaet: {
      elementId: "lieferantenbewertungQualitaetInput",
      type: "input",
    },
    service: {
      elementId: "lieferantenbewertungServiceInput",
      type: "input",
    },
    preis: { elementId: "lieferantenbewertungPreisInput", type: "input" },
    lieferzeit: {
      elementId: "lieferantenbewertungLieferzeitInput",
      type: "input",
    },
    unternehmen: { elementId: "datenLieferantenbewertung", type: "select" },
  },

  // ========== BESCHEID ==========
  bescheid: {
    // Grundsteuer
    messbetrag: { elementId: "bescheidMessbetragInput", type: "input" },
    hebesatz: { elementId: "bescheidHebesatzInput", type: "input" },

    // Abfall
    abfallgebuehr: { elementId: "bescheidAbfallgebuehrInput", type: "input" },
    abfallbezeichnung: {
      elementId: "bescheidAbfallbezeichnungInput",
      type: "input",
    },

    // Kraftfahrzeugsteuer
    // Typ "text"/"date": verhindert die Zahlenumwandlung in
    // cleanValueForInput (sonst würde "15.03.2025" zu "15.03" gekürzt)
    fahrzeug: { elementId: "bescheidFahrzeugInput", type: "text" },
    zulassung: { elementId: "bescheidZulassungInput", type: "date" },
    betrag: { elementId: "bescheidBetragInput", type: "text" },

    // Grunderwerbsteuer
    kaufpreis: { elementId: "bescheidKaufpreisInput", type: "input" },
    steuersatz: { elementId: "bescheidSteuersatzInput", type: "input" },
    objekt: { elementId: "bescheidObjektStrasseInput", type: "text" },
    objektOrt: { elementId: "bescheidObjektOrtInput", type: "text" },

    // Datum
    tag: { elementId: "tagBescheid", type: "select" },
    monat: { elementId: "monatBescheid", type: "select" },
    jahr: { elementId: "jahrBescheid", type: "input" },

    // Vorlage
    art: { elementId: "svgDropdownBescheid", type: "select" },

    // Unternehmen
    unternehmen: { elementId: "datenBescheid", type: "select" },
  },

  insolvenz: {
    verfahren: { elementId: "svgDropdownInsolvenz", type: "select" },
    schuldner: { elementId: "datenInsolvenzSchuldner", type: "select" },
    verwalter: { elementId: "datenInsolvenzVerwalter", type: "select" },
    grund: { elementId: "insolvenzGrundInput", type: "select" },
    // Typ "text": verhindert die Zahlenumwandlung in
    // cleanValueForInput (sonst würde "01.07.2026" zu "1.07" gekürzt)
    datum: { elementId: "insolvenzOeffnungDateInput", type: "text" },
    frist: { elementId: "insolvenzFristInput", type: "text" },
    // Vorlage 2 "Zweifelhafte Forderung" (doubtful claim)
    betrag: { elementId: "insolvenzForderungBetragInput", type: "text" },
    quote: { elementId: "insolvenzQuoteInput", type: "text" },
  },

  // ========== MAHNUNG ==========
  mahnung: {
    // Mahnstufe
    stufe: { elementId: "mahnungStufeInput", type: "select" },

    // Rechnungs- und Verzugsdaten
    rechnungsnr: { elementId: "mahnungRechnungsNrInput", type: "input" },
    betrag: { elementId: "mahnungBetragInput", type: "input" },
    zinssatz: { elementId: "mahnungZinssatzInput", type: "input" },
    pauschale: { elementId: "mahnungPauschaleInput", type: "input" },
    frist: { elementId: "mahnungFristInput", type: "input" },
    rechnungsdatum: { elementId: "mahnungRechnungsdatumInput", type: "input" },
    faelligkeit: { elementId: "mahnungFaelligkeitInput", type: "input" },

    // Briefdatum
    tag: { elementId: "tagMahnung", type: "select" },
    monat: { elementId: "monatMahnung", type: "select" },
    jahr: { elementId: "jahrMahnung", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownMahnung", type: "select" },

    // Unternehmen
    unternehmen: { elementId: "datenMahnung", type: "select" },
    empfaenger: { elementId: "datenMahnungEmpfaenger", type: "select" },
  },

  // ========== ANLAGENKARTE ==========
  anlagenkarte: {
    bezeichnung: { elementId: "anlagenkarteBezeichnungInput", type: "input" },
    anlagenkonto: { elementId: "anlagenkarteAnlagenkontoInput", type: "input" },
    anschaffungskosten: {
      elementId: "anlagenkarteAnschaffungskostenInput",
      type: "input",
    },
    nutzungsdauer: {
      elementId: "anlagenkarteNutzungsdauerInput",
      type: "input",
    },

    // Datum
    tag: { elementId: "tagAnlagenkarte", type: "select" },
    monat: { elementId: "monatAnlagenkarte", type: "select" },
    jahr: { elementId: "jahrAnlagenkarte", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownAnlagenkarte", type: "select" },

    // Unternehmen
    unternehmen: { elementId: "datenAnlagenkarte", type: "select" },
  },

  // ========== IMMOBILIEN ==========
  immobilien: {
    immoVorlage: { elementId: "svgDropdownImmobilien", type: "select" },
    immoArtikel: { elementId: "immobilienArtikelInput", type: "input" },
    immoGrundstueckArt: {
      elementId: "immobilienGrundstueckArtInput",
      type: "select",
    },
    immoObjektStrasse: {
      elementId: "immobilienObjektStrasseInput",
      type: "text",
    },
    immoObjektOrt: { elementId: "immobilienObjektOrtInput", type: "text" },
    immoBeurkundung: {
      elementId: "immobilienBeurkundungInput",
      type: "input",
    },
    immoGrundschuld: {
      elementId: "immobilienGrundschuldInput",
      type: "input",
    },
    immoGebuehren: { elementId: "immobilienGebuehrenInput", type: "input" },
    immoPreisGrundstueck: {
      elementId: "immobilienKaufpreisGrundstueckInput",
      type: "input",
    },
    immoPreisGebaeude: {
      elementId: "immobilienKaufpreisGebaeudeInput",
      type: "input",
    },
    immoUmsatzsteuer: {
      elementId: "immobilienUstInput",
      type: "input",
      default: String(UST_REGEL),
    },
    immoTag: { elementId: "tagImmobilien", type: "select" },
    immoMonat: { elementId: "monatImmobilien", type: "select" },
    immoJahr: { elementId: "jahrImmobilien", type: "input" },
    immoNotar: { elementId: "datenImmobilienNotar", type: "select" },
    immoUnternehmen: { elementId: "datenImmobilien", type: "select" },
  },

  // ========== WERTPAPIERE ==========
  wertpapiere: {
    art: { elementId: "wertpapiereArtInput", type: "select" },
    bezeichnung: { elementId: "wertpapiereBezeichnungInput", type: "input" },
    isin: { elementId: "wertpapiereISINInput", type: "input" },
    stueckkurs: { elementId: "wertpapiereStueckkursInput", type: "input" },
    anzahl: { elementId: "wertpapiereAnzahlInput", type: "input" },

    // Datum
    tag: { elementId: "tagWertpapiereInput", type: "select" },
    monat: { elementId: "monatWertpapiereInput", type: "select" },
    jahr: { elementId: "jahrWertpapiere", type: "input" },

    // Vorlage
    vorlage: { elementId: "svgDropdownWertpapiere", type: "select" },

    // Unternehmen
    unternehmen: { elementId: "datenWertpapiere", type: "select" },
  },
};

// ============================================================================
// TAB-ZUORDNUNG
// ============================================================================

/**
 * Maps URL parameters to tab IDs.
 * Several spellings are supported for the same receipt.
 */
const TAB_MAPPING = {
  rechnung: "rechnung",
  angebot: "rechnung",
  kostenvoranschlag: "rechnung",
  gutschrift: "rechnung",
  "rechnung/angebot/gutschrift": "rechnung",
  kontoauszug: "kontoauszug",
  quittung: "quittung",
  kassenbon: "kassenbon",
  kassenbuch: "kassenbon",
  email: "email",
  mail: "email",
  newspaper: "newspaper",
  zeitungsartikel: "newspaper",
  zeitung: "newspaper",
  artikel: "newspaper",
  lohnabrechnung: "lohnabrechnung",
  gehaltsabrechnung: "lohnabrechnung",
  lohnjournal: "lohnjournal",
  lohnsteuertabelle: "lohnsteuertabelle",
  lohnsteuer: "lohnsteuertabelle",
  lieferantenbewertung: "lieferantenbewertung",
  bescheid: "bescheid",
  insolvenz: "insolvenz",
  insolvenzverfahren: "insolvenz",
  mahnung: "mahnung",
  zahlungserinnerung: "mahnung",
  "letzte-mahnung": "mahnung",
  anlagenkarte: "anlagenkarte",
  immobilien: "immobilien",
  wertpapiere: "wertpapiere",
  modellunternehmen: "modellunternehmen",
};

// ============================================================================
// ZUORDNUNG DER APPLY-FUNKTIONEN
// ============================================================================

/**
 * Maps receipt types to the name of their apply function.
 */
const APPLY_FUNCTIONS = {
  rechnung: "applyOrderData",
  kontoauszug: "applyOrderData",
  quittung: "quittungApplySVGholen",
  kassenbon: "kassenbonApplySVGholen",
  email: "applyOrderData",
  newspaper: null, // Uses a dedicated button
  lohnabrechnung: "lohnabrechnungApplySVGholen",
  lohnjournal: "journalApplySVGholen",
  lohnsteuertabelle: "lohnsteuertabelleErstellen",
  lieferantenbewertung: "lieferantenbewertungErstellen",
  bescheid: "bescheidApplySVGholen",
  insolvenz: "insolvenzApplySVGholen",
  mahnung: "mahnungApplySVGholen",
  anlagenkarte: "anlagenkarteApplySVGholen",
  immobilien: "immobilienApplySVGholen",
  wertpapiere: "wertpapiereApplySVGholen",
};

// ============================================================================
// HILFSFUNKTIONEN
// ============================================================================

/**
 * Wandelt reine englische Dezimalzahlen (Punkt) in allen als
 * `data-decimal="de"` markierten Feldern in das deutsche Kommaformat um.
 *
 * Fängt rohe URL-Werte ab, bevor die Automatik der Belegseite validiert;
 * Datumsfelder mit mehreren Punkten bleiben unverändert.
 *
 * @returns {void}
 */
function normalizeUrlDecimalFields() {
  document.querySelectorAll('[data-decimal="de"]').forEach((feld) => {
    const wert = String(feld.value ?? "").trim();
    if (/^-?\d+\.\d+$/.test(wert)) {
      feld.value = wert.replace(".", ",");
    }
  });
}

// ============================================================================
// HAUPTFUNKTIONEN
// ============================================================================

/** Schreibt einen bereinigten Wert in ein Formularfeld. */
function setFieldValue(elementId, value, type) {
  const element = document.getElementById(elementId);
  if (!element) return false;

  value = String(value).replace(/<[^>]*>/g, "");

  switch (type) {
    case "select":
      const options = [...element.options];
      const valid = options.some((o) => o.value === value);
      if (!valid) return false;
      element.value = value;
      break;
    case "input":
      element.value = value;
      break;
    case "textarea":
      element.value = value;
      break;
    case "checkbox":
      element.checked = value === "true" || value === "1";
      break;
    default:
      element.value = value;
  }

  // Die Sofortprüfung markiert nur bei echten Eingabeereignissen; nach dem
  // programmatischen Befüllen alte Markierungen/Titel hier aktualisieren.
  if (typeof belegePruefeDezimalFeld === "function") {
    belegePruefeDezimalFeld(element);
  }

  return true;
}

/** Lädt die URL-Parameter eines Belegtyps und trägt sie in die Formularfelder ein. */
function loadURLParametersForBeleg(belegType, params) {
  const config = URL_PARAM_CONFIG[belegType];
  if (!config) return;

  let setCount = 0;

  for (const [paramName, paramConfig] of Object.entries(config)) {
    if (params.has(paramName)) {
      let value = params.get(paramName).replace(/<[^>]*>/g, "");

      if (typeof cleanValueForInput === "function") {
        value = cleanValueForInput(
          value,
          paramConfig.type,
          paramConfig.elementId,
        );
      }

      if (setFieldValue(paramConfig.elementId, value, paramConfig.type)) {
        setCount++;
        console.log(`  ✓ ${paramName} = ${value}`);
        // Kassenbon-Vorlage: change feuern, damit die Artikel-2/3-Sichtbarkeit
        if (paramConfig.elementId === "svgDropdownKassenbon") {
          document
            .getElementById("svgDropdownKassenbon")
            ?.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
    } else if (paramConfig.default) {
      // Standardwert setzen, wenn kein Parameter übergeben wurde.
      setFieldValue(
        paramConfig.elementId,
        paramConfig.default,
        paramConfig.type,
      );
    }
  }

  // Immobilien: Feld-Sichtbarkeit an die gewählte Vorlage/Art anpassen.
  if (
    belegType === "immobilien" &&
    typeof immobilienFelderAnpassen === "function"
  ) {
    immobilienFelderAnpassen();
  }

  if (belegType === "email") {
    window._pendingEmailParams = {
      subject: params.has("betreff") ? params.get("betreff") : null,
      body: params.has("text") ? params.get("text") : null,
    };
  }

  // Zeitungsartikel: Vorschau aktualisieren
  if (belegType === "newspaper") {
    setTimeout(function () {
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
    }, 300);
  }

  console.log(`✓ ${setCount} Parameter für ${belegType} gesetzt`);
  return setCount > 0;
}

/** Öffnet den passenden Beleg-Reiter und markiert ihn als aktiv. */
function openTabFromURL(tabName) {
  const tabId = TAB_MAPPING[tabName] || tabName;
  if (!tabId) return false;

  const tabcontents = document.getElementsByClassName("tabcontent");
  for (let i = 0; i < tabcontents.length; i++)
    tabcontents[i].style.display = "none";
  const target = document.getElementById(tabId);
  if (!target) return false;
  target.style.display = "block";

  // Aktiven Tab-Button markieren
  const tablinks = document.getElementsByClassName("tablinks");
  for (let i = 0; i < tablinks.length; i++)
    tablinks[i].className = tablinks[i].className.replace(/\s*active/g, "");
  for (let i = 0; i < tablinks.length; i++) {
    const attr = tablinks[i].getAttribute("data-on-click") || "";
    if (attr.indexOf(tabId) !== -1) {
      tablinks[i].className += " active";
      break;
    }
  }

  // moodleDropdown ein-/ausblenden (wie openCity)
  let moodleDropdown = document.getElementById("moodleDropdown");
  if (moodleDropdown) {
    if (
      tabId === "t-konto" ||
      tabId === "buchungssatz" ||
      tabId === "vorkontierung" ||
      tabId === "einkauf" ||
      tabId === "verkauf"
    ) {
      moodleDropdown.style.display = "block";
    } else {
      moodleDropdown.style.display = "none";
    }
  }
  return true;
}

/** Führt die Apply-Funktion des Belegtyps aus und wiederholt sie bei Bedarf. */
function executeApplyFunction(belegType, retryCount = 0) {
  const functionName = APPLY_FUNCTIONS[belegType];
  if (!functionName) return false;

  if (typeof window[functionName] !== "function") {
    console.warn(`Apply-Funktion ${functionName} nicht gefunden`);
    return false;
  }

  try {
    window[functionName]();
    console.log(`✓ Apply-Funktion ${functionName} erfolgreich ausgeführt`);
    return true;
  } catch (error) {
    // Falls SVG-Elemente noch nicht existieren, retry
    if (retryCount < 3 && error.message && error.message.includes("null")) {
      console.log(`⏳ Retry ${retryCount + 1}/3 für ${functionName}...`);
      setTimeout(() => {
        executeApplyFunction(belegType, retryCount + 1);
      }, 500);
      return false;
    }

    console.error(`✗ Fehler beim Ausführen von ${functionName}:`, error);
    return false;
  }
}

/** Verarbeitet den kombinierten URL-Parameter datum und setzt Tag, Monat und Jahr. */
function processDatumParameter(params, belegType) {
  if (!params.has("datum")) return;

  const datumValue = params.get("datum");
  const parts = datumValue.split(/[.-]/);

  if (parts.length !== 3) return;

  const [tag, monat, jahr] = parts;

  // Bestimme die richtigen Element-IDs basierend auf Beleg-Typ
  let tagId, monatId, jahrId;

  switch (belegType) {
    case "rechnung":
      tagId = "tag";
      monatId = "monat";
      jahrId = "jahr";
      break;
    case "kontoauszug":
      tagId = "tagKontoauszug";
      monatId = "monatKontoauszug";
      jahrId = "jahrKontoauszug";
      break;
    case "quittung":
      tagId = "tagQuittung";
      monatId = "monatQuittung";
      jahrId = "jahrQuittung";
      break;
    case "kassenbon":
      tagId = "tagKassenbon";
      monatId = "monatKassenbon";
      jahrId = "jahrKassenbon";
      break;
    case "bescheid":
      tagId = "tagBescheid";
      monatId = "monatBescheid";
      jahrId = "jahrBescheid";
      break;
    case "mahnung":
      tagId = "tagMahnung";
      monatId = "monatMahnung";
      jahrId = "jahrMahnung";
      break;
    case "anlagenkarte":
      tagId = "tagAnlagenkarte";
      monatId = "monatAnlagenkarte";
      jahrId = "jahrAnlagenkarte";
      break;
    case "immobilien":
      tagId = "tagImmobilien";
      monatId = "monatImmobilien";
      jahrId = "jahrImmobilien";
      break;
    case "wertpapiere":
      tagId = "tagWertpapiereInput";
      monatId = "monatWertpapiereInput";
      jahrId = "jahrWertpapiere";
      break;
    default:
      return;
  }

  if (tag && tagId) setFieldValue(tagId, tag.padStart(2, "0"), "select");
  if (monat && monatId)
    setFieldValue(monatId, monat.padStart(2, "0"), "select");
  if (jahr && jahrId) setFieldValue(jahrId, jahr, "input");
}

/** Initialisiert Belegformulare anhand der URL-Parameter beim Seitenaufruf. */
function initializeURLParameters() {
  const params = new URLSearchParams(window.location.search);

  if (params.toString() === "") return;

  // 1. Bestimme den Beleg-Typ
  let belegType = null;

  for (const paramName of ["beleg", "tab", "type"]) {
    if (params.has(paramName)) {
      const value = params.get(paramName).toLowerCase().trim();
      belegType = TAB_MAPPING[value] || value;
      break;
    }
  }

  // Wenn kein Beleg-Typ angegeben, versuche zu erraten
  if (!belegType) {
    if (params.has("artikel1") || params.has("menge1")) {
      belegType = "rechnung";
    } else if (params.has("vorgang1") || params.has("kontostand_alt")) {
      belegType = "kontoauszug";
    } else if (params.has("zweck") && params.has("netto")) {
      belegType = "quittung";
    }
  }

  if (!belegType) {
    console.log("Kein gültiger Beleg-Typ gefunden");
    return;
  }

  console.log(`📋 Initialisiere Beleg: ${belegType}`);

  // Kontoauszüge werden bei Generator-Links immer in der Vorlage „Online“ geöffnet.
  if (belegType === "kontoauszug") {
    params.set("vorlage", "kontoauszug3.svg");
  }

  const tabOpened = openTabFromURL(belegType);
  if (!tabOpened) {
    console.error(`✗ Tab für ${belegType} konnte nicht geöffnet werden`);
    return;
  }

  console.log(`✓ Tab geöffnet: ${belegType}`);

  // E-Mail-Inhalte (Betreff/Text) sofort vormerken, damit sie nach der Initialisierung gesetzt werden.
  if (belegType === "email") {
    const p = new URLSearchParams(window.location.search);
    window._pendingEmailParams = {
      subject: p.has("betreff") ? p.get("betreff") : null,
      body: p.has("text") ? p.get("text") : null,
    };
  }

  setTimeout(() => {
    // 4. Parameter für diesen Beleg laden.
    const parametersSet = loadURLParametersForBeleg(belegType, params);

    if (parametersSet) {
      console.log(`✓ Parameter gesetzt für ${belegType}`);
    }

    // 5. Spezielle Datum-Parameter verarbeiten
    processDatumParameter(params, belegType);

    // Rechnungsnummer aus der URL hat Vorrang vor der Berechnung in belege.js
    // (z. B. damit Rechnung und Kontoauszug dieselbe Nummer nennen). Die Nummer
    // steckt in einem SVG-<tspan> und wird daher als Override gemerkt, bis
    // aktualisiereRechnungsnummerNachDatum() sie nach dem Template-Laden setzt.
    if (params.has("rechnungsnummer")) {
      if (typeof window.setRechnungsnummerOverride === "function") {
        window.setRechnungsnummerOverride(params.get("rechnungsnummer"));
      }
    }

    setTimeout(() => {
      const needsSVGLoad = [
        "rechnung",
        "kontoauszug",
        "email",
        "quittung",
        "kassenbon",
        "lohnjournal",
        "bescheid",
        "insolvenz",
        "mahnung",
        "anlagenkarte",
        "immobilien",
        "wertpapiere",
      ];

      if (needsSVGLoad.includes(belegType)) {
        // Zuerst die SVG-Vorlage laden, falls applySVGholen vorhanden ist.
        if (typeof window.applySVGholen === "function") {
          console.log("⏳ Lade SVG-Template...");
          window.applySVGholen();

          setTimeout(() => {
            executeApplyFunction(belegType);
          }, 1000);
        } else {
          // Kein SVG-Laden nötig; sofort anwenden.
          executeApplyFunction(belegType);
        }
      } else {
        if (parametersSet) {
          executeApplyFunction(belegType);
        }
      }
    }, 300);
  }, 500);
}

// ============================================================================
// EREIGNISLISTENER
// ============================================================================

// Initialisierung beim Seitenladen.

// Beim Laden zuerst Modellunternehmen setzen und URL-Parameter anwenden
document.addEventListener("DOMContentLoaded", () => {
  // Sicherheitsnetz gegen rohe Dezimalpunkte aus URL-Werten: nach allen
  // synchronen DOMContentLoaded-Blöcken, aber vor den 500-ms-Timern prüfen.
  setTimeout(normalizeUrlDecimalFields, 0);

  // URL-Parameter (insbesondere Selects wie lieferer/kunde) erst anwenden, nachdem
  // die Unternehmensoptionen geladen sind, sonst gehen Select-Parameter verloren.
  /** Startet die URL-Parameter-Initialisierung. */
  function runInit() {
    initializeURLParameters(); // zuerst!
  }
  if (
    typeof yamlData !== "undefined" &&
    yamlData?.length > 0 &&
    document.querySelector("select.meinUnternehmen")?.options.length > 0
  ) {
    autoSelectMyCompanyOnlyIfNeeded();
    runInit();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        autoSelectMyCompanyOnlyIfNeeded();
        runInit();
      },
      { once: true },
    );
  }
});

// Nach der Initialisierung der Belege E-Mail-Inhalte übernehmen
document.addEventListener(
  "belegeInitialisiert",
  function () {
    const p = window._pendingEmailParams;
    try {
      if (typeof loadEmailData === "function") loadEmailData();
    } catch (e) {}
    try {
      if (typeof loadCompanyDataforEmail === "function")
        loadCompanyDataforEmail();
    } catch (e) {}
    if (!p) return;
    /** Übernimmt Betreff und Text aus den URL-Parametern in die E-Mail. */
    function applyEmailContent() {
      if (p.subject) {
        const el = document.getElementById("emailSubject");
        if (el) el.textContent = p.subject;
      }
      if (p.body) {
        const el = document.getElementById("emailTextMessage");
        if (el) el.textContent = p.body;
      }
    }
    applyEmailContent();
    setTimeout(applyEmailContent, 300);
    setTimeout(applyEmailContent, 1000);
    setTimeout(function () {
      window._pendingEmailParams = null;
    }, 1100);
  },
  { once: true },
);
