/**
 * @file Generates a random balance sheet (Bilanz 10) and fills the
 * corresponding input/output fields on the page.
 *
 * Performs input validation for min/max ranges, generates a consistent
 * set of liquidity and coverage metrics and derived balance sheet values,
 * then writes results into DOM elements.
 *
 * Depends on: DOM APIs, `zeigeModal()` for validation feedback.
 * Used by: pages that include Bilanz 10 UI (e.g. `lb10-4-*` pages).
 */

/**
 * Validates that a `prefix-min` value is not greater than `prefix-max`.
 * Adds/removes the CSS class `error` on the involved inputs.
 *
 * @param {string} prefix Input field prefix (e.g. `barLiq`).
 * @returns {boolean} `true` when the range is valid; otherwise `false`.
 */
function validateRange(prefix) {
  const minInput = document.getElementById(prefix + "-min");
  const maxInput = document.getElementById(prefix + "-max");

  const minVal = parseFloat(minInput.value);
  const maxVal = parseFloat(maxInput.value);

  if (minVal > maxVal) {
    minInput.classList.add("error");
    maxInput.classList.add("error");
    return false;
  } else {
    minInput.classList.remove("error");
    maxInput.classList.remove("error");
    return true;
  }
}

/**
 * Validates all range groups used by the Bilanz 10 generator.
 *
 * @returns {boolean} `true` when all configured ranges are valid.
 */
function validateAllRanges() {
  const valid1 = validateRange("barLiq");
  const valid2 = validateRange("einzugsLiq");
  const valid3 = validateRange("deckung1");
  const valid4 = validateRange("deckung2");

  return valid1 && valid2 && valid3 && valid4;
}

/**
 * Generates a coherent random Bilanz 10 data set and renders it into the
 * page.
 *
 * Validation is performed first; when no valid combination can be found
 * after a bounded number of attempts, a fallback calculation is used.
 *
 * @returns {void}
 */
