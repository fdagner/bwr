/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// Source-derived values; review when the underlying legal basis changes.

const svgWidth = 550;
const svgHeight = 380;
const PORTFOLIO_NAME_MAX_LAENGE = 30;

/**
 * Shortens a portfolio label to the maximum input length (30 characters).
 *
 * @param {string} name Raw label.
 * @returns {string} Limited label.
 */
function portfolioKuerzeName(name) {
  const text = String(name ?? "").trim();
  if (text.length <= PORTFOLIO_NAME_MAX_LAENGE) return text;
  return (
    text.slice(0, PORTFOLIO_NAME_MAX_LAENGE - 1).trimEnd() + "…"
  );
}
const minRadius = 6;
const maxRadius = 36; // bei Umsatz 10

// Source-derived values; review when the underlying legal basis changes.
let portfolioEntries = [
  {
    id: "1",
    label: "Modell 1",
    defaultX: 25,
    defaultY: 30,
    emoji: "",
    isFixed: true,
    umsatz: 5,
  },
  {
    id: "2",
    label: "Modell 2",
    defaultX: 150,
    defaultY: 35,
    emoji: "",
    isFixed: true,
    umsatz: 8,
  },
  {
    id: "3",
    label: "Modell 3",
    defaultX: 150,
    defaultY: 15,
    emoji: "",
    isFixed: true,
    umsatz: 7,
  },
  {
    id: "4",
    label: "Modell 4",
    defaultX: 25,
    defaultY: 5,
    emoji: "",
    isFixed: true,
    umsatz: 3,
  },
];

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements initPortfolioInputs.
 *
 * @returns {unknown}
 */
