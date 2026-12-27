/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

let kunde = "<i>[Modellunternehmen]</i>";

// Source-derived values; review when the underlying legal basis changes.
const WP = kontoLabel("1500"); // Source-derived values; review when the underlying legal basis changes.
const BK = kontoLabel("2800"); // Bank
const EAWP = kontoLabel("5650"); // Source-derived values; review when the underlying legal basis changes.
const VAWP = kontoLabel("7460"); // Verluste aus Abgang von WP
const DDE = kontoLabel("5780"); // Source-derived values; review when the underlying legal basis changes.

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

const AKTIEN_BEPUNKTUNG = {
  kauf: {
    punkte: 4,
    posten: [
      { label: "Kurswert", punkte: 1 },
      { label: "Banklastschrift", punkte: 1 },
      { label: "Buchungssatz", punkte: 2 },
    ],
    bewertung:
      "1 Punkt für den richtig berechneten Kurswert (Anzahl Aktien × Stückkurs), " +
      "1 Punkt für die richtige Banklastschrift (Kurswert + 1 % Spesen) und " +
      "2 Punkte für den Buchungssatz (1 Punkt Sollkonto, 1 Punkt Habenkonto).",
  },
  verkauf: {
    punkte: 5,
    posten: [
      { label: "Kurswert", punkte: 1 },
      { label: "Bankgutschrift", punkte: 1 },
      { label: "Buchungssatz", punkte: 3 },
    ],
    bewertung:
      "1 Punkt für den richtig berechneten Kurswert (Anzahl Aktien × Stückkurs), " +
      "1 Punkt für die richtige Bankgutschrift (Kurswert − 1 % Spesen) und " +
      "3 Punkte für den Buchungssatz – je 1 Punkt für die drei beteiligten Konten " +
      "(Bank, Wertpapiere und Erfolgskonto).",
  },
  dividende: {
    punkte: 3,
    posten: [
      { label: "Gesamtdividende", punkte: 1 },
      { label: "Buchungssatz", punkte: 2 },
    ],
    bewertung:
      "1 Punkt für die richtige Gesamtdividende (Stückdividende × Anzahl Aktien) " +
      "und 2 Punkte für den Buchungssatz (1 Punkt Sollkonto, 1 Punkt Habenkonto).",
  },
  dividendeOhne: {
    punkte: 2,
    posten: [{ label: "Buchungssatz", punkte: 2 }],
    bewertung:
      "Die Gesamtdividende ist im Kontoauszug bereits angegeben, eine " +
      "Nebenrechnung ist nicht nötig. 2 Punkte für den Buchungssatz " +
      "(1 Punkt Sollkonto, 1 Punkt Habenkonto).",
  },
  nachhaltig: {
    punkte: 11,
    posten: [
      { label: "Aufgabe 1: Merkmal nachhaltige Geldanlage", punkte: 1 },
      { label: "Aufgabe 2: Kurswert", punkte: 1 },
      { label: "Aufgabe 2: Banklastschrift", punkte: 1 },
      { label: "Aufgabe 2: Buchungssatz", punkte: 2 },
      { label: "Aufgabe 3: Kurswert", punkte: 1 },
      { label: "Aufgabe 3: Bankgutschrift", punkte: 1 },
      { label: "Aufgabe 3: Buchungssatz", punkte: 3 },
      { label: "Aufgabe 4: risikoärmere Anlagemöglichkeit", punkte: 1 },
    ],
    bewertung:
      "Aufgabe 1 (1 Punkt): Ein fachlich passendes Merkmal einer nachhaltigen " +
      "Geldanlage sinngemäß beschreiben (z. B. faire Arbeitsbedingungen, " +
      "Umweltschutz, soziale Verantwortung; andere passende Merkmale sind zulässig). " +
      "Aufgabe 2 (4 Punkte): 1 Punkt für den Kurswert (150 × Stückkurs), " +
      "1 Punkt für die Banklastschrift (Kurswert + 1 % Spesen) und 2 Punkte für " +
      "den Buchungssatz (1 Punkt Sollkonto, 1 Punkt Habenkonto). " +
      "Aufgabe 3 (5 Punkte): 1 Punkt für den Kurswert (150 × Verkaufskurs), " +
      "1 Punkt für die Bankgutschrift (Kurswert − 1 % Spesen) und 3 Punkte für " +
      "den Buchungssatz (je 1 Punkt für Bank, Wertpapiere und Erfolgskonto). " +
      "Aufgabe 4 (1 Punkt): Eine geeignete risikoärmere Anlagemöglichkeit nennen " +
      "(z. B. Kauf einer Immobilie, Festgeld, Sparbrief, Tagesgeld; andere passende " +
      "Lösungen sind zulässig).",
  },
};

/** Bepunktung der aktuell angezeigten Aufgabe (wird beim Erzeugen gesetzt). */
let aktienLetzteBepunktung = null;

/** Strukturierte Daten der zuletzt erzeugten Aufgabe (für den SCORM-Export). */
let aktienLetzteDaten = null;

/**
 * Rundet einen Betrag so, wie er mit `formatCurrency` angezeigt wird
 * (kaufmännische Rundung auf zwei Nachkommastellen).
 *
 * @param {number} wert Betrag.
 * @returns {number} Auf Cent gerundeter Betrag.
 */
function aktienAnzeigeWert(wert) {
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
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „3 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function aktienPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Listet die Einzelposten der Bepunktung auf, z. B.
 * „Kurswert 1 Punkt, Banklastschrift 1 Punkt, Buchungssatz 2 Punkte".
 *
 * @param {{posten: Array<{label: string, punkte: number}>}} bep Bepunktung.
 * @returns {string} Aufzählung der Posten.
 */
function aktienPostenText(bep) {
  return bep.posten
    .map((p) => `${p.label} ${aktienPunkteText(p.punkte)}`)
    .join(", ");
}

/**
 * Baut den grauen Hinweisabsatz mit dem Arbeitsauftrag für die
 * Aufgabenstellung.
 *
 * @param {string} arbeitsauftrag Arbeitsauftrag im Klartext.
 * @returns {string} HTML-Absatz.
 */
function aktienArbeitsauftragHtml(arbeitsauftrag) {
  return (
    '<p style="font-style: italic; color: #555; font-size: 0.95rem;">' +
    `<strong>Arbeitsauftrag:</strong> ${arbeitsauftrag}</p>`
  );
}

/**
 * Baut den grauen Punkte-Tag (Badge) mit der Bepunktung für die Lösung – wie
 * auf der Seite „Sachanlagen": Gesamtpunkte als Tag, die Einzelposten als
 * Tooltip.
 *
 * @param {{posten: Array<{label: string, punkte: number}>, punkte: number}} bep
 *   Bepunktung der Aufgabe.
 * @returns {string} HTML des Tags.
 */
function aktienBepunktungTag(bep) {
  return (
    '<div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">' +
    `<span title="${aktienPostenText(bep)}" style="display:inline-block; ` +
    "padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; " +
    "font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; " +
    `white-space:nowrap;">${aktienPunkteText(bep.punkte)}</span></div>`
  );
}

/**
 * Baut die Nebenrechnung zum Veräußerungserfolg (VAWP bzw. EAWP) beim
 * Aktienverkauf: Bankgutschrift abzüglich Buchwert (Banklastschrift beim Kauf).
 *
 * @param {string} bankgutschrift Formatierte Bankgutschrift.
 * @param {string} buchwert Formatierte Banklastschrift beim Kauf.
 * @param {number} differenz Buchwert − Bankgutschrift (> 0 Verlust, < 0 Gewinn).
 * @param {string} differenzBetrag Formatierter Betrag des Erfolgs.
 * @returns {string} HTML-Tabelle mit der Berechnung.
 */
function aktienErfolgsrechnungHtml(
  bankgutschrift,
  buchwert,
  differenz,
  differenzBetrag,
) {
  const label =
    differenz < 0
      ? "Kursgewinn"
      : differenz > 0
        ? "Kursverlust"
        : "kein Kursgewinn und kein Kursverlust";
  return `<table style="border-collapse: collapse;white-space:nowrap;width:440px;margin: 8px 0 0">
            <tr>
                <td>Bankgutschrift</td>
                <td style="padding-left:6px;text-align:right;">${bankgutschrift}</td>
            </tr>
            <tr>
                <td>- Banklastschrift</td>
                <td style="padding-left:6px;text-align:right;">${buchwert}</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= ${label}</td>
                <td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${differenzBetrag}</td>
            </tr>
        </table>`;
}

// ============================================================================
// User-defined companies - integration
// ============================================================================

// Retrieves user-defined companies from `localStorage`

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements loadYAML.
 *
 * @returns {unknown}
 */
async function loadYAML() {
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (Array.isArray(yamlData) && yamlData.length > 0) {
    return yamlData.map((item) => item.unternehmen).filter(Boolean);
  }

  try {
    const response = await fetch("js/unternehmen.yml");
    const yamlText = await response.text();
    const data = jsyaml.load(yamlText);
    return (data || []).map((item) => item.unternehmen).filter(Boolean);
  } catch (error) {
    console.error("Fehler beim Laden der YAML-Datei:", error);
    return [];
  }
}

  // Filter all companies with the legal form "AG"
/**
 * Implements filterAGUnternehmen.
 *
 * @returns {unknown}
 */
async function filterAGUnternehmen() {
  const unternehmen = await loadYAML();

  if (!Array.isArray(unternehmen)) {
    console.error("Die 'unternehmen'-Daten sind nicht im richtigen Format.");
    return [];
  }

  const agUnternehmen = unternehmen.filter(
    (company) => company.rechtsform === "AG",
  );
  return agUnternehmen;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements fillKaeuferDropdown.
 *
 * @returns {unknown}
 */
function fillKaeuferDropdown() {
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

  const kaeuferSelect = document.getElementById("aktienKaeufer");

  if (!kaeuferSelect) return;

  kaeuferSelect.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
  opt.disabled = true;
  kaeuferSelect.appendChild(opt);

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

    kaeuferSelect.appendChild(option);
  });

  // Source-derived values; review when the underlying legal basis changes.
  if (sortedCompanies.length > 0) {
    kaeuferSelect.selectedIndex = 1; // Index 1, da 0 der Platzhalter ist
  }

  console.log(
    `Käufer-Dropdown befüllt mit ${sortedCompanies.length} Unternehmen`,
  );
}

