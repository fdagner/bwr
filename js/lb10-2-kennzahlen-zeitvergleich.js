/**
 * @file Kennzahlen-Zeitvergleich (BwR 10, Lernbereich 10.2): erzeugt für die
 * letzten fünf Jahre zufällige Kennzahlenwerte (positiv/negativ/gemischt
 * steuerbar), zeigt sie bearbeitbar in einer Tabelle und als ApexCharts-
 * Liniendiagramm an und stellt daraus eine Vergleichsaufgabe mit Lösung.
 */

const KZ_ZEIT_KENNZAHLEN = [
  {
    id: "barLiq",
    label: "Barliquidität",
    min: 8,
    max: 35,
    gueltigMin: 0,
    gueltigMax: 100,
    farbe: "#1f77b4",
    start: true,
    massnahme:
      "Flüssige Mittel erhöhen (z. B. Forderungen schneller einziehen) und/oder kurzfristige Verbindlichkeiten senken.",
  },
  {
    id: "einzugsLiq",
    label: "Einzugsliquidität",
    min: 80,
    max: 150,
    gueltigMin: 0,
    gueltigMax: 200,
    farbe: "#ff7f0e",
    start: false,
    massnahme:
      "Forderungen schneller einziehen (kürzere Zahlungsziele, besseres Mahnwesen) und kurzfristige Verbindlichkeiten abbauen.",
  },
  {
    id: "deckung1",
    label: "Anlagendeckung I",
    min: 45,
    max: 110,
    gueltigMin: 0,
    gueltigMax: 200,
    farbe: "#2ca02c",
    start: false,
    massnahme:
      "Eigenkapital stärken (Gewinne thesaurieren, Einlage) und/oder Anlagevermögen verringern.",
  },
  {
    id: "deckung2",
    label: "Anlagendeckung II",
    min: 85,
    max: 160,
    gueltigMin: 0,
    gueltigMax: 300,
    farbe: "#d62728",
    start: false,
    massnahme:
      "Langfristiges Fremdkapital erhöhen und/oder kurzfristige Verbindlichkeiten in langfristiges Fremdkapital umschulden.",
  },
  {
    id: "ekRent",
    label: "Eigenkapitalrentabilität",
    min: 3,
    max: 20,
    gueltigMin: 0,
    gueltigMax: 100,
    farbe: "#9467bd",
    start: true,
    massnahme:
      "Gewinn steigern (Umsatz erhöhen, Kosten senken) und Eigenkapital angemessen verzinsen.",
  },
];

const KZ_ZEIT_TENDENZEN = {
  positiv: "steigend",
  negativ: "fallend",
  stabil: "stabil",
  gemischt: "gemischt",
  zufall: "zufall",
};

let kzZeitDaten = null;
let kzZeitChart = null;
let kzAufgabeSichtbar = true;
let kzDiagrammImgURI = "";
let kzChartGeneration = 0;
let kzErstaufgabeAusstehend = true;
let kzLetzteAufgabeAnzahl = 0;

/**
 * Zeigt oder verbirgt den Validierungshinweis unter der Tabelle.
 *
 * @param {string} text Hinweis (leer = ausblenden).
 * @returns {void}
 */
function kzValidierungHinweis(text) {
  const el = document.getElementById("kzValidierungHinweis");
  if (!el) return;
  el.textContent = text || "";
  el.style.display = text ? "block" : "none";
}

/**
 * Escaped Text für die HTML-Ausgabe.
 *
 * @param {string} text Text.
 * @returns {string} HTML-sicherer Text.
 */
function kzEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Rundet auf eine Nachkommastelle.
 *
 * @param {number} wert Zahl.
 * @returns {number} Gerundete Zahl.
 */
function kzRunde(wert) {
  return Math.round(Number(wert) * 10) / 10;
}

/**
 * Begrenzt einen Wert auf min/max.
 *
 * @param {number} wert Zahl.
 * @param {number} min Minimum.
 * @param {number} max Maximum.
 * @returns {number} Begrenzter Wert.
 */
function kzClamp(wert, min, max) {
  return Math.min(max, Math.max(min, Number(wert)));
}

/**
 * Formatiert eine Prozentzahl mit einer Nachkommastelle.
 *
 * @param {number} wert Zahl.
 * @returns {string} Formatierter Prozenttext.
 */
function kzProzentText(wert) {
  return (
    Number(wert).toLocaleString("de-DE", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }) + " %"
  );
}

/**
 * Liefert die fünf Jahre (Vorjahr bis aktuelles Jahr).
 *
 * @returns {Array<number>} Jahre aufsteigend.
 */
function kzJahre() {
  const aktuell = new Date().getFullYear();
  const jahre = [];
  for (let i = 4; i >= 0; i--) jahre.push(aktuell - i);
  return jahre;
}

/**
 * Grauer Punkte-Tag für Aufgaben- und Lösungsköpfe.
 *
 * @param {number} punkte Punkte.
 * @returns {string} HTML.
 */
function kzPunkteTag(punkte) {
  return (
    `<span style="display:inline-block;padding:2px 10px;border-radius:12px;` +
    `background:#eceff3;color:#5a6672;font-size:12px;font-weight:600;` +
    `line-height:1.7;letter-spacing:0.02em;white-space:nowrap;vertical-align:middle;">` +
    `${punkte} ${punkte === 1 ? "Punkt" : "Punkte"}</span>`
  );
}

