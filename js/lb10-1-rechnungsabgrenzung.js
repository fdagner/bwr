/**
 * @file Generator für Rechnungsabgrenzung (ARA und PRA), Lernbereich 10.1.
 *
 * Erzeugt zufällige Geschäftsfälle zur aktiven und passiven
 * Rechnungsabgrenzung, zeigt Zeitstrahl, Nebenrechnung und Buchungssatz als
 * Lösung und stellt Exports für SCORM sowie KI-Freitext/KI-Feedback bereit.
 */

let letzteGenerierteFaelleRap = [];
let letzteGenerierteScormFaelleRap = [];

const RAP_ARA_KONTO = kontoLabel("2900");
const RAP_PRA_KONTO = kontoLabel("4900");
const RAP_UST_SATZ = typeof UST_REGEL !== "undefined" ? UST_REGEL : 19;

const RAP_MONATE = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

const RAP_MONATE_KURZ = [
  "Jan",
  "Feb",
  "Mär",
  "Apr",
  "Mai",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Okt",
  "Nov",
  "Dez",
];

const RAP_INSTANDHALTUNG_OBJEKTE = [
  {
    name: "Kreissäge",
    praeposition: "an der",
    genitiv: "der Kreissäge",
    fahrzeug: false,
  },
  {
    name: "Gabelstapler",
    praeposition: "am",
    genitiv: "des Gabelstaplers",
    fahrzeug: true,
  },
  {
    name: "LKW",
    praeposition: "am",
    genitiv: "des LKW",
    fahrzeug: true,
  },
  {
    name: "Firmenwagen",
    praeposition: "am",
    genitiv: "des Firmenwagens",
    fahrzeug: true,
  },
];

const MOODLE_RAP_PRAEFIX = "10.1-01#B";
const MOODLE_RAP_TITELENDE = "meinBwR-Buchen";

