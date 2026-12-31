/**
 * @file Aufgaben-Generator Kauf hochwertiger Sachanlagen (LB 9.2) mit Anschaffungskosten, Abschreibung und Belegen.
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
      <h2>Kauf von Sachanlagen</h2>

      <div style="background:#fff; border-left:4px solid #2e7dba; border-radius:0 8px 8px 0;
                  padding:12px 18px; margin-bottom:16px; font-size:15px; line-height:1.8;max-width: 1000px">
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
 * Bewertungs-Prompt fuer den Moodle-Fragetyp `aitext`.
 *
 * Das Template liegt global in `js/moodle-aitext.js`; die Aufgabenzahl
 * steuert nur das Ausgabeformat (hier drei Teilaufgaben).
 */
const MOODLE_AI_AIPROMPT = MoodleAiText.basisPrompt(3);

/**
 * Escapes a value for use in XML text nodes.
 *
 * @param {any} s Value to escape.
 * @returns {string} Escaped string.
 */
function moodleAiEsc(s) {
  return MoodleAiText.xmlEsc(s);
}

/**
 * Wraps a value in a CDATA section safe for Moodle XML.
 *
 * @param {any} s Value to wrap.
 * @returns {string} CDATA block.
 */
function moodleAiCdata(s) {
  return MoodleAiText.cdata(s);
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
  return MoodleAiText.punkteText(n);
}

/**
 * Builds the plain-text markscheme for the Moodle `aitext` question.
 *
 * @param {Object} d Current task data (`letzteAufgabe`).
 * @returns {string} Markscheme text.
 */
function erstelleMoodleMarkscheme(d, inhalt) {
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
  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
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
  }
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
function erstelleMoodleAiXml(d, inhalt) {
  const p = moodleAiPunkte(d);
  return MoodleAiText.erstelleXml({
    titel: `Kauf hochwertiger Sachanlagen – ${d.anlage.bezeichnung}`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : "",
    graderHtml: inhalt ? inhalt.loesungHtml : "",
    aiprompt: MOODLE_AI_AIPROMPT,
    markscheme: erstelleMoodleMarkscheme(d, inhalt),
    punkte: p.gesamt,
    dateiPraefix: "beleg",
  });
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (!letzteAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    MOODLE_AI_AIPROMPT,
    erstelleMoodleMarkscheme(letzteAufgabe, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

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

  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = erstelleMoodleAiXml(letzteAufgabe, inhalt);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("sachanlagen"));
}

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe, Schema wie in der Lösung)
// ============================================================================

/**
 * Rundet einen Betrag so, wie ihn `formatEuro` anzeigt.
 *
 * @param {number} wert Betrag.
 * @returns {number} Auf Cent gerundeter Betrag.
 */
function sachScormZahl(wert) {
  const n = Number(wert);
  if (!Number.isFinite(n)) return 0;
  return Number(
    n
      .toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      .replace(/\./g, "")
      .replace(",", "."),
  );
}

/**
 * Wandelt HTML in Klartext um.
 *
 * @param {string} wert HTML-Text.
 * @returns {string} Klartext.
 */
