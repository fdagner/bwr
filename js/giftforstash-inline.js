/**
 * @file Inline-Logik des Stash-Pack-Generators (giftforstash.html): erzeugt Zufallscodes und zeigt Geschenk-/Code-Nachrichten an.
 */
function randnum(length) {
  return Math.floor(Math.random() * length);
}

// Source-derived values; review when the underlying legal basis changes.
var codes = [];

// angezeigte Optionen in der Frage
var message = "Wähle mich!";

// Mittelung zum Sammeln der Stash-Objekte
var pickup = "Sammle mich!";

// Anzahl der zu generierenden Fragen
var anzahl;

// Anzahl der Antwortoptionen pro Frage
var optionen;

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements addInput.
 *
 * @returns {unknown}
 */
function addInput() {
  var inputContainer = document.getElementById("input-container");
  var newInput = document.createElement("input");
  newInput.type = "text";
  newInput.name = "code[]";

  var newInputweight = document.createElement("input");
  newInputweight.type = "number";
  newInputweight.name = "code_weight[]";
  newInputweight.value = "1";

  inputContainer.appendChild(newInput);
  inputContainer.appendChild(newInputweight);
  var lineBreak = document.createElement("br");
  inputContainer.appendChild(lineBreak);
}

// Generates the questions
/**
 * Implements generateQuestions.
 *
 * @returns {unknown}
 */