/**
 * Liefert die Beschriftungen der Jahre für Tabelle, Diagramm und Aufgabe.
 *
 * @returns {Array<string>} Jahresbeschriftungen.
 */
function kzZeitLabels() {
  if (!kzZeitDaten) return [];
  const select = document.getElementById("kzBeschriftung");
  if (select && select.value === "jahr1") {
    return kzZeitDaten.jahre.map((_, index) => `Jahr ${index + 1}`);
  }
  return kzZeitDaten.jahre.map(String);
}

/**
 * Erzeugt eine Wertereihe passend zur gewünschten Richtung.
 *
 * @param {Object} kennzahl Kennzahl-Konfiguration.
 * @param {string} richtung `steigend`, `fallend`, `stabil` oder `zufall`.
 * @param {number} anzahl Anzahl der Jahre.
 * @returns {Array<number>} Werte.
 */
function kzErzeugeReihe(kennzahl, richtung, anzahl) {
  const spanne = kennzahl.max - kennzahl.min;
  if (richtung === "steigend" || richtung === "fallend") {
    const werte = [];
    for (let i = 0; i < anzahl; i++) {
      const anteil = (i + 0.15 + Math.random() * 0.7) / anzahl;
      werte.push(kzRunde(kennzahl.min + anteil * spanne));
    }
    werte.sort((a, b) => a - b);
    if (richtung === "fallend") werte.reverse();
    return werte;
  }
  if (richtung === "stabil") {
    const mitte = kennzahl.min + (0.35 + Math.random() * 0.3) * spanne;
    const schwankung = spanne * 0.08;
    const werte = [];
    for (let i = 0; i < anzahl; i++) {
      werte.push(
        kzRunde(
          kzClamp(
            mitte + (Math.random() * 2 - 1) * schwankung,
            kennzahl.min,
            kennzahl.max,
          ),
        ),
      );
    }
    return werte;
  }
  const werte = [];
  for (let i = 0; i < anzahl; i++) {
    werte.push(kzRunde(kennzahl.min + Math.random() * spanne));
  }
  return werte;
}

/**
 * Richtung für eine Kennzahl je nach gewählter Tendenz.
 *
 * @param {string} tendenz Tendenz-Auswahl.
 * @param {number} index Index der Kennzahl.
 * @returns {string} Richtung.
 */
function kzRichtung(tendenz, index) {
  if (tendenz === "gemischt") {
    return ["steigend", "fallend", "stabil"][
      Math.floor(Math.random() * 3)
    ];
  }
  if (tendenz === "zufall") return "zufall";
  return KZ_ZEIT_TENDENZEN[tendenz] || "zufall";
}

/**
 * Erzeugt die Richtungen für alle Kennzahlen bei „Gemischt“ und stellt
 * sicher, dass ausgewählte Kennzahlen nicht alle dieselbe Richtung haben.
 *
 * @param {string} tendenz Tendenz-Auswahl.
 * @returns {Object<string, string>} Richtung je Kennzahl-ID.
 */
function kzRichtungenFuerAlle(tendenz) {
  const richtungen = {};
  KZ_ZEIT_KENNZAHLEN.forEach((kennzahl, index) => {
    richtungen[kennzahl.id] = kzRichtung(tendenz, index);
  });
  if (tendenz === "gemischt") {
    const auswahl = kzAusgewaehlteKennzahlen();
    if (auswahl.length >= 2) {
      const ersteRichtung = Math.random() < 0.5 ? "steigend" : "fallend";
      richtungen[auswahl[0].id] = ersteRichtung;
      richtungen[auswahl[1].id] =
        ersteRichtung === "steigend" ? "fallend" : "steigend";
    }
  }
  return richtungen;
}

/**
 * Erzeugt neue 5-Jahres-Daten für alle Kennzahlen und den Branchendurchschnitt.
 *
 * @returns {void}
 */
function kzErzeugeDaten() {
  const tendenz = document.getElementById("kzTendenz").value;
  const jahre = kzJahre();
  const werte = {};
  const branche = {};
  const richtungen = kzRichtungenFuerAlle(tendenz);
  KZ_ZEIT_KENNZAHLEN.forEach((kennzahl) => {
    werte[kennzahl.id] = kzErzeugeReihe(
      kennzahl,
      richtungen[kennzahl.id] || "zufall",
      jahre.length,
    );
    branche[kennzahl.id] = kzRunde(
      kennzahl.min + Math.random() * (kennzahl.max - kennzahl.min),
    );
  });
  kzZeitDaten = {
    jahre: jahre,
    werte: werte,
    branche: branche,
  };
  kzRenderAlles();
}

/**
 * Liefert den Firmennamen aus der Unternehmensauswahl.
 *
 * @returns {string} Firmenname.
 */
function kzFirmenName() {
  const select = document.getElementById("kzUnternehmen");
  return (select && select.value) || "Musterunternehmen";
}

/**
 * Ausgewählte Kennzahlen anhand der Checkboxen.
 *
 * @returns {Array<Object>} Ausgewählte Kennzahlen.
 */
function kzAusgewaehlteKennzahlen() {
  return KZ_ZEIT_KENNZAHLEN.filter((kennzahl) => {
    const checkbox = document.querySelector(
      `.kz-check[data-kennzahl="${kennzahl.id}"]`,
    );
    return !!(checkbox && checkbox.checked);
  });
}

