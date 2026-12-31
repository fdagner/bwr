/**
 * @file Diagramm- und Berechnungslogik f?r die BwR-8-?bersichtsseite (Aktualisierung der Diagrammpunkte).
 */
// Begin Marketing

/** Aktualisiert den y-Wert eines Datenpunkts im SVG-Pfad der Diagrammlinie. */
function updateChartPoint(pointIndex, value) {
  const chartLine = document.getElementById("chartLine");
  let d = chartLine.getAttribute("d");

  d = d.replace(
    new RegExp(`(${pointIndex * 100 + 25},)([0-9]+)`),
    (_, prefix, oldValue) => `${prefix}${300 - value}`,
  );

  chartLine.setAttribute("d", d);
}

let labelsVisible = true;
let colorlabelsVisible = true;

/** Blendet die Beschriftungen der Diagrammpunkte ein bzw. aus. */
function cycleToggleLabels() {
  const labels = document.querySelectorAll(".label");

  labels.forEach(
    (label) => (label.style.display = labelsVisible ? "none" : "inline"),
  );

  labelsVisible = !labelsVisible;
}

/** Blendet die farbigen Beschriftungen der Diagrammpunkte ein bzw. aus. */
function cycleToggleColorlabels() {
  const colorlabels = document.querySelectorAll(".colorlabel");

  colorlabels.forEach(
    (colorlabel) =>
      (colorlabel.style.display = colorlabelsVisible ? "none" : "inline"),
  );

  colorlabelsVisible = !colorlabelsVisible;
}

// Produktlebenszyklus: Export und Zwischenablage
/** Lädt die Produktlebenszyklus-Grafik als Datei herunter. */
function produktlebenszyklusHerunterladen() {
  const produktlebenszyklusHTML = document.getElementById(
    "produktlebenszyklusContainer",
  ).innerHTML;
  const blob = new Blob([produktlebenszyklusHTML], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "produktlebenszyklus.svg";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** Kopiert die Produktlebenszyklus-Grafik in die Zwischenablage und zeigt eine Bestätigung. */
function produktlebenszyklusKopiereInZwischenablage() {
  const produktlebenszyklusHTML = document.getElementById(
    "produktlebenszyklusContainer",
  ).innerHTML;
  navigator.clipboard
    .writeText(produktlebenszyklusHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rastert die Produktlebenszyklus-Grafik per html2canvas und lädt sie als PNG herunter. */
function produktlebenszyklusHerunterladenAlsPNG() {
  const produktlebenszyklusContainer = document.getElementById(
    "produktlebenszyklusContainer",
  );

  html2canvas(produktlebenszyklusContainer, optionshtml2canvas).then(
    (canvas) => {
      const dataURL = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataURL;
      a.download = "produktlebenszyklus.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
  );
}

// Portfolio-Diagramm: Zufallsanordnung und Sichtbarkeit
/** Verteilt die Portfolio-Bezeichnungen zufällig im SVG und zeichnet Punkte samt Text. */
function randomizePortfolios() {
  const portfolios = [
    document.getElementById("portfolioA").value,
    document.getElementById("portfolioB").value,
    document.getElementById("portfolioC").value,
    document.getElementById("portfolioD").value,
  ];

  /** Liefert eine ganzzahlige Zufallszahl zwischen min und max (inklusive). */
  function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Zuerst vorhandene Punkte und Labels entfernen
  const svg = document.getElementById("portfolioSVG");

  const existingItems = svg.querySelectorAll(".item");
  existingItems.forEach((item) => item.remove());

  portfolios.forEach((portfolio) => {
    let x, y;
    switch (portfolio) {
      case portfolios[0]:
        x = getRandomNumber(55, 250);
        y = getRandomNumber(15, 180);
        break;
      case portfolios[1]:
        x = getRandomNumber(375, 550);
        y = getRandomNumber(15, 180);
        break;
      case portfolios[2]:
        x = getRandomNumber(375, 550);
        y = getRandomNumber(215, 350);
        break;
      case portfolios[3]:
        x = getRandomNumber(55, 250);
        y = getRandomNumber(215, 350);
        break;
      default:
        break;
    }

    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);
    circle.setAttribute("r", 10);
    circle.setAttribute("fill", getRandomColor());
    circle.classList.add("item");
    circle.classList.add("circle");
    svg.appendChild(circle);

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", x);
    text.setAttribute("y", y);
    text.setAttribute("font-size", 18);
    text.setAttribute("fill", "#333");
    text.setAttribute("transform", "translate(15,5)");
    text.textContent = portfolio;
    text.classList.add("item");
    text.classList.add("text");
    svg.appendChild(text);
  });
}

/** Erzeugt eine zufällige Hex-Farbangabe. */
function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

let textLabelsVisible = true;
let circleLabelsVisible = true;

/** Blendet die Textbeschriftungen im Portfolio-Diagramm ein bzw. aus. */
function portfolioToggleText() {
  const textlabels = document.querySelectorAll(".text");

  textlabels.forEach(
    (textlabel) =>
      (textlabel.style.display = textLabelsVisible ? "none" : "inline"),
  );

  textLabelsVisible = !textLabelsVisible;
}

/** Blendet die Kreise im Portfolio-Diagramm ein bzw. aus. */
function portfolioToggleCircle() {
  const circlelabels = document.querySelectorAll(".circle");

  circlelabels.forEach(
    (circlelabel) =>
      (circlelabel.style.display = circleLabelsVisible ? "none" : "inline"),
  );

  circleLabelsVisible = !circleLabelsVisible;
}

// Portfolio-Diagramm exportieren
/** Lädt das Portfolio-Diagramm als Datei herunter. */
function portfolioHerunterladen() {
  const portfolioHTML = document.getElementById("portfolioContainer").innerHTML;
  const blob = new Blob([portfolioHTML], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "portfolio.svg";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** Kopiert das Portfolio-Diagramm in die Zwischenablage und zeigt eine Bestätigung. */
function portfolioKopiereInZwischenablage() {
  const portfolioHTML = document.getElementById("portfolioContainer").innerHTML;
  navigator.clipboard
    .writeText(portfolioHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rastert das Portfolio-Diagramm per html2canvas und lädt es als PNG herunter. */
function portfolioHerunterladenAlsPNG() {
  const portfolioContainer = document.getElementById("portfolioContainer");

  html2canvas(portfolioContainer, optionshtml2canvas).then((canvas) => {
    const dataURL = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = "portfolio.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });
}
