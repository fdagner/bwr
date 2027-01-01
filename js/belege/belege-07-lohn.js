"use strict";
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

/**
 * Erzeugt zufällige Mitarbeiterdaten (Person, Adresse, Bank, Personalnummer) für die Lohnabrechnung.
 */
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

  let alter,
    dienstjahre,
    ausbildungsberuf = null,
    ausbildungsjahr = null;
  if (ausbildung) {
    const soll = parseInt(ausbildungsjahrSoll, 10);
    ausbildungsjahr =
      !Number.isNaN(Number(soll)) && soll >= 1 && soll <= 4
        ? soll
        : Math.floor(Math.random() * 3) + 1;
    ausbildungsberuf = pick(AUSBILDUNGSBERUFE);
    alter = 16 + ausbildungsjahr + Math.floor(Math.random() * 3);
    dienstjahre = ausbildungsjahr - 1;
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
// LOHNSTEUER_PARAMETER in js/helpers/utils.js.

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
  /** Berechnet die Jahreslohnsteuer für die angegebene Steuerbasis. */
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
  /** Rechnet einen Jahresbetrag auf den monatlichen Anteil herunter. */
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

/**
  * Loads `lohnabrechnungFirma` receipt data.
  *
  * @returns {void}
  */
function loadLohnabrechnungFirma() {
  loadBelegData("lohnabrechnungFirma", "datenLohnabrechnung");
}

// ============================================================================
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
  if (feldBeruf) feldBeruf.classList.toggle("hidden", !sichtbar);
  if (feldJahr) feldJahr.classList.toggle("hidden", !sichtbar);
}

// Die vier Vorlagen haben die Soli-Zeile immer vor der Kirchensteuer-Zeile;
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
  if (Number.isNaN(Number(y))) return;

  // 1) Rasterabstand: kleinste Text-y unterhalb der Soli-Zeile
  let naechsteY = null;
  svg.querySelectorAll("text").forEach((t) => {
    const ty = parseFloat(t.getAttribute("y"));
    if (!Number.isNaN(Number(ty)) && ty > y + 0.5 && (naechsteY === null || ty < naechsteY))
      naechsteY = ty;
  });

  // 2) Zeileninhalt entfernen: alle <text> mit derselben y-Position (Label + Wert)
  svg.querySelectorAll("text").forEach((t) => {
    const ty = parseFloat(t.getAttribute("y"));
    if (!Number.isNaN(Number(ty)) && Math.abs(ty - y) < 0.5) t.remove();
  });

  if (naechsteY === null) return;
  const delta = naechsteY - y;

  // 3) Alles darunter um delta nach oben schieben (text/rect: y; line: y1/y2)
  svg.querySelectorAll("text, rect").forEach((el) => {
    const ey = parseFloat(el.getAttribute("y"));
    if (!Number.isNaN(Number(ey)) && ey > y) el.setAttribute("y", ey - delta);
  });
  svg.querySelectorAll("line").forEach((el) => {
    const y1 = parseFloat(el.getAttribute("y1"));
    const y2 = parseFloat(el.getAttribute("y2"));
    if (!Number.isNaN(Number(y1)) && y1 > y) el.setAttribute("y1", y1 - delta);
    if (!Number.isNaN(Number(y2)) && y2 > y) el.setAttribute("y2", y2 - delta);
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
  if (!validationUeberspringen && !validateBelegFormular()) return;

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

  loadLohnabrechnungFirma();

  const istAusbildung = selectedQuittung === "ausbildungsverguetung.svg";
  let azubiJahrSoll = null;
  if (istAusbildung) {
    const jahrInput = document.getElementById(
      "lohnabrechnungAusbildungsjahrInput",
    );
    const jahrWert = jahrInput ? parseInt(jahrInput.value, 10) : NaN;
    if (!Number.isNaN(Number(jahrWert)) && jahrWert >= 1 && jahrWert <= 4)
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

  const minHinweis = document.getElementById(
    "lohnabrechnungMindestlohnHinweis",
  );
  if (minHinweis) {
    const minSatz =
      istAusbildung && mitarbeiter.ausbildungsjahr
        ? mindestAusbildungsverguetung(mitarbeiter.ausbildungsjahr)
        : null;
    if (minSatz !== null && brutto < minSatz) {
      minHinweis.classList.remove("hidden");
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
      minHinweis.classList.add("hidden");
      minHinweis.innerHTML = "";
    }
  }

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

  const steuerGesamt = lohnsteuer + soli + kirchensteuer;
  document.getElementById("lohnabrechnungSteuerGesamt").textContent =
    FormatHelper.currency(steuerGesamt);

  entferneLeereSoliZeile(soli);

  // Sozialversicherung AN-Anteile
  // monatlichen Grenzwerte gelten jeweils aktuell laut
  // BEITRAGSBEMESSUNGSGRENZEN in js/helpers/utils.js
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

  const abzuegeGesamt = steuerGesamt + svGesamt;
  document.getElementById("lohnabrechnungAbzuegeGesamt").textContent =
    FormatHelper.currency(abzuegeGesamt);

  // Netto
  const netto = brutto - abzuegeGesamt;
  document.getElementById("lohnabrechnungNetto").textContent =
    FormatHelper.currency(netto);
}

// ============================================================================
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
