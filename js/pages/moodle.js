"use strict";
/**
 * @file Drag-and-drop helpers for the Moodle “Kontenplan” widgets.
 *
 * Provides clipboard and drag-start handlers for the account selection UI.
 * The surrounding page logic populates checkboxes/radio buttons based on the
 * parsed YAML chart of accounts.
 */
// Container für den Kontenplan auswählen
const dragContainer = document.getElementById("dragContainer");

// Container für die Radiooptionen auswählen
const radioOptionsContainer = document.getElementById("radioOptionsContainer");

// Container mit Checkboxen für die Konten aus der YAML-Datei füllen
parsedData.konten.forEach((konto) => {
  // Checkbox anlegen
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.value = konto.value_number + " " + konto.value_account;
  checkbox.id = "konto_" + konto.value_number; // Eindeutige ID je Checkbox vergeben
  const label = document.createElement("label");
  label.htmlFor = "konto_" + konto.value_number;
  label.appendChild(document.createTextNode(konto.label));

  // Radiooptionen für den Kontenplan anlegen
  const radioOptionContainer = document.createElement("div");
  radioOptionContainer.classList.add("radioKonto");
  const radioOption = document.createElement("input");
  radioOption.type = "radio";
  radioOption.name = "kontenplanOption";
  radioOption.value = konto.value_number + " " + konto.value_account;

  // Bei Auswahl %100% ergänzen oder entfernen
  radioOption.addEventListener("change", function () {
    const selectedKonto = konto.value_number;
    const existingText = dragContainer.innerText;

    // Prüfen, ob die Radiooption ausgewählt ist
    if (this.checked) {
      // SVG-Füllfarbe ändern
      svgKonto.setAttribute("fill", "green");
    } else {
    }

    if (!existingText.includes(selectedKonto)) {
      console.error(`Konto ${selectedKonto} wurde nicht gefunden.`);
      return;
    }

    // Vorhandene %100%-Markierungen entfernen
    const newTextWithout100 = existingText.replace(/%100%/g, "");

    if (this.checked) {
      // %100% vor das ausgewählte Konto setzen
      const newText = newTextWithout100.replace(
        new RegExp(selectedKonto, "g"),
        `%100%${selectedKonto}`,
      );
      dragContainer.innerText = newText;
    } else {
      // %100% vom ausgewählten Konto entfernen
      dragContainer.innerText = newTextWithout100;
    }
  });

  // Radiooption zum Container hinzufügen
  radioOptionContainer.appendChild(radioOption);

  // Kontobezeichnung zum Container hinzufügen
  const kontoLabel = document.createElement("label");
  kontoLabel.innerText = konto.label;

  // Radiooption und Bezeichnung in den Hauptcontainer einfügen
  radioOptionContainer.appendChild(kontoLabel);
  radioOptionsContainer.appendChild(radioOptionContainer);
});

/** Setzt beim Drag-Start den aktuellen Kontenplan-Text als Drag-Daten. */
function handleDragStart(event) {
  const dragContainer = document.getElementById("dragContainer");
  event.dataTransfer.setData("text/plain", dragContainer.innerText);
}

/** Kopiert den aktuellen Kontenplan-Text in die Zwischenablage. */
function handleCopyClick() {
  const kontoClipboard = document.getElementById("dragContainer").innerText;
  navigator.clipboard
    .writeText(kontoClipboard)
    .then(() => zeigeModal("Text wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

// SVG für den USt-Kontenplan auswählen
const svgKontoUST = document.getElementById("svgKontoUST");

// Container für den USt-Kontenplan auswählen
const dragContainerUST = document.getElementById("dragContainerUST");

// Container für die USt-Radiooptionen auswählen
const radioOptionsContainerUST = document.getElementById(
  "radioOptionsContainerUST",
);

// Durch die USt-Radiooptionen iterieren
document.querySelectorAll('input[name="USTOption"]').forEach((ustOption) => {
  ustOption.addEventListener("change", function () {
    const selectedUSTOption = this.value;
    const existingTextUST = dragContainerUST.innerText;

    // Prüfen, ob die Radiooption ausgewählt ist
    if (this.checked) {
      // SVG-Füllfarbe für USt ändern
      svgKontoUST.setAttribute("fill", "green");
    } else {
      // Fall der abgewählten Radiooption (ggf. später behandeln)
    }

    if (!existingTextUST.includes(selectedUSTOption)) {
      console.error(`UST Option ${selectedUSTOption} wurde nicht gefunden.`);
      return;
    }

    // Vorhandene %100%-Markierungen entfernen
    const newTextWithout100UST = existingTextUST.replace(/%100%/g, "");

    if (this.checked) {
      // %100% vor die ausgewählte USt-Option setzen
      const newTextUST = newTextWithout100UST.replace(
        new RegExp(selectedUSTOption, "g"),
        `%100%${selectedUSTOption}`,
      );
      dragContainerUST.innerText = newTextUST;
    } else {
      // %100% von der ausgewählten USt-Option entfernen
      dragContainerUST.innerText = newTextWithout100UST;
    }
  });
});

/** Setzt beim Drag-Start den aktuellen USt-Kontenplan-Text als Drag-Daten. */
function handleDragStartUST(event) {
  const dragContainerUST = document.getElementById("dragContainerUST");
  event.dataTransfer.setData("text/plain", dragContainerUST.innerText);
}

/** Kopiert den aktuellen USt-Kontenplan-Text in die Zwischenablage. */
function handleUSTCopyClick() {
  const USTClipboard = document.getElementById("dragContainerUST").innerText;
  navigator.clipboard
    .writeText(USTClipboard)
    .then(() => zeigeModal("Text wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}
