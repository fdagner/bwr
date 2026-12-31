/**
 * @file Daten und Berechnungslogik f?r die Einzelwertberichtigung (EWB) mit Kundenliste und Forderungen.
 */
// Customer list for individual valuation adjustment.
const ewbKunden = [
  { name: "Müller Handels GmbH", ort: "Landshut" },
  { name: "Schmidt & Partner KG", ort: "Coburg" },
  { name: "Bauer Großhandel e. K.", ort: "Hösbach" },
  { name: "Weber Trading GmbH", ort: "Bamberg" },
  { name: "Fischer Import-Export", ort: "Würzburg" },
  { name: "Hoffmann Vertrieb e. K.", ort: "Nürnberg" },
  { name: "Schneider & Söhne GbR", ort: "Fürth" },
  { name: "Lehmann Handelshaus", ort: "Erlangen" },
  { name: "Wagner Commerce GmbH", ort: "Regensburg" },
  { name: "Kraus Handelskontor", ort: "Ingolstadt" },
  { name: "Zimmermann Trading", ort: "Augsburg" },
  { name: "Meier & Co. KG", ort: "Passau" },
  { name: "Schulz Handel e. K.", ort: "Aschaffenburg" },
  { name: "Koch Großhandel GmbH", ort: "Schweinfurt" },
  { name: "Becker Handelsgesellschaft", ort: "Kempten" },
];

// Function to generate a random integer between min and max.
/**
 * Implements ewbZufallsZahl.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function ewbZufallsZahl(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Function to generate a smooth amount (divisible by 100).
/**
 * Implements ewbGlatterBetrag.
 *
 * @param {any} min
 * @param {any} max
 * @returns {unknown}
 */
function ewbGlatterBetrag(min, max) {
  const betrag = ewbZufallsZahl(min, max);
  const gerundet = Math.round(betrag / 100) * 100;
  return Math.max(gerundet, min); // Source-derived values; review when the underlying legal basis changes.
}

// Function to generate a random default-loss percentage in 10% steps (10, 20, 30...90%).
/**
 * Implements ewbZufaelligerAusfallProzent.
 *
 * @returns {unknown}
 */
function ewbZufaelligerAusfallProzent() {
  const schritte = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  return schritte[ewbZufallsZahl(0, schritte.length - 1)];
}

// Function to format numbers in the German locale.
/**
 * Implements ewbFormatiereEuro.
 *
 * @param {any} betrag
 * @returns {unknown}
 */
