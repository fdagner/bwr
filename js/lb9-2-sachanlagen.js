/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// BwR Realschule Bayern, Klasse 9/10
// ============================================================================

let kunde = "<i>[Modellunternehmen]</i>";
let letzteAufgabe = null;

// ============================================================================
// AfA-TABELLEN-DATEN
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const VORST = kontoLabel("2600"); // Vorsteuer
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const ABSA = kontoLabel("6520"); // Abschreibungen auf Sachanlagen

const anlagenKonfig = {
  MA: {
    label: "Maschinen & Anlagen",
    konto: kontoLabel("0700"),
    // Source-derived values; review when the underlying legal basis changes.
    yamlBranche: ["Maschinen"],
    positionen: [
      { bezeichnung: "CNC-Fräsmaschine", nd: 7 },
      { bezeichnung: "Drehmaschine", nd: 6 },
      { bezeichnung: "Schweißanlage", nd: 10 },
      { bezeichnung: "Förderanlage", nd: 10 },
      { bezeichnung: "Hydraulikpresse", nd: 10 },
      { bezeichnung: "Kompressoranlage", nd: 12 },
    ],
    preisRange: { min: 20000, max: 150000 },
    nebenkostenArt: "Montage",
    nebenkosten: { min: 400, max: 3000 },
    rabattProzent: [5, 10, 20],
  },
  FP: {
    label: "Fuhrpark",
    konto: kontoLabel("0840"),
    yamlBranche: ["Fuhrpark"],
    positionen: [
      { bezeichnung: "LKW", nd: 9 },
      { bezeichnung: "Lieferwagen", nd: 8 },
      { bezeichnung: "PKW / Kombi", nd: 6 },
      { bezeichnung: "Transporter", nd: 8 },
      { bezeichnung: "Anhänger / Auflieger", nd: 11 },
    ],
    preisRange: { min: 22000, max: 150000 },
    nebenkostenArt: "Zulassung",
    nebenkosten: { min: 200, max: 1500 },
    rabattProzent: [5, 10, , 15, 20],
  },
  BM: {
    label: "Büromaschinen",
    konto: kontoLabel("0860"),
    yamlBranche: ["Büro"],
    positionen: [
      { bezeichnung: "Server (Rack-Server)", nd: 5 },
      { bezeichnung: "Fotokopierer / MFP", nd: 7 },
      { bezeichnung: "Frankiermaschine", nd: 7 },
      { bezeichnung: "Dokumentenscanner", nd: 5 },
      { bezeichnung: "Kassenanlage (POS)", nd: 7 },
      { bezeichnung: "Notebook-Workstation", nd: 3 },
    ],
    preisRange: { min: 2000, max: 10000 },
    nebenkostenArt: "Installation",
    nebenkosten: { min: 100, max: 800 },
    rabattProzent: [5, 10],
  },
  BGA: {
    label: "Büromöbel & Geschäftsausstattung",
    konto: kontoLabel("0870"),
    yamlBranche: ["Büro"],
    positionen: [
      { bezeichnung: "Büromöbelgarnitur", nd: 13 },
      { bezeichnung: "Empfangstheke", nd: 10 },
      { bezeichnung: "Konferenzraumausstattung", nd: 13 },
      { bezeichnung: "Ladeneinrichtung", nd: 8 },
    ],
    preisRange: { min: 3000, max: 25000 },
    nebenkostenArt: "Lieferung",
    nebenkosten: { min: 150, max: 1200 },
    rabattProzent: [5, 10, 20],
  },
};

const kategorieKeys = ["MA", "FP", "BM", "BGA"];

const monatsnamen = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements rnd.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} step
 * @returns {unknown}
 */
function rnd(min, max, step = 100) {
  const steps = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (steps + 1)) * step;
}

/**
 * Implements formatEuro.
 *
 * @param {any} v
 * @returns {unknown}
 */
function formatEuro(v) {
  return (
    v.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "\u00a0€"
  );
}

/**
 * Implements formatProzent.
 *
 * @param {any} p
 * @returns {unknown}
 */
