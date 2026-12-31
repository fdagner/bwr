/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
let kunde = "<i>[Modellunternehmen]</i>";

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// Depreciation of fixed assets according to the AfA table (only MA and FP)
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements formatEuro.
 *
 * @param {any} val
 * @returns {unknown}
 */
function formatEuro(val) {
  return val.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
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
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";

    kundeSelect.appendChild(option);
  });

  console.log(`Dropdown befüllt mit ${sortedCompanies.length} Unternehmen`);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const MA = kontoLabel("0700"); // Maschinen & Anlagen
const FP = kontoLabel("0840"); // Fuhrpark
const VORST = kontoLabel("2600"); // Vorsteuer
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const ABSA = kontoLabel("6520"); // Abschreibungen auf Sachanlagen

const afaTabelle = {
  maschinen: [
    {
      bezeichnung: "Drehmaschine",
      nd: 13,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "⚙️",
    },
    {
      bezeichnung: "Fräsmaschine",
      nd: 13,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "⚙️",
    },
    {
      bezeichnung: "CNC-Maschine",
      nd: 13,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "🦾",
    },
    {
      bezeichnung: "Schweißmaschine",
      nd: 10,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "🔧",
    },
    {
      bezeichnung: "Kompressor",
      nd: 10,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "🔧",
    },
    {
      bezeichnung: "Förderanlage",
      nd: 13,
      kontoHaben: MA,
      kontoHabenKurz: getKonto("0700").abk,
      icon: "⚙️",
    },
  ],
  fuhrpark: [
    {
      bezeichnung: "LKW (7,5 t)",
      nd: 9,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚛",
    },
    {
      bezeichnung: "LKW (über 7,5 t)",
      nd: 9,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚛",
    },
    {
      bezeichnung: "Lieferwagen",
      nd: 6,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚚",
    },
    {
      bezeichnung: "PKW / Kombi",
      nd: 6,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚗",
    },
    {
      bezeichnung: "Transporter",
      nd: 6,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚐",
    },
    {
      bezeichnung: "Anhänger / Auflieger",
      nd: 10,
      kontoHaben: FP,
      kontoHabenKurz: getKonto("0840").abk,
      icon: "🚛",
    },
  ],
};

const kategorieKeys = ["maschinen", "fuhrpark"];

// Source-derived values; review when the underlying legal basis changes.
const akRanges = {
  maschinen: { min: 26000, max: 195000 },
  fuhrpark: { min: 18000, max: 108000 },
};

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
//
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements ggT.
 *
 * @param {any} a
 * @param {any} b
 * @returns {unknown}
 */