function generateQuestions() {
  // Array mit den eingegebenen Codes und Gewichten erstellen
  var codeInputs = document.getElementsByName("code[]");
  var weightInputs = document.getElementsByName("code_weight[]");
  var codes = [];
  var weights = [];

  // Codes und Gewichte aus den Input-Feldern auslesen und in Arrays speichern
  for (var i = 0; i < codeInputs.length; i++) {
    codes.push(codeInputs[i].value);
    weights.push(parseInt(weightInputs[i].value));
  }

  // Source-derived values; review when the underlying legal basis changes.
  for (var i = 0; i < codes.length; i++) {
    for (var j = 0; j < weights[i]; j++) {
      codes.push(codes[i]);
    }
  }
  console.log(codes);
  // Source-derived values; review when the underlying legal basis changes.
  codes.splice(0, codeInputs.length);

  // Anzahl der Antwortoptionen aktualisieren
  optionen = document.getElementById("optionen-auswahl").value;
  // Anzahl der Fragen aktualisieren
  anzahl = document.getElementById("anzahl-auswahl").value;
  // Source-derived values; review when the underlying legal basis changes.
  var keineDoppeltenObjekte = document.getElementById(
    "keine-doppelten-objekte",
  ).checked;
  // Fragen generieren
  var fragenContainer = document.getElementById("fragen-container");
  fragenContainer.innerHTML = ""; // Source-derived values; review when the underlying legal basis changes.
  for (var i = 1; i <= anzahl; i++) {
    var frage = document.createElement("p");
    frage.innerHTML = "::Frage" + i + "::<br>Wähle eine Option aus.{<br>";

    for (var j = 0; j < optionen; j++) {
      var addstr = "";
      if (j > 0) addstr = "~";
      var antwort = document.createElement("span");
      antwort.innerHTML +=
        addstr +
        "=" +
        document.getElementById("optionen-beschriftung").value +
        "#";
      var anzahl_stashdrop = document.getElementById("anzahl-stashdrop").value;
      var selectedCodes = [];

      for (var k = 0; k < anzahl_stashdrop; k++) {
        pickup = document.getElementById("pickup-mitteilung").value;
        var selectedCode = keineDoppeltenObjekte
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
        // Source-derived values; review when the underlying legal basis changes.
        codes = codes.concat(selectedCodes);
      }
    }
    var endbr = document.createElement("span");
    endbr.innerHTML = "}<br>";
    frage.appendChild(endbr);
    fragenContainer.appendChild(frage);
  }
  var myFile = new File([fragenContainer.innerText], "GIFTforStash.txt", {
    type: "text/plain;charset=utf-8",
  });
  saveAs(myFile);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements removeRandomCode.
 *
 * @param {any} codesArray
 * @returns {unknown}
 */
function removeRandomCode(codesArray) {
  if (codesArray.length === 0) {
    return ""; // Source-derived values; review when the underlying legal basis changes.
  }
  var index = randnum(codesArray.length);
  var removedCode = codesArray.splice(index, 1)[0];
  return removedCode;
}

/**
 * Implements addInput.
 *
 * @returns {unknown}
 */
function addInput() {
  var inputContainer = document.getElementById("input-container");
  var newInput = document.createElement("input");
  newInput.type = "text";
  newInput.name = "code[]";

  var newInputweight = document.createElement("input");
  newInputweight.type = "number";
  newInputweight.name = "code_weight[]";
  newInputweight.value = "1";

  inputContainer.appendChild(newInput);
  inputContainer.appendChild(newInputweight);
  var lineBreak = document.createElement("br");
  inputContainer.appendChild(lineBreak);
}

/**
 * Implements handleFileUpload.
 *
 * @returns {unknown}
 */
function handleFileUpload() {
  var fileInput = document.getElementById("file-input");
  var file = fileInput.files[0];
  var reader = new FileReader();
  reader.readAsText(file);
  reader.onload = function (event) {
    var inputContainer = document.getElementById("input-container");
    var codes = [];
    var weights = [];
    var secrets = [];
    var text = event.target.result;
    if (text.indexOf("[stashdrop") !== -1) {
      // Shortcode format
      codes = text.split("\n");
      for (var i = 0; i < codes.length; i++) {
        var weight = 1;
        var secret = "";
        var commaIndex = codes[i].indexOf("]");
        if (commaIndex !== -1) {
          var weightStr = codes[i].substring(commaIndex + 1);
          if (weightStr.trim() !== "") {
            weight = parseInt(weightStr);
          }
          codes[i] = codes[i].substring(0, commaIndex);
        }
        // Extrahiere den Wert des Secrets mit Regular Expressions
        var secretRegex = /secret="(.*?)"/;
        var match = codes[i].match(secretRegex);
        if (match !== null) {
          secret = match[1];
        }
        weights.push(weight);
        secrets.push(secret);
        if (i >= 2) {
          // Source-derived values; review when the underlying legal basis changes.
          var newInput = document.createElement("input");
          newInput.type = "text";
          newInput.name = "code[]";
          newInput.value = secret;
          var newInputweight = document.createElement("input");
          newInputweight.type = "number";
          newInputweight.name = "code_weight[]";
          newInputweight.value = weight;
          inputContainer.appendChild(newInput);
          inputContainer.appendChild(newInputweight);
          var lineBreak = document.createElement("br");
          inputContainer.appendChild(lineBreak);
        }
      }
      // Source-derived values; review when the underlying legal basis changes.
      var existingInputs = document.querySelectorAll(
        "#input-container input.existing-input",
      );
      for (
        var i = 0;
        i < 2 && i < existingInputs.length && i < codes.length;
        i++
      ) {
        existingInputs[i].value = secrets[i];
      }
      var existingInputs = document.querySelectorAll(
        "#input-container input.existing-weight",
      );
      for (
        var i = 0;
        i < 2 && i < existingInputs.length && i < codes.length;
        i++
      ) {
        existingInputs[i].value = weights[i];
      }
      // Die ersten beiden Werte entfernen
      codes.splice(0, 2);
      weights.splice(0, 2);
    } else {
      // CSV format
      codes = text.split("\n");
      for (var i = 0; i < codes.length; i++) {
        var weight = 1;
        var commaIndex = codes[i].indexOf(",");
        if (commaIndex !== -1) {
          var weightStr = codes[i].substring(commaIndex + 1);
          if (weightStr.trim() !== "") {
            weight = parseInt(weightStr);
          }
          codes[i] = codes[i].substring(0, commaIndex);
        }
        weights.push(weight);
        if (i >= 2) {
          // Source-derived values; review when the underlying legal basis changes.
          var newInput = document.createElement("input");
          newInput.type = "text";
          newInput.name = "code[]";
          newInput.value = codes[i];
          var newInputweight = document.createElement("input");
          newInputweight.type = "number";
          newInputweight.name = "code_weight[]";
          newInputweight.value = weight;
          inputContainer.appendChild(newInput);
          inputContainer.appendChild(newInputweight);
          var lineBreak = document.createElement("br");
          inputContainer.appendChild(lineBreak);
        }
      }
      // Source-derived values; review when the underlying legal basis changes.
      var existingInputs = document.querySelectorAll(
        "#input-container input.existing-input",
      );
      for (
        var i = 0;
        i < 2 && i < existingInputs.length && i < codes.length;
        i++
      ) {
        existingInputs[i].value = codes[i];
      }
      var existingInputs = document.querySelectorAll(
        "#input-container input.existing-weight",
      );
      for (
        var i = 0;
        i < 2 && i < existingInputs.length && i < codes.length;
        i++
      ) {
        existingInputs[i].value = weights[i];
      }
      // Die ersten beiden Werte entfernen
      codes.splice(0, 2);
      weights.splice(0, 2);
    }
  };
}

// Existierende Inputs markieren
var existingInputs = document.getElementsByName("code[]");
for (var i = 0; i < existingInputs.length; i++) {
  existingInputs[i].classList.add("existing-input");
}

var existingInputs = document.getElementsByName("code_weight[]");
for (var i = 0; i < existingInputs.length; i++) {
  existingInputs[i].classList.add("existing-weight");
}