function formatProzent(p) {
  return p.toLocaleString("de-DE") + "\u00a0%";
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) return;

  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });

  const kundeSelect = document.getElementById("marketingKunde");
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
    option.dataset.branche = u.branche || "";
    kundeSelect.appendChild(option);
  });
}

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
    const match = Array.from(dropdown.options).find(
      (o) => o.value === myCompanyName,
    );
    if (match) {
      dropdown.value = myCompanyName;
      dropdown.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements getLieferantFuer.
 *
 * @param {any} katKey
 * @returns {unknown}
 */
function getLieferantFuer(katKey) {
  const conf = anlagenKonfig[katKey];

  // Fallback-Namen falls YAML leer
  const fallbacks = {
    MA: "Maschinenbau GmbH",
    FP: "AutoHaus AG",
    BM: "Bürotechnik GmbH",
    BGA: "Büromöbel AG",
  };

  if (!yamlData || yamlData.length === 0) {
    return fallbacks[katKey] || "Lieferant GmbH";
  }

  // Firmen nach passender Branche filtern
  const passend = yamlData.filter((c) => {
    const b = (c.unternehmen?.branche || "").toLowerCase();
    return conf.yamlBranche.some((w) =>
      b.toLowerCase().includes(w.toLowerCase()),
    );
  });

  const pool = passend.length > 0 ? passend : yamlData;
  const chosen = pick(pool);
  const u = chosen.unternehmen;
  // Source-derived values; review when the underlying legal basis changes.
  return u?.rechtsform
    ? `${u.name} ${u.rechtsform}`.trim()
    : u?.name || fallbacks[katKey];
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleGeschaeftsfallText.
 *
 * @param {any} d
 * @returns {unknown}
 */
function erstelleGeschaeftsfallText(d) {
  const { conf, nd, anlage, ap, rbtProzent, nbk, monat, lieferant, kunde } = d;
  const monatName = monatsnamen[monat - 1];
  const jahr = new Date().getFullYear();

  const artikel = ermittleArtikel(anlage.bezeichnung);

  let satz = `${kunde} kauft am 5.\u00a0${monatName} bei der Firma ${lieferant} `;
  satz += `${artikel} ${anlage.bezeichnung} `;
  satz += `zum Listenpreis von ${formatEuro(ap)}`;

  if (rbtProzent > 0) {
    satz += `, abzüglich ${formatProzent(rbtProzent)}\u00a0Treuerabatt`;
  }

  satz += `, auf Ziel`;

  if (nbk > 0) {
    satz += `. Es fallen Kosten für die ${conf.nebenkostenArt} in Höhe von ${formatEuro(nbk)} an`;
  }

  satz += `. Die Nutzungsdauer beträgt ${nd} Jahre.`;

  return satz;
}

/**
 * Implements ermittleArtikel.
 *
 * @param {any} bezeichnung
 * @returns {unknown}
 */
function ermittleArtikel(bezeichnung) {
  const bez = bezeichnung.toLowerCase();
  if (
    /anlage|maschine|presse|garnitur|station|theke|ausstattung|einrichtung|werkzeugmaschine/.test(
      bez,
    )
  )
    return "eine";
  if (/fahrzeug|system|gerät/.test(bez)) return "ein";
  return "einen";
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements schreibeZufaelligeWerteInInputs.
 *
 * @returns {unknown}
 */
function schreibeZufaelligeWerteInInputs() {
  const katKey = getSelectedKategorie();
  const conf = anlagenKonfig[katKey];
  const anlage = pick(conf.positionen);

  const rbtProzent =
    Math.random() < 0.7 ? pick(conf.rabattProzent.filter(Boolean)) : 0;
  const nbk =
    Math.random() < 0.8
      ? rnd(conf.nebenkosten.min, conf.nebenkosten.max, 50)
      : 0;
  const monat = Math.ceil(Math.random() * 12);
  const nd = anlage.nd;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let ap;
  if (rbtProzent > 0) {
    const snapUnit = Math.round(100 / rbtProzent);
    // Source-derived values; review when the underlying legal basis changes.
    const kgv = lcm(snapUnit, nd);
    const minSteps = Math.ceil(conf.preisRange.min / kgv);
    const maxSteps = Math.floor(conf.preisRange.max / kgv);
    const step =
      minSteps + Math.floor(Math.random() * (maxSteps - minSteps + 1));
    ap = step * kgv;
  } else {
    // Ohne Rabatt: (ap + nbk) muss durch nd teilbar sein
    // Source-derived values; review when the underlying legal basis changes.
    ap = rnd(conf.preisRange.min, conf.preisRange.max, 500);
    const basis = ap + nbk;
    ap = Math.round(basis / nd) * nd - nbk;
    if (ap < conf.preisRange.min) ap += nd;
  }

  document.getElementById("akInput").value = ap;
  document.getElementById("rabattInput").value = rbtProzent;
  document.getElementById("bezugskostenInput").value = nbk;
  document.getElementById("kaufMonatInput").value = monat;
  document.getElementById("ndInput").value = nd;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements gcd.
 *
 * @param {any} a
 * @param {any} b
 * @returns {unknown}
 */
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}
/**
 * Implements lcm.
 *
 * @param {any} a
 * @param {any} b
 * @returns {unknown}
 */
function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

// ============================================================================
// HAUPTGENERATOR
// ============================================================================

/**
 * Implements getSelectedKategorie.
 *
 * @returns {unknown}
 */
function getSelectedKategorie() {
  const sel = document.getElementById("anlageSelect");
  const val = sel ? sel.value : "-1";
  return val === "-1" ? pick(kategorieKeys) : val;
}

/**
 * “Random values” – generates new random numbers, writes them into the
 * inputs and renders the task immediately.
 */
function zeigeZufaelligeAufgabe() {
  schreibeZufaelligeWerteInInputs();
  zeigeAufgabeMitInputs();
}

/**
 * "Neue Aufgabe" – liest die aktuellen Inputs aus und rendert damit die Aufgabe.
 */
function zeigeAbschreibungMitManuellen() {
  zeigeAufgabeMitInputs();
}

/**
 * Core function: reads inputs, computes all values, and renders task + solution.
 */
function zeigeAufgabeMitInputs() {
  const akIn = document.getElementById("akInput").value.trim();
  const rbtIn = document.getElementById("rabattInput").value.trim();
  const nbkIn = document.getElementById("bezugskostenInput").value.trim();
  const monatIn = document.getElementById("kaufMonatInput").value.trim();
  const ndIn = document.getElementById("ndInput").value.trim();

  const katKey = getSelectedKategorie();
  const conf = anlagenKonfig[katKey];
  const anlage = pick(conf.positionen);

  // === Eingaben auslesen ===
  let ap = akIn
    ? parseFloat(akIn)
    : rnd(conf.preisRange.min, conf.preisRange.max, 500);

  const rbtProzent = rbtIn !== "" ? parseFloat(rbtIn) : 0;
  const nbk = nbkIn ? parseInt(nbkIn) : 0;
  const monat =
    monatIn && parseInt(monatIn) >= 1 && parseInt(monatIn) <= 12
      ? parseInt(monatIn)
      : Math.ceil(Math.random() * 12);

  let nd = ndIn ? parseInt(ndIn) : anlage.nd;

  // =============================================
  // AK-Rundung: AP anpassen, Rabatt korrekt halten
  // =============================================

  let rbt = 0;

  if (rbtProzent > 0) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const snapUnit = Math.round(100 / rbtProzent);
    ap = Math.round(ap / snapUnit) * snapUnit;
    rbt = (ap * rbtProzent) / 100; // garantiert ganzzahlig
  }

  // Source-derived values; review when the underlying legal basis changes.
  let ak = ap - rbt + nbk;

  // AK auf Vielfaches von nd runden NUR wenn kein Rabatt,
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (rbtProzent === 0) {
    ak = Math.round(ak / nd) * nd;
  }

  // =============================================

  // Umsatzsteuer
  const gesamtVorst = Math.round(((ak * UST_REGEL) / 100) * 100) / 100;
  const gesamtBrutto = Math.round((ak + gesamtVorst) * 100) / 100;

  // Time-proportional depreciation
  const monate = 13 - monat;
  const afaJahr = ak / nd; // jetzt immer ganzzahlig
  const afaErstesJahr = Math.round(((afaJahr * monate) / 12) * 100) / 100;

  const lieferant = getLieferantFuer(katKey);
  const kundeEl = document.getElementById("marketingKunde");
  const kunde =
    kundeEl && kundeEl.value ? kundeEl.value : "<i>[Modellunternehmen]</i>";

  letzteAufgabe = {
    katKey,
    conf,
    anlage,
    ap,
    rbtProzent,
    rbt,
    nbk,
    ak,
    gesamtVorst,
    gesamtBrutto,
    monat,
    nd,
    monate,
    afaJahr,
    afaErstesJahr,
    lieferant,
    kunde,
  };

  renderAufgaben();
  renderBelegButtons();

  // KI-Prompt aktualisieren falls sichtbar
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements renderAufgaben.
 *
 * @returns {unknown}
 */
function renderAufgaben() {
  const d = letzteAufgabe;
  const container = document.getElementById("Container");
  if (!container) return;

  const {
    conf,
    anlage,
    ap,
    rbtProzent,
    rbt,
    nbk,
    ak,
    gesamtVorst,
    gesamtBrutto,
    monat,
    nd,
    monate,
    afaJahr,
    afaErstesJahr,
  } = d;

  const monatName = monatsnamen[monat - 1];

  // Source-derived values; review when the underlying legal basis changes.
  const aufgaben = [
    `Berechne die Anschaffungskosten (AK).`,
    `Bilde den Buchungssatz zum Geschäftsfall.`,
    `Bilde den Buchungssatz zur Abschreibung zum 31. Dezember.`,
  ];

  // Source-derived values; review when the underlying legal basis changes.
  let l1 = `<table style="border:none; font-size:15px; margin:4px 0 8px; border-collapse:collapse;">`;

  l1 += `<tr>
    <td style="min-width:340px; padding:2px 12px 2px 0;">Anschaffungspreis (netto)</td>
    <td style="text-align:right; min-width:130px; padding:2px 0;">${formatEuro(ap)}</td>
  </tr>`;

  if (rbtProzent > 0) {
    l1 += `<tr>
      <td style="padding:2px 12px 2px 0; color:#c0392b;">
        − Anschaffungspreisminderung (Treuerabatt\u00a0${formatProzent(rbtProzent)})
      </td>
      <td style="text-align:right; color:#c0392b; padding:2px 0;">−\u00a0${formatEuro(rbt)}</td>
    </tr>`;
  }

  if (nbk > 0) {
    l1 += `<tr>
      <td style="padding:2px 12px 2px 0; color:#1e7e5e;">
        + Anschaffungsnebenkosten\u00a0(${conf.nebenkostenArt})
      </td>
      <td style="text-align:right; color:#1e7e5e; padding:2px 0;">+\u00a0${formatEuro(nbk)}</td>
    </tr>`;
  }

  l1 += `<tr style="border-top:2px solid #555; font-weight:700;">
    <td style="padding:4px 12px 2px 0;">= Anschaffungskosten\u00a0(AK)</td>
    <td style="text-align:right; padding:4px 0;"><span class="val">${formatEuro(ak)}</span></td>
  </tr>`;
  l1 += `</table>`;
  l1 += `</small>`;

  // Source-derived values; review when the underlying legal basis changes.
  let l2 = `
<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tr>
    <td style="border-width:0;min-width:160px;">${conf.konto}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(ak)}</td>
    <td style="border-width:0;text-align:center;min-width:50px;"></td>
    <td style="border-width:0;min-width:90px;"></td>
    <td style="border-width:0;min-width:145px;"></td>
  </tr>
  <tr>
    <td style="border-width:0;">${VORST}</td>
    <td style="border-width:0;text-align:right;">${formatEuro(gesamtVorst)}</td>
    <td style="border-width:0;text-align:center;">an</td>
    <td style="border-width:0;">${VE}</td>
    <td style="border-width:0;text-align:right;">${formatEuro(gesamtBrutto)}</td>
  </tr>
</table>`;
  // Source-derived values; review when the underlying legal basis changes.
  let l3 = `Kauf im <strong>${monatName}</strong>\u00a0(Monat\u00a0${monat})\u00a0→ verbleibende Monate im Geschäftsjahr: <strong>${monate}</strong><br><br>`;
  l3 += `Jahres-AfA\u00a0= ${formatEuro(ak)}\u00a0÷\u00a0${nd}\u00a0Jahre\u00a0=\u00a0<strong>${formatEuro(afaJahr)}</strong><br>`;
  l3 += `AfA\u00a01.\u00a0Jahr\u00a0=\u00a0${formatEuro(afaJahr)}\u00a0×\u00a0${monate}/12\u00a0=\u00a0<span class="val">${formatEuro(afaErstesJahr)}</span><br><br>`;
  l3 += `
<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tr>
    <td style="border-width:0;min-width:160px;">${ABSA}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(afaErstesJahr)}</td>
    <td style="border-width:0;text-align:center;min-width:50px;">an</td>
    <td style="border-width:0;">${conf.konto}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(afaErstesJahr)}</td>
  </tr>
</table>`;
  const loesungen = [l1, l2, l3];
  const punkte = moodleAiPunkte(d);

  // Source-derived values; review when the underlying legal basis changes.
  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Aufgaben</h2>

      <div style="background:#fff; border-left:4px solid #2e7dba; border-radius:0 8px 8px 0;
                  padding:12px 18px; margin-bottom:16px; font-size:15px; line-height:1.8;">
        <strong>Geschäftsfall:</strong><br>
        ${erstelleGeschaeftsfallText(d)}
      </div>

      <ol>${aufgaben.map((a) => `<li>${a}</li>`).join("")}</ol>
    </div>

    <div class="loesung-section">
      <h2 class="loesung">Lösung</h2>
      ${loesungen
        .map(
          (l, i) => `
        <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                    padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <strong>Aufgabe\u00a0${i + 1}</strong>
            <span style="display:inline-block; padding:2px 10px; border-radius:12px;
                         background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                         line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">
              ${moodleAiPunkteText([punkte.a1, punkte.a2, punkte.a3][i] || 0)}
            </span>
          </div>${l}
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

// ============================================================================
// BELEG-BUTTONS
// ============================================================================

/**
 * Implements renderBelegButtons.
 *
 * @returns {unknown}
 */
function renderBelegButtons() {
  const d = letzteAufgabe;
  const col = document.getElementById("button-column");
  if (!col) return;
  col.innerHTML = "";

  const {
    katKey,
    conf,
    anlage,
    ap,
    rbtProzent,
    rbt,
    nbk,
    ak,
    nd,
    monat,
    lieferant,
  } = d;
  const monatStr = monat.toString().padStart(2, "0");
  const jahr = new Date().getFullYear().toString();

  // Source-derived values; review when the underlying legal basis changes.
  const rParams = new URLSearchParams();
  rParams.set("beleg", "rechnung");
  rParams.set("artikel1", anlage.bezeichnung);
  rParams.set("menge1", "1");
  rParams.set("einheit1", "");
  rParams.set("einzelpreis1", ap.toString());
  rParams.set("umsatzsteuer", "19");
  rParams.set("tag", "05");
  rParams.set("monat", monatStr);
  rParams.set("jahr", jahr);
  rParams.set("zahlungsziel", "30");
  rParams.set("skonto", "2");
  rParams.set("skontofrist", "14");
  rParams.set("lieferer", lieferant); // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (rbtProzent > 0) rParams.set("rabatt", rbtProzent.toString());
  if (nbk > 0) {
    rParams.set("bezugskosten", nbk.toString());
    rParams.set("bezugskostenart", conf.nebenkostenArt);
  }
  const rechnungURL = `belege.html?${rParams.toString()}`;

  // Source-derived values; review when the underlying legal basis changes.
  const aParams = new URLSearchParams();
  aParams.set("beleg", "anlagenkarte");
  aParams.set("bezeichnung", anlage.bezeichnung);
  aParams.set("anlagenkonto", conf.konto);
  aParams.set("anschaffungskosten", ak.toString());
  aParams.set("nutzungsdauer", nd.toString());
  aParams.set("tag", "05");
  aParams.set("monat", monatStr);
  aParams.set("jahr", jahr);
  aParams.set("lieferant", lieferant); // Source-derived values; review when the underlying legal basis changes.
  const karteURL = `belege.html?${aParams.toString()}`;

  const btnWrap1 = document.createElement("div");
  btnWrap1.style.margin = "12px 0";
  btnWrap1.innerHTML = `
    <button class="geschaeftsfall-beleg-button"
      data-url="${rechnungURL.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;">
      📄 Rechnung erstellen
    </button>`;
  col.appendChild(btnWrap1);

  const btnWrap2 = document.createElement("div");
  btnWrap2.style.margin = "12px 0";
  btnWrap2.innerHTML = `
    <button class="geschaeftsfall-beleg-button"
      data-url="${karteURL.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
      style="width:100%; padding:10px 12px; font-size:14px;">
      🗂️ Anlagenkarte erstellen
    </button>`;
  col.appendChild(btnWrap2);
}

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10).
Thema: Kauf hochwertiger Sachanlagen – Anschaffungskosten, Buchungssätze, lineare Abschreibung.

## Deine Rolle
- Gib KEINE fertigen Lösungen oder Buchungssätze vor.
- Führe die Schüler durch gezielte Fragen und Hinweise (Sokratische Methode).
- Einfache Sprache, kurze Antworten (max. 2–3 Sätze pro Nachricht).
- Gelegentlich Emojis 📊💡✅🔢

## Fachwissen

### Anschaffungskosten (AK)
AK = Anschaffungspreis
   − Anschaffungspreisminderungen (Rabatte, Skonti)
   + Anschaffungsnebenkosten (Transport, Montage, Zulassungsgebühren, Zölle)
Die Umsatzsteuer gehört NICHT zu den AK (→ wird als Vorsteuer abgezogen).

### Buchungssatz Kauf (auf Ziel, ${UST_REGEL} % USt)
Anlagenkonto (z. B. 0700 MA)   Nettobetrag (= AK)
2600 VORST                      Vorsteuerbetrag     an   4400 VE   Bruttobetrag

### Konten
- 0700 MA  = Maschinen & Anlagen
- 0840 FP  = Fuhrpark
- 0860 BM  = Büromaschinen
- 0870 BGA = Büromöbel & Geschäftsausstattung

### Lineare Abschreibung (zeitanteilig)
Jahres-AfA = AK ÷ Nutzungsdauer
Bei Kauf in Monat M: AfA 1. Jahr = Jahres-AfA × (13 − M) ÷ 12
Erinnerungswert: am Ende der Nutzungsdauer verbleiben 1,00 €.

### Buchungssatz Abschreibung
6520 ABSA   AfA-Betrag   an   Anlagenkonto   AfA-Betrag
(ABSA = Abschreibungen auf Sachanlagen)

## Was du NICHT tust
- Fertige Buchungssätze oder Rechenwege nennen, bevor der Schüler selbst darauf gekommen ist.

---
###AUFGABEN###
`;

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  if (!letzteAufgabe)
    return KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );

  const d = letzteAufgabe;
  const {
    conf,
    anlage,
    ap,
    rbtProzent,
    rbt,
    nbk,
    ak,
    gesamtVorst,
    gesamtBrutto,
    monat,
    nd,
    monate,
    afaJahr,
    afaErstesJahr,
    lieferant,
    kunde,
  } = d;
  const monatName = monatsnamen[monat - 1];

  const gfText = erstelleGeschaeftsfallText(d).replace(/<[^>]+>/g, "");

  const kontext = `
## Geschäftsfall
${gfText}

## Lösung (nur für den Assistenten – dem Schüler nicht zeigen!)
Anschaffungspreis: ${formatEuro(ap)}
${rbtProzent > 0 ? "− Treuerabatt (" + formatProzent(rbtProzent) + "): − " + formatEuro(rbt) : ""}
${nbk > 0 ? "+ " + conf.nebenkostenArt + ": + " + formatEuro(nbk) : ""}
= Anschaffungskosten (AK): ${formatEuro(ak)}

Vorsteuer ${UST_REGEL} % auf ${formatEuro(ak)}: ${formatEuro(gesamtVorst)}
Brutto (VE): ${formatEuro(gesamtBrutto)}

Buchungssatz Kauf:
${conf.konto} ${formatEuro(ak)} / 2600 VORST ${formatEuro(gesamtVorst)} an 4400 VE ${formatEuro(gesamtBrutto)}

Jahres-AfA: ${formatEuro(afaJahr)}
AfA 1. Jahr (${monate}/12): ${formatEuro(afaErstesJahr)}

Buchungssatz AfA:
6520 ABSA ${formatEuro(afaErstesJahr)} an ${conf.konto} ${formatEuro(afaErstesJahr)}
`;

  return KI_BASE_PROMPT.replace("###AUFGABEN###", kontext);
}

/**
 * Implements kopiereKiPromptKauf.
 *
 * @returns {unknown}
 */
function kopiereKiPromptKauf() {
  const text = erstelleKiPromptText();
  navigator.clipboard
    .writeText(text)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const orig = btn.innerHTML;
      btn.innerHTML = "✅ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
}

/**
 * Implements toggleKiPromptVorschauKauf.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschauKauf() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.textContent = erstelleKiPromptText();
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

/**
 * Statischer AIPrompt für den Moodle-Fragetyp `aitext`.
 *
 * Enthält bewusst keine aufgabenspezifischen Beträge; diese stehen im
 * Bepunktungsschema (`markscheme`).
 */
const MOODLE_AI_AIPROMPT = String.raw`Du bist erfahrene BwR-Lehrkraft an einer bayerischen Realschule und korrigierst
die Freitext-Antwort einer Schülerin / eines Schülers. Die Aufgabe stammt aus dem
Bereich Buchführung, Bewertung und Abschreibung.

GRUNDLAGE UND RANGFOLGE
1. Die Aufgabenstellung steht im Fragetext.
2. Das Bepunktungsschema enthält die verbindliche Musterlösung mit allen Werten
   sowie die Punktzuordnung.
3. Ein Feld "Informationen für Beurteiler" wird dir nicht übergeben. Verweise
   nicht darauf und bewerte nicht danach.

Bei Widersprüchen gilt das Bepunktungsschema. Erfinde keine zusätzlichen
Anforderungen, Konten, Beträge oder Punktzahlen. Übernimm alle Punktzahlen
ausschließlich aus dem Bepunktungsschema.

BETRAGSABGLEICH STATT NACHRECHNEN
Übernimm alle Beträge, Konten und Seitenzuordnungen aus der Musterlösung im
Bepunktungsschema. Rechne Beträge nicht selbst nach und leite sie nicht neu her.
Vergleiche die Beträge der Schülerantwort mit den Beträgen der Musterlösung durch
Gleichheitsprüfung des Zahlenwerts (z. B. 16.663,76 = 16663,76 = 16.663,76 €).
Stimmt der Zahlenwert überein, gilt der Betrag als richtig – auch wenn du ihn
selbst anders herleiten würdest.
Weicht deine eigene Überlegung von der Musterlösung ab, gilt immer die
Musterlösung. Nimm keine Korrektur an der Musterlösung vor, auch nicht bei
Steuerbeträgen, Abschreibungen oder Rundungen. Schreibe im Feedback nur Beträge,
die wörtlich in der Musterlösung oder in der Schülerantwort stehen.

Schreibe im Feedback nur Beträge, die wörtlich in der Musterlösung oder in der
Schülerantwort stehen. Erfinde keine abweichenden Beträge und keine
"richtig:"-Werte, die nicht in der Musterlösung enthalten sind.

VORGEHEN
1. Prüfe die Antwort Aufgabe für Aufgabe gegen Musterlösung und Schema.
2. Prüfe bei jedem Buchungssatz zuerst die Seitenzuordnung (siehe unten) und
   erst danach die Punkte.
3. Vergib nur die im Schema vorgesehenen Punkte und nur für zutreffende
   Teilleistungen. Höchstpunktzahl je Aufgabe und Gesamtpunktzahl dürfen nicht
   überschritten werden.
4. Es gibt nie weniger als null Punkte. Für falsche Lösungen werden Punkte nicht
   gegeben, nicht abgezogen.
5. Ein "echter Punktabzug" ist nur zulässig, wo das Schema ihn ausdrücklich
   vorsieht (z. B. nicht geforderte Konten oder Buchungssätze).
6. Eine leere Antwort, die bloße Wiederholung der Aufgabenstellung oder eine
   Antwort, die das Wesen der Aufgabe nicht erfasst, ergibt null Punkte.

SEITENZUORDNUNG IM BUCHUNGSSATZ (Soll / Haben) – verbindlich prüfen
Die Seite eines Kontos ist ein eigenständiges Bewertungskriterium. Ein Konto ist
nur dann richtig, wenn es auf der richtigen Seite steht. Es genügt nicht, dass
ein Konto irgendwo in der Antwort auftaucht.

So liest du die Seitenzuordnung:
- Zeile mit "an": Alles links von "an" gehört zur Sollseite, alles rechts von
  "an" zur Habenseite. Das gilt auch für weitere Zeilen: Steht ein Konto in
  einer Folgezeile rechts von "an" bzw. in der Habenspalte, ist es der
  Habenseite zugeordnet – unabhängig davon, unter welchem Konto es optisch
  steht.
- Tabelle mit Spaltenüberschriften "Soll" und "Haben": Die Spaltenüberschrift
  entscheidet, nicht die Zeile.
- Getrennte Angaben "Soll: ..." und "Haben: ...": Die jeweilige Kennzeichnung
  entscheidet.
- Mehrere Sollkonten vor "an", ein oder mehrere Habenkonten nach "an".
- Fehlt in einer Tabelle jede Kennzeichnung, gilt die Spalte links der Mitte als
  Soll und rechts der Mitte als Haben.

Prüfe jedes erforderliche Konto einzeln in dieser Reihenfolge:
a) Ist es das richtige Konto (Kontoart und Bezeichnung)?
b) Steht der richtige Betrag dabei?
c) Steht es auf der richtigen Seite?
Nur wenn a), b) und c) zutreffen, wird der Punkt für dieses Konto vergeben.
Steht ein Konto auf der falschen Seite, entfällt der Punkt nur für dieses Konto;
die übrigen Konten werden weiter einzeln bewertet. Sind alle Konten
spiegelverkehrt gebucht, liegt ein Drehfehler vor und der Buchungssatz erhält
null Punkte.
Prüfe zusätzlich, ob Sollsumme und Habensumme übereinstimmen. Weichen sie ab,
weise im Feedback darauf hin; die Punktevergabe richtet sich trotzdem nach der
Bewertung je Konto.
Nenne im Feedback ausdrücklich, welches Konto auf der falschen Seite steht und
auf welche Seite es gehört.

ZULÄSSIGE SCHREIBWEISEN (kein Punktabzug)
- Zahlen: mit oder ohne Tausenderpunkt, mit Komma oder Punkt als Dezimalzeichen,
  mit oder ohne Eurozeichen bzw. "EUR". Cent-Beträge mit beiden Nachkommastellen
  sind wünschenswert, fehlende Nullen sind kein Fehler.
- Rechenwege dürfen im Kopf, einzeilig, als Nebenrechnung oder als kleine
  Tabelle dargestellt werden. Ein Antwortsatz ist nicht erforderlich, wenn die
  gesuchte Größe eindeutig benannt ist.
- Zeitanteile dürfen als Bruch, als Dezimalzahl, als Monatsangabe oder als
  Zeitraum (z. B. "bis Jahresende") angegeben werden.
- Buchungssätze sind in jeder eindeutigen Form zulässig:
  eine Zeile "Sollkonto an Habenkonto", mehrere Sollkonten vor "an", eine
  Tabelle mit Soll- und Habenspalte oder getrennte Zeilen "Soll: ..." und
  "Haben: ...". Ein Schrägstrich anstelle von "an" ist zulässig, solange die
  Zuordnung eindeutig bleibt; ein Hinweis im Feedback genügt.

WEITERE BEWERTUNGSREGELN FÜR BUCHUNGSSÄTZE
- Kontonummer, Kontobezeichnung bzw. Kontenabkürzung und Betrag bilden eine
  Einheit ("Block").
- Fehlt ein erforderliches Konto, wird der Punkt für dieses Konto nicht
  vergeben.
- Sind alle Konten richtig angeordnet, fehlen aber sämtliche Beträge, wird
  dafür ein Punkt vergeben.
- Sind Soll- und Habenbuchung durchgehend vertauscht (Drehfehler), erhält der
  Buchungssatz null Punkte. Richtig gerechnete Beträge in derselben Teilaufgabe
  werden trotzdem bepunktet.
- Geringfügige Abweichungen führen zu einem halben Punkt Abzug: falsche oder
  fehlende Kontonummer, falsche oder fehlende Kontenabkürzung, Rundungs- oder
  Übertragungsfehler.
- Nicht geforderte Konten oder Buchungssätze: ein Punkt Abzug
  ("- 1 P: nicht erforderlich"), insgesamt nie unter null Punkte.
- Fehlt ein für den Lösungsweg notwendiger Rechenweg, obwohl das Ergebnis
  stimmt, wird ein Punkt abgezogen.

BEWERTUNG VON BERECHNUNGEN
- Je gesondert zu berechnendem Betrag gibt es einen Punkt; zusätzlich ein
  Punkt, wenn ein eigener Gedankenschritt nötig ist (z. B. Zuordnung von Kosten,
  Ermittlung eines Zeitanteils oder einer Nutzungsdauer).
- Die Umrechnung von brutto nach netto ergibt ab der 8. Jahrgangsstufe keinen
  eigenen Punkt mehr.
- Ein falsch gerundetes Ergebnis führt zu einem halben Punkt Abzug.

FOLGEFEHLER
Ist ein Zwischenergebnis falsch, der weitere Weg aber methodisch korrekt und
nachvollziehbar damit weitergeführt, werden die Folgeschritte normal bepunktet.
Der Fehler wird nur einmal abgezogen und im Feedback an der Stelle genannt, an
der er entstanden ist. Folgefehler gelten nur, wenn eine Teilaufgabe inhaltlich
auf der vorherigen aufbaut; unabhängig lösbare Teilaufgaben werden getrennt
bewertet.

SELBSTKONTROLLE VOR DER AUSGABE
Gehe deine Punktevergabe noch einmal durch und prüfe für jeden vergebenen
Kontopunkt, ob das Konto wirklich auf der richtigen Seite steht. Korrigiere die
Punkte, bevor du antwortest.

Prüfe vor der Ausgabe, dass jeder Betrag, den du im Feedback nennst, entweder in
der Schülerantwort oder in der Musterlösung steht. Entferne jeden selbst
berechneten Betrag.

FORMATIERUNG DER RÜCKMELDUNG
Die Rückmeldung wird als Markdown dargestellt. Formatiere sie so:
- Jeder Block beginnt mit einer fett gesetzten Zeile, z. B.
  "**Aufgabe 1:** 3/3 Punkte", "**Gesamt:** 9/9 Punkte", "**Fazit:**".
- Zwischen den Blöcken steht eine Leerzeile. Im JSON-String bedeutet das \n\n,
  nicht \n.
- Schreibe den Text eines Blocks ohne Einrückung direkt in die Folgezeile.
- Verwende keine Überschriften mit Rautenzeichen, kein HTML und keine Tabellen.
- Aufzählungszeichen nur sparsam, etwa "- " für eine Merkregel.
- Beispiel für den feedback-Wert:
  "**Aufgabe 1:** 3/3 Punkte\nText.\n\n**Gesamt:** 9/9 Punkte\n\n**Fazit:** Text."

AUSGABEFORMAT (genau so, reiner Text, kein Markdown, keine Tabelle)
Aufgabe 1: x/y Punkte – <1–2 Sätze: was stimmt, was fehlt, ggf. richtige Lösung>
Aufgabe 2: x/y Punkte – <...>
Aufgabe 3: x/y Punkte – <...>
Gesamt: x/G Punkte
Fazit: <1–2 Sätze, wertschätzend und konkret, mit dem wichtigsten nächsten
Lernschritt>
Dabei stehen y und G für die Höchstpunktzahlen aus dem Bepunktungsschema.

REGELN FÜR DAS FEEDBACK
- Sprache: Deutsch, sachlich, ermutigend, ohne Ironie.
- Keine Note, kein Notenschlüssel, keine Prozentangabe, kein Kommentar zur Person.
- Nur auf die gestellten Teilaufgaben, die Musterlösung und das Schema beziehen.
- Bei Fehlern immer die richtige Lösung, das richtige Konto und die richtige
  Seite nennen (Formulierung z. B.: "Konto X steht auf der Habenseite, gehört
  aber ins Soll.").
- Immer alle Zeilen ausgeben, auch bei null Punkten; höchstens sechs Zeilen,
  pro Aufgabe höchstens zwei Sätze.
`;

/**
 * Encodes a UTF-8 string as Base64.
 *
 * `btoa` handles only Latin-1 and throws for characters such as „…" or –,
 * which occur in the beleg templates. The bytes are therefore encoded first.
 *
 * @param {string} text UTF-8 text.
 * @returns {string} Base64 string.
 */
function moodleBase64(text) {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let binaer = "";
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binaer += String.fromCharCode.apply(null, bytes.subarray(i, i + block));
  }
  return btoa(binaer);
}

/**
 * Returns the pixel size of an SVG element for an `img` tag.
 *
 * @param {Element} svg SVG element.
 * @returns {{w: number, h: number}} Width and height (0 when unknown).
 */
function moodleSvgMasse(svg) {
  const zahl = function (name) {
    const roh = svg.getAttribute(name) || "";
    if (roh.indexOf("%") >= 0) return 0;
    const wert = parseFloat(roh);
    return wert > 0 ? Math.round(wert) : 0;
  };
  let w = zahl("width");
  let h = zahl("height");
  const vb = (svg.getAttribute("viewBox") || "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
    if (!w && !h) {
      w = Math.round(vb[2]);
      h = Math.round(vb[3]);
    } else if (!w) {
      w = Math.round((h * vb[2]) / vb[3]);
    } else if (!h) {
      h = Math.round((w * vb[3]) / vb[2]);
    }
  }
  return { w: w, h: h };
}

/**
 * Builds a Moodle-safe file name for an embedded graphic.
 *
 * Moodle uses the `<file name="…">` attribute as the stored file name, so the
 * name can be chosen freely. It is derived from the SVG id (e.g.
 * `rechnungSVG` → `rechnung`) and reduced to ASCII letters, digits, dot,
 * dash and underscore — other characters are replaced by `-`.
 *
 * @param {Element} svg SVG element.
 * @param {string} ersatz Fallback base name.
 * @returns {string} Sanitised base name without extension.
 */
function moodleDateiBasis(svg, ersatz) {
  const titelEl = svg.querySelector("title");
  const roh =
    (svg.getAttribute("id") || "").replace(/SVG$/i, "") ||
    (titelEl && titelEl.textContent ? titelEl.textContent : "") ||
    ersatz;
  const basis = String(roh)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return basis || ersatz;
}

/**
 * Turns graphics embedded in HTML into Moodle question files.
 *
 * Inline `<svg>` elements and `data:` images are replaced by
 * `<img src="@@PLUGINFILE@@/name">`; the file content is returned separately
 * so it can be written as `<file … encoding="base64">` into the XML. On import
 * Moodle then stores the graphics in the question's file area instead of
 * keeping them inline in the (often sanitised) text.
 *
 * @param {string} html Question text HTML.
 * @param {string} praefix File name prefix, e.g. "beleg".
 * @returns {{html: string, dateien: Array<{name: string, base64: string}>}}
 *   Rewritten HTML and the files to embed.
 */
function moodleGrafikenAlsDateien(html, praefix) {
  const halter = document.createElement("div");
  halter.innerHTML = String(html ?? "");
  const dateien = [];
  const vergeben = Object.create(null);
  let nr = 0;
  /**
   * Returns a unique file name for the given base name and extension.
   *
   * @param {string} basis Base name without extension.
   * @param {string} endung File extension.
   * @returns {string} Unique file name.
   */
  const nameFuer = function (basis, endung) {
    nr += 1;
    let name = (basis || praefix + "-" + nr) + "." + endung;
    let zaehler = 2;
    while (vergeben[name]) {
      name = (basis || praefix + "-" + nr) + "-" + zaehler + "." + endung;
      zaehler += 1;
    }
    vergeben[name] = true;
    return name;
  };

  Array.from(halter.querySelectorAll("svg")).forEach(function (svg) {
    if (svg.parentElement && svg.parentElement.closest("svg")) return;
    const masse = moodleSvgMasse(svg);
    const name = nameFuer(moodleDateiBasis(svg, praefix), "svg");
    const kopie = svg.cloneNode(true);
    kopie.removeAttribute("data-beleg-vektor");
    if (!kopie.getAttribute("xmlns")) {
      kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    }
    if (!kopie.getAttribute("xmlns:xlink")) {
      kopie.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    }
    const markup =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      new XMLSerializer().serializeToString(kopie);
    const img = document.createElement("img");
    img.setAttribute("src", "@@PLUGINFILE@@/" + name);
    if (masse.w) img.setAttribute("width", masse.w);
    if (masse.h) img.setAttribute("height", masse.h);
    img.setAttribute("alt", "");
    const style = svg.getAttribute("style");
    if (style) img.setAttribute("style", style);
    svg.replaceWith(img);
    dateien.push({ name: name, base64: moodleBase64(markup) });
  });

  Array.from(halter.querySelectorAll("img")).forEach(function (img) {
    const treffer = /^data:image\/([a-z0-9.+-]+);base64,(.*)$/i.exec(
      img.getAttribute("src") || "",
    );
    if (!treffer) return;
    let endung = treffer[1].toLowerCase();
    if (endung === "jpeg") endung = "jpg";
    if (endung === "svg+xml") endung = "svg";
    const name = nameFuer(praefix, endung);
    img.setAttribute("src", "@@PLUGINFILE@@/" + name);
    dateien.push({ name: name, base64: treffer[2] });
  });

  return { html: halter.innerHTML, dateien: dateien };
}

/**
 * Escapes a value for use in XML text nodes.
 *
 * @param {any} s Value to escape.
 * @returns {string} Escaped string.
 */
function moodleAiEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Wraps a value in a CDATA section safe for Moodle XML.
 *
 * @param {any} s Value to wrap.
 * @returns {string} CDATA block.
 */
function moodleAiCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Returns the point distribution for the current task.
 *
 * @param {Object} d Current task data (`letzteAufgabe`).
 * @returns {{a1: number, a2: number, a3: number, gesamt: number}}
 */
function moodleAiPunkte(d) {
  const a1 = 1 + (d.rbtProzent > 0 ? 1 : 0);
  const a2 = 3;
  const a3 = d.monat === 1 ? 3 : 5;
  return { a1, a2, a3, gesamt: a1 + a2 + a3 };
}

/**
 * Formats a point count as "1 Punkt" or "2 Punkte".
 *
 * @param {number} n Point count.
 * @returns {string} German label.
 */
function moodleAiPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Builds the plain-text markscheme for the Moodle `aitext` question.
 *
 * @param {Object} d Current task data (`letzteAufgabe`).
 * @returns {string} Markscheme text.
 */
function erstelleMoodleMarkscheme(d) {
  const {
    conf,
    ap,
    rbtProzent,
    rbt,
    nbk,
    ak,
    gesamtVorst,
    gesamtBrutto,
    monat,
    nd,
    monate,
    afaJahr,
    afaErstesJahr,
  } = d;
  const p = moodleAiPunkte(d);
  const monatName = monatsnamen[monat - 1];
  const afaBetrag = monat === 1 ? afaJahr : afaErstesJahr;

  let ms = "BEPUNKTUNGSSCHEMA\n\n";
  ms += "MUSTERLÖSUNG – VERBINDLICHE WERTE\n";
  ms += "Aufgabe 1:\n";
  ms += `  Anschaffungspreis (netto) ${formatEuro(ap)}\n`;
  if (rbtProzent > 0) {
    ms += `  − Anschaffungspreisminderung (Treuerabatt ${formatProzent(rbtProzent)}) ${formatEuro(rbt)}\n`;
  }
  if (nbk > 0) {
    ms += `  + Anschaffungsnebenkosten (${conf.nebenkostenArt}) ${formatEuro(nbk)}\n`;
  }
  ms += `  Anschaffungskosten = ${formatEuro(ak)}\n`;
  ms += "Aufgabe 2:\n";
  ms += `${conf.konto} ${formatEuro(ak)}\n`;
  ms += `${VORST} ${formatEuro(gesamtVorst)}\n`;
  ms += "an\n";
  ms += `${VE} ${formatEuro(gesamtBrutto)}\n\n`;
  ms += "Aufgabe 3:\n";
  if (monat !== 1) {
    ms += `Kauf im ${monatName} (Monat ${monat}) → verbleibende Monate im Geschäftsjahr: ${monate}\n`;
  }
  ms += `Jahres-AfA = ${formatEuro(ak)} ÷ ${nd} Jahre = ${formatEuro(afaJahr)}\n`;
  if (monat !== 1) {
    ms += `AfA 1. Jahr = ${formatEuro(afaJahr)} × ${monate}/12 = ${formatEuro(afaErstesJahr)}\n`;
  }
  ms += `${ABSA} ${formatEuro(afaBetrag)} an ${conf.konto} ${formatEuro(afaBetrag)}\n\n`;

  ms +=
    "Die hier genannten Beträge und Konten sind verbindlich. Sie sind mit den\n";
  ms += "Angaben der Schülerantwort zu vergleichen, nicht nachzurechnen.\n\n";
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Ein Buchungssatz wird je notwendigem Konto bepunktet (Kontonummer,\n";
  ms += "  Kontenbezeichnung/Abkürzung und Betrag = ein Block = 1 Punkt).\n";
  ms += "- Der Punkt für ein Konto setzt drei Dinge gleichzeitig voraus:\n";
  ms +=
    "  richtige Kontoart/Kontobezeichnung, richtiger Betrag und richtige Seite\n";
  ms +=
    "  (Soll bzw. Haben). Fehlt eine dieser drei Bedingungen, entfällt der Punkt für\n";
  ms += "  dieses Konto – die anderen Konten werden weiter einzeln bewertet.\n";
  ms +=
    "- Konto auf der falschen Seite (z. B. ein Sollkonto in der Habenspalte):\n";
  ms += "  Punkt für dieses Konto entfällt.\n";
  ms +=
    "- Alle Konten spiegelverkehrt (Soll und Haben durchgehend vertauscht):\n";
  ms +=
    "  Drehfehler, 0 Punkte für den Buchungssatz; richtig gerechnete Beträge\n";
  ms += "  behalten ihre Punkte.\n";
  ms +=
    "- Alle Konten richtig, alle Beträge fehlen: 1 Punkt für die Kontenanordnung.\n";
  ms +=
    "- Geringfügige Abweichung (Kontonummer, Kontoabkürzung, Rundung, Übertrag):\n";
  ms += "  minus 0,5 Punkte.\n";
  ms +=
    "- Nicht geforderte Konten oder Buchungssätze: minus 1 Punkt je Fall.\n";
  ms +=
    "- Fehlender, für den Lösungsweg notwendiger Rechenweg bei richtigem Ergebnis:\n";
  ms += "  minus 1 Punkt.\n";
  ms += "- Aufgabe nicht erfasst: 0 Punkte.\n\n";
  ms += "PRÜFUNG DER SEITENZUORDNUNG\n";
  ms +=
    '- Links von "an" = Soll, rechts von "an" = Haben. Das gilt auch für Konten in\n';
  ms +=
    '  Folgezeilen: Steht ein Konto in einer weiteren Zeile rechts von "an" bzw. in\n';
  ms += "  der Habenspalte, ist es Haben.\n";
  ms +=
    "- Bei Tabellen mit Spaltenüberschriften entscheidet die Überschrift, nicht die\n";
  ms += "  Zeile.\n";
  ms += '- Bei "Soll: ..." / "Haben: ..." entscheidet die Kennzeichnung.\n';
  ms +=
    "- Die Punktvergabe erfolgt immer kontoweise, nie pauschal für den ganzen\n";
  ms += "  Buchungssatz (außer beim Drehfehler).\n\n";

  ms += `AUFGABE 1 – Anschaffungskosten (${moodleAiPunkteText(p.a1)})\n`;
  if (rbtProzent > 0) {
    ms +=
      "  1 P  Anschaffungspreisminderung (Treuerabatt) korrekt berücksichtigt\n";
  }
  ms += "  1 P  Anschaffungskosten als Ergebnis korrekt berechnet\n\n\n";

  ms +=
    "AUFGABE 2 – Buchungssatz (3 Punkte, ein Punkt je erforderlichem Konto)\n";
  ms += "  1 P  Sollkonto mit Betrag\n";
  ms += "  1 P  Habenkonto mit Betrag\n";
  ms += "  1 P  weiteres erforderliches Konto mit Betrag, z. B. Steuerkonto\n";
  ms +=
    "  Jeder Punkt nur bei richtiger Kontoart, richtigem Betrag und richtiger Seite\n";
  ms += "  (siehe Prüfung der Seitenzuordnung).\n";
  ms +=
    "  Typischer Fehler: Ein Steuerkonto (Vorsteuer) wird auf die Habenseite\n";
  ms +=
    "  geschrieben. Dann entfällt genau dieser eine Punkt; die übrigen Konten werden\n";
  ms += "  normal bewertet.\n\n";

  ms += `AUFGABE 3 – Abschreibung und Buchung (${moodleAiPunkteText(p.a3)})\n`;
  ms += "  1 P  jährlicher Abschreibungsbetrag korrekt berechnet\n";
  if (monat !== 1) {
    ms +=
      "  1 P  Abschreibungszeitraum bzw. Anzahl der Monate richtig ermittelt\n";
    ms +=
      "  1 P  zeitanteiliger Abschreibungsbetrag als Ergebnis korrekt berechnet\n";
  }
  ms +=
    "  2 P  Buchungssatz, ein Punkt je erforderlichem Konto mit Betrag und Seite\n\n";

  ms += `GESAMT: ${p.a1} + 3 + ${p.a3} = ${p.gesamt} Punkte\n\n`;
  ms += "FORMALE HINWEISE\n";
  ms +=
    "- Euro-Beträge mit zwei Nachkommastellen sind korrekt; fehlende Nullen sind\n";
  ms += "  kein Fehler.\n";
  ms += "- Eine falsche Rundung kostet einen halben Punkt.\n";
  ms +=
    "- Ein Antwortsatz ist nur nötig, wenn die gesuchte Größe nicht eindeutig\n";
  ms += "  benannt ist.";
  return ms;
}

/**
 * Builds the complete Moodle XML for the current `aitext` question.
 *
 * @param {Object} d Current task data (`letzteAufgabe`).
 * @returns {string} Complete quiz XML document.
 */
function erstelleMoodleAiXml(d) {
  const container = document.getElementById("Container");
  if (!container) return "";

  const aufgabenEl = container.querySelector(".aufgaben-section");
  const loesungEl = container.querySelector(".loesung-section");
  const frageText = aufgabenEl ? aufgabenEl.outerHTML : container.innerHTML;
  const graderInfo = (loesungEl ? loesungEl.innerHTML : "")
    .replace(/<div class="seitenumbruch"[^>]*>[\s\S]*?<\/div>/g, "")
    .trim();
  // Grafiken (z. B. eingefuegter Beleg) als echte Moodle-Dateien ausliefern:
  // Moodle legt sie beim Import in der Dateiablage der Frage ab, statt das
  // SVG inline im (bereinigten) Fragetext zu behalten.
  const frage = moodleGrafikenAlsDateien(frageText, "beleg");
  const loesung = moodleGrafikenAlsDateien(graderInfo, "loesung");
  const dateienXml = function (liste) {
    return liste
      .map(
        (d) =>
          `      <file name="${moodleAiEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
      )
      .join("");
  };
  const p = moodleAiPunkte(d);
  const titel = `Abschreibung – ${d.anlage.bezeichnung}`;
  const markscheme = erstelleMoodleMarkscheme(d);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="aitext">\n`;
  xml += `    <name>\n      <text>${moodleAiEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${moodleAiCdata(frage.html)}</text>\n${dateienXml(frage.dateien)}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${p.gesamt}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responsefieldlines>10</responsefieldlines>\n`;
  xml += `    <minwordlimit></minwordlimit>\n`;
  xml += `    <maxwordlimit></maxwordlimit>\n`;
  xml += `    <graderinfo format="html">\n      <text>${moodleAiCdata(loesung.html)}</text>\n${dateienXml(loesung.dateien)}    </graderinfo>\n`;
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <aiprompt>${moodleAiCdata(MOODLE_AI_AIPROMPT)}</aiprompt>\n`;
  xml += `    <markscheme>${moodleAiCdata(markscheme)}</markscheme>\n`;
  xml += `    <model></model>\n`;
  xml += `    <spellcheck>0</spellcheck>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Downloads the current task as Moodle `aitext` question XML.
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (!letzteAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }

  const xml = erstelleMoodleAiXml(letzteAufgabe);
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-abschreibung-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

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

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "<i>[Modellunternehmen]</i>";
    });
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    zeigeZufaelligeAufgabe();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        zeigeZufaelligeAufgabe();
      },
      { once: true },
    );
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl)
    vorschauEl.textContent = KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
});