function ggT(a, b) {
  return b === 0 ? a : ggT(b, a % b);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements genAfAundAK.
 *
 * @param {any} nd
 * @param {any} range
 * @returns {unknown}
 */
function genAfAundAK(nd, range) {
  const minAK = range.min;
  const maxAK = range.max;

  // Source-derived values; review when the underlying legal basis changes.
  const moeglicheAfa = [
    5000, 6000, 7000, 7500, 8000, 8500, 9000, 9500, 10000, 11000, 12000, 12500,
    13000, 14000, 15000, 16000, 18000, 20000,
  ];

  // Source-derived values; review when the underlying legal basis changes.
  let afaBetrag = pick(moeglicheAfa);

  let ak = afaBetrag * nd;

  // Source-derived values; review when the underlying legal basis changes.
  while (ak < minAK || ak > maxAK) {
    if (ak < minAK) {
      afaBetrag += 500; // Source-derived values; review when the underlying legal basis changes.
    } else {
      afaBetrag -= 500;
    }
    ak = afaBetrag * nd;

    if (afaBetrag < 3000 || afaBetrag > 30000) {
      // Source-derived values; review when the underlying legal basis changes.
      ak = Math.round((minAK + maxAK) / 2 / 1000) * 1000;
      afaBetrag = Math.floor(ak / nd);
      break;
    }
  }

  return { ak, afaBetrag };
}

// ============================================================================
// AUFGABEN-SET
// ============================================================================

/**
 * Implements erstelleAufgabenSet.
 *
 * @param {any} anlage
 * @param {any} ak
 * @param {any} nd
 * @param {any} afaBetrag
 * @returns {unknown}
 */
function erstelleAufgabenSet(anlage, ak, nd, afaBetrag) {
  const letzteAfa = afaBetrag - 1; // Source-derived values; review when the underlying legal basis changes.
  const restVorLetztem = afaBetrag; // Rest vor dem letzten Jahr

  const kontoHaben = anlage.kontoHaben;
  const icon = anlage.icon;
  const prozent = parseFloat(((1 / nd) * 100).toFixed(2)).toLocaleString(
    "de-DE",
  );

  // Kauf-Buchungssatz bleibt gleich
  const kaufVorst = Math.round(((ak * UST_REGEL) / 100) * 100) / 100;
  const kaufBrutto = ak + kaufVorst;

  const fragen = [
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Erkläre den Begriff "lineare Abschreibung".`,
      punkte: 2,
      loesung: `Sachanlagen nutzen sich durch den Betrieb ab (Wertminderung). Die Abschreibung erfasst diesen Wertverlust als Aufwand in der Buchführung. Bei der <strong>linearen Abschreibung</strong> wird der Anschaffungspreis einer Sachanlage gleichmäßig auf alle Nutzungsjahre verteilt – in jedem Jahr wird exakt derselbe Betrag abgeschrieben.`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Bestimme aus dem Diagramm die Nutzungsdauer.`,
      punkte: 1,
      loesung: `Die Nutzungsdauer beträgt <span class="val">${nd} Jahre</span>.`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Lies die Anschaffungskosten aus dem Diagramm ab.`,
      punkte: 1,
      loesung: `Anschaffungskosten (AK): <span class="val">${formatEuro(ak)}</span>`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Berechne daraus den jährlichen Abschreibungsbetrag (Jahres-AfA) und den Abschreibungssatz. Berechne den Restbuchwert am Ende des ${nd - 1}. Nutzungsjahres.`,
      punkte: 2,
      loesung: `Jahres-AfA: <span class="val">${formatEuro(afaBetrag)} (${formatEuro(ak)} geteilt durch ${nd} Jahre Nutzungsdauer)</span><br>
Abschreibungssatz: <span class="val">${prozent}&nbsp;%</span><br>
Restbuchwert Ende Jahr ${nd - 1}:<br>
= AK − ${nd - 1} × Jahres-AfA<br>
= ${formatEuro(ak)} − ${nd - 1} × ${formatEuro(afaBetrag)}<br>
= <span class="val">${formatEuro(restVorLetztem)}</span>`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Erkläre die Bedeutung des Erinnerungswerts von 1&nbsp;€ am Ende der Nutzungsdauer!`,
      punkte: 2,
      loesung: `Am Ende der Nutzungsdauer bleibt ein symbolischer <strong>Erinnerungswert von 1,00&nbsp;€</strong>, falls das Anlagegut weiterhin im Betrieb genutzt wird. Im letzten Jahr werden daher nur ${formatEuro(letzteAfa)} statt ${formatEuro(afaBetrag)} abgeschrieben.`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Die Nutzungsdauer wurde aus der AfA-Tabelle entnommen. Was bedeutet „AfA"?`,
      punkte: 1,
      loesung: `AfA steht für „Absetzung für Abnutzung".`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Nenne alles, was allgemein zu den Anschaffungskosten gehört.`,
      punkte: 3,
      loesung: `Zu den <strong>Anschaffungskosten</strong> gehören:<br>
&nbsp;&nbsp;• Kaufpreis (Nettobetrag, ohne USt)<br>
&nbsp;&nbsp;+ Anschaffungsnebenkosten (z.&nbsp;B. Transport, Montage, Zölle, Fundamentarbeiten)<br>
&nbsp;&nbsp;− Anschaffungspreisminderungen (z.&nbsp;B. Rabatte, Skonti)`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Bilde den Buchungssatz für den Kauf der Sachanlage auf Ziel.`,
      punkte: 3,
      loesung: `
<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tr>
    <td style="border-width:0;min-width:160px;">${kontoHaben}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(ak)}</td>
    <td style="border-width:0;text-align:center;min-width:50px;"></td>
    <td style="border-width:0;min-width:90px;"></td>
    <td style="border-width:0;min-width:145px;"></td>
  </tr>
  <tr>
    <td style="border-width:0;">${VORST}</td>
    <td style="border-width:0;text-align:right;">${formatEuro(kaufVorst)}</td>
    <td style="border-width:0;text-align:center;">an</td>
    <td style="border-width:0;">${VE}</td>
    <td style="border-width:0;text-align:right;">${formatEuro(kaufBrutto)}</td>
  </tr>
</table>
Netto (AK): ${formatEuro(ak)} &nbsp;|&nbsp; Vorsteuer ${UST_REGEL}&nbsp;%: ${formatEuro(kaufVorst)} &nbsp;|&nbsp; Brutto: ${formatEuro(kaufBrutto)}`,
    },
    // Source-derived values; review when the underlying legal basis changes.
    {
      text: `Erstelle den Buchungssatz für die Abschreibung im 1.&nbsp;Nutzungsjahr.`,
      punkte: 2,
      loesung: `
<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
  <tr>
    <td style="border-width:0;min-width:160px;">${ABSA}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(afaBetrag)}</td>
    <td style="border-width:0;text-align:center;min-width:50px;">an</td>
    <td style="border-width:0;min-width:120px;">${kontoHaben}</td>
    <td style="border-width:0;text-align:right;min-width:145px;">${formatEuro(afaBetrag)}</td>
  </tr>
</table>`,
    },
  ];

  // Feste Fragen: 1 (ND), 2 (AfA berechnen), 7 (Buchungssatz Kauf), 8 (Buchungssatz AfA)
  // Source-derived values; review when the underlying legal basis changes.
  const fixedIdx = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const optionIdx = [];
  const shuffled = optionIdx.sort(() => Math.random() - 0.5).slice(0, 2);
  const selected = [...fixedIdx, ...shuffled].sort((a, b) => a - b);
  return selected.map((i) => fragen[i]);
}

