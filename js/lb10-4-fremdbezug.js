/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// Source-derived values; review when the underlying legal basis changes.
window.generateProblem = generateProblem;
window.zeigeZufaelligeAufgabe = zeigeZufaelligeAufgabe;
window.kopiereKiPrompt = kopiereKiPrompt;
window.toggleKiPromptVorschau = toggleKiPromptVorschau;

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements unternehmenSchluesselFD.
 *
 * @param {any} c
 * @returns {unknown}
 */
function unternehmenSchluesselFD(c) {
  return (
    String(c?.unternehmen?.id ?? "") +
    "|" +
    String(c?.unternehmen?.name ?? "")
      .trim()
      .toLowerCase()
  );
}
/**
 * Implements existiertInCoreFD.
 *
 * @param {any} unternehmen
 * @param {any} coreData
 * @returns {unknown}
 */
function existiertInCoreFD(unternehmen, coreData) {
  const s = unternehmenSchluesselFD(unternehmen);
  const name = String(unternehmen?.unternehmen?.name ?? "")
    .trim()
    .toLowerCase();
  return (coreData || []).some(
    (c) =>
      unternehmenSchluesselFD(c) === s ||
      String(c?.unternehmen?.name ?? "")
        .trim()
        .toLowerCase() === name,
  );
}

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

  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;
    const fullCompanyName = u.rechtsform
      ? `${u.name} ${u.rechtsform}`.trim()
      : u.name;
    const displayText = u.branche
      ? `${u.branche} – ${fullCompanyName}`
      : fullCompanyName;

    const option = document.createElement("option");
    option.value = fullCompanyName;
    option.textContent = displayText;
    kundeSelect.appendChild(option);
  });

  autoSelectMyCompany();
}

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");
  if (!myCompanyName) return;
  const dropdown = document.getElementById("marketingKunde");
  if (dropdown) {
    const match = Array.from(dropdown.options).find((o) =>
      o.value.includes(myCompanyName),
    );
    if (match) {
      dropdown.value = match.value;
    }
  }
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements getRandomIntegerWithSteps.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} step
 * @returns {unknown}
 */
function getRandomIntegerWithSteps(min, max, step) {
  const range = (max - min) / step;
  return Math.floor(Math.random() * range) * step + min;
}

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

/**
 * Punkte je Fall-Typ:
 * 1 Fremdbezug berechnen – Einstandspreis, Einstandspreis gesamt, Antwort.
 * 2 Eigenfertigung berechnen – variable Kosten gesamt, Gesamtkosten, Antwort.
 * 3 Fremdbezug und Eigenfertigung – zusätzlich beide Einstandspreise.
 * 4 Entscheidung anhand der Grafik – Wert ablesen/analysieren und Antwort.
 */
const FD_BEPUNKTUNG = {
  1: {
    punkte: 3,
    posten: [
      { label: "Einstandspreis je Stück", punkte: 1 },
      { label: "Einstandspreis gesamt", punkte: 1 },
      { label: "Antwort (Entscheidung)", punkte: 1 },
    ],
  },
  2: {
    punkte: 3,
    posten: [
      { label: "Variable Kosten gesamt", punkte: 1 },
      { label: "Gesamtkosten", punkte: 1 },
      { label: "Antwort (Entscheidung)", punkte: 1 },
    ],
  },
  3: {
    punkte: 5,
    posten: [
      { label: "Variable Kosten gesamt", punkte: 1 },
      { label: "Gesamtkosten", punkte: 1 },
      { label: "Einstandspreis je Stück", punkte: 1 },
      { label: "Einstandspreis gesamt", punkte: 1 },
      { label: "Antwort (Entscheidung)", punkte: 1 },
    ],
  },
  4: {
    punkte: 2,
    posten: [
      {
        label: "Wert aus der Grafik ablesen und analysieren",
        punkte: 1,
      },
      { label: "Antwort (Entscheidung)", punkte: 1 },
    ],
  },
};

/** Fall-Typ und Bepunktung der zuletzt erzeugten Aufgabe (für den Export). */
let letzteFremdbezugDaten = null;
let letzterFremdteilFD = "Fremdbauteile";

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „3 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function fdBepunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Bepunktung des angegebenen Fall-Typs.
 *
 * @param {number} typ Fall-Typ (1–4).
 * @returns {{punkte: number, posten: Array<{label: string, punkte: number}>}}
 *   Bepunktung.
 */
function fdBepunktung(typ) {
  return FD_BEPUNKTUNG[typ] || FD_BEPUNKTUNG[1];
}

/**
 * Listet die Einzelposten der Bepunktung auf.
 *
 * @param {{posten: Array<{label: string, punkte: number}>}} bep Bepunktung.
 * @returns {string} Aufzählung.
 */
function fdPostenText(bep) {
  return bep.posten
    .map((p) => `${p.label} ${fdBepunkteText(p.punkte)}`)
    .join(", ");
}

/**
 * Baut den grauen Punkte-Tag (Badge) für die Lösung – wie auf der Seite
 * „Sachanlagen".
 *
 * @param {{punkte: number, posten: Array<{label: string, punkte: number}>}} bep
 *   Bepunktung.
 * @returns {string} HTML des Tags.
 */
function fdBepunktungTag(bep) {
  return (
    '<div style="display:flex; align-items:center; gap:10px; margin:6px 0 10px;">' +
    `<span title="${fdPostenText(bep)}" style="display:inline-block; ` +
    "padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; " +
    "font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; " +
    `white-space:nowrap;">${fdBepunkteText(bep.punkte)}</span></div>`
  );
}

/**
 * Implements roundToNearest50.
 *
 * @param {any} number
 * @returns {unknown}
 */
function roundToNearest50(number) {
  return Math.ceil(number / 50) * 50;
}

/**
 * Implements formatiereMenge.
 *
 * @param {any} menge
 * @returns {unknown}
 */