function initPortfolioInputs() {
  const container = document.getElementById("portfolioEntries");
  if (!container) {
    console.error("Element #portfolioEntries nicht gefunden!");
    return;
  }

  container.innerHTML = "";

  portfolioEntries.forEach((entry, index) => {
    const div = document.createElement("div");
    div.className = "portfolio-entry";
    div.dataset.index = index;

    const removeBtn = `<button type="button" class="remove-btn" data-on-click='[{"fn":"removePortfolioEntry","args":[${index}]}]'>✕ Entfernen</button>`;

    div.innerHTML = `
      <div class="entry-header">
        <strong>${entry.emoji || ""} ${entry.label}</strong>
        ${removeBtn}
      </div>
      <label>Bezeichnung:</label>
      <input type="text" class="port-name" value="${portfolioKuerzeName(`${entry.emoji || ""}${entry.label}`)}" maxlength="${PORTFOLIO_NAME_MAX_LAENGE}"><br>
      
      <label>Rel. Marktanteil (0–200):</label>
      <input type="number" class="port-x" value="${entry.defaultX}" min="0" max="200" step="1"><br>
      
      <label>Marktwachstum (0–40):</label>
      <input type="number" class="port-y" value="${entry.defaultY}" min="0" max="40" step="1"><br>
      
      <label>Umsatz (1–10) → Kreisgröße:</label>
      <input type="number" class="port-u" value="${entry.umsatz || 5}" min="1" max="10" step="1">
    `;

    container.appendChild(div);
  });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements addPortfolioEntry.
 *
 * @returns {unknown}
 */
function addPortfolioEntry() {
  const newEntry = {
    id: "extra_" + Date.now(),
    label: "Neuer Eintrag",
    defaultX: Math.round(Math.random() * 160 + 20),
    defaultY: Math.round(Math.random() * 30 + 5),
    umsatz: 5,
    isFixed: false,
  };
  portfolioEntries.push(newEntry);
  initPortfolioInputs();
  generatePortfolio();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements removePortfolioEntry.
 *
 * @param {any} index
 * @returns {unknown}
 */
function removePortfolioEntry(index) {
  if (index < 0 || index >= portfolioEntries.length) return;
  portfolioEntries.splice(index, 1);
  initPortfolioInputs();
  generatePortfolio();
}

// Source-derived values; review when the underlying legal basis changes.
// Hauptzeichnungsfunktion
// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements generatePortfolio.
 *
 * @returns {unknown}
 */
function generatePortfolio() {
  if (!validateAllInputs()) return;

  portfolioLeseSchalterStatus();

  const svg = document.getElementById("portfolioSVG");
  if (!svg) return;

  // Alte Punkte entfernen
  svg.querySelectorAll(".item").forEach((el) => el.remove());

  const entryElements = document.querySelectorAll(".portfolio-entry");

  entryElements.forEach((el) => {
    const nameFeld = el.querySelector(".port-name");
    const name = portfolioKuerzeName(nameFeld.value);
    if (nameFeld.value !== name) nameFeld.value = name;
    const xVal = parseFloat(el.querySelector(".port-x").value);
    const yVal = parseFloat(el.querySelector(".port-y").value);
    const umsatz = parseInt(el.querySelector(".port-u").value) || 5;

    // Koordinaten skalieren
    const cx = 50 + (svgWidth * xVal) / 200;
    const cy = svgHeight - (svgHeight * yVal) / 40;

    // Radius nach Umsatz (oder feste Größe, wenn der Schalter aus ist)
    const radius = portfolioBerechneRadius(umsatz);

    // Kreis zeichnen
    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    circle.setAttribute("cx", cx);
    circle.setAttribute("cy", cy);
    circle.setAttribute("r", radius);
    circle.setAttribute("fill", getRandomColor());
    circle.setAttribute("stroke", "#c9ced4");
    circle.setAttribute("stroke-width", "1");
    circle.dataset.umsatz = umsatz;
    circle.classList.add("item", "circle");
    // Tooltip mit Umsatz
    circle.innerHTML = `<title>Umsatz: ${umsatz} / 10</title>`;
    svg.appendChild(circle);

    // Text
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", cx);
    text.setAttribute("y", cy);
    text.setAttribute("font-size", 16);
    text.setAttribute("fill", "#333");
    text.setAttribute("transform", "translate(15,5)");
    text.textContent = name;
    text.classList.add("item", "text");
    svg.appendChild(text);

    // Weißer Hintergrund hinter dem Text, damit er über Gitter und Kreisen
    // lesbar bleibt.
    try {
      const bbox = text.getBBox();
      if (bbox.width > 0) {
        const padX = 3;
        const padY = 2;
        const bg = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "rect",
        );
        bg.setAttribute("x", bbox.x - padX);
        bg.setAttribute("y", bbox.y - padY);
        bg.setAttribute("width", bbox.width + 2 * padX);
        bg.setAttribute("height", bbox.height + 2 * padY);
        bg.setAttribute("fill", "#ffffff");
        bg.setAttribute("stroke", "#c9ced4");
        bg.setAttribute("stroke-width", "1");
        bg.setAttribute("rx", 4);
        bg.setAttribute("pointer-events", "none");
        bg.setAttribute("transform", "translate(15,5)");
        bg.classList.add("item", "text");
        svg.insertBefore(bg, text);
      }
    } catch (e) {
      /* getBBox nicht verfügbar: Text bleibt ohne Hintergrund */
    }
  });

  portfolioSetzeSichtbarkeit(".circle", circleLabelsVisible);
  portfolioSetzeSichtbarkeit(".text", textLabelsVisible);
  portfolioSetzeSichtbarkeit(".gitter", gitterLabelsVisible);

  // Source-derived values; review when the underlying legal basis changes.
  entryElements.forEach((el) => {
    el.querySelector(".port-x").value = Math.round(
      parseFloat(el.querySelector(".port-x").value),
    );
    el.querySelector(".port-y").value = Math.round(
      parseFloat(el.querySelector(".port-y").value),
    );
  });

  if (portfolioAufgabentyp() === "wahrfalsch") {
    erzeugePortfolioAussagen();
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements validateAllInputs.
 *
 * @returns {unknown}
 */
function validateAllInputs() {
  const entries = document.querySelectorAll(".portfolio-entry");
  for (let el of entries) {
    const x = parseFloat(el.querySelector(".port-x").value);
    const y = parseFloat(el.querySelector(".port-y").value);
    const u = parseInt(el.querySelector(".port-u").value);
    const nameFeld = el.querySelector(".port-name");
    const name = portfolioKuerzeName(nameFeld.value);
    if (nameFeld.value !== name) nameFeld.value = name;

    if (
      isNaN(x) ||
      x < 0 ||
      x > 200 ||
      isNaN(y) ||
      y < 0 ||
      y > 40 ||
      isNaN(u) ||
      u < 1 ||
      u > 10 ||
      name.length < 1
    ) {
      zeigeModal(
        "Bitte prüfen:\n• Marktanteil: 0–200\n• Wachstum: 0–40\n• Umsatz: 1–10\n• Name: max. 30 Zeichen",
      );
      return false;
    }
  }
  return true;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getRandomColor.
 *
 * @returns {unknown}
 */
function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

// Source-derived values; review when the underlying legal basis changes.
// Zufalls-Modus
// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements randomizePortfolios.
 *
 * @returns {unknown}
 */
function randomizePortfolios() {
  const entryElements = document.querySelectorAll(".portfolio-entry");

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.

  entryElements.forEach((el, index) => {
    const xInput = el.querySelector(".port-x");
    const yInput = el.querySelector(".port-y");
    const uInput = el.querySelector(".port-u");

    let x, y;

    if (index < 4) {
      // Source-derived values; review when the underlying legal basis changes.
      switch (index) {
        case 0: // Source-derived values; review when the underlying legal basis changes.
          x = randomInRange(10, 80); // niedriger bis mittlerer Marktanteil
          y = randomInRange(22, 38); // hohes Wachstum
          break;

        case 1: // Source-derived values; review when the underlying legal basis changes.
          x = randomInRange(110, 190); // hoher Marktanteil
          y = randomInRange(22, 38); // hohes Wachstum
          break;

        case 2: // Source-derived values; review when the underlying legal basis changes.
          x = randomInRange(110, 190); // hoher Marktanteil
          y = randomInRange(2, 18); // niedriges Wachstum
          break;

        case 3: // Source-derived values; review when the underlying legal basis changes.
          x = randomInRange(10, 80); // niedriger bis mittlerer Marktanteil
          y = randomInRange(2, 18); // niedriges Wachstum
          break;
      }
    } else {
      // Source-derived values; review when the underlying legal basis changes.
      x = randomInRange(5, 195);
      y = randomInRange(1, 39);
    }

    // Source-derived values; review when the underlying legal basis changes.
    const umsatz = Math.floor(Math.random() * 10) + 1;

    xInput.value = x;
    yInput.value = y;
    uInput.value = umsatz;
  });

  // Direkt aktualisieren
  generatePortfolio();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements randomInRange.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function randomInRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Source-derived values; review when the underlying legal basis changes.
// Toggle-Funktionen (Text / Kreise / Gitter)
// Source-derived values; review when the underlying legal basis changes.
let textLabelsVisible = true;
let circleLabelsVisible = true;
let gitterLabelsVisible = true;
let kreisGroesseAktiv = false;

/**
 * Sets the visibility of all elements matching a selector.
 *
 * @param {string} selektor CSS selector.
 * @param {boolean} sichtbar Whether the elements are visible.
 * @returns {void}
 */
function portfolioSetzeSichtbarkeit(selektor, sichtbar) {
  document.querySelectorAll(selektor).forEach((el) => {
    el.style.display = sichtbar ? "inline" : "none";
  });
}

/**
 * Implements portfolioToggleText.
 *
 * @param {HTMLInputElement} [input] Optional switch checkbox.
 * @returns {unknown}
 */
function portfolioToggleText(input) {
  textLabelsVisible =
    input && typeof input.checked === "boolean"
      ? input.checked
      : !textLabelsVisible;
  portfolioSetzeSichtbarkeit(".text", textLabelsVisible);
}

/**
 * Implements portfolioToggleCircle.
 *
 * @param {HTMLInputElement} [input] Optional switch checkbox.
 * @returns {unknown}
 */
function portfolioToggleCircle(input) {
  circleLabelsVisible =
    input && typeof input.checked === "boolean"
      ? input.checked
      : !circleLabelsVisible;
  portfolioSetzeSichtbarkeit(".circle", circleLabelsVisible);
}

/**
 * Implements portfolioToggleGitter.
 *
 * @param {HTMLInputElement} [input] Optional switch checkbox.
 * @returns {unknown}
 */
function portfolioToggleGitter(input) {
  gitterLabelsVisible =
    input && typeof input.checked === "boolean"
      ? input.checked
      : !gitterLabelsVisible;
  portfolioSetzeSichtbarkeit(".gitter", gitterLabelsVisible);
}

/**
 * Calculates the circle radius for a given revenue.
 *
 * @param {number} umsatz Revenue value 1-10.
 * @returns {number} Radius in SVG units.
 */
function portfolioBerechneRadius(umsatz) {
  // Schalter aus: feste Größe wie bei Eingabe "Umsatz 3"
  const effektiverUmsatz = kreisGroesseAktiv ? umsatz : 3;
  return minRadius + ((maxRadius - minRadius) * (effektiverUmsatz - 1)) / 9;
}

/**
 * Liest den aktuellen Stand der Schalter (Text, Farbe, Gitter, Kreisgröße)
 * aus dem DOM. Wichtig nach Neuladen bzw. Formularwiederherstellung des
 * Browsers, damit Schalterstellung und Grafik übereinstimmen.
 *
 * @returns {void}
 */
function portfolioLeseSchalterStatus() {
  const textSchalter = document.getElementById("togglePortfolioText");
  const circleSchalter = document.getElementById("togglePortfolioCircle");
  const gitterSchalter = document.getElementById("togglePortfolioGitter");
  const groessenSchalter = document.getElementById(
    "togglePortfolioKreisgroesse",
  );
  if (textSchalter) textLabelsVisible = textSchalter.checked;
  if (circleSchalter) circleLabelsVisible = circleSchalter.checked;
  if (gitterSchalter) gitterLabelsVisible = gitterSchalter.checked;
  if (groessenSchalter) kreisGroesseAktiv = groessenSchalter.checked;
}

/**
 * Überträgt die Schalter-Stände auf die Grafik (Sichtbarkeit und Kreisgrößen).
 *
 * @returns {void}
 */
function portfolioWendeSchalterStatusAn() {
  portfolioSetzeSichtbarkeit(".circle", circleLabelsVisible);
  portfolioSetzeSichtbarkeit(".text", textLabelsVisible);
  portfolioSetzeSichtbarkeit(".gitter", gitterLabelsVisible);
  document.querySelectorAll(".circle").forEach((circle) => {
    const umsatz = parseInt(circle.dataset.umsatz) || 5;
    circle.setAttribute("r", portfolioBerechneRadius(umsatz));
  });
}

/**
 * Implements portfolioToggleKreisgroesse.
 * Aus = feste Größe wie bei Umsatz 3, an = Größe nach Umsatz.
 *
 * @param {HTMLInputElement} [input] Optional switch checkbox.
 * @returns {void}
 */
function portfolioToggleKreisgroesse(input) {
  kreisGroesseAktiv =
    input && typeof input.checked === "boolean"
      ? input.checked
      : !kreisGroesseAktiv;
  document.querySelectorAll(".circle").forEach((circle) => {
    const umsatz = parseInt(circle.dataset.umsatz) || 5;
    circle.setAttribute("r", portfolioBerechneRadius(umsatz));
  });
}

// Source-derived values; review when the underlying legal basis changes.
// Download / Kopieren
// Source-derived values; review when the underlying legal basis changes.
/**
 * Liefert das heutige Datum im Format JJJJ-MM-TT (lokale Zeit).
 *
 * @returns {string} Datum als ISO-ähnlicher String.
 */
function portfolioDatumIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Dateiname für alle Exporte: z. B. 2026-12-11-Portfolio.png
window.exportDateiname = function (format) {
  return `${portfolioDatumIso()}-Portfolio.${format}`;
};

/**
 * Implements portfolioHerunterladen.
 *
 * @returns {unknown}
 */
function portfolioHerunterladen() {
  const svg = document.getElementById("portfolioSVG");
  if (!svg) return;

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svg);
  const blob = new Blob([svgStr], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = window.exportDateiname("svg");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Implements portfolioKopiereInZwischenablage.
 *
 * @returns {unknown}
 */
function portfolioKopiereInZwischenablage() {
  const svg = document.getElementById("portfolioSVG");
  if (!svg) return;

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svg);

  navigator.clipboard
    .writeText(svgStr)
    .then(() => zeigeModal("SVG-Code in die Zwischenablage kopiert"))
    .catch((err) => console.error("Kopieren fehlgeschlagen:", err));
}

/**
 * Implements portfolioHerunterladenAlsPNG.
 *
 * @returns {unknown}
 */
function portfolioHerunterladenAlsPNG() {
  const svg = document.getElementById("portfolioSVG");
  if (!svg) {
    zeigeModal("Portfolio-Diagramm nicht gefunden.");
    return;
  }

  const vb = svg.viewBox && svg.viewBox.baseVal;
  const width = vb && vb.width > 0 ? vb.width : 720;
  const height = vb && vb.height > 0 ? vb.height : 440;
  const scale = 2;

  const clone = svg.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clone.setAttribute("width", width);
  clone.setAttribute("height", height);
  clone.setAttribute(
    "font-family",
    '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  );
  clone.removeAttribute("style");

  const data = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const link = document.createElement("a");
    link.download = window.exportDateiname("png");
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  img.onerror = () => {
    console.error("PNG-Export fehlgeschlagen");
    zeigeModal("Fehler beim PNG-Export.");
  };
  img.src =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
}

// Die Export-Buttons der Seite nutzen window.exportPNG aus export-buttons.js.
// Für die Portfolioanalyse soll stattdessen die SVG-basierte PNG-Ausgabe
// verwendet werden, damit exakt die Diagrammgröße (ohne Leerraum) entsteht.
window.exportPNGCustom = portfolioHerunterladenAlsPNG;

// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// AUFGABENTYP: NUR GRAFIK ODER PORTFOLIOANALYSE
// ============================================================================

/**
 * Liest den gewählten Aufgabentyp aus dem Dropdown.
 *
 * @returns {"grafik"|"wahrfalsch"} Aufgabentyp.
 */
function portfolioAufgabentyp() {
  const select = document.getElementById("aufgabenTyp");
  return select && select.value === "wahrfalsch" ? "wahrfalsch" : "grafik";
}

/**
 * Wechselt zwischen „Nur Grafik“ und „Portfolioanalyse“ (Aufgabentyp): blendet
 * die Aufgaben-Tabelle und den ByCS-Export ein bzw. aus und erzeugt bei
 * „Portfolioanalyse“ neue Aussagen und Aufgabe 2.
 *
 * @returns {void}
 */
function wechslePortfolioAufgabentyp() {
  const istPortfolio = portfolioAufgabentyp() === "wahrfalsch";
  const block = document.getElementById("portfolioAussagenBlock");
  const exportBox = document.getElementById("portfolioExportBox");
  if (exportBox) exportBox.style.display = istPortfolio ? "" : "none";
  if (!block) return;
  portfolioZeigeAussagenEditor(istPortfolio);
  if (istPortfolio) {
    erzeugePortfolioAussagen();
  } else {
    if (block._jodit && window.JoditEditor) {
      window.JoditEditor.setContent(block, "");
    } else {
      block.innerHTML = "";
    }
    letztePortfolioAussagen = [];
    letztePortfolioAufgabe2 = null;
  }
}

/**
 * Blendet den Aufgabenbereich (Jodit-Editor, falls initialisiert, sonst den
 * Container selbst) ein oder aus.
 *
 * @param {boolean} sichtbar Ob der Aufgabenbereich sichtbar sein soll.
 * @returns {void}
 */
function portfolioZeigeAussagenEditor(sichtbar) {
  const block = document.getElementById("portfolioAussagenBlock");
  if (!block) return;
  const joditContainer =
    block._jodit && block._jodit.container ? block._jodit.container : null;
  const ziel = joditContainer || block;
  ziel.style.display = sichtbar ? "block" : "none";
}

/**
 * Felder der BCG-Matrix mit Beschreibung und passender Marketingmaßnahme.
 * `falscheMassnahmen` enthält die Felder, deren Maßnahme für dieses Feld
 * eindeutig unpassend ist (keine Überschneidung mit den Optionen des Felds).
 */
const PORTFOLIO_FELDER = {
  stars: {
    label: "Stars",
    beschreibung: "einen hohen relativen Marktanteil und ein hohes Marktwachstum",
    massnahme:
      "der Ausbau des Marktanteils durch Investitionen in Werbung und Vertrieb",
    falscheMassnahmen: ["cashcows", "poordogs"],
  },
  cashcows: {
    label: "Cash Cows",
    beschreibung:
      "einen hohen relativen Marktanteil und ein niedriges Marktwachstum",
    massnahme:
      "das Abschöpfen der Erträge durch Kostensenkung und stabile Preise",
    falscheMassnahmen: ["stars", "questionmarks", "poordogs"],
  },
  questionmarks: {
    label: "Question Marks",
    beschreibung:
      "einen niedrigen relativen Marktanteil und ein hohes Marktwachstum",
    massnahme: "die Produktdifferenzierung",
    // Stars („Ausbau durch Investitionen“) und Poor Dogs („Aufgabe“) sind für
    // Question Marks vertretbar und daher nicht als falsche Maßnahme geeignet.
    falscheMassnahmen: ["cashcows"],
  },
  poordogs: {
    label: "Poor Dogs",
    beschreibung:
      "einen niedrigen relativen Marktanteil und ein niedriges Marktwachstum",
    massnahme: "die Desinvestition bzw. die Produktelimination",
    // „Abschöpfen“ (Cash Cows) ist auch bei Poor Dogs eine übliche Strategie.
    falscheMassnahmen: ["stars", "questionmarks"],
  },
};

/** Statische Wahr/Falsch-Aussagen zur Portfolio-Analyse. */
const PORTFOLIO_STATISCHE_AUSSAGEN = [
  {
    aussage:
      "Die Portfolio-Analyse hilft, strategische Entscheidungen für einzelne Produkte zu treffen.",
    korrekt: true,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Die BCG-Matrix ordnet die Produkte eines Unternehmens nach relativem Marktanteil und Marktwachstum ein. Aus dieser Einordnung lassen sich Strategien wie Investieren, Abschöpfen oder Eliminieren ableiten.",
  },
  {
    aussage:
      "Die BCG-Matrix ordnet die Produkte eines Unternehmens nach relativem Marktanteil und Marktwachstum ein.",
    korrekt: true,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Der relative Marktanteil wird auf der waagerechten Achse, das Marktwachstum auf der senkrechten Achse dargestellt.",
  },
  {
    aussage:
      "Stars haben einen hohen relativen Marktanteil und ein hohes Marktwachstum.",
    korrekt: true,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Ein hoher relativer Marktanteil bei gleichzeitig hohem Marktwachstum kennzeichnet das Feld der Stars.",
  },
  {
    aussage:
      "Cash Cows haben einen hohen relativen Marktanteil und ein niedriges Marktwachstum.",
    korrekt: true,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Cash Cows zehren von einem hohen Marktanteil in einem nur noch wenig wachsenden Markt.",
  },
  {
    aussage:
      "Question Marks haben einen niedrigen relativen Marktanteil und ein hohes Marktwachstum.",
    korrekt: true,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Question Marks stehen in einem wachsenden Markt, haben aber noch keinen hohen relativen Marktanteil.",
  },
  {
    aussage:
      "Poor Dogs haben einen niedrigen relativen Marktanteil und ein niedriges Marktwachstum.",
    korrekt: true,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Weder der relative Marktanteil noch das Marktwachstum sind hoch – deshalb werden Poor Dogs auch als „arme Hunde“ bezeichnet.",
  },
  {
    aussage:
      "Für Stars empfiehlt sich, den Marktanteil durch Investitionen zu halten oder auszubauen.",
    korrekt: true,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Stars sind erfolgreich und finanzieren sich oft noch nicht selbst. Durch Investitionen in Werbung, Vertrieb und Produktion kann der Marktanteil gesichert oder ausgebaut werden.",
  },
  {
    aussage:
      "Cash Cows liefern meist hohe Überschüsse, mit denen andere Produkte finanziert werden können.",
    korrekt: true,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Cash Cows erwirtschaften stabile Erträge bei geringem Wachstum. Die Überschüsse werden genutzt, um Stars oder ausgewählte Question Marks zu finanzieren.",
  },
  {
    aussage: "Poor Dogs sollten eher desinvestiert oder eliminiert werden.",
    korrekt: true,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Bei Poor Dogs sind Marktanteil und Marktwachstum niedrig. Ein Rückzug bzw. die Produktelimination bindet keine weiteren Mittel.",
  },
  {
    aussage:
      "Question Marks sollten gezielt geprüft werden: Bei guten Aussichten lohnt sich ein Ausbau, sonst die Aufgabe des Produkts.",
    korrekt: true,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Question Marks können zu Stars werden, wenn in sie investiert wird. Da Mittel begrenzt sind, wird selektiv entschieden: ausbauen oder aufgeben.",
  },
  {
    aussage:
      "Poor Dogs haben einen hohen relativen Marktanteil und ein hohes Marktwachstum.",
    korrekt: false,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Ein hoher relativer Marktanteil und ein hohes Marktwachstum kennzeichnen die Stars. Poor Dogs haben dagegen einen niedrigen Marktanteil und ein niedriges Wachstum.",
  },
  {
    aussage:
      "Question Marks haben einen hohen relativen Marktanteil und ein niedriges Marktwachstum.",
    korrekt: false,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Diese Merkmale kennzeichnen die Cash Cows. Question Marks haben einen niedrigen Marktanteil und ein hohes Marktwachstum.",
  },
  {
    aussage:
      "Stars haben einen niedrigen relativen Marktanteil und ein hohes Marktwachstum.",
    korrekt: false,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Diese Merkmale kennzeichnen die Question Marks. Stars haben einen hohen Marktanteil und ein hohes Wachstum.",
  },
  {
    aussage: "Cash Cows weisen ein hohes Marktwachstum auf.",
    korrekt: false,
    bereich: "Felder der BCG-Matrix",
    begruendung:
      "Cash Cows haben nur ein niedriges Marktwachstum; hoch ist ihr relativer Marktanteil.",
  },
  {
    aussage:
      "Für Poor Dogs empfiehlt sich der Ausbau des Marktanteils durch hohe Investitionen.",
    korrekt: false,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Bei Poor Dogs sind Marktanteil und Wachstum niedrig. Investitionen in den Ausbau lohnen sich hier nicht; sinnvoll sind Desinvestition oder Produktelimination.",
  },
  {
    aussage: "Question Marks sollten grundsätzlich sofort aufgegeben werden.",
    korrekt: false,
    bereich: "Strategien in der BCG-Matrix",
    begruendung:
      "Question Marks können sich zu Stars entwickeln. Deshalb prüft man zuerst, ob ein Ausbau (z. B. durch Produktdifferenzierung) lohnend ist.",
  },
  {
    aussage:
      "Die Portfolio-Analyse ermittelt den Gewinn und Verlust des Unternehmens für das abgelaufene Geschäftsjahr.",
    korrekt: false,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Die Portfolio-Analyse ist ein Instrument der strategischen Planung. Sie ordnet Produkte nach Marktattraktivität und Wettbewerbsstärke ein und ersetzt keine Gewinn- und Verlustrechnung.",
  },
  {
    aussage:
      "Der relative Marktanteil eines Produkts ist sein Anteil am gesamten Branchenumsatz.",
    korrekt: false,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Der relative Marktanteil setzt den eigenen Marktanteil ins Verhältnis zum Marktanteil des größten Wettbewerbers. Der Anteil am gesamten Branchenumsatz heißt absoluter Marktanteil.",
  },
  {
    aussage:
      "Je höher das Marktwachstum eines Marktes ist, desto unattraktiver ist er für das Unternehmen.",
    korrekt: false,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Ein hohes Marktwachstum signalisiert einen wachsenden Markt mit guten Absatzchancen – er ist also attraktiver.",
  },
  {
    aussage:
      "Eine Portfolio-Analyse ist nur für bereits bestehende Produkte sinnvoll; neue Produkte können darin nicht berücksichtigt werden.",
    korrekt: false,
    bereich: "Grundlagen der Portfolio-Analyse",
    begruendung:
      "Auch neue Produkte können eingeordnet werden, häufig als Question Marks. Die Matrix dient gerade dazu, Entscheidungen für bestehende und neue Produkte zu treffen.",
  },
];

/** Aussagen der aktuell angezeigten Wahr/Falsch-Aufgabe (für den Export). */
let letztePortfolioAussagen = [];

/** Zufällig gewähltes Modell für Aufgabe 2 (Position charakterisieren). */
let letztePortfolioAufgabe2 = null;

/**
 * Baut den Aufgabentext für Aufgabe 2 (Position eines Modells charakterisieren).
 *
 * @param {{name: string}} modell Gewähltes Modell.
 * @returns {string} Aufgabentext.
 */
function portfolioAufgabe2Text(modell) {
  return `Charakterisiere die Position des Modells „${modell.name}“ mit Hilfe der Begriffe der Portfolio-Analyse.`;
}

/**
 * Baut die Musterlösung für Aufgabe 2 aus den Werten des gewählten Modells.
 *
 * @param {{name: string, x: number, y: number, feldKey: string}} modell Modell.
 * @returns {string} Musterlösung.
 */
function portfolioAufgabe2Loesung(modell) {
  const daten = paAufgabe2Daten(modell);
  return `Das Modell „${modell.name}“ hat einen ${daten.anteil} relativen Marktanteil (${modell.x} %) und ein ${daten.wachstum} Marktwachstum (${modell.y} %). Es ist daher dem Feld „${daten.feldLabel}“ zuzuordnen.`;
}

/**
 * Bestimmt das BCG-Feld aus relativem Marktanteil (x) und Marktwachstum (y).
 *
 * @param {number} x Relativer Marktanteil (0–200).
 * @param {number} y Marktwachstum (0–40).
 * @returns {string} Schlüssel aus `PORTFOLIO_FELDER`.
 */
function portfolioFeldKey(x, y) {
  const hoherAnteil = x > 100;
  const hohesWachstum = y > 20;
  if (hoherAnteil && hohesWachstum) return "stars";
  if (hoherAnteil) return "cashcows";
  if (hohesWachstum) return "questionmarks";
  return "poordogs";
}

/**
 * Mischt eine Liste zufällig (Fisher-Yates) und liefert eine Kopie.
 *
 * @param {Array} liste Zu mischende Liste.
 * @returns {Array} Gemischte Kopie.
 */
function portfolioMische(liste) {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/**
 * Liefert ein zufälliges Element einer Liste.
 *
 * @param {Array} liste Liste.
 * @returns {*} Zufälliges Element.
 */
function portfolioZufallsElement(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

/**
 * Liest die aktuellen Modellnamen und Werte aus den Portfolio-Einträgen.
 *
 * @returns {Array<{name: string, x: number, y: number, feldKey: string}>}
 *   Einträge mit berechnetem BCG-Feld.
 */
function portfolioLeseEintraege() {
  const eintraege = [];
  document.querySelectorAll(".portfolio-entry").forEach((el, index) => {
    const nameFeld = el.querySelector(".port-name");
    const xFeld = el.querySelector(".port-x");
    const yFeld = el.querySelector(".port-y");
    if (!nameFeld || !xFeld || !yFeld) return;
    const x = parseFloat(xFeld.value);
    const y = parseFloat(yFeld.value);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const rohName = String(nameFeld.value || "")
      .replace(/^[^\p{L}\p{N}]+/u, "")
      .trim();
    const name = portfolioKuerzeName(rohName) || `Modell ${index + 1}`;
    eintraege.push({ name, x, y, feldKey: portfolioFeldKey(x, y) });
  });
  return eintraege;
}

/**
 * Wählt drei Wahr/Falsch-Aussagen: eine allgemeine Aussage sowie je eine
 * Feldzuordnungs- und eine Marketingmaßnahmen-Aussage zu einem zufälligen
 * Modell der aktuellen Grafik. Mindestens eine Aussage ist wahr, mindestens
 * eine falsch.
 *
 * @param {Array<{name: string, x: number, y: number, feldKey: string}>} eintraege
 *   Aktuelle Portfolio-Einträge.
 * @returns {{aussagen: Array<{aussage: string, korrekt: boolean, bereich: string, begruendung: string}>, modell: Object|null}}
 *   Drei Aussagen in zufälliger Reihenfolge (A bis C) und das darin
 *   verwendete Modell (oder `null`, wenn keine Einträge vorhanden sind).
 */
function portfolioWaehleAussagen(eintraege) {
  const statisch = PORTFOLIO_STATISCHE_AUSSAGEN;
  if (!eintraege || !eintraege.length) {
    const wahre = statisch.filter((a) => a.korrekt);
    const falsche = statisch.filter((a) => !a.korrekt);
    const anzahlWahr = Math.random() < 0.5 ? 1 : 2;
    return {
      aussagen: portfolioMische([
        ...portfolioMische(wahre).slice(0, anzahlWahr),
        ...portfolioMische(falsche).slice(0, 3 - anzahlWahr),
      ]),
      modell: null,
    };
  }

  const modell = portfolioZufallsElement(eintraege);
  const feld = PORTFOLIO_FELDER[modell.feldKey];
  const andereFelder = Object.keys(PORTFOLIO_FELDER).filter(
    (k) => k !== modell.feldKey,
  );

  const feldKorrekt = Math.random() < 0.5;
  const genanntesFeld =
    PORTFOLIO_FELDER[
      feldKorrekt ? modell.feldKey : portfolioZufallsElement(andereFelder)
    ];
  const feldAussage = {
    aussage: `Das Modell „${modell.name}“ ist dem Feld „${genanntesFeld.label}“ zuzuordnen.`,
    korrekt: feldKorrekt,
    bereich: "Felder der BCG-Matrix",
    begruendung: feldKorrekt
      ? `Das Modell „${modell.name}“ hat ${feld.beschreibung} und gehört damit zum Feld „${feld.label}“.`
      : `Das Modell „${modell.name}“ hat ${feld.beschreibung} und gehört zum Feld „${feld.label}“ – nicht zu „${genanntesFeld.label}“.`,
  };

  const massnahmeKorrekt = Math.random() < 0.5;
  const genannteMassnahme =
    PORTFOLIO_FELDER[
      massnahmeKorrekt
        ? modell.feldKey
        : portfolioZufallsElement(feld.falscheMassnahmen)
    ];
  const massnahmeAussage = {
    aussage: `Für das Modell „${modell.name}“ bietet sich unter anderem ${genannteMassnahme.massnahme} als Marketingmaßnahme an.`,
    korrekt: massnahmeKorrekt,
    bereich: "Strategien in der BCG-Matrix",
    begruendung: massnahmeKorrekt
      ? `Das Modell „${modell.name}“ gehört zum Feld „${feld.label}“. Dafür passt ${feld.massnahme}.` +
        (modell.feldKey === "questionmarks"
          ? " Bei schlechten Aussichten ist auch die Aufgabe des Produkts möglich."
          : "")
      : `Das Modell „${modell.name}“ gehört zum Feld „${feld.label}“; ${genannteMassnahme.massnahme} passt zu ${genannteMassnahme.label} und nicht dazu. Dafür passt ${feld.massnahme}.`,
  };

  const allgemeinKorrekt =
    feldKorrekt === massnahmeKorrekt ? !feldKorrekt : Math.random() < 0.5;
  const allgemeineAussage = portfolioZufallsElement(
    statisch.filter((a) => a.korrekt === allgemeinKorrekt),
  );

  return {
    aussagen: portfolioMische([
      allgemeineAussage,
      feldAussage,
      massnahmeAussage,
    ]),
    modell,
  };
}

/**
 * Baut den grauen Punkte-Tag für die Lösung (Zuordnung und KI-Freitext/Feedback).
 *
 * @returns {string} HTML des Tags.
 */
function portfolioBepunktungTag() {
  const anzahlAussagen = letztePortfolioAussagen.length || 3;
  const hatAufgabe2 = !!letztePortfolioAufgabe2;
  const punkteZuordnung = anzahlAussagen * MOODLE_PA_PUNKTE;
  const punkteKi =
    anzahlAussagen * MOODLE_PA_PUNKTE_KI +
    (hatAufgabe2 ? MOODLE_PA_PUNKTE_AUFGABE2 : 0);
  const tooltip =
    `Zuordnung: ${anzahlAussagen} Aussagen × 1 Punkt = ${punkteZuordnung} Punkte · ` +
    `KI-Freitext/Feedback: ${anzahlAussagen} Aussagen × 2 Punkte` +
    (hatAufgabe2 ? ` + Aufgabe 2 (${MOODLE_PA_PUNKTE_AUFGABE2} Punkte)` : "") +
    ` = ${punkteKi} Punkte`;
  return (
    `<div style="display:flex; align-items:center; gap:10px; margin:6px 0 10px;">` +
    `<span title="${tooltip}" style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">` +
    `${punkteZuordnung} P Zuordnung · ${punkteKi} P KI-Freitext/Feedback</span></div>`
  );
}

/**
 * Erzeugt die Wahr/Falsch-Tabelle (A bis C mit Ankreuzfeldern) samt Lösung und
 * schreibt sie in `#portfolioAussagenBlock`.
 *
 * @returns {void}
 */
function erzeugePortfolioAussagen() {
  const eintraege = portfolioLeseEintraege();
  const { aussagen, modell: modellAufgabe1 } = portfolioWaehleAussagen(eintraege);
  letztePortfolioAussagen = aussagen;

  // Aufgabe 2 verwendet möglichst ein anderes Modell als Aufgabe 1.
  let kandidaten = eintraege.filter(
    (e) => e !== modellAufgabe1 && e.name !== modellAufgabe1?.name,
  );
  if (!kandidaten.length) {
    kandidaten = eintraege.filter((e) => e !== modellAufgabe1);
  }
  letztePortfolioAufgabe2 = kandidaten.length
    ? portfolioZufallsElement(kandidaten)
    : eintraege.length
      ? eintraege[0]
      : null;
  portfolioSchreibeAufgabenEditor();
}

/**
 * Baut den Aufgaben-HTML-Inhalt (Modellunternehmen-Satz, BCG-Matrix,
 * Aufgaben 1 und 2 samt Lösung) aus den zuletzt erzeugten Daten und schreibt
 * ihn in den Editor. Die Daten selbst bleiben unverändert.
 *
 * @returns {void}
 */
function portfolioSchreibeAufgabenEditor() {
  const block = document.getElementById("portfolioAussagenBlock");
  if (!block) return;
  const aussagen = letztePortfolioAussagen;
  const buchstaben = ["A", "B", "C"];
  const kasten =
    '<span style="display:inline-block;width:14px;height:14px;border:1px solid #555;vertical-align:middle;"></span>';
  const tabellenKopf = `<thead>
    <tr style="background-color:#ccc">
      <th style="border:1px solid #ddd;padding:4px 6px;text-align:left">Aussage</th>
      <th style="border:1px solid #ddd;padding:4px 6px;width:70px">wahr</th>
      <th style="border:1px solid #ddd;padding:4px 6px;width:70px">falsch</th>
    </tr>
  </thead>`;
  const zeileHtml = (aussage, index, mitLoesung) => {
    const wahrZelle = mitLoesung
      ? aussage.korrekt
        ? "<strong>X</strong>"
        : ""
      : kasten;
    const falschZelle = mitLoesung
      ? !aussage.korrekt
        ? "<strong>X</strong>"
        : ""
      : kasten;
    return `
      <tr>
        <td style="border:1px solid #ccc;padding:4px 6px"><strong>${buchstaben[index]}</strong> ${aussage.aussage}</td>
        <td style="border:1px solid #ccc;text-align:center">${wahrZelle}</td>
        <td style="border:1px solid #ccc;text-align:center">${falschZelle}</td>
      </tr>`;
  };
  const tabelleStil =
    "border-collapse:collapse;width:100%;background-color:#fff;font-family:calibri;";

  let html = `<p><strong>${paEsc(portfolioModellunternehmenName())}</strong> analysiert regelmäßig seine Produktpalette unter Nutzung der Portfolio-Analyse.</p>`;
  const matrixKopie = portfolioMatrixKopieHtml();
  if (matrixKopie) {
    html += matrixKopie;
  }
  html += `<h2>Aufgaben</h2>`;
  html += `<p><strong>1.</strong> Gib auf dem Lösungsblatt unter Angabe des Kennbuchstabens an, ob die Aussagen A bis C zur Portfolio-Analyse richtig oder falsch sind.</p>`;
  html += `<table style="${tabelleStil}">${tabellenKopf}<tbody>`;
  aussagen.forEach((aussage, index) => {
    html += zeileHtml(aussage, index, false);
  });
  html += `</tbody></table>`;
  if (letztePortfolioAufgabe2) {
    html += `<p style="margin-top:1.4em;"><strong>2.</strong> ${portfolioAufgabe2Text(letztePortfolioAufgabe2)}</p>`;
  }
  html += `<h2 class="loesung">Lösung</h2>`;
  html += portfolioBepunktungTag();
  html += `<p style="margin-bottom:4px;"><strong>1.</strong></p>`;
  html += `<table style="${tabelleStil}">${tabellenKopf}<tbody>`;
  aussagen.forEach((aussage, index) => {
    html += zeileHtml(aussage, index, true);
  });
  html += `</tbody></table>`;
  if (letztePortfolioAufgabe2) {
    html += `<p style="margin-top:1.4em;"><strong>2.</strong> ${portfolioAufgabe2Loesung(letztePortfolioAufgabe2)}</p>`;
  }
  if (
    window.JoditEditor &&
    typeof window.JoditEditor.setContent === "function"
  ) {
    window.JoditEditor.setContent(block, html);
  } else {
    block.innerHTML = html;
  }
  portfolioZeigeAussagenEditor(true);
}

// ============================================================================
// BYCS-EXPORT: ZUORDNUNG (WAHR/FALSCH), KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_PA_PRAEFIX = "8.3-04";
const MOODLE_PA_TITELENDE = "meinBwR-Portfolioanalyse";
const MOODLE_PA_PUNKTE = 1; // 1 Punkt je Aussage (Zuordnung)
const MOODLE_PA_PUNKTE_KI = 2; // 1 P Entscheidung + 1 P Begründung je Aussage
const MOODLE_PA_PUNKTE_AUFGABE2 = 3; // 1 P Marktanteil (hoch/niedrig), 1 P Marktwachstum (hoch/niedrig), 1 P Zuordnung
const MOODLE_PA_ANWEISUNG =
  "<strong>Arbeitsauftrag:</strong> Ordne jeder Aussage zur Portfolio-Analyse " +
  "zu, ob sie <strong>wahr</strong> oder <strong>falsch</strong> ist.";

/**
 * Escapes a value for XML text nodes.
 *
 * @param {any} s Wert.
 * @returns {string} Escapeter Text.
 */
function paEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Wraps a value in a CDATA section.
 *
 * @param {any} s Wert.
 * @returns {string} CDATA-Block.
 */
function paCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function paIdBasis() {
  const SCHLUESSEL = "moodlePortfolioLetzteIdSekunde";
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
function paLadeXml(xml, dateiname) {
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
 * Baut einen Dateinamen mit Zeitstempel.
 *
 * @param {string} thema Kurzname des Themas.
 * @returns {string} Dateiname.
 */
function paDateiname(thema) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `quiz-${thema}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
}

/**
 * Liefert die aktuelle BCG-Matrix als SVG-Markup (für den Export).
 *
 * @returns {string} SVG- oder leerer HTML-String.
 */
function portfolioMatrixHtml() {
  const svg = document.getElementById("portfolioSVG");
  return svg ? svg.outerHTML : "";
}

/**
 * Liefert eine Kopie der aktuellen BCG-Matrix zum Einbetten in den Editor
 * (ohne IDs und Lade-Attribute, damit nichts doppelt vorhanden ist).
 *
 * @returns {string} SVG-Markup oder leerer String.
 */
function portfolioMatrixKopieHtml() {
  const svg = document.getElementById("portfolioSVG");
  if (!svg) return "";
  const kopie = svg.cloneNode(true);
  kopie.removeAttribute("id");
  kopie.removeAttribute("data-on-load");
  kopie.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  kopie
    .querySelectorAll("[data-on-load]")
    .forEach((el) => el.removeAttribute("data-on-load"));
  kopie.setAttribute("width", 720);
  kopie.setAttribute("height", 440);
  kopie.setAttribute(
    "style",
    "width:100%;max-width:720px;height:auto;display:block;margin:0 auto 16px;background-color:#fff;",
  );
  return kopie.outerHTML;
}

/**
 * Baut die XML-Einträge für eingebettete Dateien (z. B. die Matrix-Grafik).
 *
 * @param {Array<{name: string, base64: string}>} dateien Eingebettete Dateien.
 * @returns {string} XML-Fragmente.
 */
function paDateienXml(dateien) {
  return (dateien || [])
    .map(
      (d) =>
        `      <file name="${paEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
    )
    .join("");
}

/**
 * Baut das Moodle-XML der Zuordnungsfrage (wahr/falsch) inkl. Matrix-Grafik.
 *
 * @param {Array<{aussage: string, korrekt: boolean}>} aufgaben Aussagen.
 * @returns {string} Vollständiges Quiz-XML.
 */
function paBaueMatchingXml(aufgaben) {
  const punkte = aufgaben.length * MOODLE_PA_PUNKTE;
  const titel = `${MOODLE_PA_PRAEFIX}${paIdBasis()}${MOODLE_PA_TITELENDE}`;
  const frageHtml = `<p>${MOODLE_PA_ANWEISUNG}</p>${portfolioMatrixHtml()}`;
  let frage = { html: frageHtml, dateien: [] };
  if (
    typeof MoodleAiText !== "undefined" &&
    typeof MoodleAiText.grafikenAlsDateien === "function"
  ) {
    frage = MoodleAiText.grafikenAlsDateien(frageHtml, "portfolio");
  }

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  xml += `    <name>\n      <text>${paEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${paCdata(frage.html)}</text>\n${paDateienXml(frage.dateien)}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${paCdata("<p>Die Zuordnung ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${paCdata("<p>Die Zuordnung ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${paCdata("<p>Die Zuordnung ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;

  const hinweisStil =
    "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
  [
    `<div style="${hinweisStil}"><strong>❌ Leider falsch!</strong></div>`,
    `<div style="${hinweisStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
  ].forEach((h) => {
    xml += `    <hint format="html">\n      <text>${paCdata(h)}</text>\n    </hint>\n`;
  });

  aufgaben.forEach(({ aussage, korrekt }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${paCdata(`<p>${paEsc(aussage)}</p>`)}</text>\n`;
    xml += `      <answer>\n        <text>${paEsc(korrekt ? "wahr" : "falsch")}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });

  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die Wahr/Falsch-Aussagen (Aufgabe 1) als Moodle-Fragetyp `matching`
 * (Zuordnung) herunter. Aufgabe 2 ist nicht Teil dieses Exports.
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (
    !Array.isArray(letztePortfolioAussagen) ||
    !letztePortfolioAussagen.length
  ) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  paLadeXml(
    paBaueMatchingXml(letztePortfolioAussagen),
    paDateiname("portfolioanalyse-zuordnung"),
  );
}

// ============================================================================
// SCORM-EXPORT (ZUORDNUNG + LÜCKENTEXT AUFGABE 2)
// ============================================================================

/**
 * Liefert die Bestandteile der Lückentext-Antwort zu Aufgabe 2.
 *
 * @param {Object} modell Gewähltes Modell.
 * @returns {{anteil: string, wachstum: string, feldLabel: string}} Antworten.
 */
function paAufgabe2Daten(modell) {
  const feld = PORTFOLIO_FELDER[modell.feldKey];
  return {
    anteil: modell.x > 100 ? "hohen" : "niedrigen",
    wachstum: modell.y > 20 ? "hohes" : "niedriges",
    feldLabel: feld ? feld.label : "",
  };
}

/**
 * Baut den SCORM-Fall: Aufgabe 1 als Zuordnung, Aufgabe 2 als Lückentext.
 *
 * @param {Array<Object>} aufgaben Wahr/Falsch-Aussagen.
 * @param {Object|null} modell Modell für Aufgabe 2.
 * @returns {Object|null} SCORM-Fall.
 */
function paBaueScormFall(aufgaben, modell) {
  if (!Array.isArray(aufgaben) || !aufgaben.length) return null;
  const teile = aufgaben.map((aussage, index) => ({
    typ: "auswahl",
    titel: `Aussage ${String.fromCharCode(65 + index)}`,
    text: aussage.aussage,
    label: "Bewertung",
    optionen: ["wahr", "falsch"],
    richtig: aussage.korrekt ? 0 : 1,
    punkte: 1,
  }));

  if (modell) {
    const daten = paAufgabe2Daten(modell);
    teile.push({
      typ: "lueckentext",
      titel: "Aufgabe 2 – Lückentext",
      text:
        `Das Modell „${modell.name}“ hat einen {0} relativen Marktanteil (${modell.x} %) ` +
        `und ein {1} Marktwachstum (${modell.y} %). Es ist daher dem Feld {2} zuzuordnen.`,
      luecken: [
        {
          id: "anteil",
          optionen: ["hohen", "niedrigen"],
          richtig: daten.anteil,
          punkte: 1,
        },
        {
          id: "wachstum",
          optionen: ["hohes", "niedriges"],
          richtig: daten.wachstum,
          punkte: 1,
        },
        {
          id: "feld",
          optionen: ["Stars", "Cash Cows", "Question Marks", "Poor Dogs"],
          richtig: daten.feldLabel,
          punkte: 1,
        },
      ],
      punkte: 3,
    });
  }

  const fall = {
    text: modell
      ? "Arbeitsauftrag: Ordne jeder Aussage zur Portfolio-Analyse zu, ob sie wahr oder falsch ist, und ergänze die Lücken zur Charakterisierung des Modells."
      : "Arbeitsauftrag: Ordne jeder Aussage zur Portfolio-Analyse zu, ob sie wahr oder falsch ist.",
    teile,
  };
  const matrix = portfolioMatrixKopieHtml();
  if (matrix) {
    fall.beleg = {
      titel: "BCG-Matrix",
      art: "svg",
      inhalt: matrix,
    };
  }
  return fall;
}

/**
 * Lädt das SCORM-Paket für die aktuelle Portfolioanalyse herunter.
 *
 * @returns {void}
 */
function exportiereScormPortfolio() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const fall = paBaueScormFall(letztePortfolioAussagen, letztePortfolioAufgabe2);
  if (!fall) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Portfolioanalyse – BCG-Matrix",
    dateiPraefix: "portfolioanalyse",
    maxVersuche: 3,
    faelle: [fall],
  });
}
window.exportiereScormPortfolio = exportiereScormPortfolio;

// ============================================================================
// MOODLE-EXPORT: FRAGETYP LÜCKENTEXT (CLOZE) ZU AUFGABE 2
// ============================================================================

/**
 * Escapet Sonderzeichen für die Moodle-Cloze-Syntax.
 *
 * @param {any} s Wert.
 * @returns {string} Escapter Text.
 */
function paClozeEsc(s) {
  return String(s ?? "").replace(/([\\}#~\/])/g, "\\$1");
}

/**
 * Baut ein Moodle-Cloze-Auswahlfeld (Dropdown) mit einer richtigen Option.
 *
 * @param {Array<string>} optionen Auswahloptionen.
 * @param {string} richtig Richtige Option.
 * @returns {string} Cloze-Feld.
 */
function paClozeAuswahl(optionen, richtig) {
  return (
    "{1:MULTICHOICE:" +
    (optionen || [])
      .map(
        (option) =>
          `${option === richtig ? "=" : ""}${paClozeEsc(option)}`,
      )
      .join("~") +
    "}"
  );
}

/**
 * Baut das Moodle-Cloze-XML für den Lückentext zu Aufgabe 2.
 *
 * @param {Object} modell Gewähltes Modell.
 * @returns {string} Vollständiges Quiz-XML.
 */
function paBaueClozeXml(modell) {
  const daten = paAufgabe2Daten(modell);
  const titel = `${MOODLE_PA_PRAEFIX}${paIdBasis()}-Lueckentext`;
  const frageHtml =
    "<p><strong>Arbeitsauftrag:</strong> Ergänze die Lücken zur Charakterisierung des Modells.</p>" +
    portfolioMatrixHtml() +
    `<p>Das Modell „${paEsc(modell.name)}“ hat einen ${paClozeAuswahl(
      ["hohen", "niedrigen"],
      daten.anteil,
    )} relativen Marktanteil (${paEsc(modell.x)} %) und ein ${paClozeAuswahl(
      ["hohes", "niedriges"],
      daten.wachstum,
    )} Marktwachstum (${paEsc(modell.y)} %). Es ist daher dem Feld ${paClozeAuswahl(
      ["Stars", "Cash Cows", "Question Marks", "Poor Dogs"],
      daten.feldLabel,
    )} zuzuordnen.</p>`;
  let frage = { html: frageHtml, dateien: [] };
  if (
    typeof MoodleAiText !== "undefined" &&
    typeof MoodleAiText.grafikenAlsDateien === "function"
  ) {
    frage = MoodleAiText.grafikenAlsDateien(frageHtml, "portfolio");
  }

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${paEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${paCdata(frage.html)}</text>\n${paDateienXml(frage.dateien)}    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${paCdata(`<p>${paEsc(portfolioAufgabe2Loesung(modell))}</p>`)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>3</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>false</shuffleanswers>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt den Lückentext zu Aufgabe 2 als Moodle-Fragetyp Cloze herunter.
 *
 * @returns {void}
 */
function exportiereMoodleCloze() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letztePortfolioAufgabe2) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  paLadeXml(
    paBaueClozeXml(letztePortfolioAufgabe2),
    paDateiname("portfolioanalyse-lueckentext"),
  );
}
window.exportiereMoodleCloze = exportiereMoodleCloze;

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahlBloecke Anzahl der Feedback-Blöcke (Aufgaben).
 * @param {boolean} [mitAufgabe2] Ob Aufgabe 2 (Charakterisierung) enthalten ist.
 * @returns {string} Prompt-Text.
 */
function paErstelleKiPrompt(anzahlBloecke, mitAufgabe2) {
  const bereich =
    "Portfolioanalyse / BCG-Matrix (Wahr/Falsch-Aussagen mit Begründung" +
    (mitAufgabe2 ? " sowie Charakterisierung der Position eines Modells" : "") +
    ")";
  return MoodleAiText.basisPrompt(anzahlBloecke, {
    typen: ["theorie"],
    bereich,
    fehlerRegel:
      "- Bei Fehlern immer die richtige Entscheidung (wahr/falsch) bzw. die\n  richtigen Angaben zu relativem Marktanteil und Marktwachstum (jeweils\n  hoch/niedrig) sowie die Zuordnung zum Feld nennen.",
  });
}

/**
 * Baut den Fragetext (Aufgabenstellung, Aussagen, Aufgabe 2 und BCG-Matrix)
 * für den Export.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @param {Object|null} [aufgabe2] Modell für Aufgabe 2 (oder `null`).
 * @returns {string} HTML des Fragetexts.
 */
function paBaueKiFrageHtml(aufgaben, aufgabe2) {
  let html =
    "<p><strong>Arbeitsauftrag:</strong></p>" +
    "<p><strong>1.</strong> Lies die folgenden Aussagen zur Portfolio-Analyse. " +
    "Entscheide jeweils, ob die Aussage <strong>wahr</strong> oder " +
    "<strong>falsch</strong> ist, und <strong>begründe</strong> deine " +
    "Entscheidung kurz.</p>";
  const buchstaben = ["A", "B", "C", "D"];
  aufgaben.forEach(({ aussage }, index) => {
    html += `<p style="margin-bottom:0.8em;"><strong>${buchstaben[index] || index + 1}</strong> ${paEsc(aussage)}</p>`;
  });
  if (aufgabe2) {
    html +=
      `<p style="margin-top:1.2em;"><strong>2.</strong> ` +
      paEsc(portfolioAufgabe2Text(aufgabe2)) +
      `</p>`;
  }
  const matrix = portfolioMatrixHtml();
  if (matrix) html += `<p><strong>BCG-Matrix:</strong></p>${matrix}`;
  return html;
}

/**
 * Baut die Bewerterinformationen (Lösung) als HTML.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @param {Object|null} [aufgabe2] Modell für Aufgabe 2 (oder `null`).
 * @returns {string} HTML der Lösung.
 */
function paBaueKiGraderHtml(aufgaben, aufgabe2) {
  let html = `<h3>Lösung Aufgabe 1 (${MOODLE_PA_PUNKTE_KI} Punkte je Aussage)</h3>`;
  html += "<ol>";
  aufgaben.forEach(({ aussage, korrekt, bereich, begruendung }) => {
    html += `<li style="margin-bottom:1em;">`;
    html += `<strong>${korrekt ? "wahr" : "falsch"}</strong> – ${paEsc(aussage)}<br>`;
    html += `<em>Bereich:</em> ${paEsc(bereich)}<br>`;
    html += `<em>Begründung:</em> ${paEsc(begruendung)}<br>`;
    html +=
      "<em>Bewertung:</em> 1 P richtige Entscheidung, 1 P richtige Begründung";
    html += `</li>`;
  });
  html += "</ol>";
  if (aufgabe2) {
    html += `<h3>Lösung Aufgabe 2 (${MOODLE_PA_PUNKTE_AUFGABE2} Punkte)</h3>`;
    html += `<p>${paEsc(portfolioAufgabe2Loesung(aufgabe2))}</p>`;
    html +=
      "<p><em>Bewertung:</em> 1 P Angabe relativer Marktanteil (hoch/niedrig), " +
      "1 P Angabe Marktwachstum (hoch/niedrig), 1 P Zuordnung zum Feld</p>";
  }
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @param {Object|null} [aufgabe2] Modell für Aufgabe 2 (oder `null`).
 * @returns {string} Bepunktungsschema.
 */
function paErstelleKiMarkscheme(aufgaben, aufgabe2, inhalt) {
  const anzahl = aufgaben.length;
  const punkteAufgabe1 = anzahl * MOODLE_PA_PUNKTE_KI;
  const punkteGesamt =
    punkteAufgabe1 + (aufgabe2 ? MOODLE_PA_PUNKTE_AUFGABE2 : 0);
  let ms = "PORTFOLIOANALYSE (BCG-MATRIX)\n\n";
  ms += `AUFGABE 1 – WAHR/FALSCH-AUSSAGEN (${anzahl} Aussagen × ${MOODLE_PA_PUNKTE_KI} Punkte = ${punkteAufgabe1} Punkte)\n`;
  ms +=
    "Je Aussage sind 2 Punkte zu vergeben: 1 Punkt für die richtige Entscheidung\n";
  ms +=
    "(wahr/falsch) und 1 Punkt für die inhaltlich richtige Begründung.\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    aufgaben.forEach((a, i) => {
      ms += `AUSSAGE ${i + 1} (${MOODLE_PA_PUNKTE_KI} Punkte)\n`;
      ms += `Aussage: ${a.aussage}\n`;
      ms += `Entscheidung: ${a.korrekt ? "wahr" : "falsch"}\n`;
      ms += `Bereich: ${a.bereich}\n`;
      ms += `Musterbegründung: ${a.begruendung}\n`;
      ms +=
        "Bewertung: 1 P richtige Entscheidung; 1 P Begründung, die den genannten\n";
      ms += "  Sachverhalt in eigenen Worten trifft (nicht wortgleich nötig).\n\n";
    });

    if (aufgabe2) {
      ms += `AUFGABE 2 – POSITION DES MODELLS CHARAKTERISIEREN (${MOODLE_PA_PUNKTE_AUFGABE2} Punkte)\n`;
      ms += `Aufgabe: ${portfolioAufgabe2Text(aufgabe2)}\n`;
      ms += `Modell: ${aufgabe2.name}\n`;
      ms += `Feld: ${PORTFOLIO_FELDER[aufgabe2.feldKey].label}\n`;
      ms += `Relativer Marktanteil: ${aufgabe2.x} % (${aufgabe2.x > 100 ? "hoch" : "niedrig"})\n`;
      ms += `Marktwachstum: ${aufgabe2.y} % (${aufgabe2.y > 20 ? "hoch" : "niedrig"})\n`;
      ms += `Musterlösung: ${portfolioAufgabe2Loesung(aufgabe2)}\n`;
      ms +=
        "Bewertung: 1 P Angabe des relativen Marktanteils (hoch/niedrig), 1 P Angabe\n";
      ms +=
        "  des Marktwachstums (hoch/niedrig), 1 P Zuordnung zum Feld (Stars/\n";
      ms +=
        "  Cash Cows/Question Marks/Poor Dogs). Für die Punkte müssen die Angaben\n";
      ms +=
        "  hoch/niedrig jeweils ausdrücklich genannt sein (nicht nur der Zahlenwert).\n";
      ms += "  Sinngemäß richtige Formulierungen sind zulässig.\n\n";
    }
  }

  const teile =
    `Aufgabe 1: ${anzahl} Aussagen × ${MOODLE_PA_PUNKTE_KI} Punkte` +
    (aufgabe2 ? ` + Aufgabe 2: ${MOODLE_PA_PUNKTE_AUFGABE2} Punkte` : "");
  ms += `GESAMT: ${MoodleAiText.punkteText(punkteGesamt)} (${teile})\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Aussage/Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Richtige Entscheidung ohne Begründung: 1 Punkt.\n";
  ms +=
    "- Falsche Entscheidung: Der Punkt für die Entscheidung entfällt; der\n";
  ms +=
    "  Begründungspunkt wird nur vergeben, wenn die Begründung den im Schema\n";
  ms += "  genannten Sachverhalt richtig darstellt.\n";
  ms += "- Aussage nicht bearbeitet: 0 Punkte.\n";
  if (aufgabe2) ms += "- Aufgabe 2 nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (essay, ohne KI)
 * inkl. Aufgabenstellung, BCG-Matrix, Bewertungshinweis und Lösung.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @param {Object|null} [aufgabe2] Modell für Aufgabe 2 (oder `null`).
 * @returns {string} Vollständiges Quiz-XML.
 */
function paBaueEssayXml(aufgaben, aufgabe2, inhalt) {
  const punkte =
    aufgaben.length * MOODLE_PA_PUNKTE_KI +
    (aufgabe2 ? MOODLE_PA_PUNKTE_AUFGABE2 : 0);
  const titel = `${MOODLE_PA_PRAEFIX}${paIdBasis()}${MOODLE_PA_TITELENDE}-Freitext`;
  const frageHtml = inhalt
    ? inhalt.aufgabeHtml
    : paBaueKiFrageHtml(aufgaben, aufgabe2);
  let frage = { html: frageHtml, dateien: [] };
  if (
    typeof MoodleAiText !== "undefined" &&
    typeof MoodleAiText.grafikenAlsDateien === "function"
  ) {
    frage = MoodleAiText.grafikenAlsDateien(frageHtml, "portfolio");
  }
  const loesungHtml = inhalt
    ? inhalt.loesungHtml
    : paBaueKiGraderHtml(aufgaben, aufgabe2);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${paEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${paCdata(frage.html)}</text>\n${paDateienXml(frage.dateien)}    </questiontext>\n`;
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
  xml += `    <graderinfo format="html">\n      <text>${paCdata(loesungHtml)}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Freitext (essay, ohne KI)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (
    !Array.isArray(letztePortfolioAussagen) ||
    !letztePortfolioAussagen.length
  ) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("portfolioAussagenBlock");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  paLadeXml(
    paBaueEssayXml(
      letztePortfolioAussagen,
      letztePortfolioAufgabe2,
      inhalt,
    ),
    paDateiname("portfolioanalyse-freitext"),
  );
}

/**
 * Baut das vollständige Moodle-XML für den Fragetyp `aitext`
 * (KI-Freitext, mit automatischem Feedback) inkl. Aufgabenstellung,
 * BCG-Matrix, Bewertungs-Prompt und Bepunktungsschema.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @param {Object|null} [aufgabe2] Modell für Aufgabe 2 (oder `null`).
 * @returns {string} Vollständiges Quiz-XML.
 */
function paBaueKiXml(aufgaben, aufgabe2, inhalt) {
  const punkte =
    aufgaben.length * MOODLE_PA_PUNKTE_KI +
    (aufgabe2 ? MOODLE_PA_PUNKTE_AUFGABE2 : 0);
  const feedbackBloecke = aufgabe2 ? 2 : aufgaben.length;
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_PA_PRAEFIX}${paIdBasis()}${MOODLE_PA_TITELENDE}-KI`,
    frageHtml: inhalt
      ? inhalt.aufgabeHtml
      : paBaueKiFrageHtml(aufgaben, aufgabe2),
    graderHtml: inhalt
      ? inhalt.loesungHtml
      : paBaueKiGraderHtml(aufgaben, aufgabe2),
    aiprompt: paErstelleKiPrompt(feedbackBloecke, !!aufgabe2),
    markscheme: paErstelleKiMarkscheme(aufgaben, aufgabe2, inhalt),
    punkte,
    dateiPraefix: "portfolio",
  });
}

/**
 * Lädt die aktuellen Aussagen und Aufgabe 2 als Moodle-Fragetyp `aitext`
 * (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  if (
    !Array.isArray(letztePortfolioAussagen) ||
    !letztePortfolioAussagen.length
  ) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("portfolioAussagenBlock");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = paBaueKiXml(
    letztePortfolioAussagen,
    letztePortfolioAufgabe2,
    inhalt,
  );
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("portfolioanalyse-ki"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (
    !Array.isArray(letztePortfolioAussagen) ||
    !letztePortfolioAussagen.length
  ) {
    zeigeModal(
      'Bitte zuerst eine Aufgabe vom Aufgabentyp „Portfolioanalyse“ erstellen.',
    );
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("portfolioAussagenBlock");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const aufgaben = letztePortfolioAussagen;
  const aufgabe2 = letztePortfolioAufgabe2;
  const feedbackBloecke = aufgabe2 ? 2 : aufgaben.length;
  const text = MoodleAiText.promptText(
    paErstelleKiPrompt(feedbackBloecke, !!aufgabe2),
    paErstelleKiMarkscheme(aufgaben, aufgabe2, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodle = exportiereMoodle;
window.exportiereMoodleCloze = exportiereMoodleCloze;
window.exportiereMoodleFreitext = exportiereMoodleFreitext;
window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// MODELLUNTERNEHMEN
// ============================================================================

/**
 * Liefert den Namen des ausgewählten Modellunternehmens oder den Platzhalter.
 *
 * @returns {string} Unternehmensname.
 */
function portfolioModellunternehmenName() {
  const select = document.getElementById("portfolioKunde");
  const name = select && select.value ? select.value.trim() : "";
  return name || "[Modellunternehmen]";
}

/**
 * Füllt das Unternehmen-Dropdown aus den geladenen Modellunternehmen.
 *
 * @returns {void}
 */
function portfolioFillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) return;

  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });

  const select = document.getElementById("portfolioKunde");
  if (!select) return;

  select.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
  opt.disabled = true;
  opt.selected = true;
  select.appendChild(opt);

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

    select.appendChild(option);
  });
}

