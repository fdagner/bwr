/**
 * @file Clipboard and image export helpers for generated SVG graphics.
 *
 * Reads the markup from `#svgContainer` and offers it as clipboard text, as a
 * PNG screenshot (via html2canvas) or as a standalone `.svg` download.
 *
 * Depends on: html2canvas, zeigeModal()
 * Used by: download_svg.html
 */

/** Kopiert das SVG-Markup aus #svgContainer in die Zwischenablage. */
function KopiereInZwischenablageSVG() {
  const CodeHTML = document.getElementById("svgContainer").innerHTML;
  navigator.clipboard
    .writeText(CodeHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rendert #svgContainer per html2canvas als PNG und startet den Download. */
function HerunterladenAlsPNGSVG() {
  const Container = document.getElementById("svgContainer");
  // Canvas in PNG umwandeln und Download auslösen.
  html2canvas(Container).then((canvas) => {
    const dataURL = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = "grafik.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });
}

/** Lädt das erste SVG in #svgContainer als eigenständige SVG-Datei herunter. */
function exportSVGSVG(filename = "download.svg") {
  const container = document.getElementById("svgContainer");
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return zeigeModal("Kein SVG gefunden");
  const svgData = new XMLSerializer().serializeToString(svg);
  // Serialisiertes SVG als Datei zum Download anbieten.
  const blob = new Blob([svgData], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
