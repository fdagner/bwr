"use strict";
/**
 * @file Gemeinsame Helfer zum Kopieren und Anzeigen der KI-Prompts.
 */

/** Standard-Platzhalter für die Aufgaben- und Musterlösungsliste in KI-Prompts. */
const KI_PROMPT_PLATZHALTER = "###AUFGABEN und LÖSUNGEN###";

/**
 * Formatiert Aufgaben und Musterlösungen zu einem Textblock für KI-Prompts.
 *
 * @param {Array<Object|string>} eintraege Aufgaben; Objekte werden standardmäßig
 *   über `aufgabe`/`text` und `loesung`/`loesungText` gelesen.
 * @param {Object} [optionen] Einstellungen:
 *   - `formatieren`: Funktion `(eintrag, nummer) => string`;
 *   - `trenner`: Trenner zwischen den Aufgaben (Standard `"\n\n---\n\n"`);
 *   - `leerText`: Text bei leerer Liste.
 * @returns {string} Formatierter Aufgabenblock.
 */
function formatiereKiAufgabenBlock(eintraege, optionen) {
  const o = optionen || {};
  const liste = Array.isArray(eintraege) ? eintraege : [];
  if (!liste.length) {
    return typeof o.leerText === "string"
      ? o.leerText
      : "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  }
  const formatieren =
    typeof o.formatieren === "function"
      ? o.formatieren
      : (eintrag, nummer) =>
          `Aufgabe ${nummer}:\n${eintrag && typeof eintrag === "object" ? (eintrag.aufgabe ?? eintrag.text ?? "") : String(eintrag)}\n\nMusterlösung ${nummer}:\n${eintrag && typeof eintrag === "object" ? (eintrag.loesung ?? eintrag.loesungText ?? "") : ""}`;
  const trenner = typeof o.trenner === "string" ? o.trenner : "\n\n---\n\n";
  return liste.map((eintrag, i) => formatieren(eintrag, i + 1)).join(trenner);
}

/**
 * Setzt den Aufgabenblock in eine Prompt-Vorlage ein.
 *
 * @param {string} vorlage Prompt-Vorlage mit Platzhalter.
 * @param {string|Array<Object|string>} aufgaben Aufgabenblock oder Aufgabenliste.
 * @param {Object} [optionen] Optionen für `formatiereKiAufgabenBlock` plus
 *   `platzhalter` (Standard `###AUFGABEN und LÖSUNGEN###`).
 * @returns {string} Fertiger Prompt-Text.
 */
function baueKiPromptText(vorlage, aufgaben, optionen) {
  const o = optionen || {};
  const block = Array.isArray(aufgaben)
    ? formatiereKiAufgabenBlock(aufgaben, o)
    : String(aufgaben ?? "");
  const platzhalter = o.platzhalter || KI_PROMPT_PLATZHALTER;
  return String(vorlage ?? "").replace(platzhalter, () => block);
}

window.formatiereKiAufgabenBlock = formatiereKiAufgabenBlock;
window.baueKiPromptText = baueKiPromptText;

/**
 * Ermittelt den aktuellen Prompt-Text der Seite.
 *
 * @returns {string} Prompt-Text oder eine leere Zeichenkette.
 */
function kiPromptTextErmitteln() {
  if (typeof erstelleKiPromptText === "function") {
    return erstelleKiPromptText();
  }
  if (typeof erstelleKiPromptTextW === "function") {
    return erstelleKiPromptTextW();
  }
  if (typeof KI_ASSISTENT_PROMPT !== "undefined") {
    return KI_ASSISTENT_PROMPT;
  }
  return "";
}

/**
 * Blendet die KI-Prompt-Vorschau ein oder aus und aktualisiert die Schaltfläche.
 *
 * @param {Function} [promptProvider] Optionale Funktion, die den Prompt-Text liefert.
 * @returns {void}
 */
function toggleKiPromptVorschau(promptProvider) {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;

  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    if (typeof promptProvider === "function") {
      vorschau.textContent = promptProvider();
    } else if (
      typeof erstelleKiPromptText === "function" ||
      typeof erstelleKiPromptTextW === "function"
    ) {
      vorschau.textContent = kiPromptTextErmitteln();
    }
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

/**
 * Kopiert Text über ein temporäres Textfeld, falls die Clipboard-API nicht verfügbar ist.
 *
 * @param {string} text Zu kopierender Text.
 * @returns {boolean} `true`, wenn das Kopieren erfolgreich war.
 */
function kiPromptInTextareaKopieren(text) {
  if (typeof kopiereTextFallback === "function") {
    return kopiereTextFallback(text);
  }
  return false;
}

/**
 * Kopiert den KI-Prompt in die Zwischenablage und zeigt eine kurze Rückmeldung.
 *
 * @param {string} [promptText] Optionaler Prompt-Text; sonst wird er automatisch ermittelt.
 * @param {string} [buttonId] Optionale ID der Kopier-Schaltfläche.
 * @returns {void}
 */
function kopiereKiPromptText(promptText, buttonId) {
  const text = typeof promptText === "string" ? promptText : kiPromptTextErmitteln();
  const fehlerMeldung =
    "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.";

  const zeigeErfolg = () => {
    const btn = document.getElementById(buttonId || "kiPromptKopierenBtn");
    if (!btn) return;
    const originalHTML = btn.innerHTML;
    btn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!';
    btn.classList.add("ki-prompt-btn--success");
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.classList.remove("ki-prompt-btn--success");
    }, 2500);
  };

  const zeigeFehler = (err) => {
    if (err) console.error("Fehler beim Kopieren:", err);
    if (typeof zeigeModal === "function") zeigeModal(fehlerMeldung);
  };

  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
    if (kiPromptInTextareaKopieren(text)) zeigeErfolg();
    else zeigeFehler();
    return;
  }

  navigator.clipboard
    .writeText(text)
    .then(zeigeErfolg)
    .catch((err) => {
      if (kiPromptInTextareaKopieren(text)) zeigeErfolg();
      else zeigeFehler(err);
    });
}

/**
 * Kopiert den KI-Prompt der aktuellen Seite in die Zwischenablage.
 *
 * @returns {void}
 */
function kopiereKiPrompt() {
  kopiereKiPromptText();
}