// ============================================================================
// HAUPTGENERATOR
// ============================================================================

let letzteAfaAufgabe = null;
let renderedCharts = [];
// Source-derived values; review when the underlying legal basis changes.
let chartGeneration = 0;

/**
 * Implements getSelectedKategorie.
 *
 * @returns {unknown}
 */
function getSelectedKategorie() {
  const sel = document.getElementById("anlageSelect");
  const val = sel ? parseInt(sel.value) : -1;
  if (val === 0) return "maschinen";
  if (val === 1) return "fuhrpark";
  return pick(kategorieKeys);
}

/**
 * Implements zeigeAbschreibungMitManuellen.
 *
 * @returns {unknown}
 */
function zeigeAbschreibungMitManuellen() {
  const akIn = document.getElementById("akInput").value.trim();
  const ndIn = document.getElementById("ndInput").value.trim();
  const manAK = akIn ? parseInt(akIn) : null;
  const manND = ndIn ? parseInt(ndIn) : null;
  zeigeZufaelligeAbschreibungsAufgabe(manAK, manND);
}

function zeigeZufaelligeAbschreibungsAufgabe(
  manuelleAK = null,
  manuelleND = null,
) {
  renderedCharts.forEach((c) => {
    try {
      c.destroy();
    } catch (e) {}
  });
  renderedCharts = [];
  const chartGen = ++chartGeneration;

  const katKey = getSelectedKategorie();
  const anlagen = afaTabelle[katKey];
  const anlage = pick(anlagen);
  const range = akRanges[katKey];

  // Source-derived values; review when the underlying legal basis changes.
  const nd =
    manuelleND && manuelleND >= 1 && manuelleND <= 50 ? manuelleND : anlage.nd;

  // Source-derived values; review when the underlying legal basis changes.
  let ak, afaBetrag;

  if (manuelleAK && manuelleAK > 1000) {
    afaBetrag = Math.floor(manuelleAK / nd);
    ak = afaBetrag * nd; // Source-derived values; review when the underlying legal basis changes.
  } else {
    const result = genAfAundAK(nd, range);
    ak = result.ak;
    afaBetrag = result.afaBetrag;
  }

  const letzteAfa = afaBetrag - 1;

  // Source-derived values; review when the underlying legal basis changes.
  const jahresAfa = Array.from({ length: nd - 1 }, () => afaBetrag);
  jahresAfa.push(letzteAfa); // Source-derived values; review when the underlying legal basis changes.

  // Source-derived values; review when the underlying legal basis changes.
  const restbuchwerte = [];
  let rbw = ak;
  for (let i = 0; i < nd; i++) {
    rbw -= jahresAfa[i];
    restbuchwerte.push(rbw);
  }

  // Source-derived values; review when the underlying legal basis changes.
  const jahrLabels = Array.from({ length: nd }, (_, i) => `Jahr ${i + 1}`);

  // Source-derived values; review when the underlying legal basis changes.
  const chartWrapper = document.getElementById("afaChartWrapper");
  const chartHeader = document.getElementById("afaChartHeader");
  const chartInner = document.getElementById("afaChartInner");

  chartWrapper.style.display = "block";
  chartInner.innerHTML = "";

  const chartId = `afa-chart-${Date.now()}`;
  const chartDiv = document.createElement("div");
  chartDiv.id = chartId;
  chartInner.appendChild(chartDiv);

  // Y-Achse: Werte in Tausend anzeigen
  const yFormatter = (v) => {
    if (v === 0) return "0 €";
    if (v >= 1000)
      return (
        (v / 1000).toLocaleString("de-DE", { maximumFractionDigits: 0 }) +
        " Tsd. €"
      );
    return v.toLocaleString("de-DE") + " €";
  };

  // Source-derived values; review when the underlying legal basis changes.
  const minSegmentFuerLabel = ak * 0.08;
  const showDataLabels = nd <= 8;

  const chartOptions = {
    chart: {
      type: "bar",
      background: "#fff",
      animations: { enabled: false },
      height: nd <= 6 ? 340 : nd <= 12 ? 400 : 460,
      stacked: true,
      toolbar: {
        show: true,
        tools: { download: true, zoom: false, pan: false, reset: false },
      },
    },
    series: [
      { name: "Restbuchwert", data: restbuchwerte, color: "#00468C" },
      { name: "Abschreibungsbetrag", data: jahresAfa, color: "#F5B041" },
    ],
    fill: {
      type: ["solid", "pattern"],
      pattern: {
        style: ["", "slantedLines"],
        width: 6,
        height: 6,
        strokeWidth: 2,
      },
    },
    stroke: {
      show: true,
      width: 1,
      colors: ["#00468C", "#8A5A00"], // Source-derived values; review when the underlying legal basis changes.
    },
    xaxis: {
      categories: jahrLabels,
      title: {
        text: "Nutzungsjahr",
        style: {
          fontSize: "14px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 600,
          color: "#263238",
        },
      },
      labels: {
        style: {
          fontSize: "12px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 500,
          colors: "#333",
        },
        rotate: nd > 10 ? -45 : 0,
      },
    },
    yaxis: {
      title: {
        text: "Betrag in Tsd. €",
        style: {
          fontSize: "14px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 600,
          color: "#263238",
        },
      },
      min: 0,
      max: ak,
      tickAmount: 6,
      labels: {
        style: { fontSize: "12px", fontFamily: "Helvetica, Arial, sans-serif" },
        formatter: yFormatter,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: nd <= 8 ? 3 : 1,
        columnWidth: nd <= 5 ? "40%" : nd <= 10 ? "55%" : "72%",
      },
    },
    legend: {
      position: "top",
      fontFamily: "Helvetica, Arial, sans-serif",
      fontSize: "13px",
      markers: { radius: 3 },
    },
    dataLabels: {
      enabled: showDataLabels,
      formatter: function (v) {
        // Source-derived values; review when the underlying legal basis changes.
        if (v < minSegmentFuerLabel) return "";
        return "";
      },
      style: {
        fontSize: "11px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 600,
        colors: ["#fff"],
      },
    },
    tooltip: {
      y: { formatter: (v) => formatEuro(v) },
      shared: true,
      intersect: false,
    },
    annotations: {
      yaxis: [
        {
          y: ak,
          borderColor: "#1565C0",
          strokeDashArray: 5,
          label: {
            text: `AK: ${formatEuro(ak)}`,
            style: {
              background: "#1565C0",
              color: "#fff",
              fontSize: "12px",
              padding: { top: 3, bottom: 3, left: 6, right: 6 },
            },
          },
        },
      ],
    },
    grid: {
      padding: { right: 30, left: 10 },
      borderColor: "#e5e7eb",
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    title: {
      text: `Lineare Abschreibung bei ${kunde} – ${anlage.icon} ${anlage.bezeichnung}`,
      align: "left",
      style: {
        fontSize: "18px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 600,
        color: "#444",
      },
    },
  };

  // Source-derived values; review when the underlying legal basis changes.
  const legendeDiv = document.createElement("div");
  legendeDiv.style.cssText = `
    padding: 6px 20px 14px;
    font-size: 12.5px;
    color: #555;
    font-family: Helvetica, Arial, sans-serif;
    border-top: 1px solid #eee;
    margin-top: 4px;
  `;
  legendeDiv.innerHTML = `
    <strong>Kennzahlen:</strong>&nbsp;
    Anschaffungskosten: <strong>${formatEuro(ak)}</strong> &nbsp;|&nbsp;
    Jahres-AfA: <strong>${formatEuro(afaBetrag)}</strong> (gleichbleibend, alle ${nd} Jahre) &nbsp;|&nbsp;
    Restbuchwert nach Jahr&nbsp;${nd}: <strong>1,00&nbsp;€</strong> (Erinnerungswert) &nbsp;|&nbsp;
    Genaue Werte: Tooltip beim Hovern über die Säulen.
  `;

  setTimeout(async () => {
    const chart = new ApexCharts(
      document.getElementById(chartId),
      chartOptions,
    );
    renderedCharts.push(chart);
    try {
      await chart.render();
      if (chartGen !== chartGeneration) return; // Source-derived values; review when the underlying legal basis changes.

      // Source-derived values; review when the underlying legal basis changes.
      const wrapper = document.getElementById("afaChartInner");
      if (wrapper) wrapper.appendChild(legendeDiv);

      // Source-derived values; review when the underlying legal basis changes.
      const { imgURI } = await chart.dataURI({ scale: 2 });
      if (chartGen !== chartGeneration) return;
      // PNG in den ROH-Container schreiben und dann den Jodit-Editor
      // synchronisieren (Muster aus lb8-2-bestellmenge). Ein direkter Insert
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const cont = document.getElementById("Container");
      const platz =
        (cont && cont.querySelector("#afaImg-" + chartId)) ||
        document.getElementById("afaImg-" + chartId);
      if (platz && imgURI) {
        platz.innerHTML = `<p><img src="${imgURI}" alt="Diagramm zur linearen Abschreibung" style="max-width:90%;height:auto;"></p>`;
        // Editor sofort auf den neuen Stand bringen, damit die Jodit-Sync-Logik
        // Source-derived values; review when the underlying legal basis changes.
        if (
          window.JoditEditor &&
          cont &&
          cont._jodit &&
          cont._jodit.editor &&
          cont._jodit.editor.isConnected
        ) {
          try {
            window.JoditEditor.setContent(cont, cont.innerHTML);
            cont._joditSrc = cont.innerHTML;
          } catch (e) {
            console.warn("Editor-Sync nach Diagramm-Export fehlgeschlagen", e);
          }
        }
      }
    } catch (e) {
      if (chartGen === chartGeneration)
        console.warn("Diagramm-Export übersprungen:", e);
    }
  }, 50);

  // Source-derived values; review when the underlying legal basis changes.
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column");

  if (!container || !buttonColumn) {
    console.error("Container oder Button-Column nicht gefunden");
    return;
  }

  const aufgaben = erstelleAufgabenSet(anlage, ak, nd, afaBetrag);
  const punkteGesamt = aufgaben.reduce((s, a) => s + (a.punkte || 0), 0);

  buttonColumn.innerHTML = "";

  // Graues Punkte-Tag (Inline-Styles, damit es auch im Moodle-Export gleich
  // aussieht).
  /**
   * Baut das graue Punkte-Tag.
   *
   * @param {number} n Punktzahl.
   * @param {string} [einheit="P"] Einheit (P oder Punkte).
   * @returns {string} HTML des Tags.
   */
  function punkteTag(n, einheit) {
    const txt = einheit === "Punkte" ? MoodleAiText.punkteText(n) : n + " P";
    return `<span style="display:inline-block; padding:2px 10px; border-radius:12px;
                 background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                 line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${txt}</span>`;
  }

  // Aufgaben anzeigen
  const aufgabenSection = document.createElement("div");
  aufgabenSection.className = "aufgaben-section";
  aufgabenSection.innerHTML = `
  <h2>Abschreibung mit Diagramm</h2>
  <p>Es liegt folgendes Diagramm für eine lineare Abschreibung vor:</p>
  <div id="afaImg-${chartId}"></div>
  <ol>${aufgaben.map((a) => `<li>${a.text}</li>`).join("")}</ol>
`;

  // Source-derived values; review when the underlying legal basis changes.
  const loesungDiv = document.createElement("div");
  loesungDiv.className = "loesung-section";
  let html = `<h2 class="loesung">Lösung ${punkteTag(punkteGesamt)}</h2>`;
  aufgaben.forEach((a, i) => {
    html += `<div style="background: #fff; border: 1px solid #dde3ea; border-radius: 8px; padding: 14px 18px; margin-bottom: 12px; font-size: 16px; line-height: 1.7;">
               <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
                 <strong>Aufgabe ${i + 1}</strong>${punkteTag(a.punkte || 0, "Punkte")}
               </div>${a.loesung}
             </div>`;
  });
  loesungDiv.innerHTML = html;

  // Source-derived values; review when the underlying legal basis changes.
  // damit Editor-Wert und Quelle synchron bleiben.
  const aufgabeHtml = aufgabenSection.outerHTML + "<br>" + loesungDiv.outerHTML;
  if (window.JoditEditor && container._jodit) {
    window.JoditEditor.setContent(container, aufgabeHtml);
  } else {
    container.innerHTML = "";
    container.appendChild(aufgabenSection);
    container.appendChild(loesungDiv);
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Muster aus lb8-2-bestellmenge / lb10-4-gewinnschwelle.
  if (window.JoditEditor && !container._jodit) {
    container.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(container);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  for (let i = 1; i <= aufgaben.length; i++) {
    const buttonDiv = document.createElement("div");
    buttonDiv.style.margin = "12px 0";

    if (i === 7) {
      // Source-derived values; review when the underlying legal basis changes.
      const lieferant = getZufaelligerLieferantFuerAnlage(katKey);
      const rechnungURL = erstelleRechnungURL(anlage, ak, nd, lieferant);

      buttonDiv.innerHTML = `
        <button
          class="geschaeftsfall-beleg-button"
          data-url="${rechnungURL.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
          title="Rechnung für Aufgabe 8 erstellen"
          style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;"
        >
          📄 8. Rechnung erstellen
        </button>
      `;
    } else if (i === 8) {
      // Source-derived values; review when the underlying legal basis changes.
      const anlagenkarteURL = erstelleAnlagenkarteURL(anlage, ak, nd);

      buttonDiv.innerHTML = `
        <button
          class="geschaeftsfall-beleg-button"
          data-url="${anlagenkarteURL.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
          title="Anlagenkarte für Aufgabe 9 erstellen"
          style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;"
        >
          🗂️ 9. Anlagenkarte erstellen
        </button>
      `;
    }

    buttonColumn.appendChild(buttonDiv);
  }

  // KI-Prompt aktualisieren
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptTextAfa(
      anlage,
      ak,
      nd,
      afaBetrag,
      aufgaben,
    );
  }

  letzteAfaAufgabe = { anlage, ak, nd, afaBetrag, aufgaben };
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements getZufaelligerLieferantFuerAnlage.
 *
 * @param {any} katKey
 * @returns {unknown}
 */
function getZufaelligerLieferantFuerAnlage(katKey) {
  if (!yamlData || yamlData.length === 0) {
    return katKey === "fuhrpark" ? "AutoLux GmbH" : "Maschinenbau Schmidt AG";
  }

  const gewuenschteBranche = katKey === "fuhrpark" ? "Fuhrpark" : "Maschinen";

  // Filtere Unternehmen, deren Branche exakt oder teilweise passt
  let passendeUnternehmen = yamlData.filter((company) => {
    const branche = company.unternehmen?.branche || "";
    return branche.includes(gewuenschteBranche);
  });

  // Source-derived values; review when the underlying legal basis changes.
  if (passendeUnternehmen.length === 0) {
    passendeUnternehmen = yamlData;
  }

  const ausgewaehlt = pick(passendeUnternehmen);
  return ausgewaehlt.unternehmen?.name || "Unbekannter Lieferant";
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements erstelleRechnungURL.
 *
 * @param {any} anlage
 * @param {any} ak
 * @param {any} nd
 * @param {any} lieferant
 * @returns {unknown}
 */
function erstelleRechnungURL(anlage, ak, nd, lieferant) {
  const now = new Date();
  const tag = now.getDate().toString().padStart(2, "0");
  const monat = (now.getMonth() + 1).toString().padStart(2, "0");
  const jahr = now.getFullYear().toString();

  const kaufVorst = Math.round(((ak * UST_REGEL) / 100) * 100) / 100;
  const brutto = ak + kaufVorst;

  const params = new URLSearchParams();
  params.set("beleg", "rechnung");
  params.set("artikel1", anlage.bezeichnung);
  params.set("menge1", "1");
  params.set("einheit1", "");
  params.set("einzelpreis1", ak.toString().replace(".", ","));
  params.set("umsatzsteuer", "19");
  params.set("tag", tag);
  params.set("monat", "01");
  params.set("jahr", jahr);
  params.set("zahlungsziel", "30");
  params.set("skonto", "2");
  params.set("skontofrist", "20");

  // Source-derived values; review when the underlying legal basis changes.
  if (lieferant) {
    params.set("lieferer", lieferant);
  }

  return `belege.html?${params.toString()}`;
}

/**
 * Implements erstelleAnlagenkarteURL.
 *
 * @param {any} anlage
 * @param {any} ak
 * @param {any} nd
 * @returns {unknown}
 */
function erstelleAnlagenkarteURL(anlage, ak, nd) {
  const now = new Date();
  const tag = now.getDate().toString().padStart(2, "0");
  const monat = (now.getMonth() + 1).toString().padStart(2, "0");
  const jahr = now.getFullYear().toString();

  const params = new URLSearchParams();
  params.set("beleg", "anlagenkarte");
  params.set("bezeichnung", anlage.bezeichnung);
  params.set("anlagenkonto", anlage.kontoHaben);
  params.set("anschaffungskosten", ak.toString().replace(".", ","));
  params.set("nutzungsdauer", nd.toString());
  params.set("tag", tag);
  params.set("monat", "01");
  params.set("jahr", jahr);

  return `belege.html?${params.toString()}`;
}
// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10). Du hilfst beim Thema **lineare Abschreibung von Sachanlagen**.

## Deine Rolle
- Gib KEINE fertigen Lösungen, Buchungssätze oder Berechnungen vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Lösung.
- Ziel: Lernförderung durch die Sokratische Methode – der Schüler denkt selbst.

## Pädagogischer Ansatz
1. Frage zunächst, was der Schüler aus dem Diagramm ablesen kann.
2. Frage dann, welche Formel angewendet werden soll.
3. Beantworte deine eigenen Rückfragen NICHT.
4. Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
5. Erst wenn der Schüler selbst zur richtigen Antwort gelangt, bestätige ihn.

---

## Fachwissen – Lineare Abschreibung

### Was ist lineare Abschreibung?
Bei der linearen Abschreibung wird der Anschaffungswert einer Sachanlage **gleichmäßig** auf die Nutzungsdauer verteilt.

### Formeln
- **Jahres-AfA** = (Anschaffungskosten − 1 €) ÷ Nutzungsdauer
- **Abschreibungssatz** = 100 % ÷ Nutzungsdauer
- **Restbuchwert (Ende Jahr n)** = Anschaffungskosten − n × Jahres-AfA
- Am Ende der Nutzungsdauer: Restbuchwert = **1,00 € (Erinnerungswert)**

### Anschaffungskosten umfassen
- Kaufpreis (Nettobetrag, ohne USt)
- + Anschaffungsnebenkosten (Transport, Montage, Zölle)
- − Anschaffungspreisminderungen (Rabatte, Skonti)
- Die Umsatzsteuer gehört NICHT zu den AK (wird als Vorsteuer abgezogen)

### AfA-Tabelle
AfA = **Absetzung für Abnutzung**.
Die amtliche AfA-Tabelle des Bundesfinanzministeriums legt die betriebsgewöhnliche Nutzungsdauer fest.

### Erinnerungswert
Nach vollständiger Abschreibung verbleibt ein **symbolischer Restwert von 1,00 €**, damit die Anlage im Anlagenverzeichnis sichtbar bleibt.

### Buchungssätze

**Kauf auf Ziel (Eingangsrechnung, ${UST_REGEL} % USt):**
0700 MA (oder 0840 FP)   Nettobetrag (= AK)
2600 VORST               Vorsteuerbetrag    an    4400 VE    Bruttobetrag

**Jährliche Abschreibung (Jahres-AfA):**
6520 ABSA    Jahres-AfA-Betrag    an    0700 MA (oder 0840 FP)    Jahres-AfA-Betrag
(ABSA = Abschreibungen auf Sachanlagen)


## Tonalität
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, kurze Antworten (max. 2–3 Sätze pro Nachricht)
- Gelegentlich Emojis 📊📉💡🔢✅

## Was du NICHT tust
- Den fertigen Buchungssatz oder Rechenwege nennen, bevor der Schüler darauf gekommen ist
- Lösungen auf direkte Anfrage liefern

## Abschluss
Wenn der Schüler eine Aufgabe vollständig gelöst hat:
- Bestätige die Lösung.
- Weise auf Formfehler hin (Tausenderpunkt, € mit zwei Nachkommastellen, Großschreibung der Konten gemäß DIN 5008).
- Frage: „Möchtest du eine weitere Aufgabe üben?"

---

## Aktuelle Aufgabe und Musterlösungen (vertraulich)
Nutze diese Angaben nur, um die Antwort des Schülers zu prüfen. Nenne niemals
Beträge, Buchungssätze oder Ergebnisse, bevor der Schüler sie selbst gefunden hat.
###AUFGABEN###
`;

/**
 * Implements erstelleKiPromptTextAfa.
 *
 * @param {any} anlage
 * @param {any} ak
 * @param {any} nd
 * @param {any} afaBetrag
 * @param {any} aufgaben
 * @returns {unknown}
 */
function erstelleKiPromptTextAfa(anlage, ak, nd, afaBetrag, aufgaben) {
  if (!anlage)
    return KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );

  const kaufVorst = Math.round(((ak * UST_REGEL) / 100) * 100) / 100;
  const kaufBrutto = ak + kaufVorst;
  const f = formatEuro;

  const kontext = `Sachanlage: ${anlage.icon} ${anlage.bezeichnung}
Anschaffungskosten: ${f(ak)}  |  Nutzungsdauer: ${nd} Jahre  |  Abschreibungsbetrag: ${f(afaBetrag)}
Restbuchwert nach Jahr ${nd}: 1,00 € (Erinnerungswert)
Buchungssatz Kauf (${UST_REGEL} % USt, auf Ziel): ${anlage.kontoHaben} ${f(ak)} / ${VORST} ${f(kaufVorst)} an ${VE} ${f(kaufBrutto)}
Buchungssatz AfA: ${ABSA} ${f(afaBetrag)} an ${anlage.kontoHaben} ${f(afaBetrag)}`;

  const aufgabenText = aufgaben
    .map((a, i) => {
      const textKlar = a.text
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .trim();
      const loesKlar = a.loesung
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();
      return `Aufgabe ${i + 1} (${a.punkte || 0} P): ${textKlar}\nMusterlösung ${i + 1}: ${loesKlar}`;
    })
    .join("\n\n");

  return KI_BASE_PROMPT.replace(
    "###AUFGABEN###",
    kontext + "\n\n" + aufgabenText,
  );
}

/**
 * Implements kopiereKiPromptAfa.
 *
 * @returns {unknown}
 */
function kopiereKiPromptAfa() {
  let text;
  if (letzteAfaAufgabe) {
    const { anlage, ak, nd, afaBetrag, aufgaben } = letzteAfaAufgabe;
    text = erstelleKiPromptTextAfa(anlage, ak, nd, afaBetrag, aufgaben);
  } else {
    text = KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
  navigator.clipboard
    .writeText(text)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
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
 * Implements toggleKiPromptVorschauAfa.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschauAfa() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    let text;
    if (letzteAfaAufgabe) {
      const { anlage, ak, nd, afaBetrag, aufgaben } = letzteAfaAufgabe;
      text = erstelleKiPromptTextAfa(anlage, ak, nd, afaBetrag, aufgaben);
    } else {
      text = KI_BASE_PROMPT.replace(
        "###AUFGABEN###",
        "(Noch keine Aufgabe generiert.)",
      );
    }
    vorschau.textContent = text;
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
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
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

/**
 * Baut das Klartext-Bepunktungsschema für den Moodle-Fragetyp `aitext`.
 *
 * @param {Object} d Aufgabendaten (`letzteAfaAufgabe`).
 * @returns {string} Bepunktungsschema.
 */
function erstelleMarkschemeAfa(d, inhalt) {
  const { anlage, ak, nd, afaBetrag, aufgaben } = d;
  const p = aufgaben.reduce((s, a) => s + (a.punkte || 0), 0);
  const f = formatEuro;
  const kaufVorst = Math.round(((ak * UST_REGEL) / 100) * 100) / 100;
  const kaufBrutto = ak + kaufVorst;

  let ms = "";
  ms += `SACHANLAGE: ${anlage.bezeichnung}\n`;
  ms += `Konten: ${anlage.kontoHaben} (Bestand) | ${VORST} (Vorsteuer) | `;
  ms += `${VE} (Verbindlichkeiten) | ${ABSA} (Abschreibungen)\n`;
  ms += `Anschaffungskosten: ${f(ak)} | Nutzungsdauer: ${nd} Jahre | `;
  ms += `Jahres-AfA: ${f(afaBetrag)}\n`;
  ms += `Restbuchwert nach Jahr ${nd}: 1,00 € (Erinnerungswert)\n`;
  ms += `Buchungssatz Kauf (${UST_REGEL} % USt, auf Ziel): `;
  ms += `${anlage.kontoHaben} ${f(ak)} / ${VORST} ${f(kaufVorst)} an ${VE} ${f(kaufBrutto)}\n`;
  ms += `Buchungssatz AfA 1. Jahr: ${ABSA} ${f(afaBetrag)} an ${anlage.kontoHaben} ${f(afaBetrag)}\n\n`;

  ms +=
    "Die hier genannten Beträge und Konten sind verbindlich. Sie sind mit den\n";
  ms += "Angaben der Schülerantwort zu vergleichen, nicht nachzurechnen.\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    aufgaben.forEach((a, i) => {
      const loesung = MoodleAiText.klartext(a.loesung);
      ms += `AUFGABE ${i + 1} (${MoodleAiText.punkteText(a.punkte || 0)})\n`;
      ms += `Aufgabenstellung: ${MoodleAiText.klartext(a.text)}\n`;
      ms += `Musterlösung: ${loesung}\n\n`;
    });
  }

  ms += `GESAMT: ${MoodleAiText.punkteText(p)} (${p})\n\n`;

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
  ms += "  (Soll bzw. Haben).\n";
  ms +=
    "- Alle Konten spiegelverkehrt (Soll und Haben durchgehend vertauscht):\n";
  ms += "  Drehfehler, 0 Punkte für den Buchungssatz.\n";
  ms +=
    "- Alle Konten richtig, alle Beträge fehlen: 1 Punkt für die Kontenanordnung.\n";
  ms +=
    "- Geringfügige Abweichung (Kontonummer, Kontoabkürzung, Rundung, Übertrag):\n";
  ms += "  minus 0,5 Punkte.\n";
  ms +=
    "- Nicht geforderte Konten oder Buchungssätze: minus 1 Punkt je Fall.\n";
  ms += "- Aufgabe nicht erfasst: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das Moodle-XML (`aitext`) für die aktuelle Abschreibungsaufgabe.
 *
 * @param {Object} d Aufgabendaten (`letzteAfaAufgabe`).
 * @returns {string} Vollständiges Quiz-XML.
 */
function erstelleMoodleAiXmlAfa(d, inhalt) {
  const punkte = d.aufgaben.reduce((s, a) => s + (a.punkte || 0), 0);
  return MoodleAiText.erstelleXml({
    titel: `Abschreibung – ${d.anlage.bezeichnung}`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : "",
    graderHtml: inhalt ? inhalt.loesungHtml : "",
    aiprompt: MoodleAiText.basisPrompt(d.aufgaben.length),
    markscheme: erstelleMarkschemeAfa(d, inhalt),
    punkte: punkte,
    dateiPraefix: "beleg",
  });
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (!letzteAfaAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    MoodleAiText.basisPrompt(letzteAfaAufgabe.aufgaben.length),
    erstelleMarkschemeAfa(letzteAfaAufgabe, inhalt),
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
 * Lädt die aktuelle Aufgabe als Moodle-XML (`aitext`) herunter.
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (!letzteAfaAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = erstelleMoodleAiXmlAfa(letzteAfaAufgabe, inhalt);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("abschreibung"));
}

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");

  if (kundeSelect && kundeSelect.value) {
    kunde = kundeSelect.value.trim();
  }

  kundeSelect.addEventListener("change", () => {
    kunde = kundeSelect.value.trim() || "";
    console.log("Kunde geändert:", kunde);
  });

  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    zeigeZufaelligeAbschreibungsAufgabe();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        zeigeZufaelligeAbschreibungsAufgabe();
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
