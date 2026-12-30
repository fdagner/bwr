/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// Einkauf, einfacher Verkauf) mit Kontonummern aus dem zentralen Kontenplan.
//
// Quellen:
// Source-derived values; review when the underlying legal basis changes.
//                   (angezeigt auf parameter-uebersicht.html)
// Source-derived values; review when the underlying legal basis changes.
//                   js/beleg_url_parameter.js (URL_PARAM_CONFIG)
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

(function () {
  "use strict";

  if (typeof window.kontoLabel !== "function") {
    console.error(
      "lb8-1-laufende-buchung: js/utils.js wurde nicht geladen.",
    );
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const K = {
    GR: kontoLabel("0500"),
    BVG: kontoLabel("0530"),
    MA: kontoLabel("0700"),
    FP: kontoLabel("0840"),
    BM: kontoLabel("0860"),
    BGA: kontoLabel("0870"),
    R: kontoLabel("2000"),
    F: kontoLabel("2010"),
    H: kontoLabel("2020"),
    B: kontoLabel("2030"),
    FO: kontoLabel("2400"),
    VORST: kontoLabel("2600"),
    BK: kontoLabel("2800"),
    KA: kontoLabel("2880"),
    EK: kontoLabel("3000"),
    KBKV: kontoLabel("4200"),
    LBKV: kontoLabel("4250"),
    VE: kontoLabel("4400"),
    UST: kontoLabel("4800"),
    UEFE: kontoLabel("5000"),
    AWR: kontoLabel("6000"),
    AWF: kontoLabel("6010"),
    AWH: kontoLabel("6020"),
    AWB: kontoLabel("6030"),
  };

  const k = (nr) => K[nr] || kontoLabel(nr);

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  const ustRoh = window.UST_REGEL;
  const UST_SATZ =
    ustRoh === null ||
    ustRoh === undefined ||
    ustRoh === "" ||
    !Number.isFinite(Number(ustRoh))
      ? 19
      : Math.min(100, Math.max(0, Number(ustRoh)));

  // Source-derived values; review when the underlying legal basis changes.
  const MAX_GF = 20;

  // Source-derived values; review when the underlying legal basis changes.
  let kunde = "[Modellunternehmen]";
  let letzteGeschaeftsfaelle = [];

  /**
   * Implements escapeHtml.
   *
   * @param {any} value
   * @returns {unknown}
   */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Implements textOder.
   *
   * @param {any} wert
   * @param {any} fallback
   * @returns {unknown}
   */
  function textOder(wert, fallback) {
    if (typeof wert === "string" && wert.trim()) return wert.trim();
    if (typeof wert === "number" && Number.isFinite(wert)) return String(wert);
    return fallback;
  }

  // ==========================================================================
  // Geschäftsfall-Typen
  // kat: bestand | einkauf | verkauf
  // typ: einfach | einfach_ust | verkauf_ust | zusammengesetzt
  // ==========================================================================

  // Geringwertige Wirtschaftsgüter (GWG) gehören bis 800 € netto auf das Konto
  // 0890 und werden sofort abgeschrieben. Zufällige Käufe von Büromaschinen
  // (0860) oder Geschäftsausstattung (0870) müssen deshalb deutlich darüber
  // liegen, damit die Buchung eindeutig ist.
  const GWG_GRENZE_NETTO = 800;
  const BGA_MINDEST_NETTO = 1000;

  const geschaeftsfallTypen = [
    // Source-derived values; review when the underlying legal basis changes.
    {
      id: "tilgung_ve_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "4400",
      haben: "2800",
      min: 5000,
      max: 40000,
      belegtyp: "kontoauszug",
      artikel: "Zahlung Rechnung Nr. 874",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} begleicht eine offene Rechnung bei {schuldner} per Banküberweisung",
        "{kunde} überweist den ausstehenden Rechnungsbetrag an {schuldner}",
        "{kunde} zahlt eine offene Liefererschuld an {schuldner} durch Banküberweisung",
      ],
    },
    {
      id: "tilgung_ve_kasse",
      kat: "bestand",
      typ: "einfach",
      soll: "4400",
      haben: "2880",
      min: 500,
      max: 5000,
      belegtyp: null,
      artikel: "Barzahlung offene Rechnung Nr. 387",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} begleicht eine offene Rechnung bei {schuldner} in bar",
        "{kunde} zahlt eine Liefererschuld an {schuldner} in bar",
      ],
    },
    {
      id: "eingang_fo_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "2800",
      haben: "2400",
      min: 1000,
      max: 20000,
      belegtyp: "kontoauszug",
      artikel: "Bezahlung Rechnung",
      branchenKat: "alle",
      vorlagen: [
        "Unser Kunde {schuldner} begleicht seine offene Rechnung per Banküberweisung",
        "{schuldner} überweist uns den ausstehenden Rechnungsbetrag",
        "Es geht eine Überweisung von {schuldner} für eine offene Rechnung auf unserem Bankkonto ein",
      ],
    },
    {
      id: "eingang_fo_kasse",
      kat: "bestand",
      typ: "einfach",
      soll: "2880",
      haben: "2400",
      min: 200,
      max: 5000,
      belegtyp: null,
      artikel: "Barzahlung Kundenrechnung",
      branchenKat: "alle",
      vorlagen: [
        "Unser Kunde {schuldner} begleicht seine offene Rechnung in bar",
        "{schuldner} zahlt uns den offenen Rechnungsbetrag in bar",
      ],
    },
    {
      id: "tilgung_lbkv_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "4250",
      haben: "2800",
      min: 5000,
      max: 50000,
      belegtyp: "kontoauszug",
      artikel: "Tilgung langfr. Bankdarlehen",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} zahlt eine Darlehensrate per Banküberweisung zurück",
        "{kunde} tilgt eine Rate des langfristigen Bankdarlehens per Überweisung",
      ],
    },
    {
      id: "tilgung_kbkv_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "4200",
      haben: "2800",
      min: 3000,
      max: 20000,
      belegtyp: "kontoauszug",
      artikel: "Tilgung Kontokorrentkredit",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} tilgt den kurzfristigen Bankkredit durch Banküberweisung",
        "{kunde} begleicht einen Kredit mit Laufzeit von 10 Monaten per Lastschrift",
      ],
    },
    {
      id: "umwandlung_ve_kbkv",
      kat: "bestand",
      typ: "einfach",
      soll: "4400",
      haben: "4200",
      min: 5000,
      max: 40000,
      belegtyp: null,
      branchenKat: "alle",
      vorlagen: [
        "{kunde} wandelt eine Liefererschuld in einen kurzfristigen Bankkredit um",
        "Eine Verbindlichkeit gegenüber einem Lieferanten wird in einen kurzfristigen Kredit umgewandelt",
      ],
    },
    {
      id: "umwandlung_kbkv_lbkv",
      kat: "bestand",
      typ: "einfach",
      soll: "4200",
      haben: "4250",
      min: 5000,
      max: 40000,
      belegtyp: null,
      branchenKat: "alle",
      vorlagen: [
        "{kunde} wandelt einen kurzfristigen Bankkredit in einen langfristigen Bankkredit um",
        "Ein kurzfristiger Bankkredit wird in ein langfristiges Darlehen umgewandelt",
      ],
    },
    {
      id: "aufnahme_lbkv_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "2800",
      haben: "4250",
      min: 20000,
      max: 100000,
      belegtyp: "kontoauszug",
      artikel: "Aufnahme Bankdarlehen",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} nimmt ein langfristiges Bankdarlehen auf – der Betrag wird dem Konto gutgeschrieben",
        "{kunde} erhält einen Kredit mit einer Laufzeit von 2 Jahren, der auf das Bankkonto überwiesen wird",
      ],
    },
    {
      id: "bareinzahlung_bank",
      kat: "bestand",
      typ: "einfach",
      soll: "2800",
      haben: "2880",
      min: 1000,
      max: 10000,
      belegtyp: "kontoauszug",
      artikel: "Bareinzahlung",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} zahlt Bargeld aus der Kasse auf das Bankkonto ein",
        "{kunde} legt einen Teil des Kassenbestands auf das Bankkonto",
      ],
    },
    {
      id: "barabhebung_kasse",
      kat: "bestand",
      typ: "einfach",
      soll: "2880",
      haben: "2800",
      min: 500,
      max: 5000,
      belegtyp: "kontoauszug",
      artikel: "Barabhebung",
      branchenKat: "alle",
      vorlagen: [
        "{kunde} hebt Bargeld vom Bankkonto ab",
        "{kunde} entnimmt dem Bankkonto Bargeld für die Kasse",
      ],
    },

    // Source-derived values; review when the underlying legal basis changes.
    {
      id: "kauf_awr_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "6000",
      haben: "4400",
      werkstoff: "AWR",
      min: 2000,
      max: 20000,
      belegtyp: "rechnung",
      branchenKat: "handel",
      einheit: "kg",
      artikelListe: ["Rohstoffe", "Holzbretter", "Stahlbleche"],
      vorlagen: [
        "{kunde} kauft {artikel}, es geht eine Eingangsrechnung ein",
        "Von {lieferant} werden {artikel} beschafft, eine Rechnung liegt vor",
        "{kunde} bezieht {artikel} gegen Rechnung",
      ],
    },
    {
      id: "kauf_awf_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "6010",
      haben: "4400",
      werkstoff: "AWF",
      min: 2000,
      max: 20000,
      belegtyp: "rechnung",
      branchenKat: "MA",
      einheit: "Stück",
      artikelListe: ["Fremdbauteile", "Schaltwerke", "Bremssättel"],
      vorlagen: [
        "{kunde} bezieht {artikel} auf Ziel, eine Eingangsrechnung geht ein",
        "{kunde} kauft {artikel} gegen Rechnung",
        "Für {kunde} liegt eine Rechnung über {artikel} vor",
      ],
    },
    {
      id: "kauf_awh_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "6020",
      haben: "4400",
      werkstoff: "AWH",
      min: 500,
      max: 5000,
      belegtyp: "rechnung",
      branchenKat: "handel",
      einheit: "kg",
      artikelListe: ["Hilfsstoffe", "Schrauben", "Klebstoff"],
      vorlagen: [
        "{kunde} kauft {artikel}, eine Eingangsrechnung geht ein",
        "{kunde} beschafft {artikel} auf Ziel",
        "Von {lieferant} werden {artikel} bezogen, eine Rechnung liegt vor",
      ],
    },
    {
      id: "kauf_awb_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "6030",
      haben: "4400",
      werkstoff: "AWB",
      min: 500,
      max: 8000,
      belegtyp: "rechnung",
      branchenKat: "alle",
      einheit: "Ltr.",
      artikelListe: ["Betriebsstoffe", "Strom", "Schmierstoffe"],
      vorlagen: [
        "{kunde} erhält eine Rechnung über {artikel}",
        "Für {kunde} geht eine Rechnung über {artikel} ein",
        "{kunde} beschafft {artikel} auf Ziel, eine Rechnung liegt vor",
      ],
    },
    {
      id: "kauf_awr_bar",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "6000",
      haben: "2880",
      werkstoff: "AWR",
      min: 200,
      max: 2000,
      belegtyp: "kassenbon",
      branchenKat: "handel",
      einheit: "kg",
      artikelListe: ["Rohstoffe", "Holzbretter", "Stahlbleche"],
      vorlagen: [
        "{kunde} kauft {artikel} in bar, ein Kassenbon liegt vor",
        "{kunde} bezahlt {artikel} bar an der Kasse",
      ],
    },
    {
      id: "kauf_bga_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "0870",
      haben: "4400",
      // Über der GWG-Grenze (800 € netto): sonst wäre das Wirtschaftsgut ein
      // geringwertiges Wirtschaftsgut (0890) und nicht der BGA zuzuordnen.
      min: 1000,
      max: 8000,
      belegtyp: "rechnung",
      branchenKat: "BGA",
      einheit: "Stück",
      artikelListe: [
        "Funktionsmöbel für das Büro",
        "Büromöbel",
        "Schreibtische und Stühle",
      ],
      vorlagen: [
        "{kunde} kauft {artikel} auf Ziel, hierfür geht eine Rechnung ein",
        "{kunde} erwirbt {artikel} gegen Rechnung",
      ],
    },
    {
      id: "kauf_bm_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "0860",
      haben: "4400",
      // Über der GWG-Grenze (800 € netto): sonst wäre ein Drucker ein
      // geringwertiges Wirtschaftsgut (0890) und nicht Büromaschinen.
      // Obergrenze bewusst niedrig – Büromaschinen sind keine Großinvestition.
      min: 1000,
      max: 3000,
      belegtyp: "rechnung",
      branchenKat: "BGA",
      einheit: "Stück",
      artikelListe: ["Drucker", "Multifunktionsgerät", "Kopierer"],
      sachanlageTyp: { prefixe: ["T", "M", "K"], ziffern: [1, 99] },
      vorlagen: [
        "{kunde} kauft {artikel} auf Ziel, es geht eine Rechnung ein",
        "{kunde} erwirbt {artikel} gegen Rechnung",
      ],
    },
    {
      id: "kauf_ma_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "0700",
      haben: "4400",
      min: 20000,
      max: 150000,
      belegtyp: "rechnung",
      branchenKat: "MA",
      einheit: "Stück",
      artikelListe: ["Fertigungsmaschine", "Stanzmaschine", "CNC-Fräse"],
      sachanlageTyp: { prefixe: ["F", "S", "C"], ziffern: [100, 999] },
      vorlagen: [
        "{kunde} kauft {artikel} gegen Rechnung",
        "{kunde} schafft {artikel} auf Ziel an, es geht eine Rechnung ein",
      ],
    },
    {
      id: "kauf_fp_ziel",
      kat: "einkauf",
      typ: "einfach_ust",
      soll: "0840",
      haben: "4400",
      min: 30000,
      max: 80000,
      belegtyp: "rechnung",
      branchenKat: "FP",
      einheit: "Stück",
      artikelListe: ["Lieferwagen", "Kastenwagen", "Transporter"],
      vorlagen: [
        "{kunde} kauft einen neuen Lieferwagen auf Ziel, hierfür geht eine Rechnung ein",
        "{kunde} schafft einen Kastenwagen auf Ziel an, es geht eine Rechnung ein",
      ],
    },

    // Source-derived values; review when the underlying legal basis changes.
    {
      id: "verkauf_uefe_fo",
      kat: "verkauf",
      typ: "verkauf_ust",
      soll: "2400",
      haben: "5000",
      min: 2000,
      max: 30000,
      belegtyp: "rechnung",
      branchenKat: "alle",
      einheit: "Stück",
      artikelListe: ["eigene Erzeugnisse"],
      vorlagen: [
        "{kunde} stellt eine Ausgangsrechnung für {artikel} aus",
        "{kunde} liefert {artikel} auf Ziel",
        "{kunde} verkauft {artikel} gegen Rechnung",
        "{kunde} sendet eine Rechnung über {artikel} an einen Kunden",
      ],
    },
    {
      id: "verkauf_fp_fo",
      kat: "verkauf",
      typ: "verkauf_ust",
      soll: "2400",
      haben: "0840",
      min: 5000,
      max: 40000,
      belegtyp: "rechnung",
      branchenKat: "alle",
      einheit: "Stück",
      artikelListe: ["PKW (gebraucht)", "Firmenfahrzeug (gebraucht)", "Transporter (gebraucht)"],
      vorlagen: [
        "{kunde} verkauft einen gebrauchten Firmenwagen auf Rechnung",
        "{kunde} veräußert ein altes Firmenfahrzeug gegen Rechnung",
      ],
    },
    {
      id: "verkauf_ma_fo",
      kat: "verkauf",
      typ: "verkauf_ust",
      soll: "2400",
      haben: "0700",
      min: 3000,
      max: 30000,
      belegtyp: "rechnung",
      branchenKat: "MA",
      einheit: "Stück",
      artikelListe: ["Fertigungsmaschine (gebraucht)", "Drehmaschine (gebraucht)", "Stanzmaschine (gebraucht)"],
      vorlagen: [
        "{kunde} verkauft eine gebrauchte Fertigungsmaschine auf Rechnung",
        "{kunde} veräußert eine ausgemusterte Drehmaschine gegen Rechnung",
      ],
    },
    {
      id: "verkauf_bm_fo",
      kat: "verkauf",
      typ: "verkauf_ust",
      soll: "2400",
      haben: "0860",
      min: 300,
      max: 3000,
      belegtyp: "rechnung",
      branchenKat: "alle",
      einheit: "Stück",
      artikelListe: ["Computer (gebraucht)", "Bürotechnik (gebraucht)", "Drucker (gebraucht)"],
      vorlagen: [
        "{kunde} verkauft einen gebrauchten Computer auf Rechnung",
        "{kunde} veräußert ausgemusterte Bürotechnik auf Rechnung",
      ],
    },

    // Source-derived values; review when the underlying legal basis changes.
    {
      id: "kauf_lw_ka_ve",
      kat: "einkauf",
      typ: "zusammengesetzt",
      form: "kauf_teilzahlung",
      soll: "0840",
      haben: ["2880", "4400"],
      min: 40000,
      max: 80000,
      anteilKasse: [0.1, 0.3],
      zahlungA: "bar",
      zahlungB: "auf Ziel",
      belegtyp: null,
      branchenKat: "FP",
      einheit: "Stück",
      artikelListe: ["Lieferwagen", "Kastenwagen", "Transporter"],
      vorlagen: [
        "{kunde} kauft einen neuen Lieferwagen",
        "{kunde} erwirbt einen neuen Kastenwagen",
      ],
    },
    {
      id: "kauf_lw_bk_ve",
      kat: "einkauf",
      typ: "zusammengesetzt",
      form: "kauf_teilzahlung",
      soll: "0840",
      haben: ["2800", "4400"],
      min: 40000,
      max: 100000,
      anteilKasse: [0.15, 0.4],
      zahlungA: "per Banküberweisung",
      zahlungB: "auf Ziel",
      belegtyp: null,
      branchenKat: "FP",
      einheit: "Stück",
      artikelListe: ["Lieferwagen", "Transporter", "Kastenwagen"],
      vorlagen: [
        "{kunde} kauft einen neuen Lieferwagen",
        "{kunde} schafft einen neuen Transporter an",
      ],
    },
    {
      id: "kauf_ma_bk_ve",
      kat: "einkauf",
      typ: "zusammengesetzt",
      form: "kauf_teilzahlung",
      soll: "0700",
      haben: ["2800", "4400"],
      min: 50000,
      max: 200000,
      anteilKasse: [0.2, 0.5],
      zahlungA: "per Banküberweisung",
      zahlungB: "auf Ziel",
      belegtyp: null,
      branchenKat: "MA",
      einheit: "Stück",
      artikelListe: ["Fertigungsmaschine", "Stanzmaschine", "CNC-Fräse"],
      sachanlageTyp: { prefixe: ["F", "S", "C"], ziffern: [100, 999] },
      vorlagen: [
        "{kunde} kauft {artikel}",
        "{kunde} erwirbt {artikel}",
      ],
    },
    {
      id: "verkauf_bm_ka_bk",
      kat: "verkauf",
      typ: "zusammengesetzt",
      form: "verkauf_teilzahlung",
      soll: ["2880", "2800"],
      haben: "0860",
      min: 500,
      max: 3000,
      anteilKasse: [0.15, 0.4],
      zahlungA: "bar",
      zahlungB: "per Banküberweisung",
      belegtyp: null,
      branchenKat: "alle",
      einheit: "Stück",
      artikelListe: ["Computer (gebraucht)", "Bürotechnik (gebraucht)", "Drucker (gebraucht)"],
      vorlagen: [
        "{kunde} verkauft einen gebrauchten Computer",
        "{kunde} veräußert ausgemusterte Bürotechnik",
      ],
    },
    {
      id: "tilgung_ve_ka_bk",
      kat: "bestand",
      typ: "zusammengesetzt",
      form: "tilgung_teilzahlung",
      soll: "4400",
      haben: ["2880", "2800"],
      min: 2000,
      max: 20000,
      anteilKasse: [0.1, 0.3],
      zahlungA: "bar",
      zahlungB: "per Banküberweisung",
      belegtyp: null,
      branchenKat: "alle",
      artikel: "Zahlung Lieferantenrechnung",
      vorlagen: [
        "{kunde} begleicht eine offene Rechnung bei {schuldner}",
        "{kunde} zahlt eine Liefererschuld an {schuldner}",
      ],
    },
  ];

  // ==========================================================================
  // Companies (from unternehmen.yml / fallback)
  // ==========================================================================

  const schuldnerFallback = [
    "Sport-Haus AG",
    "Bäckerei Schreiber",
    "Kindergarten Kunterbunt",
    "Möbel Braun OHG",
    "Autohaus Schmidt GmbH",
    "Hotel Sonne KG",
    "Druckerei Haas GmbH",
    "Schreinerei Huber GmbH",
  ];

  const lieferantFallback = {
    MA: "Maschinenbau Fischer KG",
    handel: "Großhandel Meyer GmbH",
    BGA: "Bürobedarf Hofmann",
    FP: "Autohaus Schmidt GmbH",
    alle: "Lieferant AG",
  };

  const branchenKatMap = {
    MA: ["Maschinen"],
    handel: ["Einzelhandel", "Großhandel"],
    BGA: ["Büro"],
    FP: ["Fuhrpark"],
    alle: null,
  };

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let unternehmenCache = null;
  let unternehmenNachIdCache = null;

  /**
   * Implements alleUnternehmen.
   *
   * @returns {unknown}
   */
  function alleUnternehmen() {
    if (!unternehmenCache) {
      unternehmenCache = (window.yamlData || [])
        .map((c) => c?.unternehmen)
        .filter((u) => u && u.name);
    }
    return unternehmenCache;
  }

  /**
   * Implements firmenName.
   *
   * @param {any} u
   * @returns {unknown}
   */
  function firmenName(u) {
    const name = textOder(u?.name, "");
    const rechtsform = textOder(u?.rechtsform, "");
    return rechtsform ? `${name} ${rechtsform}` : name;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements alsUnternehmen.
   *
   * @param {any} u
   * @returns {unknown}
   */
  function alsUnternehmen(u) {
    const name = textOder(u?.name, "");
    return { name, anzeige: name ? firmenName(u) : name };
  }

  /**
   * Implements alsFallback.
   *
   * @param {any} name
   * @returns {unknown}
   */
  function alsFallback(name) {
    return { name, anzeige: name };
  }

  /**
   * Implements aktuellesUnternehmen.
   *
   * @returns {unknown}
   */
  function aktuellesUnternehmen() {
    const name = document.getElementById("laufendKundeLB")?.value?.trim();
    return alleUnternehmen().find((u) => u.name === name) || null;
  }

  /**
   * Implements getZufallsGegenunternehmen.
   *
   * @returns {unknown}
   */
  function getZufallsGegenunternehmen() {
    const aktuell = document.getElementById("laufendKundeLB")?.value?.trim() || "";
    const verfuegbar = alleUnternehmen().filter((u) => u.name !== aktuell);
    if (verfuegbar.length) return alsUnternehmen(pick(verfuegbar));
    return alsFallback(pick(schuldnerFallback));
  }

  /**
   * Implements getZufallsLieferant.
   *
   * @param {any} branchenKat
   * @returns {unknown}
   */
  function getZufallsLieferant(branchenKat) {
    const aktuell = document.getElementById("laufendKundeLB")?.value?.trim() || "";
    const erlaubt = branchenKatMap[branchenKat] || null;
    const passend = alleUnternehmen().filter((u) => {
      if (u.name === aktuell) return false;
      return !erlaubt || erlaubt.includes(u.branche);
    });
    if (passend.length) return alsUnternehmen(pick(passend));
    const alle = alleUnternehmen().filter((u) => u.name !== aktuell);
    if (alle.length) return alsUnternehmen(pick(alle));
    return alsFallback(lieferantFallback[branchenKat] || lieferantFallback.alle);
  }

  // Artikel / Einheit aus dem Modellunternehmen (werkstoffe bzw.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements werkstoffListe.
   *
   * @param {any} t
   * @param {any} firma
   * @returns {unknown}
   */
  function werkstoffListe(t, firma) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    return firma?.werkstoffe?.[t.werkstoff]?.length ? firma.werkstoffe[t.werkstoff] : [];
  }

  /**
   * Implements fertigerzeugnisListe.
   *
   * @param {any} firma
   * @returns {unknown}
   */
  function fertigerzeugnisListe(firma) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const fe = firma?.fertigerzeugnisse || firma?.ferigerzeugnisse;
    const listen = Array.isArray(fe)
      ? [fe]
      : fe && typeof fe === "object"
        ? Object.values(fe)
        : [];
    return listen
      .flat()
      .filter((p) => p && typeof p === "object")
      .map((p) => ({ name: textOder(p.name, ""), einheit: p.einheit }))
      .filter((p) => p.name);
  }

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements lieferantNachId.
   *
   * @param {any} id
   * @returns {unknown}
   */
  function lieferantNachId(id) {
    if (!id) return null;
    if (!unternehmenNachIdCache) {
      unternehmenNachIdCache = new Map();
      (window.yamlData || []).forEach((c) => {
        const u = c?.unternehmen;
        if (u?.id !== undefined && u?.id !== null) {
          unternehmenNachIdCache.set(String(u.id).trim(), u);
        }
      });
    }
    const eintrag = unternehmenNachIdCache.get(String(id).trim());
    return eintrag ? alsUnternehmen(eintrag) : null;
  }

  /**
   * Implements mitTypBezeichnung.
   *
   * @param {any} artikel
   * @param {any} regel
   * @returns {unknown}
   */
  function mitTypBezeichnung(artikel, regel) {
    if (!regel || !artikel) return artikel;
    const prefix = pick(regel.prefixe);
    const [min, max] = regel.ziffern || [1, 99];
    const nummer = Math.floor(Math.random() * (max - min + 1)) + min;
    return `${artikel} ${prefix}${nummer}`;
  }

  // Geräte, die im Aufgabentext mit unbestimmtem Artikel im Akkusativ stehen
  // ("kauft einen Drucker"), damit die Formulierung sprachlich passt.
  const AKKUSATIV_ARTIKEL = {
    Drucker: "einen",
    Kopierer: "einen",
    Multifunktionsgerät: "ein",
  };

  /**
   * Setzt bei bekannten Geräten den unbestimmten Artikel im Akkusativ davor.
   *
   * @param {string} artikel
   * @returns {string} z. B. "einen Drucker" oder unverändert den Artikelnamen.
   */
  function mitAkkusativArtikel(artikel) {
    const wort = String(artikel || "").trim();
    const begleiter = AKKUSATIV_ARTIKEL[wort];
    return begleiter ? `${begleiter} ${wort}` : artikel;
  }

  /**
   * Implements artikelFuerTyp.
   *
   * @param {any} t
   * @param {any} vorlagenIdx
   * @returns {unknown}
   */
  function artikelFuerTyp(t, vorlagenIdx) {
    const firma = aktuellesUnternehmen();
    const fallbackArtikel =
      t.artikelListe?.[vorlagenIdx % (t.artikelListe?.length || 1)] ||
      t.artikel ||
      "Artikel";
    // Generischer Oberbegriff, wenn die YAML keine passenden Werkstoffe hat.
    const generisch = t.artikelListe?.[0] || t.artikel || "Artikel";

    let artikel = fallbackArtikel;
    let einheit = t.einheit || "Stück";
    let lieferantId = null;

    if (t.kat === "einkauf" && t.werkstoff) {
      const wsListe = werkstoffListe(t, firma);
      if (wsListe.length) {
        const ws = pick(wsListe);
        artikel = textOder(ws?.name, generisch);
        einheit = textOder(ws?.einheit, einheit);
        lieferantId = ws?.stammlieferant || null;
      } else {
        artikel = generisch;
      }
    } else if (t.kat === "verkauf") {
      const produkte = fertigerzeugnisListe(firma);
      if (produkte.length) {
        const fe = pick(produkte);
        artikel = textOder(fe.name, fallbackArtikel);
        einheit = textOder(fe.einheit, einheit);
      }
    }

    if (t.sachanlageTyp) {
      // Die Typbezeichnung (z. B. "Drucker K38") steht nur im Beleg, nicht im
      // Aufgabentext.
      return {
        artikel,
        artikelBeleg: mitTypBezeichnung(artikel, t.sachanlageTyp),
        einheit,
        lieferantId,
      };
    }

    return { artikel, artikelBeleg: artikel, einheit, lieferantId };
  }

  // ==========================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ==========================================================================

  const alsArray = (v) => (Array.isArray(v) ? v : [v]);

  /**
   * Implements istZusammengesetzt.
   *
   * @param {any} t
   * @returns {unknown}
   */
  function istZusammengesetzt(t) {
    return t.typ === "zusammengesetzt";
  }

  /**
   * Implements istMitUst.
   *
   * @param {any} t
   * @returns {unknown}
   */
  function istMitUst(t) {
    return t.typ === "einfach_ust" || t.typ === "verkauf_ust" || istZusammengesetzt(t) && t.form !== "tilgung_teilzahlung";
  }

  // Source-derived values; review when the underlying legal basis changes.
  const kontFilterCache = new WeakMap();
  /**
   * Implements kontFilterFuer.
   *
   * @param {any} t
   * @returns {unknown}
   */
  function kontFilterFuer(t) {
    let filter = kontFilterCache.get(t);
    if (filter) return filter;
    const set = new Set([...alsArray(t.soll), ...alsArray(t.haben)]);
    if (istMitUst(t)) set.add(t.typ === "verkauf_ust" || t.form === "verkauf_teilzahlung" ? "4800" : "2600");
    filter = [...set];
    kontFilterCache.set(t, filter);
    return filter;
  }

  /**
   * Implements generateRandomBetrag.
   *
   * @param {any} t
   * @returns {unknown}
   */
  function generateRandomBetrag(t) {
    const spanne = t.max - t.min;
    const schritt = spanne > 100000 ? 5000 : spanne > 20000 ? 1000 : spanne > 5000 ? 500 : spanne > 2000 ? 100 : 50;
    const minR = Math.ceil(t.min / schritt) * schritt;
    const steps = Math.max(1, Math.floor((t.max - minR) / schritt));
    return minR + Math.floor(Math.random() * (steps + 1)) * schritt;
  }

  /**
   * Implements runde.
   *
   * @param {any} val
   * @param {any} schritt
   * @returns {unknown}
   */
  function runde(val, schritt) {
    return Math.round(val / schritt) * schritt;
  }

  // ==========================================================================
  // KONTEN-AUSWAHL
  // ==========================================================================

  let alleKontenCache = null;
  /**
   * Implements alleVerwendetenKonten.
   *
   * @returns {unknown}
   */
  function alleVerwendetenKonten() {
    if (!alleKontenCache) {
      const set = new Set();
      geschaeftsfallTypen.forEach((t) => kontFilterFuer(t).forEach((nr) => set.add(nr)));
      alleKontenCache = [...set].sort((a, b) => a.localeCompare(b));
    }
    return alleKontenCache;
  }

  /**
   * Implements initializeKontoAuswahl.
   *
   * @returns {unknown}
   */
  function initializeKontoAuswahl() {
    const grid = document.getElementById("kontoGridLB");
    if (!grid) return;
    grid.innerHTML = "";

    const typen = [
      { art: "aktiv", label: "Aktivkonten" },
      { art: "passiv", label: "Passivkonten" },
      { art: "ertrag", label: "Ertragskonten" },
      { art: "aufwand", label: "Aufwandskonten" },
      { art: "abschluss", label: "Abschlusskonten" },
    ];
    const nachArt = new Map();
    alleVerwendetenKonten().forEach((nr) => {
      const konto = getKonto(nr);
      const art = konto?.art || "aufwand";
      if (!nachArt.has(art)) nachArt.set(art, []);
      nachArt.get(art).push({ nr, konto });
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

      eintraege.forEach(({ nr, konto }) => {
        const item = document.createElement("div");
        item.className = "konto-checkbox-item";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.id = `kontoLB-${nr}`;
        cb.value = nr;
        cb.checked = true;
        cb.onchange = updateAuswahlInfo;

        const lbl = document.createElement("label");
        lbl.className = "konto-label";
        lbl.htmlFor = cb.id;
        lbl.title = konto?.name || "";

        const nummer = document.createElement("div");
        nummer.className = "konto-nummer";
        nummer.textContent = k(nr);

        const beschreibung = document.createElement("div");
        beschreibung.className = "konto-beschreibung";
        beschreibung.textContent = konto?.name || "";

        lbl.appendChild(nummer);
        lbl.appendChild(beschreibung);
        item.appendChild(cb);
        item.appendChild(lbl);
        liste.appendChild(item);
      });

      feld.appendChild(liste);
      grid.appendChild(feld);
    });

    updateAuswahlInfo();
  }

  /**
   * Implements updateAuswahlInfo.
   *
   * @returns {unknown}
   */
  function updateAuswahlInfo() {
    const info = document.getElementById("auswahlInfoLB");
    if (!info) return;
    const checkboxes = document.querySelectorAll('#kontoGridLB input[type="checkbox"]');
    const checked = Array.from(checkboxes).filter((cb) => cb.checked).length;
    if (checked === 0) {
      info.textContent = "⚠️ Keine Konten ausgewählt – es werden alle Geschäftsfälle verwendet";
      info.style.background = "#fff3cd";
      info.style.color = "#856404";
    } else if (checked === checkboxes.length) {
      info.textContent = "✓ Alle Konten ausgewählt";
      info.style.background = "#d4edda";
      info.style.color = "#155724";
    } else {
      info.textContent = `✓ ${checked} von ${checkboxes.length} Konten ausgewählt`;
      info.style.background = "#d1ecf1";
      info.style.color = "#0c5460";
    }
  }

  /**
   * Implements alleKontenAuswaehlen.
   *
   * @returns {unknown}
   */
  function alleKontenAuswaehlen() {
    document.querySelectorAll('#kontoGridLB input[type="checkbox"]').forEach((cb) => (cb.checked = true));
    updateAuswahlInfo();
  }

  /**
   * Implements alleKontenAbwaehlen.
   *
   * @returns {unknown}
   */
  function alleKontenAbwaehlen() {
    document.querySelectorAll('#kontoGridLB input[type="checkbox"]').forEach((cb) => (cb.checked = false));
    updateAuswahlInfo();
  }

  /**
   * Implements getAusgewaehlteKonten.
   *
   * @returns {unknown}
   */
  function getAusgewaehlteKonten() {
    return Array.from(document.querySelectorAll('#kontoGridLB input[type="checkbox"]:checked')).map((cb) => cb.value);
  }

  // ==========================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ==========================================================================

  /**
   * Implements erstelleZufallsGeschaeftsfall.
   *
   * @param {any} ausgewaehlte
   * @returns {unknown}
   */
  function erstelleZufallsGeschaeftsfall(ausgewaehlte) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const ustSatzZeigen = true;
    const kontenAuswahl = new Set(ausgewaehlte || getAusgewaehlteKonten());

    const verfuegbar = geschaeftsfallTypen.filter((t) => {
      if (!Array.isArray(t.vorlagen) || !t.vorlagen.length) return false;
      if (kontenAuswahl.size > 0) {
        return kontFilterFuer(t).every((nr) => kontenAuswahl.has(nr));
      }
      return true;
    });

    if (!verfuegbar.length) return null;

    const t = pick(verfuegbar);
    const schuldner = getZufallsGegenunternehmen();
    const ustProzent = UST_SATZ;
    const satz = ustProzent / 100;

    const vorlagenIdx = Math.floor(Math.random() * t.vorlagen.length);
    const { artikel, artikelBeleg, einheit, lieferantId } = artikelFuerTyp(
      t,
      vorlagenIdx,
    );
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const lieferant = lieferantId
      ? lieferantNachId(lieferantId) ||
        alsFallback(lieferantFallback[t.branchenKat] || lieferantFallback.alle)
      : getZufallsLieferant(t.branchenKat || "alle");

    let nettoBetrag = generateRandomBetrag(t);
    if (istMitUst(t)) {
      const ustSchritt = nettoBetrag >= 10000 ? 1000 : 100;
      nettoBetrag = runde(nettoBetrag, ustSchritt);
      if (nettoBetrag < t.min) nettoBetrag += ustSchritt;
    }

    // Sicherheitsnetz GWG: Käufe von Büromaschinen (0860) und sonstiger
    // Geschäftsausstattung (0870) bleiben oberhalb der GWG-Grenze, damit die
    // Zuordnung zur Sachanlage eindeutig ist (sonst Konto 0890).
    if (
      t.kat === "einkauf" &&
      (t.soll === "0860" || t.soll === "0870") &&
      nettoBetrag <= GWG_GRENZE_NETTO
    ) {
      nettoBetrag = BGA_MINDEST_NETTO;
    }

    const ustBetrag = istMitUst(t) ? roundToTwoDecimals(nettoBetrag * satz) : 0;
    const bruttoBetrag = istMitUst(t) ? roundToTwoDecimals(nettoBetrag + ustBetrag) : nettoBetrag;

    let anteil1 = 0;
    let anteil2 = 0;
    if (istZusammengesetzt(t)) {
      const [aMin, aMax] = t.anteilKasse;
      const basis = bruttoBetrag;
      const schritt = basis >= 20000 ? 1000 : basis >= 2000 ? 100 : 10;
      anteil1 = runde(basis * (aMin + Math.random() * (aMax - aMin)), schritt);
      anteil1 = Math.max(Math.min(schritt, 20), Math.min(anteil1, basis - Math.min(schritt, 20)));
      anteil2 = roundToTwoDecimals(basis - anteil1);
    }

    // Aufgabentext: Geräte mit unbestimmtem Artikel ("kauft einen Drucker").
    // Die Typbezeichnung aus dem Beleg bleibt hier bewusst weg.
    const istVerkauf = t.kat === "verkauf";
    let vorlage = t.vorlagen[vorlagenIdx]
      .replace("{kunde}", kunde)
      .replace("{schuldner}", schuldner.anzeige)
      .replace("{lieferant}", lieferant.anzeige)
      .replace("{artikel}", mitAkkusativArtikel(artikel));

    let betragText = formatCurrency(nettoBetrag);
    if (istMitUst(t)) {
      const bruttoAngegeben = Math.random() < 0.5;
      betragText = `${formatCurrency(bruttoAngegeben ? bruttoBetrag : nettoBetrag)}${bruttoAngegeben ? " brutto" : " netto"}`;
      if (ustSatzZeigen) betragText += ` (USt ${ustProzent} %)`;
    }

    let text;
    if (istZusammengesetzt(t)) {
      const gesamt = istMitUst(t)
        ? `${formatCurrency(bruttoBetrag)} brutto${ustSatzZeigen ? ` (USt ${ustProzent} %)` : ""}`
        : formatCurrency(nettoBetrag);
      text =
        `${vorlage} in Höhe von ${gesamt}. ` +
        `${formatCurrency(anteil1)} werden ${t.zahlungA || "bar"} bezahlt, ` +
        `${formatCurrency(anteil2)} ${t.zahlungB || "auf Ziel"}.`;
    } else {
      text = `${vorlage} in Höhe von ${betragText}.`;
    }

    return {
      text,
      typ: t,
      // Source-derived values; review when the underlying legal basis changes.
      schuldner: schuldner.name,
      lieferant: lieferant.name,
      artikel,
      artikelBeleg: artikelBeleg || artikel,
      einheit,
      nettoBetrag,
      ustBetrag,
      bruttoBetrag,
      anteil1,
      anteil2,
      ustProzent,
      betrag: istMitUst(t) ? bruttoBetrag : nettoBetrag,
    };
  }

  // ==========================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ==========================================================================

  /**
   * Implements td.
   *
   * @param {any} content
   * @param {any} align
   * @param {any} minW
   * @returns {unknown}
   */
  function td(content, align = "left", minW = 150) {
    return `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:${minW}px;min-width:${minW}px;text-align:${align}" tabindex="1">${content}</td>`;
  }

  /**
   * Implements tdCenter.
   *
   * @param {any} content
   * @returns {unknown}
   */
  function tdCenter(content) {
    return `<td style="text-align:center;width:90px;white-space:nowrap;min-width:50px" tabindex="1">${content}</td>`;
  }

  /**
   * Implements tableWrap.
   *
   * @param {any} rows
   * @returns {unknown}
   */
  function tableWrap(rows) {
    return `<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:620px;margin:0 0 6px"><tbody>${rows}</tbody></table><br>`;
  }

  /**
   * Implements buchungssatzHtml.
   *
   * @param {any} gf
   * @returns {unknown}
   */
  function buchungssatzHtml(gf) {
    const t = gf.typ;
    const g = (v) => formatCurrency(v);

    if (t.typ === "einfach") {
      return tableWrap(
        `<tr>${td(k(t.soll))}${td(g(gf.betrag), "right")}${tdCenter("an")}${td(k(t.haben))}${td(g(gf.betrag), "right")}</tr>`,
      );
    }

    if (t.typ === "einfach_ust") {
      return tableWrap(
        `<tr>${td(k(t.soll))}${td(g(gf.nettoBetrag), "right")}${tdCenter("")}${td("")}${td("", "right")}</tr>` +
          `<tr>${td(k("2600"))}${td(g(gf.ustBetrag), "right")}${tdCenter("an")}${td(k(t.haben))}${td(g(gf.bruttoBetrag), "right")}</tr>`,
      );
    }

    if (t.typ === "verkauf_ust") {
      return tableWrap(
        `<tr>${td(k(t.soll))}${td(g(gf.bruttoBetrag), "right")}${tdCenter("an")}${td(k(t.haben))}${td(g(gf.nettoBetrag), "right")}</tr>` +
          `<tr>${td("")}${td("", "right")}${tdCenter("")}${td(k("4800"))}${td(g(gf.ustBetrag), "right")}</tr>`,
      );
    }

    // Source-derived values; review when the underlying legal basis changes.
    if (t.form === "kauf_teilzahlung") {
      return tableWrap(
        `<tr>${td(k(t.soll))}${td(g(gf.nettoBetrag), "right")}${tdCenter("")}${td("")}${td("", "right")}</tr>` +
          `<tr>${td(k("2600"))}${td(g(gf.ustBetrag), "right")}${tdCenter("an")}${td(k(t.haben[0]))}${td(g(gf.anteil1), "right")}</tr>` +
          `<tr>${td("")}${td("", "right")}${tdCenter("")}${td(k(t.haben[1]))}${td(g(gf.anteil2), "right")}</tr>`,
      );
    }

    if (t.form === "verkauf_teilzahlung") {
      return tableWrap(
        `<tr>${td(k(t.soll[0]))}${td(g(gf.anteil1), "right")}${tdCenter("")}${td("")}${td("", "right")}</tr>` +
          `<tr>${td(k(t.soll[1]))}${td(g(gf.anteil2), "right")}${tdCenter("an")}${td(k(t.haben))}${td(g(gf.nettoBetrag), "right")}</tr>` +
          `<tr>${td("")}${td("", "right")}${tdCenter("")}${td(k("4800"))}${td(g(gf.ustBetrag), "right")}</tr>`,
      );
    }

    if (t.form === "tilgung_teilzahlung") {
      return tableWrap(
        `<tr>${td(k(t.soll))}${td(g(gf.nettoBetrag), "right")}${tdCenter("an")}${td(k(t.haben[0]))}${td(g(gf.anteil1), "right")}</tr>` +
          `<tr>${td("")}${td("", "right")}${tdCenter("")}${td(k(t.haben[1]))}${td(g(gf.anteil2), "right")}</tr>`,
      );
    }

    return tableWrap(
      `<tr>${td(k(t.soll))}${td(g(gf.betrag), "right")}${tdCenter("an")}${td(k(t.haben))}${td(g(gf.betrag), "right")}</tr>`,
    );
  }

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements buchungssatzText.
   *
   * @param {any} gf
   * @returns {unknown}
   */
  function buchungssatzText(gf) {
    const t = gf.typ;
    const g = (v) => formatCurrency(v);
    if (t.typ === "einfach") return `${k(t.soll)} ${g(gf.betrag)} an ${k(t.haben)} ${g(gf.betrag)}`;
    if (t.typ === "einfach_ust") return `${k(t.soll)} ${g(gf.nettoBetrag)}\n${k("2600")} ${g(gf.ustBetrag)} an ${k(t.haben)} ${g(gf.bruttoBetrag)}`;
    if (t.typ === "verkauf_ust") return `${k(t.soll)} ${g(gf.bruttoBetrag)} an ${k(t.haben)} ${g(gf.nettoBetrag)}\n${" ".repeat(18)}${k("4800")} ${g(gf.ustBetrag)}`;
    if (t.form === "kauf_teilzahlung") return `${k(t.soll)} ${g(gf.nettoBetrag)}\n${k("2600")} ${g(gf.ustBetrag)} an ${k(t.haben[0])} ${g(gf.anteil1)}\n${" ".repeat(18)}${k(t.haben[1])} ${g(gf.anteil2)}`;
    if (t.form === "verkauf_teilzahlung") return `${k(t.soll[0])} ${g(gf.anteil1)}\n${k(t.soll[1])} ${g(gf.anteil2)} an ${k(t.haben)} ${g(gf.nettoBetrag)}\n${" ".repeat(18)}${k("4800")} ${g(gf.ustBetrag)}`;
    if (t.form === "tilgung_teilzahlung") return `${k(t.soll)} ${g(gf.nettoBetrag)} an ${k(t.haben[0])} ${g(gf.anteil1)}\n${" ".repeat(18)}${k(t.haben[1])} ${g(gf.anteil2)}`;
    return "";
  }

  // ==========================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ==========================================================================

  /**
   * Implements datumsTeileHeute.
   *
   * @returns {unknown}
   */
  function datumsTeileHeute() {
    const jetzt = new Date();
    return {
      tag: String(jetzt.getDate()).padStart(2, "0"),
      monat: String(jetzt.getMonth() + 1).padStart(2, "0"),
      jahr: String(jetzt.getFullYear()),
    };
  }

  /**
   * Implements belegUrl.
   *
   * @param {any} gf
   * @param {any} datums
   * @param {any} eigenes
   * @returns {unknown}
   */
  function belegUrl(gf, datums, eigenes) {
    const t = gf.typ;
    if (!t.belegtyp) return null;

    const p = new URLSearchParams();
    const d = datums || datumsTeileHeute();
    const eigenesUnternehmen =
      eigenes === undefined
        ? document.getElementById("laufendKundeLB")?.value?.trim() || ""
        : eigenes;

    p.set("beleg", t.belegtyp);

    if (t.belegtyp === "rechnung") {
      const verkauf = t.kat === "verkauf";
      if (verkauf) {
        if (eigenesUnternehmen) p.set("lieferer", eigenesUnternehmen);
        p.set("kunde", gf.schuldner);
      } else {
        p.set("lieferer", gf.lieferant);
        if (eigenesUnternehmen) p.set("kunde", eigenesUnternehmen);
      }
      p.set("artikel1", gf.artikelBeleg || gf.artikel);
      p.set("menge1", "1");
      p.set("einheit1", gf.einheit || "Stück");
      p.set("einzelpreis1", String(gf.nettoBetrag));
      p.set("umsatzsteuer", String(gf.ustProzent));
      p.set("tag", d.tag);
      p.set("monat", d.monat);
      p.set("jahr", d.jahr);
      p.set("zahlungsziel", "30");
      p.set("skonto", "2");
      p.set("skontofrist", "20");
    } else if (t.belegtyp === "kassenbon") {
      // Source-derived values; review when the underlying legal basis changes.
      p.set("iceer", gf.lieferant);
      if (eigenesUnternehmen) p.set("kunde", eigenesUnternehmen);
      p.set("bezeichnung", gf.artikelBeleg || gf.artikel);
      p.set("netto", String(gf.nettoBetrag));
      p.set("ust", String(gf.ustProzent));
      p.set("zahlungsart", "Barzahlung");
      p.set("tag", d.tag);
      p.set("monat", d.monat);
      p.set("jahr", d.jahr);
    } else if (t.belegtyp === "kontoauszug") {
      if (eigenesUnternehmen) p.set("kontoinhaber", eigenesUnternehmen);
      p.set("vorgang1", gf.artikel);
      const istEingang = alsArray(t.soll).includes("2800");
      p.set("wertstellung1", istEingang ? String(gf.betrag) : `-${gf.betrag}`);
      p.set("tag", d.tag);
      p.set("monat", d.monat);
      p.set("jahr", d.jahr);
    }

    return `belege.html?${p.toString()}`;
  }

  /**
   * Implements belegButtonHtml.
   *
   * @param {any} nummer
   * @param {any} gf
   * @param {any} datums
   * @param {any} eigenes
   * @returns {unknown}
   */
  function belegButtonHtml(nummer, gf, datums, eigenes) {
    const url = belegUrl(gf, datums, eigenes);
    if (!url) {
      return `<button disabled style="width:100%;padding:10px 12px;font-size:13px;margin-bottom:8px;color:#999;border:1px dashed #ccc;border-radius:4px;text-align:center">${nummer}. Kein Beleg nötig</button>`;
    }
    const namen = { rechnung: "Rechnung", kassenbon: "Kassenbon", kontoauszug: "Kontoauszug" };
    const name = namen[gf.typ.belegtyp] || "Beleg";
    return `<button class="geschaeftsfall-beleg-button" data-url="${escapeHtml(url)}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]' title="${escapeHtml(name)} für Aufgabe ${nummer} erstellen" style="width:100%;padding:10px 12px;font-size:14px;margin-bottom:8px">📄 ${nummer}. ${escapeHtml(name)} erstellen</button>`;
  }

  // ==========================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ==========================================================================

  /**
   * Implements setzeContainer.
   *
   * @param {any} html
   * @returns {unknown}
   */
  function setzeContainer(html) {
    const container = document.getElementById("ContainerLB");
    if (!container) return;
    try {
      if (window.JoditEditor && typeof window.JoditEditor.setContent === "function") {
        window.JoditEditor.setContent(container, html);
        return;
      }
    } catch (e) {
      console.warn("Jodit-SetContent fehlgeschlagen, nutze innerHTML", e);
    }
    container.innerHTML = html;
  }

  /**
   * Implements zeigeAufgaben.
   *
   * @returns {unknown}
   */
  function zeigeAufgaben() {
    // Nur ganze Zahlen im erlaubten Dropdown-Bereich akzeptieren.
    const roh = Number(document.getElementById("anzahlDropdownLB")?.value);
    const anzahl = Number.isFinite(roh) ? Math.min(MAX_GF, Math.max(1, Math.trunc(roh))) : 5;
    const buttonColumn = document.getElementById("button-columnLB");
    if (!buttonColumn) return;
    buttonColumn.innerHTML = "";

    const ausgewaehlte = getAusgewaehlteKonten();
    const testGf = erstelleZufallsGeschaeftsfall(ausgewaehlte);
    if (!testGf) {
      setzeContainer(
        `<div style="padding:14px 16px;background:#fff3cd;border:1px solid #ffc107;border-radius:5px;color:#856404;margin-top:16px">⚠️ <strong>Keine passenden Geschäftsfälle verfügbar.</strong><br>Bitte weitere Konten auswählen oder mehr Optionen aktivieren.</div>`,
      );
      return;
    }

    letzteGeschaeftsfaelle = [testGf];
    for (let i = 1; i < anzahl; i++) {
      const gf = erstelleZufallsGeschaeftsfall(ausgewaehlte);
      if (gf) letzteGeschaeftsfaelle.push(gf);
    }
    if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
      window.SCORMExport.setzeFaelle(
        letzteGeschaeftsfaelle.map((gf) => ({ text: gf.text || "" })),
      );
    }

    // Datum und Unternehmen einmal pro Generierung ermitteln, nicht pro Beleg.
    const datums = datumsTeileHeute();
    const eigenes = document.getElementById("laufendKundeLB")?.value?.trim() || "";

    const aufgaben = ["<h2>Laufende Buchungen mit Kontonummern</h2><h3>Bilde zu den Geschäftsfällen die Buchungssätze!</h3><ol>"];
    const loesungen = ['<h2 class="loesung">Lösung</h2>'];

    letzteGeschaeftsfaelle.forEach((gf, idx) => {
      const nr = idx + 1;
      aufgaben.push(`<li>${escapeHtml(gf.text)}</li>`);
      loesungen.push(`<div style="margin-top:1.5em"><strong>${nr}.</strong><br>${buchungssatzHtml(gf)}</div>`);

      const div = document.createElement("div");
      div.style.margin = "12px 0";
      div.innerHTML = belegButtonHtml(nr, gf, datums, eigenes);
      buttonColumn.appendChild(div);
    });

    aufgaben.push("</ol>");
    setzeContainer(`<div style="font-size:15px;line-height:1.5">${aufgaben.join("")}${loesungen.join("")}</div>`);

    const vorschau = document.getElementById("kiPromptVorschau");
    if (vorschau && vorschau.style.display !== "none") {
      vorschau.textContent = erstelleKiPromptText();
    }
  }

  // ==========================================================================
  // KI-ASSISTENT
  // ==========================================================================

  /**
   * Implements kontenListeFuerPrompt.
   *
   * @returns {unknown}
   */
  function kontenListeFuerPrompt() {
    return alleVerwendetenKonten()
      .map((nr) => {
        const konto = getKonto(nr);
        return `- ${k(nr)}${konto ? " – " + konto.name : ""}`;
      })
      .join("\n");
  }

  const KI_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schülerinnen und Schüler der Realschule (BwR). Du wiederholst mit ihnen die laufenden Buchungen aus BwR 7 – diesmal mit Kontonummern.

