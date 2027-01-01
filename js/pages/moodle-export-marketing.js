"use strict";
/**
 * @file Moodle XML export builder for “marketing” (marketing-related bookings).
 *
 * Exposes `moodleErfasseMarketing(d)`.
 */
// ============================================================================
// ============================================================================

/**
 * Erstellt aus einem Marketing-Sachverhalt einen Moodle-Buchungssatz-Eintrag und hängt ihn an moodleFragen an.
 */
function moodleErfasseMarketing(d) {
  const nr = String(d.nr).padStart(2, "0");
  const zk = d.zahlungskonto;

  // Buchungszeilen: mit Vorsteuer Aufwand (netto) und 2600 VORST an das Zahlungskonto (brutto),
  // ohne Vorsteuer nur der Aufwand an das Zahlungskonto.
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

  // Rückmeldung je nach Vorsteuerausweis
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
