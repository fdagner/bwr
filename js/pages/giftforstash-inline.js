"use strict";
/**
 * @file Inline-Logik des Stash-Pack-Generators (giftforstash.html): erzeugt Zufallscodes und zeigt Geschenk-/Code-Nachrichten an.
 */
function randnum(length) {
  return Math.floor(Math.random() * length);
}

// Gespeicherte Codes und Einstellungen für die Fragengenerierung.
let codes = [];

// angezeigte Optionen in der Frage
const message = "Wähle mich!";

// Mittelung zum Sammeln der Stash-Objekte
let pickup = "Sammle mich!";

// Anzahl der zu generierenden Fragen
let anzahl;

// Anzahl der Antwortoptionen pro Frage
let optionen;

/** Fügt dem Formular ein neues Code-Feld mit Gewicht-Eingabe hinzu. */
function addInput() {
  const inputContainer = document.getElementById("input-container");
  const newInput = document.createElement("input");
  newInput.type = "text";
  newInput.name = "code[]";

  const newInputweight = document.createElement("input");
  newInputweight.type = "number";
  newInputweight.name = "code_weight[]";
  newInputweight.value = "1";

  inputContainer.appendChild(newInput);
  inputContainer.appendChild(newInputweight);
  const lineBreak = document.createElement("br");
  inputContainer.appendChild(lineBreak);
}

/**
 * Erstellt die GIFT-Fragen mit Antwortoptionen und Stashdrop-Codes und lädt die Datei herunter.
 */
function generateQuestions() {
  if (
    typeof validiereDezimalEingaben === "function" &&
    !validiereDezimalEingaben()
  ) {
    return;
  }
  // Array mit den eingegebenen Codes und Gewichten erstellen
  const codeInputs = document.getElementsByName("code[]");
  const weightInputs = document.getElementsByName("code_weight[]");
  const eingabeCodes = [];
  const weights = [];

  // Codes und Gewichte aus den Input-Feldern auslesen und in Arrays speichern
  for (let i = 0; i < codeInputs.length; i++) {
    eingabeCodes.push(codeInputs[i].value);
    weights.push(parseInt(weightInputs[i].value, 10));
  }

  // Codes entsprechend ihrer Gewichtung mehrfach in die Ziehliste aufnehmen.
  for (let i = 0; i < eingabeCodes.length; i++) {
    for (let j = 0; j < weights[i]; j++) {
      eingabeCodes.push(eingabeCodes[i]);
    }
  }
  console.log(eingabeCodes);
  eingabeCodes.splice(0, codeInputs.length);
  codes = eingabeCodes;

  // Anzahl der Antwortoptionen aktualisieren
  optionen = document.getElementById("optionen-auswahl").value;
  // Anzahl der Fragen aktualisieren
  anzahl = document.getElementById("anzahl-auswahl").value;
  const keineDoppeltenObjekte = document.getElementById(
    "keine-doppelten-objekte",
  ).checked;
  // Fragen generieren
  const fragenContainer = document.getElementById("fragen-container");
  fragenContainer.innerHTML = "";
  // GIFT-Fragen mit Antwortoptionen und Stashdrop-Shortcodes erzeugen.
  for (let i = 1; i <= anzahl; i++) {
    const frage = document.createElement("p");
    frage.innerHTML = "::Frage" + i + "::<br>Wähle eine Option aus.{<br>";

    for (let j = 0; j < optionen; j++) {
      const addstr = j > 0 ? "~" : "";
      const antwort = document.createElement("span");
      antwort.innerHTML +=
        addstr +
        "=" +
        document.getElementById("optionen-beschriftung").value +
        "#";
      const anzahl_stashdrop = document.getElementById("anzahl-stashdrop").value;
      const selectedCodes = [];

      for (let k = 0; k < anzahl_stashdrop; k++) {
        pickup = document.getElementById("pickup-mitteilung").value;
        const selectedCode = keineDoppeltenObjekte
          ? removeRandomCode(codes)
          : codes[randnum(codes.length)];
        selectedCodes.push(selectedCode);
        antwort.innerHTML +=
          '[stashdrop secret\\="' +
          selectedCode +
          '" text\\="' +
          pickup +
          '" image]';
      }
      antwort.innerHTML += "<br>";
      frage.appendChild(antwort);
      if (keineDoppeltenObjekte) {
        codes = codes.concat(selectedCodes);
      }
    }
    const endbr = document.createElement("span");
    endbr.innerHTML = "}<br>";
    frage.appendChild(endbr);
    fragenContainer.appendChild(frage);
  }
  // GIFT-Inhalt als Textdatei zum Speichern anbieten.
  const myFile = new File([fragenContainer.innerText], "GIFTforStash.txt", {
    type: "text/plain;charset=utf-8",
  });
  saveAs(myFile);
}

/** Entnimmt ein zufälliges Element aus dem Array und liefert es zurück. */
function removeRandomCode(codesArray) {
  if (codesArray.length === 0) {
    return "";
  }
  const index = randnum(codesArray.length);
  const removedCode = codesArray.splice(index, 1)[0];
  return removedCode;
}

