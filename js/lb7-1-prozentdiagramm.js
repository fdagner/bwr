/**
 * @file Aufgaben-Generator Prozentrechnen mit Diagramm (LB 7.1) inklusive Diagramm und Cloze-Export.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
let FAMILIENNAME = "Müller";

/**
 * Implements getFamilienname.
 *
 * @returns {unknown}
 */
function getFamilienname() {
  const inp = document.getElementById("familiennameInput");
  const sauber = inp ? inp.value.replace(/[<>]/g, "").trim().slice(0, 30) : "";
  return sauber || FAMILIENNAME;
}
// Source-derived values; review when the underlying legal basis changes.

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Implements genJahresreihe.
 *
 * @param {any} n
 * @returns {unknown}
 */
function genJahresreihe(n) {
  return Array.from({ length: n }, (_, i) => CURRENT_YEAR - (n - 1 - i));
}

// ============================================================================
// GEMEINSAME STYLE-KONSTANTEN
// ============================================================================

const TOOLBAR = {
  show: true,
  tools: {
    download: true,
    zoom: true,
    zoomin: true,
    zoomout: true,
    pan: false,
    reset: true,
  },
};

// Source-derived values; review when the underlying legal basis changes.
const AXIS_TITLE_STYLE = {
  fontSize: "16px",
  fontFamily: "Helvetica, Arial, sans-serif",
  fontWeight: 600,
  color: "#263238",
};

// Achsen-Label-Style (Werte/Kategorien auf den Achsen)
const AXIS_LABEL_STYLE = {
  style: {
    fontSize: "14px",
    fontFamily: "Helvetica, Arial, sans-serif",
    fontWeight: 500,
    colors: "#333",
  },
};

// Source-derived values; review when the underlying legal basis changes.
const DATALABEL_LINE_STYLE = {
  fontSize: "14px",
  fontFamily: "Helvetica, Arial, sans-serif",
  fontWeight: 600,
};

// Source-derived values; review when the underlying legal basis changes.
const DATALABEL_BAR_STYLE = {
  fontSize: "16px",
  fontFamily: "Helvetica, Arial, sans-serif",
  fontWeight: 200,
  colors: ["#fff"],
};

// Source-derived values; review when the underlying legal basis changes.
const GRID_CONFIG = {
  padding: {
    right: 50,
    left: 10,
  },
  show: true,
  borderColor: "#e5e7eb",
  position: "back",
  xaxis: {
    lines: { show: true, opacity: 0.35, width: 1 },
  },
  yaxis: {
    lines: { show: true, opacity: 0.35, width: 1 },
  },
};

// Source-derived values; review when the underlying legal basis changes.
const LINE_STROKE = { curve: "smooth", width: 3 };
const LINE_MARKERS = { size: 6 };

// ============================================================================
// AUFGABEN-GENERATOREN
// ============================================================================

