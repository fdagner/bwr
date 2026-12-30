/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// Auf 2 Dezimalstellen runden

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements formatDecimal.
 *
 * @param {any} amount
 * @returns {unknown}
 */
function formatDecimal(amount) {
  return new Intl.NumberFormat("de-DE", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Formatieren der Zahl mit Leerzeichen als Tausendertrennzeichen, ohne Dezimalkomma
/**
 * Implements formatNumberWithSpace.
 *
 * @param {any} number
 * @returns {unknown}
 */
function formatNumberWithSpace(number) {
  const formattedNumber = new Intl.NumberFormat("de-DE", {
    useGrouping: false,
  }).format(number);
  return formattedNumber.replace(/(\d)(?=(\d{3})+$)/g, "$1 ");
}

// Source-derived values; review when the underlying legal basis changes.
let gewinnschwelleChart = null;
let gsChartGeneration = 0;

function gsEscHtml(wert) {
  return String(wert ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function gsFillCompanyDropdowns() {
  const daten = Array.isArray(window.yamlData) ? window.yamlData : [];
  if (!daten.length) return;
  const sortedCompanies = [...daten].sort((a, b) => {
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
      ? `${u.branche} - ${fullCompanyName}`
      : fullCompanyName;
    const option = document.createElement("option");
    option.value = fullCompanyName;
    option.textContent = displayText;
    kundeSelect.appendChild(option);
  });
  gsAutoSelectMyCompany();
}

function gsAutoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");
  if (!myCompanyName) return;
  const dropdown = document.getElementById("marketingKunde");
  if (!dropdown) return;
  const match = Array.from(dropdown.options).find((o) =>
    o.value.includes(myCompanyName),
  );
  if (match) dropdown.value = match.value;
}

function gsAktuellesUnternehmen() {
  const select = document.getElementById("marketingKunde");
  return select && select.value ? select.value : "[Modellunternehmen]";
}

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

/** Fachbegriffe zu den Buchstaben A–E im Diagramm (Variante 4). */
const GS_VARIANTE4_BEGRIFFE = [
  { buchstabe: "A", begriff: "Nettoverkaufserlöse" },
  { buchstabe: "B", begriff: "Gesamtkosten" },
  { buchstabe: "C", begriff: "Variable Kosten" },
  { buchstabe: "D", begriff: "Fixkosten" },
  { buchstabe: "E", begriff: "Gewinnschwelle" },
];

/** Antwortoptionen für die Zuordnung der Buchstaben A–E (alphabetisch). */
const GS_VARIANTE4_OPTIONEN = [
  "Fixkosten",
  "Gesamtkosten",
  "Gewinnschwelle",
  "Nettoverkaufserlöse",
  "Variable Kosten",
];

/**
 * Punkte je Aufgabenvariante.
 * - Variante 1 (Planung): Deckungsbeitrag/Stück und Gewinnschwelle – je
 *   1 Punkt.
 * - Variante 2 (Verlust): zusätzlich Deckungsbeitrag gesamt und Verlust – je
 *   1 Punkt.
 * - Variante 3 (Grafik ohne Beschriftung): nur die abgelesene
 *   Gewinnschwellenmenge – 1 Punkt.
 * - Variante 4 (Buchstaben A–E im Diagramm): je 1 Punkt für den richtigen
 *   Fachbegriff zu jedem Buchstaben – 5 Punkte.
 */
const GS_BEPUNKTUNG = {
  variante1: {
    punkte: 2,
    posten: [
      { label: "Deckungsbeitrag je Stück", punkte: 1 },
      { label: "Gewinnschwelle", punkte: 1 },
    ],
  },
  variante2: {
    punkte: 4,
    posten: [
      { label: "Deckungsbeitrag je Stück", punkte: 1 },
      { label: "Deckungsbeitrag gesamt", punkte: 1 },
      { label: "Verlust", punkte: 1 },
      { label: "Gewinnschwelle", punkte: 1 },
    ],
  },
  variante3: {
    punkte: 1,
    posten: [{ label: "abgelesene Gewinnschwellenmenge", punkte: 1 }],
  },
  variante4: {
    punkte: 5,
    posten: GS_VARIANTE4_BEGRIFFE.map((e) => ({
      label: `${e.buchstabe} = ${e.begriff}`,
      punkte: 1,
    })),
  },
};

/** Daten der zuletzt erzeugten Aufgabe (für den Export). */
let letzteGsDaten = null;

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „3 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function gsPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Bepunktung der angegebenen Variante.
 *
 * @param {string} variante Variante (`variante1`, `variante2`, `variante3`).
 * @returns {{punkte: number, posten: Array<{label: string, punkte: number}>}}
 *   Bepunktung.
 */
function gsBepunktung(variante) {
  return GS_BEPUNKTUNG[variante] || GS_BEPUNKTUNG.variante1;
}

/**
 * Listet die Einzelposten der Bepunktung auf.
 *
 * @param {{posten: Array<{label: string, punkte: number}>}} bep Bepunktung.
 * @returns {string} Aufzählung, z. B. „Deckungsbeitrag je Stück 1 Punkt, …".
 */
function gsPostenText(bep) {
  return bep.posten
    .map((p) => `${p.label} ${gsPunkteText(p.punkte)}`)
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
function gsBepunktungTag(bep) {
  return (
    '<div style="display:flex; align-items:center; gap:10px; margin:6px 0 10px;">' +
    `<span title="${gsPostenText(bep)}" style="display:inline-block; ` +
    "padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; " +
    "font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; " +
    `white-space:nowrap;">${gsPunkteText(bep.punkte)}</span></div>`
  );
}

/**
 * Implements validateAndGenerateChart.
 *
 * @returns {unknown}
 */
function validateAndGenerateChart() {
  const fixkostenInput = document.getElementById("fixkosten");
  const variablestückkostenInput = document.getElementById(
    "variablestückkosten",
  );
  const nettoverkaufserlösestückInput = document.getElementById(
    "nettoverkaufserlösestück",
  );

  const fixkosten = parseFloat(fixkostenInput.value);
  const variablestückkosten = parseFloat(variablestückkostenInput.value);
  const nettoverkaufserlösestück = parseFloat(
    nettoverkaufserlösestückInput.value,
  );

  if (
    isNaN(fixkosten) ||
    isNaN(variablestückkosten) ||
    isNaN(nettoverkaufserlösestück) ||
    fixkosten < 0 ||
    fixkosten > 999999999 ||
    variablestückkosten < 0 ||
    variablestückkosten > 100000 ||
    nettoverkaufserlösestück < 0 ||
    nettoverkaufserlösestück > 50000
  ) {
    zeigeModal(
      "Bitte geben Sie gültige positive Werte ein:\nFixkosten: 0 - 999999999\nVariable Stückkosten: 0 - 100000\nNettoverkaufserlöse pro Stück: 0 - 50000",
    );
    return;
  }

  generateChart();
}

function calculateData(
  fixkosten,
  variablestückkosten,
  nettoverkaufserlösestück,
  maxMenge,
) {
  let gewinnschwelle;
  let gewinnschwellenmenge;
  gewinnschwelle = fixkosten / (nettoverkaufserlösestück - variablestückkosten);
  gewinnschwelle = roundToTwoDecimals(gewinnschwelle);
  gewinnschwellenmenge = gewinnschwelle * nettoverkaufserlösestück;

  let variablekosten = variablestückkosten * maxMenge;
  let gesamtkosten = fixkosten + variablekosten;
  let nettoverkaufserlöse = nettoverkaufserlösestück * maxMenge;

  return {
    gewinnschwelle,
    gewinnschwellenmenge,
    variablekosten,
    gesamtkosten,
    nettoverkaufserlöse,
  };
}

// Source-derived values; review when the underlying legal basis changes.
// dataURI() bleiben die Direktbeschriftungen an den Linien (Annotation-Labels)
// garantiert erhalten, weil genau das gerenderte SVG als Vorlage dient.
// (Muster aus lb8-2-bestellmenge)
/**
 * Implements svgElementNachPng.
 *
 * @param {any} svgEl
 * @param {any} skalierung
 * @returns {unknown}
 */
function svgElementNachPng(svgEl, skalierung) {
  return new Promise((aufs, fehler) => {
    try {
      const mass = svgEl.getBoundingClientRect();
      const breite = Math.round(mass.width || svgEl.clientWidth || 800);
      const hoehe = Math.round(mass.height || svgEl.clientHeight || 480);
      const klon = svgEl.cloneNode(true);
      klon.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      klon.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
      klon.setAttribute("width", String(breite));
      klon.setAttribute("height", String(hoehe));
      if (!klon.getAttribute("viewBox"))
        klon.setAttribute("viewBox", "0 0 " + breite + " " + hoehe);
      // CSS-Klassen-Stile (z. B. Beschriftungen der Linien) als Inline-Styles
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const quelle = svgEl.querySelectorAll("*");
      const ziel = klon.querySelectorAll("*");
      const cssProps = [
        "fill",
        "stroke",
        "stroke-width",
        "stroke-dasharray",
        "stroke-linecap",
        "font-family",
        "font-size",
        "font-weight",
        "font-style",
        "letter-spacing",
        "text-anchor",
        "dominant-baseline",
        "opacity",
      ];
      for (let i = 0; i < ziel.length; i++) {
        if (!quelle[i]) break;
        let inline = ziel[i].getAttribute("style") || "";
        for (const p of cssProps) {
          const v = getComputedStyle(quelle[i]).getPropertyValue(p);
          if (v) inline += p + ":" + v + ";";
        }
        ziel[i].setAttribute("style", inline);
      }
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      klon
        .querySelectorAll(
          ".apexcharts-point-annotations, .apexcharts-point-annotations *",
        )
        .forEach((el) => {
          el.setAttribute(
            "style",
            (el.getAttribute("style") || "") + "opacity:1;",
          );
        });
      let quelltext = "";
      if (typeof XMLSerializer === "function")
        quelltext = new XMLSerializer().serializeToString(klon);
      const bildSvg = new Image();
      bildSvg.onload = () => {
        const leinwand = document.createElement("canvas");
        leinwand.width = Math.round(breite * skalierung);
        leinwand.height = Math.round(hoehe * skalierung);
        const cx = leinwand.getContext("2d");
        cx.fillStyle = "#ffffff";
        cx.fillRect(0, 0, leinwand.width, leinwand.height);
        cx.drawImage(bildSvg, 0, 0, leinwand.width, leinwand.height);
        aufs(leinwand.toDataURL("image/png"));
      };
      bildSvg.onerror = fehler;
      bildSvg.src =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(quelltext);
    } catch (e) {
      fehler(e);
    }
  });
}

/**
 * Implements generateChart.
 *
 * @returns {unknown}
 */
async function generateChart() {
  let fixkosten = parseFloat(document.getElementById("fixkosten").value);
  let variablestückkosten = parseFloat(
    document.getElementById("variablestückkosten").value,
  );
  let nettoverkaufserlösestück = parseFloat(
    document.getElementById("nettoverkaufserlösestück").value,
  );
  const unternehmen = gsAktuellesUnternehmen();
  const unternehmenHtml = gsEscHtml(unternehmen);

  if (
    isNaN(fixkosten) ||
    isNaN(variablestückkosten) ||
    isNaN(nettoverkaufserlösestück)
  ) {
    zeigeModal("Please enter valid numeric values for all fields.");
    return;
  }

  let maxMenge;
  let gewinnschwelleNenner = nettoverkaufserlösestück - variablestückkosten;
  if (gewinnschwelleNenner > 0) {
    const rawMaxMenge =
      Math.ceil(
        (fixkosten / (nettoverkaufserlösestück - variablestückkosten)) * 2,
      ) || 1000;

    // Round maxMenge to a nice round number
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawMaxMenge)));
    const normalized = rawMaxMenge / magnitude;

    let roundedNormalized;
    if (normalized <= 1.5) roundedNormalized = 1.5;
    else if (normalized <= 2) roundedNormalized = 2;
    else if (normalized <= 2.5) roundedNormalized = 2.5;
    else if (normalized <= 3) roundedNormalized = 3;
    else if (normalized <= 4) roundedNormalized = 4;
    else if (normalized <= 5) roundedNormalized = 5;
    else if (normalized <= 6) roundedNormalized = 6;
    else if (normalized <= 8) roundedNormalized = 8;
    else roundedNormalized = 10;

    maxMenge = roundedNormalized * magnitude;
  } else {
    zeigeModal(
      "Ungültige Werte: die Nettoverkaufserlöse müssen höher als die Variablen Stückkosten sein.",
    );
    return;
  }

  let {
    gewinnschwelle,
    gewinnschwellenmenge,
    variablekosten,
    gesamtkosten,
    nettoverkaufserlöse,
  } = calculateData(
    fixkosten,
    variablestückkosten,
    nettoverkaufserlösestück,
    maxMenge,
  );

  const aufgabenVariante = document.getElementById("aufgabenVariante").value;
  const istVariante4 = aufgabenVariante === "variante4";
  const generation = ++gsChartGeneration;

  // Destroy existing chart if it exists
  if (gewinnschwelleChart) {
    gewinnschwelleChart.destroy();
  }

  // Store gewinnschwelle values for use in event handlers
  const gewinnschwelleValue = gewinnschwelle;
  const gewinnschwellenmengeValue = gewinnschwellenmenge;

  // Calculate optimal number of ticks and nice round step size
  const calculateNiceAxisValues = (max) => {
    const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
    const normalized = max / magnitude;

    let step, tickCount;
    if (normalized <= 1.5) {
      step = magnitude * 0.1; // e.g., 1500 -> step 100
      tickCount = 15; // 0, 100, 200, ..., 1400, 1500
    } else if (normalized <= 2) {
      step = magnitude * 0.25; // e.g., 2000 -> step 250
      tickCount = 8; // 0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000
    } else if (normalized <= 2.5) {
      step = magnitude * 0.25; // e.g., 2500 -> step 250
      tickCount = 10; // 0, 250, 500, ..., 2250, 2500
    } else if (normalized <= 3) {
      step = magnitude * 0.25; // e.g., 3000 -> step 250
      tickCount = 12; // 0, 250, 500, ..., 2750, 3000
    } else if (normalized <= 4) {
      step = magnitude * 0.5; // e.g., 4000 -> step 500
      tickCount = 8; // 0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000
    } else if (normalized <= 5) {
      step = magnitude * 0.5; // e.g., 5000 -> step 500
      tickCount = 10; // 0, 500, 1000, ..., 4500, 5000
    } else if (normalized <= 6) {
      step = magnitude * 0.5; // e.g., 6000 -> step 500
      tickCount = 12; // 0, 500, 1000, ..., 5500, 6000
    } else if (normalized <= 8) {
      step = magnitude * 0.5; // e.g., 8000 -> step 500
      tickCount = 16; // 0, 500, 1000, 1500, ..., 7500, 8000
    } else {
      step = magnitude * 1; // e.g., 10000 -> step 1000
      tickCount = 10; // 0, 1000, 2000, ..., 9000, 10000
    }

    // Generate exact tick positions
    const ticks = [];
    for (let i = 0; i <= tickCount; i++) {
      ticks.push(i * step);
    }

    return { step, ticks, tickCount };
  };

  const {
    step: axisStep,
    ticks: axisTicks,
    tickCount: axisTickCount,
  } = calculateNiceAxisValues(maxMenge);

  // Variable to track if Gewinnschwelle is visible
  let gewinnschwelleVisible = true;

  // Source-derived values; review when the underlying legal basis changes.
  const options = {
    series: [
      {
        name: istVariante4 ? "A" : "Nettoverkaufserlöse",
        type: "line",
        data: [
          [0, 0],
          [maxMenge, nettoverkaufserlöse],
        ],
      },
      {
        name: istVariante4 ? "B" : "Gesamtkosten",
        type: "line",
        data: [
          [0, fixkosten],
          [maxMenge, gesamtkosten],
        ],
      },
      {
        name: istVariante4 ? "C" : "Variablen Kosten",
        type: "line",
        data: [
          [0, 0],
          [maxMenge, variablekosten],
        ],
      },
      {
        name: istVariante4 ? "D" : "Fixkosten",
        type: "line",
        data: [
          [0, fixkosten],
          [maxMenge, fixkosten],
        ],
      },
      {
        name: istVariante4 ? "E" : "Gewinnschwelle",
        type: "line",
        data: [
          [0, gewinnschwellenmenge],
          [gewinnschwelle, gewinnschwellenmenge],
          [gewinnschwelle, 0],
        ],
      },
    ],
    chart: {
      height: 500,
      type: "line",
      background: "#ffffff",
      // Source-derived values; review when the underlying legal basis changes.
      // Direktbeschriftungen der Linien unsichtbar (Opacity 0)
      animations: { enabled: false },
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
      },
      events: {
        legendClick: function (chartContext, seriesIndex, config) {
          // Check if the clicked series is "Gewinnschwelle" (index 4)
          if (seriesIndex === 4) {
            gewinnschwelleVisible = !gewinnschwelleVisible;

            // Toggle annotations visibility
            if (gewinnschwelleVisible) {
              chartContext.addXaxisAnnotation({
                id: "gewinnschwelle-x",
                x: gewinnschwelleValue,
                strokeDashArray: 5,
                borderColor: "#000",
                label: {
                  borderColor: "#000",
                  style: {
                    color: "#fff",
                    background: "#000",
                  },
                  text: istVariante4 ? "E" : "Gewinnschwelle",
                },
              });
              chartContext.addYaxisAnnotation({
                id: "gewinnschwelle-y",
                y: gewinnschwellenmengeValue,
                strokeDashArray: 5,
                borderColor: "#000",
              });
            } else {
              chartContext.removeAnnotation("gewinnschwelle-x");
              chartContext.removeAnnotation("gewinnschwelle-y");
            }
          }
        },
      },
    },
    // Dunkle, drucker-/kopierfeste Farben; Linien mit unterscheidbaren Mustern
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    colors: ["#1F4E79", "#262626", "#C00000", "#843C0C", "#000000"],
    stroke: {
      width: [5, 5, 5, 5, 2],
      dashArray: [10, 0, 2, 2, 5],
    },
    markers: {
      size: [0, 0, 0, 0, 6],
      hover: {
        sizeOffset: 6,
      },
    },
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // bleiben bewusst unbeschriftet (Soll abgelesen werden)
    annotations: {
      points: [
        {
          x: maxMenge,
          y: nettoverkaufserlöse,
          marker: { size: 0 },
          label: {
            text: istVariante4 ? "A" : "Nettoverkaufserlöse",
            textAnchor: "end",
            offsetX: -12,
            offsetY: -14,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#1F4E79",
              fontSize: istVariante4 ? "20px" : "15px",
              fontWeight: 700,
              fontFamily: "Arial, Helvetica, sans-serif",
              padding: { left: 6, right: 6, top: 2, bottom: 2 },
            },
          },
        },
        {
          x: maxMenge,
          y: gesamtkosten,
          marker: { size: 0 },
          label: {
            text: istVariante4 ? "B" : "Gesamtkosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: 22,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#262626",
              fontSize: istVariante4 ? "20px" : "15px",
              fontWeight: 700,
              fontFamily: "Arial, Helvetica, sans-serif",
              padding: { left: 6, right: 6, top: 2, bottom: 2 },
            },
          },
        },
        {
          x: maxMenge,
          y: variablekosten,
          marker: { size: 0 },
          label: {
            text: istVariante4 ? "C" : "Variablen Kosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: 22,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#C00000",
              fontSize: istVariante4 ? "20px" : "15px",
              fontWeight: 700,
              fontFamily: "Arial, Helvetica, sans-serif",
              padding: { left: 6, right: 6, top: 2, bottom: 2 },
            },
          },
        },
        {
          x: maxMenge,
          y: fixkosten,
          marker: { size: 0 },
          label: {
            text: istVariante4 ? "D" : "Fixkosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: -14,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#843C0C",
              fontSize: istVariante4 ? "20px" : "15px",
              fontWeight: 700,
              fontFamily: "Arial, Helvetica, sans-serif",
              padding: { left: 6, right: 6, top: 2, bottom: 2 },
            },
          },
        },
        ...(istVariante4
          ? [
              {
                x: gewinnschwelleValue,
                y: gewinnschwellenmengeValue,
                marker: { size: 0 },
                label: {
                  text: "E",
                  textAnchor: "start",
                  offsetX: 12,
                  offsetY: -16,
                  borderColor: "transparent",
                  borderWidth: 0,
                  style: {
                    background: "#000",
                    color: "#fff",
                    fontSize: "20px",
                    fontWeight: 700,
                    fontFamily: "Arial, Helvetica, sans-serif",
                    padding: { left: 6, right: 6, top: 2, bottom: 2 },
                  },
                },
              },
            ]
          : []),
      ],
    },
    title: {
      text: istVariante4 ? "" : "Gewinnschwelle",
      align: "center",
      style: {
        fontSize: "20px",
        fontWeight: "bold",
      },
    },
    xaxis: {
      type: "numeric",
      title: {
        text: "Absatz (verkaufte Menge)",
        style: {
          fontSize: "14px",
        },
      },
      min: 0,
      max: maxMenge,
      tickAmount: axisTickCount - 1,
      forceNiceScale: false,
      decimalsInFloat: 0,
      labels: {
        formatter: function (val) {
          // Round to nearest step
          const rounded = Math.round(val / axisStep) * axisStep;
          return rounded.toLocaleString("de-DE");
        },
        rotate: 0,
      },
      axisBorder: {
        show: true,
      },
      axisTicks: {
        show: true,
      },
    },
    yaxis: {
      title: {
        text: "Umsatz / Kosten",
        style: {
          fontSize: "14px",
        },
      },
      min: 0,
      // Maxima reichlich bemessen, damit alle Linien inkl. Beschriftung
      // Source-derived values; review when the underlying legal basis changes.
      // Gewinnschwellenmenge)
      max: nettoverkaufserlöse * 1.1,
      tickAmount: 8,
      labels: {
        formatter: function (val) {
          return (
            val.toLocaleString("de-DE", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            }) + " €"
          );
        },
      },
    },
    legend: istVariante4
      ? { show: false }
      : {
          position: "bottom",
          fontSize: "16px",
          markers: {
            width: 12,
            height: 12,
          },
        },
    tooltip: {
      shared: true,
      intersect: false,
      x: {
        formatter: function (val) {
          return "Menge: " + Math.round(val).toLocaleString("de-DE");
        },
      },
      y: {
        formatter: function (val) {
          return formatCurrency(val);
        },
      },
    },
    grid: {
      show: true,
      borderColor: "#e0e0e0",
      strokeDashArray: 0,
      position: "back",
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    crosshairs: {
      show: true,
      position: "back",
      stroke: {
        color: "#b6b6b6",
        width: 1,
        dashArray: 3,
      },
    },
  };

  // Chart erstellen
  const chartElement = document.querySelector("#gewinnschwelleChart");
  gewinnschwelleChart = new ApexCharts(chartElement, options);
  await gewinnschwelleChart.render();
  if (generation !== gsChartGeneration) return;

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // lb8-2-bestellmenge, sonst fehlen die Bezeichnungen im PNG
  await new Promise((warten) => setTimeout(warten, 1200));
  if (generation !== gsChartGeneration) return;

  const xAchsenAnnotation = {
    id: "gewinnschwelle-x",
    x: gewinnschwelleValue,
    strokeDashArray: 5,
    borderColor: "#000",
  };
  if (!istVariante4) {
    xAchsenAnnotation.label = {
      borderColor: "#000",
      style: {
        color: "#fff",
        background: "#000",
      },
      text: "Gewinnschwelle",
    };
  }
  const yAchsenAnnotation = {
    id: "gewinnschwelle-y",
    y: gewinnschwellenmengeValue,
    strokeDashArray: 5,
    borderColor: "#000",
  };

  // Bei Variante 4 müssen auch die gestrichelten Gewinnschwellen-Linien und
  // das Label „E“ im Aufgabenbild enthalten sein.
  if (istVariante4) {
    gewinnschwelleChart.addXaxisAnnotation(xAchsenAnnotation);
    gewinnschwelleChart.addYaxisAnnotation(yAchsenAnnotation);
    await new Promise((warten) => setTimeout(warten, 300));
    if (generation !== gsChartGeneration) return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Linien (Annotation-Labels) im PNG erhalten bleiben (dataURI() verliert sie).
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let aufgabeGrafik = "";
  let gsChartPng = "";
  try {
    const svgEl = chartElement.querySelector("svg");
    const imgURI = svgEl ? await svgElementNachPng(svgEl, 1) : null;
    if (generation !== gsChartGeneration) return;
    if (imgURI) {
      gsChartPng = imgURI;
      aufgabeGrafik = `<img src="${imgURI}" alt="Gewinnschwellendiagramm" style="max-width:700px;width:100%">`;
    }
  } catch (e) {
    console.warn("Chart-Export fehlgeschlagen", e);
  }
  if (generation !== gsChartGeneration) return;

  // Add annotations after chart is rendered (bei Variante 4 bereits vorher).
  if (!istVariante4) {
    gewinnschwelleChart.addXaxisAnnotation(xAchsenAnnotation);
    gewinnschwelleChart.addYaxisAnnotation(yAchsenAnnotation);
  }

  // Source-derived values; review when the underlying legal basis changes.
  const fixkostenRoh = fixkosten;
  const variablestückkostenRoh = variablestückkosten;
  const nettoverkaufserlösestückRoh = nettoverkaufserlösestück;
  const deckungsbeitragstückRoh =
    nettoverkaufserlösestück - variablestückkosten;
  let deckungsbeitragstück = deckungsbeitragstückRoh;

  // Source-derived values; review when the underlying legal basis changes.
  let zufallszahl = Math.floor(Math.random() * 16) + 10;
  const gewinnschwelleMitVerlustRoh = Math.round(
    gewinnschwelle - (zufallszahl * gewinnschwelle) / 100,
  );
  gewinnschwelleMitVerlust = gewinnschwelleMitVerlustRoh;
  const deckungsbeitraGesamtmitVerlustRoh =
    deckungsbeitragstückRoh * gewinnschwelleMitVerlustRoh;
  let deckungsbeitraGesamtmitVerlust = deckungsbeitraGesamtmitVerlustRoh;
  const verlustRoh = deckungsbeitraGesamtmitVerlustRoh - fixkosten;
  let verlust = verlustRoh;
  verlust = formatCurrency(verlust);
  const gewinnzoneWert = Math.ceil(gewinnschwelle);
  let gewinnzone = formatNumberWithSpace(gewinnzoneWert);
  gewinnschwelleMitVerlust = formatNumberWithSpace(gewinnschwelleMitVerlust);
  deckungsbeitragstück = formatCurrency(deckungsbeitragstück);
  gewinnschwellenmenge = formatCurrency(gewinnschwellenmenge);
  variablekosten = formatCurrency(variablekosten);
  gesamtkosten = formatCurrency(gesamtkosten);
  nettoverkaufserlöse = formatCurrency(nettoverkaufserlöse);
  fixkosten = formatCurrency(fixkosten);
  nettoverkaufserlösestück = formatCurrency(nettoverkaufserlösestück);
  variablestückkosten = formatCurrency(variablestückkosten);
  gewinnschwelle = formatNumberWithSpace(gewinnzoneWert);
  deckungsbeitraGesamtmitVerlust = formatCurrency(
    deckungsbeitraGesamtmitVerlust,
  );

  let aufgabeSatz;
  let randomAufgabeSatz;

  if (aufgabenVariante === "variante1") {
    randomAufgabeSatz = 0.3; // Will trigger variant 1 (< 0.5)
  } else if (aufgabenVariante === "variante2") {
    randomAufgabeSatz = 0.7; // Will trigger variant 2 (>= 0.5)
  } else {
    randomAufgabeSatz = 0.3; // Source-derived values; review when the underlying legal basis changes.
  }

  aufgabeSatz = `<h2>Gewinnschwelle</h2>`;
  if (aufgabenVariante === "variante3") {
    // Variante 3: Nur das Grafikdiagramm ist gegeben (ohne Beschriftung der
    // Source-derived values; review when the underlying legal basis changes.
    aufgabeSatz += `<p>${aufgabeGrafik}</p>`;
    aufgabeSatz += `<p>${unternehmenHtml} möchte die Gewinnschwelle ermitteln. Es liegt die obige Darstellung vor. Ermitteln Sie daraus die <b>Gewinnschwellenmenge</b>.</p>`;
  } else if (aufgabenVariante === "variante4") {
    aufgabeSatz += `<p>${aufgabeGrafik}</p>`;
    aufgabeSatz += `<p>Für ${unternehmenHtml} sind in der Grafik die Fachbegriffe durch die Buchstaben <b>A</b>, <b>B</b>, <b>C</b>, <b>D</b> und <b>E</b> ersetzt.</p>`;
    aufgabeSatz += `<p>Nennen Sie für jeden Buchstaben den zugehörigen Fachbegriff (z. B. „A = …“).</p>`;
  } else {
    // Source-derived values; review when the underlying legal basis changes.
    if (randomAufgabeSatz < 0.5) {
      aufgabeSatz += `${unternehmenHtml} plant die Produktion von Fertigerzeugnissen, die zu einem Nettoverkaufspreis von ${nettoverkaufserlösestück} verkauft werden sollen.
      Die Fixkosten belaufen sich auf ${fixkosten}. Bei der Produktion entstehen variable Kosten je Stück in Höhe von ${variablestückkosten}.
      Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse mindestens hergestellt und abgesetzt werden müssen, um Gewinn zu erwirtschaften.`;
    } else {
      aufgabeSatz += `${unternehmenHtml} produzierte im letzten Quartal ${gewinnschwelleMitVerlust} Fertigerzeugnisse, die zu einem Nettoverkaufspreis von je ${nettoverkaufserlösestück} verkauft wurden.
      Bei der Produktion entstanden variable Kosten je Stück in Höhe von ${variablestückkosten}. ${unternehmenHtml} hat einen Verlust in Höhe von ${verlust} erzielt.
      Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse hergestellt und abgesetzt werden müssen, um im nächsten Quartal Gewinn zu erwirtschaften.`;
    }
  }

  let loesungSatz = `<h2 class="loesung">Lösung</h2>`;
  loesungSatz += gsBepunktungTag(gsBepunktung(aufgabenVariante));
  if (aufgabenVariante === "variante3") {
    // Source-derived values; review when the underlying legal basis changes.
    loesungSatz += `<p>Die Gewinnschwelle liegt am Schnittpunkt der Gesamtkostenlinie mit der Linie der Nettoverkaufserlöse. Von diesem Punkt geht man senkrecht nach unten bis zur x-Achse.</p>`;
    loesungSatz += `<br>`;
    loesungSatz += `<p><b>Abgelesene Gewinnschwellenmenge: ${gewinnzone} Stück</b></p>`;
  } else if (aufgabenVariante === "variante4") {
    loesungSatz += `<table style="border-collapse: collapse;white-space:nowrap;width:420px;margin: 0 0">`;
    loesungSatz += `<tbody>`;
    GS_VARIANTE4_BEGRIFFE.forEach((eintrag) => {
      loesungSatz += `<tr><td style="padding:2px 14px 2px 0;"><b>${eintrag.buchstabe}</b></td><td>${eintrag.begriff}</td></tr>`;
    });
    loesungSatz += `</tbody></table>`;
    loesungSatz += `<p>Dabei ist A die Linie der Nettoverkaufserlöse, B die Gesamtkostenlinie, C die Linie der variablen Kosten, D die Fixkostenlinie und E der Schnittpunkt von Erlös- und Gesamtkostenlinie (die Gewinnschwelle).</p>`;
  } else {
    loesungSatz += `<table style="border-collapse: collapse;white-space:nowrap;width:350px;margin: 0 0">`;
    loesungSatz += `<tbody>`;
    loesungSatz += `<tr>`;
    loesungSatz += `<td>Nettoverkaufspreis / Stück</td><td style="padding-left:16px;text-align:right;">${nettoverkaufserlösestück}</td>`;
    loesungSatz += `</tr>`;
    loesungSatz += `<tr>`;
    loesungSatz += `<td>- variable Kosten / Stück</td><td style="padding-left:16px;text-align:right;">${variablestückkosten}</td>`;
    loesungSatz += `</tr>`;
    loesungSatz += `<tr>`;
    loesungSatz += `<td style="border-top: solid 1px #ccc">= Deckungsbeitrag / Stück</td>`;
    loesungSatz += `<td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${deckungsbeitragstück}<br></td>`;
    loesungSatz += `</tr>`;
    loesungSatz += `</tbody>`;
    loesungSatz += `</table>`;
    loesungSatz += `<br>`;
    if (randomAufgabeSatz >= 0.5) {
      loesungSatz += `<table style="border-collapse: collapse;white-space:nowrap;width:350px;margin: 0 0">`;
      loesungSatz += `<tbody>`;
      loesungSatz += `<tr>`;
      loesungSatz += `<td>Deckungsbeitrag gesamt</td><td style="padding-left:16px;text-align:right;">${deckungsbeitraGesamtmitVerlust}</td>`;
      loesungSatz += `</tr>`;
      loesungSatz += `<tr>`;
      loesungSatz += `<td>Fixkosten</td><td style="padding-left:16px;text-align:right;">${fixkosten}</td>`;
      loesungSatz += `</tr>`;
      loesungSatz += `<tr>`;
      loesungSatz += `<td style="border-top: solid 1px #ccc">Verlust</td>`;
      loesungSatz += `<td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${verlust}<br></td>`;
      loesungSatz += `</tr>`;
      loesungSatz += `</tbody>`;
      loesungSatz += `</table>`;
      loesungSatz += `<br>`;
    }
    loesungSatz += `Gewinnschwelle: ${fixkosten} / ${deckungsbeitragstück} = ${gewinnschwelle}`;
    loesungSatz += `<br><br>`;
    loesungSatz += `Es müssen ${gewinnzone} Fertigerzeugnisse produziert und abgesetzt werden; diese Menge ist die kritische Menge (Gewinnschwelle), ab der die Gewinnzone beginnt.`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // damit Editor-Wert und Quelle synchron bleiben.
  const gsContainer = document.getElementById("gewinnschwelleAufgabeContainer");
  if (window.JoditEditor && gsContainer._jodit) {
    window.JoditEditor.setContent(gsContainer, aufgabeSatz + loesungSatz);
  } else {
    gsContainer.innerHTML = aufgabeSatz + loesungSatz;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // den Adopt auch auf ApexCharts-Seiten (Muster aus lb8-2-bestellmenge).
  if (window.JoditEditor && !gsContainer._jodit) {
    gsContainer.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(gsContainer);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }

  // Daten für den Export merken
  letzteGsDaten = {
    variante: aufgabenVariante,
    unternehmen,
    aufgabeHtml: aufgabeSatz,
    loesungHtml: loesungSatz,
    gewinnschwelle: gewinnzoneWert,
    deckungsbeitragStueck: deckungsbeitragstück,
    deckungsbeitragGesamt: deckungsbeitraGesamtmitVerlust,
    fixkosten: fixkosten,
    verlust: verlust,
    fixkostenRoh: fixkostenRoh,
    variableKostenStueckRoh: variablestückkostenRoh,
    nettoverkaufspreisStueckRoh: nettoverkaufserlösestückRoh,
    deckungsbeitragStueckRoh: deckungsbeitragstückRoh,
    deckungsbeitragGesamtRoh: deckungsbeitraGesamtmitVerlustRoh,
    verlustRoh: verlustRoh,
    mengeMitVerlustRoh: gewinnschwelleMitVerlustRoh,
    chartPng: gsChartPng,
  };
  gsAktualisiereExportButtons(aufgabenVariante);
}

/**
 * Blendet die variantspezifischen Export-Buttons ein bzw. aus:
 * Kurzantwort nur bei Variante 3, Zuordnung nur bei Variante 4.
 *
 * @param {string} variante Aktuell generierte Aufgabenvariante.
 * @returns {void}
 */
function gsAktualisiereExportButtons(variante) {
  const kurz = document.getElementById("moodleKurzantwortBtn");
  if (kurz) kurz.style.display = variante === "variante3" ? "" : "none";
  const zuordnung = document.getElementById("moodleZuordnungBtn");
  if (zuordnung)
    zuordnung.style.display = variante === "variante4" ? "" : "none";
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements gsAufgabeHtml.
 *
 * @returns {unknown}
 */
function gsAufgabeHtml() {
  const el = document.getElementById("gewinnschwelleAufgabeContainer");
  if (!el) return "";
  let html =
    window.JoditEditor && el._jodit
      ? window.JoditEditor.getHTML(el)
      : el.innerHTML;
  // Source-derived values; review when the underlying legal basis changes.
  return html
    .replace(/<div class="seitenumbruch"[^>]*>[\s\S]*?<\/div>/g, "")
    .replace(/<div class="seitenumbruch"[^>]*><\/div>/g, "");
}

/**
 * Implements gsAufgabeElement.
 *
 * @returns {unknown}
 */
function gsAufgabeElement() {
  const el = document.getElementById("gewinnschwelleAufgabeContainer");
  if (window.JoditEditor && el && el._jodit) {
    // Source-derived values; review when the underlying legal basis changes.
    return el._jodit.editor || el.closest(".jodit-container") || el;
  }
  return el;
}

/**
 * Implements gewinnschwelleHerunterladenAlsPNG.
 *
 * @returns {unknown}
 */
function gewinnschwelleHerunterladenAlsPNG() {
  const wertetabelle = gsAufgabeElement();

  html2canvas(wertetabelle, optionshtml2canvas).then((canvas) => {
    const dataURL = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = "gewinnschwelle.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });
}

/**
 * Implements gewinnschwelleKopiereInZwischenablage.
 *
 * @returns {unknown}
 */
function gewinnschwelleKopiereInZwischenablage() {
  const gewinnschwelleHTML = gsAufgabeHtml().replace(/&nbsp;/g, " ");
  navigator.clipboard
    .writeText(gewinnschwelleHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/**
 * Implements gewinnschwelleHerunterladen.
 *
 * @returns {unknown}
 */
function gewinnschwelleHerunterladen() {
  const emailHTML = gsAufgabeHtml().replace(/&nbsp;/g, " ");
  const blob = new Blob([emailHTML], { type: "html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "gewinnschwelle.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT, KI-FEEDBACK UND KURZANTWORT
// ============================================================================

const MOODLE_GS_PRAEFIX = "10.4-01#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_GS_TITELENDE = "meinBwR-Gewinnschwelle";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function gsIdBasis() {
  const SCHLUESSEL = "moodleGsLetzteIdSekunde";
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
 * Startet den Download einer XML-Datei.
 *
 * @param {string} xml XML-Inhalt.
 * @param {string} dateiname Dateiname.
 * @returns {void}
 */
function gsLadeXml(xml, dateiname) {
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

/**
 * Liest den Aufgaben-Container und trennt Aufgabe und Lösung am Element mit der
 * Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function gsLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("gewinnschwelleAufgabeContainer", {
    ohneSeitenumbrueche: true,
  });
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {string} variante Aufgabenvariante.
 * @returns {string} Prompt-Text.
 */
function gsErstelleKiPrompt(variante) {
  const diagramm = variante === "variante3";
  const begriffe = variante === "variante4";
  if (begriffe) {
    return MoodleAiText.basisPrompt(1, {
      typen: ["theorie", "diagramm"],
      bereich: "Gewinnschwellendiagramm – Zuordnung der Fachbegriffe A bis E",
      fehlerRegel:
        "- Bei Fehlern immer den richtigen Fachbegriff nennen und kurz erklären,\n  woran man die zugehörige Linie bzw. den Punkt im Diagramm erkennt.",
    });
  }
  return MoodleAiText.basisPrompt(1, {
    typen: diagramm ? ["diagramm"] : ["rechnen"],
    bereich: diagramm
      ? "Gewinnschwellendiagramm (Ablesen der Gewinnschwellenmenge)"
      : "Gewinnschwellen- und Deckungsbeitragsrechnung (Fixkosten, variable Kosten, Verlust)",
    fehlerRegel: diagramm
      ? "- Bei Fehlern immer die richtige abgelesene Menge in Stück nennen und\n  beschreiben, an welcher Stelle sie im Diagramm abzulesen ist."
      : "- Bei Fehlern immer den richtigen Wert nennen und in einem Satz erklären,\n  wie er sich aus Nettoverkaufspreis, variablen Kosten und Fixkosten ergibt.",
  });
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} HTML der Lösung.
 */
function gsBaueKiGraderHtml(inhalt, bep) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  html += "<h3>Bepunktung</h3><ul>";
  bep.posten.forEach((p) => {
    html += `<li>${p.label}: ${gsPunkteText(p.punkte)}</li>`;
  });
  html += "</ul>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @param {string} variante Aufgabenvariante.
 * @returns {string} Bepunktungsschema.
 */
function gsErstelleKiMarkscheme(inhalt, bep, variante) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "GEWINNSCHWELLE – DECKUNGSBEITRAGSRECHNUNG\n";
  ms += `Insgesamt ${gsPunkteText(bep.punkte)}.\n\n`;
  ms += "PUNKTE\n" + gsPostenText(bep) + "\n\n";
  ms += "FORMELN\n";
  ms +=
    "Deckungsbeitrag je Stück = Nettoverkaufspreis je Stück − variable Kosten je Stück\n";
  ms += "Deckungsbeitrag gesamt = Deckungsbeitrag je Stück · Menge\n";
  ms += "Verlust = Deckungsbeitrag gesamt − Fixkosten\n";
  ms += "Gewinnschwelle (Menge) = Fixkosten ÷ Deckungsbeitrag je Stück\n";
  ms +=
    "Im Diagramm liegt die Gewinnschwelle am Schnittpunkt von Gesamtkostenlinie und\nErlöslinie; von dort senkrecht nach unten zur Mengenachse.\n\n";
  if (variante === "variante4") {
    ms += "ZUORDNUNG\n";
    GS_VARIANTE4_BEGRIFFE.forEach((eintrag) => {
      ms += `${eintrag.buchstabe} = ${eintrag.begriff}\n`;
    });
    ms += "\n";
  }
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  if (variante === "variante3") {
    ms +=
      "- 1 Punkt für die richtig abgelesene Gewinnschwellenmenge in Stück (kleiner\n  Ablesespielraum zulässig).\n\n";
  } else if (variante === "variante4") {
    ms += "- Je richtigem Fachbegriff (A bis E) gibt es 1 Punkt.\n";
    ms +=
      "- Sinngemäß gleiche Bezeichnungen sind zulässig (z. B. „variable Kosten“ für „Variable Kosten“, „Erlöse“ für „Nettoverkaufserlöse“, „Break-Even-Point“ für „Gewinnschwelle“).\n\n";
  } else {
    ms +=
      "- Je richtig berechnetem Wert gibt es 1 Punkt (Deckungsbeitrag je Stück,\n  Deckungsbeitrag gesamt, ggf. Verlust und Gewinnschwelle).\n";
    ms +=
      "- Die Gewinnschwelle ist auf die nächste volle Stückzahl aufzurunden.\n\n";
  }
  ms += `GESAMT: ${gsPunkteText(bep.punkte)}\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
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
 * @param {string} variante Aufgabenvariante.
 * @returns {string} Vollständiges Quiz-XML.
 */
function gsBaueKiXml(inhalt, bep, variante) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_GS_PRAEFIX}${gsIdBasis()}${MOODLE_GS_TITELENDE}-KI`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: gsBaueKiGraderHtml(inhalt, bep),
    aiprompt: gsErstelleKiPrompt(variante),
    markscheme: gsErstelleKiMarkscheme(inhalt, bep, variante),
    punkte: bep.punkte,
    dateiPraefix: "gewinnschwelle-diagramm",
  });
}

/**
 * Baut das Moodle-XML für den Fragetyp `shortanswer` (Kurzantwort).
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @param {number} menge Gewinnschwellenmenge in Stück.
 * @param {number} punkte Punktzahl.
 * @returns {string} Vollständiges Quiz-XML.
 */
function gsBaueKurzantwortXml(inhalt, menge, punkte) {
  const grafik = MoodleAiText.grafikenAlsDateien(
    inhalt.aufgabeHtml || "",
    "gewinnschwelle",
  );
  const dateien = grafik.dateien
    .map(
      (d) =>
        `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
    )
    .join("");

  const titel = `${MOODLE_GS_PRAEFIX.replace("#T", "#K")}${gsIdBasis()}${MOODLE_GS_TITELENDE}-Kurzantwort`;
  const antworten = [String(menge), `${menge} Stück`, `${menge} Stueck`];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="shortanswer">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(grafik.html)}</text>\n${dateien}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${Number(punkte) || 0}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <usecase>0</usecase>\n`;
  antworten.forEach((a) => {
    xml += `    <answer fraction="100" format="moodle_auto_format">\n      <text>${MoodleAiText.xmlEsc(a)}</text>\n      <feedback format="html">\n        <text></text>\n      </feedback>\n    </answer>\n`;
  });
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Prüft, ob eine Aufgabe vorhanden ist, und meldet sonst einen Hinweis.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}|null} inhalt Container-Inhalt.
 * @returns {boolean} `true`, wenn exportiert werden kann.
 */
function gsExportBereit(inhalt) {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return false;
  }
  if (!inhalt || !letzteGsDaten) {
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
  const inhalt = gsLeseInhalt();
  if (!gsExportBereit(inhalt)) return;
  const variante = letzteGsDaten.variante;
  const bep = gsBepunktung(variante);
  gsLadeXml(
    gsBaueKiXml(inhalt, bep, variante),
    `quiz-gewinnschwelle-${variante.replace("variante", "variante-")}-ki.xml`,
  );
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (`essay`).
 * Die Lösung wird in den Bewerterinformationen abgelegt.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Object} bep Bepunktung der Aufgabe.
 * @returns {string} Vollständiges Quiz-XML.
 */
function gsErstelleEssayXml(inhalt, bep) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Gewinnschwelle-Freitext-${basis}`;
  const grafik = MoodleAiText.grafikenAlsDateien(
    inhalt.aufgabeHtml || "",
    "gewinnschwelle",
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
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(gsBaueKiGraderHtml(inhalt, bep))}</text>\n    </graderinfo>\n`;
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
  const inhalt = gsLeseInhalt();
  if (!gsExportBereit(inhalt)) return;
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const variante = letzteGsDaten.variante;
  const bep = gsBepunktung(variante);
  gsLadeXml(
    gsErstelleEssayXml(inhalt, bep),
    `quiz-gewinnschwelle-${variante.replace("variante", "variante-")}-freitext.xml`,
  );
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `shortanswer` (Kurzantwort)
 * herunter. Gedacht für Variante 3, bei der die Gewinnschwellenmenge nur
 * abgelesen wird.
 *
 * @returns {void}
 */
function exportiereMoodleKurzantwort() {
  if (!letzteGsDaten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (letzteGsDaten.variante !== "variante3") {
    zeigeModal(
      "Der Fragetyp Kurzantwort ist nur für Variante 3 (Grafik ohne Beschriftung) vorgesehen.",
    );
    return;
  }
  const inhalt = { aufgabeHtml: letzteGsDaten.aufgabeHtml || "" };
  const { gewinnschwelle } = letzteGsDaten;
  const punkte = gsBepunktung("variante3").punkte;
  const xml = gsBaueKurzantwortXml(inhalt, gewinnschwelle, punkte);
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const stempel = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  gsLadeXml(xml, `quiz-gewinnschwelle-kurzantwort-${stempel}.xml`);
}

/**
 * Baut das Moodle-XML für den Fragetyp `matching` (Zuordnung A–E zu den
 * Fachbegriffen).
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @param {number} punkte Gesamtpunktzahl.
 * @returns {string} Vollständiges Quiz-XML.
 */
function gsBaueZuordnungXml(inhalt, punkte) {
  const grafik = MoodleAiText.grafikenAlsDateien(
    inhalt.aufgabeHtml || "",
    "gewinnschwelle",
  );
  const dateien = grafik.dateien
    .map(
      (d) =>
        `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
    )
    .join("");
  const titel = `${MOODLE_GS_PRAEFIX.replace("#T", "#Z")}${gsIdBasis()}${MOODLE_GS_TITELENDE}-Zuordnung`;
  const mappingHtml = `<p>Zuordnung: ${GS_VARIANTE4_BEGRIFFE.map((e) => `${e.buchstabe} = ${e.begriff}`).join(", ")}</p>`;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(grafik.html)}</text>\n${dateien}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${MoodleAiText.cdata(mappingHtml)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${Number(punkte) || 0}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Antwort ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Antwort ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Antwort ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;

  GS_VARIANTE4_BEGRIFFE.forEach(({ buchstabe, begriff }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${MoodleAiText.cdata(`<p><strong>${buchstabe}</strong></p><hr>`)}</text>\n`;
    xml += `      <answer>\n        <text>${MoodleAiText.xmlEsc(begriff)}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });

  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `matching` (Zuordnung) für
 * Variante 4 herunter.
 *
 * @returns {void}
 */
function exportiereMoodleZuordnung() {
  if (!letzteGsDaten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (letzteGsDaten.variante !== "variante4") {
    zeigeModal(
      "Der Fragetyp Zuordnung ist nur für Variante 4 (Fachbegriffe A–E im Diagramm) vorgesehen.",
    );
    return;
  }
  const inhalt = { aufgabeHtml: letzteGsDaten.aufgabeHtml || "" };
  const bep = gsBepunktung("variante4");
  MoodleAiText.herunterladen(
    gsBaueZuordnungXml(inhalt, bep.punkte),
    MoodleAiText.dateiname("gewinnschwelle-zuordnung"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = gsLeseInhalt();
  if (!gsExportBereit(inhalt)) return;
  const variante = letzteGsDaten.variante;
  const bep = gsBepunktung(variante);
  const text = MoodleAiText.promptText(
    gsErstelleKiPrompt(variante),
    gsErstelleKiMarkscheme(inhalt, bep, variante),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodleKi = exportiereMoodleKi;
window.exportiereMoodleFreitext = exportiereMoodleFreitext;
window.exportiereMoodleKurzantwort = exportiereMoodleKurzantwort;
window.exportiereMoodleZuordnung = exportiereMoodleZuordnung;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe)
// ============================================================================

const GS_SCORM_TITEL = {
  variante1: "Planungsaufgabe",
  variante2: "Verlustberechnung",
  variante3: "Grafik ohne Beschriftung",
  variante4: "Begriffe A–E zuordnen",
};

/**
 * Baut den Aufgabentext für das SCORM-Paket.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {string} Aufgabentext mit Zeilenumbrüchen.
 */
function gsScormAufgabentext(daten) {
  const preis = formatCurrency(daten.nettoverkaufspreisStueckRoh);
  const variableKosten = formatCurrency(daten.variableKostenStueckRoh);
  const fixkosten = formatCurrency(daten.fixkostenRoh);
  const unternehmen = daten.unternehmen || "[Modellunternehmen]";
  if (daten.variante === "variante2") {
    return (
      `${unternehmen} produzierte im letzten Quartal ${formatNumberWithSpace(daten.mengeMitVerlustRoh)} Fertigerzeugnisse, die zu einem Nettoverkaufspreis von je ${preis} verkauft wurden.\n\n` +
      `Variable Kosten je Stück: ${variableKosten}\n` +
      `Verlust: ${formatCurrency(daten.verlustRoh)}\n\n` +
      `Aufgabe:\n` +
      `Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse hergestellt und abgesetzt werden müssen, um im nächsten Quartal Gewinn zu erwirtschaften.`
    );
  }
  if (daten.variante === "variante4") {
    return (
      `Für ${unternehmen} sind in der Grafik die Fachbegriffe durch die Buchstaben A, B, C, D und E ersetzt.\n\n` +
      `Aufgabe:\n` +
      `Ordnen Sie den Buchstaben A bis E den richtigen Fachbegriff zu.`
    );
  }
  if (daten.variante === "variante3") {
    return (
      `${unternehmen} möchte die Gewinnschwelle ermitteln. Es liegt die folgende Darstellung vor.\n\n` +
      `Aufgabe:\n` +
      `Ermitteln Sie daraus die Gewinnschwellenmenge.`
    );
  }
  return (
    `${unternehmen} plant die Produktion von Fertigerzeugnissen, die zu einem Nettoverkaufspreis von ${preis} verkauft werden sollen.\n\n` +
    `Fixkosten: ${fixkosten}\n` +
    `Variable Kosten je Stück: ${variableKosten}\n\n` +
    `Aufgabe:\n` +
    `Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse mindestens hergestellt und abgesetzt werden müssen, um Gewinn zu erwirtschaften.`
  );
}

/**
 * Baut die SCORM-Tabelle für den Deckungsbeitrag – im Schema der Lösung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function gsScormDeckungsbeitragTeil(daten) {
  return {
    typ: "tabelle",
    titel: "Berechnung des Deckungsbeitrags",
    spalten: [],
    zeilen: [
      {
        label: "Nettoverkaufspreis / Stück",
        zellen: [
          {
            art: "betrag",
            wert: daten.nettoverkaufspreisStueckRoh,
            id: "nettoverkaufspreis_stueck",
          },
        ],
      },
      {
        label: "- variable Kosten / Stück",
        zellen: [
          {
            art: "betrag",
            wert: daten.variableKostenStueckRoh,
            id: "variable_kosten_stueck",
          },
        ],
      },
      {
        label: "= Deckungsbeitrag / Stück",
        zellen: [
          {
            art: "betrag",
            wert: daten.deckungsbeitragStueckRoh,
            id: "deckungsbeitrag_stueck",
          },
        ],
      },
    ],
    schritte: [{ felder: ["deckungsbeitrag_stueck"] }],
  };
}

/**
 * Baut die SCORM-Tabelle für die Verlustberechnung (Variante 2).
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function gsScormVerlustTeil(daten) {
  return {
    typ: "tabelle",
    titel: "Ermittlung des Verlusts",
    spalten: [],
    zeilen: [
      {
        label: "Deckungsbeitrag gesamt",
        zellen: [
          {
            art: "betrag",
            wert: daten.deckungsbeitragGesamtRoh,
            id: "deckungsbeitrag_gesamt",
          },
        ],
      },
      {
        label: "Fixkosten",
        zellen: [
          {
            art: "betrag",
            wert: daten.fixkostenRoh,
            id: "fixkosten_verlust",
          },
        ],
      },
      {
        label: "Verlust",
        zellen: [
          {
            art: "betrag",
            wert: daten.verlustRoh,
            id: "verlust",
          },
        ],
      },
    ],
    schritte: [{ felder: ["deckungsbeitrag_gesamt"] }, { felder: ["verlust"] }],
  };
}

/**
 * Baut die SCORM-Tabelle für die Gewinnschwelle – im Schema der Lösung.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function gsScormGewinnschwelleTeil(daten) {
  return {
    typ: "tabelle",
    titel: "Berechnung der Gewinnschwelle",
    spalten: [],
    zeilen: [
      {
        label: "Fixkosten",
        zellen: [
          {
            art: "betrag",
            wert: daten.fixkostenRoh,
            id: "fixkosten_gewinnschwelle",
          },
        ],
      },
      {
        label: "÷ Deckungsbeitrag / Stück",
        zellen: [
          {
            art: "betrag",
            wert: daten.deckungsbeitragStueckRoh,
            id: "deckungsbeitrag_stueck_gewinnschwelle",
          },
        ],
      },
      {
        label: "= Gewinnschwelle",
        zellen: [
          {
            art: "menge",
            wert: daten.gewinnschwelle,
            id: "gewinnschwelle",
          },
        ],
      },
    ],
    schritte: [{ felder: ["gewinnschwelle"] }],
  };
}

/**
 * Baut den SCORM-Teil für das Ablesen der Gewinnschwelle aus der Grafik
 * (Variante 3) inklusive Diagramm als PNG-Beleg.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} Tabellen-Teil.
 */
function gsScormGrafikTeil(daten) {
  const teil = {
    typ: "tabelle",
    titel: "",
    spalten: [],
    zeilen: [
      {
        label: "Abgelesene Gewinnschwellenmenge",
        zellen: [
          {
            art: "menge",
            wert: daten.gewinnschwelle,
            id: "gewinnschwelle",
          },
        ],
      },
    ],
    schritte: [{ felder: ["gewinnschwelle"] }],
  };
  if (daten.chartPng) {
    teil.beleg = {
      titel: "",
      art: "png",
      inhalt: daten.chartPng,
    };
  }
  return teil;
}

/**
 * Baut die SCORM-Teile für die Zuordnung der Buchstaben A–E zu den
 * Fachbegriffen (Variante 4) inklusive Diagramm als PNG-Beleg.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Array<Object>} Auswahl-Teile (je ein Buchstabe).
 */
function gsScormBegriffeTeile(daten) {
  return GS_VARIANTE4_BEGRIFFE.map((eintrag, index) => {
    const teil = {
      typ: "auswahl",
      titel: `Buchstabe ${eintrag.buchstabe}`,
      text: `Welcher Fachbegriff gehört zu ${eintrag.buchstabe}?`,
      label: "Fachbegriff",
      optionen: GS_VARIANTE4_OPTIONEN.slice(),
      richtig: GS_VARIANTE4_OPTIONEN.indexOf(eintrag.begriff),
      punkte: 1,
    };
    if (index === 0 && daten.chartPng) {
      teil.beleg = {
        titel: "",
        art: "png",
        inhalt: daten.chartPng,
      };
    }
    return teil;
  });
}

/**
 * Baut den zusätzlichen Lösungstext für das SCORM-Paket.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {string} HTML des Lösungstexts.
 */
function gsScormLoesungHtml(daten) {
  if (daten.variante === "variante3") {
    return "<p>Die Gewinnschwelle liegt am Schnittpunkt der Gesamtkostenlinie mit der Linie der Nettoverkaufserlöse. Von diesem Punkt geht man senkrecht nach unten bis zur x-Achse.</p>";
  }
  if (daten.variante === "variante4") {
    return `<p>${GS_VARIANTE4_BEGRIFFE.map((e) => `<b>${e.buchstabe}</b> = ${e.begriff}`).join(" · ")}</p>`;
  }
  return `<p>Es müssen ${formatNumberWithSpace(daten.gewinnschwelle)} Fertigerzeugnisse produziert und abgesetzt werden; diese Menge ist die kritische Menge (Gewinnschwelle), ab der die Gewinnzone beginnt.</p>`;
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormGewinnschwelle() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const daten = letzteGsDaten;
  if (!daten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const variante = daten.variante;
  let teile;
  if (variante === "variante3") {
    teile = [gsScormGrafikTeil(daten)];
  } else if (variante === "variante4") {
    teile = gsScormBegriffeTeile(daten);
  } else {
    teile = [gsScormDeckungsbeitragTeil(daten)];
    if (variante === "variante2") teile.push(gsScormVerlustTeil(daten));
    teile.push(gsScormGewinnschwelleTeil(daten));
  }
  window.SCORMExport.exportiereScormPaket({
    titel: `Gewinnschwelle – ${GS_SCORM_TITEL[variante] || ""}`,
    dateiPraefix: "gewinnschwelle",
    maxVersuche: 3,
    faelle: [
      {
        text: gsScormAufgabentext(daten),
        teile: teile,
        loesungHtml: gsScormLoesungHtml(daten),
      },
    ],
  });
}
window.exportiereScormGewinnschwelle = exportiereScormGewinnschwelle;

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", validateAndGenerateChart);
  }
  const start = () => {
    gsFillCompanyDropdowns();
    validateAndGenerateChart();
  };
  if (Array.isArray(window.yamlData) && window.yamlData.length > 0) {
    start();
  } else {
    validateAndGenerateChart();
    document.addEventListener("yamlDataLoaded", start, { once: true });
  }
});
