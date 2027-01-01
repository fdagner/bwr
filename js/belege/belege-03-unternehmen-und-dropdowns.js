"use strict";

// ============================================================================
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
    emailLogoEntfernen();
  }
}
window.emailLogoUmschalten = emailLogoUmschalten;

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

/**
 * Resets the email template back to default values.
 *
 * @returns {Promise<void>}
 */
async function emailZuruecksetzen() {
  await emailVorlageAnwenden(false);
}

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
 * Erhöht die letzte Hausnummer in einer Straßenangabe um eins.
 */
function objektStrasseNaechsteHausnummer(strasse) {
  const text = String(strasse || "").trim();
  if (!text) return "";
  return text.replace(/(\d+)(?!.*\d)/, (treffer) =>
    String(Number(treffer) + 1),
  );
}

/**
 * Lädt die Bescheid-Daten des gewählten Unternehmens und ergänzt Objektadresse und Hausnummer.
 */
function loadBescheidData() {
  loadBelegData("bescheid", "datenBescheid");
  const selectedName = document.getElementById("datenBescheid")?.value;
  const selectedData = (yamlData || []).find(
    (item) => item?.unternehmen?.name === selectedName,
  )?.unternehmen;
  if (selectedData) {
    /** Setzt ein Eingabefeld nur dann, wenn es leer oder noch automatisch befüllt ist. */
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
// ============================================================================
// Erkennt "TT.MM.JJJJ", "TT.MM.JJ", "JJJJ-MM-TT" und (ohne Jahr) "TT.MM.".
// Die Frist beginnt einen Monat nach der (Erst-)Zulassung und wiederholt sich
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
    tag = parseInt(treffer[1], 10);
    monat = parseInt(treffer[2], 10);
    jahr = new Date().getFullYear();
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

 /**
  * Loads `mahnung` receipt data.
  *
  * @returns {void}
  */
function loadMahnungData() {
  loadBelegData("mahnung", "datenMahnung");
}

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
 * Wendet die Akzentfarbe auf die Immobilien-SVG an und wählt je nach Helligkeit die Textfarbe.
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

/**
 * Blendet je nach Immobilien-Vorlage und Grundstücksart die passenden Formularfelder ein.
 */
function immobilienFelderAnpassen() {
  const vorlage =
    document.getElementById("svgDropdownImmobilien")?.value || "";
  const kaufvertrag = vorlage === "immobilien_kaufvertrag.svg";
  const grundstueckArt =
    document.getElementById("immobilienGrundstueckArtInput")?.value ||
    "bebaut";
  /** Zeigt ein Formularfeld an oder blendet es aus. */
  const zeige = (id, sichtbar) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("hidden", !sichtbar);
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

/**
 * Liefert einmalig ein zufälliges Flurstück (Flur/Stück) für den Immobilien-Kaufvertrag.
 */
function immobilienFlurstueckWert() {
  if (!immobilienFlurstueck) {
    const flur = Math.floor(Math.random() * 998) + 1;
    const stueck = Math.floor(Math.random() * 99) + 1;
    immobilienFlurstueck = `${flur}/${stueck}`;
  }
  return immobilienFlurstueck;
}

/**
 * Liefert einmalig eine zufällige vierstellige Grundbuchblattnummer.
 */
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

/**
 * Liefert einmalig einen zufälligen Verkäufernamen mit Anschrift (ohne direkte Wiederholung).
 */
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

/**
 * Lädt die Immobilien-Daten des gewählten Unternehmens und Notariats und befüllt Vertragsfelder.
 */
function loadImmobilienData() {
  loadBelegData("immobilien", "datenImmobilien");
  const selectedName = document.getElementById("datenImmobilien")?.value;
  const selectedData = (yamlData || []).find(
    (item) => item?.unternehmen?.name === selectedName,
  )?.unternehmen;
  if (selectedData) {
    /** Setzt ein Eingabefeld nur dann, wenn es leer oder noch automatisch befüllt ist. */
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

  /** Schreibt einen Text in ein Element, falls es existiert. */
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "";
  };
  /** Befüllt Name, Anschrift und Vertretung einer Vertragspartei anhand des Feldpräfixes. */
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

 /**
  * Loads customer/supplier data for the current form.
  *
  * @returns {void}
  */
function loadCompanyData() {
  loadBelegData("kunde", "datenKunde");
  loadSupplierData();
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

  const u = selectedData.unternehmen;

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

 /**
  * Handles uploaded logo files and inserts them into the receipt SVG.
  *
  * @param {Event} event File input change event.
  * @returns {void}
  */
function loadLogo(event) {
  const svgContainer = document.getElementById("rechnungSVG");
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