/**
 * Baut die bearbeitbare Wertetabelle.
 *
 * @param {Array<Object>} auswahl Ausgewählte Kennzahlen.
 * @returns {void}
 */
function kzRenderTabelle() {
  const wrap = document.getElementById("kzTabelleWrap");
  if (!wrap || !kzZeitDaten) return;
  const auswahl = kzAusgewaehlteKennzahlen();
  if (!auswahl.length) {
    wrap.innerHTML =
      '<p class="kz-hinweis">Bitte mindestens eine Kennzahl auswählen.</p>';
    return;
  }
  kzValidierungHinweis("");
  let html =
    '<table class="kz-tabelle"><thead><tr><th>Jahr</th>' +
    auswahl
      .map((k) => `<th>${kzEsc(k.label)}</th>`)
      .join("") +
    "</tr></thead><tbody>";
  const labels = kzZeitLabels();
  kzZeitDaten.jahre.forEach((jahr, index) => {
    html += `<tr><td>${labels[index]}</td>`;
    auswahl.forEach((k) => {
      html += `<td><input type="number" class="kz-wert-input" data-id="${k.id}" data-index="${index}" step="0.1" min="${k.gueltigMin}" max="${k.gueltigMax}" value="${kzZeitDaten.werte[k.id][index]}" aria-label="${kzEsc(k.label)} ${labels[index]} in Prozent"></td>`;
    });
    html += "</tr>";
  });
  html += `<tr class="kz-branche-zeile"><td>Branchendurchschnitt (Ø 5 Jahre)</td>`;
  auswahl.forEach((k) => {
    html += `<td><input type="number" class="kz-branche-input" data-id="${k.id}" step="0.1" min="${k.gueltigMin}" max="${k.gueltigMax}" value="${kzZeitDaten.branche[k.id]}" aria-label="Branchendurchschnitt ${kzEsc(k.label)} in Prozent"></td>`;
  });
  html += "</tr>";
  html += "</tbody></table>";
  wrap.innerHTML = html;
}

/**
 * Validiert eine Eingabe gegen den realistischen Wertebereich der Kennzahl.
 *
 * @param {HTMLInputElement} input Eingabefeld.
 * @param {Object} kennzahl Kennzahl-Konfiguration.
 * @returns {number|null} Gerundeter Wert oder `null` bei ungültiger Eingabe.
 */
function kzValidiereInput(input, kennzahl) {
  const wert = Number(input.value);
  const gueltig =
    input.value !== "" &&
    Number.isFinite(wert) &&
    wert >= kennzahl.gueltigMin &&
    wert <= kennzahl.gueltigMax;
  if (!gueltig) {
    input.classList.add("kz-invalid");
    kzValidierungHinweis(
      `${kennzahl.label}: Bitte einen Wert zwischen ${kennzahl.gueltigMin} % und ${kennzahl.gueltigMax} % eingeben.`,
    );
    return null;
  }
  input.classList.remove("kz-invalid");
  if (
    !document.querySelector(
      ".kz-wert-input.kz-invalid, .kz-branche-input.kz-invalid",
    )
  ) {
    kzValidierungHinweis("");
  }
  return kzRunde(wert);
}

/**
 * Erstellt bzw. aktualisiert das ApexCharts-Liniendiagramm.
 *
 * @returns {void}
 */
