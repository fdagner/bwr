"use strict";
/**
 * Standardisierte Kommentare für die ByCS-Exportkästen.
 *
 * Die Texte werden zentral gepflegt und automatisch in jeden
 * `.export-aktivitaeten`-Kasten eingefügt – abhängig davon, welche Exporte
 * auf der Seite angeboten werden.
 */
(function () {
  // Zentrale Kommentartexte je Exportart
  const KOMMENTARE = {
    scorm: {
      titel: "SCORM-Paket (ZIP)",
      text: "Exportiert die zuletzt erzeugten Aufgaben als interaktive Übung. Die Einbindung in ByCS erfolgt über die Aktivität „Lernpaket“. Die Bewertung erfolgt automatisch.",
      editor: "nicht",
    },
    zuordnung: {
      titel: "Fragetyp Zuordnung",
      text: "Moodle-XML für die Aktivität „Test“; die Abgabe der Schüler wird in ByCS automatisch geprüft und bewertet.",
      editor: "nicht",
    },
    freitext: {
      titel: "Fragetyp Freitext",
      text: "Moodle-XML für die Aktivität „Test“ zur manuellen Bewertung in ByCS; Aufgabenstellung, Musterlösung und Bepunktung sind enthalten.",
      editor: "immer",
    },
    ki_freitext: {
      titel: "Fragetyp KI-Freitext",
      text: "Moodle-XML für die Aktivität „Test“ mit KI-gestützter Rückmeldung in ByCS; Aufgabenstellung, Bewertungs-Prompt und Bepunktungsschema sind enthalten.",
      editor: "immer",
    },
    lueckentext: {
      titel: "Fragetyp Lückentext",
      text: "Moodle-XML für die Aktivität „Test“ mit Lücken, die in ByCS automatisch geprüft und bewertet werden.",
      editor: "nicht",
    },
    kurzantwort: {
      titel: "Fragetyp Kurzantwort",
      text: "Moodle-XML für die Aktivität „Test“ mit hinterlegten Lösungswerten; die Antwort wird in ByCS automatisch geprüft und bewertet.",
      editor: "nicht",
    },
    ki_feedback: {
      titel: "KI-Feedback (Aufgabe)",
      text: "Kopiert Bewertungs-Prompt und Bepunktungsschema für die KI-gestützte Rückmeldung in der ByCS-Aktivität „Aufgabe“.",
      editor: "immer",
      editorHinweis:
        "Änderungen im Editor werden in den kopierten Bewertungstext übernommen; die Aufgabenstellung für die Schüler wird nicht mitkopiert. Die Trennung von Aufgabe und Lösung erfolgt an der Überschrift „Lösung“.",
    },
  };

  const EDITOR_HINWEIS = {
    immer:
      "Änderungen im Editor werden übernommen; die Trennung von Aufgabe und Lösung erfolgt an der Überschrift „Lösung“.",
    nicht: "Änderungen im Editor werden nicht übernommen.",
  };

  const PRUEF_HINWEIS =
    "Nach Änderungen im Editor bitte den Export vor der Verwendung nochmals sorgfältig prüfen.";

  /** Ermittelt den Export-Schlüssel eines Buttons aus data-export oder seinem Text. */
  function exportKeyAusButton(button) {
    if (button.dataset.export && KOMMENTARE[button.dataset.export]) {
      return button.dataset.export;
    }
    const text = `${button.textContent || ""} ${button.getAttribute("title") || ""}`;
    if (/SCORM/i.test(text)) return "scorm";
    if (/KI-Freitext/i.test(text)) return "ki_freitext";
    if (/KI-Feedback/i.test(text)) return "ki_feedback";
    if (/Zuordnung/i.test(text)) return "zuordnung";
    if (/L(?:ü|ue)ckentext/i.test(text)) return "lueckentext";
    if (/Kurzantwort/i.test(text)) return "kurzantwort";
    if (/Freitext/i.test(text)) return "freitext";
    return null;
  }

  /** Setzt den vollständigen Kommentartext zum angegebenen Export-Schlüssel zusammen. */
  function kommentarText(key) {
    const eintrag = KOMMENTARE[key];
    if (!eintrag) return "";
    const editorHinweis =
      eintrag.editorHinweis || EDITOR_HINWEIS[eintrag.editor];
    const basis = `${eintrag.titel}: ${eintrag.text} ${editorHinweis}`;
    return eintrag.editor === "immer" ? `${basis} ${PRUEF_HINWEIS}` : basis;
  }

  /** Blendet Kommentarzeilen und -block abhängig von der Sichtbarkeit der zugehörigen Buttons ein oder aus. */
  function aktualisiereSichtbarkeit(box) {
    const block = box.querySelector(":scope > .export-kommentare");
    if (!block) return;
    const kommentare = Array.from(
      block.querySelectorAll(".export-kommentar"),
    );
    kommentare.forEach((element) => {
      const key = element.dataset.export;
      const buttons = Array.from(
        box.querySelectorAll(`button[data-export="${key}"]`),
      );
      // Nicht auf getClientRects() prüfen: Sobald die Zeile selbst ausgeblendet
      // ist, hätte auch ein wieder eingeblendeter Button keine Rect-Elemente
      // mehr und die Zeile bliebe dauerhaft verborgen.
      const sichtbar =
        buttons.length === 0 ||
        buttons.some(
          (button) => !button.hidden && button.style.display !== "none",
        );
      if (element.hidden === sichtbar) element.hidden = !sichtbar;
    });
    const alleVerborgen = kommentare.every((element) => element.hidden);
    if (block.hidden !== alleVerborgen) block.hidden = alleVerborgen;
  }

  /** Beobachtet eine Export-Box per MutationObserver und aktualisiert bei Änderungen die Sichtbarkeit. */
  function beobachteBox(box) {
    if (box.dataset.exportKommentarObserver === "1") return;
    box.dataset.exportKommentarObserver = "1";
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => aktualisiereSichtbarkeit(box));
    observer.observe(box, {
      attributes: true,
      attributeFilter: ["style", "class"],
      subtree: true,
    });
  }

  /** Sammelt die Export-Buttons einer Box und rendert die zugehörigen standardisierten Kommentare. */
  function rendereBox(box) {
    // Buttons einsammeln, Export-Schlüssel zuordnen und barrierefrei beschriften
    const buttons = Array.from(
      box.querySelectorAll("button.ki-prompt-btn, .ki-actions button"),
    );
    const keys = [];
    const buttonsByKey = new Map();
    buttons.forEach((button) => {
      const key = exportKeyAusButton(button);
      if (!key) return;
      if (!button.dataset.export) button.dataset.export = key;
      if (!button.getAttribute("aria-label")) {
        const label = (button.textContent || "").replace(/\s+/g, " ").trim();
        if (label) button.setAttribute("aria-label", label);
      }
      if (!keys.includes(key)) keys.push(key);
      if (!buttonsByKey.has(key)) buttonsByKey.set(key, []);
      buttonsByKey.get(key).push(button);
    });

    const vorhanden = box.querySelector(
      ":scope > .ki-hinweis.export-kommentare",
    );
    if (vorhanden) vorhanden.remove();
    // Alte seitenspezifische Hinweise durch die standardisierten Kommentare ersetzen.
    box
      .querySelectorAll(":scope > .ki-hinweis:not(.export-kommentare)")
      .forEach((element) => element.remove());
    if (keys.length === 0) return;

    // Kommentarblock mit einer Zeile je Exportart aufbauen
    const block = document.createElement("div");
    block.className = "ki-hinweis export-kommentare";

    const icon = document.createElement("span");
    icon.className = "hinweis-icon";
    icon.textContent = "ℹ️";
    block.appendChild(icon);

    const inhalt = document.createElement("div");
    inhalt.className = "export-kommentar-liste";
    keys.forEach((key) => {
      const row = document.createElement("div");
      row.className = "export-kommentar";
      row.dataset.export = key;

      const text = document.createElement("span");
      text.className = "export-kommentar-text";
      const strong = document.createElement("strong");
      strong.textContent = `${KOMMENTARE[key].titel}:`;
      text.appendChild(strong);
      text.appendChild(
        document.createTextNode(
          ` ${kommentarText(key).slice(strong.textContent.length + 1)}`,
        ),
      );
      row.appendChild(text);

      (buttonsByKey.get(key) || []).forEach((button) => {
        row.appendChild(button);
      });
      inhalt.appendChild(row);
    });
    block.appendChild(inhalt);

    // Block passend in die Export-Box einsetzen
    const header = box.querySelector(":scope > .ki-assistent-header");
    if (header) header.insertAdjacentElement("afterend", block);
    else box.appendChild(block);
    const actions = box.querySelector(":scope > .ki-actions");
    if (actions && !actions.children.length) actions.remove();

    beobachteBox(box);
    aktualisiereSichtbarkeit(box);
  }

  /** Rendert die Export-Kommentare in allen `.export-aktivitaeten`-Boxen der Seite. */
  function rendereAlle() {
    document.querySelectorAll(".export-aktivitaeten").forEach(rendereBox);
  }

  window.EXPORT_KOMMENTARE = KOMMENTARE;
  window.rendereExportKommentare = rendereAlle;

  // Kommentare beim Laden und nach dem vollständigen Seitenaufbau rendern
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", rendereAlle);
  } else {
    rendereAlle();
  }
  window.addEventListener("load", rendereAlle);
})();
