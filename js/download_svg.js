/**
 * @file Clipboard and image export helpers for generated SVG graphics.
 *
 * Reads the markup from `#svgContainer` and offers it as clipboard text, as a
 * PNG screenshot (via html2canvas) or as a standalone `.svg` download.
 *
 * Depends on: html2canvas, zeigeModal()
 * Used by: download_svg.html
 */

/**
 * Copies the current SVG markup from `#svgContainer` to the clipboard.
 *
 * @returns {void}
 */
function KopiereInZwischenablageSVG() {
  const CodeHTML = document.getElementById("svgContainer").innerHTML;
  navigator.clipboard
    .writeText(CodeHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/**
 * Renders `#svgContainer` to a PNG file and starts the download.
 *
 * @returns {void}
 */
function HerunterladenAlsPNGSVG() {
  const Container = document.getElementById("svgContainer");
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

/**
 * Downloads the first SVG inside `#svgContainer` as a standalone SVG file.
 *
 * @param {string} [filename="download.svg"] Name of the downloaded file.
 * @returns {void}
 */
function exportSVGSVG(filename = "download.svg") {
  const container = document.getElementById("svgContainer");
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return zeigeModal("Kein SVG gefunden");
  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
