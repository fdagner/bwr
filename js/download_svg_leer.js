/**
 * @file Clipboard and image export helpers for the empty SVG template.
 *
 * Same as `download_svg.js`, but works on `#svgContainerLeer` (empty grid
 * template instead of the generated graphic).
 *
 * Depends on: html2canvas, zeigeModal()
 * Used by: download_svg_leer.html
 */

/** Kopiert das aktuelle SVG-Markup aus `#svgContainerLeer` in die Zwischenablage. */
function KopiereInZwischenablageSVGLeer() {
  const CodeHTML = document.getElementById("svgContainerLeer").innerHTML;
  navigator.clipboard
    .writeText(CodeHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rendert `#svgContainerLeer` per `html2canvas` und lädt das Ergebnis als PNG herunter. */
function HerunterladenAlsPNGSVGLeer() {
  const Container = document.getElementById("svgContainerLeer");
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

/** Lädt das erste SVG in `#svgContainerLeer` als eigenständige Datei herunter. */
function exportSVGSVGLeer(filename = "download.svg") {
  const container = document.getElementById("svgContainerLeer");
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