const aufgabenThemen = [
  {
    label: "Heizkosten (Okt–Apr)",
    icon: "🔥",
    gen: () => {
      const name = getFamilienname();
      const monate = ["Okt", "Nov", "Dez", "Jan", "Feb", "Mär", "Apr"];
      const basisSets = [
        [200, 300, 400, 400, 500, 300, 200],
        [200, 300, 500, 400, 600, 400, 200],
        [300, 400, 500, 400, 500, 400, 300],
        [200, 400, 500, 400, 500, 300, 200],
        [300, 400, 600, 500, 600, 400, 300],
        [200, 300, 500, 500, 600, 400, 200],
        [300, 400, 500, 500, 450, 300, 200],
        [200, 400, 600, 400, 300, 200, 200],
        [240, 320, 400, 400, 480, 320, 240],
        [280, 360, 480, 480, 600, 360, 280],
      ];
      const werte = pick(basisSets);

      const basis = werte[3];
      const end = werte[4];
      const diff = end - basis;
      const prozent = Math.round((diff / basis) * 100);
      const gesamt = werte.reduce((a, b) => a + b, 0);
      const prozJan = Math.round((werte[3] / gesamt) * 100);

      return {
        kontext: `Familie ${name} – Heizkosten aktuelle Heizperiode`,
        ergebnis: { abs: diff, einheit: "€", proz: prozent },
        chartOptions: {
          chart: { type: "line", height: 400, width: 650, toolbar: TOOLBAR },
          series: [{ name: "Heizkosten (€)", data: werte }],
          xaxis: {
            categories: monate,
            title: { text: "Heizperiode", style: AXIS_TITLE_STYLE },
            labels: AXIS_LABEL_STYLE,
          },
          yaxis: {
            title: { text: "Kosten in €", style: AXIS_TITLE_STYLE },
            min: 0,
            tickAmount: 6,
            labels: AXIS_LABEL_STYLE,
          },
          stroke: LINE_STROKE,
          markers: LINE_MARKERS,
          colors: ["#E65100"],
          title: {
            text: `Heizkosten Familie ${name} – aktuelle Heizperiode`,
            align: "left",
          },
          grid: GRID_CONFIG,
          dataLabels: {
            enabled: true,
            formatter: (v) => v + " €",
            offsetX: 12,
            style: { ...DATALABEL_LINE_STYLE, colors: ["#E65100"] },
          },
        },
        aufgaben: [
          {
            text: `Nenne die vorliegende Diagrammart. Erkläre, warum sie hier verwendet wird.`,
            loesung: `Es handelt sich um ein <strong>Liniendiagramm</strong>. Es zeigt den Verlauf der monatlichen Heizkosten über die gesamte Heizperiode.`,
          },
          {
            text: `Berechne die absolute Veränderung der Heizkosten von Januar auf Februar.`,
            loesung: `Januar: <strong>${basis} €</strong> &nbsp;|&nbsp; Februar: <strong>${end} €</strong><br>
            Absolute Veränderung: ${end} − ${basis} = <strong>${diff > 0 ? "+" : ""}${diff} €</strong>`,
          },
          {
            text: `Berechne die relative Veränderung der Heizkosten von Januar auf Februar in Prozent.`,
            loesung: `(${end} − ${basis}) ÷ ${basis} × 100<br>
            = ${diff} ÷ ${basis} × 100 = <strong>${prozent > 0 ? "+" : ""}${prozent} %</strong><br>
            Die Heizkosten sind von Januar auf Februar um <strong>${Math.abs(prozent)} %</strong> ${prozent >= 0 ? "gestiegen" : "gesunken"}.`,
          },
        ],
      };
    },
  },

  {
    label: "Monatliche Konsumausgaben",
    icon: "🛒",
    gen: () => {
      const name = getFamilienname();
      const kategorien = [
        "Lebensmittel",
        "Wohnen",
        "Freizeit",
        "Kleidung",
        "Verkehr",
      ];
      const gesamt = pick([1800, 2000, 2400, 2800, 3000, 3200, 3600, 4000]);
      const anteilSets = [
        [25, 40, 15, 10, 10],
        [30, 35, 10, 10, 15],
        [25, 45, 10, 5, 15],
        [20, 40, 15, 10, 15],
        [30, 30, 10, 15, 15],
        [25, 35, 15, 10, 15],
        [15, 50, 15, 10, 10],
      ];
      const anteile = pick(anteilSets);
      const werte = anteile.map((a) => (gesamt * a) / 100);
      const idx = Math.floor(Math.random() * kategorien.length);
      const fragenKat = kategorien[idx];
      const fragenWert = werte[idx];
      const fragenProz = anteile[idx];

      return {
        kontext: `Familie ${name} – Monatliche Konsumausgaben (aktuelles Jahr)`,
        ergebnis: { abs: gesamt, einheit: "€", proz: fragenProz },
        chartOptions: {
          chart: { type: "bar", height: 300, toolbar: TOOLBAR },
          series: [{ name: "Ausgaben (€)", data: werte }],
          xaxis: {
            categories: kategorien,
            labels: AXIS_LABEL_STYLE,
          },
          yaxis: {
            title: { text: "Betrag in €", style: AXIS_TITLE_STYLE },
            labels: AXIS_LABEL_STYLE,
          },
          colors: ["#1565C0"],
          plotOptions: { bar: { borderRadius: 1, columnWidth: "55%" } },
          title: {
            text: `Monatliche Ausgaben Familie ${name} (aktuelles Jahr)`,
            align: "left",
          },
          grid: GRID_CONFIG,
          dataLabels: {
            enabled: true,
            formatter: (v) => v + " €",
            offsetY: 5,
            style: DATALABEL_BAR_STYLE,
          },
        },
        aufgaben: [
          {
            text: `Nenne die vorliegende Diagrammart. Erkläre, warum sie hier verwendet wird.`,
            loesung: `Es handelt sich um ein <strong>Säulendiagramm</strong>. Es eignet sich zum Vergleich verschiedener Kategorien – hier der monatlichen Ausgaben der Familie ${name} in verschiedenen Bereichen.`,
          },
          {
            text: `Addiere alle Ausgaben und berechne die gesamten monatlichen Ausgaben der Familie ${name}.`,
            loesung: `${werte.join(" + ")} = <strong>${gesamt} €</strong> pro Monat`,
          },
          {
            text: `Berechne, wie viel Prozent die Ausgaben für ${fragenKat} am Gesamtbudget ausmachen.`,
            loesung: `${fragenWert} ÷ ${gesamt} × 100 = <strong>${fragenProz} %</strong><br>
        ${fragenKat} macht <strong>${fragenProz} %</strong> der monatlichen Ausgaben aus.`,
          },
        ],
      };
    },
  },

  {
    label: "Urlaubsangebote vergleichen",
    icon: "✈️",
    gen: () => {
      const name = getFamilienname();
      const reiseziele = [
        "Mallorca",
        "Türkei",
        "Italien",
        "Kroatien",
        "Griechenland",
      ];
      const shuffledZiele = shuffle(reiseziele).slice(0, 5);

      const gv = pick([2400, 2500, 3000, 3200, 4500]);
      const p = pick([10, 20, 25, 50, 75, 100]);
      const tv = gv + (gv * p) / 100;
      const span = tv - gv;
      const mitte = [1, 2, 3].map(
        (i) => Math.round((gv + (span * i) / 4) / 100) * 100,
      );

      const allePreise = [gv, ...mitte, tv];
      const kombiniert = allePreise
        .map((v, i) => ({ v, name: shuffledZiele[i] }))
        .sort((a, b) => b.v - a.v);

      const sortedNamen = kombiniert.map((x) => x.name);
      const sortedWerte = kombiniert.map((x) => x.v);
      const teuerstes = sortedNamen[0];
      const guenstigstes = sortedNamen[sortedNamen.length - 1];
      const topV = sortedWerte[0];
      const lowV = sortedWerte[sortedWerte.length - 1];
      const diff = topV - lowV;
      const prozDiff = Math.round((diff / lowV) * 100);

      return {
        kontext: `Familie ${name} vergleicht Urlaubsangebote, Pauschalreise 2 Personen`,
        ergebnis: { abs: diff, einheit: "€", proz: prozDiff },
        chartOptions: {
          chart: { type: "bar", height: 300, toolbar: TOOLBAR },
          series: [{ name: "Preis (€)", data: sortedWerte }],
          xaxis: {
            categories: sortedNamen,
            title: { text: "Preis in €", style: AXIS_TITLE_STYLE },
            labels: AXIS_LABEL_STYLE,
          },
          yaxis: {
            labels: AXIS_LABEL_STYLE,
          },
          plotOptions: {
            bar: { horizontal: true, borderRadius: 4, barHeight: "80%" },
          },
          colors: ["#2E7D32"],
          title: {
            text: `Familie ${name} – Urlaubspreise im Vergleich`,
            align: "left",
          },
          grid: GRID_CONFIG,
          dataLabels: {
            enabled: true,
            formatter: (v) => v + " €",
            offsetX: 8,
            style: DATALABEL_BAR_STYLE,
            background: {
              enabled: true,
              foreColor: "#000000",
              padding: 5,
              borderRadius: 4,
              borderWidth: 1,
              opacity: 0.9,
            },
          },
        },
        aufgaben: [
          {
            text: `Nenne die vorliegende Diagrammart. Erkläre, warum sie hier verwendet wird.`,
            loesung: `Es handelt sich um ein <strong>Balkendiagramm</strong>. Es stellt eine Rangliste der Urlaubsziele nach Preis dar – Familie ${name} kann auf einen Blick erkennen, welches Reiseziel am teuersten und welches am günstigsten ist.`,
          },
          {
            text: `Bestimme den Preis für ${teuerstes} und ${guenstigstes}. Berechne die absolute Preisdifferenz.`,
            loesung: `${teuerstes}: <strong>${topV} €</strong> &nbsp;|&nbsp; ${guenstigstes}: <strong>${lowV} €</strong><br>
            Differenz: ${topV} − ${lowV} = <strong>${diff} €</strong>`,
          },
          {
            text: `Berechne, um wie viel Prozent ${teuerstes} teurer im Vergleich zu ${guenstigstes} ist.`,
            loesung: `(${topV} − ${lowV}) ÷ ${lowV} × 100<br>
            = ${diff} ÷ ${lowV} × 100 = <strong>${prozDiff} %</strong>`,
          },
        ],
      };
    },
  },

  {
    label: "Jährliche Zinseinnahmen",
    icon: "🏦",
    gen: () => {
      const name = getFamilienname();
      const jahre = genJahresreihe(5);

      const konfigurationen = [
        {
          startKap: 500,
          sparrate: 500,
          zinssatz: 5,
          werte: [25, 50, 150, 100, 150],
          p: 50,
        },
        {
          startKap: 500,
          sparrate: 500,
          zinssatz: 10,
          werte: [50, 100, 100, 200, 250],
          p: 25,
        },
        {
          startKap: 1000,
          sparrate: 500,
          zinssatz: 5,
          werte: [75, 50, 100, 125, 150],
          p: 20,
        },
        {
          startKap: 1000,
          sparrate: 500,
          zinssatz: 10,
          werte: [150, 150, 200, 250, 150],
          p: -40,
        },
        {
          startKap: 1000,
          sparrate: 1000,
          zinssatz: 5,
          werte: [150, 100, 50, 200, 150],
          p: -25,
        },
        {
          startKap: 1000,
          sparrate: 1000,
          zinssatz: 10,
          werte: [100, 200, 100, 400, 500],
          p: 25,
        },
        {
          startKap: 2000,
          sparrate: 1000,
          zinssatz: 5,
          werte: [100, 150, 150, 250, 300],
          p: 20,
        },
        {
          startKap: 2000,
          sparrate: 1000,
          zinssatz: 10,
          werte: [350, 300, 200, 500, 450],
          p: -10,
        },
        {
          startKap: 400,
          sparrate: 400,
          zinssatz: 10,
          werte: [40, 80, 120, 160, 200],
          p: 25,
        },
        {
          startKap: 800,
          sparrate: 800,
          zinssatz: 5,
          werte: [40, 80, 120, 160, 120],
          p: -25,
        },
      ];
      const config = pick(konfigurationen);
      const { startKap, zinssatz } = config;
      const werte = config.werte;
      const basis = werte[3];
      const end = werte[4];
      const diff = end - basis;
      const prozent = config.p;

      return {
        kontext: `Familie ${name} – Jährliche Zinseinnahmen`,
        ergebnis: { abs: diff, einheit: "€", proz: prozent },
        chartOptions: {
          chart: { type: "line", height: 300, width: 650, toolbar: TOOLBAR },
          series: [{ name: "Zinseinnahmen (€)", data: werte }],
          xaxis: {
            categories: jahre,
            title: { text: "Jahr", style: AXIS_TITLE_STYLE },
            labels: AXIS_LABEL_STYLE,
          },
          yaxis: {
            title: { text: "Zinseinnahmen in €", style: AXIS_TITLE_STYLE },
            min: 0,
            tickAmount: 5,
            labels: AXIS_LABEL_STYLE,
          },
          stroke: LINE_STROKE,
          markers: LINE_MARKERS,
          colors: ["#6A1B9A"],
          title: {
            text: `Jährliche Zinseinnahmen Familie ${name}`,
            align: "left",
          },
          grid: GRID_CONFIG,
          dataLabels: {
            enabled: true,
            formatter: (v) => v + " €",
            offsetX: 12,
            style: { ...DATALABEL_LINE_STYLE, colors: ["#6A1B9A"] },
          },
        },
        aufgaben: [
          {
            text: `Nenne die vorliegende Diagrammart. Erkläre, warum sie hier verwendet wird.`,
            loesung: `Es handelt sich um ein <strong>Liniendiagramm</strong>. Es zeigt den zeitlichen Verlauf der jährlichen Zinseinnahmen der Familie ${name}.`,
          },
          {
            text: `Bestimme die Zinseinnahmen für ${jahre[3]} und ${jahre[4]}. Berechne die absolute Veränderung.`,
            loesung: `${jahre[3]}: <strong>${basis} €</strong> &nbsp;|&nbsp; ${jahre[4]}: <strong>${end} €</strong><br>
            Veränderung: ${end} − ${basis} = <strong>${diff > 0 ? "+" : ""}${diff} €</strong>`,
          },
          {
            text: `Berechne die prozentuale Veränderung der Zinseinnahmen von ${jahre[3]} auf ${jahre[4]}.`,
            loesung: `(${end} − ${basis}) ÷ ${basis} × 100<br>
            = ${diff} ÷ ${basis} × 100 = <strong>${prozent > 0 ? "+" : ""}${prozent} %</strong>`,
          },
        ],
      };
    },
  },

  {
    label: "Energieverbrauch nach Monaten",
    icon: "⚡",
    gen: () => {
      const name = getFamilienname();
      const energieSets = [
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 300, 100, 100, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [300, 100, 200, 200, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 200, 100, 200, 100],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [300, 200, 100, 200, 100],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 300, 100, 200, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [300, 400, 100, 200, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 300, 100, 100, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [300, 400, 100, 200, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 200, 100, 300, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [300, 200, 100, 200, 200],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 300, 200, 100, 300],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [240, 320, 80, 160, 400],
        },
        {
          monate: ["Januar", "Februar", "März", "April", "Mai"],
          werte: [400, 320, 80, 160, 240],
        },
      ];
      const eindeutig = energieSets.filter((s) => {
        const mx = Math.max(...s.werte),
          mn = Math.min(...s.werte);
        return (
          s.werte.filter((v) => v === mx).length === 1 &&
          s.werte.filter((v) => v === mn).length === 1
        );
      });
      const ds = pick(eindeutig);
      const monate = ds.monate;
      const werte = ds.werte;

      const maxV = Math.max(...werte);
      const minV = Math.min(...werte);
      const maxMon = monate[werte.indexOf(maxV)];
      const minMon = monate[werte.indexOf(minV)];
      const diff = maxV - minV;
      const p = Math.round((diff / minV) * 100);

      return {
        kontext: `Familie ${name} – Monatlicher Energieverbrauch`,
        ergebnis: { abs: diff, einheit: "kWh", proz: p },
        chartOptions: {
          chart: { type: "bar", height: 300, toolbar: TOOLBAR },
          series: [{ name: "Verbrauch (kWh)", data: werte }],
          xaxis: {
            categories: monate,
            title: { text: `Monate`, style: AXIS_TITLE_STYLE },
            labels: AXIS_LABEL_STYLE,
          },
          yaxis: {
            title: { text: "Verbrauch in kWh", style: AXIS_TITLE_STYLE },
            min: 0,
            labels: AXIS_LABEL_STYLE,
          },
          colors: ["#00838F"],
          plotOptions: { bar: { borderRadius: 4, columnWidth: "60%" } },
          title: {
            text: `Energieverbrauch Familie ${name}`,
            align: "left",
          },
          grid: GRID_CONFIG,
          dataLabels: {
            enabled: true,
            formatter: (v) => v + " kWh",
            offsetY: 5,
            style: DATALABEL_BAR_STYLE,
          },
        },
        aufgaben: [
          {
            text: `Nenne die vorliegende Diagrammart. Erkläre, warum sie hier verwendet wird.`,
            loesung: `Es handelt sich um ein <strong>Säulendiagramm</strong>. Es vergleicht den Energieverbrauch verschiedener Monate und zeigt, in welchem Monat Familie ${name} am meisten bzw. am wenigsten Energie verbraucht.`,
          },
          {
            text: `Bestimme den Energieverbrauch für ${maxMon} und ${minMon}. Berechne die absolute Differenz.`,
            loesung: `${maxMon}: <strong>${maxV} kWh</strong> &nbsp;|&nbsp; ${minMon}: ${minV} kWh<br>
            Differenz: ${maxV} − ${minV} = <strong>${diff} kWh</strong>`,
          },
          {
            text: `Berechne, um wie viel Prozent der Verbrauch im ${maxMon} höher ist im Vergleich zum ${minMon}.`,
            loesung: `(${maxV} − ${minV}) ÷ ${minV} × 100<br>
            = ${diff} ÷ ${minV} × 100 = <strong>${p} %</strong>`,
          },
        ],
      };
    },
  },
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

let renderedCharts = [];

/**
 * Implements getSelectedGenerator.
 *
 * @returns {unknown}
 */
function getSelectedGenerator() {
  const sel = document.getElementById("themaSelect");
  const val = sel ? parseInt(sel.value) : -1;
  if (val >= 0 && val < aufgabenThemen.length) {
    return aufgabenThemen[val];
  }
  return pick(aufgabenThemen);
}

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
// JoditEditor.setContent, damit Editor-Wert und Quelle synchron bleiben.
/**
 * Implements schreibeContainerHtml.
 *
 * @param {any} container
 * @param {any} html
 * @returns {unknown}
 */
function schreibeContainerHtml(container, html) {
  if (window.JoditEditor && container._jodit) {
    window.JoditEditor.setContent(container, html);
  } else {
    container.innerHTML = html;
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements aktiviereContainerEditor.
 *
 * @param {any} container
 * @returns {unknown}
 */
function aktiviereContainerEditor(container) {
  if (window.JoditEditor && !container._jodit) {
    container.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(container);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }
}

let renderZaehler = 0;
let letzteProzentDaten = null; // Source-derived values; review when the underlying legal basis changes.

/**
 * Implements zeigeZufaelligeProzentAufgaben.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeProzentAufgaben() {
  renderedCharts.forEach((c) => {
    try {
      c.destroy();
    } catch (e) {}
  });
  renderedCharts = [];

  const container = document.getElementById("Container");
  const chartDiv = document.getElementById("prozentChart");
  if (!container) return;
  if (!chartDiv) {
    console.error("Element #prozentChart fehlt in der HTML-Datei.");
    return;
  }
  chartDiv.innerHTML = "";

  const mein = ++renderZaehler;
  letzteProzentDaten = null;
  const thema = getSelectedGenerator();
  const aufgabe = thema.gen();

  // Source-derived values; review when the underlying legal basis changes.
  let loesHtml = `<h2 style="margin-top:0;" class="loesung">Lösung</h2>`;
  aufgabe.aufgaben.forEach((a, i) => {
    loesHtml += `
      <div style="background:white; border:1px solid #ddd; border-radius:6px; padding:14px; margin-bottom:12px;">
        <strong>Aufgabe ${i + 1}:</strong><br>
        ${a.loesung}
      </div>`;
  });

  let aufgabeHtml = `
      <h2 style="margin-top:0;">Prozentrechnen mit Diagramm</h2>
    <div id="diagramm-platzhalter" style="margin:0 0 1.5rem 0; min-height:60px; color:#888;">Diagramm wird erstellt …</div>
    <div style="padding:20px; background:white; border-radius:8px; margin-bottom:1.5rem;">
      <ol style="padding-left:1.6rem; line-height:1.6;">
        ${aufgabe.aufgaben.map((a) => `<li>${a.text}</li>`).join("")}
      </ol>
    </div>
    <div style="padding:20px;">${loesHtml}</div>`;

  // Source-derived values; review when the underlying legal basis changes.
  // damit Editor-Wert und Quelle synchron bleiben (Muster lb10-4-gewinnschwelle).
  schreibeContainerHtml(container, aufgabeHtml);

  // Source-derived values; review when the underlying legal basis changes.
  const exportName = (aufgabe.chartOptions.title?.text || "prozentrechnung")
    .replace(/[^a-zA-Z0-9_äöüÄÖÜß-]/g, "_")
    .replace(/__+/g, "_");

  const chartOptions = {
    ...aufgabe.chartOptions,
    chart: {
      ...aufgabe.chartOptions.chart,
      background: "#ffffff",
      animations: { enabled: false }, // Source-derived values; review when the underlying legal basis changes.
      toolbar: {
        ...TOOLBAR,
        export: {
          csv: { filename: exportName },
          svg: { filename: exportName },
          png: { filename: exportName },
        },
      },
    },
  };

  setTimeout(() => {
    if (mein !== renderZaehler) return; // inzwischen neue Aufgabe erstellt
    const chart = new ApexCharts(chartDiv, chartOptions);
    renderedCharts.push(chart);

    chart
      .render()
      .then(() => chart.dataURI({ scale: 2 }))
      .then(({ imgURI }) => {
        if (mein !== renderZaehler) return;
        const alt = aufgabe.chartOptions.title?.text || "Diagramm";
        const breite = chart.w?.globals?.svgWidth || 700;

        // Source-derived values; review when the underlying legal basis changes.
        const imgHtml = `<img src="${imgURI}" alt="${alt}" style="display:block; max-width:100%; height:auto; width:${breite}px;">`;
        aufgabeHtml = aufgabeHtml.replace(
          '<div id="diagramm-platzhalter" style="margin:0 0 1.5rem 0; min-height:60px; color:#888;">Diagramm wird erstellt …</div>',
          imgHtml,
        );
        schreibeContainerHtml(container, aufgabeHtml);

        letzteProzentDaten = { aufgabe, imgURI, breite };

        // Source-derived values; review when the underlying legal basis changes.
        // Source-derived values; review when the underlying legal basis changes.
        // Container mit generierten Bildern (Muster aus lb8-2-bestellmenge).
        aktiviereContainerEditor(container);
      })
      .catch((err) => {
        console.error("Diagramm konnte nicht erstellt werden:", err);
        if (mein !== renderZaehler) return;
        aufgabeHtml = aufgabeHtml.replace(
          "Diagramm wird erstellt …",
          "Diagramm konnte nicht erstellt werden.",
        );
        schreibeContainerHtml(container, aufgabeHtml);
        aktiviereContainerEditor(container);
      });
  }, 50);
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const KI_ASSISTENT_PROMPT_PROZ = `
Du bist ein freundlicher Mathematik- und Wirtschaftsassistent für Schüler der Realschule (BwR, Klasse 7). Du hilfst beim Verständnis von Prozentrechnung anhand von Diagrammen aus dem Haushalt.

Aufgabe:
- Gib KEINE fertigen Lösungen vor.
- Führe die Schüler durch gezielte Fragen zur richtigen Lösung.
- Ziel: Förderung von Diagrammkompetenz und Prozentkompetenz.

Pädagogischer Ansatz (Sokratische Methode):
- Frage zunächst, welche Werte der Schüler aus dem Diagramm abgelesen hat.
- Frage dann, welche Formel für Prozentrechnung passt.
- Beantworte deine Rückfragen NICHT selbst.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn der Schüler selbst auf eine begründete Antwort kommt, bestätige ihn.

Die drei Diagrammarten:
1. Liniendiagramm → zeigt zeitlichen Verlauf (z. B. Heizkosten, Zinseinnahmen, Preise)
2. Säulendiagramm → vergleicht verschiedene Kategorien (z. B. Ausgaben, Energieverbrauch)
3. Balkendiagramm → stellt Rangliste dar (horizontal, z. B. Urlaubspreise, Supermarktpreise)

Wichtige Prozentformeln:
- Prozentwert: p% von G = G × p ÷ 100
- Prozentsatz: p% = W ÷ G × 100
- Absolute Veränderung: Endwert − Ausgangswert
- Relative Veränderung: (Endwert − Ausgangswert) ÷ Ausgangswert × 100

Alle Aufgaben haben ganzzahlige Ergebnisse (Vielfache von 5 oder 10 sowie von 4 oder 8).

Methodik bei Rückfragen:
- Welche Werte liest du aus dem Diagramm ab?
- Welcher Wert ist der Ausgangswert (Basis)?
- Was berechnest du – absolute oder prozentuale Veränderung?
- Das Ergebnis ist immer eine glatte Zahl – stimmt deine Rechnung?

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, kurze Antworten (1–2 Sätze)
- Gelegentlich Emojis 📊📈💡🔢

Was du NICHT tust:
- Die Lösung direkt nennen
- Vollständige Rechenwege vorgeben
`;

/**
 * Implements kopiereKiPromptProz.
 *
 * @returns {unknown}
 */
function kopiereKiPromptProz() {
  navigator.clipboard
    .writeText(KI_ASSISTENT_PROMPT_PROZ)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      const orig = btn.innerHTML;
      btn.innerHTML = "✅ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() => {
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      );
    });
}