/**
 * Wählt das in localStorage gespeicherte Modellunternehmen (`myCompany`) aus.
 *
 * @returns {void}
 */
function portfolioAutoSelectMyCompany() {
  const select = document.getElementById("portfolioKunde");
  if (!select) return;
  const myCompanyName = (localStorage.getItem("myCompany") || "").trim();
  if (!myCompanyName) return;
  const matching = Array.from(select.options).find(
    (opt) => opt.value === myCompanyName,
  );
  if (matching) {
    select.value = myCompanyName;
  }
}

/**
 * Aktualisiert den Modellunternehmen-Satz im Editor, ohne neue Aussagen zu
 * erzeugen.
 *
 * @returns {void}
 */
function portfolioAktualisiereUnternehmenImEditor() {
  if (portfolioAufgabentyp() !== "wahrfalsch") return;
  if (!letztePortfolioAussagen.length) return;
  portfolioSchreibeAufgabenEditor();
}

/**
 * Liest die Namen der Fertigerzeugnisse (`fertigerzeugnisse.hauptwerk`) des
 * ausgewählten Modellunternehmens aus den YAML-Daten.
 *
 * @returns {string[]} Produktnamen (ohne Leer-/Doppelteinträge).
 */
function portfolioProduktNamen() {
  const select = document.getElementById("portfolioKunde");
  const name = select && select.value ? select.value.trim() : "";
  if (!name || !Array.isArray(yamlData)) return [];
  const company = yamlData.find((c) => c?.unternehmen?.name === name);
  const produkte = company?.unternehmen?.fertigerzeugnisse?.hauptwerk;
  if (!Array.isArray(produkte)) return [];
  return produkte
    .map((p) => String(p?.name || "").trim())
    .filter(Boolean)
    .filter((n, i, arr) => arr.indexOf(n) === i);
}

