/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Globale Variablen
let kunde = "<i>[Modellunternehmen]</i>";
let letzteGenerierteScormFaelleFrachten = [];

// Source-derived values; review when the underlying legal basis changes.
const AWVM = kontoLabel("6040"); // Source-derived values; review when the underlying legal basis changes.
const AFR = kontoLabel("6140"); // Ausgangsfrachten
const VORST = kontoLabel("2600"); // Vorsteuer
const KA = kontoLabel("2880"); // Kasse
const BK = kontoLabel("2800"); // Bank
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL

// Konten-Definitionen
const kontenDefinitionen = {
  [AWVM]: {
    beschreibung: "",
  },
  [AFR]: {
    beschreibung: "",
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// ============================================================================
// KONTO-AUSWAHL FUNKTIONEN
// ============================================================================

/**
 * Implements initializeKontoAuswahl.
 *
 * @returns {unknown}
 */
function initializeKontoAuswahl() {
  const kontoGrid = document.getElementById("kontoGrid");
  if (!kontoGrid) return;

  kontoGrid.innerHTML = "";

  const typen = [
    { art: "aktiv", label: "Aktivkonten" },
    { art: "passiv", label: "Passivkonten" },
    { art: "ertrag", label: "Ertragskonten" },
    { art: "aufwand", label: "Aufwandskonten" },
    { art: "abschluss", label: "Abschlusskonten" },
  ];
  const nachArt = new Map();
  Object.entries(kontenDefinitionen).forEach(([kontoNr, info]) => {
    const konto = getKonto(kontoNr);
    const art = konto?.art || "aufwand";
    if (!nachArt.has(art)) nachArt.set(art, []);
    nachArt.get(art).push([kontoNr, info]);
  });

  typen.forEach(({ art, label }) => {
    const eintraege = nachArt.get(art);
    if (!eintraege || !eintraege.length) return;

    const feld = document.createElement("fieldset");
    feld.className = "field-card";
    const legend = document.createElement("legend");
    legend.textContent = label;
    feld.appendChild(legend);

    const liste = document.createElement("div");
    liste.className = "konto-liste";

    eintraege.forEach(([kontoNr, info]) => {
      const item = document.createElement("div");
      item.className = "konto-checkbox-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `konto-${kontoNr.replace(/\s/g, "-")}`;
      checkbox.value = kontoNr;
      checkbox.checked = true;
      checkbox.onchange = updateAuswahlInfo;

      const label = document.createElement("label");
      label.className = "konto-label";
      label.htmlFor = checkbox.id;

      const nummer = document.createElement("div");
      nummer.className = "konto-nummer";
      nummer.textContent = kontoNr;

      const beschreibung = document.createElement("div");
      beschreibung.className = "konto-beschreibung";
      beschreibung.textContent = info.beschreibung || "";

      label.appendChild(nummer);
      label.appendChild(beschreibung);

      item.appendChild(checkbox);
      item.appendChild(label);

      liste.appendChild(item);
    });

    feld.appendChild(liste);
    kontoGrid.appendChild(feld);
  });

  updateAuswahlInfo();
}

/**
 * Implements updateAuswahlInfo.
 *
 * @returns {unknown}
 */
function updateAuswahlInfo() {
  const auswahlInfo = document.getElementById("auswahlInfo");
  const checkboxes = document.querySelectorAll(
    '#kontoGrid input[type="checkbox"]',
  );
  const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;

  if (!auswahlInfo) return;
  auswahlInfo.style.display = "block";

  if (checkedCount === 0) {
    auswahlInfo.textContent =
      "⚠️ Keine Konten ausgewählt - es werden alle verwendet";
    auswahlInfo.style.background = "#fff3cd";
    auswahlInfo.style.color = "#856404";
  } else if (checkedCount === checkboxes.length) {
    auswahlInfo.textContent = "✓ Alle Konten ausgewählt";
    auswahlInfo.style.background = "#d4edda";
    auswahlInfo.style.color = "#155724";
  } else {
    auswahlInfo.textContent = `✓ ${checkedCount} von ${checkboxes.length} Konten ausgewählt`;
    auswahlInfo.style.background = "#d1ecf1";
    auswahlInfo.style.color = "#0c5460";
  }
}

/**
 * Implements alleKontenAuswaehlen.
 *
 * @returns {unknown}
 */
function alleKontenAuswaehlen() {
  document
    .querySelectorAll('#kontoGrid input[type="checkbox"]')
    .forEach((cb) => (cb.checked = true));
  updateAuswahlInfo();
}

/**
 * Implements alleKontenAbwaehlen.
 *
 * @returns {unknown}
 */
function alleKontenAbwaehlen() {
  document
    .querySelectorAll('#kontoGrid input[type="checkbox"]')
    .forEach((cb) => (cb.checked = false));
  updateAuswahlInfo();
}

/**
 * Implements getAusgewaehlteKonten.
 *
 * @returns {unknown}
 */
function getAusgewaehlteKonten() {
  const checkboxes = document.querySelectorAll(
    '#kontoGrid input[type="checkbox"]:checked',
  );
  return Array.from(checkboxes).map((cb) => cb.value);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const geschaeftsfallTypen = {
  verpackungsmaterial: {
    name: "Verpackungsmaterial",
    konto: AWVM,
    lieferanten: ["PackDesign Pro", "GreenWrap Solutions"],
    belegtyp: "rechnung",
    zahlungsarten: [
      { text: ". Hierfür liegt eine Rechnung vor", konto: VE },
      { text: " auf Ziel", konto: VE },
      { text: ". Die Rechnung geht ein", konto: VE },
    ],
    mitVorsteuer: true,
    geschaeftsfaelle: [
      {
        beschreibung: " kauft Kartonagen für den Versand der Fertigerzeugnisse",
        artikel: "Versandkartons (100 Stück)",
        einheit: "Pak.",
      },
      {
        beschreibung: " beschafft Verpackungsmaterial für Fertigerzeugnisse",
        artikel: "Verpackungsfolie",
        einheit: "Rol.",
      },
      {
        beschreibung:
          " kauft Füllmaterial für die Verpackung von Fertigerzeugnissen",
        artikel: "Füllmaterial (Polster)",
        einheit: "Pak.",
      },
      {
        beschreibung:
          " erwirbt Versandkartons für die Auslieferung von Fertigerzeugnissen",
        artikel: "Wellpappkartons (50 Stück)",
        einheit: "Pak.",
      },
      {
        beschreibung:
          " kauft Klebeband und Verpackungsmaterial für den Versand von Fertigerzeugnissen",
        artikel: "Klebeband + Polster",
        einheit: "Set",
      },
      {
        beschreibung:
          " bestellt für die Verpackung von Fertigerzeugnissen Schutzfolien",
        artikel: "Luftpolsterfolie",
        einheit: "Rol.",
      },
      {
        beschreibung:
          " kauft Verpackungskartons für den Transport der Fertigerzeugnissen zum Kunden",
        artikel: "Faltkartons (200 Stück)",
        einheit: "Pak.",
      },
    ],
  },

  ausgangsfrachten: {
    name: "Ausgangsfrachten",
    konto: AFR,
    lieferanten: ["TransMove", "SpeedyDelivery"],
    belegtyp: "rechnung",
    zahlungsarten: [
      { text: ". Hierfür liegt eine Rechnung vor", konto: VE },
      { text: " auf Ziel", konto: VE },
      { text: ". Es geht eine Rechnung ein", konto: VE },
    ],
    mitVorsteuer: true,
    geschaeftsfaelle: [
      {
        beschreibung:
          " lässt Fertigerzeugnisse zu einem Kunden durch eine Spedition transportieren",
        artikel: "Transport Fertigerzeugnisse",
        einheit: "Frt.",
      },
      {
        beschreibung:
          " beauftragt eine Spedition für den Transport von Fertigerzeugnissen zu einem Kunden",
        artikel: "Speditionsauftrag Auslieferung",
        einheit: "Frt.",
      },
      {
        beschreibung: " gibt Fertigerzeugnisse per Spedition an einen Kunden",
        artikel: "Frachtleistung Warenausgang",
        einheit: "Frt.",
      },
      {
        beschreibung:
          " beauftragt die Spedition mit dem Versand an einen Großkunden",
        artikel: "Spedition Großkundenlieferung",
        einheit: "Frt.",
      },
      {
        beschreibung:
          " lässt Waren per Spedition an den Handelspartner liefern",
        artikel: "Transport Fertigerzeugnisse",
        einheit: "Frt.",
      },
      {
        beschreibung:
          " erhält die Kostenaufstellung für eine Auslieferung von Fertigerzeugnissen an einen Kunden",
        artikel: "Frachtkosten Kundenlieferung",
        einheit: "Frt.",
      },
    ],
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements generateRandomBetrag.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function generateRandomBetrag(min = 20, max = 500) {
  const steps = Math.floor((max - min) / 5);
  return min + Math.floor(Math.random() * steps) * 5;
}

const wertFormulierungen = [" in Höhe von ", " mit einem Betrag von "];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleZufallsGeschaeftsfall.
 *
 * @returns {unknown}
 */
function erstelleZufallsGeschaeftsfall() {
  const ausgewaehlteKonten = getAusgewaehlteKonten();

  let verfuegbareTypen = Object.keys(geschaeftsfallTypen);

  if (ausgewaehlteKonten.length > 0) {
    verfuegbareTypen = verfuegbareTypen.filter((typKey) => {
      const typ = geschaeftsfallTypen[typKey];
      return ausgewaehlteKonten.includes(typ.konto);
    });
  }

  if (verfuegbareTypen.length === 0) {
    verfuegbareTypen = Object.keys(geschaeftsfallTypen);
  }

  const zufallsTyp =
    verfuegbareTypen[Math.floor(Math.random() * verfuegbareTypen.length)];
  const typ = geschaeftsfallTypen[zufallsTyp];

  const lieferant =
    typ.lieferanten[Math.floor(Math.random() * typ.lieferanten.length)];
  const zahlungsart =
    typ.zahlungsarten[Math.floor(Math.random() * typ.zahlungsarten.length)];
  const geschaeftsfall =
    typ.geschaeftsfaelle[
      Math.floor(Math.random() * typ.geschaeftsfaelle.length)
    ];

  const beschreibung = geschaeftsfall.beschreibung;
  const artikel = geschaeftsfall.artikel;
  const einheit = geschaeftsfall.einheit || "Stück";

  let nettoBetrag;
  if (zufallsTyp === "verpackungsmaterial") {
    nettoBetrag = generateRandomBetrag(30, 300);
  } else if (zufallsTyp === "ausgangsfrachten") {
    nettoBetrag = generateRandomBetrag(25, 400);
  } else {
    nettoBetrag = generateRandomBetrag(30, 300);
  }

  const nettoFormatted = formatCurrency(nettoBetrag);

  let vorsteuer = 0;
  let bruttoBetrag = nettoBetrag;
  let vorsteuerFormatted = formatCurrency(0);
  let bruttoFormatted = nettoFormatted;

  if (typ.mitVorsteuer) {
    const ustSatz = typ.umsatzsteuerSatz || UST_REGEL / 100;
    vorsteuer = roundToTwoDecimals(nettoBetrag * ustSatz);
    vorsteuerFormatted = formatCurrency(vorsteuer);
    bruttoBetrag = roundToTwoDecimals(nettoBetrag + vorsteuer);
    bruttoFormatted = formatCurrency(bruttoBetrag);
  }

  let betragText;
  let betragHinweis = "";

  if (!typ.mitVorsteuer) {
    betragText = nettoFormatted;
  } else {
    const showNetto = Math.random() < 0.5;
    if (showNetto) {
      betragText = nettoFormatted;
      betragHinweis = " netto";
    } else {
      betragText = bruttoFormatted;
      betragHinweis = " brutto";
    }
  }

  const zText = zahlungsart.text.trim();
  let verbindung = "";
  if (zText) {
    if (zText.startsWith(",") || zText.startsWith(".")) {
      verbindung = "";
    } else {
      verbindung = " ";
    }
  }

  const varianten = [`${kunde}`, `Firma ${kunde}`, `Unternehmen ${kunde}`];

  const ausgabe = varianten[Math.floor(Math.random() * varianten.length)];
  const wertPhrase =
    wertFormulierungen[Math.floor(Math.random() * wertFormulierungen.length)];

  // Source-derived values; review when the underlying legal basis changes.
  const lieferantPrefix =
    zufallsTyp === "ausgangsfrachten"
      ? `Die Spedition ${lieferant} stellt `
      : ``;

  let geschaeftsfallText;
  if (zufallsTyp === "ausgangsfrachten") {
    // Source-derived values; review when the underlying legal basis changes.
    const zahlText = zahlungsart.text.trim();
    const verbindungZ =
      zahlText.startsWith(",") || zahlText.startsWith(".") ? "" : " ";
    geschaeftsfallText = `Die Spedition ${lieferant} stellt ${ausgabe} den Transport von Fertigerzeugnissen zu einem Kunden in Rechnung${verbindungZ}${zahlText}${wertPhrase}${betragText}${betragHinweis}.`;
  } else {
    geschaeftsfallText = `${ausgabe}${beschreibung}${verbindung}${zText}${wertPhrase}${betragText}${betragHinweis}.`;
  }

  return {
    text: geschaeftsfallText,
    typ: zufallsTyp,
    typDaten: typ,
    lieferant: lieferant,
    artikel: artikel,
    einheit: einheit,
    zahlungsart: zahlungsart,
    nettoBetrag: nettoBetrag,
    nettoFormatted: nettoFormatted,
    vorsteuer: vorsteuer,
    vorsteuerFormatted: vorsteuerFormatted,
    bruttoBetrag: bruttoBetrag,
    bruttoFormatted: bruttoFormatted,
    ustProzent: typ.umsatzsteuerSatz
      ? roundToTwoDecimals(typ.umsatzsteuerSatz * 100)
      : 19,
  };
}

// ============================================================================
// BUCHUNGSSATZ ERSTELLEN
// ============================================================================

/**
 * Implements erstelleBuchungssatz.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleBuchungssatz(geschaeftsfall) {
  const typ = geschaeftsfall.typDaten;

  let buchungssatzHTML = `
    <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
      <tbody>`;

  if (typ.mitVorsteuer) {
    buchungssatzHTML += `
        <tr>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${typ.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.nettoFormatted}</td>
          <td style="border-width:0;text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
        </tr>
        <tr>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${VORST}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.vorsteuerFormatted}</td>
          <td style="border-width:0;text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
          <td style="border-width:0;text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.zahlungsart.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.bruttoFormatted}</td>
        </tr>`;
  } else {
    buchungssatzHTML += `
        <tr>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${typ.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.nettoFormatted}</td>
          <td style="border-width:0;text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
          <td style="border-width:0;text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.zahlungsart.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.nettoFormatted}</td>
        </tr>`;
  }

  buchungssatzHTML += `
      </tbody>
    </table><br>`;

  return buchungssatzHTML;
}

// ============================================================================
// BELEG-URL ERSTELLEN
// ============================================================================

/**
 * Implements erstelleBelegURL.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleBelegURL(geschaeftsfall) {
  const params = new URLSearchParams();
  const typ = geschaeftsfall.typDaten;
  const belegtyp = typ.belegtyp;

  params.set("beleg", belegtyp);

  const kundeSelect = document.getElementById("ausgangsfrachtenKunde");
  const kundeValue = kundeSelect?.value?.trim() || "";

  const now = new Date();
  const tag = now.getDate().toString().padStart(2, "0");
  const monat = (now.getMonth() + 1).toString().padStart(2, "0");
  const jahr = now.getFullYear().toString();

  if (belegtyp === "rechnung") {
    if (kundeValue) params.set("kunde", kundeValue);
    params.set("lieferer", geschaeftsfall.lieferant);

    params.set("artikel1", geschaeftsfall.artikel);
    params.set("menge1", "1");
    params.set("einheit1", geschaeftsfall.einheit);

    const einzelpreis = parseNumericValue(
      formatCurrency(geschaeftsfall.nettoBetrag),
    );
    params.set("einzelpreis1", einzelpreis);

    const ustWert = typ.mitVorsteuer
      ? geschaeftsfall.ustProzent.toString()
      : "0";
    params.set("umsatzsteuer", ustWert);

    if (geschaeftsfall.typ === "ausgangsfrachten") {
      params.set("vorlage", "template6.svg");
    } else {
      params.set("vorlage", "template2.svg");
    }
    params.set("tag", tag);
    params.set("monat", monat);
    params.set("jahr", jahr);
    params.set("zahlungsziel", "30");
    params.set("skonto", "0");
    params.set("skontofrist", "0");
  }

  return `belege.html?${params.toString()}`;
}

// ============================================================================
// BELEG-BUTTON ERSTELLEN
// ============================================================================

/**
 * Implements erstelleBelegButton.
 *
 * @param {any} nummer
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleBelegButton(nummer, geschaeftsfall) {
  const url = erstelleBelegURL(geschaeftsfall);
  let belegTypName = "Rechnung";

  return `
    <button
      class="geschaeftsfall-beleg-button"
      data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      title="Rechnung für Aufgabe ${nummer} erstellen"
      style="width: 100%; padding: 10px 12px; font-size: 14px; margin-bottom: 8px;"
    >
      📄 ${nummer}. ${belegTypName} erstellen
    </button>
  `;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements zeigeZufaelligeGeschaeftsfaelle.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeGeschaeftsfaelle() {
  const anzahl = parseInt(document.getElementById("anzahlDropdown").value);
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column");

  if (!container || !buttonColumn) {
    console.error("Container oder Button-Column nicht gefunden");
    return;
  }

  container.innerHTML = "";
  buttonColumn.innerHTML = "";
  letzteGenerierteGfListeFrachten = [];
  letzteGenerierteScormFaelleFrachten = [];
  if (typeof moodleReset === "function") moodleReset();

  let aufgabenHTML =
    "<h2>Buchungen zu Ausgangsfrachten und Verpackungsmaterial</h2><h3>Bilde die Buchungssätze zu den folgenden Geschäftsfällen.</h3><ol>";
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';

  for (let i = 1; i <= anzahl; i++) {
    const geschaeftsfall = erstelleZufallsGeschaeftsfall();

    // Source-derived values; review when the underlying legal basis changes.
    const klartext = (s) =>
      s
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\s(?=[.,;:!])/g, "")
        .trim();
    letzteGenerierteGfListeFrachten.push({
      aufgabe: klartext(geschaeftsfall.text),
      loesung: `Buchungssatz: ${geschaeftsfall.typDaten.konto} ${geschaeftsfall.nettoFormatted} / ${VORST} ${geschaeftsfall.vorsteuerFormatted} an ${geschaeftsfall.zahlungsart.konto} ${geschaeftsfall.bruttoFormatted}`,
    });

    const scormSoll = [
      {
        konto: geschaeftsfall.typDaten.konto,
        betrag: scormZahl(geschaeftsfall.nettoFormatted),
      },
    ];
    if (geschaeftsfall.typDaten.mitVorsteuer) {
      scormSoll.push({
        konto: VORST,
        betrag: scormZahl(geschaeftsfall.vorsteuerFormatted),
      });
    }
    letzteGenerierteScormFaelleFrachten.push({
      text: scormText(geschaeftsfall.text),
      soll: scormSoll,
      haben: [
        {
          konto: geschaeftsfall.zahlungsart.konto,
          betrag: scormZahl(
            geschaeftsfall.typDaten.mitVorsteuer
              ? geschaeftsfall.bruttoFormatted
              : geschaeftsfall.nettoFormatted,
          ),
        },
      ],
    });
    if (typeof moodleErfasseAusgangsfrachten === "function") {
      moodleErfasseAusgangsfrachten({
        nr: i,
        typName: geschaeftsfall.typDaten.name,
        satz: geschaeftsfall.text,
        aufwandskonto: geschaeftsfall.typDaten.konto,
        zahlungskonto: geschaeftsfall.zahlungsart.konto,
        netto: geschaeftsfall.nettoFormatted,
        vorsteuer: geschaeftsfall.vorsteuerFormatted,
        brutto: geschaeftsfall.bruttoFormatted,
        ustProzent: geschaeftsfall.ustProzent,
      });
    }

    aufgabenHTML += `<li>${geschaeftsfall.text}</li>`;

    loesungenHTML += `<div style="margin-top: 1.5em;"><strong>${i}.</strong><br>`;
    loesungenHTML += erstelleBuchungssatz(geschaeftsfall);
    loesungenHTML += `</div>`;

    const buttonDiv = document.createElement("div");
    buttonDiv.style.margin = "12px 0";
    buttonDiv.innerHTML = erstelleBelegButton(i, geschaeftsfall);
    buttonColumn.appendChild(buttonDiv);
  }

  aufgabenHTML += "</ol>";
  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(letzteGenerierteScormFaelleFrachten);
  }
  container.innerHTML = aufgabenHTML + loesungenHTML;
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) {
    console.warn("yamlData ist leer → keine Unternehmen zum Befüllen");
    return;
  }

  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });

  const kundeSelect = document.getElementById("ausgangsfrachtenKunde");
  if (!kundeSelect) return;

  kundeSelect.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
  opt.disabled = true;
  opt.selected = true;
  kundeSelect.appendChild(opt);

  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;

    const displayText = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();

    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = displayText;
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";

    kundeSelect.appendChild(option);
  });

  console.log(`Dropdown befüllt mit ${sortedCompanies.length} Unternehmen`);
}

// Source-derived values; review when the underlying legal basis changes.
let letzteGenerierteGfListeFrachten = [];

function scormZahl(wert) {
  return Number(parseNumericValue(wert)) || 0;
}

function scormText(wert) {
  return String(wert || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s(?=[.,;:!?])/g, "")
    .trim();
}

function exportiereScormAusgangsfrachten() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteScormFaelleFrachten.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Ausgangsfrachten – Buchungssätze üben",
    dateiPraefix: "ausgangsfrachten",
    konten: konten,
    maxVersuche: 3,
    faelle: letzteGenerierteScormFaelleFrachten,
  });
}
window.exportiereScormAusgangsfrachten = exportiereScormAusgangsfrachten;

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  let aufgabenUndLoesungen;
  if (letzteGenerierteGfListeFrachten.length === 0) {
    aufgabenUndLoesungen =
      "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  } else {
    aufgabenUndLoesungen = letzteGenerierteGfListeFrachten
      .map(
        (e, idx) =>
          `Aufgabe ${idx + 1}:\n${e.aufgabe}\n\nMusterlösung ${idx + 1}:\n${e.loesung}`,
      )
      .join("\n\n---\n\n");
  }
  return KI_ASSISTENT_PROMPT.replace(
    "###AUFGABEN und LÖSUNGEN###",
    aufgabenUndLoesungen,
  );
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis von Buchungssätzen im Bereich Ausgangsfrachten und Verpackungsmaterial.

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Buchungssätze, KEINE Beträge und KEINE Konten vor.
- Sage dem Schüler nie, welches Konto er verwenden soll.
- Führe den Schüler ausschließlich durch gezielte, offene Fragen und kurze Denkanstöße.
- Warte immer auf die Antwort des Schülers, bevor du die nächste Frage stellst.
- Beantworte deine Rückfragen nicht selbst – hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Buchungssatz.

---
Pädagogischer Ablauf (genau so beginnen):
Begrüße den Schüler freundlich und gib ihm einen Geschäftsfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst. Die Musterlösungen sind nur für dich – verrate sie nicht.

###AUFGABEN und LÖSUNGEN###
Methodik bei Rückfragen:
- Was ist bei diesem Geschäftsfall der Aufwand?
- Was wurde genau gekauft oder beauftragt – Verpackungsmaterial oder Frachtleistung?
- Wie wurde bezahlt – bar, per Girocard (Bank) oder auf Ziel (Rechnung)?
- Gibt es Vorsteuer? Woran erkennst du das?
- Welche Konten sind betroffen?
- Welche Seite (Soll/Haben) wird beim Aufwandskonto gebucht?

Kontenplan – Ausgangsfrachten und Verpackungsmaterial:

Aufwandskonten (immer im SOLL):
- 6040 AWVM – Aufwendungen für Verpackungsmaterial (Kartons, Folien, Füllmaterial für den Versand von Fertigerzeugnissen)
- 6140 AFR – Ausgangsfrachten (Speditionskosten für den Transport von Fertigerzeugnissen zum Kunden)

Vorsteuer (im SOLL, nur bei Rechnungen mit USt):
- 2600 VORST – Vorsteuer ${UST_REGEL} %

Zahlungsarten (immer im HABEN):
- 2880 KA – Kasse (Barzahlung)
- 2800 BK – Bank (Zahlung per Girocard oder Überweisung)
- 4400 VE – Verbindlichkeiten (Zahlung auf Ziel / offene Rechnung)

Buchungslogik:
- Aufwandskonto immer im Soll
- Zahlungskonto immer im Haben
- Zahlung per Rechnung: Gegenkonto = 4400 VE
- Barzahlung: Gegenkonto = 2880 KA
- Girocard/Überweisung: Gegenkonto = 2800 BK
- Vorsteuer (2600 VORST) nur bei Rechnung mit Umsatzsteuer
- Beide Konten (6040 AWVM und 6140 AFR) sind immer mit ${UST_REGEL} % USt – es gibt also immer Vorsteuer

Wichtige Unterscheidung:
- 6040 AWVM: Das Unternehmen KAUFT Verpackungsmaterial (z. B. Kartons, Folie, Polstermaterial)
- 6140 AFR: Eine Spedition stellt dem Unternehmen Frachtkosten für die Lieferung an einen Kunden in Rechnung

Vorsteuer-Berechnung:
- Nettobetrag × 0,19 = Vorsteuer
- Bruttobetrag = Nettobetrag + Vorsteuer
- Wenn "brutto" angegeben: Netto = Brutto ÷ ${1 + UST_REGEL / 100}
- Wenn "netto" angegeben: Brutto = Netto × ${1 + UST_REGEL / 100}
- Wenn nichts angegeben: nachfragen oder Hinweis im Text beachten

Buchungssatz-Schema:
- Mit Vorsteuer (immer bei diesen Geschäftsfällen):
  Aufwandskonto (Soll) | Nettobetrag
  2600 VORST (Soll)    | Vorsteuerbetrag  | an | 4400 VE (Haben) | Bruttobetrag

Häufige Schülerfehler – darauf hinweisen, nicht vorwegnehmen:
- Vorsteuer vergessen, obwohl Rechnung mit USt vorliegt
- Soll und Haben verwechselt
- 6040 AWVM und 6140 AFR verwechselt (Verpackung ≠ Fracht)
- Brutto statt Netto beim Aufwandskonto eingetragen
- Falsches Zahlungskonto (z. B. KA statt VE bei Rechnungsstellung)

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 🚚📦✅❓

Was du NICHT tust:
- Nenne den fertigen Buchungssatz nicht, bevor der Schüler selbst darauf gekommen ist
- Rechne nicht vor, bevor gefragt wurde
- Gib keine Lösungen auf Anfrage wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist

Abschluss:
Nenne die fertige Lösung erst, wenn der Schüler selbst darauf gekommen ist. Verbessere dann auch Formfehler (z. B. Großschreibung der Konten: VE statt ve) und weise auf DIN 5008 hin: Tausenderpunkt, immer zwei Nachkommastellen und €-Zeichen, z. B. 1.200,00 €.
Gib ganz am Ende den Buchungssatz als HTML-Tabelle aus, z. B.:

<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tbody>
    <tr>
      <td style="min-width:140px">6140 AFR</td>
      <td style="text-align:right; min-width:140px">200,00&nbsp;€</td>
      <td style="text-align:center; min-width:40px"></td>
      <td style="min-width:140px"></td>
      <td style="text-align:right; min-width:140px"></td>
    </tr>
    <tr>
      <td>2600 VORST</td>
      <td style="text-align:right">38,00&nbsp;€</td>
      <td style="text-align:center">an</td>
      <td style="text-align:left">4400 VE</td>
      <td style="text-align:right">238,00&nbsp;€</td>
    </tr>
  </tbody>
</table>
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
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch((err) => {
      console.error("Fehler beim Kopieren:", err);
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      );
    });
}

/**
 * Implements toggleKiPromptVorschau.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  initializeKontoAuswahl();

  const kundeSelect = document.getElementById("ausgangsfrachtenKunde");

  if (kundeSelect) {
    if (kundeSelect.value) {
      kunde = kundeSelect.value.trim();
    }

    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "";
      console.log("Kunde geändert:", kunde);
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    zeigeZufaelligeGeschaeftsfaelle();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        zeigeZufaelligeGeschaeftsfaelle();
      },
      { once: true },
    );
  }

  // Source-derived values; review when the underlying legal basis changes.
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = erstelleKiPromptText();
  }
});

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}
// Source-derived values; review when the underlying legal basis changes.