/** Liest eine hochgeladene Code-Datei (Shortcode- oder CSV-Format) und füllt die Eingabefelder. */
function handleFileUpload() {
  const fileInput = document.getElementById("file-input");
  const file = fileInput.files[0];
  const reader = new FileReader();
  // Datei einlesen und je nach Format in die Eingabefelder übernehmen.
  reader.readAsText(file);
  // Hochgeladenen Dateiinhalt nach dem Einlesen verarbeiten.
  reader.onload = function (event) {
    const inputContainer = document.getElementById("input-container");
    let dateiCodes = [];
    const weights = [];
    const secrets = [];
    const text = event.target.result;
    if (text.indexOf("[stashdrop") !== -1) {
      // Shortcode-Format
      dateiCodes = text.split("\n");
      for (let i = 0; i < dateiCodes.length; i++) {
        let weight = 1;
        let secret = "";
        const commaIndex = dateiCodes[i].indexOf("]");
        if (commaIndex !== -1) {
          const weightStr = dateiCodes[i].substring(commaIndex + 1);
          if (weightStr.trim() !== "") {
            weight = parseInt(weightStr, 10);
          }
          dateiCodes[i] = dateiCodes[i].substring(0, commaIndex);
        }
        // Extrahiere den Wert des Secrets mit Regular Expressions
        const secretRegex = /secret="(.*?)"/;
        const match = dateiCodes[i].match(secretRegex);
        if (match !== null) {
          secret = match[1];
        }
        weights.push(weight);
        secrets.push(secret);
        if (i >= 2) {
          const newInput = document.createElement("input");
          newInput.type = "text";
          newInput.name = "code[]";
          newInput.value = secret;
          const newInputweight = document.createElement("input");
          newInputweight.type = "number";
          newInputweight.name = "code_weight[]";
          newInputweight.value = weight;
          inputContainer.appendChild(newInput);
          inputContainer.appendChild(newInputweight);
          const lineBreak = document.createElement("br");
          inputContainer.appendChild(lineBreak);
        }
      }
      const existingInputs = document.querySelectorAll(
        "#input-container input.existing-input",
      );
      for (
        let i = 0;
        i < 2 && i < existingInputs.length && i < dateiCodes.length;
        i++
      ) {
        existingInputs[i].value = secrets[i];
      }
      const existingWeightInputs = document.querySelectorAll(
        "#input-container input.existing-weight",
      );
      for (
        let i = 0;
        i < 2 && i < existingWeightInputs.length && i < dateiCodes.length;
        i++
      ) {
        existingWeightInputs[i].value = weights[i];
      }
      // Die ersten beiden Werte entfernen
      dateiCodes.splice(0, 2);
      weights.splice(0, 2);
    } else {
      // CSV-Format
      dateiCodes = text.split("\n");
      for (let i = 0; i < dateiCodes.length; i++) {
        let weight = 1;
        const commaIndex = dateiCodes[i].indexOf(",");
        if (commaIndex !== -1) {
          const weightStr = dateiCodes[i].substring(commaIndex + 1);
          if (weightStr.trim() !== "") {
            weight = parseInt(weightStr, 10);
          }
          dateiCodes[i] = dateiCodes[i].substring(0, commaIndex);
        }
        weights.push(weight);
        if (i >= 2) {
          const newInput = document.createElement("input");
          newInput.type = "text";
          newInput.name = "code[]";
          newInput.value = dateiCodes[i];
          const newInputweight = document.createElement("input");
          newInputweight.type = "number";
          newInputweight.name = "code_weight[]";
          newInputweight.value = weight;
          inputContainer.appendChild(newInput);
          inputContainer.appendChild(newInputweight);
          const lineBreak = document.createElement("br");
          inputContainer.appendChild(lineBreak);
        }
      }
      const existingInputs = document.querySelectorAll(
        "#input-container input.existing-input",
      );
      for (
        let i = 0;
        i < 2 && i < existingInputs.length && i < dateiCodes.length;
        i++
      ) {
        existingInputs[i].value = dateiCodes[i];
      }
      const existingWeightInputs = document.querySelectorAll(
        "#input-container input.existing-weight",
      );
      for (
        let i = 0;
        i < 2 && i < existingWeightInputs.length && i < dateiCodes.length;
        i++
      ) {
        existingWeightInputs[i].value = weights[i];
      }
      // Die ersten beiden Werte entfernen
      dateiCodes.splice(0, 2);
      weights.splice(0, 2);
    }
  };
}

// Existierende Inputs markieren
// Bereits vorhandene Eingabefelder für den Dateiimport markieren.
const vorhandeneCodeInputs = document.getElementsByName("code[]");
for (let i = 0; i < vorhandeneCodeInputs.length; i++) {
  vorhandeneCodeInputs[i].classList.add("existing-input");
}

const vorhandeneWeightInputs = document.getElementsByName("code_weight[]");
for (let i = 0; i < vorhandeneWeightInputs.length; i++) {
  vorhandeneWeightInputs[i].classList.add("existing-weight");
}
