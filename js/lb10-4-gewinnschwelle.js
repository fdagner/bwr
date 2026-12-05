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
        name: "Nettoverkaufserlöse",
        type: "line",
        data: [
          [0, 0],
          [maxMenge, nettoverkaufserlöse],
        ],
      },
      {
        name: "Gesamtkosten",
        type: "line",
        data: [
          [0, fixkosten],
          [maxMenge, gesamtkosten],
        ],
      },
      {
        name: "Variablen Kosten",
        type: "line",
        data: [
          [0, 0],
          [maxMenge, variablekosten],
        ],
      },
      {
        name: "Fixkosten",
        type: "line",
        data: [
          [0, fixkosten],
          [maxMenge, fixkosten],
        ],
      },
      {
        name: "Gewinnschwelle",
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
                  text: "Gewinnschwelle",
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
            text: "Nettoverkaufserlöse",
            textAnchor: "end",
            offsetX: -12,
            offsetY: -14,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#1F4E79",
              fontSize: "15px",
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
            text: "Gesamtkosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: 22,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#262626",
              fontSize: "15px",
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
            text: "Variablen Kosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: 22,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#C00000",
              fontSize: "15px",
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
            text: "Fixkosten",
            textAnchor: "end",
            offsetX: -12,
            offsetY: -14,
            borderColor: "transparent",
            borderWidth: 0,
            style: {
              background: "#fff9c4",
              color: "#843C0C",
              fontSize: "15px",
              fontWeight: 700,
              fontFamily: "Arial, Helvetica, sans-serif",
              padding: { left: 6, right: 6, top: 2, bottom: 2 },
            },
          },
        },
      ],
    },
    title: {
      text: "Gewinnschwelle",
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
    legend: {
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

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // lb8-2-bestellmenge, sonst fehlen die Bezeichnungen im PNG
  await new Promise((warten) => setTimeout(warten, 1200));

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Linien (Annotation-Labels) im PNG erhalten bleiben (dataURI() verliert sie).
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let aufgabeGrafik = "";
  try {
    const svgEl = chartElement.querySelector("svg");
    const imgURI = svgEl ? await svgElementNachPng(svgEl, 1) : null;
    if (imgURI) {
      aufgabeGrafik = `<img src="${imgURI}" alt="Gewinnschwellendiagramm" style="max-width:700px;width:100%">`;
    }
  } catch (e) {
    console.warn("Chart-Export fehlgeschlagen", e);
  }

  // Add annotations after chart is rendered
  gewinnschwelleChart.addXaxisAnnotation({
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
      text: "Gewinnschwelle",
    },
  });

  gewinnschwelleChart.addYaxisAnnotation({
    id: "gewinnschwelle-y",
    y: gewinnschwellenmengeValue,
    strokeDashArray: 5,
    borderColor: "#000",
  });

  // Source-derived values; review when the underlying legal basis changes.
  let deckungsbeitragstück = nettoverkaufserlösestück - variablestückkosten;

  // Source-derived values; review when the underlying legal basis changes.
  let zufallszahl = Math.floor(Math.random() * 16) + 10;
  gewinnschwelleMitVerlust = Math.round(
    gewinnschwelle - (zufallszahl * gewinnschwelle) / 100,
  );
  let deckungsbeitraGesamtmitVerlust =
    deckungsbeitragstück * gewinnschwelleMitVerlust;
  let verlust = deckungsbeitraGesamtmitVerlust - fixkosten;
  verlust = formatCurrency(verlust);
  let gewinnzone = formatNumberWithSpace(Math.ceil(gewinnschwelle));
  gewinnschwelleMitVerlust = formatNumberWithSpace(gewinnschwelleMitVerlust);
  deckungsbeitragstück = formatCurrency(deckungsbeitragstück);
  gewinnschwellenmenge = formatCurrency(gewinnschwellenmenge);
  variablekosten = formatCurrency(variablekosten);
  gesamtkosten = formatCurrency(gesamtkosten);
  nettoverkaufserlöse = formatCurrency(nettoverkaufserlöse);
  fixkosten = formatCurrency(fixkosten);
  nettoverkaufserlösestück = formatCurrency(nettoverkaufserlösestück);
  variablestückkosten = formatCurrency(variablestückkosten);
  gewinnschwelle = parseFloat(gewinnschwelle);
  gewinnschwelle = formatDecimal(gewinnschwelle);
  deckungsbeitraGesamtmitVerlust = formatCurrency(
    deckungsbeitraGesamtmitVerlust,
  );

  let aufgabeSatz;
  const aufgabenVariante = document.getElementById("aufgabenVariante").value;
  let randomAufgabeSatz;

  if (aufgabenVariante === "variante1") {
    randomAufgabeSatz = 0.3; // Will trigger variant 1 (< 0.5)
  } else if (aufgabenVariante === "variante2") {
    randomAufgabeSatz = 0.7; // Will trigger variant 2 (>= 0.5)
  } else {
    randomAufgabeSatz = 0.3; // Source-derived values; review when the underlying legal basis changes.
  }

  aufgabeSatz = `<h2>Aufgabe</h2>`;
  if (aufgabenVariante === "variante3") {
    // Variante 3: Nur das Grafikdiagramm ist gegeben (ohne Beschriftung der
    // Source-derived values; review when the underlying legal basis changes.
    aufgabeSatz += `<p>${aufgabeGrafik}</p>`;
    aufgabeSatz += `<p>Es liegt die obige Darstellung vor. Ermitteln Sie daraus die <b>Gewinnschwellenmenge</b></p>`;
  } else {
    // Source-derived values; review when the underlying legal basis changes.
    if (randomAufgabeSatz < 0.5) {
      aufgabeSatz += `Wir planen die Produktion von Fertigerzeugnissen, die zu einem Nettoverkaufspreis von ${nettoverkaufserlösestück} verkauft werden sollen. 
      Die Fixkosten belaufen sich auf ${fixkosten}. Bei der Produktion entstehen variable Kosten je Stück in Höhe von ${variablestückkosten}. 
      Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse mindestens hergestellt und abgesetzt werden müssen, um Gewinn zu erwirtschaften.`;
    } else {
      aufgabeSatz += `Wir produzierten im letzten Quartal ${gewinnschwelleMitVerlust} Fertigerzeugnisse, die zu einem Nettoverkaufspreis von je ${nettoverkaufserlösestück} verkauft wurden. 
      Bei der Produktion entstanden variable Kosten je Stück in Höhe von ${variablestückkosten}. Wir haben einen Verlust in Höhe von ${verlust} erzielt.
      Berechnen Sie die Gewinnschwelle, also wie viele Fertigerzeugnisse hergestellt und abgesetzt werden müssen, um im nächsten Quartal Gewinn zu erwirtschaften.`;
    }
  }

  let loesungSatz = `<h2 class="loesung">Lösung</h2>`;
  if (aufgabenVariante === "variante3") {
    // Source-derived values; review when the underlying legal basis changes.
    loesungSatz += `<p>Die Gewinnschwelle liegt am Schnittpunkt der Gesamtkostenlinie mit der Linie der Nettoverkaufserlöse. Von diesem Punkt geht man senkrecht nach unten bis zur x-Achse.</p>`;
    loesungSatz += `<br>`;
    loesungSatz += `<p><b>Abgelesene Gewinnschwellenmenge: ${gewinnzone} Stück</b></p>`;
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
    loesungSatz += `Gewinnschwelle: ${fixkosten} / ${deckungsbeitragstück} = ${gewinnschwelle}  `;
    loesungSatz += `<br><br>`;
    loesungSatz += `Es müssen ${gewinnzone} Fertigerzeugnisse produziert und abgesetzt werden, um den Beginn der Gewinnzone zu erreichen.`;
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

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  validateAndGenerateChart();
});
