/**
 * @file Moodle XML export builder for “marketing” (marketing-related bookings).
 *
 * Exposes `moodleErfasseMarketing(d)`.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Creates one Moodle question for a marketing case.
 *
 * @param {Object} d Marketing case data.
 * @returns {void}
 */
function moodleErfasseMarketing(d) {
  const nr = String(d.nr).padStart(2, "0");
  const zk = d.zahlungskonto;

  // With input tax: debit (net) + 2600 VORST to the payment account (gross).
  // Source-derived values; review when the underlying legal basis changes.
  const zeilen = d.mitVorsteuer
    ? [
        {
          d: d.aufwandskonto,
          da: moodleBetrag(d.netto),
          c: zk,
          ca: moodleBetrag(d.brutto),
        },
        { d: "2600 VORST", da: moodleBetrag(d.vorsteuer), c: "", ca: 0 },
      ]
    : [
        {
          d: d.aufwandskonto,
          da: moodleBetrag(d.netto),
          c: zk,
          ca: moodleBetrag(d.netto),
        },
      ];

  const feedback = d.mitVorsteuer
    ? `<p>Steuersatz: ${d.ustProzent} %</p>`
    : "<p>Keine Vorsteuer (kein Ausweis von Umsatzsteuer).</p>";

  moodleFragen.push({
    name: `${String(d.typName).replace(/[\/\\]/g, "-")}_${nr}`,
    text: `<p>Bilde den Buchungssatz mit Kontennummern.</p><p>${d.satz}</p>`,
    feedback,
    zeilen,
  });
}