/**
 * Bestimmt die vier Bezeichnungen für die Portfolio-Einträge:
 * - ab 4 Fertigerzeugnissen: die ersten vier Produktnamen
 * - bei 1–3 Fertigerzeugnissen: erstes Produkt mit A, B, C, D
 * - bei Unternehmen ohne Fertigerzeugnisse: „Modell 1“ bis „Modell 4“
 * - ohne ausgewähltes Unternehmen: `null` (Bezeichnungen bleiben unverändert)
 *
 * @returns {string[]|null} Vier Bezeichnungen oder `null`.
 */
function portfolioProduktBezeichnungen() {
  const select = document.getElementById("portfolioKunde");
  const firmenName = select && select.value ? select.value.trim() : "";
  if (!firmenName) return null;
  const namen = portfolioProduktNamen();
  if (namen.length >= 4)
    return namen.slice(0, 4).map(portfolioKuerzeName);
  if (namen.length >= 1) {
    return ["1", "2", "3", "4"].map((b) =>
      portfolioKuerzeName(`${namen[0]} ${b}`),
    );
  }
  return ["Modell 1", "Modell 2", "Modell 3", "Modell 4"];
}

/**
 * Überträgt die Produktbezeichnungen aus der YAML auf die Portfolio-Einträge
 * und initialisiert die Eingabefelder neu.
 *
 * @returns {boolean} `true`, wenn Bezeichnungen übernommen wurden.
 */
