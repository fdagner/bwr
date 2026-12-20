/**
 * @file Generates a wage tax table (Lohnsteuertabelle) as an SVG receipt for
 * `belege.html`.
 *
 * The values are simplified sample values derived from
 * `berechneLohnsteuer()` in `js/belege.js`. The table shows the salary row
 * that contains the entered gross salary plus a configurable number of rows
 * before and after it. Within each salary row, the tax classes are arranged
 * vertically and the child allowances (Kinderfreibeträge) horizontally, each
 * with columns for Soli and Kirchensteuer.
 *
 * Used by: belege.html
 */

const LOHNSTEUERTABELLE_STEUERKLASSEN = ["I", "II", "III", "IV", "V", "VI"];
const LOHNSTEUERTABELLE_SOLI_SATZ = 0.055;
const LOHNSTEUERTABELLE_KIST_SATZ = 0.08;

/**
 * Formats a number with German thousand separators and two decimals.
 *
 * @param {number} wert Numeric value.
 * @returns {string} Formatted number, e.g. `3.500,00`.
 */
function lohnsteuertabelleZahl(wert) {
  return Number(wert).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Escapes a value for use in SVG/XML text.
 *
 * @param {string} text Raw text.
 * @returns {string} XML-safe text.
 */
function lohnsteuertabelleEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Rounds a value to two decimals.
 *
 * @param {number} wert Numeric value.
 * @returns {number} Rounded value.
 */
function lohnsteuertabelleRunde(wert) {
  return Math.round(wert * 100) / 100;
}

/**
 * Builds the list of Kinderfreibetrag columns from 0 up to the maximum value
 * in 0.5 steps.
 *
 * @param {number} maxWert Maximum Kinderfreibetrag value.
 * @returns {Array<{wert: string, label: string}>} Column definitions.
 */
function lohnsteuertabelleFreibetraege(maxWert) {
  const schritte = Math.round(Math.max(0, maxWert) * 2);
  const liste = [];
  for (let i = 0; i <= schritte; i++) {
    const wert = i / 2;
    liste.push({
      wert: String(wert),
      label: wert.toLocaleString("de-DE", { maximumFractionDigits: 1 }),
    });
  }
  return liste;
}

/**
 * Builds the SVG markup for the wage tax table.
 *
 * @param {number} brutto Monthly gross salary in euros.
 * @param {number} schritt Step width of the salary ranges in euros.
 * @param {number} zeilen Anzahl Zeilen vor und nach der gesuchten Zeile.
 * @param {number} [maxFreibetrag=2] Maximum Kinderfreibetrag (0.5 steps).
 * @returns {string} SVG markup.
 */
function lohnsteuertabelleBaueSvg(brutto, schritt, zeilen, maxFreibetrag = 2) {
  const klassen = LOHNSTEUERTABELLE_STEUERKLASSEN;
  const freibetraege = lohnsteuertabelleFreibetraege(maxFreibetrag);

  const stufen = [];
  for (let i = -zeilen; i <= zeilen; i++) {
    const von = lohnsteuertabelleRunde(brutto + i * schritt);
    if (von < 0) continue;
    const bis = von + schritt - 0.01;
    stufen.push({
      von,
      bis,
      steuern: klassen.map((klasse) => ({
        steuer: berechneLohnsteuer(von, klasse, "0"),
        kinderfreibetraege: freibetraege.map((kf) => {
          const basis = berechneLohnsteuerZuschlagsbasis(von, klasse, kf.wert);
          return {
            soli: lohnsteuertabelleRunde(basis * LOHNSTEUERTABELLE_SOLI_SATZ),
            kist: lohnsteuertabelleRunde(basis * LOHNSTEUERTABELLE_KIST_SATZ),
          };
        }),
      })),
    });
  }

  const marginX = 24;
  const tableX = marginX;
  const abW = 86;
  const stkW = 30;
  const steuerW = 64;
  const minWertW = 58;
  const minBreite =
    marginX * 2 +
    abW +
    stkW +
    steuerW +
    freibetraege.length * 2 * minWertW;
  const breite = Math.max(960, Math.ceil(minBreite));
  const tableW = breite - 2 * marginX;
  const wertW = (tableW - abW - stkW - steuerW) / (freibetraege.length * 2);
  const spaltenBreiten = [
    abW,
    stkW,
    steuerW,
    ...Array(freibetraege.length * 2).fill(wertW),
  ];
  const spaltenX = [tableX];
  for (const w of spaltenBreiten) {
    spaltenX.push(spaltenX[spaltenX.length - 1] + w);
  }

  const tabellenY = 80;
  const gruppenKopfH = 22;
  const kfKopfY = tabellenY + gruppenKopfH;
  const kfKopfH = 22;
  const spaltenKopfY = kfKopfY + kfKopfH;
  const spaltenKopfH = 24;
  const datenStartY = spaltenKopfY + spaltenKopfH;
  const datenZeilenH = 25;
  const gruppenHoehe = klassen.length * datenZeilenH;
  const tableBottom = datenStartY + stufen.length * gruppenHoehe;
  const footerY = tableBottom + 30;
  const hoehe = tableBottom + 64;

  const teile = [];
  teile.push(
    `<svg id="lohnsteuertabelleSVG" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" ` +
      `style="width:100%;max-width:${breite}px;height:auto;background-color:#fff" ` +
      `font-family="Helvetica, Arial, sans-serif">`,
    `<metadata>` +
      `<desc id="lohnsteuertabelleBrutto">${lohnsteuertabelleEsc(lohnsteuertabelleZahl(brutto))}</desc>` +
      `<desc id="lohnsteuertabelleZeilen">${lohnsteuertabelleEsc(String(zeilen))}</desc>` +
      `<desc id="lohnsteuertabelleFreibetrag">${lohnsteuertabelleEsc(maxFreibetrag.toLocaleString("de-DE", { maximumFractionDigits: 1 }))}</desc>` +
      `</metadata>`,
  );

  // Rahmen
  teile.push(
    `<rect x="0.5" y="0.5" width="${breite - 1}" height="${hoehe - 1}" fill="#fff" stroke="#333" stroke-width="1"/>`,
  );

  // Kopfbereich
  teile.push(
    `<rect x="0.5" y="0.5" width="${breite - 1}" height="64" fill="#f2f5f9"/>`,
    `<line x1="0.5" y1="64.5" x2="${breite - 0.5}" y2="64.5" stroke="#333" stroke-width="1"/>`,
    `<text x="${marginX}" y="41" font-size="24" font-weight="bold" fill="#1f3a63">Lohnsteuertabelle</text>`,
  );

  const linienFarbe = "#9aa7b5";
  const leichteLinie = "#d7dee8";
  const kopfFarbe = "#1f2937";
  const zahlenFarbe = "#1b4f9c";

  // Kopfzeile: Kinderfreibetrag über den Kinderfreibetrags-Spalten
  teile.push(
    `<rect x="${tableX}" y="${tabellenY}" width="${tableW}" height="${gruppenKopfH}" fill="#c9dcf2"/>`,
    `<rect x="${tableX}" y="${kfKopfY}" width="${tableW}" height="${kfKopfH}" fill="#dbe8f6"/>`,
  );
  const xKinderMitte = (spaltenX[3] + spaltenX[spaltenX.length - 1]) / 2;
  teile.push(
    `<text x="${xKinderMitte}" y="${tabellenY + gruppenKopfH / 2 + 4.5}" font-size="12" font-weight="bold" text-anchor="middle" fill="${kopfFarbe}">Kinderfreibetrag</text>`,
  );
  freibetraege.forEach((kf, index) => {
    const vonX = spaltenX[3 + index * 2];
    const bisX = spaltenX[3 + index * 2 + 2];
    teile.push(
      `<text x="${(vonX + bisX) / 2}" y="${kfKopfY + kfKopfH / 2 + 4.5}" font-size="12" font-weight="bold" text-anchor="middle" fill="${kopfFarbe}">${lohnsteuertabelleEsc(kf.label)}</text>`,
    );
  });

  // Spaltenkopfzeile: ab € / StK / Steuer / Soli / KiSt ...
  teile.push(
    `<rect x="${tableX}" y="${spaltenKopfY}" width="${tableW}" height="${spaltenKopfH}" fill="#e4edf8"/>`,
  );
  const ySpaltenKopf = spaltenKopfY + spaltenKopfH / 2 + 4.5;
  const kopfTexte = ["ab €", "StK", "Steuer"];
  kopfTexte.forEach((label, colIndex) => {
    const mitte = (spaltenX[colIndex] + spaltenX[colIndex + 1]) / 2;
    teile.push(
      `<text x="${mitte}" y="${ySpaltenKopf}" font-size="12" font-weight="bold" text-anchor="middle" fill="${kopfFarbe}">${lohnsteuertabelleEsc(label)}</text>`,
    );
  });
  freibetraege.forEach((kf, kfIndex) => {
    ["Soli", "KiSt"].forEach((label, pairIndex) => {
      const colIndex = 3 + kfIndex * 2 + pairIndex;
      const mitte = (spaltenX[colIndex] + spaltenX[colIndex + 1]) / 2;
      teile.push(
        `<text x="${mitte}" y="${ySpaltenKopf}" font-size="12" font-weight="bold" text-anchor="middle" fill="${kopfFarbe}">${label}</text>`,
      );
    });
  });

  // Datenblöcke: je Bruttolohnstufe 6 Zeilen (Steuerklassen), Spalten Soli/KiSt
  stufen.forEach((stufe, gruppenIndex) => {
    const gruppenY = datenStartY + gruppenIndex * gruppenHoehe;
    if (gruppenIndex % 2 === 1) {
      teile.push(
        `<rect x="${tableX}" y="${gruppenY}" width="${tableW}" height="${gruppenHoehe}" fill="#f8fafc"/>`,
      );
    }

    klassen.forEach((klasse, rowIndex) => {
      const y = gruppenY + rowIndex * datenZeilenH;
      const textY = y + datenZeilenH / 2 + 4;
      if (rowIndex === 0) {
        teile.push(
          `<text x="${spaltenX[0] + 4}" y="${textY}" font-size="11.5" font-weight="bold" fill="${kopfFarbe}">${lohnsteuertabelleEsc(lohnsteuertabelleZahl(stufe.von))}</text>`,
        );
      }
      const stkLabel = klasse;
      teile.push(
        `<text x="${(spaltenX[1] + spaltenX[2]) / 2}" y="${textY}" font-size="11.5" font-weight="bold" text-anchor="middle" fill="${kopfFarbe}">${stkLabel}</text>`,
      );

      const daten = stufe.steuern[rowIndex];
      const xSteuerRechts = spaltenX[3] - 4;
      teile.push(
        `<text x="${xSteuerRechts}" y="${textY}" font-size="11.5" text-anchor="end" fill="${zahlenFarbe}">${lohnsteuertabelleEsc(lohnsteuertabelleZahl(daten.steuer))}</text>`,
      );

      daten.kinderfreibetraege.forEach((werte, kfIndex) => {
        const soliCol = 3 + kfIndex * 2;
        const kistCol = soliCol + 1;
        const xSoli = spaltenX[soliCol + 1] - 4;
        const xKist = spaltenX[kistCol + 1] - 4;
        teile.push(
          `<text x="${xSoli}" y="${textY}" font-size="11.5" text-anchor="end" fill="${zahlenFarbe}">${lohnsteuertabelleEsc(lohnsteuertabelleZahl(werte.soli))}</text>`,
          `<text x="${xKist}" y="${textY}" font-size="11.5" text-anchor="end" fill="${zahlenFarbe}">${lohnsteuertabelleEsc(lohnsteuertabelleZahl(werte.kist))}</text>`,
        );
      });
    });
  });

  // Gitterlinien
  teile.push(
    `<line x1="${tableX}" y1="${tabellenY}" x2="${tableX + tableW}" y2="${tabellenY}" stroke="${linienFarbe}" stroke-width="1"/>`,
    `<line x1="${tableX}" y1="${kfKopfY}" x2="${tableX + tableW}" y2="${kfKopfY}" stroke="${linienFarbe}" stroke-width="1"/>`,
    `<line x1="${tableX}" y1="${spaltenKopfY}" x2="${tableX + tableW}" y2="${spaltenKopfY}" stroke="${linienFarbe}" stroke-width="1"/>`,
    `<line x1="${tableX}" y1="${datenStartY}" x2="${tableX + tableW}" y2="${datenStartY}" stroke="${linienFarbe}" stroke-width="1"/>`,
  );
  stufen.forEach((_, gruppenIndex) => {
    const gruppenY = datenStartY + gruppenIndex * gruppenHoehe;
    for (let r = 1; r < klassen.length; r++) {
      const y = gruppenY + r * datenZeilenH;
      teile.push(
        `<line x1="${tableX}" y1="${y}" x2="${tableX + tableW}" y2="${y}" stroke="${leichteLinie}" stroke-width="1"/>`,
      );
    }
    const endeY = gruppenY + gruppenHoehe;
    teile.push(
      `<line x1="${tableX}" y1="${endeY}" x2="${tableX + tableW}" y2="${endeY}" stroke="${linienFarbe}" stroke-width="1"/>`,
    );
  });
  spaltenX.forEach((x) => {
    teile.push(
      `<line x1="${x}" y1="${spaltenKopfY}" x2="${x}" y2="${tableBottom}" stroke="${leichteLinie}" stroke-width="1"/>`,
    );
  });

  // Fußzeile
  const maxLabel = freibetraege[freibetraege.length - 1].label;
  teile.push(
    `<text x="${marginX}" y="${footerY + 4}" font-size="11.5" fill="#555">Vereinfachte Berechnung – keine amtliche Lohnsteuerberechnung.</text>`,
    `<text x="${marginX}" y="${footerY + 20}" font-size="11.5" fill="#555">Schrittweite ${schritt} € · Steuerklassen I bis VI · Kinderfreibetrag 0 bis ${maxLabel}</text>`,
  );

  teile.push("</svg>");
  return teile.join("");
}

/**
 * Reads the form inputs and renders the wage tax table into the preview
 * container.
 *
 * @returns {void}
 */
function lohnsteuertabelleErstellen() {
  const container = document.getElementById("lohnsteuertabelleContainer");
  if (!container) return;

  const bruttoFeld = document.getElementById("lohnsteuertabelleBruttoInput");
  const zeilenFeld = document.getElementById("lohnsteuertabelleZeilenInput");
  const freibetragFeld = document.getElementById(
    "lohnsteuertabelleFreibetragInput",
  );

  const bruttoText = String(bruttoFeld?.value ?? "0").replace(",", ".");
  const brutto = parseFloat(bruttoText);
  if (!Number.isFinite(brutto) || brutto < 0) {
    if (typeof zeigeModal === "function") {
      zeigeModal("Bitte einen gültigen Bruttolohn (0 € oder mehr) eingeben.");
    }
    return;
  }

  const schritt = 3;
  const zeilenRoh = parseInt(zeilenFeld?.value, 10);
  const zeilen = Number.isFinite(zeilenRoh)
    ? Math.min(10, Math.max(0, zeilenRoh))
    : 1;
  const freibetragText = String(freibetragFeld?.value ?? "2").replace(",", ".");
  const freibetragRoh = parseFloat(freibetragText);
  const maxFreibetrag = Number.isFinite(freibetragRoh)
    ? Math.min(3, Math.max(0, Math.round(freibetragRoh * 2) / 2))
    : 2;

  const svgMarkup = lohnsteuertabelleBaueSvg(
    brutto,
    schritt,
    zeilen,
    maxFreibetrag,
  );
  const parsed =
    typeof safelyParseSVG === "function" ? safelyParseSVG(svgMarkup) : null;
  if (parsed && parsed.nodeType === 1) {
    container.innerHTML = "";
    container.appendChild(parsed);
  } else {
    container.innerHTML = svgMarkup;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("lohnsteuertabelleContainer")) {
    lohnsteuertabelleErstellen();
  }
});
