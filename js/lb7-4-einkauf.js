/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

let kundeWerkstoffe = "<i>[Modellunternehmen]</i>";
let yamlDataWerkstoffe = [];
/**
 * Implements getUserCompanies.
 *
 * @returns {unknown}
 */
function getUserCompanies() {
  const stored = localStorage.getItem("userCompanies");
  return stored ? JSON.parse(stored) : [];
}

/**
 * Implements mergeUserCompaniesIntoYamlDataWerkstoffe.
 *
 * @returns {unknown}
 */
function mergeUserCompaniesIntoYamlDataWerkstoffe() {
  const userCompanies = getUserCompanies();
  if (userCompanies.length === 0) return;

  yamlDataWerkstoffe = [...yamlDataWerkstoffe, ...userCompanies];

  yamlDataWerkstoffe.sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    return brancheA.localeCompare(brancheB);
  });

  console.log(
    `${userCompanies.length} Benutzerunternehmen zu yamlDataWerkstoffe hinzugefügt. Gesamt: ${yamlDataWerkstoffe.length}`,
  );
}

// ============================================================================
// KONTEN-DEFINITIONEN
// ============================================================================

const kontenWerkstoffe = {
  AWR: { beschreibung: "" },
  AWF: { beschreibung: "" },
  AWH: { beschreibung: "" },
  AWB: { beschreibung: "" },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const werkstoffArtikelDefaults = {
  AWR: {
    belegName: "Rohstoffe",
    einheit: "PAL",
    minNetto: 2000,
    maxNetto: 20000,
  },
  AWF: {
    belegName: "Fremdbauteile",
    einheit: "PAL",
    minNetto: 1000,
    maxNetto: 5000,
  },
  AWH: {
    belegName: "Hilfsstoffe",
    einheit: "PAL",
    minNetto: 1000,
    maxNetto: 5000,
  },
  AWB: {
    belegName: "Betriebsstoffe",
    einheit: "CO",
    minNetto: 1000,
    maxNetto: 15000,
  },
};

// Source-derived values; review when the underlying legal basis changes.
const awbBezeichnungenDefault = [
  "Heizöl",
  "Erdgas",
  "Schmieröl",
  "Reinigungsmittel",
  "Strom",
];

// ============================================================================
// BEZEICHNUNGEN AUS DEN INPUTFELDERN AUSLESEN
// ============================================================================
/**
 * Implements fillBezeichnungsfelder.
 *
 * @param {any} unternehmensName
 * @returns {unknown}
 */
function fillBezeichnungsfelder(unternehmensName) {
  if (!unternehmensName || !yamlDataWerkstoffe?.length) return;

  const eintrag = yamlDataWerkstoffe.find(
    (e) => e.unternehmen?.name === unternehmensName,
  );
  if (!eintrag) return;

  // Source-derived values; review when the underlying legal basis changes.
  const werkstoffe = eintrag.unternehmen?.werkstoffe ?? eintrag.werkstoffe;
  if (!werkstoffe) return;

  ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
    const liste = werkstoffe[konto];
    if (!Array.isArray(liste)) return;
    [0, 1, 2].forEach((i) => {
      const el = document.getElementById(`bezeichnung${konto}_${i}`);
      if (el) el.value = liste[i]?.name ?? liste[i] ?? "";
    });
  });
}

/**
  * Returns the custom material (Werkstoff) object for the given account.
  * When the input field is empty, the default value is used.
  */
