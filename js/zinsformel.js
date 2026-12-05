/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
function zinsformelHerunterladen() {
  const zinsformelHTML = document.getElementById(
    "zinsformelContainer",
  ).innerHTML;
  const blob = new Blob([zinsformelHTML], { type: "text/html" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "zinsformel.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Implements zinsformelKopiereInZwischenablage.
 *
 * @returns {unknown}
 */
function zinsformelKopiereInZwischenablage() {
  const zinsformelHTML = document.getElementById(
    "zinsformelContainer",
  ).innerHTML;
  navigator.clipboard
    .writeText(zinsformelHTML)
    .then(() => zeigeModal("Code wurde in die Zwischenablage kopiert"))
    .catch((err) =>
      console.error("Fehler beim Kopieren in die Zwischenablage:", err),
    );
}

/**
 * Implements umstellen.
 *
 * @returns {unknown}
 */
function umstellen() {
  const variable = document.getElementById("variable").value; // Source-derived values; review when the underlying legal basis changes.
  const formelDiv = document.getElementById("zinsformelContainer");

  // Source-derived values; review when the underlying legal basis changes.
  let formel = "";

  switch (variable) {
    case "Z":
      formel = `
            <math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true" style="font-size: 1.5rem; color: darkblue;overflow: hidden;">
                <mi>Z</mi><mo>=</mo>
                <mfrac>
                    <mrow><mi>K</mi><mo>&#x22C5;</mo><mi>p</mi><mo>&#x22C5;</mo><mi>t</mi></mrow>
                    <mrow><mn>100</mn><mo>&#x22C5;</mo><mn>360</mn></mrow>
                </mfrac>
            </math>`;
      break;
    case "K":
      formel = `
            <math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true" style="font-size: 1.5rem; color: darkblue;overflow: hidden;">
                <mi>K</mi><mo>=</mo>
                <mfrac>
                    <mrow><mi>Z</mi><mo>&#x22C5;</mo><mn>100</mn><mo>&#x22C5;</mo><mn>360</mn></mrow>
                    <mrow><mi>p</mi><mo>&#x22C5;</mo><mi>t</mi></mrow>
                </mfrac>
            </math>`;
      break;
    case "p":
      formel = `
            <math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true" style="font-size: 1.5rem; color: darkblue;overflow: hidden;">
                <mi>p</mi><mo>=</mo>
                <mfrac>
                    <mrow><mi>Z</mi><mo>&#x22C5;</mo><mn>100</mn><mo>&#x22C5;</mo><mn>360</mn></mrow>
                    <mrow><mi>K</mi><mo>&#x22C5;</mo><mi>t</mi></mrow>
                </mfrac>
            </math>`;
      break;
    case "t":
      formel = `
            <math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true" style="font-size: 1.5rem; color: darkblue;overflow: hidden;">
                <mi>t</mi><mo>=</mo>
                <mfrac>
                    <mrow><mi>Z</mi><mo>&#x22C5;</mo><mn>100</mn><mo>&#x22C5;</mo><mn>360</mn></mrow>
                    <mrow><mi>K</mi><mo>&#x22C5;</mo><mi>p</mi></mrow>
                </mfrac>
            </math>`;
      break;
  }

  // Source-derived values; review when the underlying legal basis changes.
  formelDiv.innerHTML = formel;

  // Source-derived values; review when the underlying legal basis changes.
  const isChecked = document.getElementById("toggleSecondLine").checked;
  if (isChecked) {
    addOrRemoveSecondLine(true, variable); // Source-derived values; review when the underlying legal basis changes.
  } else {
    addOrRemoveSecondLine(false); // Folgezeile entfernen
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements addOrRemoveSecondLine.
 *
 * @param {any} show
 * @param {any} variable
 * @returns {unknown}
 */
function addOrRemoveSecondLine(show, variable) {
  const mathElement = document.getElementById("zinsformelContainer");

  if (!mathElement) {
    console.error("Math-Element nicht gefunden!");
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const existingSecondMath = mathElement.querySelector(".second-math");

  if (show && !existingSecondMath) {
    // Source-derived values; review when the underlying legal basis changes.
    const breakline = document.createElement("br");
    const newMathElement = document.createElementNS(
      "http://www.w3.org/1998/Math/MathML",
      "math",
    );
    newMathElement.setAttribute("class", "second-math");
    newMathElement.setAttribute(
      "style",
      "font-size: 1.5rem; color: darkblue; margin-top: 10px;overflow: hidden;",
    ); // Source-derived values; review when the underlying legal basis changes.
    // Erstellen der zweiten Zeile
    const mrow = document.createElementNS(
      "http://www.w3.org/1998/Math/MathML",
      "mrow",
    );

    const variableElement = document.createElementNS(
      "http://www.w3.org/1998/Math/MathML",
      "mi",
    );
    variableElement.textContent = variable; // Source-derived values; review when the underlying legal basis changes.

    const equalSign = document.createElementNS(
      "http://www.w3.org/1998/Math/MathML",
      "mo",
    );
    equalSign.textContent = "=";

    const multiplySign = document.createElementNS(
      "http://www.w3.org/1998/Math/MathML",
      "mo",
    );
    multiplySign.textContent = "...";

    mrow.appendChild(variableElement); // Source-derived values; review when the underlying legal basis changes.
    mrow.appendChild(equalSign);
    mrow.appendChild(multiplySign);

    newMathElement.appendChild(mrow);

    // Source-derived values; review when the underlying legal basis changes.
    mathElement.appendChild(breakline);
    mathElement.appendChild(newMathElement);
  } else if (!show && existingSecondMath) {
    // Wenn show false ist, entferne die zweite Zeile
    existingSecondMath.remove();
  }
}