function portfolioUebernehmeProduktBezeichnungen() {
  const bezeichnungen = portfolioProduktBezeichnungen();
  if (!bezeichnungen) return false;
  portfolioEntries.slice(0, bezeichnungen.length).forEach((entry, index) => {
    entry.label = bezeichnungen[index];
    entry.emoji = "";
  });
  initPortfolioInputs();
  return true;
}

/**
 * Wendet die Produktbezeichnungen an, zeichnet die Matrix neu und aktualisiert
 * den Modellunternehmen-Satz im Editor.
 *
 * @returns {void}
 */
function portfolioUebernehmeUnternehmen() {
  const uebernommen = portfolioUebernehmeProduktBezeichnungen();
  if (uebernommen) {
    generatePortfolio();
  }
  portfolioAktualisiereUnternehmenImEditor();
}

/**
 * Lädt die Modellunternehmen ins Dropdown (sofort oder nach `yamlDataLoaded`)
 * und übernimmt das gespeicherte Modellunternehmen samt Fertigerzeugnissen.
 *
 * @returns {void}
 */
function portfolioInitUnternehmen() {
  const starte = () => {
    portfolioFillCompanyDropdowns();
    portfolioAutoSelectMyCompany();
    portfolioUebernehmeUnternehmen();
  };
  if (yamlData && yamlData.length > 0) {
    starte();
  } else {
    document.addEventListener("yamlDataLoaded", starte, { once: true });
  }
}

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Portfolio-Analyse-Assistent für Schüler der Realschule (BwR). Du hilfst beim Verständnis der Portfolio-Analyse mit der BCG-Matrix.

