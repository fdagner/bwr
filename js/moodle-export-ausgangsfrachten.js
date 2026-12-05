/**
 * @file Moodle XML export builder for “ausgangsfrachten” (outgoing freight).
 *
 * Exposes `moodleErfasseAusgangsfrachten(d)`, which converts one accounting
 * case into a Moodle question and appends it to the shared `moodleFragen`
 * array.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Creates one Moodle question for an outgoing freight (AUSGANGSFRACHTEN)
 * booking.
 *
 * @param {Object} d Accounting case data.
 * @returns {void}
 */
function moodleErfasseAusgangsfrachten(d) {
  const nr = String(d.nr).padStart(2, "0");

  // Aufwand (netto) + 2600 VORST  an  Zahlungskonto (brutto)
  const zeilen = [
    {
      d: d.aufwandskonto,
      da: moodleBetrag(d.netto),
      c: d.zahlungskonto,
      ca: moodleBetrag(d.brutto),
    },
    { d: "2600 VORST", da: moodleBetrag(d.vorsteuer), c: "", ca: 0 },
  ];

  moodleFragen.push({
    name: `${String(d.typName).replace(/[\/\\]/g, "-")}_${nr}`,
    text: `<p>Bilde den Buchungssatz mit Kontennummern.</p><p>${d.satz}</p>`,
    feedback: `<p>Steuersatz: ${d.ustProzent} %</p>`,
    zeilen,
  });
}