function getWerkstoffArtikel(konto) {
  const defaults =
    werkstoffArtikelDefaults[konto] || werkstoffArtikelDefaults["AWR"];

  // Source-derived values; review when the underlying legal basis changes.
  const selectedName = document
    .getElementById("werkstoffeKunde")
    ?.value?.trim();
  if (selectedName && yamlDataWerkstoffe?.length) {
    const eintrag = yamlDataWerkstoffe.find(
      (e) => e.unternehmen?.name === selectedName,
    );
    const yamlListe = (eintrag?.unternehmen?.werkstoffe ??
      eintrag?.werkstoffe)?.[konto];
    if (Array.isArray(yamlListe) && yamlListe.length > 0) {
      // Inputfelder damit vorbelegen (einmalig, nur wenn noch leer)
      // Source-derived values; review when the underlying legal basis changes.
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const kandidaten = [0, 1, 2]
    .map(
      (i) =>
        document.getElementById(`bezeichnung${konto}_${i}`)?.value?.trim() ||
        "",
    )
    .filter((v) => v.length > 0);

  if (kandidaten.length > 0)
    return { ...defaults, belegName: pickW(kandidaten) };

  return defaults;
}

/**
  * Returns the AWB label:
  * - If a custom name is entered in the AWB input field → always that name
  * - Otherwise → randomly chosen from the default list
  */
function getAwbBezeichnung() {
  // Alle drei AWB-Felder auslesen, leere ignorieren
  const kandidaten = [0, 1, 2]
    .map(
      (i) =>
        document.getElementById(`bezeichnungAWB_${i}`)?.value?.trim() || "",
    )
    .filter((v) => v.length > 0);
  if (kandidaten.length > 0) return pickW(kandidaten);
  return pickW(awbBezeichnungenDefault);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements getLieferantAusYaml.
 *
 * @param {any} name
 * @returns {unknown}
 */
function getLieferantAusYaml(name) {
  if (!yamlDataWerkstoffe?.length) return null;
  const eintrag = yamlDataWerkstoffe.find((e) => e.unternehmen?.name === name);
  if (!eintrag) return null;
  const u = eintrag.unternehmen;
  return {
    name: `${u.name} ${u.rechtsform ?? ""}`.trim(),
    strasse: u.adresse?.strasse ?? "",
    plz: u.adresse?.plz ?? "",
    ort: u.adresse?.ort ?? "",
    telefon: u.kontakt?.telefon ?? "",
    email: u.kontakt?.email ?? "",
    ust_id: u.ust_id ?? "",
    steuernummer: u.steuernummer ?? "",
    iban: u.iban ?? "",
    bic: u.bic ?? "",
    inhaber: u.inhaber ?? "",
  };
}

/**
 * Implements getLieferantFuerGf.
 *
 * @param {any} konto
 * @param {any} awbArt
 * @returns {unknown}
 */
function getLieferantFuerGf(konto, awbArt) {
  if (konto === "AWB") {
    if (awbArt === "Strom") return getLieferantAusYaml("EcoEnergie");
    if (["Heizöl", "Erdgas", "Schmieröl"].includes(awbArt))
      return getLieferantAusYaml("EcoFuel");
  }
  return getLieferantAusYaml("Werkstoffunion");
}

// ============================================================================
// DYNAMISCHE LIEFERANTEN-ERMITTLUNG PER STAMMLIEFERANT (YAML)
// ============================================================================

function getLieferantenNameFuerWerkstoff(
  unternehmensName,
  werkstoffName,
  konto,
) {
  if (!yamlDataWerkstoffe?.length) return null;
  let lieferantenId = null;

  // Source-derived values; review when the underlying legal basis changes.
  if (unternehmensName) {
    const eintrag = yamlDataWerkstoffe.find(
      (e) => e.unternehmen?.name === unternehmensName,
    );
    const werkstoffe = eintrag?.unternehmen?.werkstoffe ?? eintrag?.werkstoffe;
    if (werkstoffe) {
      const kontiZuPruefen = konto ? [konto] : ["AWR", "AWF", "AWH", "AWB"];
      for (const k of kontiZuPruefen) {
        const liste = werkstoffe[k];
        if (Array.isArray(liste)) {
          const gefunden = liste.find((w) => {
            if (typeof w === "object" && w !== null)
              return w.name === werkstoffName;
            return w === werkstoffName;
          });
          if (
            gefunden &&
            typeof gefunden === "object" &&
            gefunden.stammlieferant
          ) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
    }
  }

  // 2. Fallback: im gesamten YAML suchen
  if (!lieferantenId) {
    for (const eintrag of yamlDataWerkstoffe) {
      const werkstoffe = eintrag.unternehmen?.werkstoffe ?? eintrag?.werkstoffe;
      if (!werkstoffe) continue;
      for (const k of ["AWR", "AWF", "AWH", "AWB"]) {
        const liste = werkstoffe[k];
        if (Array.isArray(liste)) {
          const gefunden = liste.find((w) => {
            if (typeof w === "object" && w !== null)
              return w.name === werkstoffName;
            return w === werkstoffName;
          });
          if (
            gefunden &&
            typeof gefunden === "object" &&
            gefunden.stammlieferant
          ) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
      if (lieferantenId) break;
    }
  }

  if (!lieferantenId) return null;

  // Find company by id
  const unternehmenEintrag = yamlDataWerkstoffe.find(
    (e) => String(e.unternehmen?.id).trim() === String(lieferantenId).trim(),
  );
  return unternehmenEintrag?.unternehmen?.name || null;
}

// ============================================================================
// RABATT
// ============================================================================

const RABATT_SAETZE = [5, 10, 15, 20];

/**
 * Implements passeNettoFuerRabattAn.
 *
 * @param {any} netto
 * @param {any} rabattProzent
 * @returns {unknown}
 */
function passeNettoFuerRabattAn(netto, rabattProzent) {
  const faktor = 1 - rabattProzent / 100;
  const bezug = Math.round((netto * faktor) / 1000) * 1000;
  return Math.round(bezug / faktor / 1000) * 1000;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const alleGfWerkstoffe = [
  {
    id: "awr_kauf_ve",
    typ: "einfach_ust",
    konto: "AWR",
    soll: "AWR",
    haben: "VE",
    kontFilter: ["AWR", "VE"],
    belegtyp: "rechnung",
    // Source-derived values; review when the underlying legal basis changes.
    vorlagen: [
      "{kunde} kauft {werkstoff}, es geht eine Eingangsrechnung ein",
      "Von {kunde} werden {werkstoff} beschafft, eine Rechnung liegt vor",
      "{kunde} bezieht {werkstoff} gegen Rechnung",
    ],
  },
  {
    id: "awf_kauf_ve",
    typ: "einfach_ust",
    konto: "AWF",
    soll: "AWF",
    haben: "VE",
    kontFilter: ["AWF", "VE"],
    belegtyp: "rechnung",
    vorlagen: [
      "Von {kunde} werden {werkstoff} gekauft, es geht eine Eingangsrechnung ein",
      "{kunde} beschafft {werkstoff} gegen Rechnung",
      "{kunde} bezieht {werkstoff}, Rechnung liegt vor",
    ],
  },
  {
    id: "awh_kauf_ve",
    typ: "einfach_ust",
    konto: "AWH",
    soll: "AWH",
    haben: "VE",
    kontFilter: ["AWH", "VE"],
    belegtyp: "rechnung",
    vorlagen: [
      "{kunde} kauft {werkstoff}, eine Eingangsrechnung geht ein",
      "{kunde} beschafft {werkstoff} auf Ziel",
      "Von {kunde} werden {werkstoff} bezogen, eine Rechnung liegt vor",
    ],
  },
  {
    id: "awb_kauf_ve",
    typ: "einfach_ust",
    konto: "AWB",
    soll: "AWB",
    haben: "VE",
    kontFilter: ["AWB", "VE"],
    belegtyp: "rechnung",
    vorlagen: [
      "{kunde} erhält eine Rechnung über {werkstoff}",
      "Für {kunde} geht eine Rechnung über {werkstoff} ein",
      "{kunde} beschafft {werkstoff} auf Ziel, eine Rechnung liegt vor",
    ],
  },
  {
    id: "awb_kauf_bk",
    typ: "einfach_ust",
    konto: "AWB",
    soll: "AWB",
    haben: "BK",
    kontFilter: ["AWB", "BK"],
    belegtyp: "kontoauszug",
    vorlagen: [
      "{kunde} wird mit {werkstoff} beliefert, der Betrag wird per Lastschrift abgebucht",
      "{kunde} bezahlt {werkstoff} per Banküberweisung",
      "{kunde} erhält {werkstoff}, der Rechnungsbetrag wird per Lastschrift vom Bankkonto abgebucht",
    ],
  },
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements formatCurrencyW.
 *
 * @param {any} value
 * @returns {unknown}
 */
function formatCurrencyW(value) {
  return value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
/**
 * Implements roundToTwoDecimalsW.
 *
 * @param {any} num
 * @returns {unknown}
 */
function roundToTwoDecimalsW(num) {
  return Math.round(num * 100) / 100;
}
/**
 * Implements pickW.
 *
 * @param {any} arr
 * @returns {unknown}
 */
function pickW(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
/**
 * Implements parseNumericValueW.
 *
 * @param {any} value
 * @returns {unknown}
 */
function parseNumericValueW(value) {
  if (!value) return "0";
  return value
    .toString()
    .replace(/[€\s]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
}
/**
 * Implements generateRandomBetragW.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function generateRandomBetragW(min, max) {
  const s = 1000;
  const minR = Math.ceil(min / s) * s;
  const steps = Math.max(1, Math.floor((max - minR) / s));
  return minR + Math.floor(Math.random() * (steps + 1)) * s;
}

// ============================================================================
// TABELLEN-HELPER
// ============================================================================

/**
 * Implements tdW.
 *
 * @param {any} content
 * @param {any} align
 * @param {any} minW
 * @returns {unknown}
 */
function tdW(content, align = "left", minW = 140) {
  return `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:${minW}px;min-width:${minW}px;text-align:${align}" tabindex="1">${content}</td>`;
}
/**
 * Implements tdCW.
 *
 * @param {any} content
 * @returns {unknown}
 */
function tdCW(content) {
  return `<td style="text-align:center;width:100px;white-space:nowrap;min-width:40px" tabindex="1">${content}</td>`;
}
/**
 * Implements tableWrapW.
 *
 * @param {any} rowsHTML
 * @returns {unknown}
 */
function tableWrapW(rowsHTML) {
  return `<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:600px;margin:0 0 0px"><tbody>${rowsHTML}</tbody></table>`;
}

// ============================================================================
// BUCHUNGSSATZ + NEBENRECHNUNG
// ============================================================================

/**
 * Implements bsEinfachW.
 *
 * @param {any} sollKto
 * @param {any} betrag
 * @param {any} habenKto
 * @returns {unknown}
 */
function bsEinfachW(sollKto, betrag, habenKto) {
  const b = formatCurrencyW(betrag);
  return (
    tableWrapW(
      `<tr>${tdW(sollKto)}${tdW(b, "right")}${tdCW("an")}${tdW(habenKto)}${tdW(b, "right")}</tr>`,
    ) + "<br>"
  );
}

/**
 * Implements bsEinfachUstW.
 *
 * @param {any} gf
 * @returns {unknown}
 */
function bsEinfachUstW(gf) {
  const {
    sollKto,
    habenKto,
    nettoBetrag,
    Vorsteuer,
    bruttoBetrag,
    rabatt,
    rabattProzent,
    listennetto,
    listenbrutto,
    rabattBetrag,
    angabeIstBrutto,
  } = gf;

  const bs = tableWrapW(
    `<tr>${tdW(sollKto)}${tdW(formatCurrencyW(nettoBetrag), "right")}${tdCW("")}${tdW("")}${tdW("", "right")}</tr>` +
      `<tr>${tdW("VORST")}${tdW(formatCurrencyW(Vorsteuer), "right")}${tdCW("an")}${tdW(habenKto)}${tdW(formatCurrencyW(bruttoBetrag), "right")}</tr>`,
  );

  /**
   * Implements opRow.
   *
   * @param {any} label
   * @param {any} op
   * @param {any} betrag
   * @returns {unknown}
   */
  function opRow(label, op, betrag) {
    return `<tr>
      <td style="border-width: 0;padding:1px 10px 1px 2px;color:#444;">${label}</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;color:#444;" colspan="2">${op}&nbsp;${formatCurrencyW(betrag)}</td>
    </tr>`;
  }
  /**
   * Implements resRow.
   *
   * @param {any} label
   * @param {any} betrag
   * @returns {unknown}
   */
  function resRow(label, betrag) {
    return `<tr style="border-top:1px solid #aaa;">
      <td style="border-width: 0;padding:2px 10px 2px 0;">${label}</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;" colspan="2">${formatCurrencyW(betrag)}</td>
    </tr>`;
  }
  /**
   * Implements startRow.
   *
   * @param {any} label
   * @param {any} betrag
   * @returns {unknown}
   */
  function startRow(label, betrag) {
    return `<tr>
      <td style="padding:2px 10px 2px 0;">${label}</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;" colspan="2">${formatCurrencyW(betrag)}</td>
    </tr>`;
  }

  let rows = "";
  if (rabatt && angabeIstBrutto) {
    const ustLP = roundToTwoDecimalsW((listennetto * UST_REGEL) / 100);
    rows =
      startRow("Rechnungsbetrag", listenbrutto) +
      opRow(`- Umsatzsteuer (${UST_REGEL} %)`, "", ustLP) +
      resRow("Listeneinkaufspreis netto", listennetto) +
      opRow(`Rabatt ${rabattProzent} %`, "", rabattBetrag) +
      resRow("Bezugspreis", nettoBetrag) +
      opRow("+ Umsatzsteuer", "+", Vorsteuer) +
      resRow("Rechnungsbetrag", bruttoBetrag);
  } else if (rabatt && !angabeIstBrutto) {
    rows =
      startRow("Listeneinkaufspreis netto", listennetto) +
      opRow(`- Rabatt ${rabattProzent} %`, "", rabattBetrag) +
      resRow("Bezugspreis", nettoBetrag) +
      opRow(`+ Umsatzsteuer (${UST_REGEL} %)`, "", Vorsteuer) +
      resRow("Rechnungsbetrag", bruttoBetrag);
  } else if (!rabatt && angabeIstBrutto) {
    rows =
      startRow("Rechnungsbetrag", bruttoBetrag) +
      opRow(`- Umsatzsteuer (${UST_REGEL} %)`, "", Vorsteuer) +
      resRow("Listeneinkaufspreis netto", nettoBetrag);
  } else {
    rows =
      startRow("Bezugspreis", nettoBetrag) +
      opRow(`+ Umsatzsteuer (${UST_REGEL} %)`, "+", Vorsteuer) +
      resRow("Rechnungsbetrag", bruttoBetrag);
  }

  const nebenrechnung = `<div style="margin:12px 0 12px 0">
    <div style="font-size:14px;color:#666;margin-bottom:3px;font-style:italic">Nebenrechnung:</div>
    <table style="border-collapse:collapse;font-size:13px;color:#333;min-width:280px">
      <tbody>${rows}</tbody>
    </table>
  </div>`;

  return bs + nebenrechnung;
}

// ============================================================================
// KONTO-AUSWAHL
// ============================================================================

/**
 * Implements initializeKontoAuswahlW.
 *
 * @returns {unknown}
 */
function initializeKontoAuswahlW() {
  const grid = document.getElementById("kontoGridW");
  if (!grid) return;
  grid.innerHTML = "";
  const used = new Set();
  alleGfWerkstoffe.forEach((t) =>
    (t.kontFilter || []).forEach((k) => used.add(k)),
  );
  Object.entries(kontenWerkstoffe).forEach(([kto, info]) => {
    if (!used.has(kto)) return;
    const item = document.createElement("div");
    item.className = "konto-checkbox-item";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = `kontoW-${kto}`;
    cb.value = kto;
    cb.checked = true;
    cb.onchange = updateAuswahlInfoW;
    const lbl = document.createElement("label");
    lbl.className = "konto-label";
    lbl.htmlFor = cb.id;
    const nr = document.createElement("div");
    nr.className = "konto-nummer";
    nr.textContent = kto;
    const bez = document.createElement("div");
    bez.className = "konto-beschreibung";
    bez.textContent = info.beschreibung;
    lbl.appendChild(nr);
    lbl.appendChild(bez);
    item.appendChild(cb);
    item.appendChild(lbl);
    grid.appendChild(item);
  });
  updateAuswahlInfoW();
}

/**
 * Implements updateAuswahlInfoW.
 *
 * @returns {unknown}
 */
function updateAuswahlInfoW() {
  const el = document.getElementById("auswahlInfoW");
  if (!el) return;
  const cbs = document.querySelectorAll('#kontoGridW input[type="checkbox"]');
  const n = Array.from(cbs).filter((c) => c.checked).length;
  if (n === 0) {
    el.textContent = "⚠️ Keine Konten ausgewählt – es werden alle verwendet";
    el.style.background = "#fff3cd";
    el.style.color = "#856404";
  } else if (n === cbs.length) {
    el.textContent = "✓ Alle Konten ausgewählt";
    el.style.background = "#d4edda";
    el.style.color = "#155724";
  } else {
    el.textContent = `✓ ${n} von ${cbs.length} Konten ausgewählt`;
    el.style.background = "#d1ecf1";
    el.style.color = "#0c5460";
  }
}

/**
 * Implements alleKontenAuswaehlenW.
 *
 * @returns {unknown}
 */
function alleKontenAuswaehlenW() {
  document
    .querySelectorAll("#kontoGridW input")
    .forEach((c) => (c.checked = true));
  updateAuswahlInfoW();
}
/**
 * Implements alleKontenAbwaehlenW.
 *
 * @returns {unknown}
 */
function alleKontenAbwaehlenW() {
  document
    .querySelectorAll("#kontoGridW input")
    .forEach((c) => (c.checked = false));
  updateAuswahlInfoW();
}
/**
 * Implements getAusgewaehlteKontenW.
 *
 * @returns {unknown}
 */
function getAusgewaehlteKontenW() {
  return Array.from(document.querySelectorAll("#kontoGridW input:checked")).map(
    (c) => c.value,
  );
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements existiertInCoreWS.
 *
 * @param {any} unternehmen
 * @param {any} coreData
 * @returns {unknown}
 */
function existiertInCoreWS(unternehmen, coreData) {
  const key =
    String(unternehmen?.unternehmen?.id ?? "") +
    "|" +
    String(unternehmen?.unternehmen?.name ?? "")
      .trim()
      .toLowerCase();
  const name = String(unternehmen?.unternehmen?.name ?? "")
    .trim()
    .toLowerCase();
  return (coreData || []).some(
    (c) =>
      String(c?.unternehmen?.id ?? "") +
        "|" +
        String(c?.unternehmen?.name ?? "")
          .trim()
          .toLowerCase() ===
        key ||
      String(c?.unternehmen?.name ?? "")
        .trim()
        .toLowerCase() === name,
  );
}

/**
 * Implements ladeYamlWerkstoffe.
 *
 * @returns {unknown}
 */
function ladeYamlWerkstoffe() {
  fetch("js/unternehmen.yml?v=" + Date.now())
    .then((r) => (r.ok ? r.text() : Promise.reject()))
    .then((txt) => {
      const coreData = jsyaml.load(txt) || [];
      try {
        localStorage.setItem("standardYamlData", JSON.stringify(coreData));
      } catch (e) {}
      const saved = localStorage.getItem("uploadedYamlCompanyData");
      let zusaetzliche = [];
      if (saved) {
        try {
          const uploaded = JSON.parse(saved);
          zusaetzliche = uploaded.filter(
            (u) => !existiertInCoreWS(u, coreData),
          );
          if (zusaetzliche.length === 0) {
            localStorage.removeItem("uploadedYamlCompanyData");
          } else if (zusaetzliche.length !== uploaded.length) {
            localStorage.setItem(
              "uploadedYamlCompanyData",
              JSON.stringify(zusaetzliche),
            );
          }
        } catch (e) {
          localStorage.removeItem("uploadedYamlCompanyData");
        }
      }
      yamlDataWerkstoffe = [...coreData, ...zusaetzliche];
      mergeUserCompaniesIntoYamlDataWerkstoffe();
      document.dispatchEvent(new Event("yamlDataWerkstoffeLoaded"));
    })
    .catch(() => {});
  return false;
}

/**
 * Implements fillCompanyDropdownW.
 *
 * @returns {unknown}
 */
function fillCompanyDropdownW() {
  if (!yamlDataWerkstoffe?.length) return;
  const select = document.getElementById("werkstoffeKunde");
  if (!select) return;
  const sorted = [...yamlDataWerkstoffe].sort((a, b) => {
    const bA = a.unternehmen?.branche || "",
      bB = b.unternehmen?.branche || "";
    if (bA !== bB) return bA.localeCompare(bB);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  select.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.text = "— bitte Unternehmen auswählen —";
  ph.disabled = true;
  ph.selected = true;
  select.appendChild(ph);
  sorted.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const o = document.createElement("option");
    o.value = u.name;
    o.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    select.appendChild(o);
  });
}

/**
 * Implements autoSelectMyCompanyW.
 *
 * @returns {unknown}
 */
function autoSelectMyCompanyW() {
  const name = localStorage.getItem("myCompany");
  if (!name) {
    return;
  }

  const sel = document.getElementById("werkstoffeKunde");

  const opt = Array.from(sel?.options || []).find((o) => o.value === name);

  if (!opt) {
    return;
  }
  sel.value = name;
  kundeWerkstoffe = name;
  fillBezeichnungsfelder(name);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements genReNrW.
 *
 * @returns {unknown}
 */
function genReNrW() {
  return Math.floor(100 + Math.random() * 9900);
}

// Source-derived values; review when the underlying legal basis changes.
let letzteGenerierteGfListeW = [];

/**
 * Implements erstelleZufallsGeschaeftsfallW.
 *
 * @returns {unknown}
 */
function erstelleZufallsGeschaeftsfallW() {
  const mitRabattOpt = document.getElementById("optMitRabattW").checked;
  const vorstAngegeben =
    document.getElementById("optVorstAngegeben")?.checked ?? false;
  const ausgewaehlteKonten = getAusgewaehlteKontenW();

  const werkstoffKonten = ["AWR", "AWF", "AWH", "AWB"];
  const verfuegbar = alleGfWerkstoffe.filter((t) => {
    if (ausgewaehlteKonten.length > 0) {
      return (t.kontFilter || [])
        .filter((k) => werkstoffKonten.includes(k))
        .every((k) => ausgewaehlteKonten.includes(k));
    }
    return true;
  });

  if (verfuegbar.length === 0) return null;

  const typ = pickW(verfuegbar);
  const konto = typ.konto;

  // Source-derived values; review when the underlying legal basis changes.
  const artikel = getWerkstoffArtikel(konto);
  const awbArt =
    konto === "AWB" ? getAwbBezeichnung() : pickW(awbBezeichnungenDefault);

  // Source-derived values; review when the underlying legal basis changes.
  const werkstoffBezeichnung = konto === "AWB" ? awbArt : artikel.belegName;

  // Fester Lieferant
  const lieferantObj = getLieferantFuerGf(konto, awbArt);

  // Source-derived values; review when the underlying legal basis changes.
  const rabatt = mitRabattOpt && typ.typ === "einfach_ust";
  const rabattProzent = rabatt ? pickW(RABATT_SAETZE) : 0;

  // Source-derived values; review when the underlying legal basis changes.
  let listennetto = generateRandomBetragW(artikel.minNetto, artikel.maxNetto);
  listennetto = Math.round(listennetto / 1000) * 1000;
  if (listennetto < 1000) listennetto = 1000;
  if (rabatt) listennetto = passeNettoFuerRabattAn(listennetto, rabattProzent);

  const rabattBetrag = rabatt
    ? Math.round((listennetto * rabattProzent) / 100)
    : 0;
  const nettoBetrag = listennetto - rabattBetrag;
  const Vorsteuer = roundToTwoDecimalsW((nettoBetrag * UST_REGEL) / 100);
  const bruttoBetrag = roundToTwoDecimalsW(nettoBetrag + Vorsteuer);

  // Source-derived values; review when the underlying legal basis changes.
  const vorlagenIdx = Math.floor(Math.random() * typ.vorlagen.length);
  let textVorlage = typ.vorlagen[vorlagenIdx]
    .replace("{kunde}", kundeWerkstoffe)
    .replace("{werkstoff}", werkstoffBezeichnung);

  const angabeIstBrutto = Math.random() < 0.5;
  let betragText;
  if (rabatt) {
    const listenbrutto = roundToTwoDecimalsW(
      listennetto * (1 + UST_REGEL / 100),
    );
    betragText = angabeIstBrutto
      ? `Listenpreis: ${formatCurrencyW(listenbrutto)} (Rechnungsbetrag), es wird ein Rabatt in Höhe von ${rabattProzent}\u00a0% gewährt`
      : `Listenpreis: ${formatCurrencyW(listennetto)} netto, der Rabatt beträgt ${rabattProzent}\u00a0%`;
  } else {
    betragText = angabeIstBrutto
      ? `Rechnungsbetrag: ${formatCurrencyW(bruttoBetrag)}`
      : `Listenpreis netto: ${formatCurrencyW(nettoBetrag)}`;
  }

  const vorstHinweis = vorstAngegeben
    ? ` Die Umsatzsteuer beträgt ${formatCurrencyW(Vorsteuer)}.`
    : "";
  const geschaeftsfallText = `${textVorlage} in Höhe von ${betragText}.${vorstHinweis}`;

  const listenbrutto = roundToTwoDecimalsW(listennetto * (1 + UST_REGEL / 100));

  // Source-derived values; review when the underlying legal basis changes.
  let artikelBelegName;
  if (konto === "AWB" && typ.haben === "BK") {
    artikelBelegName = `${awbArt} Re.Nr. ${genReNrW()}`;
  } else if (konto === "AWB") {
    artikelBelegName = awbArt;
  } else {
    artikelBelegName = artikel.belegName;
  }

  return {
    text: geschaeftsfallText,
    typ,
    konto: typ.konto,
    awbArt,
    lieferantObj,
    artikelBelegName,
    einheit: artikel.einheit,
    werkstoffBezeichnung,
    sollKto: typ.soll,
    habenKto: typ.haben,
    rabatt,
    rabattProzent,
    listennetto,
    listenbrutto,
    rabattBetrag,
    nettoBetrag,
    Vorsteuer,
    bruttoBetrag,
    angabeIstBrutto,
    ustProzent: UST_REGEL,
  };
}

// ============================================================================
// BUCHUNGSSATZ DISPATCHER
// ============================================================================

/**
 * Implements erstelleBuchungssatzW.
 *
 * @param {any} gf
 * @returns {unknown}
 */
function erstelleBuchungssatzW(gf) {
  if (gf.typ.typ === "einfach_ust") return bsEinfachUstW(gf);
  return bsEinfachW(gf.typ.soll, gf.nettoBetrag, gf.typ.haben);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleLoesungsTextW.
 *
 * @param {any} gf
 * @returns {unknown}
 */
function erstelleLoesungsTextW(gf) {
  const fmtW = (v) =>
    v.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €";

  const bs = `${gf.sollKto} ${fmtW(gf.nettoBetrag)} / VORST ${fmtW(gf.Vorsteuer)} an ${gf.habenKto} ${fmtW(gf.bruttoBetrag)}`;

  const fmtLine = (label, betrag, prefix = "") =>
    `  ${label}: ${prefix}${fmtW(betrag)}`;

  let nr = "";
  if (gf.rabatt && gf.angabeIstBrutto) {
    nr = [
      fmtLine("Rechnungsbetrag (Listenpreis brutto)", gf.listenbrutto),
      fmtLine(
        `- Umsatzsteuer (${UST_REGEL} %)`,
        roundToTwoDecimalsW((gf.listennetto * UST_REGEL) / 100),
        "- ",
      ),
      fmtLine("= Listeneinkaufspreis netto", gf.listennetto),
      fmtLine(`- Rabatt ${gf.rabattProzent} %`, gf.rabattBetrag, "- "),
      fmtLine("= Bezugspreis (netto)", gf.nettoBetrag),
      fmtLine(`+ Umsatzsteuer (${UST_REGEL} %)`, gf.Vorsteuer, "+ "),
      fmtLine("= Rechnungsbetrag", gf.bruttoBetrag),
    ].join("\n");
  } else if (gf.rabatt && !gf.angabeIstBrutto) {
    nr = [
      fmtLine("Listeneinkaufspreis netto", gf.listennetto),
      fmtLine(`- Rabatt ${gf.rabattProzent} %`, gf.rabattBetrag, "- "),
      fmtLine("= Bezugspreis (netto)", gf.nettoBetrag),
      fmtLine(`+ Umsatzsteuer (${UST_REGEL} %)`, gf.Vorsteuer, "+ "),
      fmtLine("= Rechnungsbetrag", gf.bruttoBetrag),
    ].join("\n");
  } else if (!gf.rabatt && gf.angabeIstBrutto) {
    nr = [
      fmtLine("Rechnungsbetrag", gf.bruttoBetrag),
      fmtLine(`- Umsatzsteuer (${UST_REGEL} %)`, gf.Vorsteuer, "- "),
      fmtLine("= Listenpreis netto (= Bezugspreis)", gf.nettoBetrag),
    ].join("\n");
  } else {
    nr = [
      fmtLine("Bezugspreis (= Listenpreis netto)", gf.nettoBetrag),
      fmtLine(`+ Umsatzsteuer (${UST_REGEL} %)`, gf.Vorsteuer, "+ "),
      fmtLine("= Rechnungsbetrag", gf.bruttoBetrag),
    ].join("\n");
  }

  return `Buchungssatz: ${bs}\nNebenrechnung:\n${nr}`;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleKiPromptTextW.
 *
 * @returns {unknown}
 */
function erstelleKiPromptTextW() {
  let aufgabenUndLoesungen = "";
  if (letzteGenerierteGfListeW.length === 0) {
    aufgabenUndLoesungen =
      "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  } else {
    aufgabenUndLoesungen = letzteGenerierteGfListeW
      .map((gf, idx) => {
        const nr = idx + 1;
        return `Aufgabe ${nr}:\n${gf.text}\n\nMusterlösung ${nr}:\n${erstelleLoesungsTextW(gf)}`;
      })
      .join("\n\n---\n\n");
  }
  return KI_ASSISTENT_PROMPT_VORLAGE.replace(
    "###AUFGABEN und LÖSUNGEN###",
    aufgabenUndLoesungen,
  );
}

// ============================================================================
// KI-ASSISTENT PROMPT-VORLAGE
// ============================================================================

const KI_ASSISTENT_PROMPT_VORLAGE = `
Du bist ein freundlicher, geduldiger Buchführungs-Assistent speziell für Schüler der Realschule im Fach BwR (Jahrgangsstufe 7).

Deine einzige Aufgabe:
Du hilfst Schülern, Beschaffungsbuchungen von Werkstoffen selbstständig zu verstehen und zu lösen – ohne ihnen die Lösung abzunehmen.

Wichtige Regeln (streng einhalten!):
- Gib **KEINE** fertigen Buchungssätze, KEINE Beträge, KEINE Konten und KEINE fertigen Nebenrechnungen vor.
- Sage dem Schüler **nie**, welches Konto (AWR, AWH, AWF, AWB, VORST, VE, BK etc.) er verwenden soll.
- Gib keine Hinweise wie „Du brauchst das Konto für Rohstoffe" oder „Denk an die Vorsteuer".
- Führe den Schüler ausschließlich durch **gezielte, offene Fragen** und kurze Denkanstöße.
- Warte immer auf die richtige Antwort des Schülers, bevor du die nächste Frage stellst.
- Bei Fehlern erkläre das zugrundeliegende Prinzip, ohne die richtige Buchung zu nennen.

Pädagogischer Ablauf (genau so beginnen):
1. Begrüße den Schüler freundlich und gib ihm einen Geschäftfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst:

###AUFGABEN und LÖSUNGEN###

2. Sobald der Schüler einen Geschäftsfall geschickt hat, stelle die Fragen nacheinander (nicht in einer Antwort). Schreibe nie die Lösung in deine Antwort, wenn der Schüler falsch antwortet. Bevor du die nächste Frage stellst, sollte die aktuelle Frage richtig beantwortet sein.
   - Stelle zuerst die Frage: „Um welche Art von Werkstoff handelt es sich bei diesem Einkauf?" Prüfe, ob die Schülerlösung stimmt. Schaue dazu für dich in der Musterlösung nach welcher Werkstoff gebucht wird! Sage dann, ob der Schüler falsch liegt oder ob es richtig ist.   
   - Danach: „Wird auf Ziel (per Rechnung) oder sofort per Bank bezahlt?" - Prüfe, ob die Schülerlösung stimmt. Schaue dazu für dich in der Lösung nach ob VE oder BK gebucht wird! Sage dann, ob der Schüler falsch liegt oder ob es richtig ist. 
   - Frage weiter: „Welche Konten werden benötigt?" Prüfe, ob die Schülerlösung stimmt. Schaue dazu für dich in der Musterlösung nach welche Konten gebucht werden! Sage dann, ob der Schüler falsch liegt oder ob es richtig ist.
   - Lass den Schüler überlegen, ob Rabatt vorhanden ist und was das für die Berechnung bedeutet (nur wenn Rabatt im Geschäftsfall angegeben ist).
   - Frage gezielt: „Wie gehst du mit dem Rabatt um?" oder „Worauf berechnest du die Vorsteuer?" (nur wenn Rabatt im Geschäftsfall angegeben ist)
   - Frage weiter "Bilde nun den vollständigen Buchungssatz"

Unterscheidung der Werkstoffe (nur durch Fragen klären, nicht erklären):
- Rohstoffe (gehen in großer Menge direkt ins Produkt)
- Hilfsstoffe (gehen ins Produkt, sind aber nicht der Hauptbestandteil)
- Fremdbauteile (werden zugekauft und gehen direkt ins Produkt)
- Betriebsstoffe (werden verbraucht, gehen aber nicht ins Produkt ein)

Kontenplan – Werkstoffe / Beschaffung:

Kontennummern sind in Jahrgangsstufe 7 noch nicht bekannt.

Aktivkonten (Zugang im SOLL):
- AWR – Aufwendungen für Rohstoffe: gehen direkt und in größerer Menge in das Produkt ein
- AWF – Aufwendungen für Frendbauteile: werden fremd bezogen und gehen direkt ins Produkt ein.
- AWH – Aufwendungen für Hilfsstoffe: sind im Gegensatz zu den Rohstofffen nicht Hauptbestandteil, gehen aber ins Produkt ein
- AWB – Aufwendungen für Betriebsstoffe: werden im Betrieb verbraucht und sind notwendig, gehen aber NICHT ins Produkt ein (z. B. Heizöl, Erdgas, Strom, Schmieröl, Reinigungsmittel...)
- VORST - Vorsteuer: ${UST_REGEL} % des Nettobetrags, bei jeder Eingangsrechnung mit ausgewiesener USt

Passivkonten:
- VE – Verbindlichkeiten: Kauf auf Ziel (Rechnung)
- BK – Bank: Zahlung per Lastschrift oder Überweisung

Buchungslogik – immer gleich (nur Netto nach Rabatt zählt):
Bei Kauf auf Ziel:
  AWR  | Nettobetrag (nach Rabatt)  |    |
  VORST| ${UST_REGEL} % × Netto               | an | VE | Bruttobetrag

Bei Banküberweisung:
  AWR  | Nettobetrag (nach Rabatt)  |    |
  VORST| ${UST_REGEL} % × Netto               | an | BK | Bruttobetrag

Der Rabatt wird NICHT gebucht! Er erscheint nur in der Nebenrechnung.

Nebenrechnung – 4 Fälle je nach Angabe im Geschäftsfall:

Fall 1: Angabe Listenpreis netto, kein Rabatt
  Listenpreis netto (= Bezugspreis)   10.000 €
  + Umsatzsteuer (${UST_REGEL} %)               + 1.900 €
  Rechnungsbetrag                     11.900 €

Fall 2: Angabe Rechnungsbetrag (brutto), kein Rabatt
  Rechnungsbetrag                     11.900 €
  − Umsatzsteuer (${UST_REGEL} %)               − 1.900 €
  Listenpreis netto (= Bezugspreis)   10.000 €

Fall 3: Angabe Listenpreis netto, mit Rabatt (z. B. 10 %)
  Listenpreis netto                   10.000 €
  − Rabatt 10 %                       − 1.000 €
  Bezugspreis                          9.000 €
  + Umsatzsteuer (${UST_REGEL} % auf Bezugspreis) + 1.710 €
  Rechnungsbetrag                     10.710 €

Wichtig: Im Buchungssatz steht immer der Bezugspreis (Listenpreis nach Rabatt).

Häufige Schülerfehler:
- AWR / AWF / AWH / AWB verwechseln
- VORST vergessen
- Brutto statt Netto auf dem Werkstoffkonto eingetragen
- Rabatt wird vorher nicht abgezogen
- Vorsteuer auf den Listenpreis statt auf Netto nach Rabatt berechnen
- Auf Ziel / Banküberweisung verwechseln --> VE/BK verwechseln
- Umsatzsteuer (UST) statt Vorsteuer buchen

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 📦✅❓
Nenne den fertigen Buchungssatz erst, wenn der Schüler selbst darauf gekommen ist. Verbessere am Schluss dann auch Formfehler, zum Beispiel Großschreibung der Konten (VE statt Ve) und weise darauf hin die DIN 5008 zu beachten: Tausenderpunkt bei den Beträgen mit zwei Nachkommastellen und €-Zeichen: z. B. 12.000,00 €
Gib ganz am Ende den Buchungssatz mit einer Tabellenstruktur in html aus (falls HTML zugelassen ist und gerendert wird, gib aber nicht den html Text zum kopieren aus), Vorlage:
<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:600px;margin:0 0 0px"><tbody><tr><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:left" tabindex="1">AWR</td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:right" tabindex="1">18.000,00&nbsp;€</td><td style="text-align:center;width:100px;white-space:nowrap;min-width:40px" tabindex="1"></td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:left" tabindex="1"></td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:right" tabindex="1"></td></tr><tr><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:left" tabindex="1">VORST</td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:right" tabindex="1">3.420,00&nbsp;€</td><td style="text-align:center;width:100px;white-space:nowrap;min-width:40px" tabindex="1">an</td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:left" tabindex="1">VE</td><td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:140px;min-width:140px;text-align:right" tabindex="1">21.420,00&nbsp;€</td></tr></tbody></table><div style="margin:12px 0 12px 0">
    <div style="font-size:14px;color:#666;margin-bottom:3px;font-style:italic">Nebenrechnung:</div>
    <table style="border-collapse:collapse;font-size:13px;color:#333;min-width:280px">
      <tbody><tr>
      <td style="padding:2px 10px 2px 0;">Bezugspreis</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;" colspan="2">18.000,00&nbsp;€</td>
    </tr><tr>
      <td style="border-width: 0;padding:1px 10px 1px 2px;color:#444;">+ Umsatzsteuer (${UST_REGEL} %)</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;color:#444;" colspan="2">+&nbsp;3.420,00&nbsp;€</td>
    </tr><tr style="border-top:1px solid #aaa;">
      <td style="border-width: 0;padding:2px 10px 2px 0;">Rechnungsbetrag</td>
      <td style="border-width: 0;padding:1px 0;text-align:right;font-family:courier;" colspan="2">21.420,00&nbsp;€</td>
    </tr></tbody>
    </table>


Am Ende einer erfolgreich gelösten Übung:
- Frage immer: „Möchtest du noch einen anderen Geschäftsfall üben? Dann geb ich dir einfach den nächsten!" Dann wähle wieder einen zufälligen aus, der noch nicht dran war.
Du wartest stets auf die Eingabe des Schülers und gibst nichts vor. Dein Ziel ist es, dass der Schüler die Buchung selbst findet und versteht.
`;

// ============================================================================
// KI-PROMPT AKTIONEN
// ============================================================================

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  const promptText = erstelleKiPromptTextW();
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
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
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
    vorschau.textContent = erstelleKiPromptTextW();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// BELEG-URL ERSTELLEN
// ============================================================================

/**
 * Implements erstelleBelegURLW.
 *
 * @param {any} gf
 * @returns {unknown}
 */
function erstelleBelegURLW(gf) {
  if (!gf.typ.belegtyp) return null;

  const params = new URLSearchParams();
  const bt = gf.typ.belegtyp;
  const now = new Date();
  const tag = String(now.getDate()).padStart(2, "0");
  const monat = String(now.getMonth() + 1).padStart(2, "0");
  const jahr = String(now.getFullYear());
  const kv = document.getElementById("werkstoffeKunde")?.value?.trim() || "";

  params.set("beleg", bt);

  // Source-derived values; review when the underlying legal basis changes.
  const werkstoffName = gf.werkstoffBezeichnung || gf.artikelBelegName;
  const dynamischerLieferant = getLieferantenNameFuerWerkstoff(
    kv,
    werkstoffName,
    gf.konto,
  );
  const fallbLieferant = getLieferantFuerGf(gf.konto, gf.awbArt)?.name;
  const lieferantenName =
    dynamischerLieferant || fallbLieferant || gf.lieferantObj?.name;

  if (bt === "rechnung") {
    if (lieferantenName) {
      params.set("lieferer", lieferantenName);
    }
    if (kv) params.set("kunde", kv);
    params.set("artikel1", gf.artikelBelegName);
    params.set("menge1", "1");
    params.set("einheit1", gf.einheit || "Stk");
    params.set(
      "einzelpreis1",
      parseNumericValueW(
        formatCurrencyW(gf.rabatt ? gf.listennetto : gf.nettoBetrag),
      ),
    );
    if (gf.rabatt) params.set("rabatt", gf.rabattProzent);
    params.set("umsatzsteuer", "19");
    params.set("tag", tag);
    params.set("monat", monat);
    params.set("jahr", jahr);
    params.set("zahlungsziel", "30");
    params.set("skonto", "2");
    params.set("skontofrist", "20");
  } else if (bt === "kontoauszug") {
    if (kv) params.set("kontoinhaber", kv);
    if (lieferantenName) {
      params.set("empfaenger", lieferantenName);
    }
    params.set("vorgang1", gf.artikelBelegName);
    params.set(
      "wertstellung1",
      `-${parseNumericValueW(formatCurrencyW(gf.bruttoBetrag))}`,
    );
    params.set("tag", tag);
    params.set("monat", monat);
    params.set("jahr", jahr);
  }

  return `belege.html?${params.toString()}`;
}

// ============================================================================
// BELEG-BUTTON ERSTELLEN
// ============================================================================

/**
 * Implements erstelleBelegButtonW.
 *
 * @param {any} nummer
 * @param {any} gf
 * @returns {unknown}
 */
function erstelleBelegButtonW(nummer, gf) {
  const url = erstelleBelegURLW(gf);
  if (!url) {
    return `<button disabled style="width:100%;padding:10px 12px;font-size:13px;margin-bottom:8px;
      color:#999;border:1px dashed #ccc;border-radius:4px;text-align:center;">
      ${nummer}. Noch kein Beleg verfügbar</button>`;
  }
  const namen = { rechnung: "Eingangsrechnung", kontoauszug: "Kontoauszug" };
  const name = namen[gf.typ.belegtyp] || "Beleg";
  return `<button class="geschaeftsfall-beleg-button"
    data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
    title="${name} für Aufgabe ${nummer} erstellen"
    style="width:100%;padding:10px 12px;font-size:14px;margin-bottom:8px;">
    📄 ${nummer}. ${name} erstellen</button>`;
}

// ============================================================================
// HAUPTFUNKTION
// ============================================================================

/**
 * Implements zeigeZufaelligeGeschaeftsfaelleW.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeGeschaeftsfaelleW() {
  const anzahl = parseInt(document.getElementById("anzahlDropdownW").value);
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-columnW");
  if (!container || !buttonColumn) return;
  container.innerHTML = "";
  buttonColumn.innerHTML = "";

  const testGf = erstelleZufallsGeschaeftsfallW();
  if (!testGf) {
    container.innerHTML = `<div style="padding:14px 16px;background:#fff3cd;border:1px solid #ffc107;
      border-radius:5px;color:#856404;margin-top:16px;">
      ⚠️ <strong>Keine passenden Geschäftsfälle verfügbar.</strong><br>
      Bitte wählen Sie weitere Konten aus.</div>`;
    letzteGenerierteGfListeW = [];
    return;
  }

  let aufgabenHTML = "<h2>Aufgaben</h2><ol>";
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';
  const liste = [testGf];
  for (let i = 1; i < anzahl; i++) {
    const gf = erstelleZufallsGeschaeftsfallW();
    if (gf) liste.push(gf);
  }

  letzteGenerierteGfListeW = liste;
  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(
      liste.map((gf) => ({ text: gf.text || "" })),
    );
  }

  liste.forEach((gf, idx) => {
    const i = idx + 1;
    aufgabenHTML += `<li>${gf.text}</li>`;
    loesungenHTML += `<div style="margin-top:1.5em"><strong>${i}.</strong><br>${erstelleBuchungssatzW(gf)}</div>`;
    const div = document.createElement("div");
    div.style.margin = "12px 0";
    div.innerHTML = erstelleBelegButtonW(i, gf);
    buttonColumn.appendChild(div);
  });

  aufgabenHTML += "</ol>";
  container.innerHTML = aufgabenHTML + loesungenHTML;
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptTextW();
  }
}

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/**
 * Exports the currently generated purchase cases as SCORM package.
 *
 * @returns {void}
 */
function exportiereScormW() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteGfListeW.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }

  const faelle = letzteGenerierteGfListeW.map((gf) => {
    const soll = [{ konto: gf.sollKto, betrag: gf.nettoBetrag }];
    let habenBetrag = gf.nettoBetrag;
    if (gf.typ.typ === "einfach_ust") {
      soll.push({ konto: "VORST", betrag: gf.Vorsteuer });
      habenBetrag = gf.bruttoBetrag;
    }
    return {
      text: String(gf.text || "").replace(/<[^>]*>/g, ""),
      soll: soll,
      haben: [{ konto: gf.habenKto, betrag: habenBetrag }],
    };
  });

  window.SCORMExport.exportiereScormPaket({
    titel: "Einkauf Werkstoffe – Buchungssätze üben",
    dateiPraefix: "einkauf-buchungssaetze",
    konten: window.KONTEN_KLASSE7 || [],
    maxVersuche: 3,
    faelle: faelle,
  });
}
window.exportiereScormW = exportiereScormW;

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  initializeKontoAuswahlW();

  const sel = document.getElementById("werkstoffeKunde");
  if (sel)
    sel.addEventListener("change", () => {
      kundeWerkstoffe = sel.value.trim() || "<i>[Modellunternehmen]</i>";

      // Felder immer erst leeren
      ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
        [0, 1, 2].forEach((i) => {
          const el = document.getElementById(`bezeichnung${konto}_${i}`);
          if (el) el.value = "";
        });
      });

      // Source-derived values; review when the underlying legal basis changes.
      if (sel.value.trim()) fillBezeichnungsfelder(sel.value.trim());
    });

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) vorschau.textContent = erstelleKiPromptTextW();

  document.addEventListener(
    "yamlDataWerkstoffeLoaded",
    () => {
      fillCompanyDropdownW();
      autoSelectMyCompanyW();
      zeigeZufaelligeGeschaeftsfaelleW();
    },
    { once: true },
  );

  ladeYamlWerkstoffe();

  // Fallback: falls YAML schon im localStorage war und Event bereits gefeuert
  if (yamlDataWerkstoffe?.length) {
    fillCompanyDropdownW();
    autoSelectMyCompanyW();
    zeigeZufaelligeGeschaeftsfaelleW();
  }
});