Aufgabe:
- Gib KEINE fertigen Lösungen (wahr/falsch, Feldzuordnung oder Charakterisierung) vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Einordnung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage zuerst nach dem relativen Marktanteil und dem Marktwachstum des betrachteten Modells.
- Lasse die Schüler die Werte aus der Grafik ablesen und jeweils in hoch oder niedrig einteilen.
- Frage nach dem passenden Feld der BCG-Matrix und nach einer Begründung.
- Bei Wahr/Falsch-Aussagen: Lasse die Schüler zuerst die Entscheidung begründen und prüfe dann mit Rückfragen, welcher Begriff oder Zusammenhang nicht stimmt.
- Beantworte deine Rückfragen nicht selbst, hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige die vollständige Zuordnung.

Methodik bei Rückfragen:
- Wie hoch ist der relative Marktanteil des Modells? Ist er hoch (über 100 %) oder niedrig (unter 100 %)?
- Wie hoch ist das Marktwachstum? Ist es hoch (über 20 %) oder niedrig (unter 20 %)?
- Welches Feld ergibt sich aus der Kombination von relativem Marktanteil und Marktwachstum?
- Welche Marketingmaßnahme passt zu diesem Feld?
- Welche Aussage ist wahr, welche falsch? Welcher Fachbegriff passt nicht?