function generateRandomBilanz10() {
  // Perform input validation.
  if (!validateAllRanges()) {
    zeigeModal(
      "Fehler: Der Minimalwert darf nicht höher als der Maximalwert sein!",
    );
    return;
  }

  // Read metric ranges from input fields.
  const barLiqMin =
    parseFloat(document.getElementById("barLiq-min").value) || 20;
  const barLiqMax =
    parseFloat(document.getElementById("barLiq-max").value) || 50;
  const einzugsLiqMin =
    parseFloat(document.getElementById("einzugsLiq-min").value) || 80;
  const einzugsLiqMax =
    parseFloat(document.getElementById("einzugsLiq-max").value) || 120;
  const deckung1Min =
    parseFloat(document.getElementById("deckung1-min").value) || 60;
  const deckung1Max =
    parseFloat(document.getElementById("deckung1-max").value) || 90;
  const deckung2Min =
    parseFloat(document.getElementById("deckung2-min").value) || 100;
  const deckung2Max =
    parseFloat(document.getElementById("deckung2-max").value) || 130;

  console.log("Bereiche:", {
    barLiq: barLiqMin + "-" + barLiqMax,
    einzugsLiq: einzugsLiqMin + "-" + einzugsLiqMax,
    deckung1: deckung1Min + "-" + deckung1Max,
    deckung2: deckung2Min + "-" + deckung2Max,
  });

  const kennzahlenRanges = {
    barLiq: { min: barLiqMin, max: barLiqMax },
    einzugsLiq: { min: einzugsLiqMin, max: einzugsLiqMax },
    deckung1: { min: deckung1Min, max: deckung1Max },
    deckung2: { min: deckung2Min, max: deckung2Max },
  };

  const sizeRanges = {
    AV: { min: 2000000, max: 4000000 },
    KFK: { min: 150000, max: 250000 },
  };

  /**
   * Generates a random number rounded to 5,000 steps within the given
   * bounds.
   *
   * @param {number} min Lower bound.
   * @param {number} max Upper bound.
   * @returns {number} Random rounded value.
   */
  function randRange(min, max) {
    let val = Math.random() * (max - min) + min;
    return Math.round(val / 5000) * 5000;
  }

  /**
   * Formats a numeric value as a German EUR currency string.
   *
   * @param {number} val Amount.
   * @returns {string} Formatted currency.
   */
  function formatEuro(val) {
    return val.toLocaleString("de-DE", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  /**
   * Writes a formatted EUR value into the given element's `textContent`.
   *
   * @param {string} id DOM id of the element to update.
   * @param {number} value Amount to format and display.
   * @returns {void}
   */
  function set(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = formatEuro(value);
  }

  // Try multiple times to find a valid combination.
  let attempts = 0;
  let maxAttempts = 100;
  let av, kfk, flus, ford, ek, lfk, fremd, aktiva, uv, vorr;
  let barLiq, einzugsLiq, deckung1, deckung2;

  do {
    attempts++;

    // Generate random metric values.
    barLiq =
      Math.random() *
        (kennzahlenRanges.barLiq.max - kennzahlenRanges.barLiq.min) +
      kennzahlenRanges.barLiq.min;
    einzugsLiq =
      Math.random() *
        (kennzahlenRanges.einzugsLiq.max - kennzahlenRanges.einzugsLiq.min) +
      kennzahlenRanges.einzugsLiq.min;
    deckung1 =
      Math.random() *
        (kennzahlenRanges.deckung1.max - kennzahlenRanges.deckung1.min) +
      kennzahlenRanges.deckung1.min;
    deckung2 =
      Math.random() *
        (kennzahlenRanges.deckung2.max - kennzahlenRanges.deckung2.min) +
      kennzahlenRanges.deckung2.min;

    // Anchor values.
    av = randRange(sizeRanges.AV.min, sizeRanges.AV.max);
    kfk = randRange(sizeRanges.KFK.min, sizeRanges.KFK.max);

    // Derive balance-sheet values from metrics.
    flus = Math.max(25000, Math.round((barLiq * kfk) / 100 / 5000) * 5000);
    ford = Math.max(
      25000,
      Math.round(((einzugsLiq * kfk) / 100 - flus) / 5000) * 5000,
    );
    ek = Math.max(100000, Math.round((deckung1 * av) / 100 / 5000) * 5000);
    lfk = Math.max(
      50000,
      Math.round(((deckung2 * av) / 100 - ek) / 5000) * 5000,
    );

    fremd = lfk + kfk;
    aktiva = ek + fremd;
    uv = aktiva - av;
    vorr = uv - ford - flus;

    // Check that all values are positive and above the minimum.
    if (
      vorr >= 50000 &&
      av > 0 &&
      kfk > 0 &&
      flus > 0 &&
      ford > 0 &&
      ek > 0 &&
      lfk > 0
    ) {
      vorr = Math.round(vorr / 5000) * 5000;
      break; // Valid combination found.
    }
  } while (attempts < maxAttempts);

  // Fallback if no valid combination was found.
  if (attempts >= maxAttempts || vorr < 50000) {
    // Recalculate with adjusted values.
    av = randRange(sizeRanges.AV.min, sizeRanges.AV.max);
    kfk = randRange(sizeRanges.KFK.min, sizeRanges.KFK.max);

    // Kennzahlen neu ziehen
    barLiq =
      Math.random() *
        (kennzahlenRanges.barLiq.max - kennzahlenRanges.barLiq.min) +
      kennzahlenRanges.barLiq.min;
    einzugsLiq =
      Math.random() *
        (kennzahlenRanges.einzugsLiq.max - kennzahlenRanges.einzugsLiq.min) +
      kennzahlenRanges.einzugsLiq.min;
    deckung1 =
      Math.random() *
        (kennzahlenRanges.deckung1.max - kennzahlenRanges.deckung1.min) +
      kennzahlenRanges.deckung1.min;
    deckung2 =
      Math.random() *
        (kennzahlenRanges.deckung2.max - kennzahlenRanges.deckung2.min) +
      kennzahlenRanges.deckung2.min;

    flus = Math.max(25000, Math.round((barLiq * kfk) / 100 / 5000) * 5000);
    ford = Math.max(
      25000,
      Math.round(((einzugsLiq * kfk) / 100 - flus) / 5000) * 5000,
    );
    ek = Math.max(100000, Math.round((deckung1 * av) / 100 / 5000) * 5000);
    lfk = Math.max(
      50000,
      Math.round(((deckung2 * av) / 100 - ek) / 5000) * 5000,
    );

    // Set inventories artificially to a minimum.
    vorr = randRange(150000, 300000);

    // Recompute UV and balance sheet total backwards.
    uv = vorr + ford + flus;
    aktiva = av + uv;
    fremd = lfk + kfk;
    ek = aktiva - fremd;

    // Recompute metrics (may slightly deviate).
    barLiq = (flus / kfk) * 100;
    einzugsLiq = ((flus + ford) / kfk) * 100;
    deckung1 = (ek / av) * 100;
    deckung2 = ((ek + lfk) / av) * 100;
  }

  console.log("Generierte Kennzahlen:", {
    barLiq: barLiq.toFixed(1) + "%",
    einzugsLiq: einzugsLiq.toFixed(1) + "%",
    deckung1: deckung1.toFixed(1) + "%",
    deckung2: deckung2.toFixed(1) + "%",
  });

  console.log("Versuche benötigt:", attempts);

  set("value-AV", av);
  set("value-VORR", vorr);
  set("value-FORD", ford);
  set("value-FLUS", flus);
  set("value-LFK", lfk);
  set("value-KFK", kfk);
  set("value-EK", ek);
  set("value-SUM-A", aktiva);
  set("value-SUM-P", aktiva);

  if (ek < 0) {
    document.getElementById("value-EK").style.color = "red";
  } else {
    document.getElementById("value-EK").style.color = "";
  }

  document.getElementById("kennzahl-barliquiditaet").textContent =
    barLiq.toFixed(1) + " %";
  document.getElementById("kennzahl-einzugsliquiditaet").textContent =
    einzugsLiq.toFixed(1) + " %";
  document.getElementById("kennzahl-anlagendeckung1").textContent =
    deckung1.toFixed(1) + " %";
  document.getElementById("kennzahl-anlagendeckung2").textContent =
    deckung2.toFixed(1) + " %";
}

/**
 * Convenience wrapper used by the page: triggers Bilanz 10 generation.
 *
 * @returns {void}
 */
function generateBilanzUndKennzahlen() {
  generateRandomBilanz10();
}

// Auto-generate when the DOM is ready.
document.addEventListener("DOMContentLoaded", function () {
  generateBilanzUndKennzahlen();
});
