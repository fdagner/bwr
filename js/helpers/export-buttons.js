"use strict";
/**
 * @file Export UI helpers.
 *
 * Provides the export button handlers for rendering/downloading the current
 * `#Container` content (HTML, PNG, SVG, Office via clipboard, print, and
 * Moodle XML).
 */
// ============================================================================
// Export-Buttons und Hilfsfunktionen; die Buttons werden beim Laden gerendert.
// ============================================================================

/** Ermittelt den Export-Dateinamen über `window.exportDateiname` oder als Fallback `download.<format>`. */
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


/** Lädt den aktuellen HTML-Inhalt von `#Container` als eigenständige HTML-Datei herunter (oder nutzt `window.exportHTMLCustom`). */
function exportHTML() {
  if (typeof window.exportHTMLCustom === "function") {
    window.exportHTMLCustom();
    return;
  }
  const codeHTML = document.getElementById("Container").innerHTML;
  ladeDateiHerunter(codeHTML, dateinameExport("html"), "text/html;charset=utf-8");
}

/** Kopiert den aktuellen HTML-Quelltext von `#Container` in die Zwischenablage. */
function exportSource() {
  const codeHTML = document.getElementById("Container").innerHTML;
  navigator.clipboard
    .writeText(codeHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/** Rendert `#Container` per `html2canvas` in ein Canvas und lädt es als PNG herunter. */
function exportPNG() {
  if (typeof window.exportPNGCustom === "function") {
    window.exportPNGCustom();
    return;
  }
  const container = document.getElementById("Container");
  html2canvas(container)
    .then((canvas) => {
      ladeDateiHerunter(canvas.toDataURL("image/png"), dateinameExport("png"));
    })
    .catch((err) => {
      console.error("PNG-Export fehlgeschlagen:", err);
      zeigeModal("PNG-Export fehlgeschlagen.");
    });
}

/** Lädt das erste in `#Container` gefundene SVG als eigenständige SVG-Datei herunter. */
function exportSVG() {
  const container = document.getElementById("Container");
  if (!container) return;
  const svg = container.querySelector("svg");
  if (!svg) return zeigeModal("Kein SVG gefunden");
  const svgData = new XMLSerializer().serializeToString(svg);
  ladeDateiHerunter(svgData, dateinameExport("svg"), "image/svg+xml");
}

/** Kopiert den Container-Inhalt per ClipboardJS für die Office-Einfügung in die Zwischenablage. */
function exportOffice() {
  // ClipboardJS wird beim ersten Aufruf initialisiert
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

/** Öffnet den Druckdialog des Browsers. */
function exportPrint() {
  window.print();
}

/** Startet den seitenspezifischen SCORM-Export über `window.exportiereKontleScorm()`. */
function exportScorm() {
  if (typeof window.exportiereKontleScorm === "function") {
    window.exportiereKontleScorm();
  } else {
    zeigeModal("SCORM-Export für diese Seite nicht verfügbar.");
  }
}

/** Startet den seitenspezifischen Moodle-XML-Export über `window.exportiereMoodle()`. */
function exportMoodle() {
  if (typeof window.exportiereMoodle === "function") {
    window.exportiereMoodle();
  } else {
    zeigeModal("Moodle-Export für diese Seite nicht verfügbar.");
  }
}

/** Startet den seitenspezifischen Moodle-Export mit KI-Feedback über `window.exportiereMoodleKi()`. */
function exportMoodleAi() {
  if (typeof window.exportiereMoodleKi === "function") {
    window.exportiereMoodleKi();
  } else {
    zeigeModal("Moodle-Export (KI-Feedback) für diese Seite nicht verfügbar.");
  }
}

/** Kopiert Prompt und Bepunktungsschema für KI-Feedback über `window.kopiereMoodleKiPrompt()`. */
function exportMoodlePrompt() {
  if (typeof window.kopiereMoodleKiPrompt === "function") {
    window.kopiereMoodleKiPrompt();
  } else {
    zeigeModal("Prompt-Kopie für diese Seite nicht verfügbar.");
  }
}

/** Startet den seitenspezifischen Mermaid-Export über `window.exportMermaidCustom()`. */
function exportMermaid() {
  if (typeof window.exportMermaidCustom === "function") {
    window.exportMermaidCustom();
  } else {
    zeigeModal("Mermaid-Export für diese Seite nicht verfügbar.");
  }
}

// ---- Rendering-Logik ----

/** Konfigurationstabelle der verfügbaren Export-Buttons (Bezeichnung, Tooltip, Funktion). */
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
  mermaid: {
    label: "Mermaid",
    title: "Mermaid-Code (Blockdiagramm) in die Zwischenablage kopieren",
    fn: "exportMermaid",
  },
};

/** Erzeugt für jeden `.export-buttons`-Container die konfigurierten Export-Buttons. */
function renderExportButtons() {
  document.querySelectorAll(".export-buttons").forEach((container) => {
    // Export-Schlüssel aus dem data-Attribut lesen und bereinigen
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

// Funktionen global verfügbar machen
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
window.exportMermaid = exportMermaid;

// Dynamische Beschriftung des Moodle-Buttons für Seiten mit wechselndem Fragetyp
/** Aktualisiert Beschriftung und Tooltip der Moodle-Buttons anhand `window.exportMoodleLabel` oder der data-Attribute. */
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
  // Nur Buttons mit Moodle-Beschriftung anpassen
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

// Automatische Initialisierung beim Laden der Seite
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderExportButtons);
} else {
  renderExportButtons();
}