Aufgabe:
- Gib KEINE fertigen Buchungssätze, Beträge oder Konten vor.
- Führe die Schüler durch gezielte Fragen zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Arbeitsauftrag: „Bilde den Buchungssatz zum Geschäftsfall. Verwende Kontonummern aus dem Kontenplan."

Kontenplan (Auszug – zentral aus js/utils.js):
###KONTENPLAN###

Umsatzsteuer: ${UST_SATZ} % (aus parameter-uebersicht.html).
- Einkauf: VORST (${k("2600")}) im SOLL, USt nicht im Haben.
- Verkauf: USt (${k("4800")}) im HABEN.
- Brutto = Netto + USt; Netto = Brutto ÷ (1 + USt-Satz).

Fragen nacheinander (nie die Lösung vorwegnehmen):
1. „Welche Konten werden benötigt?" – Prüfe die Konten anhand der Musterlösung.
2. „Nimmt jedes Konto zu oder ab?" – Soll oder Haben?
3. „Bilde nun den vollständigen Buchungssatz mit Kontonummern und Beträgen."

Häufige Fehler: Soll/Haben vertauscht, VORST oder USt vergessen, Brutto statt Netto im Aufwands-/Ertragskonto, Kontonummer falsch.

Tonalität: freundlich, kurze Sätze (max. 1–2 pro Nachricht), einfache Sprache, gelegentlich Emojis 📒✅❓.