function sachScormText(wert) {
  return String(wert || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Baut den SCORM-Fall für die aktuell gewählte Sachanlagen-Aufgabe.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function sachScormFall(d) {
  const zeilenAk = [
    {
      label: "Anschaffungspreis (netto)",
      zellen: [{ art: "betrag", wert: sachScormZahl(d.ap), fest: true }],
    },
  ];
  const schritteAk = [];
  if (d.rbtProzent > 0) {
    zeilenAk.push({
      label: `− Anschaffungspreisminderung (Treuerabatt ${formatProzent(d.rbtProzent)})`,
      zellen: [{ art: "betrag", wert: sachScormZahl(d.rbt), id: "rabatt" }],
    });
    schritteAk.push({ felder: ["rabatt"] });
  }
  if (d.nbk > 0) {
    zeilenAk.push({
      label: `+ Anschaffungsnebenkosten (${d.conf.nebenkostenArt})`,
      zellen: [{ art: "betrag", wert: sachScormZahl(d.nbk), id: "nebenkosten" }],
    });
  }
  zeilenAk.push({
    label: "= Anschaffungskosten (AK)",
    zellen: [{ art: "betrag", wert: sachScormZahl(d.ak), id: "ak" }],
  });
  schritteAk.push({ felder: ["ak"] });

  const zeilenAfa = [];
  const schritteAfa = [];
  if (d.monat !== 1) {
    zeilenAfa.push({
      label: "Verbleibende Monate im Geschäftsjahr",
      zellen: [
        {
          art: "menge",
          einheit: "Monate",
          wert: d.monate,
          id: "monate",
        },
      ],
    });
    schritteAfa.push({ felder: ["monate"] });
  }
  zeilenAfa.push({
    label:
      d.monat === 1
        ? "Jahres-AfA (= AfA 1. Jahr)"
        : "Jahres-AfA (AK ÷ Nutzungsdauer)",
    zellen: [
      { art: "betrag", wert: sachScormZahl(d.afaJahr), id: "afa_jahr" },
    ],
  });
  schritteAfa.push({ felder: ["afa_jahr"] });
  if (d.monat !== 1) {
    zeilenAfa.push({
      label: "AfA 1. Jahr (Jahres-AfA × Monate/12)",
      zellen: [
        {
          art: "betrag",
          wert: sachScormZahl(d.afaErstesJahr),
          id: "afa_erstes_jahr",
        },
      ],
    });
    schritteAfa.push({ felder: ["afa_erstes_jahr"] });
  }

  const afaBetrag = d.monat === 1 ? d.afaJahr : d.afaErstesJahr;

  let loesungHtml =
    `<p><b>Anschaffungskosten:</b> ${formatEuro(d.ap)}` +
    (d.rbtProzent > 0 ? ` − ${formatEuro(d.rbt)}` : "") +
    (d.nbk > 0 ? ` + ${formatEuro(d.nbk)}` : "") +
    ` = ${formatEuro(d.ak)}</p>` +
    `<p><b>Jahres-AfA:</b> ${formatEuro(d.ak)} ÷ ${d.nd} = ${formatEuro(d.afaJahr)}</p>`;
  if (d.monat !== 1) {
    loesungHtml += `<p><b>AfA 1. Jahr:</b> ${formatEuro(d.afaJahr)} × ${d.monate}/12 = ${formatEuro(d.afaErstesJahr)}</p>`;
  }
  loesungHtml += `<p><b>Buchungssatz Abschreibung:</b> ${ABSA} ${formatEuro(afaBetrag)} an ${d.conf.konto} ${formatEuro(afaBetrag)}</p>`;

  return {
    text: `Geschäftsfall: ${sachScormText(erstelleGeschaeftsfallText(d))}`,
    teile: [
      {
        typ: "tabelle",
        titel: "1. Anschaffungskosten (AK)",
        text: "Berechne die Anschaffungskosten (AK).",
        spalten: [],
        zeilen: zeilenAk,
        schritte: schritteAk,
      },
      {
        typ: "buchungssatz",
        titel: "2. Buchungssatz zum Geschäftsfall",
        text: "Bilde den Buchungssatz zum Geschäftsfall.",
        soll: [
          { konto: d.conf.konto, betrag: sachScormZahl(d.ak) },
          { konto: VORST, betrag: sachScormZahl(d.gesamtVorst) },
        ],
        haben: [
          { konto: VE, betrag: sachScormZahl(d.gesamtBrutto) },
        ],
        punkte: 3,
      },
      {
        typ: "tabelle",
        titel: "3. Abschreibung zum 31. Dezember",
        text: "Berechne die Abschreibung und bilde den Buchungssatz zur Abschreibung zum 31. Dezember.",
        spalten: [],
        zeilen: zeilenAfa,
        schritte: schritteAfa,
      },
      {
        typ: "buchungssatz",
        titel: "3. Buchungssatz zur Abschreibung",
        text: "Bilde den Buchungssatz zur Abschreibung zum 31. Dezember.",
        soll: [
          { konto: ABSA, betrag: sachScormZahl(afaBetrag) },
        ],
        haben: [
          { konto: d.conf.konto, betrag: sachScormZahl(afaBetrag) },
        ],
        punkte: 2,
      },
    ],
    loesungHtml,
  };
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormSachanlagen() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Sachanlagen – Kauf, Buchung und Abschreibung",
    dateiPraefix: "sachanlagen",
    konten,
    maxVersuche: 3,
    faelle: [sachScormFall(letzteAufgabe)],
  });
}
window.exportiereScormSachanlagen = exportiereScormSachanlagen;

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