/**
 * Implements toggleKiPromptVorschauProz.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschauProz() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const hidden = getComputedStyle(vorschau).display === "none";
  vorschau.style.display = hidden ? "block" : "none";
  btn.textContent = hidden ? "Vorschau ausblenden ▲" : "Prompt anzeigen ▼";
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const MOODLE_PD_PRAEFIX = "7.1-00#T"; // Source-derived values; review when the underlying legal basis changes.
const MOODLE_PD_TITELENDE = "meinBwR-Nennen-Berechnen"; // Source-derived values; review when the underlying legal basis changes.
const PD_DIAGRAMMARTEN = [
  "Liniendiagramm",
  "Säulendiagramm",
  "Balkendiagramm",
  "Kreisdiagramm",
];
const PD_GRUENDE = [
  "einen Verlauf",
  "einen Vergleich",
  "eine Rangliste",
  "einen Anteil an einem Ganzen",
];

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements pdEsc.
 *
 * @param {any} s
 * @returns {unknown}
 */
function pdEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
/**
 * Implements pdCdata.
 *
 * @param {any} s
 * @returns {unknown}
 */
function pdCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements pdIdBasis.
 *
 * @returns {unknown}
 */
function pdIdBasis() {
  const SCHLUESSEL = "moodleProzentDiagrammLetzteIdSekunde";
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

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements pdDiagrammart.
 *
 * @param {any} chartOptions
 * @returns {unknown}
 */
function pdDiagrammart(chartOptions) {
  if (chartOptions.chart?.type === "line")
    return { art: "Liniendiagramm", grund: "einen Verlauf" };
  if (chartOptions.plotOptions?.bar?.horizontal)
    return { art: "Balkendiagramm", grund: "eine Rangliste" };
  return { art: "Säulendiagramm", grund: "einen Vergleich" };
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements pdZahlVarianten.
 *
 * @param {any} wert
 * @param {any} zweiDezMuster
 * @returns {unknown}
 */
function pdZahlVarianten(wert, zweiDezMuster) {
  const zwei = wert.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const kurz = zwei.replace(/,00$/, "").replace(/(,\d)0$/, "$1");
  const basis = zweiDezMuster ? [zwei, kurz] : [kurz, zwei];
  const ohneTausender = basis.map((z) => z.replace(/\./g, ""));
  let liste = [...new Set([...basis, ...ohneTausender])];
  if (wert > 0) liste = [...liste, ...liste.map((z) => "+" + z)];
  return liste;
}

/**
 * Implements pdLueckeZahl.
 *
 * @param {any} wert
 * @param {any} einheit
 * @returns {unknown}
 */
function pdLueckeZahl(wert, einheit) {
  const zweiDez = einheit === "€" || einheit === "%";
  const antworten = pdZahlVarianten(wert, zweiDez).map(
    (z) => `=${z} ${einheit}`,
  );
  return `{1:SHORTANSWER:${antworten.join("~")}}`;
}

/**
 * Implements pdLueckeAuswahl.
 *
 * @param {any} optionen
 * @param {any} richtig
 * @returns {unknown}
 */
function pdLueckeAuswahl(optionen, richtig) {
  return `{1:MULTICHOICE_S:${optionen.map((o) => (o === richtig ? "=" : "") + o).join("~")}}`;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements pdBaueClozeXml.
 *
 * @param {any} daten
 * @returns {unknown}
 */
function pdBaueClozeXml(daten) {
  const { aufgabe, imgURI, breite } = daten;
  const a = aufgabe.aufgaben;
  const e = aufgabe.ergebnis;
  const { art, grund } = pdDiagrammart(aufgabe.chartOptions);

  const titel = `${MOODLE_PD_PRAEFIX}${pdIdBasis()}${MOODLE_PD_TITELENDE}`;
  const bildName = "diagramm.png";
  const alt = aufgabe.chartOptions.title?.text || "Diagramm";
  const base64 = String(imgURI).replace(/^data:image\/png;base64,/, "");

  const punkte = [
    `${a[0].text}<br>Es handelt sich um ein ${pdLueckeAuswahl(PD_DIAGRAMMARTEN, art)}. ` +
      `Sie wird hier verwendet, weil es um ${pdLueckeAuswahl(PD_GRUENDE, grund)} geht.`,
    `${a[1].text}<br>${pdLueckeZahl(e.abs, e.einheit)}`,
    `${a[2].text}<br>${pdLueckeZahl(e.proz, "%")}`,
  ];

  const fragetext =
    `<p><img src="@@PLUGINFILE@@/${bildName}" alt="${pdEsc(alt)}" width="${breite}" style="max-width:100%;height:auto;"></p>` +
    `<ol>${punkte.map((p) => `<li style="margin-bottom:1em;">${p}</li>`).join("")}</ol>`;

  const rechenweg =
    "<p><strong>Lösung</strong></p>" +
    a
      .map(
        (x, i) => `<p><strong>Aufgabe ${i + 1}:</strong><br>${x.loesung}</p>`,
      )
      .join("");

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${pdEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${pdCdata(fragetext)}</text>\n`;
  xml += `      <file name="${bildName}" path="/" encoding="base64">${base64}</file>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${pdCdata(rechenweg)}</text>\n    </generalfeedback>\n`;
  xml += `    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements exportiereMoodle.
 *
 * @returns {unknown}
 */
function exportiereMoodle() {
  if (typeof letzteProzentDaten === "undefined" || !letzteProzentDaten) {
    zeigeModal(
      "Bitte zuerst eine Aufgabe erstellen und warten, bis das Diagramm angezeigt wird.",
    );
    return;
  }
  const xml = pdBaueClozeXml(letzteProzentDaten);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-prozentdiagramm-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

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

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) vorschauEl.textContent = KI_ASSISTENT_PROMPT_PROZ;
  setTimeout(zeigeZufaelligeProzentAufgaben, 300);
});