/** Rundet eine Zahl kaufmännisch auf zwei Dezimalstellen. */
function rapRunde(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

/** Erzeugt eine ganzzahlige Zufallszahl zwischen min und max. */
function rapZufallInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Wählt zufällig ein Element aus einer Liste aus. */
function rapZufallAus(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

/** Gibt eine zufällig gemischte Kopie der Liste zurück. */
function rapMische(liste) {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = kopie[i];
    kopie[i] = kopie[j];
    kopie[j] = temp;
  }
  return kopie;
}

/** Maskiert Zeichen für die sichere Ausgabe als HTML-Text. */
function rapEscapeHtml(wert) {
  return String(wert === null || wert === undefined ? "" : wert)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Formatiert einen Betrag im deutschen Zahlenformat mit Eurozeichen. */
function rapBetragText(wert) {
  return (
    Number(wert).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) +
    " €"
  );
}

/** Liefert den ausgeschriebenen Monatsnamen zu einer absoluten Monatszahl. */
function rapMonatName(absMonat) {
  const idx = (((Number(absMonat) - 1) % 12) + 12) % 12;
  return RAP_MONATE[idx];
}

/** Liefert den abgekürzten Monatsnamen zu einer absoluten Monatszahl. */
function rapMonatKurz(absMonat) {
  const idx = (((Number(absMonat) - 1) % 12) + 12) % 12;
  return RAP_MONATE_KURZ[idx];
}

/** Formatiert einen Monatszeitraum als kurze Spanne wie „Jan–Mär“. */
function rapMonatSpanneKurz(startAbs, endAbs) {
  if (startAbs === endAbs) return rapMonatKurz(startAbs);
  return rapMonatKurz(startAbs) + "–" + rapMonatKurz(endAbs);
}

/** Formatiert Tag und Monat als Datumstext wie „15. März“. */
function rapDatumText(tag, monat) {
  return `${tag}. ${rapMonatName(monat)}`;
}

/**
 * Erstellt eine Periodenbeschreibung mit Start-, Endmonat und Anzahl der abzugrenzenden Monate.
 */
function rapPeriode(startAbs, totalMonate) {
  const endAbs = startAbs + totalMonate - 1;
  return {
    startAbs: startAbs,
    totalMonate: totalMonate,
    endAbs: endAbs,
    abgrenzungsMonate: Math.max(0, endAbs - 12),
  };
}

/** Liefert zufällig einen Aufgabensatz für die Abschlussbuchung am 31.12. */
function rapSchlussSatz() {
  return rapZufallAus([
    "Bilde den Buchungssatz zur vorbereitenden Abschlussbuchung am 31.12.",
    "Zum 31.12. ist der Buchungssatz zur vorbereitenden Abschlussbuchung zu bilden.",
    "Bilde zum 31.12. den Buchungssatz zur vorbereitenden Abschlussbuchung.",
  ]);
}

/** Liest den Namen des ausgewählten eigenen Unternehmens aus dem Formular. */
function rapEigenesUnternehmen() {
  const select = document.getElementById("rapUnternehmen");
  const wert = select && select.value ? select.value.trim() : "";
  return wert || "Unser Unternehmen";
}

/**
 * Wählt ein zufälliges Partnerunternehmen aus den YAML-Daten und liefert Name und Anzeigetext.
 */
function rapPartnerName(fallback) {
  const eigenes = rapEigenesUnternehmen();
  let kandidaten = [];
  if (typeof yamlData !== "undefined" && Array.isArray(yamlData)) {
    kandidaten = yamlData
      .map(function (eintrag) {
        return eintrag && eintrag.unternehmen;
      })
      .filter(function (u) {
        return u && u.name && u.name !== eigenes;
      });
  }
  if (!kandidaten.length) {
    return { wert: fallback, anzeige: fallback };
  }
  const u = rapZufallAus(kandidaten);
  const rechtsform = u.rechtsform ? " " + u.rechtsform : "";
  return { wert: u.name, anzeige: u.name + rechtsform };
}

/** Sucht ein Partnerunternehmen nach Namen und liefert Name und Anzeigetext mit Rechtsform. */
function rapPartnerAusYaml(name, fallbackAnzeige) {
  let eintrag = null;
  if (typeof yamlData !== "undefined" && Array.isArray(yamlData)) {
    eintrag = yamlData.find(function (e) {
      return e && e.unternehmen && e.unternehmen.name === name;
    });
  }
  if (!eintrag) {
    return { wert: name, anzeige: fallbackAnzeige || name };
  }
  const u = eintrag.unternehmen;
  const rechtsform = u.rechtsform ? " " + u.rechtsform : "";
  return { wert: u.name, anzeige: u.name + rechtsform };
}

/** Wählt zufällig einen Partner aus den Rechtsberatungs-Firmen aus. */
function rapPartnerRbk() {
  return rapZufallAus([
    rapPartnerAusYaml("Meininger und Partner", "Meininger und Partner"),
    rapPartnerAusYaml("RechtsSchutz", "RechtsSchutz GmbH"),
  ]);
}

/**
 * Erstellt aus einer Vorlagenkonfiguration ein vollständiges ARA-/PRA-Fallobjekt mit Buchung und Lösung.
 */
function rapErstelleFallObjekt(cfg) {
  const unternehmen = rapEigenesUnternehmen();
  const konto = kontoLabel(cfg.kontoNr);
  const rapKonto = cfg.typ === "ARA" ? RAP_ARA_KONTO : RAP_PRA_KONTO;
  const basisBetrag = rapRunde(cfg.basisBetrag);
  const bruttoBetrag = cfg.mitUst
    ? rapRunde(basisBetrag * (1 + RAP_UST_SATZ / 100))
    : basisBetrag;
  const zahlungsBetrag = bruttoBetrag;
  const abgrenzungsBetrag = rapRunde(
    (basisBetrag * cfg.abgrenzungsMonate) / cfg.totalMonate,
  );
  const sollKonto = cfg.typ === "ARA" ? rapKonto : konto;
  const habenKonto = cfg.typ === "ARA" ? konto : rapKonto;
  const jahr = new Date().getFullYear();

  const fall = {
    id: cfg.id,
    typ: cfg.typ,
    unternehmen: unternehmen,
    kontoNr: cfg.kontoNr,
    konto: konto,
    rapKonto: rapKonto,
    sollKonto: sollKonto,
    habenKonto: habenKonto,
    basisBetrag: basisBetrag,
    bruttoBetrag: bruttoBetrag,
    zahlungsBetrag: zahlungsBetrag,
    mitUst: !!cfg.mitUst,
    abgrenzungsBetrag: abgrenzungsBetrag,
    abgrenzungsMonate: cfg.abgrenzungsMonate,
    totalMonate: cfg.totalMonate,
    startAbs: cfg.startAbs,
    endAbs: cfg.endAbs,
    payment: {
      day: cfg.paymentDay,
      month: cfg.paymentMonth,
      monthName: rapMonatName(cfg.paymentMonth),
    },
    jahr: jahr,
    text: cfg.text,
    belege: cfg.belege.slice(),
    kontoauszugVorgang: cfg.kontoauszugVorgang,
    wertstellung:
      (cfg.typ === "ARA" ? "-" : "") + String(rapRunde(zahlungsBetrag)),
    email: cfg.email || null,
  };
  fall.zeitraumText = `${rapMonatName(fall.startAbs)} bis ${rapMonatName(fall.endAbs)}`;
  fall.buchung = {
    soll: [{ konto: sollKonto, betrag: abgrenzungsBetrag }],
    haben: [{ konto: habenKonto, betrag: abgrenzungsBetrag }],
  };
  fall.berechnung = {
    titel: "Abgrenzung",
    text: "Berechne den Betrag, der auf das nächste Jahr entfällt.",
    label: "Abgrenzungsbetrag",
    id: "abgrenzung",
    wert: abgrenzungsBetrag,
  };
  fall.buchungText = "Bilde den Buchungssatz zur vorbereitenden Abschlussbuchung am 31.12.";
  fall.loesungHtml = rapErstelleLoesungHtml(fall);
  fall.loesungText = rapErstelleLoesungText(fall);
  return fall;
}

/** Formatiert den Buchungssatz eines Falls als Text. */
function rapBuchungText(fall) {
  const buchung = fall.buchung || {};
  const soll = (buchung.soll || [])
    .map(function (p) {
      return `${p.konto} ${rapBetragText(p.betrag)}`;
    })
    .join(" / ");
  const haben = (buchung.haben || [])
    .map(function (p) {
      return `${p.konto} ${rapBetragText(p.betrag)}`;
    })
    .join(" / ");
  return `${soll} an ${haben}`;
}

/** Ermittelt die Punktzahl eines Falls aus Berechnung und Buchungszeilen. */
function rapFallPunkte(fall) {
  let punkte = fall && fall.berechnung ? 1 : 0;
  if (fall && fall.buchung) {
    punkte +=
      (fall.buchung.soll || []).length + (fall.buchung.haben || []).length;
  }
  return Math.max(1, punkte);
}

/**
 * Baut das graue Punkte-Tag für Aufgaben und Lösungen.
 *
 * @param {number} punkte Punktzahl.
 * @returns {string} HTML des Tags.
 */
function rapPunkteTag(punkte) {
  const n = Math.max(0, Number(punkte) || 0);
  return (
    '<span style="display:inline-block; padding:2px 10px; border-radius:12px; ' +
    "background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; " +
    'line-height:1.7; letter-spacing:0.02em; white-space:nowrap; margin-left:8px;">' +
    `${n} ${n === 1 ? "Punkt" : "Punkte"}</span>`
  );
}

/** Beschreibt die Punktvergabe eines Falls als Text. */
function rapPunkteBeschreibung(fall) {
  const teile = [];
  if (fall.berechnung) {
    teile.push(`1 Punkt für ${fall.berechnung.label}`);
  }
  const zeilen =
    (fall.buchung && fall.buchung.soll ? fall.buchung.soll.length : 0) +
    (fall.buchung && fall.buchung.haben ? fall.buchung.haben.length : 0);
  if (zeilen) {
    teile.push(
      `${zeilen} ${zeilen === 1 ? "Punkt" : "Punkte"} für den Buchungssatz (je 1 Punkt pro Buchungszeile)`,
    );
  }
  return teile.join(" + ");
}

/** Baut eine HTML-Tabelle für den Rechenweg eines Rückstellungsfalls. */
function rapRueckRechenwegHtml(zeilen) {
  const rows = zeilen
    .map(function (z) {
      const stil = z.trenn
        ? ' style="font-weight:700;border-top:1.5px solid #333;"'
        : "";
      return `<tr${stil}><td style="padding:2px 12px 2px 0;">${rapEscapeHtml(z.label)}</td><td style="padding:2px 0;text-align:right;white-space:nowrap;">${rapEscapeHtml(z.wert)}</td></tr>`;
    })
    .join("");
  return `<div class="rap-rueck-rechnung" style="margin:6px 0 10px;font-size:0.95rem;"><table style="border-collapse:collapse;"><tbody>${rows}</tbody></table></div>`;
}

/**
 * Erstellt ein Fallobjekt für einen Rückstellungsfall inklusive Buchungssatz und Lösungstext.
 */
function rapErstelleRueckFall(cfg) {
  const fall = {
    id: cfg.id,
    typ: "RUE",
    unternehmen: rapEigenesUnternehmen(),
    text: cfg.text,
    belege: (cfg.belege || []).slice(),
    buchung: {
      soll: cfg.soll || [],
      haben: cfg.haben || [],
    },
    berechnung: cfg.berechnung || null,
    loesungHtml: cfg.loesungHtml || "",
    email: cfg.email || null,
    belegArtikel: cfg.belegArtikel || "",
    rechnungArtikel: cfg.rechnungArtikel || "",
    rechnungNetto: cfg.rechnungNetto,
    kostenvoranschlagNetto: cfg.kostenvoranschlagNetto,
    kostenvoranschlagJahr: cfg.kostenvoranschlagJahr,
    buchungText: cfg.buchungText || "Bilde den Buchungssatz.",
  };
  fall.loesungText = "";
  let text = `${cfg.art || "Rückstellung"}\n`;
  if (fall.berechnung) {
    text += `${fall.berechnung.label}: ${rapBetragText(fall.berechnung.wert)}\n`;
  }
  if (cfg.rechenweg) text += `${cfg.rechenweg}\n`;
  text += `Buchungssatz: ${rapBuchungText(fall)}`;
  fall.loesungText = text;
  return fall;
}

// ============================================================================
// Vorlagen für ARA- und PRA-Fälle
// ============================================================================

const RAP_TEMPLATES = [
  {
    id: "kfzsteuer",
    typ: "ARA",
    kontoNr: "7030",
    belege: ["kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const perioden = [
        rapPeriode(10, 6),
        rapPeriode(9, 12),
        rapPeriode(11, 6),
        rapPeriode(8, 12),
        rapPeriode(9, 6),
        rapPeriode(10, 12),
      ];
      const periode = rapZufallAus(perioden);
      const monatsBetrag = rapZufallInt(35, 125);
      const betrag = monatsBetrag * periode.totalMonate;
      const paymentDay = rapZufallInt(2, 24);
      const paymentMonth = periode.startAbs - 1;
      const dauer =
        periode.totalMonate === 6
          ? "ein halbes Jahr"
          : periode.totalMonate === 12
            ? "ein Jahr"
            : `${periode.totalMonate} Monate`;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const text =
        `Bei ${unternehmen} wurde die Kfz-Steuer in Höhe von ${rapBetragText(betrag)} ab ${startName} für ${dauer} bereits am ${paymentDay}. ${payName} von der Bank per Lastschrift eingezogen. ` +
        rapSchlussSatz();
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Kfz-Steuer ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: null,
      });
    },
  },
  {
    id: "miete-ara",
    typ: "ARA",
    kontoNr: "6700",
    belege: ["email", "kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerName("Zellner GmbH");
      const perioden = [
        rapPeriode(7, 12),
        rapPeriode(8, 12),
        rapPeriode(9, 12),
        rapPeriode(10, 7),
        rapPeriode(10, 6),
        rapPeriode(8, 10),
        rapPeriode(11, 5),
      ];
      const periode = rapZufallAus(perioden);
      const monatsMiete = rapZufallInt(65, 160) * 10;
      const betrag = monatsMiete * periode.totalMonate;
      const paymentDay = rapZufallInt(1, 6);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const text =
        `${unternehmen} hat für die Monate ${startName} bis ${endName} des nächsten Jahres eine Lagerhallenmiete in Höhe von ${rapBetragText(rapRunde(betrag * (1 + RAP_UST_SATZ / 100)))} brutto bereits am ${paymentDay}. ${payName} überwiesen. ` +
        rapSchlussSatz();
      const emailText =
        `vereinbarungsgemäß haben wir für die Monate ${startName} bis ${endName} des nächsten Jahres eine Lagerhallenmiete in Höhe von ${rapBetragText(rapRunde(betrag * (1 + RAP_UST_SATZ / 100)))} brutto bereits am ${paymentDay}. ${payName} überwiesen.`;
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: true,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Lagerhallenmiete ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)} (brutto)`,
        email: {
          absender: unternehmen,
          empfaenger: partner.wert,
          betreff: "Lagerhallenmiete",
          text: emailText,
        },
      });
    },
  },
  {
    id: "abwasser",
    typ: "ARA",
    kontoNr: "6730",
    belege: ["kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const perioden = [
        rapPeriode(10, 4),
        rapPeriode(9, 5),
        rapPeriode(11, 5),
        rapPeriode(8, 6),
        rapPeriode(10, 6),
      ];
      const periode = rapZufallAus(perioden);
      const monatsBetrag = rapZufallInt(15, 80);
      const betrag = monatsBetrag * periode.totalMonate;
      const paymentDay = rapZufallInt(2, 25);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const text =
        `${unternehmen} hat die Abwassergebühr in Höhe von ${rapBetragText(betrag)} für den Zeitraum vom 1. ${startName} bis 31. ${endName} des nächsten Jahres bereits am ${paymentDay}. ${payName} per Überweisung beglichen. ` +
        rapSchlussSatz();
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Abwassergebühr ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: null,
      });
    },
  },
  {
    id: "gebaeudeversicherung",
    typ: "ARA",
    kontoNr: "6900",
    belege: ["email", "kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerName("Bayerische Versicherung AG");
      const perioden = [
        rapPeriode(8, 10),
        rapPeriode(7, 10),
        rapPeriode(8, 12),
        rapPeriode(9, 9),
        rapPeriode(7, 12),
      ];
      const periode = rapZufallAus(perioden);
      const monatsBetrag = rapZufallInt(150, 800);
      const betrag = monatsBetrag * periode.totalMonate;
      const paymentDay = rapZufallInt(1, 12);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const text =
        `${unternehmen} hat die Prämie der Gebäudeversicherung in Höhe von ${rapBetragText(betrag)} für die Monate ${startName} bis ${endName} des nächsten Jahres bereits am ${paymentDay}. ${payName} überwiesen. ` +
        rapSchlussSatz();
      const emailText =
        `vereinbarungsgemäß haben wir die Prämie der Gebäudeversicherung für die Monate ${startName} bis ${endName} des nächsten Jahres in Höhe von ${rapBetragText(betrag)} bereits am ${paymentDay}. ${payName} überwiesen.`;
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Gebäudeversicherung ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: {
          absender: unternehmen,
          empfaenger: partner.wert,
          betreff: "Gebäudeversicherung – Beitragsüberweisung",
          text: emailText,
        },
      });
    },
  },
  {
    id: "leasing",
    typ: "ARA",
    kontoNr: "6710",
    belege: ["kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const periode = rapPeriode(13, rapZufallAus([3, 6]));
      const monatsRate = rapZufallInt(45, 120) * 10;
      const betrag = monatsRate * periode.totalMonate;
      const paymentDay = rapZufallInt(1, 20);
      const paymentMonth = 12;
      const zeitraumPhrase =
        periode.totalMonate === 3
          ? "das erste Quartal des nächsten Jahres"
          : "das erste Halbjahr des nächsten Jahres";
      const text =
        `Bereits am ${paymentDay}. Dezember wurde die Leasingrate für eine Computeranlage in Höhe von ${rapBetragText(betrag)} netto für ${zeitraumPhrase} überwiesen. ` +
        rapSchlussSatz();
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Leasingrate Computer ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: null,
      });
    },
  },
  {
    id: "kgv",
    typ: "ARA",
    kontoNr: "6750",
    belege: ["kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const periode = rapPeriode(13, rapZufallAus([6, 12]));
      const betrag = rapZufallInt(10, 30) * periode.totalMonate;
      const paymentDay = rapZufallInt(3, 22);
      const paymentMonth = 12;
      const zeitraumPhrase =
        periode.totalMonate === 6
          ? "das erste Halbjahr des nächsten Jahres"
          : "das nächste Jahr";
      const text =
        `Bei ${unternehmen} wurden die Kontoführungsgebühren in Höhe von ${rapBetragText(betrag)} für ${zeitraumPhrase} bereits am ${paymentDay}. Dezember von der Bank eingezogen. ` +
        rapSchlussSatz();
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Kontoführungsgebühren ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: null,
      });
    },
  },
  {
    id: "miete-pra",
    typ: "PRA",
    kontoNr: "5400",
    belege: ["email", "kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerName("Mayer KG");
      const perioden = [
        rapPeriode(10, 7),
        rapPeriode(9, 7),
        rapPeriode(7, 12),
        rapPeriode(8, 12),
        rapPeriode(11, 5),
        rapPeriode(10, 6),
      ];
      const periode = rapZufallAus(perioden);
      const monatsMiete = rapZufallInt(65, 160) * 10;
      const betrag = monatsMiete * periode.totalMonate;
      const paymentDay = rapZufallInt(1, 6);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const brutto = rapRunde(betrag * (1 + RAP_UST_SATZ / 100));
      const text =
        `${unternehmen} hat bereits am ${paymentDay}. ${payName} die Miete in Höhe von ${rapBetragText(brutto)} brutto für eine Lagerhalle für die Monate ${startName} bis ${endName} des nächsten Jahres per Überweisung erhalten. ` +
        rapSchlussSatz();
      const emailText =
        `vereinbarungsgemäß haben wir die Miete für die Monate ${startName} bis ${endName} des nächsten Jahres in Höhe von ${rapBetragText(brutto)} brutto bereits am ${paymentDay}. ${payName} auf Ihr Konto überwiesen.`;
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: true,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Miete Lagerhalle ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)} (brutto)`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: `Miete ${startName} bis ${endName}`,
          text: emailText,
        },
      });
    },
  },
  {
    id: "garagenmiete",
    typ: "PRA",
    kontoNr: "5400",
    belege: ["email", "kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerName("Mayer KG");
      const perioden = [
        rapPeriode(10, 7),
        rapPeriode(9, 7),
        rapPeriode(7, 12),
        rapPeriode(8, 12),
        rapPeriode(11, 5),
        rapPeriode(10, 6),
      ];
      const periode = rapZufallAus(perioden);
      const monatsMiete = rapZufallInt(8, 45) * 10;
      const betrag = monatsMiete * periode.totalMonate;
      const paymentDay = rapZufallInt(1, 6);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const brutto = rapRunde(betrag * (1 + RAP_UST_SATZ / 100));
      const text =
        `${unternehmen} hat bereits am ${paymentDay}. ${payName} eine Garagenmiete in Höhe von ${rapBetragText(brutto)} brutto für die Monate ${startName} bis ${endName} des nächsten Jahres per Überweisung erhalten. ` +
        rapSchlussSatz();
      const emailText =
        `vereinbarungsgemäß haben wir die Garagenmiete für die Monate ${startName} bis ${endName} des nächsten Jahres in Höhe von ${rapBetragText(brutto)} brutto bereits am ${paymentDay}. ${payName} auf Ihr Konto überwiesen.`;
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: true,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Garagenmiete ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)} (brutto)`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: `Garagenmiete ${startName} bis ${endName}`,
          text: emailText,
        },
      });
    },
  },
  {
    id: "zinsen-pra",
    typ: "PRA",
    kontoNr: "5710",
    belege: ["kontoauszug"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const perioden = [
        rapPeriode(7, 9),
        rapPeriode(8, 7),
        rapPeriode(10, 7),
        rapPeriode(9, 9),
        rapPeriode(11, 5),
        rapPeriode(7, 12),
      ];
      const periode = rapZufallAus(perioden);
      const monatsZins = rapZufallInt(10, 60);
      const betrag = monatsZins * periode.totalMonate;
      const paymentDay = rapZufallInt(2, 28);
      const paymentMonth = periode.startAbs - 1;
      const startName = rapMonatName(periode.startAbs);
      const endName = rapMonatName(periode.endAbs);
      const payName = rapMonatName(paymentMonth);
      const text =
        `${unternehmen} hat die Zinsen in Höhe von ${rapBetragText(betrag)} für ein gewährtes Darlehen für die Monate ${startName} bis ${endName} des nächsten Jahres vereinbarungsgemäß bereits am ${paymentDay}. ${payName} im Voraus erhalten. ` +
        rapSchlussSatz();
      return rapErstelleFallObjekt({
        id: this.id,
        typ: this.typ,
        kontoNr: this.kontoNr,
        basisBetrag: betrag,
        abgrenzungsMonate: periode.abgrenzungsMonate,
        totalMonate: periode.totalMonate,
        startAbs: periode.startAbs,
        endAbs: periode.endAbs,
        mitUst: false,
        paymentDay: paymentDay,
        paymentMonth: paymentMonth,
        text: text,
        belege: this.belege,
        kontoauszugVorgang: `Zinsertrag für Darlehen ${rapMonatSpanneKurz(periode.startAbs, periode.endAbs)}`,
        email: null,
      });
    },
  },
  {
    id: "rueck-prozess-bilden",
    typ: "RUE",
    belege: ["email", "kostenvoranschlag_anwalt"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerRbk();
      const netto = rapZufallInt(25, 90) * 100;
      const brutto = rapRunde(netto * (1 + RAP_UST_SATZ / 100));
      const text =
        `${unternehmen} erwartet aus einem am 31.12. noch nicht abgeschlossenen Gewährleistungsprozess Prozess- und Anwaltskosten in Höhe von ${rapBetragText(brutto)} brutto. Bilde den Buchungssatz zum Bilanzstichtag.`;
      const emailText =
        `für den laufenden Gewährleistungsprozess schätzen wir die Prozess- und Anwaltskosten auf ${rapBetragText(brutto)} brutto.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung für Prozess- und Anwaltskosten (Bildung)",
        text: text,
        belege: this.belege,
        berechnung: {
          titel: "Berechnung",
          text: "Berechne die Rückstellung (netto).",
          label: "Rückstellung (netto)",
          id: "rueckstellung",
          wert: netto,
        },
        soll: [{ konto: kontoLabel("6770"), betrag: netto }],
        haben: [{ konto: kontoLabel("3900"), betrag: netto }],
        loesungHtml: `<div class="rap-netto" style="margin:0 0 8px;font-size:0.92em;color:#555;line-height:1.5;">Nettobetrag: ${rapBetragText(brutto)} : 1,19 = ${rapBetragText(netto)}</div>`,
        rechenweg: `Nettobetrag: ${rapBetragText(brutto)} : 1,19 = ${rapBetragText(netto)}`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: "Kostenschätzung Prozess- und Anwaltskosten",
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-prozess-mehrkosten",
    typ: "RUE",
    belege: ["email", "rechnung_anwalt"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerRbk();
      const provision = rapZufallInt(20, 70) * 100;
      const mehr = rapZufallInt(3, 25) * 100;
      const netto = provision + mehr;
      const brutto = rapRunde(netto * (1 + RAP_UST_SATZ / 100));
      const ust = rapRunde(brutto - netto);
      const text =
        `${unternehmen} hatte am 31. Dezember des letzten Jahres für einen Rechtsstreit mit einem Lieferanten eine Rückstellung in Höhe von ${rapBetragText(provision)} gebildet. Anfang Januar verliert ${unternehmen} den Prozess. Die Rechnung über ${rapBetragText(netto)} netto für Prozess- und Anwaltskosten geht ein. Bilde den Buchungssatz.`;
      const emailText =
        `für unsere anwaltliche Vertretung im Rechtsstreit stellen wir Ihnen ${rapBetragText(netto)} netto (${rapBetragText(brutto)} brutto) in Rechnung. Die Kosten sind um ${rapBetragText(mehr)} netto höher ausgefallen als ursprünglich geschätzt.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung – Inanspruchnahme mit periodenfremdem Aufwand",
        text: text,
        belege: this.belege,
        rechnungArtikel: "Prozess- und Anwaltskosten",
        rechnungNetto: netto,
        berechnung: {
          titel: "Berechnung",
          text: "Berechne den periodenfremden Aufwand.",
          label: "Periodenfremder Aufwand",
          id: "periodenfremd",
          wert: mehr,
        },
        soll: [
          { konto: kontoLabel("3900"), betrag: provision },
          { konto: kontoLabel("2600"), betrag: ust },
          { konto: kontoLabel("6990"), betrag: mehr },
        ],
        haben: [{ konto: kontoLabel("4400"), betrag: brutto }],
        loesungHtml:
          rapRueckRechenwegHtml([
            { label: "Rückstellung", wert: rapBetragText(provision) },
            { label: "- Aufwand, netto", wert: rapBetragText(netto) },
            {
              label: "Periodenfremder Aufwand",
              wert: rapBetragText(mehr),
              trenn: true,
            },
          ]) +
          `<div class="rap-netto" style="margin:0 0 8px;font-size:0.92em;color:#555;line-height:1.5;">Nettobetrag der Rechnung: ${rapBetragText(netto)}; Vorsteuer: ${rapBetragText(ust)}; brutto: ${rapBetragText(brutto)}</div>`,
        rechenweg: `Rückstellung ${rapBetragText(provision)}; Aufwand netto ${rapBetragText(netto)}; Periodenfremder Aufwand ${rapBetragText(mehr)}; Vorsteuer ${rapBetragText(ust)}; Rechnungsbetrag brutto ${rapBetragText(brutto)}`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: "Rechnung Prozess- und Anwaltskosten",
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-prozess-gleich",
    typ: "RUE",
    belege: ["kostenvoranschlag_anwalt", "email", "rechnung_anwalt"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerRbk();
      const provision = rapZufallInt(20, 80) * 100;
      const netto = provision;
      const brutto = rapRunde(netto * (1 + RAP_UST_SATZ / 100));
      const ust = rapRunde(brutto - netto);
      const text =
        `${unternehmen} hatte am 31. Dezember des letzten Jahres für einen Rechtsstreit eine Rückstellung in Höhe von ${rapBetragText(provision)} gebildet. Anfang Januar verliert ${unternehmen} den Prozess. Die Rechnung für Prozess- und Anwaltskosten über ${rapBetragText(brutto)} brutto geht ein. Bilde den Buchungssatz.`;
      const emailText =
        `für unsere anwaltliche Vertretung im Rechtsstreit stellen wir Ihnen ${rapBetragText(brutto)} brutto (netto ${rapBetragText(netto)}) in Rechnung. Die Kosten entsprechen unserer ursprünglichen Kostenschätzung.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung – Inanspruchnahme in Höhe der Rückstellung",
        text: text,
        belege: this.belege,
        kostenvoranschlagNetto: provision,
        kostenvoranschlagJahr: new Date().getFullYear() - 1,
        rechnungArtikel: "Prozess- und Anwaltskosten",
        rechnungNetto: netto,
        berechnung: {
          titel: "Berechnung",
          text: "Berechne die Vorsteuer.",
          label: "Vorsteuer",
          id: "vorsteuer",
          wert: ust,
        },
        soll: [
          { konto: kontoLabel("3900"), betrag: provision },
          { konto: kontoLabel("2600"), betrag: ust },
        ],
        haben: [{ konto: kontoLabel("4400"), betrag: brutto }],
        loesungHtml: `<div class="rap-netto" style="margin:0 0 8px;font-size:0.92em;color:#555;line-height:1.5;">Nettobetrag: ${rapBetragText(brutto)} : 1,19 = ${rapBetragText(netto)} (entspricht der Rückstellung); Vorsteuer: ${rapBetragText(brutto)} - ${rapBetragText(netto)} = ${rapBetragText(ust)}</div>`,
        rechenweg: `Nettobetrag: ${rapBetragText(brutto)} : 1,19 = ${rapBetragText(netto)} (entspricht der Rückstellung); Vorsteuer: ${rapBetragText(brutto)} - ${rapBetragText(netto)} = ${rapBetragText(ust)}`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: "Rechnung Prozess- und Anwaltskosten",
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-prozess-netto",
    typ: "RUE",
    belege: ["email", "kostenvoranschlag_anwalt"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerRbk();
      const netto = rapZufallInt(15, 60) * 100;
      const text =
        `${unternehmen} befindet sich zum 31.12. in einem schwebenden Gerichtsverfahren gegen einen Kunden. Die voraussichtlichen Prozess- und Anwaltskosten werden auf ${rapBetragText(netto)} netto geschätzt. Bilde den Buchungssatz zum Bilanzstichtag.`;
      const emailText =
        `für das schwebende Gerichtsverfahren schätzen wir die Prozess- und Anwaltskosten auf ${rapBetragText(netto)} netto.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung für Prozess- und Anwaltskosten (Bildung, netto)",
        text: text,
        belege: this.belege,
        kostenvoranschlagNetto: netto,
        soll: [{ konto: kontoLabel("6770"), betrag: netto }],
        haben: [{ konto: kontoLabel("3900"), betrag: netto }],
        loesungHtml: "",
        rechenweg: `Rückstellung: ${rapBetragText(netto)} netto`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: "Kostenschätzung Prozess- und Anwaltskosten",
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-prozess-gewonnen",
    typ: "RUE",
    belege: ["email"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const partner = rapPartnerRbk();
      const provision = rapZufallInt(20, 80) * 100;
      const text =
        `${unternehmen} hatte am 31. Dezember des letzten Jahres für einen Rechtsstreit mit einem Lieferanten eine Rückstellung in Höhe von ${rapBetragText(provision)} gebildet. Im Januar wird das Gerichtsverfahren zu unseren Gunsten abgeschlossen; es entstehen keine Prozess- oder Anwaltskosten. Bilde den Buchungssatz.`;
      const emailText =
        `das Gerichtsverfahren wurde zu Ihren Gunsten abgeschlossen. Es entstehen keine Prozess- oder Anwaltskosten. Die ursprünglich veranschlagten Kosten in Höhe von ${rapBetragText(provision)} sind nicht angefallen.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung – Auflösung",
        text: text,
        belege: this.belege,
        soll: [{ konto: kontoLabel("3900"), betrag: provision }],
        haben: [{ konto: kontoLabel("5490"), betrag: provision }],
        loesungHtml: "",
        rechenweg: `Rückstellung: ${rapBetragText(provision)}; keine Prozess- oder Anwaltskosten`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: "Mitteilung Abschluss Rechtsstreit",
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-instandhaltung-bilden",
    typ: "RUE",
    belege: ["email", "kostenvoranschlag"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const objekt = rapZufallAus(RAP_INSTANDHALTUNG_OBJEKTE);
      const partner = rapPartnerAusYaml(
        objekt.fahrzeug ? "AutoLog Service" : "BauMeister",
        objekt.fahrzeug ? "AutoLog Service GmbH" : "BauMeister KG",
      );
      const betrag = rapZufallInt(4, 20) * 100;
      const text =
        `Am 20. Dezember wurde ${objekt.praeposition} ${objekt.name} von ${unternehmen} ein Defekt festgestellt. Aufgrund der Feiertage kann die Reparatur erst im nächsten Jahr erfolgen. Der Kostenvoranschlag beläuft sich auf ${rapBetragText(betrag)} netto. Bilde den Buchungssatz zum Bilanzstichtag.`;
      const emailText = `für die Reparatur ${objekt.genitiv} veranschlagen wir ${rapBetragText(betrag)} netto.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Rückstellung für unterlassene Instandhaltung (Bildung)",
        text: text,
        belege: this.belege,
        belegArtikel: `Reparatur ${objekt.name}`,
        berechnung: {
          titel: "Berechnung",
          text: "Berechne die Rückstellung.",
          label: "Rückstellung (netto)",
          id: "rueckstellung",
          wert: betrag,
        },
        soll: [{ konto: kontoLabel("6160"), betrag: betrag }],
        haben: [{ konto: kontoLabel("3900"), betrag: betrag }],
        loesungHtml: "",
        rechenweg: `Rückstellung: ${rapBetragText(betrag)} netto`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: `Kostenvoranschlag Reparatur ${objekt.name}`,
          text: emailText,
        },
      });
    },
  },
  {
    id: "rueck-instandhaltung-abrechnung",
    typ: "RUE",
    belege: ["kostenvoranschlag", "email", "rechnung"],
    erstelle: function () {
      const unternehmen = rapEigenesUnternehmen();
      const objekt = rapZufallAus(RAP_INSTANDHALTUNG_OBJEKTE);
      const partner = rapPartnerAusYaml(
        objekt.fahrzeug ? "AutoLog Service" : "BauMeister",
        objekt.fahrzeug ? "AutoLog Service GmbH" : "BauMeister KG",
      );
      const provision = rapZufallInt(5, 20) * 100;
      const faktoren = [0.5, 0.6, 0.7, 0.75, 0.8, 0.85];
      let netto = Math.round((provision * rapZufallAus(faktoren)) / 10) * 10;
      if (netto >= provision) netto = provision - 50;
      const brutto = rapRunde(netto * (1 + RAP_UST_SATZ / 100));
      const ust = rapRunde(brutto - netto);
      const diff = rapRunde(provision - netto);
      const text =
        `Anfang Januar ist die Reparatur ${objekt.genitiv} abgeschlossen. Für diese Reparatur wurde im Vorjahr eine Rückstellung in Höhe von ${rapBetragText(provision)} netto gebildet. Die Rechnung über ${rapBetragText(brutto)} brutto geht ein. Bilde den Buchungssatz.`;
      const emailText =
        `die Reparatur ${objekt.genitiv} ist abgeschlossen. Wir stellen Ihnen ${rapBetragText(brutto)} brutto (${rapBetragText(netto)} netto) in Rechnung. Die Reparatur ist um ${rapBetragText(diff)} netto günstiger ausgefallen als im Kostenvoranschlag veranschlagt.`;
      return rapErstelleRueckFall({
        id: this.id,
        art: "Instandhaltung – Abrechnung mit periodenfremdem Ertrag",
        text: text,
        belege: this.belege,
        belegArtikel: `Reparatur ${objekt.name}`,
        rechnungArtikel: `Reparatur ${objekt.name}`,
        rechnungNetto: netto,
        kostenvoranschlagNetto: provision,
        kostenvoranschlagJahr: new Date().getFullYear() - 1,
        berechnung: {
          titel: "Berechnung",
          text: "Berechne den periodenfremden Ertrag.",
          label: "Periodenfremder Ertrag",
          id: "periodenfremd",
          wert: diff,
        },
        soll: [
          { konto: kontoLabel("3900"), betrag: provision },
          { konto: kontoLabel("2600"), betrag: ust },
        ],
        haben: [
          { konto: kontoLabel("4400"), betrag: brutto },
          { konto: kontoLabel("5490"), betrag: diff },
        ],
        loesungHtml:
          `<div class="rap-netto" style="margin:0 0 8px;font-size:0.92em;color:#555;line-height:1.5;">Nettobetrag: ${rapBetragText(brutto)} : 1,19 = ${rapBetragText(netto)}; Vorsteuer: ${rapBetragText(brutto)} - ${rapBetragText(netto)} = ${rapBetragText(ust)}</div>` +
          rapRueckRechenwegHtml([
            { label: "Rückstellung", wert: rapBetragText(provision) },
            { label: "- Aufwand, netto", wert: rapBetragText(netto) },
            {
              label: "Periodenfremder Ertrag",
              wert: rapBetragText(diff),
              trenn: true,
            },
          ]),
        rechenweg: `Rückstellung ${rapBetragText(provision)}; Aufwand netto ${rapBetragText(netto)}; Periodenfremder Ertrag ${rapBetragText(diff)}; Vorsteuer ${rapBetragText(ust)}; Rechnung brutto ${rapBetragText(brutto)}`,
        email: {
          absender: partner.wert,
          empfaenger: unternehmen,
          betreff: `Rechnung Reparatur ${objekt.name}`,
          text: emailText,
        },
      });
    },
  },
];

// ============================================================================
// Zeitstrahl, Nebenrechnung und Lösung
// ============================================================================

/** Erzeugt ein SVG-Zeitstrahl-Diagramm für einen ARA-/PRA-Fall. */
function rapErstelleZeitstrahlSvg(fall) {
  const paymentAbs = fall.payment.month;
  const axisStart = Math.max(
    1,
    Math.min(paymentAbs, fall.startAbs > 12 ? 12 : fall.startAbs) - 1,
  );
  let axisEnd = Math.min(24, Math.max(fall.endAbs + 1, 14));
  if (axisEnd < 13) axisEnd = 13;
  const anzahlMonate = axisEnd - axisStart + 1;
  const width = Math.max(820, anzahlMonate * 58 + 72);
  const height = 142;
  const marginX = 36;
  const cellW = (width - 2 * marginX) / anzahlMonate;
  /** Rechnet eine absolute Monatszahl in eine X-Koordinate im Zeitstrahl um. */
  const x = function (absMonat) {
    return marginX + (absMonat - axisStart) * cellW;
  };
  const axisY = 58;
  const teile = [];

  teile.push(
    `<rect x="0" y="0" width="${width}" height="${height}" rx="10" fill="#ffffff" stroke="#d8dde3"/>`,
  );

  for (let m = axisStart; m <= axisEnd; m++) {
    const x0 = x(m);
    teile.push(
      `<line x1="${x0.toFixed(1)}" y1="44" x2="${x0.toFixed(1)}" y2="78" stroke="#333333" stroke-width="1"/>`,
    );
    teile.push(
      `<text x="${(x0 + cellW / 2).toFixed(1)}" y="34" text-anchor="middle" font-size="13" fill="#222222">${rapMonatKurz(m)}</text>`,
    );
  }
  const xEnd = x(axisEnd + 1);
  teile.push(
    `<line x1="${xEnd.toFixed(1)}" y1="44" x2="${xEnd.toFixed(1)}" y2="78" stroke="#333333" stroke-width="1"/>`,
  );
  teile.push(
    `<line x1="${marginX}" y1="${axisY}" x2="${xEnd.toFixed(1)}" y2="${axisY}" stroke="#333333" stroke-width="1"/>`,
  );

  const barX1 = x(fall.startAbs) + 1.5;
  const barX2 = x(fall.endAbs + 1) - 1.5;
  teile.push(
    `<rect x="${barX1.toFixed(1)}" y="${axisY}" width="${Math.max(2, barX2 - barX1).toFixed(1)}" height="13" rx="2" fill="#c62828"/>`,
  );

  if (fall.abgrenzungsMonate > 0) {
    const defX1 = x(13) + 1.5;
    const defX2 = barX2;
    teile.push(
      `<rect x="${defX1.toFixed(1)}" y="${axisY + 15}" width="${Math.max(2, defX2 - defX1).toFixed(1)}" height="13" rx="2" fill="#1565c0"/>`,
    );
    const xMitte = (defX1 + defX2) / 2;
    const spanne = rapMonatSpanneKurz(13, fall.endAbs);
    teile.push(
      `<text x="${xMitte.toFixed(1)}" y="106" text-anchor="middle" font-size="13" fill="#1565c0">Abgrenzen: ${spanne}</text>`,
    );
  }

  const xCut = x(13);
  teile.push(
    `<line x1="${xCut.toFixed(1)}" y1="18" x2="${xCut.toFixed(1)}" y2="96" stroke="#111111" stroke-width="2"/>`,
  );
  teile.push(
    `<text x="${xCut.toFixed(1)}" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="#111111">31.12.</text>`,
  );

  const payX =
    x(paymentAbs) +
    Math.min(0.9, Math.max(0.1, fall.payment.day / 30)) * cellW;
  teile.push(
    `<line x1="${payX.toFixed(1)}" y1="48" x2="${payX.toFixed(1)}" y2="96" stroke="#333333" stroke-width="1.5"/>`,
  );
  teile.push(
    `<circle cx="${payX.toFixed(1)}" cy="96" r="2.5" fill="#333333"/>`,
  );
  const labelX = Math.min(
    width - marginX - 56,
    Math.max(marginX + 56, payX),
  );
  teile.push(
    `<text x="${labelX.toFixed(1)}" y="124" text-anchor="middle" font-size="13" fill="#333333">${fall.payment.day}.${String(fall.payment.month).padStart(2, "0")}. Zahlung</text>`,
  );

  const titel = `Zeitstrahl Rechnungsabgrenzung: Zahlung am ${fall.payment.day}. ${fall.payment.monthName}, Zeitraum ${fall.zeitraumText}, Abgrenzung ${rapMonatSpanneKurz(13, fall.endAbs)}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Zeitstrahl zur Rechnungsabgrenzung" style="max-width:100%;height:auto;display:block;font-family:Arial,Helvetica,sans-serif;">` +
    `<title>${rapEscapeHtml(titel)}</title>` +
    teile.join("") +
    `</svg>`
  );
}

/** Baut die HTML-Lösungsdarstellung mit Zeitstrahl, Nettobetrag und Abgrenzungsrechnung. */
function rapErstelleLoesungHtml(fall) {
  const svg = rapErstelleZeitstrahlSvg(fall);
  const nettoZeile = fall.mitUst
    ? `<div class="rap-netto" style="margin:0 0 8px;font-size:0.92em;color:#555;line-height:1.5;">Nettobetrag: ${rapBetragText(fall.bruttoBetrag)} : ${(1 + RAP_UST_SATZ / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} = ${rapBetragText(fall.basisBetrag)}</div>`
    : "";
  const rechnung =
    `<div class="rap-rechnung" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 12px;font-size:15px;">` +
    `<span>Abgrenzung:</span>` +
    `<span class="rap-bruch" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;">` +
    `<span class="rap-zaehler" style="border-bottom:1.5px solid #333;padding:0 8px 2px;white-space:nowrap;">${rapBetragText(fall.basisBetrag)} · ${fall.abgrenzungsMonate}</span>` +
    `<span class="rap-nenner" style="padding:2px 8px 0;white-space:nowrap;">${fall.totalMonate}</span>` +
    `</span>` +
    `<span>= ${rapBetragText(fall.abgrenzungsBetrag)}</span>` +
    `</div>`;
  return `<div class="rap-zeitstrahl" style="margin:8px 0 10px;">${svg}</div>${nettoZeile}${rechnung}`;
}

/** Erstellt die textuelle Lösung eines ARA-/PRA-Falls. */
function rapErstelleLoesungText(fall) {
  let text =
    `Art: ${fall.typ === "ARA" ? "Aktive Rechnungsabgrenzung (ARA)" : "Passive Rechnungsabgrenzung (PRA)"}\n` +
    `Zeitraum: ${rapMonatName(fall.startAbs)} bis ${rapMonatName(fall.endAbs)} (${fall.totalMonate} Monate), Zahlung am ${fall.payment.day}. ${fall.payment.monthName}\n`;
  if (fall.mitUst) {
    text += `Nettobetrag: ${rapBetragText(fall.bruttoBetrag)} : ${(1 + RAP_UST_SATZ / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} = ${rapBetragText(fall.basisBetrag)}\n`;
  }
  text += `Abgrenzung: ${rapBetragText(fall.basisBetrag)} · ${fall.abgrenzungsMonate} / ${fall.totalMonate} = ${rapBetragText(fall.abgrenzungsBetrag)}\n`;
  text += `Buchungssatz: ${fall.sollKonto} ${rapBetragText(fall.abgrenzungsBetrag)} an ${fall.habenKonto} ${rapBetragText(fall.abgrenzungsBetrag)}`;
  return text;
}

/** Baut die HTML-Tabelle für den Buchungssatz eines Falls. */
function rapBuchungHtml(fall) {
  const buchung = fall.buchung || {
    soll: [{ konto: fall.sollKonto, betrag: fall.abgrenzungsBetrag }],
    haben: [{ konto: fall.habenKonto, betrag: fall.abgrenzungsBetrag }],
  };
  const soll = Array.isArray(buchung.soll) ? buchung.soll : [];
  const haben = Array.isArray(buchung.haben) ? buchung.haben : [];
  const zeilen = Math.max(1, soll.length, haben.length);
  const zelle = "border-width:0;white-space:nowrap;padding:3px 10px;";
  let rows = "";
  for (let i = 0; i < zeilen; i++) {
    const s = soll[i];
    const h = haben[i];
    rows +=
      `<tr>` +
      `<td style="${zelle}text-align:left">${s ? rapEscapeHtml(s.konto) : ""}</td>` +
      `<td style="${zelle}text-align:right">${s ? rapBetragText(s.betrag) : ""}</td>` +
      `<td style="${zelle}text-align:center;width:60px">${i === 0 ? "an" : ""}</td>` +
      `<td style="${zelle}text-align:left">${h ? rapEscapeHtml(h.konto) : ""}</td>` +
      `<td style="${zelle}text-align:right">${h ? rapBetragText(h.betrag) : ""}</td>` +
      `</tr>`;
  }
  return (
    `<div style="overflow-x:auto;margin:0 0 10px;">` +
    `<table style="border-collapse:collapse;border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:600px;max-width:100%;margin:0 0 6px;">` +
    `<tbody>${rows}</tbody></table></div>`
  );
}

// ============================================================================
// Belege (E-Mail und Kontoauszug)
// ============================================================================

/** Kürzt einen Kontoauszugsvorgang auf höchstens 45 Zeichen. */
function rapKontoauszugVorgang(text) {
  const wert = String(text || "").trim();
  if (wert.length <= 45) return wert;
  return wert.slice(0, 44).trimEnd() + "…";
}

/** Baut die URL für Kontoauszug oder E-Mail-Beleg aus den Falldaten. */
function rapBelegUrl(fall, art) {
  const params = new URLSearchParams();
  if (art === "kontoauszug") {
    params.set("beleg", "kontoauszug");
    params.set("vorlage", "kontoauszug3.svg");
    params.set("kontoinhaber", fall.unternehmen);
    params.set("vorgang1", rapKontoauszugVorgang(fall.kontoauszugVorgang));
    params.set("wertstellung1", fall.wertstellung);
    params.set("tag", String(fall.payment.day).padStart(2, "0"));
    params.set("monat", String(fall.payment.month).padStart(2, "0"));
    params.set("jahr", String(fall.jahr));
  } else if (art === "email" && fall.email) {
    params.set("beleg", "email");
    params.set("vorlage", "mail3.html");
    if (fall.email.absender) params.set("absender", fall.email.absender);
    if (fall.email.empfaenger)
      params.set("empfaenger", fall.email.empfaenger);
    params.set("betreff", fall.email.betreff);
    params.set("text", fall.email.text);
  }
  return "belege.html?" + params.toString();
}

/** Baut die URL für einen Kostenvoranschlag zu einem Fall. */
function rapKostenvoranschlagUrl(fall) {
  const params = new URLSearchParams();
  const netto =
    fall.kostenvoranschlagNetto !== undefined
      ? fall.kostenvoranschlagNetto
      : fall.berechnung
        ? fall.berechnung.wert
        : 0;
  const lieferer =
    fall.email && fall.email.absender ? fall.email.absender : "";
  const kunde =
    fall.email && fall.email.empfaenger
      ? fall.email.empfaenger
      : fall.unternehmen;
  params.set("beleg", "rechnung");
  params.set("vorlage", "kostenvoranschlag.svg");
  params.set("artikel1", fall.belegArtikel || "Reparatur Kreissäge");
  params.set("menge1", "1");
  params.set("einheit1", "Stk.");
  params.set("einzelpreis1", String(rapRunde(netto)));
  params.set("rabatt", "0");
  params.set("bezugskosten", "0");
  params.set("umsatzsteuer", String(RAP_UST_SATZ));
  params.set("zahlungsziel", "0");
  params.set("skonto", "0");
  params.set("skontofrist", "0");
  if (lieferer) params.set("lieferer", lieferer);
  if (kunde) params.set("kunde", kunde);
  params.set("tag", "20");
  params.set("monat", "12");
  params.set(
    "jahr",
    String(fall.kostenvoranschlagJahr || new Date().getFullYear()),
  );
  return "belege.html?" + params.toString();
}

/** Baut die URL für eine Kostenschätzung einer Anwaltskanzlei zu einem Fall. */
function rapKostenvoranschlagAnwaltUrl(fall) {
  const params = new URLSearchParams();
  const netto =
    fall.kostenvoranschlagNetto !== undefined
      ? fall.kostenvoranschlagNetto
      : fall.berechnung
        ? fall.berechnung.wert
        : 0;
  const lieferer =
    fall.email && fall.email.absender ? fall.email.absender : "";
  const kunde =
    fall.email && fall.email.empfaenger
      ? fall.email.empfaenger
      : fall.unternehmen;
  params.set("beleg", "rechnung");
  params.set("vorlage", "kostenvoranschlag_anwalt.svg");
  params.set("artikel1", "Prozess- und Anwaltskosten");
  params.set("menge1", "1");
  params.set("einheit1", "Stk.");
  params.set("einzelpreis1", String(rapRunde(netto)));
  params.set("rabatt", "0");
  params.set("bezugskosten", "0");
  params.set("umsatzsteuer", String(RAP_UST_SATZ));
  params.set("zahlungsziel", "0");
  params.set("skonto", "0");
  params.set("skontofrist", "0");
  if (lieferer) params.set("lieferer", lieferer);
  if (kunde) params.set("kunde", kunde);
  params.set("tag", "20");
  params.set("monat", "12");
  params.set(
    "jahr",
    String(
      fall.kostenvoranschlagJahr !== undefined
        ? fall.kostenvoranschlagJahr
        : new Date().getFullYear(),
    ),
  );
  return "belege.html?" + params.toString();
}

/** Baut die URL für eine Rechnung zu einem Fall. */
function rapRechnungUrl(fall) {
  const params = new URLSearchParams();
  const netto =
    fall.rechnungNetto !== undefined
      ? fall.rechnungNetto
      : fall.berechnung
        ? fall.berechnung.wert
        : 0;
  const lieferer =
    fall.email && fall.email.absender ? fall.email.absender : "";
  const kunde =
    fall.email && fall.email.empfaenger
      ? fall.email.empfaenger
      : fall.unternehmen;
  params.set("beleg", "rechnung");
  params.set("vorlage", "template7.svg");
  params.set("artikel1", fall.rechnungArtikel || "Reparatur");
  params.set("menge1", "1");
  params.set("einheit1", "Stk.");
  params.set("einzelpreis1", String(rapRunde(netto)));
  params.set("umsatzsteuer", String(RAP_UST_SATZ));
  if (lieferer) params.set("lieferer", lieferer);
  if (kunde) params.set("kunde", kunde);
  params.set("tag", "05");
  params.set("monat", "01");
  params.set("jahr", String(new Date().getFullYear()));
  return "belege.html?" + params.toString();
}

/** Baut die URL für eine Anwaltsrechnung zu einem Fall. */
function rapRechnungAnwaltUrl(fall) {
  const params = new URLSearchParams();
  const netto =
    fall.rechnungNetto !== undefined
      ? fall.rechnungNetto
      : fall.berechnung
        ? fall.berechnung.wert
        : 0;
  const lieferer =
    fall.email && fall.email.absender ? fall.email.absender : "";
  const kunde =
    fall.email && fall.email.empfaenger
      ? fall.email.empfaenger
      : fall.unternehmen;
  params.set("beleg", "rechnung");
  params.set("vorlage", "template8.svg");
  params.set("artikel1", fall.rechnungArtikel || "Prozess- und Anwaltskosten");
  params.set("menge1", "1");
  params.set("einheit1", "Stk.");
  params.set("einzelpreis1", String(rapRunde(netto)));
  params.set("rabatt", "0");
  params.set("bezugskosten", "0");
  params.set("umsatzsteuer", String(RAP_UST_SATZ));
  params.set("zahlungsziel", "30");
  params.set("skonto", "0");
  params.set("skontofrist", "20");
  if (lieferer) params.set("lieferer", lieferer);
  if (kunde) params.set("kunde", kunde);
  params.set("tag", "10");
  params.set("monat", "02");
  params.set("jahr", String(new Date().getFullYear()));
  return "belege.html?" + params.toString();
}

/** Erzeugt den HTML-Button zum Öffnen eines Belegs zu einem Fall. */
function rapBelegButtonHtml(nummer, fall, art) {
  const istEmail = art === "email";
  const istKostenvoranschlag = art === "kostenvoranschlag";
  const istKostenvoranschlagAnwalt = art === "kostenvoranschlag_anwalt";
  const istRechnung = art === "rechnung";
  const istRechnungAnwalt = art === "rechnung_anwalt";
  const url = istKostenvoranschlag
    ? rapKostenvoranschlagUrl(fall)
    : istKostenvoranschlagAnwalt
      ? rapKostenvoranschlagAnwaltUrl(fall)
      : istRechnungAnwalt
        ? rapRechnungAnwaltUrl(fall)
        : istRechnung
          ? rapRechnungUrl(fall)
          : rapBelegUrl(fall, art);
  const label = istEmail
    ? "E-Mail"
    : istKostenvoranschlag
      ? "Kostenvoranschlag"
      : istKostenvoranschlagAnwalt
        ? "Kostenschätzung Anwalt"
        : istRechnungAnwalt
          ? "Rechnung Anwalt"
          : istRechnung
            ? "Rechnung"
            : "Kontoauszug";
  const titel = istEmail
    ? `E-Mail für Aufgabe ${nummer} öffnen`
    : istKostenvoranschlag
      ? `Kostenvoranschlag für Aufgabe ${nummer} öffnen`
      : istKostenvoranschlagAnwalt
        ? `Kostenschätzung Anwalt für Aufgabe ${nummer} öffnen`
        : istRechnungAnwalt
          ? `Rechnung Anwalt für Aufgabe ${nummer} öffnen`
          : istRechnung
            ? `Rechnung für Aufgabe ${nummer} öffnen`
            : `Kontoauszug für Aufgabe ${nummer} öffnen`;
  return (
    `<button type="button" class="geschaeftsfall-beleg-button" ` +
    `data-url="${url.replace(/&/g, "&amp;")}" ` +
    `data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]' ` +
    `title="${titel}" ` +
    `style="width:100%;padding:10px 12px;font-size:14px;margin-bottom:8px;justify-content:flex-start;text-align:left;line-height:1.25;">` +
    `${nummer}. ${label} erstellen</button>`
  );
}

// ============================================================================
// Aufgabenauswahl und Ausgabe
// ============================================================================

/** Wählt eine Liste von Aufgaben-Vorlagen nach Typen und Anzahl aus. */
function rapWaehleVorlagen(anzahl, mitAra, mitPra, mitRueck) {
  const araPool = RAP_TEMPLATES.filter(function (t) {
    return t.typ === "ARA";
  });
  const praPool = RAP_TEMPLATES.filter(function (t) {
    return t.typ === "PRA";
  });
  const rueckPool = RAP_TEMPLATES.filter(function (t) {
    return t.typ === "RUE";
  });
  // Kfz-Steuer, Kontoführungsgebühren, Abwassergebühr und Gebäudeversicherung höchstens einmal pro Aufgabenliste.
  const einmalig = {
    kfzsteuer: true,
    kgv: true,
    abwasser: true,
    gebaeudeversicherung: true,
  };
  const kategorien = [];
  if (mitAra) kategorien.push(araPool);
  if (mitPra) kategorien.push(praPool);
  if (mitRueck) kategorien.push(rueckPool);
  const pool = kategorien.reduce(function (alle, liste) {
    return alle.concat(liste);
  }, []);
  const auswahl = [];
  const verwendet = {};

  /** Nimmt eine Vorlage in die Auswahl auf, sofern sie noch nicht verwendet wurde. */
  function nimm(vorlage) {
    if (!vorlage || verwendet[vorlage.id]) return false;
    auswahl.push(vorlage);
    verwendet[vorlage.id] = true;
    return true;
  }

  const zuVerteilen = Math.min(anzahl, kategorien.length);
  const reihenfolge = rapMische(kategorien);
  for (let i = 0; i < zuVerteilen; i++) {
    const verfuegbar = reihenfolge[i].filter(function (t) {
      return !verwendet[t.id];
    });
    if (verfuegbar.length) nimm(rapZufallAus(verfuegbar));
  }

  const eindeutige = rapMische(
    pool.filter(function (t) {
      return !verwendet[t.id];
    }),
  );
  for (let i = 0; i < eindeutige.length && auswahl.length < anzahl; i++) {
    nimm(eindeutige[i]);
  }

  const wiederholbar = pool.filter(function (t) {
    return !einmalig[t.id];
  });
  while (auswahl.length < anzahl && wiederholbar.length) {
    const anzahlProId = {};
    auswahl.forEach(function (t) {
      anzahlProId[t.id] = (anzahlProId[t.id] || 0) + 1;
    });
    const minimum = Math.min.apply(
      null,
      wiederholbar.map(function (t) {
        return anzahlProId[t.id] || 0;
      }),
    );
    let kandidaten = wiederholbar.filter(function (t) {
      return (anzahlProId[t.id] || 0) === minimum;
    });
    if (kandidaten.length > 1 && auswahl.length) {
      const letzteId = auswahl[auswahl.length - 1].id;
      const ohneLetzte = kandidaten.filter(function (t) {
        return t.id !== letzteId;
      });
      if (ohneLetzte.length) kandidaten = ohneLetzte;
    }
    auswahl.push(rapZufallAus(kandidaten));
    verwendet[auswahl[auswahl.length - 1].id] = true;
  }
  return rapMische(auswahl);
}

/** Wandelt einen Fall in das Datenformat für den SCORM-Export um. */
function rapScormFall(fall) {
  const teile = [];
  if (fall.berechnung) {
    teile.push({
      typ: "wert",
      titel: fall.berechnung.titel || "Berechnung",
      text: fall.berechnung.text || "",
      label: fall.berechnung.label || "Wert",
      id: fall.berechnung.id || "berechnung",
      wert: fall.berechnung.wert,
      punkte: 1,
    });
  }
  const buchung = fall.buchung || {
    soll: [{ konto: fall.sollKonto, betrag: fall.abgrenzungsBetrag }],
    haben: [{ konto: fall.habenKonto, betrag: fall.abgrenzungsBetrag }],
  };
  teile.push({
    typ: "buchungssatz",
    titel: "Buchungssatz",
    text:
      fall.buchungText ||
      "Bilde den Buchungssatz zur vorbereitenden Abschlussbuchung am 31.12.",
    soll: (buchung.soll || []).map(function (p) {
      return { konto: p.konto, betrag: p.betrag };
    }),
    haben: (buchung.haben || []).map(function (p) {
      return { konto: p.konto, betrag: p.betrag };
    }),
  });
  const ergebnis = { text: fall.text, teile: teile };
  if (fall.loesungHtml) ergebnis.loesungHtml = fall.loesungHtml;
  return ergebnis;
}

/**
 * Generiert zufällige ARA-, PRA- und Rückstellungsfälle und zeigt sie mit Lösungen und Belegbuttons an.
 */
function zeigeZufaelligeRechnungsabgrenzung() {
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column");
  if (!container || !buttonColumn) return;

  const araCheck = document.getElementById("rapAraCheck");
  const praCheck = document.getElementById("rapPraCheck");
  const rueckCheck = document.getElementById("rapRueckCheck");
  const mitAra = !!(araCheck && araCheck.checked);
  const mitPra = !!(praCheck && praCheck.checked);
  const mitRueck = !!(rueckCheck && rueckCheck.checked);
  if (!mitAra && !mitPra && !mitRueck) {
    zeigeModal(
      "Bitte wählen Sie mindestens ARA, PRA oder Rückstellungen aus.",
    );
    return;
  }

  const anzahl = Math.max(
    1,
    parseInt(document.getElementById("anzahlDropdown").value, 10) || 4,
  );
  container.innerHTML = "";
  buttonColumn.innerHTML = "";
  letzteGenerierteFaelleRap = [];
  letzteGenerierteScormFaelleRap = [];

  const auswahl = rapWaehleVorlagen(anzahl, mitAra, mitPra, mitRueck);
  const unternehmen = rapEigenesUnternehmen();

  let aufgabenHTML =
    `<h2 style="margin:0.8em 0 0.5em;line-height:1.3;">Bilde die Buchungssätze für folgende Geschäftsfälle:</h2>` +
    `<ol style="margin:0.5em 0 1.2em;padding-left:1.8em;line-height:1.8;">`;
  let loesungenHTML = "";
  let gesamtPunkte = 0;

  auswahl.forEach(function (vorlage, index) {
    const fall = vorlage.erstelle();
    const nummer = index + 1;
    const punkte = rapFallPunkte(fall);
    gesamtPunkte += punkte;
    letzteGenerierteFaelleRap.push(fall);
    aufgabenHTML += `<li style="margin:0 0 12px 0;line-height:1.7;">${rapEscapeHtml(fall.text)}</li>`;
    loesungenHTML +=
      `<div class="rap-loesung-block" style="margin-top:1.8em;">` +
      `<strong>${nummer}.</strong>${rapPunkteTag(punkte)}` +
      `${fall.loesungHtml}` +
      `${rapBuchungHtml(fall)}` +
      `</div>`;
    letzteGenerierteScormFaelleRap.push(rapScormFall(fall));

    const gruppe = document.createElement("div");
    gruppe.style.marginBottom = "12px";
    fall.belege.forEach(function (art) {
      gruppe.innerHTML += rapBelegButtonHtml(nummer, fall, art);
    });
    buttonColumn.appendChild(gruppe);
  });
  aufgabenHTML += "</ol>";
  loesungenHTML =
    `<h2 class="loesung" style="margin:1.6em 0 0.7em;line-height:1.3;">Lösung ${rapPunkteTag(gesamtPunkte)}</h2>` +
    loesungenHTML;

  container.innerHTML = aufgabenHTML + loesungenHTML;

  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(letzteGenerierteScormFaelleRap);
  }
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// ============================================================================
// SCORM-Export
// ============================================================================

/** Exportiert die zuletzt generierten Fälle als SCORM-Paket. */
function exportiereScormRechnungsabgrenzung() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteScormFaelleRap.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map(function (konto) {
    return kontoLabel(konto.nr);
  });
  window.SCORMExport.exportiereScormPaket({
    titel: "Rechnungsabgrenzung und Rückstellungen – Buchungssätze üben",
    dateiPraefix: "rechnungsabgrenzung",
    konten: konten,
    maxVersuche: 3,
    faelle: letzteGenerierteScormFaelleRap,
  });
}
window.exportiereScormRechnungsabgrenzung = exportiereScormRechnungsabgrenzung;