function formatiereMenge(menge) {
  return menge.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * Implements rundeAufZehntausender.
 *
 * @param {any} zahl
 * @returns {unknown}
 */
function rundeAufZehntausender(zahl) {
  return Math.ceil(zahl / 10000) * 10000;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements escFD.
 *
 * @param {any} text
 * @returns {unknown}
 */
function escFD(text) {
  return String(text === null || text === undefined ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements waehleFremdbauteil.
 *
 * @param {any} unternehmensName
 * @returns {unknown}
 */
function waehleFremdbauteil(unternehmensName) {
  let teile = [];
  try {
    const sel = document.getElementById("marketingKunde");
    const unternehmen = (yamlData || []).find((c) => {
      const u = c.unternehmen;
      if (!u) return false;
      return (
        u.name === unternehmensName ||
        (u.name + (u.rechtsform ? " " + u.rechtsform : "")).trim() ===
          unternehmensName
      );
    });
    const awf = unternehmen?.unternehmen?.werkstoffe?.AWF;
    if (Array.isArray(awf)) {
      teile = awf
        .map((w) => (typeof w === "string" ? w : w?.name))
        .filter((n) => n && String(n).trim());
    }
  } catch (e) {
    /* Fallback unten */
  }
  if (!teile.length) return "Fremdbauteile";
  return teile[Math.floor(Math.random() * teile.length)];
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements zeigeZufaelligeAufgabe.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeAufgabe() {
  let listeneinkaufspreis = getRandomIntegerWithSteps(20, 100, 10);
  let rabatt = getRandomIntegerWithSteps(5, 25, 5);
  let kritischeMenge = getRandomIntegerWithSteps(100, 1000, 50);
  let einstandspreis = (listeneinkaufspreis * (100 - rabatt)) / 100;
  let faktor = getRandomIntegerWithSteps(0.25, 0.75, 0.05);
  let variableKosten = roundToTwoDecimals(
    einstandspreis - faktor * einstandspreis,
  );
  let fixeKosten = roundToTwoDecimals(
    kritischeMenge * (einstandspreis - variableKosten),
  );
  let menge = roundToNearest50(
    kritischeMenge +
      kritischeMenge * getRandomIntegerWithSteps(-0.4, 0.4, 0.01),
  );

  document.getElementById("listeneinkaufspreisInput").value =
    listeneinkaufspreis;
  document.getElementById("rabattInput").value = rabatt;
  document.getElementById("variableKostenInput").value = variableKosten;
  document.getElementById("fixkostenInput").value = fixeKosten;
  document.getElementById("mengeInput").value = menge;

  generateProblem();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements generateProblem.
 *
 * @returns {unknown}
 */
function generateProblem() {
  const problemType =
    parseInt(document.getElementById("problemType").value) || 1;
  // Source-derived values; review when the underlying legal basis changes.
  const kundeSelect = document.getElementById("marketingKunde");
  const unternehmensName =
    kundeSelect && kundeSelect.value
      ? kundeSelect.value
      : "<i>[Modellunternehmen]</i>";

  // Werte aus den Eingabefeldern auslesen
  const listeneinkaufspreisVal = parseFloat(
    document.getElementById("listeneinkaufspreisInput").value,
  );
  const rabattVal = parseFloat(document.getElementById("rabattInput").value);
  const variableKostenVal = parseFloat(
    document.getElementById("variableKostenInput").value,
  );
  const fixkostenVal = parseFloat(
    document.getElementById("fixkostenInput").value,
  );
  const mengeVal = parseFloat(document.getElementById("mengeInput").value);

  let random_listeneinkaufspreis = !isNaN(listeneinkaufspreisVal)
    ? listeneinkaufspreisVal
    : 60;
  let random_rabatt = !isNaN(rabattVal) ? rabattVal : 10;
  let random_variableKosten = !isNaN(variableKostenVal)
    ? variableKostenVal
    : 30;
  let random_fixeKostenGesamt_aufgabe = !isNaN(fixkostenVal)
    ? fixkostenVal
    : 15000;
  let random_menge = !isNaN(mengeVal) ? mengeVal : 600;

  let random_einstandspreis =
    (random_listeneinkaufspreis * (100 - random_rabatt)) / 100;
  let random_rabatt_wert = roundToTwoDecimals(
    (random_listeneinkaufspreis * random_rabatt) / 100,
  );

  let random_gesamtkosten_aufgabe =
    random_menge * random_variableKosten +
    parseFloat(random_fixeKostenGesamt_aufgabe);
  let random_einstandspreis_gesamt_aufgabe =
    random_menge * random_einstandspreis;
  let random_variableKosten_gesamt_aufgabe =
    random_menge * random_variableKosten;

  // Source-derived values; review when the underlying legal basis changes.
  let einstandspreisTemp = random_einstandspreis;
  let kritischeMengeCalc =
    einstandspreisTemp - random_variableKosten > 0
      ? random_fixeKostenGesamt_aufgabe /
        (einstandspreisTemp - random_variableKosten)
      : 500;

  let maxMenge = Math.max(kritischeMengeCalc * 2, random_menge * 1.5);
  let random_Kosten_Max_chart = maxMenge * random_einstandspreis;
  let random_gesamtkosten_chart =
    maxMenge * random_variableKosten +
    parseFloat(random_fixeKostenGesamt_aufgabe);
  let random_einstandspreis_gesamt_chart = maxMenge * random_einstandspreis;
  let random_fixeKostenGesamt_chart = random_fixeKostenGesamt_aufgabe;

  // Source-derived values; review when the underlying legal basis changes.
  // ApexCharts-Diagramm
  // Source-derived values; review when the underlying legal basis changes.
  const colorFremd = "#E11D48"; // Source-derived values; review when the underlying legal basis changes.
  const colorEigen = "#1D5FBF"; // Source-derived values; review when the underlying legal basis changes.

  const options = {
    chart: {
      type: "line",
      height: 480,
      fontFamily: "Arial, Helvetica, sans-serif",
      toolbar: { show: true, autoSelected: "zoom" },
      zoom: { enabled: true },
      animations: { enabled: false },
    },
    title: {
      text: "Fremdbezug und Eigenfertigung",
      align: "center",
      style: { fontSize: "20px" },
    },
    series: [
      {
        name: "Fremdbezug",
        data: [
          { x: 0, y: 0 },
          { x: maxMenge, y: random_einstandspreis_gesamt_chart },
        ],
      },
      {
        name: "Eigenfertigung",
        data: [
          { x: 0, y: random_fixeKostenGesamt_chart },
          { x: maxMenge, y: random_gesamtkosten_chart },
        ],
      },
    ],
    grid: {
      strokeDashArray: 4,
      borderColor: "#e5e5e5",
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
    },
    colors: [colorFremd, colorEigen],
    stroke: {
      width: 4,
      curve: "straight",
      dashArray: [8, 0],
    },
    markers: {
      size: 0,
      hover: { size: 6 },
    },
    xaxis: {
      type: "numeric",
      title: { text: "Menge" },
      min: 0,
      max: maxMenge,
      tickAmount: Math.floor(maxMenge / 50) || 5,
      labels: {
        formatter: (val) => Math.round(val).toLocaleString("de-DE"),
      },
    },
    yaxis: {
      title: { text: "Kosten" },
      min: 0,
      max: rundeAufZehntausender(random_Kosten_Max_chart),
      labels: {
        formatter: (val) => formatCurrency(Math.round(val)),
      },
    },
    legend: {
      show: false,
    },
    annotations: {
      // Source-derived values; review when the underlying legal basis changes.
      // damit keine Linie den Text durchbricht; Position auseinanderziehen,
      // wenn beide Linien nah beieinander enden
      points: (() => {
        const fremdEnd = random_einstandspreis_gesamt_chart;
        const eigenEnd = random_gesamtkosten_chart;
        const nah =
          Math.abs(fremdEnd - eigenEnd) < random_Kosten_Max_chart * 0.1;
        const fremdOben = !nah || fremdEnd >= eigenEnd;
        const stil = (farbe) => ({
          background: "#fff9c4",
          color: farbe,
          fontSize: "15px",
          fontWeight: 700,
          fontFamily: "Arial, Helvetica, sans-serif",
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        });
        return [
          {
            x: maxMenge,
            y: fremdEnd,
            marker: { size: 0 },
            label: {
              text: "Fremdbezug",
              textAnchor: "end",
              offsetX: -12,
              offsetY: fremdOben ? 6 : 26,
              borderColor: "transparent",
              borderWidth: 0,
              style: stil(colorFremd),
            },
          },
          {
            x: maxMenge,
            y: eigenEnd,
            marker: { size: 0 },
            label: {
              text: "Eigenfertigung",
              textAnchor: "end",
              offsetX: -12,
              offsetY: fremdOben ? 26 : 6,
              borderColor: "transparent",
              borderWidth: 0,
              style: stil(colorEigen),
            },
          },
        ];
      })(),
    },
    tooltip: {
      shared: true,
      intersect: false,
      x: {
        formatter: (val) => formatiereMenge(Math.round(val)) + " Stück",
      },
      y: {
        formatter: (val) => formatCurrency(Math.round(val)),
      },
    },
  };

  let chartBereit = null;
  if (window.fremdbezugApexChart) {
    // Source-derived values; review when the underlying legal basis changes.
    chartBereit = window.fremdbezugApexChart.updateOptions(options, true, true);
  } else {
    window.fremdbezugApexChart = new ApexCharts(
      document.querySelector("#fremdbezugChart"),
      options,
    );
    chartBereit = window.fremdbezugApexChart.render();
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Antwort-Logik
  // Source-derived values; review when the underlying legal basis changes.
  let fremdbezug_Antwort;
  if (random_einstandspreis_gesamt_aufgabe < random_gesamtkosten_aufgabe) {
    fremdbezug_Antwort = "Der Fremdbezug ist wirtschaftlicher.";
  } else if (
    random_einstandspreis_gesamt_aufgabe === random_gesamtkosten_aufgabe
  ) {
    fremdbezug_Antwort =
      "Eigenfertigung und Fremdbezug sind gleich wirtschaftlich.";
  } else {
    fremdbezug_Antwort = "Die Eigenfertigung ist wirtschaftlicher.";
  }

  // Rohwerte speichern
  const raw_variableKosten = random_variableKosten;
  const raw_einstandspreis = random_einstandspreis;
  const raw_fixeKostenGesamt_aufgabe = random_fixeKostenGesamt_aufgabe;
  const raw_gesamtkosten_aufgabe = random_gesamtkosten_aufgabe;
  const raw_einstandspreis_gesamt = random_einstandspreis_gesamt_aufgabe;
  const raw_variableKosten_gesamt = random_variableKosten_gesamt_aufgabe;
  const raw_menge = random_menge;

  // Source-derived values; review when the underlying legal basis changes.
  let f_einstandspreis = formatCurrency(raw_einstandspreis);
  let f_einstandspreis_gesamt_aufgabe = formatCurrency(
    raw_einstandspreis_gesamt,
  );
  let f_listeneinkaufspreis = formatCurrency(random_listeneinkaufspreis);
  let f_gesamtkosten_aufgabe = formatCurrency(raw_gesamtkosten_aufgabe);
  let f_variableKosten = formatCurrency(raw_variableKosten);
  let f_fixeKostenGesamt_aufgabe = formatCurrency(raw_fixeKostenGesamt_aufgabe);
  let f_rabatt_wert = formatCurrency(random_rabatt_wert);
  let f_variableKosten_gesamt_aufgabe = formatCurrency(
    raw_variableKosten_gesamt,
  );
  let f_menge = formatiereMenge(raw_menge);

  // Einleitungstexte mit dem Modellunternehmen anstelle von "Wir"
  const array_Subjekt = [
    `In der Einkaufsabteilung von ${unternehmensName} wird diskutiert, ob es sich im nächsten Abrechnungszeitraum lohnt, ${f_menge} Stück Fremdbauteile selbst herzustellen`,
    `${unternehmensName} benötigt im nächsten Abrechnungszeitraum ${f_menge} Fremdbauteile. Aufgrund freier Kapazitäten wird im Zweigwerk die Eigenfertigung beabsichtigt`,
  ];
  const array_Subjekt2 = [
    "Folgende Daten liegen vor: ",
    "Es wird mit den folgenden Daten kalkuliert: ",
  ];
  const randomArray_Subjekt =
    array_Subjekt[Math.floor(Math.random() * array_Subjekt.length)];
  const randomArray_Subjekt2 =
    array_Subjekt2[Math.floor(Math.random() * array_Subjekt2.length)];

  let aufgabeSatz = `<h2>Eigenfertigung oder Fremdbezug</h2>`;
  let loesungSatz = `<h2 class="loesung">Lösung</h2>`;
  loesungSatz += fdBepunktungTag(fdBepunktung(problemType));

  if (problemType === 1) {
    aufgabeSatz += `
            <p>${randomArray_Subjekt}. ${randomArray_Subjekt2}</p>
            <table style="border-collapse:separate;border-spacing:16px 0;margin:16px 0 20px;">
              <tr>
                <td style="background:#e3f2fd;border:1px solid #90caf9;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#0d47a1;border-bottom:1px dashed #90caf9;padding-bottom:6px;">Eigenfertigung</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Variable Kosten je Stück: ${f_variableKosten}</li>
                    <li>Fixkosten gesamt: ${f_fixeKostenGesamt_aufgabe}</li>
                    <li>Gesamtkosten Eigenfertigung: ${f_gesamtkosten_aufgabe}</li>
                  </ul>
                </td>
                <td style="background:#fff3e0;border:1px solid #ffcc80;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#e65100;border-bottom:1px dashed #ffcc80;padding-bottom:6px;">Fremdbezug</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Listeneinkaufspreis/Stück: ${f_listeneinkaufspreis}</li>
                    <li>Rabatt: ${random_rabatt}&nbsp;%</li>
                  </ul>
                </td>
              </tr>
            </table>
            <p>Berechnen Sie die Kosten des Fremdbezugs und entscheiden Sie, welche Alternative wirtschaftlicher ist.</p>`;

    loesungSatz += `<h4>Berechnung der Kosten bei Fremdbezug</h4>`;
    loesungSatz += tabelleEinstandspreis(
      f_listeneinkaufspreis,
      f_rabatt_wert,
      random_rabatt,
      f_einstandspreis,
    );
    loesungSatz += `<p>Berechnung Einstandspreis (gesamt): ${f_einstandspreis} &times; ${f_menge} = ${f_einstandspreis_gesamt_aufgabe}</p>`;
    loesungSatz += `<h4>Antwort</h4>${fremdbezug_Antwort}`;
  } else if (problemType === 2) {
    aufgabeSatz += `
            <p>${randomArray_Subjekt}. ${randomArray_Subjekt2}</p>
            <table style="border-collapse:separate;border-spacing:16px 0;margin:16px 0 20px;">
              <tr>
                <td style="background:#fff3e0;border:1px solid #ffcc80;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#e65100;border-bottom:1px dashed #ffcc80;padding-bottom:6px;">Fremdbezug</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Listeneinkaufspreis/Stück: ${f_listeneinkaufspreis}</li>
                    <li>Rabatt: ${random_rabatt}&nbsp;%</li>
                    <li>Einstandspreis/Stück: ${f_einstandspreis}</li>
                    <li>Gesamtkosten Fremdbezug: ${f_einstandspreis_gesamt_aufgabe}</li>
                  </ul>
                </td>
                <td style="background:#e3f2fd;border:1px solid #90caf9;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#0d47a1;border-bottom:1px dashed #90caf9;padding-bottom:6px;">Eigenfertigung</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Variable Kosten je Stück: ${f_variableKosten}</li>
                    <li>Fixkosten gesamt: ${f_fixeKostenGesamt_aufgabe}</li>
                  </ul>
                </td>
              </tr>
            </table>
            <p>Berechnen Sie die Gesamtkosten der Eigenfertigung und entscheiden Sie, welche Alternative wirtschaftlicher ist.</p>`;

    loesungSatz += `<h4>Berechnung der Gesamtkosten bei Eigenfertigung</h4>`;
    loesungSatz += tabelleEigenfertigung(
      f_variableKosten,
      raw_menge,
      raw_variableKosten,
      raw_fixeKostenGesamt_aufgabe,
      f_variableKosten_gesamt_aufgabe,
      f_fixeKostenGesamt_aufgabe,
      f_gesamtkosten_aufgabe,
    );
    loesungSatz += `<h4>Antwort</h4>${fremdbezug_Antwort}`;
  } else if (problemType === 4) {
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const fremdteilRoh = waehleFremdbauteil(unternehmensName);
    letzterFremdteilFD = fremdteilRoh;
    const fremdteil = escFD(fremdteilRoh);
    aufgabeSatz += `
            <p>Für die Ausweitung der Produktion benötigt „${unternehmensName}“ ${f_menge} ${fremdteil}.<br>
            Begründen Sie anhand der Grafik, ob die ${f_menge} ${fremdteil} in Eigenfertigung hergestellt oder per Fremdbezug beschafft werden sollen.</p>`;

    loesungSatz += `
            <h4>Ablesen aus der Grafik</h4>
            <p>${
              raw_einstandspreis_gesamt === raw_gesamtkosten_aufgabe
                ? `Die Kostenlinien für Fremdbezug und Eigenfertigung schneiden sich genau bei ${f_menge} ${fremdteil} – beide Alternativen kosten ${f_einstandspreis_gesamt_aufgabe}.`
                : raw_einstandspreis_gesamt < raw_gesamtkosten_aufgabe
                  ? `Bei ${f_menge} ${fremdteil} liegt die Kostenlinie des Fremdbezugs (${f_einstandspreis_gesamt_aufgabe}) unter der der Eigenfertigung (${f_gesamtkosten_aufgabe}).`
                  : `Bei ${f_menge} ${fremdteil} liegt die Kostenlinie der Eigenfertigung (${f_gesamtkosten_aufgabe}) unter der des Fremdbezugs (${f_einstandspreis_gesamt_aufgabe}).`
            }</p>`;

    // Source-derived values; review when the underlying legal basis changes.
    // Aufgabenstellung soll allein anhand der Grafik getroffen werden.
    loesungSatz += `<h4>Antwort</h4>${fremdbezug_Antwort}`;
  } else {
    aufgabeSatz += `
            <p>${randomArray_Subjekt}. ${randomArray_Subjekt2}</p>
            <table style="border-collapse:separate;border-spacing:16px 0;margin:16px 0 20px;">
              <tr>
                <td style="background:#e3f2fd;border:1px solid #90caf9;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#0d47a1;border-bottom:1px dashed #90caf9;padding-bottom:6px;">Eigenfertigung</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Variable Kosten je Stück: ${f_variableKosten}</li>
                    <li>Fixkosten gesamt: ${f_fixeKostenGesamt_aufgabe}</li>
                  </ul>
                </td>
                <td style="background:#fff3e0;border:1px solid #ffcc80;padding:14px 18px;vertical-align:top;width:280px;">
                  <p style="margin:0 0 10px;font-weight:bold;color:#e65100;border-bottom:1px dashed #ffcc80;padding-bottom:6px;">Fremdbezug</p>
                  <ul style="margin:0;padding-left:18px;">
                    <li>Listeneinkaufspreis/Stück: ${f_listeneinkaufspreis}</li>
                    <li>Rabatt: ${random_rabatt}&nbsp;%</li>
                  </ul>
                </td>
              </tr>
            </table>
            <p>Überprüfen Sie rechnerisch, ob die Fremdbauteile in Eigenfertigung produziert oder per Fremdbezug beschafft werden sollen.</p>`;

    loesungSatz += `<h4>Berechnung der Gesamtkosten bei Eigenfertigung</h4>`;
    loesungSatz += tabelleEigenfertigung(
      f_variableKosten,
      raw_menge,
      raw_variableKosten,
      raw_fixeKostenGesamt_aufgabe,
      f_variableKosten_gesamt_aufgabe,
      f_fixeKostenGesamt_aufgabe,
      f_gesamtkosten_aufgabe,
    );
    loesungSatz += `<h4>Berechnung der Kosten bei Fremdbezug</h4>`;
    loesungSatz += tabelleEinstandspreis(
      f_listeneinkaufspreis,
      f_rabatt_wert,
      random_rabatt,
      f_einstandspreis,
    );
    loesungSatz += `<p>Berechnung Einstandspreis (gesamt): ${f_einstandspreis} &times; ${f_menge} = ${f_einstandspreis_gesamt_aufgabe}</p>`;
    loesungSatz += `<h4>Antwort</h4>${fremdbezug_Antwort}`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements diagrammBildAlsHtml.
   *
   * @param {any} pngURI
   * @returns {unknown}
   */
  function diagrammBildAlsHtml(pngURI) {
    return `<p style="text-align:center;margin:10px 0 0;"><img src="${pngURI}" alt="Grafik Eigenfertigung vs. Fremdbezug" style="display:block;max-width:100%;height:auto;margin:0 auto;"></p>`;
  }

  const container = document.getElementById("Container");

  /**
   * Implements editorInhaltSetzen.
   *
   * @param {any} html
   * @returns {unknown}
   */
  function editorInhaltSetzen(html) {
    // Source-derived values; review when the underlying legal basis changes.
    // damit Editor-Wert und Quelle synchron bleiben
    if (window.JoditEditor && container._jodit) {
      window.JoditEditor.setContent(container, html);
    } else {
      container.innerHTML = html;
    }

    // Source-derived values; review when the underlying legal basis changes.
    // den Adopt auch auf ApexCharts-Seiten (Muster aus lb10-4-gewinnschwelle).
    if (window.JoditEditor && !container._jodit) {
      container.setAttribute("data-jodit-init", "1");
      try {
        window.JoditEditor.init(container);
      } catch (e) {
        console.warn("Editor-Init fehlgeschlagen", e);
      }
    }
  }

  if (problemType === 4) {
    // Erst das Diagramm fertig rendern, dann nur Bild + Aufgabe in den Editor
    const bildEinfuegen = () => {      try {
        window.fremdbezugApexChart
          .dataURI({ scale: 1 })
          .then(({ imgURI }) =>
            editorInhaltSetzen(
              aufgabeSatz + diagrammBildAlsHtml(imgURI) + loesungSatz,
            ),
          )
          .catch((err) => {
            console.warn("Diagramm-Bild fehlgeschlagen:", err);
            editorInhaltSetzen(aufgabeSatz + loesungSatz);
          });
      } catch (e) {
        console.warn("Diagramm-Bild fehlgeschlagen:", e);
        editorInhaltSetzen(aufgabeSatz);
      }
    };
    if (chartBereit && typeof chartBereit.then === "function") {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      chartBereit
        .then(() => new Promise((warten) => setTimeout(warten, 1200)))
        .then(bildEinfuegen)
        .catch((err) => {
          console.warn("Diagramm-Render fehlgeschlagen:", err);
          editorInhaltSetzen(aufgabeSatz + loesungSatz);
        });
    } else {
      bildEinfuegen();
    }
  } else {
    editorInhaltSetzen(aufgabeSatz + loesungSatz);
  }

  // Daten für den Export merken
  letzteFremdbezugDaten = {
    typ: problemType,
    unternehmen: unternehmensName,
    menge: raw_menge,
    mengeText: f_menge,
    listeneinkaufspreis: random_listeneinkaufspreis,
    rabatt: random_rabatt,
    rabattWert: random_rabatt_wert,
    einstandspreis: raw_einstandspreis,
    einstandspreisGesamt: raw_einstandspreis_gesamt,
    variableKosten: raw_variableKosten,
    variableKostenGesamt: raw_variableKosten_gesamt,
    fixkosten: raw_fixeKostenGesamt_aufgabe,
    gesamtkosten: raw_gesamtkosten_aufgabe,
    antwort: fremdbezug_Antwort,
    fremdteil: letzterFremdteilFD,
  };

  return [aufgabeSatz, loesungSatz];
}

// Source-derived values; review when the underlying legal basis changes.
function tabelleEigenfertigung(
  f_variableKosten,
  raw_menge,
  raw_variableKosten,
  f_fixeKostenGesamt,
  f_variableKosten_gesamt_aufgabe,
  f_fixeKostenGesamt_aufgabe,
  f_gesamtkosten_aufgabe,
) {
  return `
    <table style="border-collapse:collapse;white-space:nowrap;width:350px;margin:0 0">
      <tbody>
        <tr>
          <td>Variable Kosten gesamt (${formatCurrency(raw_variableKosten)} &times; ${formatiereMenge(raw_menge)})</td>
          <td style="padding-left:16px;text-align:right;">${f_variableKosten_gesamt_aufgabe}</td>
        </tr>
        <tr>
          <td>+ Fixkosten</td>
          <td style="padding-left:16px;text-align:right;">${f_fixeKostenGesamt_aufgabe}</td>
        </tr>
        <tr>
          <td style="border-top:solid 1px #ccc">= Gesamtkosten</td>
          <td style="padding-left:16px;text-align:right;border-top:solid 1px #ccc">${f_gesamtkosten_aufgabe}</td>
        </tr>
      </tbody>
    </table><br>`;
}

function tabelleEinstandspreis(
  listeneinkaufspreis,
  rabatt_wert,
  rabatt_prozent,
  einstandspreis,
) {
  return `
    <table style="border-collapse:collapse;white-space:nowrap;width:350px;margin:0 0">
      <tbody>
        <tr>
          <td>Listeneinkaufspreis</td>
          <td style="padding-left:16px;text-align:right;">${listeneinkaufspreis}</td>
          <td style="padding-left:6px;">&nbsp;</td>
        </tr>
        <tr>
          <td>- Liefererrabatt</td>
          <td style="padding-left:16px;text-align:right;">${rabatt_wert}</td>
          <td style="padding-left:6px;">${rabatt_prozent}&nbsp;%</td>
        </tr>
        <tr>
          <td style="border-top:solid 1px #ccc">= Einstandspreis</td>
          <td style="padding-left:16px;text-align:right;border-top:solid 1px #ccc">${einstandspreis}</td>
          <td style="padding-left:6px;">&nbsp;</td>
        </tr>
      </tbody>
    </table><br>`;
}

// KI-Assistent Prompt
const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Wirtschafts-Assistent für Schüler der Realschule (BwR), 10. Klasse. Du hilfst beim Verständnis der Kosten- und Entscheidungsrechnung im Bereich Fremdbezug und Eigenfertigung.
`;

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(KI_ASSISTENT_PROMPT)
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
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_FD2_PRAEFIX = "10.4-02#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_FD2_TITELENDE = "meinBwR-Fremdbezug";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function fd2IdBasis() {
  const SCHLUESSEL = "moodleFd2LetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Liest den Aufgaben-Container und trennt Aufgabe und Lösung am Element mit der
 * Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function fdLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} typ Fall-Typ (1–4).
 * @returns {string} Prompt-Text.
 */
function fdErstelleKiPrompt(typ) {
  const diagramm = typ === 4;
  return MoodleAiText.basisPrompt(1, {
    typen: diagramm ? ["diagramm"] : ["rechnen"],
    bereich: diagramm
      ? "Vergleich von Fremdbezug und Eigenfertigung anhand eines Kostendiagramms"
      : "Fremdbezug und Eigenfertigung (Einstandspreis, variable Kosten, Gesamtkosten)",
    fehlerRegel: diagramm
      ? "- Bei Fehlern immer den richtigen Wert aus der Grafik nennen und die\n  wirtschaftlichere Alternative begründen."
      : "- Bei Fehlern immer den richtigen Wert nennen und in einem Satz erklären,\n  wie er sich aus Listeneinkaufspreis, Rabatt, variablen Kosten und Fixkosten ergibt.",
  });
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} HTML der Lösung.
 */
function fdBaueKiGraderHtml(inhalt, bep) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  html += "<h3>Bepunktung</h3><ul>";
  bep.posten.forEach((p) => {
    html += `<li>${p.label}: ${fdBepunkteText(p.punkte)}</li>`;
  });
  html += "</ul>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @param {number} typ Fall-Typ (1–4).
 * @returns {string} Bepunktungsschema.
 */
function fdErstelleKiMarkscheme(inhalt, bep, typ) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "EIGENFERTIGUNG ODER FREMDBEZUG – KOSTENVERGLEICH\n";
  ms += `Insgesamt ${fdBepunkteText(bep.punkte)}.\n\n`;
  ms += "PUNKTE\n" + fdPostenText(bep) + "\n\n";
  ms += "FORMELN\n";
  ms += "Einstandspreis je Stück = Listeneinkaufspreis − Liefererrabatt\n";
  ms += "Einstandspreis gesamt = Einstandspreis je Stück · Menge\n";
  ms += "Variable Kosten gesamt = variable Kosten je Stück · Menge\n";
  ms += "Gesamtkosten Eigenfertigung = variable Kosten gesamt + Fixkosten\n";
  ms +=
    "Im Diagramm ist die wirtschaftlichere Alternative die Linie mit den\nniedrigeren Kosten bei der betrachteten Menge.\n\n";
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms +=
    "- Je richtig berechnetem Wert gibt es 1 Punkt (Einstandspreis je Stück,\n  Einstandspreis gesamt, variable Kosten gesamt, Gesamtkosten).\n";
  if (typ === 4) {
    ms +=
      "- 1 Punkt für das richtige Ablesen und Analysieren des Werts aus der Grafik\n  (kleiner Ablesespielraum zulässig), 1 Punkt für die richtige Antwort.\n";
  } else {
    ms +=
      "- 1 Punkt für die richtige Antwort (Nennung der wirtschaftlicheren\n  Alternative).\n";
  }
  ms += "\n";
  ms += `GESAMT: ${fdBepunkteText(bep.punkte)}\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n  sind kein Fehler.\n";
  ms +=
    "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @param {number} typ Fall-Typ (1–4).
 * @returns {string} Vollständiges Quiz-XML.
 */
function fdBaueKiXml(inhalt, bep, typ) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_FD2_PRAEFIX}${fd2IdBasis()}${MOODLE_FD2_TITELENDE}-KI`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: fdBaueKiGraderHtml(inhalt, bep),
    aiprompt: fdErstelleKiPrompt(typ),
    markscheme: fdErstelleKiMarkscheme(inhalt, bep, typ),
    punkte: bep.punkte,
    dateiPraefix: "fremdbezug-diagramm",
  });
}

/**
 * Prüft, ob eine Aufgabe vorhanden ist, und meldet sonst einen Hinweis.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}|null} inhalt Container-Inhalt.
 * @returns {boolean} `true`, wenn exportiert werden kann.
 */
function fdExportBereit(inhalt) {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return false;
  }
  if (!inhalt || !letzteFremdbezugDaten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return false;
  }
  return true;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = fdLeseInhalt();
  if (!fdExportBereit(inhalt)) return;
  const typ = letzteFremdbezugDaten.typ;
  const bep = fdBepunktung(typ);
  const xml = fdBaueKiXml(inhalt, bep, typ);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("fremdbezug-ki"));
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = fdLeseInhalt();
  if (!fdExportBereit(inhalt)) return;
  const typ = letzteFremdbezugDaten.typ;
  const bep = fdBepunktung(typ);
  const text = MoodleAiText.promptText(
    fdErstelleKiPrompt(typ),
    fdErstelleKiMarkscheme(inhalt, bep, typ),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (`essay`).
 * Die Lösung wird in den Bewerterinformationen abgelegt.
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} Vollständiges Quiz-XML.
 */
function fdErstelleEssayXml(inhalt, bep) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Fremdbezug-Freitext-${basis}`;
  const grafik = MoodleAiText.grafikenAlsDateien(
    inhalt.aufgabeHtml || "",
    "fremdbezug",
  );
  const dateien = grafik.dateien
    .map(
      (d) =>
        `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
    )
    .join("");

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(grafik.html)}</text>\n${dateien}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${bep.punkte}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responserequired>1</responserequired>\n`;
  xml += `    <responsefieldlines>20</responsefieldlines>\n`;
  xml += `    <attachments>0</attachments>\n`;
  xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
  xml += `    <maxbytes>0</maxbytes>\n`;
  xml += `    <filetypeslist></filetypeslist>\n`;
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(fdBaueKiGraderHtml(inhalt, bep))}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Freitext (`essay`) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = fdLeseInhalt();
  if (!fdExportBereit(inhalt)) return;
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const typ = letzteFremdbezugDaten.typ;
  const bep = fdBepunktung(typ);
  MoodleAiText.herunterladen(
    fdErstelleEssayXml(inhalt, bep),
    MoodleAiText.dateiname("fremdbezug-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe)
// ============================================================================

const FD_SCORM_OPTIONEN = [
  "Fremdbezug ist wirtschaftlicher",
  "Eigenfertigung ist wirtschaftlicher",
  "Beide Alternativen sind gleich wirtschaftlich",
];

const FD_SCORM_LAGE_OPTIONEN = [
  "Die Kostenlinie der Eigenfertigung liegt unterhalb der des Fremdbezugs",
  "Die Kostenlinie der Eigenfertigung liegt oberhalb der des Fremdbezugs",
  "Die Kostenlinien schneiden sich (gleiche Kosten)",
];

/**
 * Liefert die richtige Auswahloption als Index.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {number} Index in `FD_SCORM_OPTIONEN`.
 */
function fdScormEntscheidungIndex(daten) {
  if (daten.einstandspreisGesamt < daten.gesamtkosten) return 0;
  if (daten.einstandspreisGesamt > daten.gesamtkosten) return 1;
  return 2;
}

/**
 * Baut den Aufgabentext für das SCORM-Paket.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {string} Aufgabentext.
 */
function fdScormAufgabentext(daten) {
  const u = daten.unternehmen;
  const menge = daten.mengeText;
  const vk = formatCurrency(daten.variableKosten);
  const fix = formatCurrency(daten.fixkosten);
  const gesamt = formatCurrency(daten.gesamtkosten);
  const lep = formatCurrency(daten.listeneinkaufspreis);
  const rabatt = String(daten.rabatt).replace(".", ",");
  const einstand = formatCurrency(daten.einstandspreis);
  const einstandGesamt = formatCurrency(daten.einstandspreisGesamt);
  if (daten.typ === 1) {
    return (
      `Das Unternehmen ${u} benötigt ${menge} Fremdbauteile.\n\n` +
      `Eigenfertigung:\n` +
      `- Variable Kosten: ${vk} je Stück\n` +
      `- Fixkosten gesamt: ${fix}\n` +
      `- Gesamtkosten: ${gesamt}\n\n` +
      `Fremdbezug:\n` +
      `- Listeneinkaufspreis: ${lep} je Stück\n` +
      `- Rabatt: ${rabatt} %\n\n` +
      `Aufgabe:\n` +
      `Berechnen Sie die Kosten des Fremdbezugs und entscheiden Sie, welche Alternative wirtschaftlicher ist.`
    );
  }
  if (daten.typ === 2) {
    return (
      `Das Unternehmen ${u} benötigt ${menge} Fremdbauteile.\n\n` +
      `Fremdbezug:\n` +
      `- Listeneinkaufspreis: ${lep} je Stück\n` +
      `- Rabatt: ${rabatt} %\n` +
      `- Einstandspreis: ${einstand} je Stück\n` +
      `- Gesamtkosten: ${einstandGesamt}\n\n` +
      `Eigenfertigung:\n` +
      `- Variable Kosten: ${vk} je Stück\n` +
      `- Fixkosten gesamt: ${fix}\n\n` +
      `Aufgabe:\n` +
      `Berechnen Sie die Gesamtkosten der Eigenfertigung und entscheiden Sie, welche Alternative wirtschaftlicher ist.`
    );
  }
  if (daten.typ === 3) {
    return (
      `Das Unternehmen ${u} benötigt ${menge} Fremdbauteile.\n\n` +
      `Eigenfertigung:\n` +
      `- Variable Kosten: ${vk} je Stück\n` +
      `- Fixkosten gesamt: ${fix}\n\n` +
      `Fremdbezug:\n` +
      `- Listeneinkaufspreis: ${lep} je Stück\n` +
      `- Rabatt: ${rabatt} %\n\n` +
      `Aufgabe:\n` +
      `Überprüfen Sie rechnerisch, ob die Fremdbauteile in Eigenfertigung produziert oder per Fremdbezug beschafft werden sollen.`
    );
  }
  return (
    `Für die Ausweitung der Produktion benötigt das Unternehmen ${u} ${menge} ${daten.fremdteil}.\n\n` +
    `Aufgabe:\n` +
    `Entscheiden Sie anhand der Grafik, ob die ${menge} ${daten.fremdteil} in Eigenfertigung hergestellt oder per Fremdbezug beschafft werden sollen.`
  );
}

/**
 * Baut die SCORM-Tabellen für den Fremdbezug – im gleichen Schema wie in der Lösung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Array<Object>} Tabellen-Teile.
 */
function fdScormTabellenFremdbezug(daten) {
  return [
    {
      typ: "tabelle",
      titel: "Berechnung der Kosten bei Fremdbezug",
      spalten: [],
      zeilen: [
        {
          label: "Listeneinkaufspreis",
          zellen: [
            {
              art: "betrag",
              wert: daten.listeneinkaufspreis,
              id: "listeneinkaufspreis",
            },
            { art: "leer" },
          ],
        },
        {
          label: "- Liefererrabatt",
          zellen: [
            {
              art: "betrag",
              wert: daten.rabattWert,
              id: "liefererrabatt",
            },
            {
              art: "prozent",
              wert: daten.rabatt,
              id: "liefererrabatt_prozent",
            },
          ],
        },
        {
          label: "= Einstandspreis",
          zellen: [
            {
              art: "betrag",
              wert: daten.einstandspreis,
              id: "einstandspreis",
            },
            { art: "leer" },
          ],
        },
      ],
      schritte: [{ felder: ["einstandspreis"] }],
    },
    {
      typ: "tabelle",
      titel: "Berechnung Einstandspreis (gesamt)",
      spalten: [],
      zeilen: [
        {
          label: `Einstandspreis × ${daten.mengeText} Stück =`,
          zellen: [
            {
              art: "betrag",
              wert: daten.einstandspreisGesamt,
              id: "einstandspreis_gesamt",
            },
          ],
        },
      ],
      schritte: [{ felder: ["einstandspreis_gesamt"] }],
    },
  ];
}

/**
 * Baut die SCORM-Tabelle für die Eigenfertigung – im gleichen Schema wie in der Lösung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function fdScormTabelleEigenfertigung(daten) {
  return {
    typ: "tabelle",
    titel: "Berechnung der Gesamtkosten bei Eigenfertigung",
    spalten: [],
    zeilen: [
      {
        label: "Variable Kosten je Stück",
        zellen: [
          {
            art: "betrag",
            wert: daten.variableKosten,
            id: "variable_kosten_stueck",
          },
        ],
      },
      {
        label: `Variable Kosten gesamt (× ${daten.mengeText} Stück)`,
        zellen: [
          {
            art: "betrag",
            wert: daten.variableKostenGesamt,
            id: "variable_kosten_gesamt",
          },
        ],
      },
      {
        label: "+ Fixkosten",
        zellen: [
          {
            art: "betrag",
            wert: daten.fixkosten,
            id: "fixkosten_eigenfertigung",
          },
        ],
      },
      {
        label: "= Gesamtkosten",
        zellen: [
          {
            art: "betrag",
            wert: daten.gesamtkosten,
            id: "gesamtkosten_eigenfertigung",
          },
        ],
      },
    ],
    schritte: [
      { felder: ["variable_kosten_gesamt"] },
      { felder: ["gesamtkosten_eigenfertigung"] },
    ],
  };
}

/**
 * Baut den SCORM-Auswahlteil für die Entscheidung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @param {number} punkte Punkte für die Auswahl.
 * @returns {Object} Auswahl-Teil.
 */
function fdScormLageIndex(daten) {
  if (daten.gesamtkosten < daten.einstandspreisGesamt) return 0;
  if (daten.gesamtkosten > daten.einstandspreisGesamt) return 1;
  return 2;
}

/**
 * Baut den SCORM-Auswahlteil für die Lage der Kostenlinien (Variante 4).
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Auswahl-Teil.
 */
function fdScormLageTeil(daten) {
  return {
    typ: "auswahl",
    titel: "Lage der Kostenlinien",
    text: `Wo liegt bei ${daten.mengeText} Stück die Kostenlinie der Eigenfertigung gegenüber der des Fremdbezugs?`,
    label: "Lage der Kostenlinie",
    optionen: FD_SCORM_LAGE_OPTIONEN.slice(),
    richtig: fdScormLageIndex(daten),
    punkte: 1,
  };
}

/**
 * Baut den SCORM-Auswahlteil für die Entscheidung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @param {number} punkte Punkte für die Auswahl.
 * @returns {Object} Auswahl-Teil.
 */
function fdScormAuswahlTeil(daten, punkte) {
  return {
    typ: "auswahl",
    titel: "Entscheidung",
    text:
      daten.typ === 4
        ? "Welche Alternative ist bei der gegebenen Menge laut Grafik wirtschaftlicher?"
        : "Welche Alternative ist wirtschaftlicher?",
    label: "Entscheidung",
    optionen: FD_SCORM_OPTIONEN.slice(),
    richtig: fdScormEntscheidungIndex(daten),
    punkte: punkte,
  };
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {Promise<void>}
 */
async function exportiereScormFremdbezug() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const daten = letzteFremdbezugDaten;
  if (!daten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const typ = daten.typ;
  const teile = [];
  if (typ === 1 || typ === 3) {
    teile.push.apply(teile, fdScormTabellenFremdbezug(daten));
  }
  if (typ === 2 || typ === 3) teile.push(fdScormTabelleEigenfertigung(daten));
  const auswahl = fdScormAuswahlTeil(daten, 1);
  if (typ === 4) {
    const lage = fdScormLageTeil(daten);
    if (window.fremdbezugApexChart) {
      try {
        const { imgURI } = await window.fremdbezugApexChart.dataURI({
          scale: 2,
        });
        if (imgURI) {
          lage.beleg = {
            titel: "Grafik Eigenfertigung vs. Fremdbezug",
            art: "png",
            inhalt: imgURI,
          };
        }
      } catch (e) {
        console.warn("Diagramm für SCORM konnte nicht erstellt werden", e);
      }
    }
    teile.push(lage);
  }
  teile.push(auswahl);
  const titelMap = {
    1: "Fremdbezug berechnen",
    2: "Eigenfertigung berechnen",
    3: "Fremdbezug und Eigenfertigung",
    4: "Entscheidung anhand der Grafik",
  };
  window.SCORMExport.exportiereScormPaket({
    titel: `Eigenfertigung oder Fremdbezug – ${titelMap[typ] || ""}`,
    dateiPraefix: "fremdbezug",
    maxVersuche: 3,
    faelle: [
      {
        text: fdScormAufgabentext(daten),
        teile: teile,
        loesungHtml: `<p>${escFD(daten.antwort)}</p>`,
      },
    ],
  });
}
window.exportiereScormFremdbezug = exportiereScormFremdbezug;

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
  } else {
    document.addEventListener("yamlDataLoaded", fillCompanyDropdowns, {
      once: true,
    });
  }

  setTimeout(() => {
    zeigeZufaelligeAufgabe();
  }, 250);

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = KI_ASSISTENT_PROMPT;
  }
});