function kzRenderChart() {
  const chartElement = document.getElementById("kzChart");
  if (!chartElement || !kzZeitDaten) return;
  const generation = ++kzChartGeneration;
  if (kzZeitChart) {
    try {
      kzZeitChart.destroy();
    } catch (e) {}
    kzZeitChart = null;
  }
  const auswahl = kzAusgewaehlteKennzahlen();
  if (!auswahl.length) {
    kzDiagrammImgURI = "";
    chartElement.innerHTML =
      '<p class="kz-hinweis">Bitte mindestens eine Kennzahl auswählen.</p>';
    return;
  }
  if (typeof ApexCharts === "undefined") {
    kzDiagrammImgURI = "";
    chartElement.innerHTML =
      '<p class="kz-hinweis">Das Diagramm konnte nicht geladen werden.</p>';
    return;
  }
  chartElement.innerHTML = "";

  // Datenreihen und Farben aus den ausgewählten Kennzahlen aufbauen
  const series = [];
  const colors = [];
  auswahl.forEach((k) => {
    series.push({
      name: k.label,
      data: kzZeitDaten.werte[k.id]
        .map((wert) => Number(wert))
        .concat(null),
    });
    colors.push(k.farbe);
  });

  const labels = kzZeitLabels();
  const letzteJahr = labels[labels.length - 1];
  const buchstaben = {};
  const nameZuBuchstabe = {};
  auswahl.forEach((k, index) => {
    const buchstabe = String.fromCharCode(65 + index);
    buchstaben[k.id] = buchstabe;
    nameZuBuchstabe[k.label] = buchstabe;
  });
  const alleWerte = [];
  auswahl.forEach((k) => {
    kzZeitDaten.werte[k.id].forEach((wert) => alleWerte.push(Number(wert)));
  });
  const maxDaten = Math.max(...alleWerte, 1);
  const yMax = Math.max(10, Math.ceil((maxDaten * 1.15) / 10) * 10);
  const labelAbstand = yMax * 0.11;
  const beschriftungen = auswahl.map((k) => {
    const werte = kzZeitDaten.werte[k.id];
    return { label: buchstaben[k.id], y: Number(werte[werte.length - 1]) };
  });
  beschriftungen.sort((a, b) => a.y - b.y);
  let vorherigePosition = -Infinity;
  beschriftungen.forEach((eintrag) => {
    eintrag.labelY =
      eintrag.y < vorherigePosition + labelAbstand
        ? vorherigePosition + labelAbstand
        : eintrag.y;
    vorherigePosition = eintrag.labelY;
  });
  const maxErlaubt = yMax - labelAbstand * 0.45;
  const ueberstand = vorherigePosition - maxErlaubt;
  if (ueberstand > 0) {
    beschriftungen.forEach((eintrag) => {
      eintrag.labelY -= ueberstand;
    });
  }
  const minErlaubt = labelAbstand * 0.25;
  if (beschriftungen.length && beschriftungen[0].labelY < minErlaubt) {
    const versatz = minErlaubt - beschriftungen[0].labelY;
    beschriftungen.forEach((eintrag) => {
      eintrag.labelY += versatz;
    });
  }
  const reihenBeschriftung = beschriftungen.map((eintrag) => ({
    x: letzteJahr,
    y: eintrag.labelY,
    marker: { size: 0, strokeWidth: 0 },
    label: {
      text: eintrag.label,
      textAnchor: "start",
      offsetX: 12,
      offsetY: 13,
      style: {
        background: "#ffffff",
        color: "#111111",
        fontSize: "13px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 600,
        padding: { top: 2, bottom: 2, left: 4, right: 4 },
      },
    },
  }));

  const heute = new Date();
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const pad2 = (n) => String(n).padStart(2, "0");
  const datum = `${heute.getFullYear()}-${pad2(heute.getMonth() + 1)}-${pad2(heute.getDate())}`;
  const exportName = `${datum}-kennzahlen-Zeitvergleich`;

  // Chart-Optionen mit Achsen, Legende und Tooltips definieren
  const options = {
    chart: {
      type: "line",
      width: "100%",
      height: 340,
      background: "#fff",
      fontFamily: "inherit",
      fontSize: "14px",
      animations: { enabled: false },
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: false,
          zoom: false,
          zoomin: false,
          zoomout: false,
          pan: false,
          reset: false,
        },
        export: {
          csv: { filename: exportName },
          svg: { filename: exportName },
          png: { filename: exportName },
        },
      },
    },
    series: series,
    colors: colors,
    stroke: { curve: "straight", width: 3 },
    markers: { size: 5, hover: { size: 7 } },
    dataLabels: { enabled: false },
    annotations: { points: reihenBeschriftung },
    xaxis: {
      categories: labels.concat(""),
      title: {
        text: "Jahr",
        style: { fontSize: "15px", fontWeight: 600, color: "#263238" },
      },
      labels: {
        style: { fontSize: "14px", colors: "#333" },
      },
    },
    yaxis: {
      min: 0,
      max: yMax,
      title: {
        text: "Wert in %",
        style: { fontSize: "15px", fontWeight: 600, color: "#263238" },
      },
      labels: {
        style: { fontSize: "14px", colors: "#333" },
        formatter: (wert) => `${Number(wert).toFixed(0)} %`,
      },
    },
    grid: {
      borderColor: "#d9dee3",
      strokeDashArray: 3,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
    },
    legend: {
      show: true,
      showForSingleSeries: true,
      position: "bottom",
      fontSize: "14px",
      markers: { size: 7 },
      formatter: function (seriesName) {
        const buchstabe = nameZuBuchstabe[seriesName];
        return buchstabe ? `${buchstabe}: ${seriesName}` : seriesName;
      },
    },
    tooltip: {
      style: { fontSize: "14px" },
      y: {
        formatter: (wert) =>
          `${Number(wert).toLocaleString("de-DE", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })} %`,
      },
    },
  };
  // Diagramm rendern und Bild für die Aufgabe erzeugen
  const chart = new ApexCharts(chartElement, options);
  kzZeitChart = chart;
  Promise.resolve(chart.render()).then(async () => {
    if (generation !== kzChartGeneration) return;
    try {
      const { imgURI } = await chart.dataURI({ scale: 2 });
      if (generation !== kzChartGeneration) return;
      kzDiagrammImgURI = imgURI || "";
    } catch (e) {
      if (generation === kzChartGeneration) kzDiagrammImgURI = "";
    }
    if (generation !== kzChartGeneration) return;
    if (kzErstaufgabeAusstehend && kzAufgabeSichtbar) {
      kzErstaufgabeAusstehend = false;
      kzRenderAufgabe();
    }
  });
}

/**
 * Beurteilungstext für eine Kennzahl.
 *
 * @param {number} nummer Laufende Nummer der Kennzahl.
 * @param {Object} kennzahl Kennzahl-Konfiguration.
 * @param {Array<number>} werte Werte.
 * @param {number} branche Branchendurchschnitt.
 * @param {Array<string>} jahre Jahresbeschriftungen.
 * @returns {string} HTML-Block.
 */
