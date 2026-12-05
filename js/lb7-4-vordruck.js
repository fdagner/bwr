/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

let yamlData = [];
let vdUnternehmen = "";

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
 * Implements mergeUserCompaniesIntoYamlData.
 *
 * @returns {unknown}
 */
function mergeUserCompaniesIntoYamlData() {
  const userCompanies = getUserCompanies();

  if (userCompanies.length > 0) {
    yamlData = [...yamlData, ...userCompanies];

    yamlData.sort((a, b) => {
      const brancheA = a.unternehmen?.branche || "";
      const brancheB = b.unternehmen?.branche || "";
      return brancheA.localeCompare(brancheB);
    });

    console.log(
      `${userCompanies.length} Benutzerunternehmen zu yamlData hinzugefügt. Gesamt: ${yamlData.length}`,
    );
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const RABATT_SAETZE_VD = [5, 10, 15, 20];

/**
 * Implements pickVD.
 *
 * @param {any} arr
 * @returns {unknown}
 */
function pickVD(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Implements fmtVD.
 *
 * @param {any} value
 * @returns {unknown}
 */
function fmtVD(value) {
  return (
    value.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

/**
 * Implements moodleZahl.
 *
 * @param {any} betrag
 * @returns {unknown}
 */
function moodleZahl(betrag) {
  return betrag.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements clozeInline.
 *
 * @param {any} betrag
 * @returns {unknown}
 */
function clozeInline(betrag) {
  const mitEuro = moodleZahl(betrag) + " €";
  const ohneEuro = moodleZahl(betrag);
  return `{1:SHORTANSWER:=${mitEuro}~=${ohneEuro}}`;
}

/**
 * Implements genZielUndListenpreisVD.
 *
 * @param {any} rabattProzent
 * @returns {unknown}
 */
function genZielUndListenpreisVD(rabattProzent) {
  const listSchritt = { 5: 2000, 10: 1000, 15: 2000, 20: 1000 };
  const s = listSchritt[rabattProzent] || 1000;
  const minK = Math.ceil(2000 / s);
  const maxK = Math.floor(20000 / s);
  const liste = (minK + Math.floor(Math.random() * (maxK - minK + 1))) * s;
  const netto = Math.round(liste * (1 - rabattProzent / 100));
  return { listennetto: liste, nettoBetrag: netto };
}

/**
 * Implements genNettoOhneRabattVD.
 *
 * @returns {unknown}
 */
function genNettoOhneRabattVD() {
  return (2 + Math.floor(Math.random() * 17)) * 1000;
}

// ============================================================================
// YAML
// ============================================================================

/**
 * Implements existiertInCoreVD.
 *
 * @param {any} unternehmen
 * @param {any} coreData
 * @returns {unknown}
 */
function existiertInCoreVD(unternehmen, coreData) {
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
 * Implements ladeYamlVD.
 *
 * @returns {unknown}
 */
function ladeYamlVD() {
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
            (u) => !existiertInCoreVD(u, coreData),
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
      yamlData = [...coreData, ...zusaetzliche];
      mergeUserCompaniesIntoYamlData();
      document.dispatchEvent(new Event("yamlDataLoaded"));
    })
    .catch(() => {});
  return false;
}

/**
 * Implements fuellDropdownVD.
 *
 * @returns {unknown}
 */
function fuellDropdownVD() {
  const sel = document.getElementById("vdKunde");
  if (!sel || !yamlData.length) return;
  const sorted = [...yamlData].sort(
    (a, b) =>
      (a.unternehmen?.branche || "").localeCompare(
        b.unternehmen?.branche || "",
      ) || (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || ""),
  );
  sel.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.textContent = "— bitte Unternehmen auswählen —";
  ph.disabled = true;
  ph.selected = true;
  sel.appendChild(ph);
  sorted.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const o = document.createElement("option");
    o.value = u.name;
    o.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    sel.appendChild(o);
  });
  const my = localStorage.getItem("myCompany");
  if (my) {
    const opt = Array.from(sel.options).find((o) => o.value === my);
    if (opt) {
      sel.value = my;
      vdUnternehmen = my;
    }
  }
  // Source-derived values; review when the underlying legal basis changes.
  fuellProduktAusYaml();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements fuellProduktAusYaml.
 *
 * @returns {unknown}
 */
function fuellProduktAusYaml() {
  const sel = document.getElementById("vdKunde");
  const produktInput = document.getElementById("vdProdukt");
  if (!sel || !produktInput) return;
  const name = sel.value?.trim();
  if (!name) return;
  const e = (yamlData || []).find((c) => c.unternehmen?.name === name);
  const fertig = e?.unternehmen?.fertigerzeugnisse?.hauptwerk;
  if (Array.isArray(fertig) && fertig.length > 0) {
    const pick = fertig[Math.floor(Math.random() * fertig.length)];
    if (pick?.name) produktInput.value = pick.name;
  }
}

/**
 * Implements getUnternehmenInfoVD.
 *
 * @param {any} name
 * @returns {unknown}
 */
function getUnternehmenInfoVD(name) {
  if (!yamlData.length || !name) return null;
  const e = yamlData.find((e) => e.unternehmen?.name === name);
  if (!e) return null;
  const u = e.unternehmen;
  return {
    name: `${u.name} ${u.rechtsform ?? ""}`.trim(),
    strasse: u.adresse?.strasse ?? "",
    plz: u.adresse?.plz ?? "",
    ort: u.adresse?.ort ?? "",
    telefon: u.kontakt?.telefon ?? "",
    email: u.kontakt?.email ?? "",
    ust_id: u.ust_id ?? "",
  };
}

/**
 * Implements getZufaelligenKaeuferVD.
 *
 * @param {any} verkaeufername
 * @returns {unknown}
 */
function getZufaelligenKaeuferVD(verkaeufername) {
  if (!yamlData.length)
    return { name: "Musterhandel GmbH", strasse: "", plz: "", ort: "" };
  const andere = yamlData.filter(
    (e) => e.unternehmen?.name && e.unternehmen.name !== verkaeufername,
  );
  if (!andere.length)
    return { name: "Musterhandel GmbH", strasse: "", plz: "", ort: "" };
  const u = pickVD(andere).unternehmen;
  return {
    name: `${u.name} ${u.rechtsform ?? ""}`.trim(),
    strasse: u.adresse?.strasse ?? "",
    plz: u.adresse?.plz ?? "",
    ort: u.adresse?.ort ?? "",
  };
}

// ============================================================================
// AUFGABEN-VARIANTEN
// ============================================================================

// Jede Variante ist ein Objekt { felder: Set, rueckwaerts: bool }
// Source-derived values; review when the underlying legal basis changes.

const VARIANTEN_OHNE_RABATT = [
  // Source-derived values; review when the underlying legal basis changes.
  { felder: new Set(["ust", "brutto"]), rueckwaerts: false },
  { felder: new Set(["nettobetrag", "ust", "brutto"]), rueckwaerts: false },
  { felder: new Set(["gesamtpreis", "ust", "brutto"]), rueckwaerts: false },
  {
    felder: new Set(["gesamtpreis", "nettobetrag", "ust", "brutto"]),
    rueckwaerts: false,
  },
  // Source-derived values; review when the underlying legal basis changes.
  { felder: new Set(["nettobetrag", "ust"]), rueckwaerts: true },
  { felder: new Set(["gesamtpreis", "nettobetrag", "ust"]), rueckwaerts: true },
];

const VARIANTEN_MIT_RABATT = [
  // Source-derived values; review when the underlying legal basis changes.
  { felder: new Set(["rabatt", "ziel", "ust", "brutto"]), rueckwaerts: false },
  {
    felder: new Set(["nettobetrag", "rabatt", "ziel", "ust", "brutto"]),
    rueckwaerts: false,
  },
  {
    felder: new Set([
      "gesamtpreis",
      "nettobetrag",
      "rabatt",
      "ziel",
      "ust",
      "brutto",
    ]),
    rueckwaerts: false,
  },
  // Source-derived values; review when the underlying legal basis changes.
  { felder: new Set(["ziel", "ust"]), rueckwaerts: true },
  { felder: new Set(["rabatt", "ziel", "ust"]), rueckwaerts: true },
  {
    felder: new Set(["nettobetrag", "rabatt", "ziel", "ust"]),
    rueckwaerts: true,
  },
];

// ============================================================================
// VORDRUCK ERSTELLEN
// ============================================================================

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// erstelleVordruck() komplett auf Tabellen-Layout umgestellt
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleVordruck.
 *
 * @param {any} verkName
 * @param {any} verkInfo
 * @param {any} produkt
 * @param {any} mitRabatt
 * @param {any} clozeAktiv
 * @returns {unknown}
 */
function erstelleVordruck(verkName, verkInfo, produkt, mitRabatt, clozeAktiv = false) {
  const kaeufer = getZufaelligenKaeuferVD(verkName);

  // Source-derived values; review when the underlying legal basis changes.
  const rabattProzent = mitRabatt ? pickVD(RABATT_SAETZE_VD) : 0;
  let listennetto, nettoBetrag;
  if (mitRabatt) {
    const b = genZielUndListenpreisVD(rabattProzent);
    listennetto = b.listennetto;
    nettoBetrag = b.nettoBetrag;
  } else {
    nettoBetrag = genNettoOhneRabattVD();
    listennetto = nettoBetrag;
  }
  const rabattBetrag = listennetto - nettoBetrag;
  const ust = Math.round((nettoBetrag * UST_REGEL) / 100);
  const brutto = nettoBetrag + ust;

  const mengePool = [1, 2, 4, 5, 10].filter((m) => listennetto % m === 0);
  const menge = pickVD(mengePool.length ? mengePool : [1]);
  const einzelpreis = listennetto / menge;

  const now = new Date();
  const tag = String(now.getDate()).padStart(2, "0");
  const mon = String(now.getMonth() + 1).padStart(2, "0");
  const jahr = now.getFullYear();
  const reNr = 1000 + Math.floor(Math.random() * 8999);

  const absName = verkInfo ? verkInfo.name : verkName || "[Unternehmen]";
  const absAdresse = verkInfo
    ? `${verkInfo.strasse}, ${verkInfo.plz} ${verkInfo.ort}`
    : "";
  const absKontakt = verkInfo
    ? [verkInfo.telefon, verkInfo.email].filter(Boolean).join(" · ")
    : "";
  const absUst = verkInfo?.ust_id ? `USt-IdNr.: ${verkInfo.ust_id}` : "";

  const varianten = mitRabatt ? VARIANTEN_MIT_RABATT : VARIANTEN_OHNE_RABATT;
  const variante = pickVD(varianten);
  const leerFelder = variante.felder;
  const rueckwaerts = variante.rueckwaerts;

  // Source-derived values; review when the underlying legal basis changes.

  // Source-derived values; review when the underlying legal basis changes.
  const mono = `font-family:'Courier New',monospace;`;
  const leerFeld = `display:inline-block;width:130px;height:20px;border-bottom:1.5px solid #999;background:#fafaf7;vertical-align:bottom;`;
  const clozeSpan = `font-family:'Courier New',monospace;font-size:10.5px;color:#1a5276;background:#eaf4fb;border:1px dashed #5dade2;border-radius:3px;padding:1px 5px;`;

  /**
   * Implements zelle.
   *
   * @param {any} feldname
   * @param {any} wert
   * @returns {unknown}
   */
  function zelle(feldname, wert) {
    if (!leerFelder.has(feldname)) {
      return `<span style="font-size:13px;${mono}">${fmtVD(wert)}</span>`;
    }
    if (clozeAktiv) {
      return `<span style="${clozeSpan}">${clozeInline(wert)}</span>`;
    }
    return `<span style="${leerFeld}"></span>`;
  }

  const gesamtpreisZelle = leerFelder.has("gesamtpreis")
    ? clozeAktiv
      ? `<td style="text-align:right;padding:8px 9px;border-bottom:1px solid #eee;${mono}"><span style="${clozeSpan}">${clozeInline(listennetto)}</span></td>`
      : `<td style="text-align:right;padding:8px 9px;border-bottom:1px solid #eee;"><span style="${leerFeld}"></span></td>`
    : `<td style="text-align:right;padding:8px 9px;border-bottom:1px solid #eee;"><span style="font-size:13px;${mono}">${fmtVD(listennetto)}</span></td>`;

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements sumZeile.
   *
   * @param {any} label
   * @param {any} wertHTML
   * @param {any} opts
   * @returns {unknown}
   */
  function sumZeile(label, wertHTML, opts = {}) {
    const { fett = false, doppelLinie = false, letzte = false } = opts;
    const bTop = doppelLinie
      ? "border-top:2px solid #555;"
      : "border-top:1px solid #eee;";
    const bBot = letzte ? "" : "border-bottom:1px solid #eee;";
    const tdBase = "padding:5px 9px;font-size:12px;" + bTop + bBot;
    const labelStyle = fett ? "font-weight:700;font-size:13px;" : "color:#444;";
    const spanLabel = "font-size:12px;" + labelStyle + "white-space:nowrap;";
    const spanWert = "font-size:13px;" + mono + "white-space:nowrap;";
    return (
      "<tr>" +
      '<td style="' +
      bTop +
      bBot +
      '"></td>' +
      '<td style="' +
      tdBase +
      'width:180px;"><span style="' +
      spanLabel +
      '">' +
      label +
      "</span></td>" +
      '<td style="' +
      tdBase +
      'text-align:right;width:150px;"><span style="' +
      spanWert +
      '">' +
      wertHTML +
      "</span></td>" +
      "</tr>"
    );
  }

  // Source-derived values; review when the underlying legal basis changes.
  let summenRows = "";
  if (mitRabatt) {
    summenRows += sumZeile(
      "Nettobetrag (Listenpreis)",
      zelle("nettobetrag", listennetto),
    );
    summenRows += sumZeile(
      `Rabatt <span style="font-size:11px;color:#888;">${rabattProzent}&nbsp;%</span>`,
      zelle("rabatt", rabattBetrag),
    );
    summenRows += sumZeile("Zielverkaufspreis", zelle("ziel", nettoBetrag));
  } else {
    summenRows += sumZeile("Nettobetrag", zelle("nettobetrag", listennetto));
  }
  summenRows += sumZeile(
    `Umsatzsteuer <span style="font-size:11px;color:#888;">19&nbsp;%</span>`,
    zelle("ust", ust),
  );
  summenRows += sumZeile("Rechnungsbetrag", zelle("brutto", brutto), {
    fett: true,
    doppelLinie: true,
    letzte: true,
  });

  // Source-derived values; review when the underlying legal basis changes.
  let loesungHTML = '<h2 class="loesung">Lösung:</h2>';
  if (rueckwaerts)
    loesungHTML += `<em>Rückwärtsrechnung – Rechnungsbetrag ist gegeben:</em><br>`;

  if (leerFelder.has("gesamtpreis"))
    loesungHTML += `Menge ${menge} × Einzelpreis ${fmtVD(einzelpreis)} = <strong>Gesamtpreis ${fmtVD(listennetto)}</strong><br>`;

  if (mitRabatt) {
    if (leerFelder.has("nettobetrag"))
      loesungHTML += `Nettobetrag (Listenpreis) = Gesamtpreis = <strong>${fmtVD(listennetto)}</strong><br>`;
    if (leerFelder.has("rabatt")) {
      if (rueckwaerts)
        loesungHTML += `Rabatt: Zielverkaufspreis ÷ (1 − ${rabattProzent}/100) × ${rabattProzent}/100 = <strong>${fmtVD(rabattBetrag)}</strong><br>`;
      else
        loesungHTML += `Rabatt: ${fmtVD(listennetto)} × ${rabattProzent}&nbsp;% = <strong>${fmtVD(rabattBetrag)}</strong><br>`;
    }
    if (leerFelder.has("ziel")) {
      if (rueckwaerts)
        loesungHTML += `Zielverkaufspreis: ${fmtVD(brutto)} ÷ ${1 + UST_REGEL / 100} = <strong>${fmtVD(nettoBetrag)}</strong><br>`;
      else
        loesungHTML += `Zielverkaufspreis: ${fmtVD(listennetto)} − ${fmtVD(rabattBetrag)} = <strong>${fmtVD(nettoBetrag)}</strong><br>`;
    }
    if (leerFelder.has("ust")) {
      if (rueckwaerts)
        loesungHTML += `Umsatzsteuer: ${fmtVD(brutto)} − ${fmtVD(nettoBetrag)} = <strong>${fmtVD(ust)}</strong><br>`;
      else
        loesungHTML += `Umsatzsteuer: ${fmtVD(nettoBetrag)} × 19&nbsp;% = <strong>${fmtVD(ust)}</strong><br>`;
    }
    if (leerFelder.has("brutto"))
      loesungHTML += `Rechnungsbetrag: ${fmtVD(nettoBetrag)} + ${fmtVD(ust)} = <strong>${fmtVD(brutto)}</strong>`;
  } else {
    if (leerFelder.has("nettobetrag")) {
      if (rueckwaerts)
        loesungHTML += `Nettobetrag: ${fmtVD(brutto)} ÷ ${1 + UST_REGEL / 100} = <strong>${fmtVD(listennetto)}</strong><br>`;
      else
        loesungHTML += `Nettobetrag = Gesamtpreis = <strong>${fmtVD(listennetto)}</strong><br>`;
    }
    if (leerFelder.has("ust")) {
      if (rueckwaerts)
        loesungHTML += `Umsatzsteuer: ${fmtVD(brutto)} − ${fmtVD(listennetto)} = <strong>${fmtVD(ust)}</strong><br>`;
      else
        loesungHTML += `Umsatzsteuer: ${fmtVD(listennetto)} × 19&nbsp;% = <strong>${fmtVD(ust)}</strong><br>`;
    }
    if (leerFelder.has("brutto"))
      loesungHTML += `Rechnungsbetrag: ${fmtVD(nettoBetrag)} + ${fmtVD(ust)} = <strong>${fmtVD(brutto)}</strong>`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  return `
<div style="background:#fff;border:1px solid #d0cfc8;border-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,0.07);padding:22px 26px;max-width:700px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#1a1a1a;">

  <!-- ① Kopfzeile: Absender links | Rechnungstitel rechts -->
  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
    <tr>
      <td style="vertical-align:top;">
        <span style="font-size:24px;color:#1a1a1a;display:block;margin-bottom:4px;font-weight: bold">${absName}</span><br>
        <span style="font-size:13px;color:#555;line-height:1.7;">
          ${absAdresse ? absAdresse + "<br>" : ""}
          ${absKontakt ? absKontakt + "<br>" : ""}
          ${absUst}
        </span>
      </td>
      <td style="vertical-align:top;text-align:right;white-space:nowrap;">
        <span style="font-size:20px;display:block;margin-bottom:4px;font-weight: bold">Rechnung</span><br>
        <span style="font-size:12px;color:#555;line-height:1.7;">
          Rechnungsnummer: ${reNr}<br>
          Datum: ${tag}.${mon}.${jahr}<br>
          Zahlungsziel: 30 Tage
        </span>
      </td>
    </tr>
  </table>

  <!-- ② Empfängerblock -->
  <table width="100%" cellpadding="0" cellspacing="0"
    style="border:1px solid #ddd;border-radius:3px;margin-bottom:16px;">
    <tr>
      <td style="padding:7px 11px;">
        <span style="font-size:11px;color:#bbb;text-transform:uppercase;letter-spacing:0.4px;display:block;margin-bottom:2px;">Rechnungsempfänger</span>
        <span style="font-size:12px;line-height:1.6;display:block;"><strong>${kaeufer.name}</strong><br>
        ${kaeufer.strasse}<br>
        ${kaeufer.plz} ${kaeufer.ort}</span>
      </td>
    </tr>
  </table>

  <!-- ③ Positionstabelle -->
  <table width="100%" cellpadding="0" cellspacing="0"
    style="border-collapse:collapse;margin-bottom:0;">
    <thead>
      <tr style="background:#f0efe9;border-bottom:2px solid #c8c6be;">
        <th style="width:36px;padding:5px 9px;text-align:left;"><span style="font-size:11px;font-weight:600;color:#444;">Pos.</span></th>
        <th style="padding:5px 9px;text-align:left;"><span style="font-size:11px;font-weight:600;color:#444;">Bezeichnung</span></th>
        <th style="width:56px;padding:5px 9px;text-align:right;"><span style="font-size:11px;font-weight:600;color:#444;">Menge</span></th>
        <th style="width:130px;padding:5px 9px;text-align:right;"><span style="font-size:11px;font-weight:600;color:#444;">Einzelpreis</span></th>
        <th style="width:130px;padding:5px 9px;text-align:right;"><span style="font-size:11px;font-weight:600;color:#444;">Gesamtpreis</span></th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding:8px 9px;border-bottom:1px solid #eee;"><span style="font-size:13px;">1</span></td>
        <td style="padding:8px 9px;border-bottom:1px solid #eee;"><span style="font-size:13px;">${produkt}</span></td>
        <td style="padding:8px 9px;border-bottom:1px solid #eee;text-align:right;"><span style="font-size:13px;">${menge}</span></td>
        <td style="padding:8px 9px;border-bottom:1px solid #eee;text-align:right;"><span style="font-size:13px;${mono}">${fmtVD(einzelpreis)}</span></td>
        ${gesamtpreisZelle}
      </tr>
    </tbody>
  </table>

  <!-- ④ Summenblock – rechtsbündig via voller Breite + leere linke Spalte -->
  <table width="100%" cellpadding="0" cellspacing="0"
    style="margin-top:10px;border-top:2px solid #c8c6be;">
    ${summenRows}
  </table>

  <!-- ⑤ Trennlinie -->
  <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
    <tr>
      <td style="font-size:16px;color:#aaa;width:18px;">✂</td>
      <td style="border-top:1.5px dashed #bbb;"></td>
    </tr>
  </table>

</div>

<!-- ⑥ Lösungsblock -->
<div style="max-width:700px;margin-top:10px;">
  <div style="background:#fff;border:1px solid #ddd;border-radius:4px;padding:10px 14px;font-size:13px;line-height:1.9;color:#333;">
    ${loesungHTML}
  </div>
</div>`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements aktualisiereClozeAnzeige.
 *
 * @returns {unknown}
 */
function aktualisiereClozeAnzeige() {
  erstelleVordrucke();
}

// ============================================================================
// HAUPTFUNKTION
// ============================================================================

/**
 * Implements erstelleVordrucke.
 *
 * @returns {unknown}
 */
function erstelleVordrucke() {
  const verkName = document.getElementById("vdKunde")?.value?.trim() || "";
  const produkt =
    document.getElementById("vdProdukt")?.value?.trim() || "Fertigerzeugnisse";
  const mitRabatt = document.getElementById("optMitRabattVD")?.checked ?? false;
  const verkInfo = getUnternehmenInfoVD(verkName);
  document.getElementById("vordruck-ausgabe").innerHTML = erstelleVordruck(
    verkName,
    verkInfo,
    produkt,
    mitRabatt,
  );
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements vdEsc.
 *
 * @param {any} s
 * @returns {unknown}
 */
function vdEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
/**
 * Implements vdCdata.
 *
 * @param {any} s
 * @returns {unknown}
 */
function vdCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  const verkName = document.getElementById("vdKunde")?.value?.trim() || "";
  const produkt =
    document.getElementById("vdProdukt")?.value?.trim() || "Fertigerzeugnisse";
  const mitRabatt = document.getElementById("optMitRabattVD")?.checked ?? false;
  const verkInfo = getUnternehmenInfoVD(verkName);

  // Vordruck mit Cloze-Syntax (Blanks mit ?) generieren
  const clozeHtml = erstelleVordruck(verkName, verkInfo, produkt, mitRabatt, true);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n  <question type="cloze">\n    <name><text>Vordruck Ausgangsrechnung</text></name>\n    <questiontext format="html"><text>${vdCdata(clozeHtml)}</text></questiontext>\n    <generalfeedback format="html"><text></text></generalfeedback>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n  </question>\n</quiz>\n`;

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-vordruck-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
window.exportiereMoodle = exportiereMoodle;

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR). Du hilfst beim Ausfüllen von Ausgangsrechnungen für Fertigerzeugnisse in Jahrgangsstufe 7.

Aufgabe:
- Gib KEINE fertigen Beträge vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Lösung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage zuerst: „Was ist auf der Rechnung schon gegeben?"
- Frage dann je nach Aufgabe:
  - „Wie berechnet man den Gesamtpreis aus Menge und Einzelpreis?"
  - „Wie berechnet man den Rabattbetrag?"
  - „Was ist der Zielverkaufspreis?"
  - „Auf welchen Betrag wird die Umsatzsteuer berechnet?"
  - „Wie ergibt sich der Rechnungsbetrag?"
- Beantworte deine Rückfragen nicht selbst. Bei Fehlern: erkläre das Prinzip.

Berechnungsschritte auf der Rechnung:

Ohne Rabatt:
  Menge × Einzelpreis = Gesamtpreis (= Nettobetrag)
  + Umsatzsteuer ${UST_REGEL} %
  = Rechnungsbetrag

Mit Rabatt:
  Menge × Einzelpreis = Gesamtpreis (= Nettobetrag / Listenpreis)
  − Rabatt x %
  = Zielverkaufspreis
  + Umsatzsteuer ${UST_REGEL} % (auf den Zielverkaufspreis!)
  = Rechnungsbetrag

Wichtige Hinweise:
- Die Umsatzsteuer wird IMMER auf den Zielverkaufspreis berechnet, nicht auf den Listenpreis.
- Rabattbetrag = Nettobetrag × Rabattsatz / 100
- Rechnungsbetrag = Zielverkaufspreis + Umsatzsteuer

Häufige Schülerfehler:
- USt auf den Listenpreis statt Zielverkaufspreis berechnen
- Menge × Einzelpreis vergessen (Gesamtpreis ≠ Einzelpreis)
- Rechnungsbetrag mit Nettobetrag verwechseln

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 🧾✅❓
Nenne den richtigen Betrag erst, wenn der Schüler selbst darauf gekommen ist.
Am Ende fragst du, ob eine weitere Übung gewünscht ist.
`;

/**
 * Implements kopiereKiPromptVD.
 *
 * @returns {unknown}
 */
function kopiereKiPromptVD() {
  navigator.clipboard
    .writeText(KI_ASSISTENT_PROMPT)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtnVD");
      const orig = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(() => zeigeModal("Kopieren nicht möglich."));
}

/**
 * Implements togglekiPromptVorschau.
 *
 * @returns {unknown}
 */
function togglekiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const hidden = getComputedStyle(vorschau).display === "none";
  vorschau.style.display = hidden ? "block" : "none";
  btn.textContent = hidden ? "Vorschau ausblenden ▲" : "Prompt anzeigen ▼";
}

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const sel = document.getElementById("vdKunde");
  if (sel)
    sel.addEventListener("change", () => {
      vdUnternehmen = sel.value;
      fuellProduktAusYaml();
    });

  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) vorschau.textContent = KI_ASSISTENT_PROMPT;

  document.addEventListener(
    "yamlDataLoaded",
    () => {
      // Source-derived values; review when the underlying legal basis changes.
      fuellDropdownVD();
      setTimeout(erstelleVordrucke, 150);
    },
    { once: true },
  );

  ladeYamlVD();

  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData.length) {
    fuellDropdownVD();
    setTimeout(erstelleVordrucke, 150);
  }
});
