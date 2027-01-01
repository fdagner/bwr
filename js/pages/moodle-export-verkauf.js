"use strict";
/**
 * @file Moodle XML export builder for “verkauf” (sales).
 *
 * Exposes `moodleVerkaufKalkulationHtml(d)`, `moodleVerkaufSkontoHtml(d)` and
 * `moodleErfasseVerkauf(d)`.
 */
// ============================================================================
// ============================================================================

/**
 * Builds the HTML table for the main sale price calculation.
 *
 * @param {Object} d Sale calculation data.
 * @returns {string} HTML snippet.
 */
function moodleVerkaufKalkulationHtml(d) {
  return (
    "<p><b>Verkaufskalkulation (Teilaufgabe a)</b></p>" +
    moodleTabelle([
      ["Selbstkostenpreis", d.selbstkostenpreis, "100 %"],
      ["+ Gewinn", d.gewinnWert, `${d.gewinnSatz} %`],
      ["= Barverkaufspreis", d.barverkaufspreis, "", true],
      ["+ Kundenskonto", d.skontoBetrag, `${d.skontoProzent} %`],
      ["= Zielverkaufspreis", d.zielverkaufspreis, "", true],
      ["+ Kundenrabatt", d.rabattWert, `${d.rabattSatz} %`],
      ["= Listenverkaufspreis", d.listenverkaufspreis, "", true],
    ])
  );
}

/**
 * Builds the HTML snippets for the skonto (early payment discount) part.
 *
 * @param {Object} d Skonto and booking data.
 * @returns {string} HTML snippet.
 */
function moodleVerkaufSkontoHtml(d) {
  return (
    "<p><b>Nebenrechnung</b></p>" +
    moodleTabelle([
      ["Rechnungsbetrag", d.brutto, ""],
      ["- Skonto (brutto)", d.skontoBrutto, `${d.skontoProzent} %`],
      ["= Überweisungsbetrag", d.ueberweisung, "", true],
    ]) +
    "<br>" +
    moodleTabelle([
      ["Skonto (brutto)", d.skontoBrutto, `${100 + UST_REGEL} %`],
      ["- Umsatzsteuer", d.ustBerichtigung, `${UST_REGEL} %`],
      ["= Skonto (netto)", d.skontoBetrag, "100 %", true],
    ])
  );
}

/**
 * Creates and appends the Moodle question for the selected sale mode.
 *
 * @param {Object} d Sale case data.
 * @returns {void}
 */
function moodleErfasseVerkauf(d) {
  const nr = String(d.nr).padStart(2, "0");

  /** Liefert die Soll-/Haben-Zeilen der Verkaufsbuchung (Forderung/Bank gegen Umsatz und USt). */
  const verkaufZeilen = () => [
    {
      d: d.konto2,
      da: moodleBetrag(d.brutto),
      c: d.konto1,
      ca: moodleBetrag(d.zielverkaufspreis),
    },
    { d: "", da: 0, c: "4800 UST", ca: moodleBetrag(d.ust) },
  ];

  // Je nach Verkaufsmodus passende Moodle-Frage(n) anlegen
  if (d.modus === "verkaufDifferenzkalkulation") {
    return;
  } else if (d.modus === "verkaufskalkulation") {
    moodleFragen.push({
      name: `Kalkulation_${nr}`,
      text:
        "<p><em>Teilaufgabe a) wird auf Papier gelöst. Im Antwortfeld wird der Buchungssatz zu b) eingetragen.</em></p>" +
        d.angebotSatz,
      feedback: moodleVerkaufKalkulationHtml(d),
      zeilen: verkaufZeilen(),
    });
  } else if (d.modus === "verkaufSkontobuchungssatz") {
    moodleFragen.push({
      name: `Skonto_${nr}a`,
      text: `<p>${d.satz}</p><p>Bilde den Buchungssatz zum Geschäftsfall.</p>`,
      feedback: "",
      zeilen: verkaufZeilen(),
    });
    // Teilaufgabe b aus dem zweiten Listeneintrag des Skonto-Satzes ableiten
    const lis = [...String(d.skontoSatz).matchAll(/<li>([\s\S]*?)<\/li>/g)].map(
      (m) => m[1].trim(),
    );
    const teilB =
      lis[1] ||
      "Der Rechnungsausgleich erfolgt mit Skonto per Bank. Bilde den Buchungssatz.";
    moodleFragen.push({
      name: `Skonto_${nr}b`,
      text: `<p>Ausgangsfall (bereits gebucht): ${d.satz}</p><p>${teilB}</p>`,
      feedback: moodleVerkaufSkontoHtml(d),
      zeilen: [
        {
          d: "2800 BK",
          da: moodleBetrag(d.ueberweisung),
          c: "2400 FO",
          ca: moodleBetrag(d.brutto),
        },
        { d: d.kontoNachlass, da: moodleBetrag(d.skontoBetrag), c: "", ca: 0 },
        { d: "4800 UST", da: moodleBetrag(d.ustBerichtigung), c: "", ca: 0 },
      ],
    });
  } else {
    moodleFragen.push({
      name: `Umsatz_${nr}`,
      text: `<p>Bilde den Buchungssatz mit Kontennummern.</p><p>${d.satz}</p>`,
      feedback: "",
      zeilen: verkaufZeilen(),
    });
  }
}