function kzKennzahlAnalyseHtml(nummer, kennzahl, werte, branche, jahre) {
  const zahlen = werte.map(Number);
  const erst = zahlen[0];
  const letzt = zahlen[zahlen.length - 1];
  const diff = letzt - erst;
  const branchDiff = letzt - branche;
  const maxWert = Math.max(...zahlen);
  const minWert = Math.min(...zahlen);
  const maxJahr = jahre[zahlen.indexOf(maxWert)];
  const minJahr = jahre[zahlen.indexOf(minWert)];
  const eps = 0.05;
  let entwicklung;
  let beurteilung;
  if (diff > eps) {
    entwicklung = `steigt um ${kzProzentText(Math.abs(diff)).replace(" %", "")} Prozentpunkte`;
    beurteilung =
      branchDiff >= 0
        ? "positive Entwicklung; der aktuelle Wert liegt über dem Branchendurchschnitt."
        : "positive Entwicklung; der aktuelle Wert liegt aber noch unter dem Branchendurchschnitt.";
  } else if (diff < -eps) {
    entwicklung = `sinkt um ${kzProzentText(Math.abs(diff)).replace(" %", "")} Prozentpunkte`;
    beurteilung =
      branchDiff >= 0
        ? "rückläufige Entwicklung; der aktuelle Wert liegt noch über dem Branchendurchschnitt."
        : "negative Entwicklung; der aktuelle Wert liegt auch unter dem Branchendurchschnitt.";
  } else {
    entwicklung = "bleibt nahezu unverändert";
    beurteilung =
      branchDiff >= 0
        ? "stabile Entwicklung auf einem Niveau über dem Branchendurchschnitt."
        : "stabile Entwicklung auf einem Niveau unter dem Branchendurchschnitt.";
  }
  const branchRichtung = branchDiff >= 0 ? "über" : "unter";
  const branchAbstand = kzProzentText(Math.abs(branchDiff)).replace(" %", "");
  const definitionSpanne = Math.max(1, kennzahl.max - kennzahl.min);
  const werteSpanne = maxWert - minWert;
  const relativeSpanne = werteSpanne / definitionSpanne;
  const relativeDiff = Math.abs(diff) / definitionSpanne;
  let verlauf;
  if (relativeSpanne <= 0.22) {
    verlauf = "Die Werte sind überwiegend stabil.";
  } else if (
    relativeDiff >= 0.22 &&
    relativeDiff >= relativeSpanne * 0.5 &&
    Math.abs(diff) > eps
  ) {
    verlauf =
      diff > 0
        ? "Die Werte steigen insgesamt deutlich."
        : "Die Werte sinken insgesamt deutlich.";
  } else {
    verlauf = "Die Werte schwanken deutlich und springen zwischen den Jahren.";
  }
  const guteLage = letzt >= branche && diff >= -eps;
  const massnahmeText = guteLage
    ? `Keine Maßnahme erforderlich – die Kennzahl liegt über dem Branchendurchschnitt und entwickelt sich nicht rückläufig. Niveau halten und beobachten. (Falls zusätzlich eine Verbesserung gewünscht ist: ${kennzahl.massnahme})`
    : kennzahl.massnahme;
  return (
    `<h3 style="margin:14px 0 6px;">${nummer}. ${kzEsc(kennzahl.label)} ${kzPunkteTag(5)}</h3>` +
    `<p style="margin:0 0 4px;line-height:1.6;"><strong>Interner Vergleich:</strong> ` +
    `${kzProzentText(erst)} (${jahre[0]}) → ${kzProzentText(letzt)} (${jahre[jahre.length - 1]}), ${entwicklung}; ` +
    `höchster Wert ${kzProzentText(maxWert)} (${maxJahr}), niedrigster Wert ${kzProzentText(minWert)} (${minJahr}). ${verlauf}</p>` +
    `<p style="margin:0 0 4px;line-height:1.6;"><strong>Externer Vergleich:</strong> ` +
    `Branchendurchschnitt (Durchschnitt der letzten 5 Jahre): ${kzProzentText(branche)} → aktueller Wert liegt ${branchAbstand} Prozentpunkte ${branchRichtung} dem Branchendurchschnitt.</p>` +
    `<p style="margin:0 0 4px;line-height:1.6;"><strong>Wirtschaftliche Lage:</strong> ${beurteilung}</p>` +
    `<p style="margin:0 0 10px;line-height:1.6;"><strong>Maßnahme:</strong> ${kzEsc(massnahmeText)}</p>`
  );
}

/**
 * Schreibt HTML in den Jodit-Editor (bzw. den Container als Fallback).
 *
 * @param {string} html Inhalt.
 * @returns {void}
 */
function kzSetzeEditorHtml(html) {
  const wrapper = document.getElementById("kzAufgabeWrapper");
  const container = document.getElementById("Container");
  if (wrapper) wrapper.style.display = "block";
  if (!container) return;
  if (
    window.JoditEditor &&
    typeof window.JoditEditor.setContent === "function"
  ) {
    window.JoditEditor.setContent(container, html);
  } else {
    container.innerHTML = html;
  }
}

/**
 * Erzeugt Aufgabe und Lösung aus den aktuellen Werten.
 *
 * @returns {void}
 */