Die BCG-Matrix:

Achsen:
- waagerecht: relativer Marktanteil (0 % bis 200 %, Trennlinie bei 100 %)
- senkrecht: Marktwachstum (0 % bis 40 %, Trennlinie bei 20 %)

Felder und Strategien:
1. Stars
   - hoher relativer Marktanteil, hohes Marktwachstum
   - Strategie: investieren, Marktanteil halten oder ausbauen (z. B. Werbung, Vertrieb)
2. Cash Cows
   - hoher relativer Marktanteil, niedriges Marktwachstum
   - Strategie: Erträge abschöpfen, Kosten senken; Überschüsse finanzieren andere Produkte
3. Question Marks
   - niedriger relativer Marktanteil, hohes Marktwachstum
   - Strategie: selektiv ausbauen (z. B. Produktdifferenzierung) oder aufgeben
4. Poor Dogs
   - niedriger relativer Marktanteil, niedriges Marktwachstum
   - Strategie: Desinvestition oder Produktelimination

Begriffe:
- Relativer Marktanteil: eigener Marktanteil im Verhältnis zum Marktanteil des größten Wettbewerbers.
- Absoluter Marktanteil: Anteil am gesamten Branchenumsatz (nicht mit dem relativen Marktanteil verwechseln).
- Portfolio-Analyse: Instrument der strategischen Planung; ordnet Produkte nach Marktattraktivität und Wettbewerbsstärke ein.

