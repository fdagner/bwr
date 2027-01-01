"use strict";
/**
 * @file Builds Moodle quiz questions for taxes and fees (Staat & Steuern).
 *
 * Exposes `moodleErfasseStaat(d)` which converts one accounting case into
 * a Moodle question and appends it to the shared `moodleFragen` array.
 *
 * Depends on: `moodleFragen` and helpers like `moodleBetrag()`.
 */
// ============================================================================
// ============================================================================

/** Erzeugt eine Moodle-Frage für einen Steuer- oder Gebührenbuchungsfall. */
function moodleErfasseStaat(d) {
  const nr = String(d.nr).padStart(2, "0");

  // Buchungszeilen mit Aufwands- und Zahlungskonto aufbauen
  const zeilen = [
    {
      d: d.aufwandskonto,
      da: moodleBetrag(d.betrag),
      c: d.zahlungskonto,
      ca: moodleBetrag(d.betrag),
    },
  ];

  // Feedback um einen Hinweis zur Grundsteuer ergänzen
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