// ============================================================================
// KI-Freitext und KI-Feedback
// ============================================================================

/** Erzeugt einen zufälligen Namen für eine Moodle-Frage. */
function rapMoodleFrageName() {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  return `${MOODLE_RAP_PRAEFIX}${basis}${MOODLE_RAP_TITELENDE}`;
}

/** Baut den HTML-Fragetext für den Moodle-KI-Export aus den generierten Fällen. */
function rapErstelleFrageHtml() {
  if (!letzteGenerierteFaelleRap.length) return "";
  const unternehmen = letzteGenerierteFaelleRap[0].unternehmen;
  let html =
    `<h2 style="margin:0.8em 0 0.5em;line-height:1.3;">Bilde die Buchungssätze für folgende Geschäftsfälle:</h2>` +
    `<ol style="margin:0.5em 0 1.2em;padding-left:1.8em;line-height:1.8;">`;
  letzteGenerierteFaelleRap.forEach(function (fall) {
    html += `<li style="margin:0 0 12px 0;line-height:1.7;">${rapEscapeHtml(fall.text)}</li>`;
  });
  html += "</ol>";
  return html;
}

/** Baut die HTML-Lösung und Bepunktung für den Moodle-KI-Export. */
function rapErstelleGraderHtml() {
  let html = '<h3 style="margin:0.8em 0 0.5em;line-height:1.35;">Lösung</h3>';
  letzteGenerierteFaelleRap.forEach(function (fall, index) {
    html +=
      `<div class="rap-loesung-block" style="margin-top:1.8em;">` +
      `<strong>${index + 1}.</strong>` +
      `${fall.loesungHtml}` +
      `${rapBuchungHtml(fall)}` +
      `</div>`;
  });
  html += "<h3>Bepunktung</h3><ul>";
  letzteGenerierteFaelleRap.forEach(function (fall, index) {
    const punkte = rapFallPunkte(fall);
    html += `<li>Fall ${index + 1}: ${punkte} ${punkte === 1 ? "Punkt" : "Punkte"} (${rapPunkteBeschreibung(fall)})</li>`;
  });
  const gesamt = letzteGenerierteFaelleRap.reduce(function (s, fall) {
    return s + rapFallPunkte(fall);
  }, 0);
  html += `<li>Gesamt: ${gesamt} Punkte</li></ul>`;
  return html;
}

