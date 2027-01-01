/**
 * @file Export-Buttons und Exportfunktionen f?r generierte SVGs.
 *
 * Erzeugt f?r Elemente mit `[data-svg-export]` die Buttons PNG, SVG und
 * SVG-Code und exportiert den Inhalt des angegebenen Containers.
 *
 * Depends on: html2canvas, zeigeModal()
 * Used by: Seiten mit `[data-svg-export]`
 */

/** Kopiert das SVG-Markup aus dem angegebenen Container in die Zwischenablage. */
function kopiereSvgCode(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  navigator.clipboard
    .writeText(container.innerHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rendert den angegebenen Container per html2canvas als PNG und startet den Download. */
function exportiereSvgAlsPng(containerId, dateiname = "grafik.png") {
  const container = document.getElementById(containerId);
  if (!container) return;
  html2canvas(container)
    .then((canvas) => {
      const dataURL = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataURL;
      a.download = dateiname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    })
    .catch((err) => console.error("PNG-Export fehlgeschlagen:", err));
}

/** L?dt das erste SVG im angegebenen Container als eigenst?ndige SVG-Datei herunter. */
function exportiereSvgDatei(containerId, dateiname = "download.svg") {
  const container = document.getElementById(containerId);
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return zeigeModal("Kein SVG gefunden");
  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = dateiname;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Erstellt einen einzelnen SVG-Export-Button.
 *
 * @param {string} text Beschriftung des Buttons.
 * @param {string} titel Titel/Tooltip des Buttons.
 * @param {string} tooltip Wert f?r `data-tooltip`.
 * @param {string} ariaLabel Wert f?r `aria-label`.
 * @param {Function} onClick Klick-Handler.
 * @returns {HTMLButtonElement} Erzeugter Button.
 */
function erstelleSvgExportButton(text, titel, tooltip, ariaLabel, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card-btn";
  button.textContent = text;
  button.title = titel;
  button.setAttribute("data-tooltip", tooltip);
  button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", onClick);
  return button;
}

/** Erzeugt f?r alle `[data-svg-export]`-Container die passenden Export-Buttons. */
function initialisiereSvgExportButtons() {
  document.querySelectorAll("[data-svg-export]").forEach((host) => {
    if (host.dataset.svgExportReady === "true") return;
    const containerId = host.getAttribute("data-svg-export");
    if (!containerId) return;
    host.dataset.svgExportReady = "true";
    host.classList.add("exportButtons");
    host.append(
      erstelleSvgExportButton(
        "PNG",
        "Als PNG herunterladen",
        "Als PNG herunterladen",
        "Als PNG herunterladen",
        () => exportiereSvgAlsPng(containerId),
      ),
      erstelleSvgExportButton(
        "SVG",
        "Als SVG herunterladen",
        "Als SVG herunterladen",
        "Als SVG herunterladen",
        () => exportiereSvgDatei(containerId),
      ),
      erstelleSvgExportButton(
        "SVG-Code",
        "Als SVG-Code in die Zwischenablage kopieren",
        "Als SVG-Code in die Zwischenablage kopieren",
        "Als SVG-Code in die Zwischenablage kopieren",
        () => kopiereSvgCode(containerId),
      ),
    );
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialisiereSvgExportButtons, {
    once: true,
  });
} else {
  initialisiereSvgExportButtons();
}