function ewbFormatiereEuro(betrag) {
  return (
    betrag.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

// Function to calculate UST (VAT).
/**
 * Implements ewbBerechneUST.
 *
 * @param {any} nettobetrag
 * @returns {unknown}
 */
function ewbBerechneUST(nettobetrag) {
  return Math.round(((nettobetrag * UST_REGEL) / 100) * 100) / 100;
}

// Function to generate the table.
/**
 * Implements ewbZeigeZufaelligeTabelle.
 *
 * @returns {unknown}
 */
function ewbZeigeZufaelligeTabelle() {
  const anzahlKunden = parseInt(
    document.getElementById("ewbAnzahlKunden").value,
  );

  // Randomly select customers.
  const verfuegbareKunden = [...ewbKunden];
  const ausgewaehlteKunden = [];

  for (let i = 0; i < anzahlKunden; i++) {
    const index = ewbZufallsZahl(0, verfuegbareKunden.length - 1);
    ausgewaehlteKunden.push(verfuegbareKunden[index]);
    verfuegbareKunden.splice(index, 1);
  }

  // Generate data for each customer.
  const kundenDaten = ausgewaehlteKunden.map((kunde) => {
  const nettobetrag = ewbGlatterBetrag(20, 800) * 100; // Source-derived values; review when the underlying legal basis changes.
    const ust = ewbBerechneUST(nettobetrag);
    const bruttobetrag = nettobetrag + ust;
    const ausfallProzent = ewbZufaelligerAusfallProzent(); // 10% to 90%
    const ausfallBetrag = Math.round((nettobetrag * ausfallProzent) / 100);

    return {
      name: kunde.name,
      ort: kunde.ort,
      bruttobetrag: bruttobetrag,
      ust: ust,
      nettobetrag: nettobetrag,
      ausfallProzent: ausfallProzent,
      ausfallBetrag: ausfallBetrag,
    };
  });

  // Compute sum of estimated defaults.
  const summeDerAusfaelle = kundenDaten.reduce(
    (sum, kunde) => sum + kunde.ausfallBetrag,
    0,
  );

  // Generate task HTML (without the blue values).
  let htmlAufgabe = `
        <h2>Aufgabe</h2>
        <p>Zweifelhaften Forderungen werden am Abschlussstichtag mit ihrem individuellen Ausfallrisiko bewertet. Bilde den Buchungssatz zur vorbereitenden Abschlussbuchung am 31.12</p>
        <br>
        <table style="width: 100%; max-width: 750px; border-collapse: collapse; font-size: 14px;">
          <thead>
            <tr style="background-color: #d0d0d0;">
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Kunde</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Zweifelhafte<br>Forderung</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">UST ${UST_REGEL} %</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Zweifelhafte<br>Forderung netto</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Geschätzter<br>Ausfall</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Wertberichtigung</th>
            </tr>
          </thead>
          <tbody>
      `;

  kundenDaten.forEach((kunde) => {
    htmlAufgabe += `
            <tr>
              <td style="border: 1px solid #000; padding: 8px;">${kunde.name}<br>${kunde.ort}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right;">${ewbFormatiereEuro(kunde.bruttobetrag)}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right;"></td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right;"></td>
              <td style="border: 1px solid #000; padding: 8px; text-align: center;">${kunde.ausfallProzent} %</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right;"></td>
            </tr>
        `;
  });

  htmlAufgabe += `
            <tr>
              <td colspan="5" style="border: 1px solid #000; padding: 8px; text-align: right; font-weight: bold; color: red;">Summe der geschätzten Ausfälle</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right; font-weight: bold;"></td>
            </tr>
          </tbody>
        </table>
        <br><br>
      `;

  // Generate solution HTML (with all values).
  let htmlLoesung = `
        <h2 class="loesung">Lösung</h2>
        <table style="width: 100%; max-width: 750px; border-collapse: collapse; font-size: 14px;">
          <thead>
            <tr style="background-color: #d0d0d0;">
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Kunde</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Zweifelhafte<br>Forderung</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">UST ${UST_REGEL} %</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Zweifelhafte<br>Forderung netto</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Geschätzter<br>Ausfall</th>
              <th style="border: 1px solid #000; padding: 8px; text-align: center;">Wertberichtigung</th>
            </tr>
          </thead>
          <tbody>
      `;

  kundenDaten.forEach((kunde) => {
    htmlLoesung += `
            <tr>
              <td style="border: 1px solid #000; padding: 8px;">${kunde.name}<br>${kunde.ort}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right;">${ewbFormatiereEuro(kunde.bruttobetrag)}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right; color: #0066cc;">${ewbFormatiereEuro(kunde.ust)}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right; color: #0066cc;">${ewbFormatiereEuro(kunde.nettobetrag)}</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: center;">${kunde.ausfallProzent} %</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right; color: #0066cc;">${ewbFormatiereEuro(kunde.ausfallBetrag)}</td>
            </tr>
        `;
  });

  htmlLoesung += `
            <tr>
              <td colspan="5" style="border: 1px solid #000; padding: 8px; text-align: right; font-weight: bold; color: red;">Summe der geschätzten Ausfälle</td>
              <td style="border: 1px solid #000; padding: 8px; text-align: right; font-weight: bold; color: red;">${ewbFormatiereEuro(summeDerAusfaelle)}</td>
            </tr>
          </tbody>
        </table>
        <br><br>
        <p style="font-size: 16px; margin-bottom: 10px;"><strong>Buchungssatz für die vorbereitende Abschlussbuchung am 31.12.:</strong></p>
        <table style="width: 500px;border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:600px;margin:0 0;margin-bottom:6px;">
          <tbody>
            <tr>
              <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:140px;min-width: 140px" tabindex="1">6950 ABFO</td>
              <td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:140px;min-width: 140px" tabindex="1">${ewbFormatiereEuro(summeDerAusfaelle)}</td>
              <td style="text-align: center;width:100px;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;min-width: 40px" tabindex="1">an</td>
              <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:140px;min-width: 140px;text-align:left" tabindex="1">3670 EWB</td>
              <td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:140px;min-width: 140px;text-align:right" tabindex="1">${ewbFormatiereEuro(summeDerAusfaelle)}</td>
            </tr>
          </tbody>
        </table>
      `;

  document.getElementById("Container").innerHTML = htmlAufgabe + htmlLoesung;
}

// Source-derived values; review when the underlying legal basis changes.

// Automatically generate a BAB when the page loads.
document.addEventListener("DOMContentLoaded", function () {
  ewbZeigeZufaelligeTabelle();
});