function kzRenderAufgabe() {
  if (!kzZeitDaten || !kzAufgabeSichtbar) return;
  const auswahl = kzAusgewaehlteKennzahlen();
  if (!auswahl.length) {
    kzSetzeEditorHtml(
      '<p class="kz-hinweis">Bitte mindestens eine Kennzahl auswählen.</p>',
    );
    return;
  }
  const firma = kzFirmenName();
  const jahre = kzZeitDaten.jahre;
  const labels = kzZeitLabels();
  const beschriftungSelect = document.getElementById("kzBeschriftung");
  const generischeJahre = beschriftungSelect && beschriftungSelect.value === "jahr1";
  const darstellungSelect = document.getElementById("kzDarstellung");
  const darstellung = darstellungSelect ? darstellungSelect.value : "beides";
  const mitDiagramm = darstellung !== "tabelle";
  const mitTabelle = darstellung !== "diagramm";
  // Tabelle, Branchendurchschnitt und Analyse-HTML aufbauen
  const kopf =
    auswahl.map((k) => `<th>${kzEsc(k.label)}</th>`).join("");
  let tabelle =
    `<table class="kz-tabelle"><thead><tr><th>Jahr</th>${kopf}</tr></thead><tbody>`;
  jahre.forEach((jahr, index) => {
    tabelle += `<tr><td>${labels[index]}</td>`;
    auswahl.forEach((k) => {
      tabelle += `<td>${kzProzentText(kzZeitDaten.werte[k.id][index])}</td>`;
    });
    tabelle += "</tr>";
  });
  tabelle += "</tbody></table>";

  const brancheZeilen = auswahl
    .map(
      (k) =>
        `<li>${kzEsc(k.label)}: ${kzProzentText(kzZeitDaten.branche[k.id])}</li>`,
    )
    .join("");

  const analyse = auswahl
    .map((k, index) =>
      kzKennzahlAnalyseHtml(
        index + 1,
        k,
        kzZeitDaten.werte[k.id],
        Number(kzZeitDaten.branche[k.id]),
        labels,
      ),
    )
    .join("");
  kzLetzteAufgabeAnzahl = auswahl.length;
  const punkteTag = kzPunkteTag(auswahl.length * 5);

  const diagramm =
    mitDiagramm && kzDiagrammImgURI
      ? `<p><img src="${kzDiagrammImgURI}" alt="Liniendiagramm der Kennzahlen im Zeitvergleich" style="max-width:100%;height:auto;" /></p>`
      : "";
  const zeitraum = generischeJahre
    ? `für die letzten fünf Jahre (Jahr 1 bis Jahr 5)`
    : `der Jahre ${labels[0]} bis ${labels[labels.length - 1]}`;
  const html =
    `<p style="line-height:1.6;">Für ${kzEsc(firma)} liegen die folgenden Kennzahlen ${zeitraum} vor:</p>` +
    diagramm +
    (mitTabelle ? tabelle : "") +
    `<p style="line-height:1.6;"><strong>Branchendurchschnitt (Durchschnitt der letzten 5 Jahre, externer Vergleich):</strong></p>` +
    `<ul style="margin:4px 0 12px 20px;line-height:1.6;">${brancheZeilen}</ul>` +
    `<h3>Aufgaben ${punkteTag}</h3>` +
    `<ol style="line-height:1.7;">` +
    `<li>Analysieren Sie die Entwicklung der dargestellten Kennzahlen im Zeitvergleich (interner Vergleich).</li>` +
    `<li>Vergleichen Sie die aktuellen Werte mit dem Branchendurchschnitt (externer Vergleich).</li>` +
    `<li>Beurteilen Sie die wirtschaftliche Lage des Unternehmens und leiten Sie je Kennzahl eine passende Maßnahme ab (falls erforderlich).</li>` +
    `</ol>` +
    `<h2 class="loesung">Lösung ${punkteTag}</h2>` +
    analyse;
  kzSetzeEditorHtml(html);
}

/**
 * Zeichnet Tabelle, Diagramm und ggf. die Aufgabe.
 *
 * @returns {void}
 */
function kzRenderAlles() {
  kzRenderTabelle();
  kzRenderChart();
}

/**
 * Fuellt die Unternehmensauswahl aus yamlData.
 *
 * @returns {void}
 */
