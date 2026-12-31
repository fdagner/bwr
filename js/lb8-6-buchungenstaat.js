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
let letzteGenerierteGeschaeftsfaelle = [];
let letzteGenerierteScormFaelleStaat = [];

// Source-derived values; review when the underlying legal basis changes.
const GRST = kontoLabel("7020"); // Grundsteuer
const GWST = kontoLabel("7000"); // Gewerbesteuer
const KFZST = kontoLabel("7030"); // KFZ-Steuer
const GEB = kontoLabel("6730"); // Source-derived values; review when the underlying legal basis changes.
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const BK = kontoLabel("2800"); // Bank

// Konten-Definitionen
const kontenDefinitionen = {
  [GRST]: {
    beschreibung: "Grundsteuer",
  },
  [GWST]: {
    beschreibung: "Gewerbesteuer",
  },
  [KFZST]: {
    beschreibung: "KFZ-Steuer",
  },
  [GEB]: {
    beschreibung: "Gebühren",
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
  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  grundsteuer: {
    name: "Grundsteuer",
    konto: GRST,
    behoerden: ["Stadtsteueramt", "Stadtkasse", "Gemeindekasse"],
    belegtyp: "bescheid",
    bescheidArt: "bescheid1.svg", // Source-derived values; review when the underlying legal basis changes.
    zahlungsarten: [
      { text: " geht ein ", konto: VE },
      { text: " liegt vor ", konto: VE },
    ],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      {
        beschreibung:
          "Der Bescheid für die Grundsteuer für das Betriebsgrundstück ",
      },
      { beschreibung: "Die Grundsteuerbescheid für das Betriebsgelände " },
    ],
    betragsbereich: { min: 200, max: 1500 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  gewerbesteuer: {
    name: "Gewerbesteuer",
    konto: GWST,
    behoerden: [
      "Stadtsteueramt",
      "Gewerbesteueramt",
      "Stadtkasse",
      "Gemeindekasse",
    ],
    belegtyp: "bescheid",
    bescheidArt: null, // Source-derived values; review when the underlying legal basis changes.
    zahlungsarten: [
      { text: " geht ein ", konto: VE },
      { text: " liegt vor ", konto: VE },
    ],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      { beschreibung: " Der Gewerbesteuerbescheid " },
      { beschreibung: " Der Bescheid für die Gewerbesteuervorauszahlung " },
      { beschreibung: " Der jährliche Gewerbesteuerbescheid " },
    ],
    betragsbereich: { min: 5000, max: 50000 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  kfzsteuer: {
    name: "KFZ-Steuer",
    konto: KFZST,
    behoerden: ["Hauptzollamt", "Zollamt"],
    belegtyp: "kontoauszug",
    kfzBescheid: true, // Source-derived values; review when the underlying legal basis changes.
    bescheidArt: null,
    zahlungsarten: [
      { text: " per Lastschrift abgebucht ", konto: BK },
      { text: " per Lastschrift vom Bankkonto eingezogen ", konto: BK },
    ],
    wertFormulierungen: [" in Höhe von ", " mit einem Betrag von "],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      { beschreibung: " Die KFZ-Steuer für den Firmenwagen wird " },
      { beschreibung: " Die KFZ-Steuer für das Betriebsfahrzeug wird " },
      { beschreibung: " Die KFZ-Steuer für einen Lieferwagen wird " },
    ],
    betragsbereich: { min: 80, max: 600 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  gebuehren_abfall: {
    name: "Abfallgebühren",
    konto: GEB,
    behoerden: [
      "Stadtentsorgung",
      "AWM",
      "Abfallwirtschaftsbetrieb",
      "Kreisbauhof",
    ],
    belegtyp: "bescheid",
    bescheidArt: "bescheid2.svg", // Source-derived values; review when the underlying legal basis changes.
    bescheidBezeichnung: "Abfallentsorgungsgebühren",
    zahlungsarten: [
      { text: " liegt vor ", konto: VE },
      { text: " geht ein ", konto: VE },
    ],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      { beschreibung: " Der Abfallgebührenbescheid für das Betriebsgelände " },
      { beschreibung: " Ein Bescheid für Abfallgebühren " },
      { beschreibung: " Der Bescheid zu den Müllabfuhrgebühren" },
    ],
    betragsbereich: { min: 150, max: 800 },
  },

  gebuehren_abwasser: {
    name: "Abwassergebühren",
    konto: GEB,
    behoerden: [
      "Stadtentwässerung",
      "Abwasserzweckverband",
      "Kommunalbetriebe",
      "Klärwerk",
    ],
    belegtyp: "bescheid",
    bescheidArt: "bescheid3.svg", // Source-derived values; review when the underlying legal basis changes.
    bescheidBezeichnung: "Abwassergebühren",
    zahlungsarten: [
      { text: " liegt vor ", konto: VE },
      { text: " geht ein ", konto: VE },
    ],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      {
        beschreibung: " Ein Abwassergebührenbescheid für das Betriebsgelände ",
      },
      { beschreibung: " Der Bescheid für die Abwassergebühren " },
      { beschreibung: " Der Bescheid der Kanal- und Abwassergebühren " },
    ],
    betragsbereich: { min: 100, max: 600 },
  },

  gebuehren_sonstige: {
    name: "Sonstige Gebühren (Gewerbeamt, Verwaltung)",
    konto: GEB,
    behoerden: [
      "Gewerbeamt",
      "Landratsamt",
      "Ordnungsamt",
      "Gemeindeverwaltung",
    ],
    belegtyp: "bescheid",
    bescheidArt: null, // Source-derived values; review when the underlying legal basis changes.
    zahlungsarten: [
      { text: " liegt vor ", konto: VE },
      { text: " geht ein ", konto: VE },
    ],
    mitVorsteuer: false,
    geschaeftsfaelle: [
      {
        beschreibung:
          " Ein Gebührenbescheid für die Anmeldung einer Sondernutzung ",
      },
      {
        beschreibung:
          " Ein Bescheid für Verwaltungsgebühren für die Einrichtung einer Halteverbotszone ",
      },
    ],
    betragsbereich: { min: 50, max: 500 },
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
function generateRandomBetrag(min = 100, max = 1000) {
  const steps = Math.floor((max - min) / 5);
  return min + Math.floor(Math.random() * steps) * 5;
}

const wertFormulierungen = [
  " in Höhe von ",
  " mit einem Betrag von ",
  " über ",
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements erstelleZufallsGeschaeftsfall.
 *
 * @returns {unknown}
 */
function erstelleZufallsGeschaeftsfall() {
  // Source-derived values; review when the underlying legal basis changes.
  const ausgewaehlteKonten = getAusgewaehlteKonten();

  // Source-derived values; review when the underlying legal basis changes.
  let verfuegbareTypen = Object.keys(geschaeftsfallTypen);
  if (ausgewaehlteKonten.length > 0) {
    verfuegbareTypen = verfuegbareTypen.filter((typKey) =>
      ausgewaehlteKonten.includes(geschaeftsfallTypen[typKey].konto),
    );
  }
  if (verfuegbareTypen.length === 0) {
    verfuegbareTypen = Object.keys(geschaeftsfallTypen);
  }

  const zufallsTyp =
    verfuegbareTypen[Math.floor(Math.random() * verfuegbareTypen.length)];
  const typ = geschaeftsfallTypen[zufallsTyp];

  const behoerde =
    typ.behoerden[Math.floor(Math.random() * typ.behoerden.length)];
  const zahlungsart =
    typ.zahlungsarten[Math.floor(Math.random() * typ.zahlungsarten.length)];
  const geschaeftsfall =
    typ.geschaeftsfaelle[
      Math.floor(Math.random() * typ.geschaeftsfaelle.length)
    ];

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const grundsteuerHebesaetze = [300, 350, 400, 450, 500, 550, 600];
  let extraDaten = {};

  if (zufallsTyp === "grundsteuer") {
    const hebesatz =
      grundsteuerHebesaetze[
        Math.floor(Math.random() * grundsteuerHebesaetze.length)
      ];
    // Source-derived values; review when the underlying legal basis changes.
    const messbetraege = [
      50, 80, 100, 120, 150, 180, 200, 250, 400, 500, 750, 800, 1000,
    ];
    const messbetrag =
      messbetraege[Math.floor(Math.random() * messbetraege.length)];
    // Source-derived values; review when the underlying legal basis changes.
    const jahresbetrag = Math.round(messbetrag * hebesatz) / 100;
    // Source-derived values; review when the underlying legal basis changes.
    const quartalsbetrag = Math.round(jahresbetrag * 100) / 100;
    extraDaten = {
      messbetrag,
      hebesatz,
      jahresbetrag,
      berechneterBetrag: quartalsbetrag,
    };
  }

  const { min, max } = typ.betragsbereich;
  const betrag =
    zufallsTyp === "grundsteuer" && extraDaten.berechneterBetrag
      ? extraDaten.berechneterBetrag
      : generateRandomBetrag(min, max);

  const betragFormatted = formatCurrency(betrag);

  const varianten = [
    `bei ${kunde}`,
    `im Unternehmen ${kunde}`,
    `der Firma ${kunde}`,
  ];
  const ausgabe = varianten[Math.floor(Math.random() * varianten.length)];

  const wertListe = typ.wertFormulierungen || wertFormulierungen;
  const wertPhrase = wertListe[Math.floor(Math.random() * wertListe.length)];

  const zText = zahlungsart.text.trim();
  let verbindung = "";
  if (zText && !zText.startsWith(",") && !zText.startsWith(".")) {
    verbindung = " ";
  }

  let geschaeftsfallText;
  if (typ.belegtyp === "kontoauszug") {
    // Source-derived values; review when the underlying legal basis changes.
    geschaeftsfallText = `${geschaeftsfall.beschreibung.trim()} ${ausgabe} ${zText}${wertPhrase}${betragFormatted}.`;
  } else {
    geschaeftsfallText = `${geschaeftsfall.beschreibung}${ausgabe}${verbindung}${zText}${wertPhrase}${betragFormatted}.`;
  }
  return {
    text: geschaeftsfallText,
    typ: zufallsTyp,
    typDaten: typ,
    behoerde: behoerde,
    zahlungsart: zahlungsart,
    betrag: betrag,
    betragFormatted: betragFormatted,
    extraDaten: extraDaten,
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

  // Source-derived values; review when the underlying legal basis changes.
  const buchungssatzHTML = `
    <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
      <tbody>
        <tr>
          <td style="border-width:0;white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${typ.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.betragFormatted}</td>
          <td style="border-width:0;text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
          <td style="border-width:0;text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.zahlungsart.konto}</td>
          <td style="border-width:0;text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${geschaeftsfall.betragFormatted}</td>
        </tr>
      </tbody>
    </table><br>`;

  return buchungssatzHTML;
}

/**
 * Implements erstellePlainBuchungssatz.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstellePlainBuchungssatz(geschaeftsfall) {
  const typ = geschaeftsfall.typDaten;

  // Source-derived values; review when the underlying legal basis changes.
  const buchungssatzPlain = `${typ.konto} an ${geschaeftsfall.zahlungsart.konto} ${geschaeftsfall.betragFormatted}`;

  return buchungssatzPlain;
}

/**
 * Implements erstelleKontoauszugURL.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleKontoauszugURL(geschaeftsfall) {
  const params = new URLSearchParams();
  params.set("beleg", "kontoauszug");

  const now = new Date();
  const tag = now.getDate().toString().padStart(2, "0");
  const monat = (now.getMonth() + 1).toString().padStart(2, "0");
  const jahr = now.getFullYear().toString();
  params.set("tag", tag);
  params.set("monat", monat);
  params.set("jahr", jahr);

  // Source-derived values; review when the underlying legal basis changes.
  const kundeValue = document.getElementById("staatKunde")?.value?.trim() || "";
  if (kundeValue) params.set("kontoinhaber", kundeValue);

  // Source-derived values; review when the underlying legal basis changes.
  params.set("vorgang1", `Lastschrift ${geschaeftsfall.behoerde} KFZ-Steuer`);

  // Source-derived values; review when the underlying legal basis changes.
  const betrag = geschaeftsfall.betragFormatted.replace(/[€\s]/g, "").trim();
  params.set("wertstellung1", `-${betrag}`);
  // Beleg-Daten
  params.set("nummer", String(Math.floor(Math.random() * 90) + 10));
  const kontostandAlt = generateRandomBetrag(3000, 20000);
  params.set(
    "kontostand_alt",
    kontostandAlt.toLocaleString("de-DE", { minimumFractionDigits: 2 }),
  );

  return `belege.html?${params.toString()}`;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements erstelleKfzBescheidURL.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleKfzBescheidURL(geschaeftsfall) {
  const params = new URLSearchParams();
  params.set("beleg", "bescheid");
  params.set("art", "bescheid4.svg");

  // Source-derived values; review when the underlying legal basis changes.
  const fahrzeuge = ["Pkw", "Lkw", "Transporter", "Lieferwagen"];
  params.set(
    "fahrzeug",
    fahrzeuge[Math.floor(Math.random() * fahrzeuge.length)],
  );

  // Source-derived values; review when the underlying legal basis changes.
  const jahr = new Date().getFullYear();
  const tag = String(Math.floor(Math.random() * 31) + 1).padStart(2, "0");
  params.set("zulassung", `${tag}.01.${jahr}`);

  // Source-derived values; review when the underlying legal basis changes.
  const betrag = geschaeftsfall.betragFormatted.replace(/[€\s]/g, "").trim();
  params.set("betrag", betrag);

  // Company
  const kundeValue = document.getElementById("staatKunde")?.value?.trim() || "";
  if (kundeValue) params.set("unternehmen", kundeValue);

  return `belege.html?${params.toString()}`;
}

// ============================================================================
// BELEG-URL ERSTELLEN
// Source-derived values; review when the underlying legal basis changes.
//   tag, monat, jahr
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements erstelleBelegURL.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleBelegURL(geschaeftsfall) {
  const typ = geschaeftsfall.typDaten;
  if (typ.belegtyp === "kontoauszug")
    return erstelleKontoauszugURL(geschaeftsfall);

  // Source-derived values; review when the underlying legal basis changes.
  if (!typ.bescheidArt) return null;

  const params = new URLSearchParams();
  params.set("beleg", "bescheid");
  params.set("art", typ.bescheidArt);

  // Datum
  const now = new Date();
  params.set("tag", now.getDate().toString().padStart(2, "0"));
  params.set("monat", (now.getMonth() + 1).toString().padStart(2, "0"));
  params.set("jahr", now.getFullYear().toString());

  // Company
  const kundeSelect = document.getElementById("staatKunde");
  const kundeValue = kundeSelect?.value?.trim() || "";
  if (kundeValue) params.set("unternehmen", kundeValue);

  // Art-spezifische Parameter
  if (typ.bescheidArt === "bescheid1.svg") {
    const extra = geschaeftsfall.extraDaten || {};
    params.set("messbetrag", (extra.messbetrag || "").toString());
    params.set("hebesatz", (extra.hebesatz || "").toString());
  }

  if (typ.bescheidArt === "Gewerbesteuer") {
    // Source-derived values; review when the underlying legal basis changes.
    const hebesatz = 400;
    const messbetrag = Math.round(geschaeftsfall.betrag / (hebesatz / 100));
    params.set("messbetrag", messbetrag.toString());
    params.set("hebesatz", hebesatz.toString());
  }

  if (
    typ.bescheidArt === "Abwasser" ||
    typ.bescheidArt === "Abfallentsorgung"
  ) {
    params.set(
      "abfallgebuehr",
      parseNumericValue(geschaeftsfall.betragFormatted),
    );
    // Source-derived values; review when the underlying legal basis changes.
    params.set("abfallbezeichnung", typ.bescheidBezeichnung || typ.bescheidArt);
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
  const typ = geschaeftsfall.typDaten;

  // Source-derived values; review when the underlying legal basis changes.
  if (!url) {
    return `
      <div
        style="width:100%; padding:10px 12px; font-size:13px; margin-bottom:8px;
               color:#999; border:1px dashed #ccc; border-radius:4px; text-align:center;"
        title="Für diesen Geschäftsfalltyp ist kein Bescheid verfügbar"
      >
        ${nummer}. Noch kein Bescheid verfügbar
      </div>`;
  }

  const belegTypName =
    typ.belegtyp === "kontoauszug"
      ? "Kontoauszug"
      : "Bescheid";

  const urlAttribut = url.replace(/"/g, "&quot;");
  let html = `
    <button
      class="geschaeftsfall-beleg-button"
      data-url="${urlAttribut}"
      data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      title="${belegTypName} für Aufgabe ${nummer} erstellen"
      style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;"
    >
      📄 ${nummer}. ${belegTypName} erstellen
    </button>`;

  // Source-derived values; review when the underlying legal basis changes.
  if (typ.kfzBescheid) {
    const bescheidUrl = erstelleKfzBescheidURL(geschaeftsfall).replace(
      /"/g,
      "&quot;",
    );
    html += `
    <button
      class="geschaeftsfall-beleg-button"
      data-url="${bescheidUrl}"
      data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      title="Bescheid Kraftfahrzeugsteuer für Aufgabe ${nummer} erstellen"
      style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;"
    >
      📄 ${nummer}. Bescheid Kfz-Steuer erstellen
    </button>`;
  }

  return html;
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
  if (typeof moodleReset === "function") moodleReset();

  const testGf = erstelleZufallsGeschaeftsfall();
  if (!testGf) {
    container.innerHTML = `
      <div style="padding: 14px 16px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 5px; color: #856404; margin-top: 16px;">
        ⚠️ <strong>Keine passenden Geschäftsfälle verfügbar.</strong><br>
        Die gewählte Kombination aus Optionen und Konten ergibt keine gültigen Aufgaben.
        Bitte wählen Sie weitere Konten aus oder aktivieren Sie mehr Optionen.
      </div>`;
    return;
  }

  let aufgabenHTML = "<h2>Aufgaben</h2><ol>";
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';

  letzteGenerierteGeschaeftsfaelle = [testGf];
  for (let i = 1; i < anzahl; i++) {
    const gf = erstelleZufallsGeschaeftsfall();
    if (gf) letzteGenerierteGeschaeftsfaelle.push(gf);
  }
  const geschaeftsfaelle = letzteGenerierteGeschaeftsfaelle;
  letzteGenerierteScormFaelleStaat = geschaeftsfaelle.map((gf) => ({
    text: scormText(gf.text),
    soll: [
      { konto: gf.typDaten.konto, betrag: scormZahl(gf.betragFormatted) },
    ],
    haben: [
      {
        konto: gf.zahlungsart.konto,
        betrag: scormZahl(gf.betragFormatted),
      },
    ],
  }));
  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(letzteGenerierteScormFaelleStaat);
  }

  geschaeftsfaelle.forEach((gf, idx) => {
    const i = idx + 1;
    if (typeof moodleErfasseStaat === "function") {
      moodleErfasseStaat({
        nr: i,
        typName: gf.typDaten.name,
        satz: gf.text,
        aufwandskonto: gf.typDaten.konto,
        zahlungskonto: gf.zahlungsart.konto,
        betrag: gf.betragFormatted,
        messbetrag: gf.extraDaten?.messbetrag,
        hebesatz: gf.extraDaten?.hebesatz,
      });
    }
    aufgabenHTML += `<li>${gf.text}</li>`;
    loesungenHTML += `<div style="margin-top: 1.5em;"><strong>${i}.</strong><br>${erstelleBuchungssatz(gf)}</div>`;

    const buttonHTML = erstelleBelegButton(i, gf);
    const div = document.createElement("div");
    div.style.margin = "12px 0";
    div.innerHTML = buttonHTML;
    buttonColumn.appendChild(div);
  });

  aufgabenHTML += "</ol>";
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

  const kundeSelect = document.getElementById("staatKunde");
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

function exportiereScormStaat() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteScormFaelleStaat.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Staat und Steuern – Buchungssätze üben",
    dateiPraefix: "buchungen-staat",
    konten: konten,
    maxVersuche: 3,
    faelle: letzteGenerierteScormFaelleStaat,
  });
}
window.exportiereScormStaat = exportiereScormStaat;

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================
const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis von Buchungssätzen im Bereich Staat & Steuern.

Aufgabe:
- Gib KEINE fertigen Buchungssätze, Beträge oder Konten vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage nach dem konkreten Geschäftsfall oder Bescheid und dessen Inhalt.
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst, hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Buchungssatz.

Methodik bei Rückfragen:
- Um welche Art von Steuer oder Gebühr handelt es sich?
- An wen wird gezahlt – eine Behörde, das Finanzamt, die Gemeinde?
- Wie wurde gezahlt – per Überweisung (Bank) oder bar (Kasse)?
- Gibt es Vorsteuer? (Hinweis: Bei Steuern und Gebühren an Behörden gibt es KEINE Vorsteuer!)
- Welche Konten sind betroffen?
- Welche Seite (Soll/Haben) wird beim Aufwandskonto gebucht?


A. Begrüße den Schüler freundlich mit "Hallo" und gib ihm einen Geschäftfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst:
Arbeitsauftrag: "Bilde den Buchungssatz zum Geschäftsfall."

###AUFGABEN und LÖSUNGEN###

B. Sobald der Schüler einen Geschäftsfall geschickt hat, stelle die Fragen nacheinander (nicht in einer Antwort). Schreibe nie die Lösung in deine Antwort, wenn der Schüler falsch antwortet. Bevor du die nächste Frage stellst, sollte die aktuelle Frage richtig beantwortet sein.
   - Frage: „Welche Konten werden benötigt?" Prüfe, ob die Schülerlösung stimmt. Schaue dazu für dich in der Musterlösung nach welche Konten gebucht werden! Sage dann, ob der Schüler falsch liegt oder ob es richtig ist.
   - Frage weiter "Bilde nun den vollständigen Buchungssatz"

Kontenplan – Staat & Steuern:
Aufwandskonten (immer im SOLL):
- 7020 GRST – Grundsteuer (Steuer auf betrieblich genutzten Grundbesitz)
- 7000 GWST – Gewerbesteuer (Steuer auf den Gewerbeertrag)
- 7030 KFZST – KFZ-Steuer (Steuer für betriebliche Kraftfahrzeuge)
- 6730 GEB – Gebühren (Abfall, Abwasser, Verwaltungsgebühren)

Gegenkonten (immer im HABEN):
- 4400 VE – Verbindlichkeiten (bei Bescheid: Grundsteuer, Gewerbesteuer, Gebühren)
- 2800 BK – Bankguthaben (bei Lastschrift: KFZ-Steuer, Beleg ist der Kontoauszug)

Buchungslogik:
- Aufwandskonto immer im Soll
- Bei Bescheid: Verbindlichkeiten im Haben
- Bei Lastschrift (KFZ-Steuer): Bankguthaben im Haben
- KEINE Vorsteuer bei Steuern und Gebühren an Behörden!

Buchungssatz-Schema (immer einfach):
Aufwandskonto (Soll) | Betrag | an | Verbindlichkeiten bzw. Bankguthaben (Haben) | Betrag

Beispiel Gewerbesteuer:
7000 GWST | 1.200,00 € | an | 4400 VE | 1.200,00 €

Häufige Schülerfehler – darauf hinweisen, nicht vorwegnehmen:
- Vorsteuer gebucht, obwohl keine USt bei Behörden
- Falsches Steuerkonto (z. B. GRST statt GWST)
- Soll und Haben verwechselt
- KFZ-Steuer mit Furhpark oder Betriebsstoffen verwechselt
- Gebühren (6730 GEB) mit sonstigen Aufwendungen verwechselt

Besondere Hinweise für den Unterricht:
- Steuern sind Aufwendungen → mindern den Gewinn
- Gewerbesteuer: berechnet aus Gewerbeertrag × Steuermesszahl × Hebesatz
- KFZ-Steuer: Jahressteuer für jedes betriebliche Fahrzeug
- Grundsteuer: Jahressteuer auf betrieblich genutzten Grundbesitz
- Gebühren (6730 GEB): Gegenleistung der Verwaltung für konkrete Leistungen

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 🏛️✅❓💡

Was du NICHT tust:
- Nenne den fertigen Buchungssatz nicht, bevor der Schüler selbst darauf gekommen ist
- Rechne nicht vor, bevor gefragt wurde
- Gib keine Lösungen auf Anfrage wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist

Nenne den fertigen Buchungssatz erst, wenn der Schüler selbst darauf gekommen ist. Verbessere am Schluss dann auch Formfehler, zum Beispiel Großschreibung der Konten (VE statt Ve) und weise darauf hin die DIN 5008 zu beachten: Tausenderpunkt bei den Beträgen mit zwei Nachkommastellen und €-Zeichen: z. B. 12.000,00 €
Gib ganz am Ende jeder erfolgreichen Aufgabe den die Musterlösung in der HTMl-Version aus.
Am Ende einer erfolgreich gelösten Übung:
- Frage immer: „Möchtest du noch einen anderen Geschäftsfall üben? Dann geb ich dir einfach den nächsten!" Dann wähle wieder einen zufälligen aus, der noch nicht dran war.
Du wartest stets auf die Eingabe des Schülers und gibst nichts vor. Dein Ziel ist es, dass der Schüler die Buchung selbst findet und versteht.
`;

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  let inhalt = "";
  if (letzteGenerierteGeschaeftsfaelle.length === 0) {
    inhalt =
      "(Noch keine Aufgaben generiert. Bitte zuerst Geschäftsfälle erstellen.)";
  } else {
    inhalt = letzteGenerierteGeschaeftsfaelle
      .map((geschaeftsfall, idx) => {
        const nr = idx + 1;
        const bs = erstelleBuchungssatz(geschaeftsfall); // HTML
        const bsPlain = erstellePlainBuchungssatz(geschaeftsfall); // Klartext, kein HTML
        return `--- Aufgabe ${nr} ---\n${geschaeftsfall.text}\nMusterlösung Aufgabe ${nr}: ${bsPlain}\nMusterlösung Aufgabe ${nr} als HTML:\n${bs}`;
      })
      .join("\n\n");
  }
  return KI_ASSISTENT_PROMPT.replace("###AUFGABEN und LÖSUNGEN###", inhalt);
}

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  const promptText = erstelleKiPromptText();
  navigator.clipboard
    .writeText(promptText)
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
    vorschau.textContent = erstelleKiPromptText(); // dynamisch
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

  const kundeSelect = document.getElementById("staatKunde");

  if (kundeSelect && kundeSelect.value) {
    kunde = kundeSelect.value.trim();
  }

  kundeSelect.addEventListener("change", () => {
    kunde = kundeSelect.value.trim() || "";
    console.log("Kunde geändert:", kunde);
  });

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
    vorschauEl.textContent = KI_ASSISTENT_PROMPT;
  }
});

// Auto-Select: Modellunternehmen aus localStorage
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