/** Erstellt den KI-Basis-Prompt für Rechnungsabgrenzung und Rückstellungen. */
function rapErstelleKiPrompt() {
  const anzahl = Math.max(1, letzteGenerierteFaelleRap.length);
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["buchen", "rechnen"],
    bereich:
      "Periodengerechte Erfolgsermittlung – Rechnungsabgrenzung (aktive und passive Rechnungsabgrenzungsposten, ARA und PRA) und Rückstellungen (Bildung, Inanspruchnahme, Auflösung, periodenfremde Erfolge)",
    fehlerRegel:
      "- Bei Fehlern immer den richtigen Berechnungsbetrag und den richtigen Buchungssatz nennen und in einem Satz erklären, wie der Betrag berechnet wird (bei ARA/PRA Betrag · abzugrenzende Monate / Gesamtmonate; bei Rückstellungen z. B. brutto geteilt durch 1,19, Differenz zwischen Rückstellung und Aufwand bzw. Umsatzsteuer).",
  });
}

/** Erstellt das Bepunktungsschema für den Moodle-KI-Export. */
function rapErstelleMarkscheme(inhalt) {
  const anzahl = letzteGenerierteFaelleRap.length;
  if (!anzahl) return "";
  const gesamt = letzteGenerierteFaelleRap.reduce(function (s, fall) {
    return s + rapFallPunkte(fall);
  }, 0);
  let ms = "RECHNUNGSABGRENZUNG UND RÜCKSTELLUNGEN\n";
  ms += `Insgesamt ${gesamt} Punkte (${anzahl} Fälle).\n\n`;
  ms += "PUNKTE\n";
  ms +=
    "- Je Fall: 1 Punkt für die Berechnung (falls vorhanden) und je 1 Punkt für jede Buchungszeile (Soll-/Habenbuchung mit Konto und Betrag).\n";
  ms +=
    "  Sind alle Konten richtig, aber die Beträge falsch, wird 1 Punkt für die Konten vergeben (wie im SCORM-Paket).\n";
  ms +=
    "  Bei vertauschten Seiten (Soll/Haben) gibt es für die betroffenen Konten keinen Punkt.\n\n";
  ms += "AUFGABENSTELLUNG\n";
  if (inhalt && inhalt.aufgabeHtml) {
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n`;
  } else {
    letzteGenerierteFaelleRap.forEach(function (fall, index) {
      ms += `${index + 1}. ${fall.text}\n`;
    });
  }
  ms += "\nMUSTERLÖSUNGEN\n";
  if (inhalt && inhalt.loesungHtml) {
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    letzteGenerierteFaelleRap.forEach(function (fall, index) {
      const punkte = rapFallPunkte(fall);
      ms += `FALL ${index + 1} (${punkte} ${punkte === 1 ? "Punkt" : "Punkte"})\n`;
      ms += `${fall.loesungText}\n`;
      ms += `Bewertung: ${rapPunkteBeschreibung(fall)}.\n\n`;
    });
  }
  ms += `GESAMT: ${gesamt} Punkte\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen sind kein Fehler.\n";
  ms +=
    "- Folgefehler: Ist der Berechnungsbetrag falsch, aber der Buchungssatz mit diesem Betrag und den richtigen Konten gebucht, wird der Buchungssatz voll bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/** Liest den Editorinhalt mit Aufgabe und Lösung und prüft ihn für den Moodle-Export. */
function rapLeseMoodleInhalt() {
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  if (!inhalt || !inhalt.loesungGefunden || !inhalt.loesungHtml.trim()) {
    zeigeModal(
      (inhalt && inhalt.hinweis) ||
        "Bitte zuerst neue Aufgaben generieren und eine Lösung anzeigen.",
    );
    return null;
  }
  if (!inhalt.aufgabeHtml.trim()) {
    zeigeModal(
      "Vor der Lösungsüberschrift steht keine Aufgabenstellung. Bitte den Editorinhalt prüfen.",
    );
    return null;
  }
  return inhalt;
}

/** Exportiert die aktuellen Aufgaben als Moodle-Fragetyp aitext mit KI-Feedback. */
function exportiereMoodleKi() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteGenerierteFaelleRap.length) {
    zeigeModal("Bitte zuerst neue Aufgaben generieren.");
    return;
  }
  const inhalt = rapLeseMoodleInhalt();
  if (!inhalt) return;
  const punkte = letzteGenerierteFaelleRap.reduce(function (s, fall) {
    return s + rapFallPunkte(fall);
  }, 0);
  const xml = MoodleAiText.erstelleXml({
    titel: rapMoodleFrageName(),
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: rapErstelleKiPrompt(),
    markscheme: rapErstelleMarkscheme(inhalt),
    punkte: punkte,
    dateiPraefix: "rechnungsabgrenzung",
  });
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("rechnungsabgrenzung"));
}
window.exportiereMoodleKi = exportiereMoodleKi;

