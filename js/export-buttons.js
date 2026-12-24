/**
 * @file Export UI helpers.
 *
 * Provides the export button handlers for rendering/downloading the current
 * `#Container` content (HTML, PNG, SVG, Office via clipboard, print, and
 * Moodle XML).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// the script tag. The module renders the buttons automatically on load.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
  /**
   * Builds the export file name.
   *
   * If `window.exportDateiname` is defined, it is used. Otherwise the file
   * name defaults to `download.<format>`.
   *
   * @param {string} format Export format key (e.g. `png`, `svg`, `html`).
   * @returns {string} File name to use for the download.
   */
function dateinameExport(format) {
  if (typeof window.exportDateiname === "function") {
    try {
      const name = window.exportDateiname(format);
      if (name) return name;
    } catch (e) {
      /* Fallback */
    }
  }
  return "download." + format;
}

// Source-derived values; review when the underlying legal basis changes.

/**
 * Exports the current `#Container` HTML as a standalone `.html` file.
 *
 * @returns {void}
 */
function exportHTML() {
  const codeHTML = document.getElementById("Container").innerHTML;
  const blob = new Blob([codeHTML], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = dateinameExport("html");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Copies the current `#Container` HTML source into the clipboard.
 *
 * @returns {void}
 */
function exportSource() {
  const codeHTML = document.getElementById("Container").innerHTML;
  navigator.clipboard
    .writeText(codeHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/**
 * Renders `#Container` to a canvas via `html2canvas` and downloads a PNG.
 *
 * @returns {void}
 */
function exportPNG() {
  if (typeof window.exportPNGCustom === "function") {
    window.exportPNGCustom();
    return;
  }
  const container = document.getElementById("Container");
  html2canvas(container).then((canvas) => {
    const dataURL = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = dateinameExport("png");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });
}

/**
 * Downloads the first SVG found inside `#Container` as a standalone `.svg`.
 *
 * @returns {void}
 */
function exportSVG() {
  const container = document.getElementById("Container");
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return zeigeModal("Kein SVG gefunden");
  const svgData = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([svgData], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = dateinameExport("svg");
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Exports to Office via ClipboardJS (copies the HTML to clipboard on first use).
 *
 * @returns {void}
 */
function exportOffice() {
  // ClipboardJS is initialized on first use.
  if (!window._clipboardOffice) {
    window._clipboardOffice = new ClipboardJS("#officeButton", {
      target: () => document.getElementById("Container"),
    });
    window._clipboardOffice.on("success", () => {
      console.log("Die Tabelle wurde in die Zwischenablage kopiert.");
      zeigeModal("Die Tabelle wurde in die Zwischenablage kopiert.");
    });
    window._clipboardOffice.on("error", (e) => {
      console.error("Fehler beim Kopieren der Tabelle: ", e.action);
      zeigeModal("Fehler beim Kopieren der Tabelle.");
    });
  }
  const btn = document.getElementById("officeButton");
  if (btn) btn.click();
}

/**
 * Opens the browser print dialog.
 *
 * @returns {void}
 */
function exportPrint() {
  window.print();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Triggers the page-specific SCORM export (calls `window.exportiereKontleScorm()`).
 *
 * @returns {void}
 */
function exportScorm() {
  if (typeof window.exportiereKontleScorm === "function") {
    window.exportiereKontleScorm();
  } else {
    zeigeModal("SCORM-Export für diese Seite nicht verfügbar.");
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Triggers the page-specific Moodle XML export (calls `window.exportiereMoodle()`).
 *
 * @returns {void}
 */
function exportMoodle() {
  if (typeof window.exportiereMoodle === "function") {
    window.exportiereMoodle();
  } else {
    zeigeModal("Moodle-Export für diese Seite nicht verfügbar.");
  }
}

/**
 * Triggers the page-specific Moodle AI-feedback export (calls
 * `window.exportiereMoodleKi()`). Seiten mit beiden Fragetypen (z. B.
 * Lückentext *und* KI-Feedback) stellen damit zwei Buttons bereit.
 *
 * @returns {void}
 */
function exportMoodleAi() {
  if (typeof window.exportiereMoodleKi === "function") {
    window.exportiereMoodleKi();
  } else {
    zeigeModal("Moodle-Export (KI-Feedback) für diese Seite nicht verfügbar.");
  }
}

/**
 * Kopiert Prompt und Bepunktungsschema für den Fragetyp KI-Feedback als Text
 * (Seiten stellen dafür `window.kopiereMoodleKiPrompt()` bereit).
 *
 * @returns {void}
 */
function exportMoodlePrompt() {
  if (typeof window.kopiereMoodleKiPrompt === "function") {
    window.kopiereMoodleKiPrompt();
  } else {
    zeigeModal("Prompt-Kopie für diese Seite nicht verfügbar.");
  }
}

// ---- Rendering logic ----

const EXPORT_LABELS = {
  png: { label: "PNG", title: "Als PNG herunterladen", fn: "exportPNG" },
  svg: { label: "SVG", title: "Als SVG herunterladen", fn: "exportSVG" },
  html: { label: "HTML", title: "Als HTML herunterladen", fn: "exportHTML" },
  office: {
    label: "Office",
    title: "In Zwischenablage für Office kopieren",
    fn: "exportOffice",
    id: "officeButton",
  },
  source: {
    label: "Quelltext",
    title: "Als HTML-Code in Zwischenablage",
    fn: "exportSource",
  },
  scorm: {
    label: "SCORM-Paket (ZIP)",
    title: "SCORM-Paket für ByCS exportieren",
    fn: "exportScorm",
  },
  print: {
    label: "Drucken",
    title: "Als Arbeitsblatt drucken",
    fn: "exportPrint",
  },
  moodle: {
    label: "Moodle-Fragetyp (XML)",
    title: "Moodle-Fragetyp",
    fn: "exportMoodle",
  },
  moodleai: {
    label: "Moodle-Fragetyp (KI-Feedback, XML)",
    title: "Moodle-Fragetyp (KI-Feedback)",
    fn: "exportMoodleAi",
  },
  moodleprompt: {
    label: "Prompt für KI-Feedback in Zwischenablage",
    title: "Prompt und Bepunktungsschema als Text kopieren",
    fn: "exportMoodlePrompt",
  },
};

/**
 * Renders export buttons for each `.export-buttons` container.
 *
 * @returns {void}
 */
function renderExportButtons() {
  document.querySelectorAll(".export-buttons").forEach((container) => {
    const exports = (container.getAttribute("data-exports") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    container.innerHTML = "";
    exports.forEach((key) => {
      const cfg = EXPORT_LABELS[key];
      if (!cfg) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card-btn";
      // Source-derived values; review when the underlying legal basis changes.
      let title = cfg.title;
      let label = cfg.label;
      if (key === "moodle") {
        const customLabel = container.getAttribute("data-moodle-label");
        const customTitle = container.getAttribute("data-moodle-title");
        if (customLabel) label = customLabel;
        if (customTitle) title = customTitle;
      }
      btn.setAttribute("data-tooltip", title);
      btn.setAttribute("aria-label", title);
      btn.title = title;
      btn.textContent = label;
      btn.addEventListener("click", () => window[cfg.fn]());
      if (cfg.id) btn.id = cfg.id;
      container.appendChild(btn);
    });
  });
}

// Make global functions available.
window.exportHTML = exportHTML;
window.exportSource = exportSource;
window.exportPNG = exportPNG;
window.exportSVG = exportSVG;
window.exportOffice = exportOffice;
window.exportPrint = exportPrint;
window.exportScorm = exportScorm;
window.exportMoodle = exportMoodle;
window.exportMoodleAi = exportMoodleAi;
window.exportMoodlePrompt = exportMoodlePrompt;

// Dynamic Moodle button label (for pages with a changing question type,
// e.g. lb8-3-preisdifferenzierung). The page sets it via
// Source-derived values; review when the underlying legal basis changes.
window.updateMoodleButtonLabel = function () {
  let label = null;
  let title = null;
  if (typeof window.exportMoodleLabel === "function") {
    try {
      label = window.exportMoodleLabel();
    } catch (e) {}
  }
  document.querySelectorAll(".export-buttons").forEach((container) => {
    const customLabel = container.getAttribute("data-moodle-label");
    const customTitle = container.getAttribute("data-moodle-title");
    if (customLabel && !label) label = customLabel;
    if (customTitle && !title) title = customTitle;
  });
  document.querySelectorAll(".export-buttons .card-btn").forEach((btn) => {
    if (!/moodle/i.test(btn.textContent || "")) return;
    if (label) btn.textContent = label;
    if (title) {
      btn.title = title;
      btn.setAttribute("data-tooltip", title);
      btn.setAttribute("aria-label", title);
    }
  });
};
window.dateinameExport = dateinameExport;
window.renderExportButtons = renderExportButtons;

// Auto-init on page load.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderExportButtons);
} else {
  renderExportButtons();
}