function kzFuelleUnternehmen() {
  if (!yamlData || yamlData.length === 0) return;
  const select = document.getElementById("kzUnternehmen");
  if (!select) return;
  const sortiert = [...yamlData].sort(function (a, b) {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });
  select.innerHTML = "";
  const platzhalter = document.createElement("option");
  platzhalter.value = "";
  platzhalter.textContent = "— bitte Unternehmen auswählen —";
  platzhalter.disabled = true;
  platzhalter.selected = true;
  select.appendChild(platzhalter);

  sortiert.forEach(function (company) {
    const u = company && company.unternehmen;
    if (!u || !u.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    select.appendChild(option);
  });
}

/**
 * Waehlt das eigene Unternehmen aus localStorage vor.
 *
 * @returns {void}
 */
function kzAutoSelectMyCompany() {
  const select = document.getElementById("kzUnternehmen");
  if (!select) return;
  const myCompanyName = localStorage.getItem("myCompany");
  if (myCompanyName) {
    const matchingOption = Array.from(select.options).find(function (opt) {
      return opt.value === myCompanyName;
    });
    if (matchingOption) select.value = myCompanyName;
  }
  if (!select.value) {
    const ersteOption = Array.from(select.options).find(function (opt) {
      return opt.value;
    });
    if (ersteOption) select.value = ersteOption.value;
  }
}

/** Initialisiert die Kennzahlenansicht, Standardauswahl, Eingaben und Aktionen. */
function kzInitialisiere() {
  kzFuelleUnternehmen();
  kzAutoSelectMyCompany();
  // Standard-Kennzahlen vorauswählen und Startdaten erzeugen
  document.querySelectorAll(".kz-check").forEach(function (checkbox) {
    checkbox.checked =
      checkbox.dataset.kennzahl === "barLiq" ||
      checkbox.dataset.kennzahl === "ekRent";
  });
  kzErzeugeDaten();

  const tendency = document.getElementById("kzTendenz");
  if (tendency) {
    tendency.addEventListener("change", kzErzeugeDaten);
  }
  const neueWerteBtn = document.getElementById("kzNeueWerte");
  if (neueWerteBtn) {
    neueWerteBtn.addEventListener("click", kzErzeugeDaten);
  }
  const beschriftungSelect = document.getElementById("kzBeschriftung");
  if (beschriftungSelect) {
    beschriftungSelect.addEventListener("change", kzRenderAlles);
  }
  document.querySelectorAll(".kz-check").forEach(function (checkbox) {
    checkbox.addEventListener("change", kzRenderAlles);
  });
  // Eingabeänderungen in Tabelle und Diagramm übernehmen
  const tabelleWrap = document.getElementById("kzTabelleWrap");
  if (tabelleWrap) {
    tabelleWrap.addEventListener("input", function (event) {
      if (!kzZeitDaten) return;
      const wertInput = event.target.closest(".kz-wert-input");
      if (wertInput) {
        const id = wertInput.dataset.id;
        const index = Number(wertInput.dataset.index);
        const kennzahl = KZ_ZEIT_KENNZAHLEN.find((k) => k.id === id);
        if (
          !kennzahl ||
          !kzZeitDaten.werte[id] ||
          index < 0 ||
          index >= kzZeitDaten.jahre.length
        )
          return;
        const wert = kzValidiereInput(wertInput, kennzahl);
        if (wert === null) return;
        kzZeitDaten.werte[id][index] = wert;
        kzRenderChart();
        return;
      }
      const brancheInput = event.target.closest(".kz-branche-input");
      if (brancheInput) {
        const id = brancheInput.dataset.id;
        const kennzahl = KZ_ZEIT_KENNZAHLEN.find((k) => k.id === id);
        if (!kennzahl || !(id in kzZeitDaten.branche)) return;
        const wert = kzValidiereInput(brancheInput, kennzahl);
        if (wert === null) return;
        kzZeitDaten.branche[id] = wert;
      }
    });
  }
  // Aufgabe aus den aktuellen Werten erzeugen und anzeigen
  const aufgabeBtn = document.getElementById("kzAufgabeBtn");
  if (aufgabeBtn) {
    aufgabeBtn.addEventListener("click", async function () {
      if (
        document.querySelector(
          ".kz-wert-input.kz-invalid, .kz-branche-input.kz-invalid",
        )
      ) {
        zeigeModal("Bitte zuerst die rot markierten Werte korrigieren.");
        return;
      }
      kzAufgabeSichtbar = true;
      if (kzZeitChart) {
        try {
          const { imgURI } = await kzZeitChart.dataURI({ scale: 2 });
          if (imgURI) kzDiagrammImgURI = imgURI;
        } catch (e) {}
      }
      kzRenderAufgabe();
      const wrapper = document.getElementById("kzAufgabeWrapper");
      if (wrapper)
        wrapper.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

// ============================================================================
// BYCS-EXPORT: KI-FREITEXT, KI-FEEDBACK UND KI-ASSISTENT
// ============================================================================

/**
 * Bewertungs-Prompt für den Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Kennzahlen.
 * @returns {string} Prompt.
 */
function kzErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["rechnen", "theorie"],
    bereich:
      "Kennzahlen im Zeitvergleich – interner Zeitvergleich und externer Branchenvergleich (BwR 10.2)",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Entwicklung (Start-/Endwert, Veränderung in Prozentpunkten), die richtige Abweichung zum Branchendurchschnitt und die richtige Beurteilung nennen; Maßnahmen müssen an der Kennzahl ansetzen – bei bereits guter Kennzahl ist auch „keine Maßnahme erforderlich“ bzw. „Niveau halten“ zulässig.",
  });
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @returns {string} Bepunktungsschema.
 */
function kzErstelleKiMarkscheme(inhalt) {
  const anzahl = kzLetzteAufgabeAnzahl || kzAusgewaehlteKennzahlen().length;
  const punkte = anzahl * 5;
  let ms = "KENNZAHLEN IM ZEITVERGLEICH\n";
  ms += `Insgesamt ${punkte} Punkte (${anzahl} ${anzahl === 1 ? "Kennzahl" : "Kennzahlen"}, je 5 Punkte).\n\n`;
  ms += "PUNKTE\n";
  ms +=
    "- Je Kennzahl: 2 Punkte für den internen Vergleich (Entwicklung im Zeitvergleich: Start- und Endwert, Veränderung in Prozentpunkten, höchster/niedrigster Wert sowie Verlaufscharakter: stabil, deutlich steigend/fallend oder stark schwankend/springend), 1 Punkt für den externen Vergleich (aktueller Wert im Vergleich zum Branchendurchschnitt), 1 Punkt für die Beurteilung der wirtschaftlichen Lage, 1 Punkt für eine passende Maßnahme (bei bereits guter Kennzahl auch „keine Maßnahme erforderlich“ / „Niveau halten“).\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Prozentwerte gelten als richtig, wenn der Zahlenwert übereinstimmt (mit oder ohne Komma, mit oder ohne Prozentzeichen).\n";
  ms += "- Abweichungen in Prozentpunkten: kleinere Rundungsabweichungen (max. 0,1 Prozentpunkte) sind zulässig.\n";
  ms += "- Sinngemäß richtige Formulierungen sind zulässig.\n\n";
  ms += "AUFGABENSTELLUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
  ms += "MUSTERLÖSUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  ms += `GESAMT: ${MoodleAiText.punkteText(punkte)} (${anzahl} ${anzahl === 1 ? "Kennzahl" : "Kennzahlen"})\n`;
  return ms;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp KI-Freitext (`aitext`)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = kzLetzteAufgabeAnzahl || kzAusgewaehlteKennzahlen().length;
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const xml = MoodleAiText.erstelleXml({
    titel: `Kennzahlen-Zeitvergleich-${basis}`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: kzErstelleKiPrompt(anzahl),
    markscheme: kzErstelleKiMarkscheme(inhalt),
    punkte: anzahl * 5,
    dateiPraefix: "kennzahlen-zeitvergleich",
  });
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("kennzahlen-zeitvergleich-ki"),
  );
}
window.exportiereMoodleKi = exportiereMoodleKi;

/**
 * Baut das Moodle-XML für den Fragetyp Freitext (`essay`).
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @param {number} punkte Gesamtpunktzahl.
 * @returns {string} Vollständiges Quiz-XML.
 */
function kzErstelleEssayXml(inhalt, punkte) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Kennzahlen-Zeitvergleich-Freitext-${basis}`;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(inhalt.aufgabeHtml || "")}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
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
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(inhalt.loesungHtml || "")}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Freitext (`essay`) herunter.
 * Die Lösung wird in den Bewerterinformationen abgelegt.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = kzLetzteAufgabeAnzahl || kzAusgewaehlteKennzahlen().length;
  const xml = kzErstelleEssayXml(inhalt, anzahl * 5);
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("kennzahlen-zeitvergleich-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

/**
 * Kopiert Prompt und Bepunktungsschema für KI-Feedback in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = kzLetzteAufgabeAnzahl || kzAusgewaehlteKennzahlen().length;
  const text = MoodleAiText.promptText(
    kzErstelleKiPrompt(anzahl),
    kzErstelleKiMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

const KZ_KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Lernassistent für BwR an einer bayerischen Realschule (Klasse 10). Du beantwortest allgemeine Fragen zu Kennzahlen, zum Zeitvergleich (interner Vergleich) und zum Branchenvergleich (externer Vergleich) sowie zur Beurteilung der wirtschaftlichen Lage und zu möglichen Maßnahmen.

Sprich die Schülerinnen und Schüler mit „du“ an.

Deine Aufgaben:
- Erkläre Begriffe, Formeln und Zusammenhänge verständlich und in einfacher Sprache (z. B. Barliquidität, Einzugsliquidität, Anlagendeckung I und II, Eigenkapitalrentabilität).
- Erkläre den Unterschied zwischen internem Vergleich (Zeitvergleich mit eigenen Werten) und externem Vergleich (Branchendurchschnitt, Wettbewerber).
- Beantworte allgemeine Fragen mit nachvollziehbaren Beispielen und Denkanstößen.
- Hilf beim Lesen und Deuten von Tabellen und Liniendiagrammen (z. B. „Wie erkenne ich eine steigende Entwicklung?“).
- Leite bei konkreten Aufgaben mit gezielten Fragen an, statt die fertige Lösung zu verraten.

Regeln:
- Freundlich, ermutigend und auf Augenhöhe (du-Ansprache).
- Kurze, klare Antworten (1–2 Sätze pro Gedanke).
- Bei Fehlern den Denkfehler erklären und eine Rückfrage stellen.
- Keine Noten oder Beurteilungen über Personen.
- Frage am Ende, ob noch eine weitere Frage offen ist.`;

/**
 * Liefert den System-Prompt für den KI-Assistenten.
 *
 * @returns {string} Prompt-Text.
 */
function erstelleKiPromptText() {
  return KZ_KI_ASSISTENT_PROMPT;
}

/** Kopiert den KI-Assistenten-Prompt in die Zwischenablage. */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
    .then(function () {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(function () {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(function () {
      zeigeModal(
        "Kopieren nicht möglich. Bitte den Prompt manuell aus der Vorschau kopieren.",
      );
    });
}
window.kopiereKiPrompt = kopiereKiPrompt;

/** Blendet die Vorschau des KI-Prompts ein oder aus. */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▴";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▾";
  }
}
window.toggleKiPromptVorschau = toggleKiPromptVorschau;

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", function () {
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.style.display = "none";
    vorschauEl.textContent = erstelleKiPromptText();
  }
  if (typeof yamlData !== "undefined" && yamlData && yamlData.length > 0) {
    kzInitialisiere();
  } else {
    document.addEventListener("yamlDataLoaded", kzInitialisiere, {
      once: true,
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("details.collapsible-section").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      if (details.querySelector("#kzChart")) {
        requestAnimationFrame(() => kzRenderChart());
      }
    });
  });
});