/**
 * Implements populateDropdown.
 *
 * @returns {unknown}
 */
async function populateDropdown() {
  const agUnternehmen = await filterAGUnternehmen();
  const dropdown = document.getElementById("unternehmen");

  if (agUnternehmen.length === 0) {
    console.log("Keine AG-Unternehmen gefunden.");
    return;
  }

  agUnternehmen.forEach((company) => {
    const option = document.createElement("option");
    option.value = company.id;
    option.textContent = `${company.name} (${company.rechtsform})`;
    option.dataset.name = company.name;
    option.dataset.rechtsform = company.rechtsform;
    dropdown.appendChild(option);
  });

  if (agUnternehmen.length > 0) {
    dropdown.value = agUnternehmen[0].id;
    // Initial das Chart und Text erstellen
    updateChartAndText();
  }
}

/**
 * Implements generateStockData.
 *
 * @param {any} period
 * @param {any} year
 * @param {any} timeframe
 * @returns {unknown}
 */
function generateStockData(period, year, timeframe) {
  const today = new Date();
  const data = [];
  let currentPrice = Math.floor(Math.random() * (250 - 10 + 1) + 10);

  const endDate = new Date(year, today.getMonth(), today.getDate());

  if (timeframe === "days") {
    for (let i = 0; i < period; i++) {
      const date = new Date(endDate);
      date.setDate(endDate.getDate() - (period - i));
      currentPrice += Math.floor(Math.random() * 5 - 2);
      currentPrice = Math.max(currentPrice, 1);
      data.push({ x: date, y: currentPrice });
    }
  } else {
    for (let i = 0; i < period; i++) {
      const date = new Date(
        endDate.getFullYear(),
        endDate.getMonth() - period + i,
      );
      currentPrice += Math.floor(Math.random() * 5 - 2);
      currentPrice = Math.max(currentPrice, 1);
      data.push({ x: date, y: currentPrice });
    }
  }

  return data;
}

/**
 * Implements calculateChartWidth.
 *
 * @param {any} months
 * @returns {unknown}
 */
function calculateChartWidth(months) {
  const widthPerMonth = 75;
  const maxWidth = 800;
  const calculatedWidth = months * widthPerMonth;
  return Math.min(calculatedWidth, maxWidth);
}

/**
 * Implements formatXAxisDate.
 *
 * @param {any} date
 * @param {any} timeframe
 * @returns {unknown}
 */