Am Ende: Wenn der Schüler selbst auf die Lösung gekommen ist, bestätige sie und gib den Buchungssatz als HTML-Tabelle aus. Achte auf DIN 5008 (Tausenderpunkt, zwei Nachkommastellen, €-Zeichen).

###AUFGABEN###

Frage zum Schluss immer: „Möchtest du noch einen anderen Geschäftsfall üben?" – dann wähle einen neuen aus der Liste.
`;

  /**
   * Implements erstelleKiPromptText.
   *
   * @returns {unknown}
   */
  function erstelleKiPromptText() {
    const aufgaben = letzteGeschaeftsfaelle.length
      ? letzteGeschaeftsfaelle
          .map((gf, idx) => `--- Aufgabe ${idx + 1} ---\n${gf.text}\n\nMusterlösung ${idx + 1}:\n${buchungssatzText(gf)}`)
          .join("\n\n")
      : "(Noch keine Aufgaben generiert. Bitte zuerst Geschäftsfälle erstellen.)";
    return KI_PROMPT.replace("###KONTENPLAN###", kontenListeFuerPrompt()).replace("###AUFGABEN###", aufgaben);
  }

  /**
   * Implements kopiereMitTextarea.
   *
   * @param {any} text
   * @returns {unknown}
   */
  function kopiereMitTextarea(text) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:-1000px;left:-1000px;opacity:0";
      document.body.appendChild(area);
      area.select();
      const erfolg = document.execCommand("copy");
      area.remove();
      return erfolg;
    } catch (e) {
      return false;
    }
  }

  /**
   * Implements kopiereKiPrompt.
   *
   * @returns {unknown}
   */
  function kopiereKiPrompt() {
    const text = erstelleKiPromptText();

    const erfolg = () => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const alt = btn.innerHTML;
      btn.textContent = "✓ Kopiert!";
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = alt;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    };

    const fehler = () => {
      if (typeof window.zeigeModal === "function") {
        window.zeigeModal("Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.");
      }
    };

    // Source-derived values; review when the underlying legal basis changes.
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(erfolg).catch(() => {
        if (!kopiereMitTextarea(text)) fehler();
        else erfolg();
      });
      return;
    }
    if (!kopiereMitTextarea(text)) fehler();
    else erfolg();
  }

  /**
   * Implements toggleKiPromptVorschau.
   *
   * @returns {unknown}
   */
  function toggleKiPromptVorschau() {
    const vorschau = document.getElementById("kiPromptVorschau");
    const btn = document.getElementById("kiPromptToggleBtn");
    if (!vorschau || !btn) return;
    if (getComputedStyle(vorschau).display === "none") {
      vorschau.style.display = "block";
      vorschau.textContent = erstelleKiPromptText();
      btn.textContent = "Vorschau ausblenden ▲";
    } else {
      vorschau.style.display = "none";
      btn.textContent = "Prompt anzeigen ▼";
    }
  }

  // ==========================================================================
  // INITIALISIERUNG
  // ==========================================================================

  /**
   * Implements fillCompanyDropdowns.
   *
   * @returns {unknown}
   */
  function fillCompanyDropdowns() {
    const select = document.getElementById("laufendKundeLB");
    if (!select || !alleUnternehmen().length) return;
    const sortiert = [...alleUnternehmen()].sort((a, b) => {
      const ba = a.branche || "";
      const bb = b.branche || "";
      if (ba !== bb) return ba.localeCompare(bb);
      return (a.name || "").localeCompare(b.name || "");
    });
    select.innerHTML = "";
    const platzhalter = document.createElement("option");
    platzhalter.value = "";
    platzhalter.text = "— bitte Unternehmen auswählen —";
    platzhalter.disabled = true;
    platzhalter.selected = true;
    select.appendChild(platzhalter);
    sortiert.forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.name;
      opt.textContent = u.branche ? `${u.branche} – ${firmenName(u)}` : firmenName(u);
      select.appendChild(opt);
    });
  }

  /**
   * Implements autoSelectMyCompany.
   *
   * @returns {unknown}
   */
  function autoSelectMyCompany() {
    let name = null;
    try {
      name = localStorage.getItem("myCompany");
    } catch (e) {
      return; // Privatmodus / blockierte Cookies
    }
    if (!name) return;
    document.querySelectorAll("select.meinUnternehmen").forEach((dropdown) => {
      if (Array.from(dropdown.options).some((o) => o.value === name)) {
        dropdown.value = name;
        dropdown.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }

  /**
   * Implements initUstAnzeige.
   *
   * @returns {unknown}
   */
  function initUstAnzeige() {
    const anzeige = document.getElementById("ustSatzAnzeigeLB");
    if (anzeige) anzeige.textContent = `${UST_SATZ} %`;
  }

  // ==========================================================================
  // SCORM-EXPORT
  // ==========================================================================

  /**
   * Converts a generated booking case into the SCORM player's solution shape.
   *
   * @param {Object} gf Generated business case.
   * @returns {{soll: Array<{konto: string, betrag: number}>, haben: Array<{konto: string, betrag: number}>}}
   */
  function baueScormBuchungssatz(gf) {
    const t = gf.typ;
    const konto = (nr) => k(nr);

    if (t.typ === "einfach") {
      return {
        soll: [{ konto: konto(t.soll), betrag: gf.betrag }],
        haben: [{ konto: konto(t.haben), betrag: gf.betrag }],
      };
    }

    if (t.typ === "einfach_ust") {
      return {
        soll: [
          { konto: konto(t.soll), betrag: gf.nettoBetrag },
          { konto: konto("2600"), betrag: gf.ustBetrag },
        ],
        haben: [{ konto: konto(t.haben), betrag: gf.bruttoBetrag }],
      };
    }

    if (t.typ === "verkauf_ust") {
      return {
        soll: [{ konto: konto(t.soll), betrag: gf.bruttoBetrag }],
        haben: [
          { konto: konto(t.haben), betrag: gf.nettoBetrag },
          { konto: konto("4800"), betrag: gf.ustBetrag },
        ],
      };
    }

    if (t.form === "kauf_teilzahlung") {
      return {
        soll: [
          { konto: konto(t.soll), betrag: gf.nettoBetrag },
          { konto: konto("2600"), betrag: gf.ustBetrag },
        ],
        haben: [
          { konto: konto(t.haben[0]), betrag: gf.anteil1 },
          { konto: konto(t.haben[1]), betrag: gf.anteil2 },
        ],
      };
    }

    if (t.form === "verkauf_teilzahlung") {
      return {
        soll: [
          { konto: konto(t.soll[0]), betrag: gf.anteil1 },
          { konto: konto(t.soll[1]), betrag: gf.anteil2 },
        ],
        haben: [
          { konto: konto(t.haben), betrag: gf.nettoBetrag },
          { konto: konto("4800"), betrag: gf.ustBetrag },
        ],
      };
    }

    if (t.form === "tilgung_teilzahlung") {
      return {
        soll: [{ konto: konto(t.soll), betrag: gf.nettoBetrag }],
        haben: [
          { konto: konto(t.haben[0]), betrag: gf.anteil1 },
          { konto: konto(t.haben[1]), betrag: gf.anteil2 },
        ],
      };
    }

    return {
      soll: [{ konto: konto(t.soll), betrag: gf.betrag }],
      haben: [{ konto: konto(t.haben), betrag: gf.betrag }],
    };
  }

  /**
   * Exports the currently generated booking cases as SCORM package.
   *
   * @returns {void}
   */
  function exportiereScorm() {
    if (!window.SCORMExport) {
      zeigeModal("SCORM-Export ist nicht geladen.");
      return;
    }
    if (!letzteGeschaeftsfaelle.length) {
      zeigeModal(
        "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
      );
      return;
    }

    const faelle = letzteGeschaeftsfaelle.map((gf) => {
      const bs = baueScormBuchungssatz(gf);
      return {
        text: String(gf.text || "").replace(/<[^>]*>/g, ""),
        soll: bs.soll,
        haben: bs.haben,
      };
    });

    const konten = (window.KONTENPLAN || []).map((konto) =>
      kontoLabel(konto.nr),
    );

    window.SCORMExport.exportiereScormPaket({
      titel: "Laufende Buchungen – Buchungssätze üben",
      dateiPraefix: "laufende-buchungen",
      konten: konten,
      maxVersuche: 3,
      faelle: faelle,
    });
  }

  /**
   * Implements init.
   *
   * @returns {unknown}
   */
  function init() {
    initializeKontoAuswahl();
    initUstAnzeige();

    const select = document.getElementById("laufendKundeLB");
    if (select) {
      if (select.value) kunde = select.value.trim();
      select.addEventListener("change", () => {
        kunde = select.value.trim() || "[Modellunternehmen]";
      });
    }

    const start = () => {
      // Falls das YAML-Event nach zwischenzeitlich gecachten Daten kam.
      unternehmenCache = null;
      unternehmenNachIdCache = null;
      fillCompanyDropdowns();
      autoSelectMyCompany();
      if (select?.value) kunde = select.value.trim();
      zeigeAufgaben();
      const vorschau = document.getElementById("kiPromptVorschau");
      if (vorschau) vorschau.textContent = erstelleKiPromptText();
    };

    if (window.yamlData && window.yamlData.length) {
      start();
    } else {
      document.addEventListener("yamlDataLoaded", start, { once: true });
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  window.lb8LaufendZeigeAufgaben = zeigeAufgaben;
  window.lb8LaufendAlleKontenAuswaehlen = alleKontenAuswaehlen;
  window.lb8LaufendAlleKontenAbwaehlen = alleKontenAbwaehlen;
  window.lb8LaufendKopiereKiPrompt = kopiereKiPrompt;
  window.lb8LaufendToggleKiPromptVorschau = toggleKiPromptVorschau;
  window.lb8LaufendExportiereScorm = exportiereScorm;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
