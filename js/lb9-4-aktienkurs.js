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
    agControls.style.display = isDividende ? "none" : "";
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
Bankgutschrift erhalten. Bilde den entsprechenden Buchungssatz.`;
  } else {
    text += `Laut Kontoauszug erhalten wir eine Gesamtdividende in Höhe von
${formatCurrency(gesamt)} für ${anzahl} ${agName} Aktien auf dem Bankkonto
gutgeschrieben. Bilde den entsprechenden Buchungssatz.`;
  }

  text += `<h2 class="loesung">Lösung</h2>`;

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

  // Source-derived values; review when the underlying legal basis changes.
  banklastschriftAlt = formatCurrency(banklastschriftAlt);
  kurswert = formatCurrency(kurswert);
  spesen = formatCurrency(spesen);
  banklastschrift = formatCurrency(banklastschrift);
  bankgutschrift = formatCurrency(bankgutschrift);
  differenzKurswert_betrag = formatCurrency(differenzKurswert_betrag);

  // Text erstellen
  let text;
  if (wertpapiereArtInput.value === "wertpapiereKauf") {
    text = `
                <h2>Aufgabe</h2>
        Am ${formattedDate} kauft ${kaeuferName} ${anzahlAktien} Aktien der „${company.name} ${company.rechtsform}".
Die Spesen betragen 1 % vom Kurswert. Bilde den Buchungssatz.<br><br>
${imgURI ? `<p><img src="${imgURI}" alt="Aktienkurs ${company.name}" style="max-width:90%;height:auto;"></p>` : ""}
<h2 class="loesung">Lösung</h2>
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
       Die Spesen betragen 1 % vom Kurswert. Die Banklastschrift beim Kauf betrug ${banklastschriftAlt}. Bilde den Buchungssatz.<br><br>
${imgURI ? `<p><img src="${imgURI}" alt="Aktienkurs ${company.name}" style="max-width:90%;height:auto;"></p>` : ""}
        <h2 class="loesung">Lösung</h2>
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
                       <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${EAWP}</td>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${differenzKurswert_betrag}</td>
            </tr></tbody></table>
           
    `;
    } else {
      text += `
            <tr>
            <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 150px;max-width: 150px" tabindex="1">${VAWP}</td>
             <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 160px;max-width: 140px;text-align: right" tabindex="1">${differenzKurswert_betrag}</td>
                       <td style="text-align: center;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;width: 80px" tabindex="1">an</td>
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
 * Implements aktienZurSammlung.
 *
 * @returns {unknown}
 */
async function aktienZurSammlung() {
  const container = document.getElementById("Container");
  if (!container) {
    zeigeModal("Keine Aufgabe vorhanden.");
    return;
  }
  // Source-derived values; review when the underlying legal basis changes.
  // Jodit-Adopt die ausgeblendete Ursprungs-Kopie).
  const html =
    window.JoditEditor && container._jodit
      ? window.JoditEditor.getHTML(container)
      : container.innerHTML;
  // DOM-basierte Trennung: loesung ueber class="loesung"
  let aufgabeHtml = html;
  let loesungHtml = "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(
      '<div id="root">' + html + "</div>",
      "text/html",
    );
    const root = doc.getElementById("root");
    const loesungEl = root ? root.querySelector(".loesung") : null;
    if (loesungEl) {
      // aufgabe = alles vor dem loesung-element (outerHTML)
      // Finde Position im Original-HTML
      const loesungOuter = loesungEl.outerHTML;
      const idx = html.indexOf(loesungOuter);
      if (idx >= 0) {
        aufgabeHtml = html.substring(0, idx);
        loesungHtml = html.substring(idx);
      } else {
        // Fallback: suche nach dem Textinhalt des loesung elements
        const txt = loesungEl.textContent.trim();
        const pos = html.indexOf(txt);
        if (pos >= 0) {
          const h2pos = html.lastIndexOf("<h2", pos);
          if (h2pos >= 0) {
            aufgabeHtml = html.substring(0, h2pos);
            loesungHtml = html.substring(h2pos);
          }
        }
      }
    }
  } catch (e) {
    console.warn("DOM-Parse fehlgeschlagen", e);
  }
  // Fallback: Textsuche
  if (!loesungHtml) {
    const low = html.toLowerCase();
    const pos = low.indexOf("lösung");
    if (pos >= 0) {
      const h2pos = html.lastIndexOf("<h2", pos);
      if (h2pos >= 0) {
        aufgabeHtml = html.substring(0, h2pos);
        loesungHtml = html.substring(h2pos);
      }
    }
  }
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