function formatXAxisDate(date, timeframe) {
  const months = [
    "Jan",
    "Feb",
    "Mär",
    "Apr",
    "Mai",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Okt",
    "Nov",
    "Dez",
  ];
  if (timeframe === "days") {
    const day = String(date.getDate()).padStart(2, "0");
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day}. ${month}`;
  } else {
    const month = months[date.getMonth()];
    const year = String(date.getFullYear()).slice(2);
    return `${month} ${year}`;
  }
}

/**
 * Implements getYearForLastPoint.
 *
 * @param {any} data
 * @returns {unknown}
 */
function getYearForLastPoint(data) {
  const lastDate = data[data.length - 1].x;
  const year = lastDate.getFullYear();
  return year;
}

let chart;

/**
 * Implements updateChartAndText.
 *
 * @returns {unknown}
 */
async function updateChartAndText() {
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  aktienLetzteDaten = null;
  if (wertpapiereArtInput.value === "dividende") {
    updateDividendeUI();
    const agUnternehmen = (await loadYAML()).filter(
      (c) => c.rechtsform === "AG",
    );
    if (agUnternehmen.length === 0) return;
    const randomCompany =
      agUnternehmen[Math.floor(Math.random() * agUnternehmen.length)];
    insertDynamicText(new Date(), randomCompany, 0, [], "");
    return;
  }

  updateDividendeUI();

  // Bei „Nachhaltige Geldanlage“ ist die AG fest vorgegeben (Holz Design AG).
  if (wertpapiereArtInput.value === "nachhaltig") {
    const agUnternehmen = (await loadYAML()).filter(
      (c) => c.rechtsform === "AG",
    );
    const holzDesign = agUnternehmen.find(
      (c) => String(c.name || "").trim().toLowerCase() === "holz design",
    );
    const dropdown = document.querySelector("#unternehmen");
    if (holzDesign && dropdown) {
      dropdown.value = holzDesign.id;
    }
  }

  const timeframe = document.querySelector("#timeframe").value;
  const period = parseInt(document.querySelector("#period").value, 10);
  const year = parseInt(document.querySelector("#year").value, 10);
  const selectedCompanyId = document.querySelector("#unternehmen").value;

  const unternehmen = await loadYAML();
  const selectedCompany = unternehmen.find(
    (company) => company.id === selectedCompanyId,
  );

  if (!selectedCompany) {
    return;
  }

  const data = generateStockData(period, year, timeframe);

  if (chart) {
    chart.destroy();
  }

  await renderChart(data, selectedCompany, timeframe);
  const { imgURI } = await chart.dataURI({ scale: 2 });
  insertDynamicText(
    new Date(),
    selectedCompany,
    data[data.length - 1].y,
    data,
    imgURI,
  );
}

/**
 * Implements renderChart.
 *
 * @param {any} data
 * @param {any} company
 * @param {any} timeframe
 * @returns {unknown}
 */
function renderChart(data, company, timeframe) {
  const prices = data.map((point) => point.y);
  const lastPrice = prices[prices.length - 1];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const yAxisMin = Math.floor(Math.max(minPrice - 5, 0) / 2) * 2;
  const yAxisMax = Math.ceil((maxPrice + 5) / 2) * 2;

  const formattedData = data.map((point) => ({
    x: formatXAxisDate(point.x, timeframe),
    y: point.y,
  }));

  const chartWidth = calculateChartWidth(data.length);
  const yearForLastPoint = getYearForLastPoint(data);

  const options = {
    chart: {
      type: "line",
      background: "white",
      height: 400,
      width: chartWidth,
      animations: {
        enabled: false,
      },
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
        export: {
          csv: {
            filename: "diagramm-daten",
            columnDelimiter: ",",
            headerCategory: "Kategorie",
            headerValue: "Wert",
            dateFormatter: (timestamp) =>
              new Date(timestamp).toLocaleDateString("de-DE"),
          },
          svg: {
            filename: "diagramm-svg",
          },
          png: {
            filename: "diagramm-png",
          },
        },
        autoSelected: "zoom",
      },
    },
    series: [
      {
        name: "Stückkurs",
        data: formattedData,
      },
    ],
    stroke: {
      curve: "straight",
    },
    xaxis: {
      type: "category",
      title: { text: "" },
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          fontSize: "15px",
        },
      },
      crosshairs: {
        show: true,
        width: 1,
        stroke: {
          color: "#999",
          dashArray: 0,
        },
      },
    },
    yaxis: {
      title: { text: "" },
      labels: {
        style: {
          fontSize: "15px",
        },
        formatter: (val) => {
          return `${val.toFixed(0)} €`;
        },
      },
      min: yAxisMin,
      max: yAxisMax,
      tickAmount: (yAxisMax - yAxisMin) / 2,
    },
    grid: {
      borderColor: "#999",
      strokeDashArray: [2],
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
    title: {
      text: `${company.name} ${company.rechtsform} Aktie`,
      align: "center",
      style: {
        fontSize: "20px",
      },
    },
    markers: {
      size: 5,
      colors: ["#FF4560"],
      strokeColors: "#000",
      strokeWidth: 2,
      hover: {
        size: 7,
      },
    },
  };

  const chartElement = document.querySelector("#chart");
  chartElement.innerHTML = "";
  chart = new ApexCharts(chartElement, options);
  return chart.render();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements onArtChange.
 *
 * @returns {unknown}
 */
function onArtChange() {
  updateDividendeUI();
  updateChartAndText();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements onNeueAufgabe.
 *
 * @returns {unknown}
 */
function onNeueAufgabe() {
  updateChartAndText();
}

document
  .querySelector("#wertpapiereArtInput")
  .addEventListener("change", onArtChange);
document
  .querySelector("#unternehmen")
  .addEventListener("change", updateChartAndText);
document
  .querySelector("#generate-chart")
  .addEventListener("click", onNeueAufgabe);

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  const kaeuferSelect = document.getElementById("aktienKaeufer");
  if (kaeuferSelect) {
    kaeuferSelect.addEventListener("change", () => {
      // Nur Text aktualisieren, nicht das gesamte Chart neu rendern
      if (
        chart &&
        chart.w &&
        chart.w.globals.series[0] &&
        chart.w.globals.series[0].data
      ) {
        const currentData = chart.w.globals.series[0].data;
        const lastPrice = currentData[currentData.length - 1].y;
        const selectedCompanyId = document.querySelector("#unternehmen").value;

        loadYAML().then((unternehmen) => {
          const selectedCompany = unternehmen.find(
            (company) => company.id === selectedCompanyId,
          );
          if (!selectedCompany) return;

          const chartDataArray = currentData.map((point) => ({
            x: new Date(),
            y: point.y,
          }));
          chart.dataURI({ scale: 2 }).then(({ imgURI }) => {
            insertDynamicText(
              new Date(),
              selectedCompany,
              lastPrice,
              chartDataArray,
              imgURI,
            );
          });
        });
      }
    });
  }
});

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements generateRandomStep.
 *
 * @returns {unknown}
 */
function generateRandomStep() {
  const possibleValues = [-0.2, -0.1, -0.05, 0.05, 0.1, 0.2];
  const randomIndex = Math.floor(Math.random() * possibleValues.length);
  return possibleValues[randomIndex];
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements updateDividendeUI.
 *
 * @returns {unknown}
 */
function updateDividendeUI() {
  const art = document.getElementById("wertpapiereArtInput")?.value;
  const isDividende = art === "dividende";
  const isNachhaltig = art === "nachhaltig";
  const chartElement = document.getElementById("chart");
  const zeitraumControls = document.getElementById("zeitraumControls");
  const agControls = document.getElementById("agUnternehmenControls");
  if (chartElement) {
    chartElement.style.display = isDividende ? "none" : "";
  }
  if (zeitraumControls) {
    zeitraumControls.style.display = isDividende ? "none" : "";
  }
  if (agControls) {
    agControls.style.display = isDividende || isNachhaltig ? "none" : "";
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements aktienParseNumericValue.
 *
 * @param {any} value
 * @returns {unknown}
 */
function aktienParseNumericValue(value) {
  if (!value) return "0";
  return value
    .toString()
    .replace(/[€\s]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
}

/**
 * Implements generiereISIN.
 *
 * @returns {unknown}
 */
function generiereISIN() {
  // Source-derived values; review when the underlying legal basis changes.
  const ziffern = Array.from({ length: 10 }, () =>
    Math.floor(Math.random() * 10),
  ).join("");
  return `DE${ziffern}`;
}

/**
 * Implements aktienErzeugeURLFuerBeleg.
 *
 * @param {any} geschaeftsfallDaten
 * @returns {unknown}
 */
function aktienErzeugeURLFuerBeleg(geschaeftsfallDaten) {
  const params = new URLSearchParams();

  // Basis-Parameter
  params.set("beleg", "wertpapiere");
  params.set("vorlage", "wertpapier.svg");

  // Art (Kauf/Verkauf)
  if (geschaeftsfallDaten.art) {
    params.set("art", geschaeftsfallDaten.art);
  }

  // AG-Bezeichnung
  if (geschaeftsfallDaten.bezeichnung) {
    params.set("bezeichnung", geschaeftsfallDaten.bezeichnung);
  }

  // ISIN
  if (geschaeftsfallDaten.isin) {
    params.set("isin", geschaeftsfallDaten.isin);
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (geschaeftsfallDaten.stueckkurs) {
    params.set(
      "stueckkurs",
      aktienParseNumericValue(geschaeftsfallDaten.stueckkurs),
    );
  }

  // Anzahl
  if (geschaeftsfallDaten.anzahl) {
    params.set("anzahl", geschaeftsfallDaten.anzahl);
  }

  // Datum
  if (geschaeftsfallDaten.datum) {
    const d = geschaeftsfallDaten.datum;
    params.set("tag", d.getDate().toString().padStart(2, "0"));
    params.set("monat", (d.getMonth() + 1).toString().padStart(2, "0"));
    params.set("jahr", d.getFullYear().toString());
  }

  // Source-derived values; review when the underlying legal basis changes.
  const kaeuferSelect = document.getElementById("aktienKaeufer");
  if (kaeuferSelect?.value) {
    params.set("unternehmen", kaeuferSelect.value.trim());
  }

  return `belege.html?${params.toString()}`;
}

/**
 * Implements aktienErstelleBelegButton.
 *
 * @param {any} daten
 * @returns {unknown}
 */
function aktienErstelleBelegButton(daten) {
  const url = aktienErzeugeURLFuerBeleg(daten);
  const artText =
    daten.art === "wertpapiereKauf" ? "Kaufabrechnung" : "Verkaufsabrechnung";

  return `
                    <button class="geschaeftsfall-beleg-button"
                            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
                            title="${artText} als SVG-Beleg öffnen"
                            style="width: 100%; padding: 10px 12px; font-size: 14px;">
                        📄 ${artText} erstellen
                    </button>
                `;
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements dividendenErzeugeURLFuerBeleg.
 *
 * @param {any} daten
 * @returns {unknown}
 */
function dividendenErzeugeURLFuerBeleg(daten) {
  const params = new URLSearchParams();

  params.set("beleg", "kontoauszug");
  params.set("vorlage", "kontoauszug3.svg");

  const d = daten.datum;
  params.set("tag", d.getDate().toString().padStart(2, "0"));
  params.set("monat", (d.getMonth() + 1).toString().padStart(2, "0"));
  params.set("jahr", d.getFullYear().toString());

  // Source-derived values; review when the underlying legal basis changes.
  let vorgangText = `Dividende ${daten.bezeichnung} (${daten.anzahl} Stk.)`;
  if (vorgangText.length > 45) {
    vorgangText = `Dividende ${daten.bezeichnung}`;
  }
  if (vorgangText.length > 45) {
    vorgangText = "Gewinnausschüttung";
  }
  params.set("vorgang1", vorgangText);
  // Source-derived values; review when the underlying legal basis changes.
  params.set("wertstellung1", daten.betrag.toString());

  // Account holder = own company (account data from the YAML)
  if (daten.kontoinhaber) {
    params.set("kontoinhaber", daten.kontoinhaber);
  }

  return `belege.html?${params.toString()}`;
}

/**
 * Implements dividendenErstelleBelegButton.
 *
 * @param {any} daten
 * @returns {unknown}
 */
function dividendenErstelleBelegButton(daten) {
  const url = dividendenErzeugeURLFuerBeleg(daten);
  return `
                    <button class="geschaeftsfall-beleg-button"
                            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
                            title="Kontoauszug als SVG-Beleg öffnen"
                            style="width: 100%; padding: 10px 12px; font-size: 14px;">
                        🏦 Kontoauszug erstellen
                    </button>
                `;
}

/**
 * Implements insertDividendenText.
 *
 * @param {any} date
 * @param {any} company
 * @param {any} formattedDate
 * @param {any} kaeuferName
 * @returns {unknown}
 */
function insertDividendenText(date, company, formattedDate, kaeuferName) {
  // Source-derived values; review when the underlying legal basis changes.
  const anzahl = Math.floor(Math.random() * ((1000 - 100) / 10 + 1)) * 10 + 100;
  const stueck =
    Math.round(((Math.floor(Math.random() * 991) + 10) / 100) * 100) / 100;
  const gesamt = Math.round(anzahl * stueck * 100) / 100;

  const agName = `${company.name} ${company.rechtsform}`.trim();

  // Source-derived values; review when the underlying legal basis changes.
  const variante = Math.random() < 0.5 ? 1 : 2;

  // Source-derived values; review when the underlying legal basis changes.
  const belegDaten = {
    bezeichnung: agName,
    anzahl: anzahl,
    betrag: gesamt,
    datum: date,
    kontoinhaber: kaeuferName,
  };

  let text = `<h2>Aufgabe</h2>`;
  if (variante === 1) {
    text += `Am ${formattedDate} hat ${kaeuferName} im Rahmen der Gewinnausschüttung der „${agName}“
eine Stückdividende über ${formatBetrag(stueck)} € für ${anzahl} ${agName} Aktien per
Bankgutschrift erhalten.<br><br>
${aktienArbeitsauftragHtml(
  "Berechne die Gesamtdividende und bilde den entsprechenden Buchungssatz.",
)}`;
  } else {
    text += `Laut Kontoauszug erhalten wir eine Gesamtdividende in Höhe von
${formatCurrency(gesamt)} für ${anzahl} ${agName} Aktien auf dem Bankkonto
gutgeschrieben.<br><br>
${aktienArbeitsauftragHtml(
  "Bilde den entsprechenden Buchungssatz.",
)}`;
  }

  // Variante 1 verlangt eine Nebenrechnung (Stückdividende × Anzahl) – dann
  // 3 Punkte. Variante 2 gibt die Gesamtdividende vor – dann nur der
  // Buchungssatz mit 2 Punkten.
  const bepDividende =
    variante === 1
      ? AKTIEN_BEPUNKTUNG.dividende
      : AKTIEN_BEPUNKTUNG.dividendeOhne;
  aktienLetzteBepunktung = bepDividende;
  aktienLetzteDaten = {
    art: "dividende",
    variante,
    firma: agName,
    kaeufer: kaeuferName,
    datum: formattedDate,
    anzahl,
    stueck: aktienAnzeigeWert(stueck),
    gesamt: aktienAnzeigeWert(gesamt),
    imgURI: "",
  };

  text += `<h2 class="loesung">Lösung</h2>`;
  text += aktienBepunktungTag(bepDividende);

  // Source-derived values; review when the underlying legal basis changes.
  if (variante === 1) {
    text += `
        <h4>Nebenrechnung</h4>
        <table style="border-collapse: collapse;white-space:nowrap;width:400px;margin: 0 0">
            <tr>
                <td>Stückdividende je Aktie</td>
                <td style="padding-left:6px;text-align:right;">${formatBetrag(stueck)} €</td>
            </tr>
            <tr>
                <td>x Anzahl Aktien</td>
                <td style="padding-left:6px;text-align:right;">${anzahl}</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= Gesamtdividende</td>
                <td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${formatCurrency(gesamt)}</td>
            </tr>
        </table>`;
  }

  text += `
        <h4>Buchungssatz</h4>
        <table style="margin:0;white-space:nowrap;font-family:courier;min-width:560px;"><tbody>
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${BK}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 160px;text-align: right" tabindex="1">${formatCurrency(gesamt)}</td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${DDE}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${formatCurrency(gesamt)}</td>
            </tr></tbody></table>`;

  // Source-derived values; review when the underlying legal basis changes.
  const dynamicTextElement = document.getElementById("Container");
  if (window.JoditEditor && dynamicTextElement._jodit) {
    window.JoditEditor.setContent(dynamicTextElement, text);
  } else {
    dynamicTextElement.innerHTML = text;
  }

  // Button-Column aktualisieren
  const buttonColumn = document.getElementById("aktien-button-column");
  if (buttonColumn) {
    buttonColumn.innerHTML = dividendenErstelleBelegButton(belegDaten);
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (window.JoditEditor && !dynamicTextElement._jodit) {
    dynamicTextElement.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(dynamicTextElement);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }
}

/**
 * Erzeugt die Aufgabe „Nachhaltige Geldanlage“ mit vier Teilaufgaben
 * (Merkmal, Aktienkauf, Aktienverkauf zu einem bestimmten Kurs, risikoärmere
 * Anlagemöglichkeit) inklusive Lösung und Beleg-Buttons.
 *
 * @param {Date} date Kaufdatum (bereits auf den Vortag gesetzt).
 * @param {{name: string, rechtsform: string}} company AG der Aktien.
 * @param {string} formattedDate Kaufdatum als deutscher Text.
 * @param {string} kaeuferName Eigenes Unternehmen.
 * @param {number} lastPrice Stückkurs beim Kauf (letzter Chartwert).
 * @param {string} imgURI Diagramm als Bild-URI.
 * @returns {void}
 */
function insertNachhaltigeGeldanlageText(
  date,
  company,
  formattedDate,
  kaeuferName,
  lastPrice,
  imgURI,
) {
  const anzahlAktien = 150;
  const round2 = (v) => Math.round(v * 100) / 100;
  const agName = `${company.name} ${company.rechtsform}`.trim();

  // Kauf der Aktien
  const kurswertKauf = round2(anzahlAktien * lastPrice);
  const spesenKauf = round2(kurswertKauf * 0.01);
  const banklastschrift = round2(kurswertKauf + spesenKauf);

  // Verkauf zu einem bestimmten Kurs (weicht vom Kaufkurs ab, damit ein
  // Veräußerungsgewinn oder -verlust entsteht).
  const delta =
    (Math.floor(Math.random() * 5) + 1) * (Math.random() < 0.5 ? -1 : 1);
  let verkaufskurs = lastPrice + delta;
  if (verkaufskurs < 1 || verkaufskurs === lastPrice) {
    verkaufskurs = lastPrice + 1;
  }
  const kurswertVerkauf = round2(anzahlAktien * verkaufskurs);
  const spesenVerkauf = round2(kurswertVerkauf * 0.01);
  const bankgutschrift = round2(kurswertVerkauf - spesenVerkauf);
  // > 0: Verlust, < 0: Gewinn
  const differenz = round2(banklastschrift - bankgutschrift);
  const differenzBetrag = Math.abs(differenz);

  // Verkauf rund drei Monate nach dem Kauf (realistischer Anlagezeitraum)
  const verkaufsDatum = new Date(date);
  verkaufsDatum.setDate(verkaufsDatum.getDate() + 90);
  const formattedVerkaufsDatum = verkaufsDatum.toLocaleDateString("de-DE");

  // Inhaber/in aus den Unternehmensdaten ermitteln
  let inhaberName = "";
  try {
    const liste = Array.isArray(yamlData) ? yamlData : [];
    const treffer = liste
      .map((item) => item && item.unternehmen)
      .find((u) => u && u.name === kaeuferName);
    if (treffer && treffer.inhaber) {
      inhaberName = String(treffer.inhaber).trim();
    }
  } catch (e) {
    console.warn("Inhaber konnte nicht ermittelt werden", e);
  }
  const inhaberText = inhaberName
    ? `Die Inhaberin bzw. der Inhaber von ${kaeuferName} (${inhaberName})`
    : `Die Inhaberin bzw. der Inhaber von ${kaeuferName}`;

  const isin = generiereISIN();
  const belegDatenKauf = {
    art: "wertpapiereKauf",
    bezeichnung: agName,
    isin: isin,
    stueckkurs: lastPrice,
    anzahl: anzahlAktien,
    datum: date,
  };
  const belegDatenVerkauf = {
    art: "wertpapiereVerkauf",
    bezeichnung: agName,
    isin: isin,
    stueckkurs: verkaufskurs,
    anzahl: anzahlAktien,
    datum: verkaufsDatum,
  };

  const bep = AKTIEN_BEPUNKTUNG.nachhaltig;
  aktienLetzteBepunktung = bep;
  aktienLetzteDaten = {
    art: "nachhaltig",
    firma: agName,
    kaeufer: kaeuferName,
    inhaberText,
    datum: formattedDate,
    verkaufsDatum: formattedVerkaufsDatum,
    anzahl: anzahlAktien,
    kaufkurs: lastPrice,
    verkaufskurs,
    kurswertKauf: aktienAnzeigeWert(kurswertKauf),
    spesenKauf: aktienAnzeigeWert(spesenKauf),
    banklastschrift: aktienAnzeigeWert(banklastschrift),
    kurswertVerkauf: aktienAnzeigeWert(kurswertVerkauf),
    spesenVerkauf: aktienAnzeigeWert(spesenVerkauf),
    bankgutschrift: aktienAnzeigeWert(bankgutschrift),
    differenz,
    differenzBetrag: aktienAnzeigeWert(differenzBetrag),
    imgURI: imgURI || "",
  };

  // --------------------------------------------------------------------------
  // Aufgabe
  // --------------------------------------------------------------------------
  let text = `<h2>Aufgabe</h2>`;
  text += `<p><strong>Fall:</strong> ${kaeuferName} entscheidet sich für eine nachhaltige Geldanlage. Am ${formattedDate} kauft ${kaeuferName} ${anzahlAktien} Aktien der „${agName}“. Die Spesen betragen 1 % vom Kurswert.</p>`;
  if (imgURI) {
    text += `<p><img src="${imgURI}" alt="Aktienkurs ${company.name}" style="max-width:90%;height:auto;"></p>`;
  }
  text += `<p style="margin:6px 0;"><strong>1.</strong> Beschreibe ein Merkmal einer nachhaltigen Geldanlage.</p>`;
  text += `<p style="margin:6px 0;"><strong>2.</strong> Bilde den Buchungssatz für den Kauf der Aktien.</p>`;
  text += `<p style="margin:6px 0;"><strong>3.</strong> Am ${formattedVerkaufsDatum} verkauft ${kaeuferName} die ${anzahlAktien} Aktien der „${agName}“ zu einem Kurs von ${formatBetrag(verkaufskurs)} €. Die Spesen betragen 1 % vom Kurswert. Berechne den Veräußerungserfolg und bilde den Buchungssatz.</p>`;
  text += `<p style="margin:6px 0;"><strong>4.</strong> ${inhaberText} möchte eine weitere, risikoärmere Anlagemöglichkeit. Notiere eine geeignete Geldanlageform für ${kaeuferName}.</p>`;

  // --------------------------------------------------------------------------
  // Lösung
  // --------------------------------------------------------------------------
  text += `<h2 class="loesung">Lösung</h2>`;
  text += aktienBepunktungTag(bep);

  text += `<h4>1. Merkmal einer nachhaltigen Geldanlage</h4>`;
  text += `<p>z. B.: Die Geldanlage zielt auf faire Arbeitsbedingungen im Unternehmen ab. Weitere Lösungen sind denkbar (z. B. Umweltschutz, soziale Verantwortung).</p>`;

  text += `<h4>2. Kauf der Aktien</h4>`;
  text += `<h4>Nebenrechnung</h4>`;
  text += `<table style="border-collapse: collapse;white-space:nowrap;width:400px;margin: 0 0">
            <tr>
                <td>Kurswert (${anzahlAktien} x ${formatBetrag(lastPrice)} €)</td>
                <td style="padding-left:6px;text-align:right;">${formatCurrency(kurswertKauf)}</td><td style="padding-left:6px;text-align:right;">100 %</td>
            </tr>
            <tr>
                <td>+ Spesen</td><td style="padding-left:6px;text-align:right;">${formatCurrency(spesenKauf)}</td><td style="padding-left:6px;text-align:right;">1 %</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= Banklastschrift</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${formatCurrency(banklastschrift)}</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">101 %</td>
            </tr>
        </table>
        <h4>Buchungssatz</h4>
        <table style="margin:0;white-space:nowrap;font-family:courier;min-width:540px;"><tbody>
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${WP}</td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${BK}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 160px;text-align: right" tabindex="1">${formatCurrency(banklastschrift)}</td>
            </tr></tbody></table>`;

  text += `<h4>3. Verkauf der Aktien</h4>`;
  text += `<h4>Nebenrechnung</h4>`;
  text += `<table style="border-collapse: collapse;white-space:nowrap;width:400px;margin: 0 0">
            <tr>
                <td>Kurswert (${anzahlAktien} x ${formatBetrag(verkaufskurs)} €)</td>
                <td style="padding-left:6px;text-align:right;">${formatCurrency(kurswertVerkauf)}</td><td style="padding-left:6px;text-align:right;">100 %</td>
            </tr>
            <tr>
                <td>- Spesen</td><td style="padding-left:6px;text-align:right;">${formatCurrency(spesenVerkauf)}</td><td style="padding-left:6px;text-align:right;">1 %</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= Bankgutschrift</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${formatCurrency(bankgutschrift)}</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">99 %</td>
            </tr>
        </table>
        ${aktienErfolgsrechnungHtml(formatCurrency(bankgutschrift), formatCurrency(banklastschrift), differenz, formatCurrency(differenzBetrag))}
        <h4>Buchungssatz</h4>
        <table style="margin:0;white-space:nowrap;font-family:courier;min-width:660px;"><tbody>
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${BK}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${formatCurrency(bankgutschrift)}</td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${WP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${formatCurrency(banklastschrift)}</td>
            </tr>`;
  if (differenz > 0) {
    text += `
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${VAWP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${formatCurrency(differenzBetrag)}</td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1"></td>
            </tr></tbody></table>`;
  } else if (differenz < 0) {
    text += `
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1"></td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${EAWP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${formatCurrency(differenzBetrag)}</td>
            </tr></tbody></table>`;
  } else {
    text += `
            </tbody></table>`;
  }

  text += `<h4>4. Risikoärmere Anlagemöglichkeit</h4>`;
  text += `<p>z. B.: Kauf einer Immobilie. Andere Lösungen sind denkbar (z. B. Festgeld, Sparbrief, Tagesgeld).</p>`;

  // --------------------------------------------------------------------------
  // Ausgabe / Editor / Beleg-Buttons
  // --------------------------------------------------------------------------
  const dynamicTextElement = document.getElementById("Container");
  if (window.JoditEditor && dynamicTextElement._jodit) {
    window.JoditEditor.setContent(dynamicTextElement, text);
  } else {
    dynamicTextElement.innerHTML = text;
  }

  const buttonColumn = document.getElementById("aktien-button-column");
  if (buttonColumn) {
    buttonColumn.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:16px;">' +
      aktienErstelleBelegButton(belegDatenKauf) +
      aktienErstelleBelegButton(belegDatenVerkauf) +
      "</div>";
  }

  if (window.JoditEditor && !dynamicTextElement._jodit) {
    dynamicTextElement.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(dynamicTextElement);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }
}

/**
 * Implements insertDynamicText.
 *
 * @param {any} date
 * @param {any} company
 * @param {any} lastPrice
 * @param {any} chartData
 * @param {any} imgURI
 * @returns {unknown}
 */
function insertDynamicText(date, company, lastPrice, chartData, imgURI) {
  aktienLetzteDaten = null;
  // Formatierung des Datums ins deutsche Format
  date.setDate(date.getDate() - 1);
  let formattedDate = date.toLocaleDateString("de-DE");

  // Source-derived values; review when the underlying legal basis changes.
  const kaeuferSelect = document.getElementById("aktienKaeufer");
  const kaeuferName = kaeuferSelect?.value || "[Unternehmen]";

  // Source-derived values; review when the underlying legal basis changes.
  if (wertpapiereArtInput.value === "dividende") {
    insertDividendenText(date, company, formattedDate, kaeuferName);
    return;
  }

  if (wertpapiereArtInput.value === "nachhaltig") {
    insertNachhaltigeGeldanlageText(
      date,
      company,
      formattedDate,
      kaeuferName,
      lastPrice,
      imgURI || "",
    );
    return;
  }

  // Berechnung der Anzahl der Aktien (Zufallswert zwischen 100 und 1000, in 10er-Schritten)
  let anzahlAktien =
    Math.floor((Math.random() * (1000 - 100 + 1)) / 10) * 10 + 100;

  // Berechnung der Spesen (1 % vom Kurswert)
  let kurswert = anzahlAktien * lastPrice;
  let spesen = kurswert * 0.01;
  let banklastschrift = kurswert + spesen;
  let bankgutschrift = kurswert - spesen;
  const abweichungKurswertKauf = generateRandomStep();
  let banklastschriftAlt =
    bankgutschrift + abweichungKurswertKauf * bankgutschrift;
  let differenzKurswert = banklastschriftAlt - bankgutschrift;
  let differenzKurswert_betrag = Math.abs(differenzKurswert);

  // ISIN generieren
  const isin = generiereISIN();

  // Source-derived values; review when the underlying legal basis changes.
  const belegDaten = {
    art: wertpapiereArtInput.value,
    bezeichnung: `${company.name} ${company.rechtsform}`,
    isin: isin,
    stueckkurs: lastPrice,
    anzahl: anzahlAktien,
    datum: date,
  };

  aktienLetzteDaten = {
    art: wertpapiereArtInput.value,
    firma: `${company.name} ${company.rechtsform}`.trim(),
    kaeufer: kaeuferName,
    datum: formattedDate,
    anzahl: anzahlAktien,
    stueckkurs: lastPrice,
    isin,
    imgURI: imgURI || "",
    kurswert: aktienAnzeigeWert(kurswert),
    spesen: aktienAnzeigeWert(spesen),
    banklastschrift: aktienAnzeigeWert(banklastschrift),
    bankgutschrift: aktienAnzeigeWert(bankgutschrift),
    banklastschriftAlt: aktienAnzeigeWert(banklastschriftAlt),
    differenz: differenzKurswert,
    differenzBetrag: aktienAnzeigeWert(differenzKurswert_betrag),
  };

  // Source-derived values; review when the underlying legal basis changes.
  banklastschriftAlt = formatCurrency(banklastschriftAlt);
  kurswert = formatCurrency(kurswert);
  spesen = formatCurrency(spesen);
  banklastschrift = formatCurrency(banklastschrift);
  bankgutschrift = formatCurrency(bankgutschrift);
  differenzKurswert_betrag = formatCurrency(differenzKurswert_betrag);

  // Bepunktung passend zur gewählten Art (Anzeige und Export)
  aktienLetzteBepunktung =
    wertpapiereArtInput.value === "wertpapiereKauf"
      ? AKTIEN_BEPUNKTUNG.kauf
      : AKTIEN_BEPUNKTUNG.verkauf;

  // Text erstellen
  let text;
  if (wertpapiereArtInput.value === "wertpapiereKauf") {
    text = `
                <h2>Aufgabe</h2>
        Am ${formattedDate} kauft ${kaeuferName} ${anzahlAktien} Aktien der „${company.name} ${company.rechtsform}".
Die Spesen betragen 1 % vom Kurswert.<br><br>
${aktienArbeitsauftragHtml(
  "Berechne den Kurswert und die Banklastschrift und bilde den Buchungssatz.",
)}
${imgURI ? `<p><img src="${imgURI}" alt="Aktienkurs ${company.name}" style="max-width:90%;height:auto;"></p>` : ""}
<h2 class="loesung">Lösung</h2>
${aktienBepunktungTag(AKTIEN_BEPUNKTUNG.kauf)}
           <h4>Nebenrechnung</h4>
         <table style="border-collapse: collapse;white-space:nowrap;width:400px;margin: 0 0">
            <tr>
                <td>Kurswert (${anzahlAktien} x ${lastPrice},00 €)</td>
                <td style="padding-left:6px;text-align:right;">${kurswert}</td><td style="padding-left:6px;text-align:right;">100 %</td>
            </tr>
            <tr>
                <td>+ Spesen</td><td style="padding-left:6px;text-align:right;">${spesen}</td><td style="padding-left:6px;text-align:right;">1 %</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= Banklastschrift</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${banklastschrift}</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">101 %</td>
            </tr>
        </table>
        <h4>Buchungssatz</h4>
        <table style="margin:0;white-space:nowrap;font-family:courier;min-width:540px;"><tbody>
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${WP}</td>
            <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${BK}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 160px;text-align: right" tabindex="1">${banklastschrift}</td>
            </tr></tbody></table>
    `;
  } else {
    text = `
                <h2>Aufgabe</h2>
        Am ${formattedDate} verkauft ${kaeuferName} ${anzahlAktien} Aktien der „${company.name} ${company.rechtsform}".
       Die Spesen betragen 1 % vom Kurswert. Die Banklastschrift beim Kauf betrug ${banklastschriftAlt}.<br><br>
${aktienArbeitsauftragHtml(
  "Berechne den Kurswert und die Bankgutschrift und bilde den Buchungssatz.",
)}
${imgURI ? `<p><img src="${imgURI}" alt="Aktienkurs ${company.name}" style="max-width:90%;height:auto;"></p>` : ""}
        <h2 class="loesung">Lösung</h2>
${aktienBepunktungTag(AKTIEN_BEPUNKTUNG.verkauf)}
           <h4>Nebenrechnung</h4>
         <table style="border-collapse: collapse;white-space:nowrap;width:400px;margin: 0 0">
            <tr>
                <td>Kurswert (${anzahlAktien} x ${lastPrice},00 €)</td>
                <td style="padding-left:6px;text-align:right;">${kurswert}</td><td style="padding-left:6px;text-align:right;">100 %</td>
            </tr>
            <tr>
                <td>- Spesen</td><td style="padding-left:6px;text-align:right;">${spesen}</td><td style="padding-left:6px;text-align:right;">1 %</td>
            </tr>
            <tr>
                <td style="border-top: solid 1px #ccc">= Bankgutschrift</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">${bankgutschrift}</td><td style="border-top: solid 1px #ccc;padding-left:6px;text-align:right;">99 %</td>
            </tr>
        </table>
        ${aktienErfolgsrechnungHtml(bankgutschrift, banklastschriftAlt, differenzKurswert, differenzKurswert_betrag)}
        <h4>Buchungssatz</h4>
        <table style="margin:0;white-space:nowrap;font-family:courier;min-width:660px;"><tbody>
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${BK}</td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${bankgutschrift}</td>
                       <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${WP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${banklastschriftAlt}</td>
            </tr>
              `;
    if (differenzKurswert < 0) {
      text += `
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1"></td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1"></td>
                       <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1"></td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${EAWP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${differenzKurswert_betrag}</td>
            </tr></tbody></table>
           
    `;
    } else {
      text += `
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${VAWP}</td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${differenzKurswert_betrag}</td>
                       <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1"></td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1"></td>
            </tr></tbody></table>
`;
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // ersten Adopt nur noch die ausgeblendete Alt-Kopie).
  const dynamicTextElement = document.getElementById("Container");
  if (window.JoditEditor && dynamicTextElement._jodit) {
    window.JoditEditor.setContent(dynamicTextElement, text);
  } else {
    dynamicTextElement.innerHTML = text;
  }

  // Button-Column aktualisieren
  const buttonColumn = document.getElementById("aktien-button-column");
  if (buttonColumn) {
    buttonColumn.innerHTML = aktienErstelleBelegButton(belegDaten);
  } else {
    console.warn("aktien-button-column nicht gefunden");
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // (entspricht dem Muster aus lb8-2-bestellmenge).
  if (window.JoditEditor && !dynamicTextElement._jodit) {
    dynamicTextElement.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(dynamicTextElement);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }
}

// Source-derived values; review when the underlying legal basis changes.
let clipboardaktien = new ClipboardJS("#aktienOfficeButton");

clipboardaktien.on("success", function (e) {
  console.log("Die Tabelle wurde in die Zwischenablage kopiert.");
  zeigeModal("Die Tabelle wurde in die Zwischenablage kopiert.");
});

clipboardaktien.on("error", function (e) {
  console.error("Fehler beim Kopieren der Tabelle: ", e.action);
  zeigeModal("Fehler beim Kopieren der Tabelle.");
});

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  // Source-derived values; review when the underlying legal basis changes.
  const yearInput = document.getElementById("year");
  if (yearInput) {
    yearInput.value = new Date().getFullYear();
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillKaeuferDropdown();
    autoSelectMyCompany();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillKaeuferDropdown();
        autoSelectMyCompany();
      },
      { once: true },
    );
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    populateDropdown();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        populateDropdown();
      },
      { once: true },
    );
  }
});

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  // Finde alle Dropdowns mit class="meinUnternehmen"
  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    // Suche nach der passenden Option
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      // Trigger change event falls andere Scripts darauf reagieren
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

// (Auto-Select und Chart-Update erfolgen jetzt event-basiert: autoSelectMyCompany()
// Source-derived values; review when the underlying legal basis changes.

/**
 * Liest den aktuellen Container-Inhalt und trennt Aufgabe und Lösung am
 * Element mit der Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function aktienLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Implements aktienZurSammlung.
 *
 * @returns {unknown}
 */
async function aktienZurSammlung() {
  const inhalt = aktienLeseInhalt();
  if (!inhalt) {
    zeigeModal("Keine Aufgabe vorhanden.");
    return;
  }
  const { aufgabeHtml, loesungHtml } = inhalt;
  const res = await Collection.showCollectDialog({
    defaultTitle: "Aktienaufgabe",
    hasSolution: !!loesungHtml,
  });
  if (!res) return;
  try {
    await Collection.collectItem({
      collectionId: res.collectionId,
      type: "grafik",
      title: res.title,
      content: aufgabeHtml,
      thumbnail: "",
      solutionContent: res.includeSolution ? loesungHtml || null : null,
    });
    zeigeModal("Zur Sammlung hinzugefügt.");
  } catch (e) {
    if (e && e.message === "MAX_ITEMS") zeigeModal("Sammlung voll (max. 25).");
    else {
      console.error(e);
      zeigeModal("Fehler beim Hinzufügen.");
    }
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_AKTIEN_PRAEFIX = "9.4-01#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_AKTIEN_TITELENDE = "meinBwR-Aktienkurs-KI";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function aktienIdBasis() {
  const SCHLUESSEL = "moodleAktienLetzteIdSekunde";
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
 * Ermittelt die Bepunktung der aktuell angezeigten Aufgabe. Maßgeblich ist die
 * zuletzt erzeugte Art; fehlt sie (z. B. nach einem Neuladen), wird sie aus
 * Aufgaben- und Lösungstext abgeleitet.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @returns {{punkte: number, posten: Array<Object>, bewertung: string}}
 *   Bepunktung.
 */
function aktienErkenneBepunktung(inhalt) {
  if (aktienLetzteBepunktung) return aktienLetzteBepunktung;
  const text = `${inhalt.aufgabeHtml || ""} ${
    inhalt.loesungHtml || ""
  }`.toLowerCase();
  if (
    text.indexOf("nachhaltige geldanlage") >= 0 ||
    text.indexOf("merkmal einer nachhaltigen") >= 0
  ) {
    return AKTIEN_BEPUNKTUNG.nachhaltig;
  }
  if (text.indexOf("dividende") >= 0) {
    // Nebenrechnung nur bei Variante 1 (Stückdividende vorgegeben)
    return text.indexOf("stückdividende") >= 0
      ? AKTIEN_BEPUNKTUNG.dividende
      : AKTIEN_BEPUNKTUNG.dividendeOhne;
  }
  if (text.indexOf("verkauft") >= 0) return AKTIEN_BEPUNKTUNG.verkauf;
  return AKTIEN_BEPUNKTUNG.kauf;
}

/**
 * Baut den Fragetext (Aufgabenstellung inkl. Diagramm) für den Export.
 *
 * @param {{aufgabeHtml: string}} inhalt Container-Inhalt.
 * @returns {string} HTML des Fragetexts.
 */
function aktienBaueKiFrageHtml(inhalt) {
  const html = String(inhalt.aufgabeHtml || "").trim();
  if (html) return html;
  return "<p><strong>Arbeitsauftrag:</strong> Bilde den Buchungssatz.</p>";
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {{bewertung: string}} bep Bepunktung der Aufgabe.
 * @returns {string} HTML der Lösung.
 */
function aktienBaueKiGraderHtml(inhalt, bep) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(/<h2[^>]*>\s*Lösung\s*<\/h2>/i, "<h3>Lösung</h3>");
  html += `<p><strong>Bewertung:</strong> ${bep.bewertung}</p>`;
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {{punkte: number, posten: Array<Object>, bewertung: string}} bep
 *   Bepunktung der Aufgabe.
 * @returns {string} Bepunktungsschema.
 */
function aktienErstelleKiMarkscheme(inhalt, bep) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  if (bep === AKTIEN_BEPUNKTUNG.nachhaltig) {
    return aktienErstelleKiMarkschemeNachhaltig(inhalt, bep);
  }

  let ms = "AKTIEN – BUCHUNGSSATZ MIT NEBENRECHNUNG\n";
  ms += `Für die Aufgabe gibt es insgesamt ${aktienPunkteText(bep.punkte)}: ${aktienPostenText(bep)}.\n\n`;

  const quelltext = `${inhalt.aufgabeHtml || ""} ${
    inhalt.loesungHtml || ""
  }`;
  const konten = [WP, BK, DDE, EAWP, VAWP]
    .filter((k) => k && quelltext.indexOf(k) >= 0)
    .map((k) => `${k} = ${kontoName(k)}`);
  if (konten.length) {
    ms += "VERWENDETE KONTEN\n" + konten.join("\n") + "\n\n";
  }

  ms += "AUFGABE 1\n";
  ms += "Aufgabenstellung:\n" + frageText + "\n\n";
  ms += "Musterlösung:\n" + loesungText + "\n\n";
  ms += "Bewertung: " + bep.bewertung + "\n";
  ms += "Die Bewertungsposten werden je Aufgabe nur einmal vergeben.\n\n";
  ms += `GESAMT: ${aktienPunkteText(bep.punkte)} (1 Aufgabe)\n\n`;

  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Konten gelten nur als richtig, wenn sie auf der richtigen Seite stehen\n";
  ms += "  (links von „an“ = Soll, rechts von „an“ = Haben).\n";
  ms += "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n";
  ms += "  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n";
  ms += "  sind kein Fehler.\n";
  ms += "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n";
  ms += "  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das Klartext-Bepunktungsschema für die Aufgabe „Nachhaltige Geldanlage“
 * mit vier Teilaufgaben.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {{punkte: number, posten: Array<Object>, bewertung: string}} bep
 *   Bepunktung der Aufgabe.
 * @returns {string} Bepunktungsschema.
 */
function aktienErstelleKiMarkschemeNachhaltig(inhalt, bep) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");

  let ms = "NACHHALTIGE GELDANLAGE – AKTIENKAUF, AKTIENVERKAUF UND THEORIE\n";
  ms += `Für die Aufgabe gibt es insgesamt ${aktienPunkteText(bep.punkte)} in 4 Aufgaben.\n\n`;

  ms += "PUNKTE JE AUFGABE\n";
  ms += "Aufgabe 1: 1 Punkt – Merkmal einer nachhaltigen Geldanlage beschreiben\n";
  ms += "Aufgabe 2: 4 Punkte – Kurswert (1 P), Banklastschrift (1 P), Buchungssatz (2 P)\n";
  ms += "Aufgabe 3: 5 Punkte – Kurswert (1 P), Bankgutschrift (1 P), Buchungssatz (3 P)\n";
  ms += "Aufgabe 4: 1 Punkt – risikoärmere Anlagemöglichkeit nennen\n\n";

  const quelltext = `${inhalt.aufgabeHtml || ""} ${
    inhalt.loesungHtml || ""
  }`;
  const konten = [WP, BK, DDE, EAWP, VAWP]
    .filter((k) => k && quelltext.indexOf(k) >= 0)
    .map((k) => `${k} = ${kontoName(k)}`);
  if (konten.length) {
    ms += "VERWENDETE KONTEN\n" + konten.join("\n") + "\n\n";
  }

  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";

  ms += "BEWERTUNG\n";
  ms +=
    "- Aufgabe 1: 1 Punkt für ein fachlich passendes Merkmal einer nachhaltigen\n" +
    "  Geldanlage (z. B. faire Arbeitsbedingungen, Umweltschutz, soziale\n" +
    "  Verantwortung). Sinngemäß richtige Formulierungen und andere passende\n" +
    "  Merkmale sind zulässig.\n";
  ms +=
    "- Aufgabe 2: 1 P für den Kurswert (150 × Stückkurs), 1 P für die\n" +
    "  Banklastschrift (Kurswert + 1 % Spesen), 2 P für den Buchungssatz\n" +
    "  (1 P Sollkonto, 1 P Habenkonto).\n";
  ms +=
    "- Aufgabe 3: 1 P für den Kurswert (150 × Verkaufskurs), 1 P für die\n" +
    "  Bankgutschrift (Kurswert − 1 % Spesen), 3 P für den Buchungssatz\n" +
    "  (je 1 P für Bank, Wertpapiere und Erfolgskonto).\n";
  ms +=
    "- Aufgabe 4: 1 Punkt für eine geeignete risikoärmere Anlagemöglichkeit\n" +
    "  (z. B. Kauf einer Immobilie, Festgeld, Sparbrief, Tagesgeld). Andere\n" +
    "  passende Lösungen sind zulässig.\n";
  ms +=
    "- Die Bewertungsposten werden je Aufgabe nur einmal vergeben.\n\n";

  ms += `GESAMT: ${aktienPunkteText(bep.punkte)} (4 Aufgaben)\n\n`;

  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Konten gelten nur als richtig, wenn sie auf der richtigen Seite stehen\n";
  ms += "  (links von „an“ = Soll, rechts von „an“ = Haben).\n";
  ms += "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n";
  ms += "  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n";
  ms += "  sind kein Fehler.\n";
  ms += "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n";
  ms += "  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {{punkte: number, posten: Array<Object>, bewertung: string}} [bep]
 *   Bepunktung der aktuellen Aufgabe.
 * @returns {string} Prompt-Text.
 */
function aktienErstelleKiPrompt(bep) {
  if (bep === AKTIEN_BEPUNKTUNG.nachhaltig) {
    return MoodleAiText.basisPrompt(4, {
      typen: ["theorie", "buchen", "rechnen"],
      bereich:
        "Nachhaltige Geldanlage, Aktienkauf und Aktienverkauf (Buchungssätze mit Spesen)",
      fehlerRegel:
        "- Bei Fehlern immer die richtige Lösung nennen; bei Buchungssätzen zusätzlich\n  das richtige Konto und die richtige Seite (Soll/Haben) nennen.",
    });
  }
  return MoodleAiText.basisPrompt(1, {
    typen: ["buchen", "rechnen"],
    bereich:
      "Aktienkauf und Aktienverkauf sowie Dividendengutschriften (Buchungssätze mit Spesen)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Buchungssatz, das richtige Konto und die\n  richtige Seite (Soll/Haben) nennen.",
  });
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {{punkte: number, posten: Array<Object>, bewertung: string}} bep
 *   Bepunktung der Aufgabe.
 * @returns {string} Vollständiges Quiz-XML.
 */
function aktienBaueKiXml(inhalt, bep) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_AKTIEN_PRAEFIX}${aktienIdBasis()}${MOODLE_AKTIEN_TITELENDE}`,
    frageHtml: aktienBaueKiFrageHtml(inhalt),
    graderHtml: aktienBaueKiGraderHtml(inhalt, bep),
    aiprompt: aktienErstelleKiPrompt(bep),
    markscheme: aktienErstelleKiMarkscheme(inhalt, bep),
    punkte: bep.punkte,
    dateiPraefix: "aktienchart",
  });
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = aktienLeseInhalt();
  if (!inhalt || !String(inhalt.loesungHtml || "").trim()) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const bep = aktienErkenneBepunktung(inhalt);
  const xml = aktienBaueKiXml(inhalt, bep);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("aktienkurs-ki"));
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = aktienLeseInhalt();
  if (!inhalt || !String(inhalt.loesungHtml || "").trim()) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const bep = aktienErkenneBepunktung(inhalt);
  const text = MoodleAiText.promptText(
    aktienErstelleKiPrompt(bep),
    aktienErstelleKiMarkscheme(inhalt, bep),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe, Schema wie in der Lösung)
// ============================================================================

/**
 * Baut den Beleg für das Kursdiagramm.
 *
 * @param {string} imgURI Diagramm als Bild-URI.
 * @returns {Object|null} Beleg oder `null`, wenn kein Diagramm vorliegt.
 */
function aktienScormBeleg(imgURI) {
  if (!imgURI) return null;
  return { titel: "", art: "png", inhalt: imgURI };
}

/**
 * Baut die SCORM-Tabelle für den Aktienkauf (Nebenrechnung mit Spesen).
 *
 * @param {Object} opts Anzahl, Kurs, Beträge, Kennung und optionaler Beleg.
 * @returns {Object} Tabellen-Teil.
 */
function aktienScormKaufTabelle(opts) {
  const prefix = opts.idPrefix || "";
  const kursId = prefix + "kurswert";
  const spesenId = prefix + "spesen";
  const banklastschriftId = prefix + "banklastschrift";
  const teil = {
    typ: "tabelle",
    titel: opts.titel || "",
    text: opts.text || "",
    spalten: ["Betrag", "Satz"],
    zeilen: [
      {
        label: `Kurswert (${opts.anzahl} × ${formatBetrag(opts.kurs)} €)`,
        zellen: [
          { art: "betrag", wert: opts.kurswert, id: kursId },
          { art: "prozent", wert: 100, fest: true },
        ],
      },
      {
        label: "+ Spesen",
        zellen: [
          { art: "betrag", wert: opts.spesen, id: spesenId },
          { art: "prozent", wert: 1, fest: true },
        ],
      },
      {
        label: "= Banklastschrift",
        zellen: [
          {
            art: "betrag",
            wert: opts.banklastschrift,
            id: banklastschriftId,
          },
          { art: "prozent", wert: 101, fest: true },
        ],
      },
    ],
    schritte: [
      { felder: [kursId] },
      { felder: [banklastschriftId] },
    ],
  };
  const beleg = aktienScormBeleg(opts.imgURI);
  if (beleg) teil.beleg = beleg;
  return teil;
}

/**
 * Baut die SCORM-Tabelle für den Aktienverkauf (Nebenrechnung mit Spesen).
 *
 * @param {Object} opts Anzahl, Kurs, Beträge, Kennung und optionaler Beleg.
 * @returns {Object} Tabellen-Teil.
 */
function aktienScormVerkaufTabelle(opts) {
  const prefix = opts.idPrefix || "";
  const kursId = prefix + "kurswert";
  const spesenId = prefix + "spesen";
  const bankgutschriftId = prefix + "bankgutschrift";
  const teil = {
    typ: "tabelle",
    titel: opts.titel || "",
    text: opts.text || "",
    spalten: ["Betrag", "Satz"],
    zeilen: [
      {
        label: `Kurswert (${opts.anzahl} × ${formatBetrag(opts.kurs)} €)`,
        zellen: [
          { art: "betrag", wert: opts.kurswert, id: kursId },
          { art: "prozent", wert: 100, fest: true },
        ],
      },
      {
        label: "− Spesen",
        zellen: [
          { art: "betrag", wert: opts.spesen, id: spesenId },
          { art: "prozent", wert: 1, fest: true },
        ],
      },
      {
        label: "= Bankgutschrift",
        zellen: [
          {
            art: "betrag",
            wert: opts.bankgutschrift,
            id: bankgutschriftId,
          },
          { art: "prozent", wert: 99, fest: true },
        ],
      },
    ],
    schritte: [
      { felder: [kursId] },
      { felder: [bankgutschriftId] },
    ],
  };
  const beleg = aktienScormBeleg(opts.imgURI);
  if (beleg) teil.beleg = beleg;
  return teil;
}

/**
 * Baut den SCORM-Fall für den Aktienkauf.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function aktienScormFallKauf(daten) {
  return {
    text:
      `Am ${daten.datum} kauft ${daten.kaeufer} ${daten.anzahl} Aktien der „${daten.firma}“. ` +
      "Die Spesen betragen 1 % vom Kurswert. Der Stückkurs ist dem Kursdiagramm " +
      "zu entnehmen.\n\nArbeitsauftrag: Berechne den Kurswert und die " +
      "Banklastschrift und bilde den Buchungssatz.",
    teile: [
      aktienScormKaufTabelle({
        anzahl: daten.anzahl,
        kurs: daten.stueckkurs,
        kurswert: daten.kurswert,
        spesen: daten.spesen,
        banklastschrift: daten.banklastschrift,
        idPrefix: "",
        text: "",
        imgURI: daten.imgURI,
      }),
      {
        typ: "buchungssatz",
        titel: "Buchungssatz",
        text: "",
        soll: [{ konto: WP, betrag: daten.banklastschrift }],
        haben: [{ konto: BK, betrag: daten.banklastschrift }],
        punkte: 2,
      },
    ],
    loesungHtml: `<p>Kurswert ${formatCurrency(daten.kurswert)} + 1 % Spesen ${formatCurrency(daten.spesen)} = Banklastschrift ${formatCurrency(daten.banklastschrift)}.</p>`,
  };
}

/**
 * Baut den SCORM-Fall für den Aktienverkauf.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function aktienScormFallVerkauf(daten) {
  const soll = [{ konto: BK, betrag: daten.bankgutschrift }];
  const haben = [{ konto: WP, betrag: daten.banklastschriftAlt }];
  if (daten.differenz < 0) {
    haben.push({ konto: EAWP, betrag: daten.differenzBetrag });
  } else {
    soll.push({ konto: VAWP, betrag: daten.differenzBetrag });
  }
  const erfolg = daten.differenz < 0 ? "Kursgewinn" : "Kursverlust";
  return {
    text:
      `Am ${daten.datum} verkauft ${daten.kaeufer} ${daten.anzahl} Aktien der „${daten.firma}“. ` +
      "Die Spesen betragen 1 % vom Kurswert. Die Banklastschrift beim Kauf betrug " +
      `${formatCurrency(daten.banklastschriftAlt)}. Der Stückkurs ist dem ` +
      "Kursdiagramm zu entnehmen.\n\nArbeitsauftrag: Berechne den Kurswert und " +
      "die Bankgutschrift und bilde den Buchungssatz.",
    teile: [
      aktienScormVerkaufTabelle({
        anzahl: daten.anzahl,
        kurs: daten.stueckkurs,
        kurswert: daten.kurswert,
        spesen: daten.spesen,
        bankgutschrift: daten.bankgutschrift,
        idPrefix: "",
        text: "",
        imgURI: daten.imgURI,
      }),
      {
        typ: "buchungssatz",
        titel: "Buchungssatz",
        text: "",
        soll,
        haben,
        punkte: 3,
      },
    ],
    loesungHtml: `<p>Bankgutschrift ${formatCurrency(daten.bankgutschrift)} und Buchwert (Banklastschrift beim Kauf) ${formatCurrency(daten.banklastschriftAlt)} ergeben einen ${erfolg} von ${formatCurrency(daten.differenzBetrag)}.</p>`,
  };
}

/**
 * Baut den SCORM-Fall für die Dividendengutschrift.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function aktienScormFallDividende(daten) {
  const buchungssatz = {
    typ: "buchungssatz",
    titel: "Buchungssatz",
    text: "",
    soll: [{ konto: BK, betrag: daten.gesamt }],
    haben: [{ konto: DDE, betrag: daten.gesamt }],
    punkte: 2,
  };
  if (daten.variante === 1) {
    return {
      text:
        `Am ${daten.datum} hat ${daten.kaeufer} im Rahmen der Gewinnausschüttung der „${daten.firma}“ ` +
        `eine Stückdividende über ${formatBetrag(daten.stueck)} € für ${daten.anzahl} ${daten.firma} Aktien ` +
        "per Bankgutschrift erhalten.\n\nArbeitsauftrag: Berechne die " +
        "Gesamtdividende und bilde den entsprechenden Buchungssatz.",
      teile: [
        {
          typ: "tabelle",
          titel: "",
          text: "",
          spalten: [],
          zeilen: [
            {
              label: "Stückdividende je Aktie",
              zellen: [{ art: "betrag", wert: daten.stueck, fest: true }],
            },
            {
              label: "× Anzahl Aktien",
              zellen: [
                {
                  art: "menge",
                  wert: daten.anzahl,
                  fest: true,
                  einheit: "Aktien",
                },
              ],
            },
            {
              label: "= Gesamtdividende",
              zellen: [
                { art: "betrag", wert: daten.gesamt, id: "gesamtdividende" },
              ],
            },
          ],
          schritte: [{ felder: ["gesamtdividende"] }],
        },
        buchungssatz,
      ],
      loesungHtml: `<p>Gesamtdividende: ${daten.anzahl} × ${formatBetrag(daten.stueck)} € = ${formatCurrency(daten.gesamt)}.</p>`,
    };
  }
  return {
    text:
      "Laut Kontoauszug erhalten wir eine Gesamtdividende in Höhe von " +
      `${formatCurrency(daten.gesamt)} für ${daten.anzahl} ${daten.firma} Aktien ` +
      "auf dem Bankkonto gutgeschrieben.\n\nArbeitsauftrag: Bilde den " +
      "entsprechenden Buchungssatz.",
    teile: [buchungssatz],
    loesungHtml:
      "<p>Die Dividende wird als Ertrag gebucht: " +
      `${BK} an ${DDE}.</p>`,
  };
}

/**
 * Baut den SCORM-Fall für die nachhaltige Geldanlage mit vier Teilaufgaben.
 *
 * @param {Object} daten Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function aktienScormFallNachhaltig(daten) {
  const sollVerkauf = [{ konto: BK, betrag: daten.bankgutschrift }];
  const habenVerkauf = [{ konto: WP, betrag: daten.banklastschrift }];
  if (daten.differenz < 0) {
    habenVerkauf.push({ konto: EAWP, betrag: daten.differenzBetrag });
  } else {
    sollVerkauf.push({ konto: VAWP, betrag: daten.differenzBetrag });
  }
  const erfolg = daten.differenz < 0 ? "Kursgewinn" : "Kursverlust";
  return {
    text:
      `Fall: ${daten.kaeufer} entscheidet sich für eine nachhaltige Geldanlage. ` +
      `Am ${daten.datum} kauft ${daten.kaeufer} ${daten.anzahl} Aktien der „${daten.firma}“. ` +
      "Die Spesen betragen 1 % vom Kurswert. Der Kaufkurs ist dem " +
      "Kursdiagramm zu entnehmen.\n\nBearbeite die Aufgaben 1 bis 4.",
    teile: [
      {
        typ: "auswahl",
        titel: "Aufgabe 1: Merkmal einer nachhaltigen Geldanlage",
        text: "Welche Aussage beschreibt ein Merkmal einer nachhaltigen Geldanlage?",
        label: "Merkmal einer nachhaltigen Geldanlage",
        optionen: [
          "Die Geldanlage berücksichtigt Umwelt- und Sozialkriterien, z. B. faire Arbeitsbedingungen.",
          "Bei der Geldanlage zählt ausschließlich die höchstmögliche kurzfristige Rendite.",
          "Die Geldanlage ist nur auf spekulative Gewinne innerhalb weniger Tage ausgerichtet.",
          "Ökologische und soziale Kriterien spielen bei der Auswahl keine Rolle.",
        ],
        richtig: 0,
        punkte: 1,
      },
      aktienScormKaufTabelle({
        anzahl: daten.anzahl,
        kurs: daten.kaufkurs,
        kurswert: daten.kurswertKauf,
        spesen: daten.spesenKauf,
        banklastschrift: daten.banklastschrift,
        idPrefix: "kauf_",
        titel: "Aufgabe 2: Kauf der Aktien",
        text:
          "Berechne den Kurswert und die Banklastschrift (Spesen 1 %). " +
          "Der Kaufkurs ist dem Kursdiagramm zu entnehmen.",
        imgURI: daten.imgURI,
      }),
      {
        typ: "buchungssatz",
        titel: "Aufgabe 2: Buchungssatz",
        text: "Bilde den Buchungssatz für den Kauf der Aktien.",
        soll: [{ konto: WP, betrag: daten.banklastschrift }],
        haben: [{ konto: BK, betrag: daten.banklastschrift }],
        punkte: 2,
      },
      aktienScormVerkaufTabelle({
        anzahl: daten.anzahl,
        kurs: daten.verkaufskurs,
        kurswert: daten.kurswertVerkauf,
        spesen: daten.spesenVerkauf,
        bankgutschrift: daten.bankgutschrift,
        idPrefix: "verkauf_",
        titel: "Aufgabe 3: Verkauf der Aktien",
        text:
          `Am ${daten.verkaufsDatum} verkauft ${daten.kaeufer} die ${daten.anzahl} Aktien der „${daten.firma}“ ` +
          `zu einem Kurs von ${formatBetrag(daten.verkaufskurs)} €. Die Spesen betragen 1 % vom Kurswert. ` +
          "Berechne Kurswert und Bankgutschrift und ermittle den Veräußerungserfolg.",
        imgURI: "",
      }),
      {
        typ: "buchungssatz",
        titel: "Aufgabe 3: Buchungssatz",
        text: "Bilde den Buchungssatz für den Verkauf der Aktien.",
        soll: sollVerkauf,
        haben: habenVerkauf,
        punkte: 3,
      },
      {
        typ: "auswahl",
        titel: "Aufgabe 4: Risikoärmere Anlagemöglichkeit",
        text:
          `${daten.inhaberText} möchte eine weitere, risikoärmere Anlagemöglichkeit. ` +
          "Welche Anlageform ist geeignet?",
        label: "Risikoärmere Anlagemöglichkeit",
        optionen: [
          "Kauf einer Immobilie",
          "Kauf weiterer Aktien eines Start-ups",
          "Kauf von Kryptowährungen",
          "Kauf von Optionsscheinen auf Aktien",
        ],
        richtig: 0,
        punkte: 1,
      },
    ],
    loesungHtml:
      "<p><strong>Aufgabe 1:</strong> z. B.: Die Geldanlage zielt auf faire Arbeitsbedingungen " +
      "im Unternehmen ab (auch Umweltschutz oder soziale Verantwortung sind passende Merkmale).</p>" +
      `<p><strong>Aufgabe 3:</strong> ${erfolg} von ${formatCurrency(daten.differenzBetrag)} ` +
      `(Bankgutschrift ${formatCurrency(daten.bankgutschrift)} gegenüber Buchwert ${formatCurrency(daten.banklastschrift)}).</p>` +
      "<p><strong>Aufgabe 4:</strong> z. B.: Kauf einer Immobilie (auch Festgeld, Sparbrief oder Tagesgeld sind denkbar).</p>",
  };
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormAktienkurs() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const daten = aktienLetzteDaten;
  if (!daten) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  let fall;
  let titel;
  if (daten.art === "wertpapiereKauf") {
    fall = aktienScormFallKauf(daten);
    titel = "Aktien – Kauf";
  } else if (daten.art === "wertpapiereVerkauf") {
    fall = aktienScormFallVerkauf(daten);
    titel = "Aktien – Verkauf";
  } else if (daten.art === "dividende") {
    fall = aktienScormFallDividende(daten);
    titel =
      daten.variante === 1
        ? "Aktien – Dividende"
        : "Aktien – Dividende (Buchungssatz)";
  } else if (daten.art === "nachhaltig") {
    fall = aktienScormFallNachhaltig(daten);
    titel = "Aktien – Nachhaltige Geldanlage";
  } else {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel,
    dateiPraefix: "aktienkurs",
    konten,
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormAktienkurs = exportiereScormAktienkurs;