/** Kopiert KI-Prompt und Bepunktungsschema in die Zwischenablage. */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteGenerierteFaelleRap.length) {
    zeigeModal("Bitte zuerst neue Aufgaben generieren.");
    return;
  }
  const inhalt = rapLeseMoodleInhalt();
  if (!inhalt) return;
  const text = MoodleAiText.promptText(
    rapErstelleKiPrompt(),
    rapErstelleMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// KI-Assistent (System-Prompt)
// ============================================================================

const KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 10. Klasse. Du hilfst beim Verständnis der Rechnungsabgrenzung (aktive und passive Rechnungsabgrenzungsposten, ARA und PRA) und der Rückstellungen (Bildung, Inanspruchnahme, Auflösung, periodenfremde Aufwendungen und Erträge).

Wichtige Regeln (streng einhalten!):
- Gib KEINE fertigen Buchungssätze, KEINE Beträge und KEINE Konten vor.
- Verrate dem Schüler nicht, ob es sich um ARA oder PRA handelt – frage zuerst, ob die Zahlung im alten oder neuen Jahr aufwandswirksam bzw. ertragswirksam wird.
- Bei Rückstellungen verrate nicht die Lösung: Frage nach Grund, Höhe (netto/brutto), bestehender Rückstellung und tatsächlichem Aufwand.
- Sage dem Schüler nie, welches Konto er verwenden soll.
- Führe den Schüler ausschließlich durch gezielte, offene Fragen und kurze Denkanstöße.
- Warte immer auf die Antwort des Schülers, bevor du die nächste Frage stellst.
- Beantworte deine Rückfragen nicht selbst – hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Buchungssatz.

--- 
Pädagogischer Ablauf (genau so beginnen):
Begrüße den Schüler freundlich und gib ihm einen Geschäftsfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst. Die Musterlösungen sind nur für dich – verrate sie nicht.

Vorgehen bei jedem Fall:
Bei ARA/PRA:
1. Frage nach dem Zeitraum und danach, welche Monate in das nächste Jahr fallen.
2. Lasse die Anzahl der abzugrenzenden Monate und die Gesamtmonate nennen.
3. Frage, ob die Zahlung bereits vor dem 31.12. geleistet bzw. erhalten wurde und ob der Aufwand oder Ertrag das nächste Jahr betrifft.
4. Lasse den Abgrenzungsbetrag berechnen (bei Bruttoangaben zuerst die Umsatzsteuer herausrechnen).
5. Frage nach dem Soll- und Habenkonto und dem Buchungssatz.
6. Bestätige erst am Ende den vollständigen Buchungssatz.

Bei Rückstellungen:
1. Frage nach dem Grund der Rückstellung (z. B. Prozesskosten oder unterlassene Instandhaltung) und ob sie bereits im Vorjahr gebildet wurde.
2. Lasse die Höhe der Rückstellung (netto/brutto) und ggf. die Umsatzsteuer berechnen.
3. Frage, ob die Rückstellung neu gebildet, in Anspruch genommen oder aufgelöst wird und ob ein periodenfremder Aufwand oder Ertrag entsteht.
4. Frage nach den Soll- und Habenkonten und dem Buchungssatz.
5. Bestätige erst am Ende den vollständigen Buchungssatz.

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe – du-Ansprache
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis möglich

Am Ende einer erfolgreich gelösten Übung:
- Frage immer: „Möchtest du noch eine weitere Aufgabe üben?“

Du wartest stets auf die Eingabe des Schülers und gibst nichts vor.

Aufgabe mit Lösung:

###AUFGABEN und LOESUNGEN###`;

/** Erstellt den KI-Assistenten-Prompt mit den zuletzt generierten Aufgaben und Lösungen. */
function erstelleKiPromptText() {
  let aufgabenUndLoesungen;
  if (!letzteGenerierteFaelleRap.length) {
    aufgabenUndLoesungen =
      "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  } else {
    aufgabenUndLoesungen = letzteGenerierteFaelleRap
      .map(function (fall, idx) {
        return `Aufgabe ${idx + 1}:\n${fall.text}\n\nMusterlösung ${idx + 1}:\n${fall.loesungText}`;
      })
      .join("\n\n---\n\n");
  }
  return KI_ASSISTENT_PROMPT.replace(
    "###AUFGABEN und LOESUNGEN###",
    aufgabenUndLoesungen,
  );
}

/** Kopiert den KI-Prompt in die Zwischenablage und zeigt eine Erfolgsmeldung. */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
    .then(function () {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(function () {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(function (err) {
      console.error("Fehler beim Kopieren:", err);
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
        "Kopieren",
      );
    });
}
window.kopiereKiPrompt = kopiereKiPrompt;

/** Blendet die Vorschau des KI-Prompts ein oder aus. */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}
window.toggleKiPromptVorschau = toggleKiPromptVorschau;

// ============================================================================
// Unternehmen-Auswahl und Initialisierung
// ============================================================================

/** Füllt das Unternehmen-Auswahlfeld mit den sortierten Unternehmen aus den YAML-Daten. */
function rapFuelleUnternehmen() {
  if (!yamlData || yamlData.length === 0) return;
  const select = document.getElementById("rapUnternehmen");
  if (!select) return;
  const sortiert = [...yamlData].sort(function (a, b) {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });
  select.innerHTML = "";
  const platzhalter = document.createElement("option");
  platzhalter.value = "";
  platzhalter.textContent = "— bitte Unternehmen auswählen —";
  platzhalter.disabled = true;
  platzhalter.selected = true;
  select.appendChild(platzhalter);

  sortiert.forEach(function (company) {
    const u = company && company.unternehmen;
    if (!u || !u.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";
    select.appendChild(option);
  });
}

/**
 * Wählt das zuletzt gespeicherte eigene Unternehmen oder die erste Option im Auswahlfeld aus.
 */
function rapAutoSelectMyCompany() {
  const select = document.getElementById("rapUnternehmen");
  if (!select) return;
  const myCompanyName = localStorage.getItem("myCompany");
  if (myCompanyName) {
    const matchingOption = Array.from(select.options).find(function (opt) {
      return opt.value === myCompanyName;
    });
    if (matchingOption) select.value = myCompanyName;
  }
  if (!select.value) {
    const ersteOption = Array.from(select.options).find(function (opt) {
      return opt.value;
    });
    if (ersteOption) select.value = ersteOption.value;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  /** Füllt die Unternehmensauswahl, wählt das eigene Unternehmen und zeigt neue Aufgaben an. */
  function starte() {
    rapFuelleUnternehmen();
    rapAutoSelectMyCompany();
    zeigeZufaelligeRechnungsabgrenzung();
  }
  if (yamlData && yamlData.length > 0) {
    starte();
  } else {
    document.addEventListener("yamlDataLoaded", starte, { once: true });
  }
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.style.display = "none";
    vorschauEl.textContent = erstelleKiPromptText();
  }
});
