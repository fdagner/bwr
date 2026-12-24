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
let letzteGenerierteScormFaelleKredit = [];

// Source-derived values; review when the underlying legal basis changes.
const KBKV = kontoLabel("4200"); // Kurzfristige Bankverbindlichkeiten
const LBKV = kontoLabel("4250"); // Langfristige Bankverbindlichkeiten
const ZAW = kontoLabel("7510"); // Zinsaufwendungen
const KGV = kontoLabel("6750"); // Kosten des Geldverkehrs
const BK = kontoLabel("2800"); // Bank

// Konten-Definitionen
const kontenDefinitionen = {
  [KBKV]: {
    beschreibung: "Kurzfristige Bankverbindlichkeiten",
  },
  [LBKV]: {
    beschreibung: "Langfristige Bankverbindlichkeiten",
  },
  [ZAW]: {
    beschreibung: "Zinsaufwendungen (inkl. Disagio)",
  },
  [KGV]: {
    beschreibung: "Kosten des Geldverkehrs",
  },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements initializeKontoAuswahl.
 *
 * @returns {unknown}
 */
function initializeKontoAuswahl() {
  // Source-derived values; review when the underlying legal basis changes.
  document.querySelectorAll(".typCheckbox").forEach((cb) => {
    cb.addEventListener("change", aktualisiereAuswahlInfo);
  });
  aktualisiereAuswahlInfo();
}

/**
 * Implements aktualisiereAuswahlInfo.
 *
 * @returns {unknown}
 */
function aktualisiereAuswahlInfo() {
  const auswahlInfo = document.getElementById("auswahlInfo");
  const checkboxes = document.querySelectorAll(".typCheckbox");
  const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;

  if (!auswahlInfo) return;

  auswahlInfo.style.display = "block";

  if (checkedCount === 0) {
    auswahlInfo.textContent =
      "⚠️ Keine Themen ausgewählt - es werden alle verwendet";
    auswahlInfo.style.background = "#fff3cd";
    auswahlInfo.style.color = "#856404";
  } else if (checkedCount === checkboxes.length) {
    auswahlInfo.textContent = "✓ Alle Themen ausgewählt";
    auswahlInfo.style.background = "#d4edda";
    auswahlInfo.style.color = "#155724";
  } else {
    auswahlInfo.textContent = `✓ ${checkedCount} von ${checkboxes.length} Themen ausgewählt`;
    auswahlInfo.style.background = "#d1ecf1";
    auswahlInfo.style.color = "#0c5460";
  }
}

/**
 * Implements alleTypenAuswaehlen.
 *
 * @returns {unknown}
 */
function alleTypenAuswaehlen() {
  document
    .querySelectorAll(".typCheckbox")
    .forEach((cb) => (cb.checked = true));
  aktualisiereAuswahlInfo();
}

/**
 * Implements alleTypenAbwaehlen.
 *
 * @returns {unknown}
 */
function alleTypenAbwaehlen() {
  document
    .querySelectorAll(".typCheckbox")
    .forEach((cb) => (cb.checked = false));
  aktualisiereAuswahlInfo();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getAusgewaehlteTypen.
 *
 * @returns {unknown}
 */
function getAusgewaehlteTypen() {
  const checkboxes = document.querySelectorAll(".typCheckbox:checked");
  return Array.from(checkboxes).map((cb) => cb.value);
}

/**
 * Implements generateGlattenBetrag.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} schritt
 * @returns {unknown}
 */
function generateGlattenBetrag(min = 10000, max = 100000, schritt = 5000) {
  const anzahlSchritte = Math.floor((max - min) / schritt);
  return min + Math.floor(Math.random() * (anzahlSchritte + 1)) * schritt;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const geschaeftsfallTypen = {
  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  kbkv: {
    name: "Kreditaufnahme (kurzfristig)",
    sollKonto: BK,
    habenKonto: KBKV,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug3.svg",
    zahlungsarten: [
      { text: "wird gutgeschrieben", konto: BK },
      { text: "wird auf dem Konto gutgeschrieben", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    geschaeftsfaelle: [
      {
        typText:
          "Die Hausbank gewährt einen kurzfristigen Bankkredit über {summe} und schreibt den Betrag auf dem Bankkonto von {kunde} gut.",
        vorgang: "Kreditaufnahme kurzfristig",
      },
      {
        typText:
          "Zur Überbrückung von Engpässen wird ein kurzfristiger Kredit über {summe} auf dem Geschäftskonto der Firma {kunde} gutgeschrieben.",
        vorgang: "Gutschrift Kurzfristkredit",
      },
      {
        typText:
          "Ein kurzfristiger Betriebsmittelkredit über {summe} wird auf dem Bankkonto von {kunde} gutgeschrieben.",
        vorgang: "Kreditaufnahme KBKV",
      },
      {
        typText:
          "Die Bank bewilligt {kunde} einen Bankkredit mit einer Laufzeit von 6 Monaten über {summe}. Der Betrag wird auf dem Bankkonto gutgeschrieben.",
        vorgang: "Kurzfristiges Darlehen",
      },
    ],
    customBetrag: () => generateGlattenBetrag(10000, 50000, 5000),
    betragsbereich: { min: 10000, max: 50000 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  lbkv: {
    name: "Kreditaufnahme (langfristig)",
    sollKonto: BK,
    habenKonto: LBKV,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug3.svg",
    zahlungsarten: [
      { text: "wird gutgeschrieben", konto: BK },
      { text: "wird auf dem Konto gutgeschrieben", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    geschaeftsfaelle: [
      {
        typText:
          "Die Hausbank gewährt ein langfristiges Darlehen über {summe} und schreibt den Betrag auf dem Bankkonto von {kunde} gut.",
        vorgang: "Kreditaufnahme langfristig",
      },
      {
        typText:
          "Ein langfristiger Investitionskredit über {summe} wird auf dem Geschäftskonto der Firma {kunde} gutgeschrieben.",
        vorgang: "Investitionskredit",
      },
      {
        typText:
          "Die Bank bewilligt {kunde} ein Darlehen mit einer Laufzeit von 10 Jahren über {summe}. Der Betrag wird auf dem Bankkonto gutgeschrieben.",
        vorgang: "Baudarlehen",
      },
    ],
    customBetrag: () => generateGlattenBetrag(50000, 200000, 10000),
    betragsbereich: { min: 50000, max: 200000 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  zaw: {
    name: "Zinsaufwendungen",
    sollKonto: ZAW,
    habenKonto: BK,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug1.svg",
    zahlungsarten: [
      { text: "werden vom Geschäftskonto abgebucht", konto: BK },
      { text: "werden vom Bankkonto abgebucht", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    geschaeftsfaelle: [
      { beschreibung: "Sollzinsen ", vorgang: "Sollzinsen" },
      { beschreibung: "Überziehungszinsen ", vorgang: "Überziehungszinsen" },
      {
        beschreibung: "Darlehenszinsen für den Bankkredit ",
        vorgang: "Zinsaufwand",
      },
      {
        beschreibung: "Zinsen für die Inanspruchnahme des Kontokorrentkredits ",
        vorgang: "Sollzinsen Bank",
      },
      { beschreibung: "Zinsaufwendungen ", vorgang: "Zinsbelastung" },
    ],
    betragsbereich: { min: 150, max: 2800 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  kgv: {
    name: "Kontoführungsgebühren",
    sollKonto: KGV,
    habenKonto: BK,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug1.svg",
    zahlungsarten: [
      { text: "werden vom Geschäftskonto abgebucht", konto: BK },
      { text: "werden vom Konto belastet", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    geschaeftsfaelle: [
      {
        beschreibung: "Die vierteljährlichen Kontoführungsgebühren ",
        vorgang: "Kontoführungsgebühren",
      },
      {
        beschreibung: "Bankspesen für die Kontoführung ",
        vorgang: "Bankspesen",
      },
      {
        beschreibung: "Gebühren für den Zahlungsverkehr ",
        vorgang: "Kontoführung",
      },
      {
        beschreibung:
          "Bearbeitungsgebühren für die Bereitstellung des Geschäftskontos ",
        vorgang: "Bankgebühren",
      },
    ],
    betragsbereich: { min: 25, max: 350 },
  },

  // --------------------------------------------------------------------------
  // Umwandlung kurzfristiger in langfristige Bankverbindlichkeiten
  // --------------------------------------------------------------------------
  umwandlung_kredit: {
    name: "Kreditumwandlung",
    sollKonto: KBKV,
    habenKonto: LBKV,
    belegtyp: "sonstiger",
    zahlungsarten: [],
    mitDisagio: false,
    geschaeftsfaelle: [
      {
        beschreibung:
          "Ein kurzfristiger Bankkredit bei der Hausbank wird in ein langfristiges Darlehen umgewandelt ",
        vorgang: "Kreditumwandlung",
      },
      {
        beschreibung:
          "Bestehende kurzfristige Bankverbindlichkeiten werden in langfristige Verbindlichkeiten umgeschuldet ",
        vorgang: "Umschuldung Kredit",
      },
      {
        beschreibung:
          "Ein kurzfristiges Darlehen wird in ein langfristiges Immobiliendarlehen umgewandelt ",
        vorgang: "Kreditumwandlung",
      },
    ],
    customBetrag: () => generateGlattenBetrag(20000, 100000, 5000),
    betragsbereich: { min: 20000, max: 100000 },
  },

  // --------------------------------------------------------------------------
  // Kreditaufnahme mit Disagio (Buchung auf ZAW)
  // --------------------------------------------------------------------------
  kredit_disagio: {
    name: "Kreditaufnahme mit Disagio",
    sollKonto: BK,
    habenKonto: LBKV,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug1.svg",
    zahlungsarten: [{ text: "abzüglich Disagio ausgezahlt", konto: BK }],
    mitDisagio: true,
    disagioSatz: 1.5,
    geschaeftsfaelle: [
      {
        typText:
          "Die Bank zahlt ein langfristiges Darlehen in Höhe von {summe} abzüglich von {satz} % Disagio auf dem Bankkonto von {kunde} aus.",
        vorgang: "Kreditaufnahme mit Disagio",
      },
      {
        typText:
          "Ein langfristiger Investitionskredit über {summe} wird unter Einbehalt von {satz} % Disagio auf dem Bankkonto von {kunde} gutgeschrieben.",
        vorgang: "Darlehensauszahlung Disagio",
      },
      {
        typText:
          "Die Hausbank bewilligt ein Baudarlehen in Höhe von {summe} abzüglich {satz} % Disagio zur Gutschrift auf dem Bankkonto von {kunde}.",
        vorgang: "Baudarlehen mit Disagio",
      },
    ],
    customBetrag: () => generateGlattenBetrag(100000, 250000, 10000),
    betragsbereich: { min: 100000, max: 250000 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  kontoabrechnung: {
    name: "Kontoabrechnung (Gebühren + Sollzinsen)",
    sollKonto: KGV,
    habenKonto: BK,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug2.svg",
    zahlungsarten: [
      { text: "vom Geschäftskonto abgebucht", konto: BK },
      { text: "vom Bankkonto abgebucht", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    zusammengesetzt: true,
    bestandteile: [
      {
        konto: KGV,
        name: "Kontoführungsgebühr",
        vorgangText: "Kontoführungsgebühren",
        min: 25,
        max: 120,
      },
      {
        konto: ZAW,
        name: "Sollzinsen",
        vorgangText: "Sollzinsen",
        min: 60,
        max: 450,
      },
    ],
    geschaeftsfaelle: [
      {
        beschreibung: "Die monatliche Abrechnung ",
        vorgang: "Kontoabrechnung Gebühren & Sollzinsen",
      },
    ],
    betragsbereich: { min: 100, max: 600 },
  },

  // --------------------------------------------------------------------------
  // Source-derived values; review when the underlying legal basis changes.
  // --------------------------------------------------------------------------
  tilgung: {
    name: "Kreditrückzahlung",
    sollKonto: LBKV,
    habenKonto: BK,
    belegtyp: "kontoauszug",
    kontoauszugArt: "kontoauszug1.svg",
    zahlungsarten: [
      { text: "", konto: BK },
      { text: "per Banküberweisung", konto: BK },
    ],
    mitVorsteuer: false,
    mitUSt: false,
    geschaeftsfaelle: [
      {
        beschreibung: "Die Tilgung des langfristigen Darlehens ",
        vorgang: "Darlehenstilgung",
      },
      {
        beschreibung: "Die planmäßige Rückzahlung des Investitionskredits ",
        vorgang: "Kreditrückzahlung",
      },
      {
        beschreibung: "Tilgung des Baudarlehens ",
        vorgang: "Tilgung Baudarlehen",
      },
    ],
    customBetrag: () => generateGlattenBetrag(10000, 50000, 5000),
    betragsbereich: { min: 10000, max: 50000 },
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

const wertFormulierungen = [" in Höhe von ", " mit einem Betrag von "];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const variantenSoll = [
  `auf dem Bankkonto von ${kunde} `,
  `auf dem Geschäftskonto der Firma ${kunde} `,
  `auf dem Bankkonto des Unternehmens ${kunde} `,
  `auf dem Girokonto von Fa. ${kunde} `,
];

const variantenHaben = [
  `vom Bankkonto von ${kunde} `,
  `vom Geschäftskonto der Firma ${kunde} `,
  `vom Bankkonto des Unternehmens ${kunde} `,
  `vom Girokonto von Fa. ${kunde} `,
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
  const ausgewaehlteTypen = getAusgewaehlteTypen();

  let verfuegbareTypen = Object.keys(geschaeftsfallTypen);

  if (ausgewaehlteTypen.length > 0) {
    verfuegbareTypen = verfuegbareTypen.filter((typKey) => {
      return ausgewaehlteTypen.includes(typKey);
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (verfuegbareTypen.length === 0) {
    verfuegbareTypen = Object.keys(geschaeftsfallTypen);
  }

  const zufallsTyp =
    verfuegbareTypen[Math.floor(Math.random() * verfuegbareTypen.length)];
  const typ = geschaeftsfallTypen[zufallsTyp];

  const geschaeftsfall =
    typ.geschaeftsfaelle[
      Math.floor(Math.random() * typ.geschaeftsfaelle.length)
    ];
  const { min, max } = typ.betragsbereich;

  // Source-derived values; review when the underlying legal basis changes.
  const bruttoBetrag = typ.customBetrag
    ? typ.customBetrag()
    : generateRandomBetrag(min, max);

  let ausgabeData = {
    text: "",
    typ: zufallsTyp,
    typDaten: typ,
    betrag: bruttoBetrag,
    betragFormatted: formatCurrency(bruttoBetrag),
    vorgang: geschaeftsfall.vorgang || null,
    extraDaten: {},
  };

  // Source-derived values; review when the underlying legal basis changes.
  switch (zufallsTyp) {
    case "kredit_disagio": {
      const zinssatz = typ.disagioSatz || 1.5;
      const disagioBetrag = roundToTwoDecimals(bruttoBetrag * (zinssatz / 100));
      const auszahlungsBetrag = roundToTwoDecimals(
        bruttoBetrag - disagioBetrag,
      );

      ausgabeData.kreditsumme = bruttoBetrag;
      ausgabeData.disagioBetrag = disagioBetrag;
      ausgabeData.auszahlungsBetrag = auszahlungsBetrag;

      ausgabeData.kreditsummeFormatted = formatCurrency(bruttoBetrag);
      ausgabeData.disagioFormatted = formatCurrency(disagioBetrag);
      ausgabeData.auszahlungFormatted = formatCurrency(auszahlungsBetrag);
      ausgabeData.betragFormatted = formatCurrency(auszahlungsBetrag);
      ausgabeData.disagioSatz = zinssatz;

      const satzFormatted = zinssatz.toFixed(1).replace(".", ",");
      const zufallsGf = geschaeftsfall.typText;

      ausgabeData.text = zufallsGf
        .replace("{summe}", ausgabeData.kreditsummeFormatted)
        .replace("{satz}", satzFormatted)
        .replace("{kunde}", kunde);

      ausgabeData.betrag = auszahlungsBetrag;
      break;
    }

    case "umwandlung_kredit": {
      ausgabeData.text = `${geschaeftsfall.beschreibung} in Höhe von ${ausgabeData.betragFormatted} bei ${kunde}.`;
      break;
    }

    case "kbkv":
    case "lbkv": {
      ausgabeData.text = geschaeftsfall.typText
        .replace("{summe}", ausgabeData.betragFormatted)
        .replace("{kunde}", kunde);
      break;
    }
    case "kontoabrechnung": {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const zahlungsart =
        typ.zahlungsarten[Math.floor(Math.random() * typ.zahlungsarten.length)];
      const teile = typ.bestandteile.map((t) => {
        // Source-derived values; review when the underlying legal basis changes.
        const betrag =
          Math.round((t.min + Math.random() * (t.max - t.min)) * 20) / 20;
        return {
          konto: t.konto,
          name: t.name,
          vorgangText: t.vorgangText,
          betrag: roundToTwoDecimals(betrag),
          formatted: formatCurrency(roundToTwoDecimals(betrag)),
        };
      });
      const total = roundToTwoDecimals(
        teile.reduce((summe, t) => summe + t.betrag, 0),
      );

      ausgabeData.zusammengesetzt = true;
      ausgabeData.bestandteile = teile;
      ausgabeData.gesamtFormatted = formatCurrency(total);
      ausgabeData.betrag = total;
      ausgabeData.betragFormatted = formatCurrency(total);
      ausgabeData.zahlungsart = zahlungsart;

      ausgabeData.text = `Die Bank bucht die ${teile[0].name} in Höhe von ${teile[0].formatted} und die ${teile[1].name} in Höhe von ${teile[1].formatted} ${zahlungsart.text}.`;
      break;
    }

    case "tilgung": {
      const zahlungsart =
        typ.zahlungsarten[Math.floor(Math.random() * typ.zahlungsarten.length)];
      const variantenHaben = [
        `vom Bankkonto von ${kunde} `,
        `vom Geschäftskonto der Firma ${kunde} `,
      ];
      const habenero =
        variantenHaben[Math.floor(Math.random() * variantenHaben.length)];
      const wertPhrase =
        wertFormulierungen[
          Math.floor(Math.random() * wertFormulierungen.length)
        ];

      const rateVariante = Math.random();
      if (rateVariante < 0.3) {
        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        const rate = 500 + Math.floor(Math.random() * 71) * 50; // Source-derived values; review when the underlying legal basis changes.
        const zinsen = Math.round((40 + Math.random() * 210) / 5) * 5; // Source-derived values; review when the underlying legal basis changes.
        const teile = [
          {
            konto: LBKV,
            name: "Tilgung",
            vorgangText: "Tilgung Darlehen",
            betrag: rate,
            formatted: formatCurrency(rate),
          },
          {
            konto: ZAW,
            name: "Sollzinsen",
            vorgangText: "Sollzinsen",
            betrag: zinsen,
            formatted: formatCurrency(zinsen),
          },
        ];
        const total = roundToTwoDecimals(rate + zinsen);

        ausgabeData.zusammengesetzt = true;
        ausgabeData.bestandteile = teile;
        ausgabeData.gesamtFormatted = formatCurrency(total);
        ausgabeData.betrag = total;
        ausgabeData.betragFormatted = formatCurrency(total);

        ausgabeData.text = `Die Bank bucht die Rate für das Darlehen in Höhe von ${ausgabeData.gesamtFormatted} – bestehend aus Tilgung in Höhe von ${teile[0].formatted} und Sollzinsen in Höhe von ${teile[1].formatted} – vom Bankkonto von ${kunde} ab.`;
      } else if (rateVariante < 0.6) {
        // Source-derived values; review when the underlying legal basis changes.
        const rate = 500 + Math.floor(Math.random() * 71) * 50; // Source-derived values; review when the underlying legal basis changes.
        ausgabeData.betrag = rate;
        ausgabeData.betragFormatted = formatCurrency(rate);
        ausgabeData.istRatentilgung = true;

        ausgabeData.text = `Die monatliche Tilgungsrate für das Darlehen in Höhe von ${ausgabeData.betragFormatted} ${habenero}wird abgebucht.`;
      } else {
        ausgabeData.text = `${geschaeftsfall.beschreibung}${habenero}${wertPhrase}${ausgabeData.betragFormatted} ${zahlungsart.text}.`;
      }
      ausgabeData.zahlungsart = zahlungsart;
      break;
    }

    default: {
      // Source-derived values; review when the underlying legal basis changes.
      const zahlungsart =
        typ.zahlungsarten[Math.floor(Math.random() * typ.zahlungsarten.length)];
      const variantenSoll = [
        `auf dem Bankkonto von ${kunde} `,
        `auf dem Geschäftskonto der Firma ${kunde} `,
      ];
      const variantenHaben = [
        `des Girokontos von ${kunde} `,
        `der Firma ${kunde} `,
      ];
      const ausgabe =
        typ.sollKonto === BK
          ? variantenSoll[Math.floor(Math.random() * variantenSoll.length)]
          : variantenHaben[Math.floor(Math.random() * variantenHaben.length)];
      const wertPhrase =
        wertFormulierungen[
          Math.floor(Math.random() * wertFormulierungen.length)
        ];

      ausgabeData.text = `${geschaeftsfall.beschreibung}${ausgabe}${zahlungsart.text}${wertPhrase}${ausgabeData.betragFormatted}.`;
      ausgabeData.zahlungsart = zahlungsart;
      break;
    }
  }

  return ausgabeData;
}
// ============================================================================
// BUCHUNGSSATZ ERSTELLEN (Mit Nebenrechnung bei Disagio)
// ============================================================================
/**
 * Implements erstelleBuchungssatz.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstelleBuchungssatz(geschaeftsfall) {
  const typ = geschaeftsfall.typDaten;

  if (typ.mitDisagio) {
    // Source-derived values; review when the underlying legal basis changes.
    const satzDisagio =
      geschaeftsfall.disagioSatz.toFixed(2).replace(".", ",") + "&nbsp;%";
    const prozentRest =
      (100 - geschaeftsfall.disagioSatz).toFixed(2).replace(".", ",") +
      "&nbsp;%";

    // Nebenrechnung als HTML-Tabelle + direkt darunter der Buchungssatz
    return `
    <table style="border-collapse: collapse; white-space: nowrap; width: 400px; margin: 0 0 6px; font-family: sans-serif; font-size: 14px;">
      <tbody>
        <tr>
          <td>Kreditsumme</td>
          <td style="padding-left: 6px; text-align: right;">${geschaeftsfall.kreditsummeFormatted}</td>
          <td style="padding-left: 6px; text-align: right;">100,00&nbsp;%</td>
        </tr>
        <tr>
          <td>- Disagio</td>
          <td style="padding-left: 6px; text-align: right;">${geschaeftsfall.disagioFormatted}</td>
          <td style="padding-left: 6px; text-align: right;">${satzDisagio}</td>
        </tr>
        <tr>
          <td style="border-top: solid 1px #ccc;">= Auszahlung</td>
          <td style="border-top: solid 1px #ccc; padding-left: 6px; text-align: right;">${geschaeftsfall.auszahlungFormatted}</td>
          <td style="border-top: solid 1px #ccc; padding-left: 6px; text-align: right;">${prozentRest}</td>
        </tr>
      </tbody>
    </table><br>
    <table style="border: 1px solid #ccc; white-space: nowrap; background-color: #fff; font-family: courier; width: 600px; margin: 0 0 6px;">
      <tbody>
        <tr>
          <td style="border-width: 0; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${BK}</td>
          <td style="border-width: 0; text-align: right; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${geschaeftsfall.auszahlungFormatted}</td>
          <td rowspan="2" style="border-width: 0; text-align: center; width: 40px; vertical-align: top;" tabindex="1">an</td>
          <td rowspan="2" style="border-width: 0; text-align: left; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${typ.habenKonto}</td>
          <td rowspan="2" style="border-width: 0; text-align: right; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${geschaeftsfall.kreditsummeFormatted}</td>
        </tr>
        <tr>
          <td style="border-width: 0; text-align: left; white-space: nowrap; max-width: 140px; min-width: 140px;" tabindex="1">${ZAW}</td>
          <td style="border-width: 0; text-align: right; white-space: nowrap; max-width: 140px; min-width: 140px;" tabindex="1">${geschaeftsfall.disagioFormatted}</td>
        </tr>
      </tbody>
    </table><br>`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (
    geschaeftsfall.zusammengesetzt &&
    Array.isArray(geschaeftsfall.bestandteile)
  ) {
    const teile = geschaeftsfall.bestandteile;
    const spalten = `border-width: 0; text-align: right; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;`;
    const zeilen = teile
      .map(
        (te, dgl) => `
        <tr>
          <td style="border-width: 0; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${te.konto}</td>
          <td style="${spalten}" tabindex="1">${te.formatted}</td>
          ${
            dgl === 0
              ? `<td rowspan="${teile.length}" style="border-width: 0; text-align: center; width: 40px; vertical-align: top;" tabindex="1">an</td>
          <td rowspan="${teile.length}" style="border-width: 0; text-align: left; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${typ.habenKonto}</td>
          <td rowspan="${teile.length}" style="border-width: 0; text-align: right; white-space: nowrap; max-width: 140px; min-width: 140px; vertical-align: top;" tabindex="1">${geschaeftsfall.gesamtFormatted}</td>`
              : ""
          }
        </tr>`,
      )
      .join("");
    return `
    <table style="border: 1px solid #ccc; white-space: nowrap; background-color: #fff; font-family: courier; width: 600px; margin: 0 0 6px;">
      <tbody>${zeilen}</tbody>
    </table><br>`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  return `
    <table style="border: 1px solid #ccc; white-space: nowrap; background-color: #fff; font-family: courier; width: 600px; margin: 0 0 6px;">
      <tbody>
        <tr>
          <td style="border-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; min-width: 140px;" tabindex="1">${typ.sollKonto}</td>
          <td style="border-width: 0; text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; min-width: 140px;" tabindex="1">${geschaeftsfall.betragFormatted}</td>
          <td style="border-width: 0; text-align: center; width: 100px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 40px;" tabindex="1">an</td>
          <td style="border-width: 0; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; min-width: 140px;" tabindex="1">${typ.habenKonto}</td>
          <td style="border-width: 0; text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px; min-width: 140px;" tabindex="1">${geschaeftsfall.betragFormatted}</td>
        </tr>
      </tbody>
    </table><br>`;
}
/**
 * Implements erstellePlainBuchungssatz.
 *
 * @param {any} geschaeftsfall
 * @returns {unknown}
 */
function erstellePlainBuchungssatz(geschaeftsfall) {
  const typ = geschaeftsfall.typDaten;
  if (
    geschaeftsfall.zusammengesetzt &&
    Array.isArray(geschaeftsfall.bestandteile)
  ) {
    return (
      geschaeftsfall.bestandteile
        .map((te) => `${te.konto} ${te.formatted}`)
        .join(" / ") + ` an ${typ.habenKonto} ${geschaeftsfall.gesamtFormatted}`
    );
  }
  if (typ.mitDisagio) {
    return `${BK} ${geschaeftsfall.auszahlungFormatted} / ${ZAW} ${geschaeftsfall.disagioFormatted} an ${typ.habenKonto} ${geschaeftsfall.kreditsummeFormatted}`;
  }
  return `${typ.sollKonto} ${geschaeftsfall.betragFormatted} an ${typ.habenKonto} ${geschaeftsfall.betragFormatted}`;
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
  const typ = geschaeftsfall.typDaten;

  if (!typ.kontoauszugArt || typ.sollKonto === KBKV) return null;

  const params = new URLSearchParams();
  params.set("beleg", "kontoauszug");
  params.set("vorlage", typ.kontoauszugArt);

  const now = new Date();
  params.set("tag", now.getDate().toString().padStart(2, "0"));
  params.set("monat", (now.getMonth() + 1).toString().padStart(2, "0"));
  params.set("jahr", now.getFullYear().toString());

  // Source-derived values; review when the underlying legal basis changes.
  // oder Tilgung + Sollzinsen als Rate)
  if (
    geschaeftsfall.zusammengesetzt &&
    Array.isArray(geschaeftsfall.bestandteile)
  ) {
    params.set("vorlage", "kontoauszug2.svg");
    geschaeftsfall.bestandteile.forEach((te, lauf) => {
      params.set("vorgang" + (lauf + 1), te.vorgangText || te.name);
      params.set("wertstellung" + (lauf + 1), "-" + Math.abs(te.betrag));
    });
    return `belege.html?${params.toString()}`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  let vorgangText = geschaeftsfall.vorgang || typ.name;
  if (typ.mitDisagio && geschaeftsfall.disagioSatz) {
    const satzDisagio =
      geschaeftsfall.disagioSatz.toFixed(2).replace(".", ",") + " %";
    vorgangText = `Darlehen abzgl. ${satzDisagio} Disagio`;
  }

  params.set("vorgang1", vorgangText);

  // Source-derived values; review when the underlying legal basis changes.
  let wertFuerBeleg = typ.mitDisagio
    ? geschaeftsfall.auszahlungsBetrag
    : geschaeftsfall.betrag;

  if (typ.sollKonto !== BK && !typ.mitDisagio) {
    wertFuerBeleg = -Math.abs(wertFuerBeleg);
  }

  params.set("wertstellung1", wertFuerBeleg.toString());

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

  if (!url) {
    return `
      <div
        style="width:100%; padding:10px 12px; font-size:13px; margin-bottom:8px;
               color:#999; border:1px dashed #ccc; border-radius:4px; text-align:center;"
        title="Für diesen Geschäftsfalltyp ist kein Kontoauszug verfügbar"
      >
        ${nummer}. Noch kein Beleg verfügbar
      </div>`;
  }

  const belegTypName = "Kontoauszug";

  return `
    <button
      class="geschaeftsfall-beleg-button"
      data-url="${url.replace(/"/g, "&quot;")}"
      data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      title="${belegTypName} für Aufgabe ${nummer} erstellen"
      style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;"
    >
      📄 ${nummer}. ${belegTypName} erstellen
    </button>`;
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

  const testGf = erstelleZufallsGeschaeftsfall();
  if (!testGf) {
    container.innerHTML = `
      <div style="padding: 14px 16px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 5px; color: #856404; margin-top: 16px;">
        ⚠️ <strong>Keine passenden Geschäftsfälle verfügbar.</strong><br>
        Die gewählte Kombination aus Optionen und Konten ergibt keine gültigen Aufgaben.
        Bitte wählen Sie weitere Konten aus.
      </div>`;
    return;
  }

  let aufgabenHTML = `<h2>Buchungen im Kreditbereich</h2><h3>Bilde die Buchungssätze im Unternehmen ${kunde}.</h3><ol>`;
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';

  letzteGenerierteGeschaeftsfaelle = [testGf];
  for (let i = 1; i < anzahl; i++) {
    const gf = erstelleZufallsGeschaeftsfall();
    if (gf) letzteGenerierteGeschaeftsfaelle.push(gf);
  }
  const geschaeftsfaelle = letzteGenerierteGeschaeftsfaelle;
  letzteGenerierteScormFaelleKredit = geschaeftsfaelle.map((gf) =>
    scormBaueFallKredit(gf),
  );
  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(letzteGenerierteScormFaelleKredit);
  }

  geschaeftsfaelle.forEach((gf, idx) => {
    const i = idx + 1;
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

function scormBaueFallKredit(gf) {
  const typ = gf.typDaten;

  if (typ.mitDisagio) {
    const disagioSatz = Number(gf.disagioSatz) || 0;
    const disagioTabelle = {
      typ: "tabelle",
      titel: "Nebenrechnung Disagio",
      gruppe: "a)",
      text: "Berechne Disagio und Auszahlungsbetrag.",
      spalten: ["Betrag", "%"],
      zeilen: [
        {
          label: "Kreditsumme",
          zellen: [
            {
              art: "betrag",
              wert: scormZahl(gf.kreditsummeFormatted),
              fest: true,
            },
            { art: "prozent", wert: 100, fest: true },
          ],
        },
        {
          label: "- Disagio",
          zellen: [
            {
              art: "betrag",
              id: "disagio",
              wert: scormZahl(gf.disagioFormatted),
            },
            { art: "prozent", wert: disagioSatz, fest: true },
          ],
        },
        {
          label: "= Auszahlung",
          zellen: [
            {
              art: "betrag",
              id: "auszahlung",
              wert: scormZahl(gf.auszahlungFormatted),
            },
            {
              art: "prozent",
              wert: 100 - disagioSatz,
              fest: true,
            },
          ],
        },
      ],
      schritte: [{ felder: ["disagio", "auszahlung"] }],
    };
    const buchungBlock = {
      typ: "buchungssatz",
      titel: "Buchungssatz",
      gruppe: "b)",
      text: "",
      soll: [
        {
          konto: BK,
          betrag: scormZahl(gf.auszahlungFormatted),
        },
        {
          konto: ZAW,
          betrag: scormZahl(gf.disagioFormatted),
        },
      ],
      haben: [
        {
          konto: typ.habenKonto,
          betrag: scormZahl(gf.kreditsummeFormatted),
        },
      ],
    };
    return {
      text: scormText(gf.text),
      teile: [disagioTabelle, buchungBlock],
    };
  }

  if (gf.zusammengesetzt && Array.isArray(gf.bestandteile)) {
    return {
      text: scormText(gf.text),
      soll: gf.bestandteile.map((teil) => ({
        konto: teil.konto,
        betrag: scormZahl(teil.formatted),
      })),
      haben: [
        {
          konto: typ.habenKonto,
          betrag: scormZahl(gf.gesamtFormatted),
        },
      ],
    };
  }

  return {
    text: scormText(gf.text),
    soll: [
      {
        konto: typ.sollKonto,
        betrag: scormZahl(gf.betragFormatted),
      },
    ],
    haben: [
      {
        konto: typ.habenKonto,
        betrag: scormZahl(gf.betragFormatted),
      },
    ],
  };
}

function exportiereScormKreditbereich() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteScormFaelleKredit.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Kreditbereich – Buchungssätze üben",
    dateiPraefix: "buchungen-kreditbereich",
    konten: konten,
    maxVersuche: 3,
    faelle: letzteGenerierteScormFaelleKredit,
  });
}
window.exportiereScormKreditbereich = exportiereScormKreditbereich;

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

  const kundeSelect = document.getElementById("kunde");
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

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================
const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 9. Klasse. Du hilfst beim Verständnis von Buchungssätzen im Kreditbereich (Kreditaufnahme KBKV/LBKV, Zinsaufwendungen ZAW, Kontoführungsgebühren KGV).

Aufgabe:
- Gib KEINE fertigen Buchungssätze, Beträge oder Konten vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage nach dem konkreten Geschäftsfall oder Kontoauszug und dessen Inhalt.
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst, hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Buchungssatz.

Methodik bei Rückfragen:
- Handelt es sich um eine Kreditaufnahme, eine Zinszahlung oder Kontoführungsgebühren?
- Ist der Kredit kurzfristig (bis 1 Jahr -> KBKV) oder langfristig (über 1 Jahr -> LBKV)?
- Nimmt das Geld auf dem Bankkonto zu (Soll) oder wird etwas abgebucht (Haben)?
- Welche Konten sind betroffen?
- Auf welcher Seite (Soll/Haben) werden Aufwendungen oder Verbindlichkeiten gebucht?

A. Begrüße den Schüler freundlich mit "Hallo" und gib ihm einen Geschäftsfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst:
Arbeitsauftrag: "Bilde den Buchungssatz zum Geschäftsfall."

###AUFGABEN und LÖSUNGEN###

B. Sobald der Schüler einen Geschäftsfall geschickt hat, stelle die Fragen nacheinander (nicht in einer Antwort). Schreibe nie die Lösung in deine Antwort, wenn der Schüler falsch antwortet. Bevor du die nächste Frage stellst, sollte die aktuelle Frage richtig beantwortet sein.
   - Frage: „Welche Konten werden benötigt?" Prüfe, ob die Schülerlösung stimmt. Schaue dazu für dich in der Musterlösung nach welche Konten gebucht werden! Sage dann, ob der Schüler falsch liegt oder ob es richtig ist.
   - Frage weiter: „Bilde nun den vollständigen Buchungssatz."

Kontenplan – Kreditbereich:
Passivkonten / Verbindlichkeiten (Mehrung im HABEN):
- 4200 KBKV – Kurzfristige Bankverbindlichkeiten
- 4250 LBKV – Langfristige Bankverbindlichkeiten

Aufwandskonten (Mehrung im SOLL):
- 7510 ZAW – Zinsaufwendungen
- 6750 KGV – Kontoführungsgebühren / Bankspesen

Aktivkonto Bank:
- 2800 BK – Bank (Zunahme im SOLL, Abnahme im HABEN)

- Disagio: Bank (Soll) und ZAW (Soll) an LBKV (Haben) – das Disagio ist Zinsaufwand und wird auf 7510 ZAW gebucht

Buchungslogik:
- Kreditaufnahme: Bank (Soll) an KBKV / LBKV (Haben)
- Zinsen / Gebühren: ZAW / KGV (Soll) an Bank (Haben)

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 🏛️✅❓💡

Was du NICHT tust:
- Nenne den fertigen Buchungssatz nicht, bevor der Schüler selbst darauf gekommen ist
- Rechne nicht vor, bevor gefragt wurde
- Gib keine Lösungen auf Anfrage wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist

Nenne den fertigen Buchungssatz erst, wenn der Schüler selbst darauf gekommen ist. Verbessere am Schluss dann auch Formfehler, zum Beispiel Großschreibung der Konten (BK statt Bk) und weise darauf hin die DIN 5008 zu beachten: Tausenderpunkt bei den Beträgen mit zwei Nachkommastellen und €-Zeichen: z. B. 12.000,00 €

Ausgabeformat:
- Während des gesamten Dialogs schreibst du NUR normalen Text. Keine HTML-Tags, keine Tabellen, keine Code-Blöcke.
- Nur ganz am Ende einer erfolgreich gelösten Aufgabe gibst du die Musterlösung als HTML-Tabelle aus. Nimm dafür das Muster und setze nur die Konten und Beträge der aktuellen Aufgabe ein.

Muster für die HTML-Ausgabe am Ende:
<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tbody>
    <tr>
      <td style="min-width:140px">2800 BK</td>
      <td style="text-align:right; min-width:140px">3.870,00&nbsp;€</td>
      <td style="text-align:center; min-width:40px">an</td>
      <td style="min-width:140px">4200 KBKV</td>
      <td style="text-align:right; min-width:140px">3.870,00&nbsp;€</td>
    </tr>
  </tbody>
</table>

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
      .map((gf, idx) => {
        const nr = idx + 1;
        const bsPlain = erstellePlainBuchungssatz(gf);
        return `--- Aufgabe ${nr} ---\n${gf.text}\nMusterlösung Aufgabe ${nr}: ${bsPlain}`;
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

  const kundeSelect = document.getElementById("kunde");

  if (kundeSelect && kundeSelect.value) {
    kunde = kundeSelect.value.trim();
  }

  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "";
      console.log("Kunde geändert:", kunde);
    });
  }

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
