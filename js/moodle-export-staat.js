/**
 * @file Builds Moodle quiz questions for taxes and fees (Staat & Steuern).
 *
 * Exposes `moodleErfasseStaat(d)` which converts one accounting case into
 * a Moodle question and appends it to the shared `moodleFragen` array.
 *
 * Depends on: `moodleFragen` and helpers like `moodleBetrag()`.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Creates one Moodle question for a tax/fee booking case.
 *
 * @param {Object} d Data object describing the booking case.
 * @param {string|number} d.nr Sequence number used for question naming.
 * @param {string} d.typName Question type label.
 * @param {string} d.satz The booking string displayed in the question.
 * @param {string} d.aufwandskonto Debit account number.
 * @param {string} d.zahlungskonto Credit/payment account number.
 * @param {number|string} d.betrag Amount.
 * @param {number|string} [d.messbetrag] Property tax assessment base.
 * @param {number|string} [d.hebesatz] Tax rate in percent.
 * @returns {void}
 */
function moodleErfasseStaat(d) {
  const nr = String(d.nr).padStart(2, "0");

  // Source-derived values; review when the underlying legal basis changes.
  const zeilen = [
    {
      d: d.aufwandskonto,
      da: moodleBetrag(d.betrag),
      c: d.zahlungskonto,
      ca: moodleBetrag(d.betrag),
    },
  ];

  let feedback =
    "<p>Keine Vorsteuer: Steuern und Gebühren an Behörden enthalten keine Umsatzsteuer.</p>";
  if (d.messbetrag && d.hebesatz) {
    feedback += `<p>Grundsteuer = Steuermessbetrag (${d.messbetrag} €) × Hebesatz (${d.hebesatz} %)</p>`;
  }

  moodleFragen.push({
    name: `${String(d.typName).replace(/[\/\\]/g, "-")}_${nr}`,
    text: `<p>Bilde den Buchungssatz mit Kontennummern.</p><p>${d.satz}</p>`,
    feedback,
    zeilen,
  });
}
