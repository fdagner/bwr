/**
 * @file Moodle XML export builder for “weiterebuchungen” (additional bookings).
 *
 * Exposes `moodleErfasseWeitereBuchungen(d)`.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Creates one Moodle question for an additional booking case.
 *
 * @param {Object} d Additional booking case data.
 * @returns {void}
 */
function moodleErfasseWeitereBuchungen(d) {
  const nr = String(d.nr).padStart(2, "0");

  // With input tax: debit (net) + 2600 VORST to the payment account (gross).
  // Source-derived values; review when the underlying legal basis changes.
  const zeilen = d.mitVorsteuer
    ? [
        {
          d: d.aufwandskonto,
          da: moodleBetrag(d.netto),
          c: d.zahlungskonto,
          ca: moodleBetrag(d.brutto),
        },
        {
          d: d.vorsteuerkonto || "2600 VORST",
          da: moodleBetrag(d.vorsteuer),
          c: "",
          ca: 0,
        },
      ]
    : [
        {
          d: d.aufwandskonto,
          da: moodleBetrag(d.brutto),
          c: d.zahlungskonto,
          ca: moodleBetrag(d.brutto),
        },
      ];

  const feedback = d.mitVorsteuer
    ? `<p>Steuersatz: ${d.vstSatz} %</p>`
    : "<p>Keine Vorsteuer (z. B. bei Versicherungsbeiträgen).</p>";

  moodleFragen.push({
    name: `${String(d.typName).replace(/[\/\\]/g, "-")}_${nr}`,
    text: `<p>Bilde den Buchungssatz mit Kontennummern.</p><p>${d.satz}</p>`,
    feedback,
    zeilen,
  });
}