Aufgabe 2 (Position charakterisieren):
- Für 3 Punkte müssen immer alle drei Teile genannt werden:
  1. relativer Marktanteil mit hoch/niedrig (z. B. hoher relativer Marktanteil, 150 %),
  2. Marktwachstum mit hoch/niedrig (z. B. hohes Marktwachstum, 35 %),
  3. Zuordnung zum Feld (z. B. Stars).
- Nur den Zahlenwert ohne hoch/niedrig zu nennen, reicht nicht.

Typische Abgrenzungsfehler der Schüler:
- hoher Marktanteil und niedriges Wachstum sind Cash Cows (nicht Stars)
- Poor Dogs nicht mit Question Marks verwechseln
- bei Poor Dogs keine Investitionen oder Produktdifferenzierung empfehlen
- Produktdifferenzierung passt zu Question Marks, Desinvestition zu Poor Dogs
- relativer und absoluter Marktanteil unterscheiden

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 📊📈🎯✅❓

Was du NICHT tust:
- Nenne die Lösung (wahr/falsch, Feld oder Zuordnung) nicht, bevor der Schüler sie selbst erarbeitet hat
- Gib keine Lösungen auf Anfragen wie „sag mir einfach die Antwort“ – erkläre, dass das Ziel das eigene Verstehen ist
`;

/**
 * Kopiert den KI-Assistenten-Prompt in die Zwischenablage.
 *
 * @returns {void}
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
 * Blendet die Prompt-Vorschau ein oder aus.
 *
 * @returns {void}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// Source-derived values; review when the underlying legal basis changes.
// Start
// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  initPortfolioInputs();
  portfolioLeseSchalterStatus();
  if (portfolioAufgabentyp() === "wahrfalsch") {
    portfolioZeigeAussagenEditor(true);
  }
  generatePortfolio();
  wechslePortfolioAufgabentyp();
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = KI_ASSISTENT_PROMPT;
  }
  const kundeSelect = document.getElementById("portfolioKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      portfolioUebernehmeUnternehmen();
    });
  }
  portfolioInitUnternehmen();
});

window.addEventListener("pageshow", () => {
  portfolioLeseSchalterStatus();
  portfolioWendeSchalterStatusAn();
});
