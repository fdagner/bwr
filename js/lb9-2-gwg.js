/**
 * @file Aufgaben-Generator "Geringwertige Wirtschaftsgüter (GWG)" (LB 9.2).
 *
 * Erzeugt zufällige Geschäftsfälle rund um GWG:
 * - Kauf, Rabatt, Bezugskosten, brutto/netto, Stückzahl
 * - Einordnung als Kleingut (bis 250 €), GWG (250,01–800 €) oder normale
 *   Sachanlage (ab 800,01 €) anhand der Anschaffungskosten netto pro Stück
 * - ABS-Regel: abnutzbar, beweglich, selbständig nutzbar
 * - Abschreibung von GWG zum 31.12. als eigene Variante
 */

let gwgKunde = "[Modellunternehmen]";
let letzteGwgAufgabe = null;

const GWG_KONTO_KLEIN = kontoLabel("6800"); // Kleingut (bis 250 €)
const GWG_KONTO_GWG = kontoLabel("0890"); // Geringwertige Wirtschaftsgüter
const GWG_KONTO_ABGWG = kontoLabel("6540"); // Abschreibungen auf GWG
const GWG_VORST = kontoLabel("2600"); // Vorsteuer
const GWG_VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const GWG_BK = kontoLabel("2800"); // Bank
const GWG_KA = kontoLabel("2880"); // Kasse

const GWG_GESCHENK_KONTO_0860 = kontoLabel("0860"); // Büromaschinen
const GWG_GESCHENK_KONTO_0870 = kontoLabel("0870"); // Büromöbel und Geschäftsausstattung
const GWG_GESCHENK_KONTO_0700 = kontoLabel("0700"); // Maschinen und Anlagen

const GWG_GRENZE_KLEIN_STANDARD =
  typeof window.GWG_KLEINGUT_BIS === "number" ? window.GWG_KLEINGUT_BIS : 250;
const GWG_GRENZE_GWG_STANDARD =
  typeof window.GWG_BIS === "number" ? window.GWG_BIS : 800;
let GWG_GRENZE_KLEIN = GWG_GRENZE_KLEIN_STANDARD;
let GWG_GRENZE_GWG = GWG_GRENZE_GWG_STANDARD;
/** Rechnet einen Eurobetrag in Cent um. */
const gwgCent = (euro) => Math.round(Number(euro) * 100);
/** Liefert die kleinste GWG-Grenze in Cent (knapp über der Kleingut-Grenze). */
const gwgGwgMinCents = () => gwgCent(GWG_GRENZE_KLEIN) + 1000;
/** Liefert die größte GWG-Grenze in Cent (knapp unter der GWG-Grenze). */
const gwgGwgMaxCents = () => Math.max(gwgGwgMinCents(), gwgCent(GWG_GRENZE_GWG) - 1000);
/** Liefert die Mindestgrenze für normale Sachanlagen in Cent. */
const gwgNormalMinCents = () => gwgCent(GWG_GRENZE_GWG) + 5000;

/**
 * Katalog der abschreibungsfähigen, beweglichen, selbständig nutzbaren
 * Wirtschaftsgüter (ABS-Regel erfüllt).
 */
const GWG_ARTEN = [
  {
    id: "laptop",
    name: "Laptop",
    artikel: "einen Laptop",
    plural: "Laptops",
    kontoNr: "0860",
    min: 180,
    max: 2600,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
  },
  {
    id: "multifunktionsgeraet",
    name: "Multifunktionsgerät",
    artikel: "ein Multifunktionsgerät",
    plural: "Multifunktionsgeräte",
    kontoNr: "0860",
    min: 150,
    max: 900,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: true },
  },
  {
    id: "handy",
    name: "Handy",
    artikel: "ein Handy",
    plural: "Handys",
    kontoNr: "0860",
    min: 120,
    max: 950,
    nebenkosten: ["Softwareinstallation", "Lieferung", "Einrichtung"],
  },
  {
    id: "aktenvernichter",
    name: "Aktenvernichter",
    artikel: "einen Aktenvernichter",
    plural: "Aktenvernichter",
    kontoNr: "0860",
    min: 80,
    max: 900,
    nebenkosten: ["Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: true },
  },
  {
    id: "drucker",
    name: "Laserdrucker",
    artikel: "einen Laserdrucker",
    plural: "Laserdrucker",
    kontoNr: "0860",
    min: 150,
    max: 1800,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Computer/Netzwerk nutzbar",
  },
  {
    id: "monitor",
    name: "Computermonitor",
    artikel: "einen Computermonitor",
    plural: "Computermonitore",
    kontoNr: "0860",
    min: 100,
    max: 900,
    nebenkosten: ["Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Computer nutzbar",
  },
  {
    id: "einbauschrank",
    name: "Einbauschrank",
    artikel: "einen Einbauschrank",
    plural: "Einbauschränke",
    kontoNr: "0870",
    min: 300,
    max: 2200,
    nebenkosten: ["Montage"],
    absPruefung: { abnutzbar: true, beweglich: false, selbstaendig: true },
    absGrund: "fest eingebaut",
  },
  {
    id: "headset",
    name: "Headset",
    artikel: "ein Headset",
    plural: "Headsets",
    kontoNr: "0860",
    min: 40,
    max: 350,
    nebenkosten: ["Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Computer/Telefon nutzbar",
  },
  {
    id: "tastatur",
    name: "Tastatur",
    artikel: "eine Tastatur",
    plural: "Tastaturen",
    kontoNr: "0860",
    min: 30,
    max: 250,
    nebenkosten: ["Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Computer nutzbar",
  },
  {
    id: "bohrmaschine",
    name: "Bohrmaschine",
    artikel: "eine Bohrmaschine",
    plural: "Bohrmaschinen",
    kontoNr: "0700",
    min: 100,
    max: 1500,
    nebenkosten: ["Lieferung", "Sonderlackierung"],
  },
  {
    id: "akkuschrauber",
    name: "Akkuschrauber",
    artikel: "einen Akkuschrauber",
    plural: "Akkuschrauber",
    kontoNr: "0700",
    min: 80,
    max: 750,
    nebenkosten: ["Lieferung"],
  },
  {
    id: "aktenschrank",
    name: "Aktenschrank",
    artikel: "einen Aktenschrank",
    plural: "Aktenschränke",
    kontoNr: "0870",
    min: 150,
    max: 2500,
    nebenkosten: ["Lieferung", "Montage"],
  },
  {
    id: "buerostuhl",
    name: "Bürostuhl",
    artikel: "einen Bürostuhl",
    plural: "Bürostühle",
    kontoNr: "0870",
    min: 100,
    max: 900,
    nebenkosten: ["Lieferung"],
  },
  {
    id: "schreibtisch",
    name: "Schreibtisch",
    artikel: "einen Schreibtisch",
    plural: "Schreibtische",
    kontoNr: "0870",
    min: 150,
    max: 1800,
    nebenkosten: ["Lieferung", "Montage"],
  },
  {
    id: "bueroleuchte",
    name: "Büroleuchte",
    artikel: "eine Büroleuchte",
    plural: "Büroleuchten",
    kontoNr: "0870",
    min: 45,
    max: 450,
    nebenkosten: ["Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: true },
  },
  {
    id: "regal",
    name: "Regal",
    artikel: "ein Regal",
    plural: "Regale",
    kontoNr: "0870",
    min: 80,
    max: 1500,
    nebenkosten: ["Lieferung", "Montage"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: true },
  },
  {
    id: "grossformatdrucker",
    name: "Großformatdrucker",
    artikel: "einen Großformatdrucker",
    plural: "Großformatdrucker",
    kontoNr: "0860",
    min: 1200,
    max: 8000,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Computer/Netzwerk nutzbar",
  },
  {
    id: "beamer",
    name: "Beamer",
    artikel: "einen Beamer",
    plural: "Beamer",
    kontoNr: "0860",
    min: 250,
    max: 1500,
    nebenkosten: ["Lieferung", "Einrichtung"],
    absPruefung: { abnutzbar: true, beweglich: true, selbstaendig: false },
    absGrund: "nur mit Zuspieler nutzbar",
  },
];

// Hilfsfunktionen für Zufall, Formatierung und ABS-Prüfung
/** Wählt ein zufälliges Element aus einer Liste. */
function gwgPick(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

/** Liefert eine ganzzahlige Zufallszahl zwischen min und max mit optionalem Schritt. */
function gwgZufallInt(min, max, step = 1) {
  const anzahl = Math.floor((max - min) / step) + 1;
  return min + Math.floor(Math.random() * anzahl) * step;
}

/** Rundet einen Wert auf zwei Nachkommastellen. */
function gwgRound2(wert) {
  return Math.round((Number(wert) + Number.EPSILON) * 100) / 100;
}

/** Formatiert einen Betrag als Eurobetrag mit zwei Nachkommastellen (de-DE). */
function gwgEuro(wert) {
  return (
    (Number(wert) || 0).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

/** Formatiert einen Prozentwert mit Komma und Prozentzeichen. */
function gwgProzent(wert) {
  return String(wert).replace(".", ",") + " %";
}

/** Maskiert HTML-Sonderzeichen in einem Text. */
function gwgEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Liefert das passende Anlagenkonto zu einer GWG-Artikelart. */
function gwgKontoFuerArt(art) {
  if (art.kontoNr === "0860") return GWG_GESCHENK_KONTO_0860;
  if (art.kontoNr === "0870") return GWG_GESCHENK_KONTO_0870;
  return GWG_GESCHENK_KONTO_0700;
}

/** Liefert das Zahlungskonto zu einer Zahlungsart (Bank/Karte, Kasse oder Verbindlichkeiten). */
function gwgZahlungKonto(zahlung) {
  if (zahlung === "bank" || zahlung === "karte") return GWG_BK;
  if (zahlung === "bar") return GWG_KA;
  return GWG_VE;
}

/** Wählt zufällig Girocard oder Kreditkarte. */
function gwgKartenart() {
  return gwgPick(["Girocard", "Kreditkarte"]);
}

/** Erzeugt den Beschreibungstext zur Zahlungsart. */
function gwgZahlungText(zahlung, kartenart) {
  if (zahlung === "bank") {
    return "Der Gesamtbetrag wird direkt von unserem Bankkonto eingezogen.";
  }
  if (zahlung === "bar") {
    return "Die Bezahlung erfolgt bar gegen Kassenbon.";
  }
  if (zahlung === "karte") {
    return `Die Bezahlung erfolgt mit Karte (${kartenart || "Girocard"}).`;
  }
  return "Der Gesamtbetrag wird auf Ziel in Rechnung gestellt.";
}

/** Wählt die Zahlungsart (ggf. vorgegeben) zufällig aus. */
function gwgWaehleZahlung(vorgabe) {
  if (
    vorgabe === "ziel" ||
    vorgabe === "bank" ||
    vorgabe === "bar" ||
    vorgabe === "karte"
  ) {
    return vorgabe;
  }
  const r = Math.random();
  if (r < 0.4) return "ziel";
  if (r < 0.62) return "bank";
  if (r < 0.82) return "bar";
  return "karte";
}

/** Wählt die GWG-Kategorie (Kleingut, GWG oder normal) passend zur Vorgabe. */
function gwgWaehleKategorie(vorgabe, zwingendGwg) {
  if (zwingendGwg) return "gwg";
  if (vorgabe === "klein" || vorgabe === "gwg" || vorgabe === "normal") {
    return vorgabe;
  }
  const r = Math.random();
  if (r < 0.32) return "klein";
  if (r < 0.72) return "gwg";
  return "normal";
}

/** Liefert die ABS-Prüfwerte einer Artikelart (Standard: alle Kriterien erfüllt). */
function gwgAbsPruefung(art) {
  return (
    (art && art.absPruefung) || {
      abnutzbar: true,
      beweglich: true,
      selbstaendig: true,
    }
  );
}

/** Prüft, ob eine Artikelart die ABS-Regel erfüllt. */
function gwgAbsErfuellt(art) {
  const p = gwgAbsPruefung(art);
  return p.abnutzbar && p.beweglich && p.selbstaendig;
}

/** Erzeugt einen kurzen Text zur ABS-Prüfung mit Häkchen und Hinweis. */
function gwgAbsPruefungText(art) {
  const p = gwgAbsPruefung(art);
  /** Gibt ein Häkchen oder Kreuz für einen Wahrheitswert zurück. */
  const haken = (wert) => (wert ? "✓" : "✗");
  let text = `abnutzbar ${haken(p.abnutzbar)}, beweglich ${haken(p.beweglich)}, selbständig nutzbar ${haken(p.selbstaendig)}`;
  if (!gwgAbsErfuellt(art)) {
    text += ` – nicht erfüllt (${art.absGrund || "ABS-Regel nicht erfüllt"})`;
  } else {
    text += " – erfüllt";
  }
  return text;
}

/** Baut die HTML-Tabelle zur ABS-Prüfung einer Artikelart. */
function gwgAbsTabelleHtml(art) {
  const p = gwgAbsPruefung(art);
  const erfuellt = p.abnutzbar && p.beweglich && p.selbstaendig;
  /** Erzeugt ein farbiges Häkchen bzw. Kreuz als HTML. */
  const haken = (ok) =>
    ok
      ? `<span style="color:#1e7e5e; font-weight:700;">✓</span>`
      : `<span style="color:#c0392b; font-weight:700;">✗</span>`;
  const grund = art && art.absGrund ? String(art.absGrund) : "";
  let grundVerwendet = false;
  /** Liefert den Ablehnungsgrund einmalig für das erste nicht erfüllte Kriterium. */
  const hinweisFuer = (ok) => {
    if (ok || !grund || grundVerwendet) return "";
    grundVerwendet = true;
    return grund;
  };
  /** Erzeugt eine Tabellenzeile der ABS-Prüfung mit Status und Hinweis. */
  const zeile = (label, ok, hinweis = "") => `<tr>
      <td style="min-width:190px; padding:2px 16px 2px 0;">${label}</td>
      <td style="min-width:70px; padding:2px 16px; text-align:center;">${haken(ok)}</td>
      <td style="padding:2px 0;${ok ? "" : " color:#c0392b;"}">${hinweis ? gwgEsc(hinweis) : ""}</td>
    </tr>`;
  const status = erfuellt ? "erfüllt" : "nicht erfüllt";
  const statusFarbe = erfuellt ? "#1e7e5e" : "#c0392b";
  let html = `<table style="border:none; font-size:15px; margin:4px 0 8px; border-collapse:collapse;">`;
  html += `<tr style="border-bottom:1px solid #ccc; font-weight:700;">
      <td style="padding:2px 16px 2px 0;">Kriterium</td>
      <td style="padding:2px 16px; text-align:center;">erfüllt?</td>
      <td style="padding:2px 0;">Hinweis</td>
    </tr>`;
  html += zeile("abnutzbar", p.abnutzbar, hinweisFuer(p.abnutzbar));
  html += zeile("beweglich", p.beweglich, hinweisFuer(p.beweglich));
  html += zeile(
    "selbständig nutzbar",
    p.selbstaendig,
    hinweisFuer(p.selbstaendig),
  );
  html += `<tr style="border-top:2px solid #555; font-weight:700;">
      <td style="padding:4px 16px 2px 0;">ABS-Regel</td>
      <td style="padding:4px 16px; text-align:center; color:${statusFarbe};">${status}</td>
      <td style="padding:4px 0;"></td>
    </tr></table>`;
  return html;
}

/** Wählt eine zur Kategorie passende Artikelart, bevorzugt die vorgegebene ID. */
function gwgWaehleArt(artId, kategorie) {
  const passend = GWG_ARTEN.filter((a) => {
    if (!gwgAbsErfuellt(a)) {
      return kategorie === "normal";
    }
    if (kategorie === "klein") {
      return a.min < GWG_GRENZE_KLEIN && a.max >= 30;
    }
    if (kategorie === "gwg") {
      return (
        a.min <= GWG_GRENZE_GWG - 20 && a.max >= GWG_GRENZE_KLEIN + 10
      );
    }
    if (kategorie === "normal") return a.max >= GWG_GRENZE_GWG + 300;
    return true;
  });
  if (artId) {
    const gefunden = passend.find((a) => a.id === artId);
    if (gefunden) return gefunden;
  }
  if (kategorie === "normal") {
    const nichtAbs = passend.filter((a) => !gwgAbsErfuellt(a));
    const abs = passend.filter((a) => gwgAbsErfuellt(a));
    if (nichtAbs.length && (!abs.length || Math.random() < 0.45)) {
      return gwgPick(nichtAbs);
    }
    return gwgPick(abs.length ? abs : passend.length ? passend : GWG_ARTEN);
  }
  return gwgPick(passend.length ? passend : GWG_ARTEN);
}

/** Ordnet Anschaffungskosten je Stück als Kleingut, GWG oder normale Sachanlage ein. */
function gwgKlassifiziere(akStueck, art) {
  if (art && !gwgAbsErfuellt(art)) return "normal";
  if (akStueck <= GWG_GRENZE_KLEIN) return "klein";
  if (akStueck <= GWG_GRENZE_GWG) return "gwg";
  return "normal";
}

/** Erzeugt einen zufälligen GWG-Kauffall mit Preis, Rabatt, Nebenkosten und Zahlung. */
function gwgErzeugeKauf(artId, katVorgabe, zwingendGwg, zahlungVorgabe) {
  let kategorie = gwgWaehleKategorie(katVorgabe, zwingendGwg);
  const gewaehlteArt = artId
    ? GWG_ARTEN.find((a) => a.id === artId)
    : null;
  if (gewaehlteArt && !gwgAbsErfuellt(gewaehlteArt) && !zwingendGwg) {
    kategorie = "normal";
  }
  const art = gwgWaehleArt(artId, kategorie);
  const zahlung = gwgWaehleZahlung(zahlungVorgabe);
  const kartenart = zahlung === "karte" ? gwgKartenart() : "";
  const rabattNamen = [
    "Sonderrabatt",
    "Sofortrabatt",
    "Neukundenrabatt",
    "Aktionsrabatt",
    "Treuerabatt",
    "Preisnachlass",
  ];

  // Zufallsdaten würfeln, bis Preis und Einordnung zusammenpassen
  for (let versuch = 0; versuch < 1200; versuch++) {
    const anzahl =
      kategorie === "klein"
        ? gwgPick([1, 1, 2, 2, 3, 4])
        : gwgPick([1, 1, 1, 2, 2, 3]);
    const preisBasis =
      anzahl > 1 && Math.random() < 0.4 ? "gesamt" : "stueck";
    const istBrutto = Math.random() < 0.45;
    const rabatt = gwgPick([0, 0, 0, 5, 10, 12, 14, 15, 16, 18, 20, 25]);
    const rabattName = gwgPick(rabattNamen);

    let minNetto;
    let maxNetto;
    if (kategorie === "klein") {
      minNetto = Math.max(3000, Math.round(art.min * 0.85 * 100));
      maxNetto = Math.min(
        Math.max(3000, gwgCent(GWG_GRENZE_KLEIN) - 1000),
        Math.round(art.max * 100),
      );
    } else if (kategorie === "gwg") {
      minNetto = Math.max(gwgGwgMinCents(), Math.round(art.min * 100));
      maxNetto = Math.min(gwgGwgMaxCents(), Math.round(art.max * 100));
    } else if (!gwgAbsErfuellt(art)) {
      minNetto = Math.max(3000, Math.round(art.min * 100));
      maxNetto = Math.round(art.max * 100);
    } else {
      minNetto = Math.max(gwgNormalMinCents(), Math.round(art.min * 100));
      maxNetto = Math.round(art.max * 100);
    }
    if (minNetto > maxNetto) continue;

    const zielMinCents = Math.ceil(minNetto / 50) * 50;
    const zielMaxCents = Math.floor(maxNetto / 50) * 50;
    if (zielMinCents > zielMaxCents) continue;
    const zielNettoCents = gwgZufallInt(zielMinCents, zielMaxCents, 50);
    let preisCents = istBrutto
      ? Math.round(zielNettoCents * (1 + UST_REGEL / 100))
      : zielNettoCents;
    if (preisBasis === "gesamt") preisCents = preisCents * anzahl;

    const hatNeben = Math.random() < 0.55;
    const nebenArt = hatNeben ? gwgPick(art.nebenkosten) : "";
    let nebenBetragCents = 0;
    let nebenBrutto = false;
    if (hatNeben) {
      const maxNeben =
        kategorie === "klein" ? 40 : kategorie === "gwg" ? 280 : 700;
      const minNeben = 10;
      nebenBetragCents = gwgZufallInt(minNeben * 100, maxNeben * 100, 50);
      nebenBrutto = Math.random() < 0.3;
    }

    const nettoRohCents = istBrutto
      ? Math.round(preisCents / (1 + UST_REGEL / 100))
      : preisCents;
    const rabattCents = Math.round((nettoRohCents * rabatt) / 100);
    const nettoNachRabattCents = nettoRohCents - rabattCents;
    const nebenNettoCents = nebenBetragCents
      ? nebenBrutto
        ? Math.round(nebenBetragCents / (1 + UST_REGEL / 100))
        : nebenBetragCents
      : 0;
    const gesamtNettoCents =
      preisBasis === "gesamt"
        ? nettoNachRabattCents + nebenNettoCents
        : nettoNachRabattCents * anzahl + nebenNettoCents;
    if (!(gesamtNettoCents > 0)) continue;

    const gesamtNetto = gwgRound2(gesamtNettoCents / 100);
    const akStueck = gwgRound2(gesamtNetto / anzahl);
    if (gwgKlassifiziere(akStueck, art) !== kategorie) continue;

    const vorsteuer = gwgRound2((gesamtNetto * UST_REGEL) / 100);
    const brutto = gwgRound2(gesamtNetto + vorsteuer);

    return {
      art,
      kategorie,
      anzahl,
      preisBasis,
      istBrutto,
      preis: gwgRound2(preisCents / 100),
      rabatt,
      rabattName,
      rabattBetrag: gwgRound2(rabattCents / 100),
      nettoRoh: gwgRound2(nettoRohCents / 100),
      nettoNachRabatt: gwgRound2(nettoNachRabattCents / 100),
      nebenArt,
      nebenBetrag: gwgRound2(nebenBetragCents / 100),
      nebenBrutto,
      nebenNetto: gwgRound2(nebenNettoCents / 100),
      gesamtNetto,
      akStueck,
      vorsteuer,
      brutto,
      zahlung,
      kartenart,
    };
  }

  // Sicherer Fallback (sollte praktisch nie erreicht werden)
  const fallbackArt = gwgWaehleArt(artId, "gwg");
  return {
    art: fallbackArt,
    kategorie: "gwg",
    anzahl: 1,
    preisBasis: "stueck",
    istBrutto: false,
    preis: 500,
    rabatt: 0,
    rabattName: "Rabatt",
    rabattBetrag: 0,
    nettoRoh: 500,
    nettoNachRabatt: 500,
    nebenArt: "",
    nebenBetrag: 0,
    nebenBrutto: false,
    nebenNetto: 0,
    gesamtNetto: 500,
    akStueck: 500,
    vorsteuer: gwgRound2(500 * UST_REGEL / 100),
    brutto: gwgRound2(500 + (500 * UST_REGEL) / 100),
    zahlung: "ziel",
    kartenart: "",
  };
}

/** Erzeugt einen Sammelkauf mit mehreren GWG- und/oder normalen Positionen. */
function gwgErzeugeBarSammelkauf() {
  const gwgPool = GWG_ARTEN.filter(
    (a) =>
      gwgAbsErfuellt(a) &&
      a.min <= GWG_GRENZE_GWG - 20 &&
      a.max >= GWG_GRENZE_KLEIN + 10,
  );
  const normalPool = GWG_ARTEN.filter(
    (a) => !gwgAbsErfuellt(a) || a.max >= GWG_GRENZE_GWG + 100,
  );
  const verwendete = new Set();
  const positionen = [];
  // Gemischte oder reine GWG-Positionen zusammenstellen
  const gemischt = Math.random() < 0.5;

  /** Erzeugt eine noch nicht verwendete GWG-Position für den Sammelkauf. */
  const baueGwgPosition = () => {
    const kandidaten = gwgPool.filter((a) => !verwendete.has(a.id));
    if (!kandidaten.length) return null;
    const art = gwgPick(kandidaten);
    verwendete.add(art.id);
    const minCents = Math.max(gwgGwgMinCents(), Math.round(art.min * 100));
    const maxCents = Math.min(gwgGwgMaxCents(), Math.round(art.max * 100));
    const start = Math.ceil(minCents / 50) * 50;
    const ende = Math.floor(maxCents / 50) * 50;
    if (start > ende) return null;
    const akStueck = gwgRound2(gwgZufallInt(start, ende, 50) / 100);
    const anzahl = gwgPick([1, 1, 2, 3]);
    return {
      art,
      anzahl,
      akStueck,
      gesamt: gwgRound2(akStueck * anzahl),
      kategorie: "gwg",
    };
  };

  /** Erzeugt eine noch nicht verwendete normale Sachanlagen-Position für den Sammelkauf. */
  const baueNormalPosition = () => {
    const kandidaten = normalPool.filter((a) => !verwendete.has(a.id));
    if (!kandidaten.length) return null;
    const art = gwgPick(kandidaten);
    verwendete.add(art.id);
    const absOk = gwgAbsErfuellt(art);
    const minCents = absOk
      ? Math.max(gwgNormalMinCents(), Math.round(art.min * 100))
      : Math.max(3000, Math.round(art.min * 100));
    const maxCents = Math.round(art.max * 100);
    const start = Math.ceil(minCents / 50) * 50;
    const ende = Math.floor(maxCents / 50) * 50;
    if (start > ende) return null;
    const akStueck = gwgRound2(gwgZufallInt(start, ende, 50) / 100);
    const anzahl = gwgPick([1, 1, 2]);
    return {
      art,
      anzahl,
      akStueck,
      gesamt: gwgRound2(akStueck * anzahl),
      kategorie: "normal",
    };
  };

  if (gemischt) {
    const erstGwg = baueGwgPosition();
    if (erstGwg) positionen.push(erstGwg);
    const erstNormal = baueNormalPosition();
    if (erstNormal) positionen.push(erstNormal);
    if (positionen.length === 2 && Math.random() < 0.5) {
      const dritte =
        Math.random() < 0.5 ? baueGwgPosition() : baueNormalPosition();
      if (dritte) positionen.push(dritte);
    }
    if (
      !positionen.some((p) => p.kategorie === "gwg") ||
      !positionen.some((p) => p.kategorie === "normal")
    ) {
      positionen.length = 0;
    }
  }
  if (!positionen.length) {
    const anzahlArten = Math.min(gwgPool.length, gwgPick([2, 3, 3]));
    for (let i = 0; i < anzahlArten; i++) {
      const p = baueGwgPosition();
      if (p) positionen.push(p);
    }
  }
  // Reihenfolge der Positionen mischen
  for (let i = positionen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positionen[i], positionen[j]] = [positionen[j], positionen[i]];
  }

  const gesamtNetto = gwgRound2(
    positionen.reduce((summe, p) => summe + p.gesamt, 0),
  );
  const vorsteuer = gwgRound2((gesamtNetto * UST_REGEL) / 100);
  const brutto = gwgRound2(gesamtNetto + vorsteuer);
  const zahlung = Math.random() < 0.5 ? "bar" : "karte";
  const istGemischt = positionen.some((p) => p.kategorie === "normal");
  return {
    sammel: true,
    positionen,
    kategorie: istGemischt ? "gemischt" : "gwg",
    zahlung,
    kartenart: zahlung === "karte" ? gwgKartenart() : "",
    gesamtNetto,
    vorsteuer,
    brutto,
  };
}

/** Erzeugt Positionen für die GWG-Abschreibung zum Jahresende. */
function gwgErzeugeAbschreibungsPositionen(artId) {
  const moegliche = GWG_ARTEN.filter(
    (a) =>
      gwgAbsErfuellt(a) &&
      a.min <= GWG_GRENZE_GWG - 20 &&
      a.max >= GWG_GRENZE_KLEIN + 10,
  );
  const gewaehlt = [];
  const anzahlPositionen = gwgPick([1, 2, 2, 3]);
  for (let i = 0; i < anzahlPositionen; i++) {
    let pool = moegliche.filter(
      (a) => !gewaehlt.some((p) => p.art.id === a.id),
    );
    if (artId && i === 0) {
      const wunsch = pool.find((a) => a.id === artId);
      if (wunsch) pool = [wunsch];
    }
    if (!pool.length) break;
    const art = gwgPick(pool);
    const anzahl = gwgPick([1, 1, 2, 3]);
    let start = Math.ceil(((GWG_GRENZE_KLEIN + 1) * 100) / 50) * 50;
    let ende = Math.floor(((GWG_GRENZE_GWG - 0.5) * 100) / 50) * 50;
    let schritt = 50;
    if (start > ende) {
      start = Math.ceil((GWG_GRENZE_KLEIN + 0.01) * 100);
      ende = Math.floor(GWG_GRENZE_GWG * 100);
      schritt = 1;
    }
    if (start > ende) {
      start = gwgCent((GWG_GRENZE_KLEIN + GWG_GRENZE_GWG) / 2);
      ende = start;
    }
    const akStueckCents = gwgZufallInt(start, ende, schritt);
    const akStueck = gwgRound2(akStueckCents / 100);
    const gesamt = gwgRound2(akStueck * anzahl);
    gewaehlt.push({ art, anzahl, akStueck, gesamt });
  }
  const summe = gwgRound2(
    gewaehlt.reduce((summe, item) => summe + item.gesamt, 0),
  );
  return { positionen: gewaehlt, summe };
}

/** Formuliert den Geschäftsfalltext für einen Kauf oder Sammelkauf. */
function gwgKaufSatz(k) {
  if (k.positionen) {
    const teile = k.positionen.map((p) =>
      p.anzahl === 1
        ? `${p.art.artikel} (${gwgEuro(p.akStueck)} netto)`
        : `${p.anzahl} ${p.art.plural} (je ${gwgEuro(p.akStueck)} netto = ${gwgEuro(p.gesamt)})`,
    );
    const zahlungsEinleitung =
      k.zahlung === "bar" ? "gegen Barzahlung " : "";
    return `${k.kunde} kauft ${zahlungsEinleitung}folgende Wirtschaftsgüter: ${teile.join(", ")}. ${gwgZahlungText(k.zahlung, k.kartenart)}`;
  }
  const anzahlText =
    k.anzahl === 1 ? k.art.artikel : `${k.anzahl} ${k.art.plural}`;
  let preisText;
  if (k.preisBasis === "gesamt" && k.anzahl > 1) {
    preisText = `zu einem Gesamtpreis von ${gwgEuro(k.preis)} ${k.istBrutto ? "brutto" : "netto"}`;
  } else if (k.anzahl > 1) {
    preisText = `zum Preis von je ${gwgEuro(k.preis)} ${k.istBrutto ? "brutto" : "netto"}`;
  } else {
    preisText = `zum Preis von ${gwgEuro(k.preis)} ${k.istBrutto ? "brutto" : "netto"}`;
  }
  let satz = `${k.kunde} kauft ${anzahlText} ${preisText}`;
  if (k.rabatt > 0) {
    satz += `, abzüglich ${k.rabatt} % ${k.rabattName}`;
  }
  satz += ".";
  if (k.nebenBetrag > 0) {
    const betragText = `${gwgEuro(k.nebenBetrag)} ${k.nebenBrutto ? "brutto" : "netto"}`;
    if (k.anzahl > 1) {
      satz += ` Außerdem werden ${betragText} für die ${k.nebenArt} (für alle ${k.anzahl} ${k.art.plural}) berechnet.`;
    } else {
      satz += ` Außerdem sind auf dem zugehörigen Beleg ${betragText} für die ${k.nebenArt} aufgeführt.`;
    }
  }
  satz += ` ${gwgZahlungText(k.zahlung, k.kartenart)}`;
  return satz;
}

/** Liefert den Klartext eines Falls (Kauf oder Abschreibung). */
function gwgFallText(d) {
  if (d.typ === "abschreibung") {
    const teile = d.abschreibung.positionen.map((p) => {
      if (p.anzahl === 1) {
        return `${p.art.artikel} (${gwgEuro(p.akStueck)} netto)`;
      }
      return `${p.anzahl} ${p.art.plural} (je ${gwgEuro(p.akStueck)} netto = ${gwgEuro(p.gesamt)})`;
    });
    return `${d.kunde} hat im Laufe des Geschäftsjahres folgende Wirtschaftsgüter angeschafft: ${teile.join("; ")}. Bilde den Buchungssatz zur Abschreibung am 31.12.`;
  }
  return gwgKaufSatz(d.kauf);
}

/** Liefert die HTML-Darstellung eines Falls (Kauf oder Abschreibung). */
function gwgFallHtml(d) {
  if (d.typ === "abschreibung") {
    const li = d.abschreibung.positionen
      .map((p) => {
        if (p.anzahl === 1) {
          return `<li>${gwgEsc(p.art.artikel)}: ${gwgEuro(p.akStueck)} netto</li>`;
        }
        return `<li>${gwgEsc(String(p.anzahl))} ${gwgEsc(p.art.plural)}: je ${gwgEuro(p.akStueck)} netto = ${gwgEuro(p.gesamt)}</li>`;
      })
      .join("");
    return `
      <p style="margin:0 0 6px;">${gwgEsc(d.kunde)} hat im Laufe des Geschäftsjahres folgende Wirtschaftsgüter angeschafft:</p>
      <ul style="margin:4px 0 6px 20px;padding:0;">${li}</ul>
      <p style="margin:0;">Bilde den Buchungssatz zur Abschreibung am 31.12.</p>`;
  }
  return `<p style="margin:0 0 6px;">${gwgEsc(gwgKaufSatz(d.kauf))}</p>`;
}

/** Baut die HTML-Buchungssatzdarstellung mit Soll- und Habenseite. */
function gwgBuchungHtml(soll, haben) {
  /** Erzeugt die Buchungssatztabelle für eine Haben-Gegenbuchung. */
  const makeTable = (hKonto, hBetrag) => {
    let rows = "";
    soll.forEach((p, i) => {
      const letzteZeile = i === soll.length - 1;
      rows += `<tr>
        <td style="border-width:0;min-width:105px;">${gwgEsc(p.konto)}</td>
        <td style="border-width:0;text-align:right;min-width:120px;">${gwgEuro(p.betrag)}</td>
        <td style="border-width:0;text-align:center;min-width:40px;">${letzteZeile ? "an" : ""}</td>
        <td style="border-width:0;min-width:105px;">${letzteZeile ? gwgEsc(hKonto) : ""}</td>
        <td style="border-width:0;text-align:right;min-width:120px;">${letzteZeile ? gwgEuro(hBetrag) : ""}</td>
      </tr>`;
    });
    return `<table style="border:1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;width:100%;max-width:640px;margin:0 0 8px;">${rows}</table>`;
  };
  const prim = haben[0] || { konto: "", betrag: 0 };
  let html = makeTable(prim.konto, prim.betrag);
  if (Array.isArray(prim.alternativ)) {
    prim.alternativ.forEach((konto) => {
      html += `<div style="margin:2px 0 3px;font-size:13px;color:#5a6672;">Alternative (auch richtig):</div>`;
      html += makeTable(konto, prim.betrag);
    });
  }
  return html;
}

/** Liefert die Kategorie einer Sammelkauf-Position. */
function gwgPositionKategorie(p) {
  return p.kategorie || gwgKlassifiziere(p.akStueck, p.art);
}

/** Liefert das Buchungskonto einer Sammelkauf-Position. */
function gwgPositionKonto(p) {
  const kategorie = gwgPositionKategorie(p);
  if (kategorie === "klein") return GWG_KONTO_KLEIN;
  if (kategorie === "normal") return gwgKontoFuerArt(p.art);
  return GWG_KONTO_GWG;
}

/** Baut die ausführliche HTML-Lösung zur Anschaffungskosten- und GWG-Einordnung. */
function gwgKaufLoesungHtml(k) {
  const euro = gwgEuro;
  const tabStart = `<table style="border:none; font-size:15px; margin:4px 0 8px; border-collapse:collapse;">`;
  /** Erzeugt eine Lösungszeile mit Beschriftung und Wert. */
  const zeile = (label, wert, style = "") =>
    `<tr${style ? ` style="${style}"` : ""}>
      <td style="min-width:340px; padding:2px 12px 2px 0;${style.includes("color") ? style.match(/color:[^;]+/)?.[0] : ""}">${label}</td>
      <td style="text-align:right; min-width:130px; padding:2px 0;${style.includes("color") ? style.match(/color:[^;]+/)?.[0] : ""}">${wert}</td>
    </tr>`;
  /** Erzeugt eine hervorgehobene Summenzeile mit Beschriftung und Wert. */
  const summenZeile = (label, wert) =>
    `<tr style="border-top:2px solid #555; font-weight:700;">
      <td style="padding:4px 12px 2px 0;">${label}</td>
      <td style="text-align:right; padding:4px 0;"><span class="val">${wert}</span></td>
    </tr>`;
  // Lösung für Sammel- bzw. Einzelkauf aufbauen
  let html = "";
  if (k.positionen) {
    html += tabStart;
    k.positionen.forEach((p) => {
      const label =
        p.anzahl === 1
          ? `${gwgEsc(p.art.name)} (netto)`
          : `${p.anzahl} × ${gwgEsc(p.art.name)} (je ${euro(p.akStueck)} netto)`;
      html += zeile(label, euro(p.gesamt));
    });
    html += summenZeile("= Anschaffungskosten (netto gesamt)", euro(k.gesamtNetto));
    html += `</table>`;
    const hatNormal = k.positionen.some(
      (p) => gwgPositionKategorie(p) === "normal",
    );
    if (hatNormal) {
      html += `<p style="margin:2px 0 6px;"><strong>Hinweis:</strong> Gemischter Einkauf – GWG und normale Sachanlagen werden getrennt gebucht.</p>`;
    }
    k.positionen.forEach((p) => {
      const absOk = gwgAbsErfuellt(p.art);
      const kategorie = gwgPositionKategorie(p);
      const konto = gwgPositionKonto(p);
      const name =
        p.anzahl === 1
          ? gwgEsc(p.art.name)
          : `${p.anzahl} × ${gwgEsc(p.art.name)}`;
      html += `<p style="margin:8px 0 2px;"><strong>${name}</strong> – Anschaffungskosten netto pro Stück: <strong>${euro(p.akStueck)}</strong></p>`;
      html += gwgAbsTabelleHtml(p.art);
      let einordnung;
      if (kategorie === "klein") {
        einordnung = `${euro(p.akStueck)} ≤ ${euro(GWG_GRENZE_KLEIN)} → <strong>Kleingut</strong>; sofortiger Aufwand, Konto ${gwgEsc(konto)}.`;
      } else if (kategorie === "gwg") {
        einordnung = `${euro(p.akStueck)} liegt zwischen ${euro(GWG_GRENZE_KLEIN + 0.01)} und ${euro(GWG_GRENZE_GWG)} → <strong>GWG</strong>, Konto ${gwgEsc(konto)}; am Jahresende voll abschreiben.`;
      } else if (!absOk) {
        einordnung = `ABS-Regel nicht erfüllt → <strong>normale Sachanlage</strong>, Konto ${gwgEsc(konto)}; Aktivierung unabhängig vom Preis, Abschreibung über die Nutzungsdauer.`;
      } else {
        einordnung = `${euro(p.akStueck)} ab ${euro(GWG_GRENZE_GWG + 0.01)} → <strong>normale Sachanlage</strong>, Konto ${gwgEsc(konto)}; Abschreibung über die Nutzungsdauer.`;
      }
      html += `<p style="margin:0 0 4px;"><strong>Einordnung:</strong> ${einordnung}</p>`;
    });
    return html;
  }
  const mehr = k.anzahl > 1;
  const gesamtBasis = k.preisBasis === "gesamt" && mehr;
  const basis = gesamtBasis ? "Gesamtpreis" : "Anschaffungspreis";
  const basisNettoLabel = mehr && !gesamtBasis
    ? `${basis} (netto je Stück)`
    : `${basis} (netto)`;
  html += tabStart;
  if (k.istBrutto) {
    html += zeile(
      mehr && !gesamtBasis ? `${basis} (brutto je Stück)` : `${basis} (brutto)`,
      euro(k.preis),
    );
    html += zeile(
      `= ${basis} (netto${mehr && !gesamtBasis ? " je Stück" : ""}) (${euro(k.preis)} : ${(1 + UST_REGEL / 100).toLocaleString("de-DE")})`,
      euro(k.nettoRoh),
    );
  } else {
    html += zeile(basisNettoLabel, euro(k.nettoRoh));
  }
  if (k.rabatt > 0) {
    html += zeile(
      `− Anschaffungspreisminderung (${gwgEsc(k.rabattName)} ${k.rabatt} %)`,
      `− ${euro(k.rabattBetrag)}`,
      "color:#c0392b;",
    );
  }
  if (mehr && !gesamtBasis) {
    const zwischen = gwgRound2(k.nettoNachRabatt * k.anzahl);
    html += zeile(
      `= Zwischensumme netto (${k.anzahl} × ${euro(k.nettoNachRabatt)})`,
      euro(zwischen),
    );
  }
  if (k.nebenBetrag > 0) {
    const nebenLabel = `${gwgEsc(k.nebenArt)}${k.nebenBrutto ? `, ${euro(k.nebenBetrag)} brutto` : ""}`;
    html += zeile(
      `+ Anschaffungsnebenkosten (${nebenLabel})`,
      `+ ${euro(k.nebenNetto)}`,
      "color:#1e7e5e;",
    );
  }
  if (mehr) {
    html += zeile(
      "= Anschaffungskosten (netto gesamt)",
      `<strong>${euro(k.gesamtNetto)}</strong>`,
    );
    html += summenZeile(
      `= Anschaffungskosten (netto pro Stück) (${euro(k.gesamtNetto)} : ${k.anzahl})`,
      euro(k.akStueck),
    );
  } else {
    html += summenZeile("= Anschaffungskosten (netto)", euro(k.gesamtNetto));
  }
  html += `</table>`;
  html += gwgAbsTabelleHtml(k.art);
  if (!gwgAbsErfuellt(k.art)) {
    html += `<p style="margin:2px 0 4px;"><strong>Einordnung:</strong> ABS-Regel nicht erfüllt → <strong>normale Sachanlage</strong>, Konto ${gwgEsc(gwgKontoFuerArt(k.art))}; Aktivierung unabhängig vom Preis, Abschreibung über die Nutzungsdauer.</p>`;
  } else if (k.kategorie === "klein") {
    html += `<p style="margin:2px 0 4px;"><strong>Einordnung:</strong> ${euro(k.akStueck)} ≤ ${euro(GWG_GRENZE_KLEIN)} → <strong>Kleingut</strong>; sofortiger Aufwand, Konto ${gwgEsc(GWG_KONTO_KLEIN)}.</p>`;
  } else if (k.kategorie === "gwg") {
    html += `<p style="margin:2px 0 4px;"><strong>Einordnung:</strong> ${euro(k.akStueck)} liegt zwischen ${euro(GWG_GRENZE_KLEIN + 0.01)} und ${euro(GWG_GRENZE_GWG)} → <strong>GWG</strong>, Konto ${gwgEsc(GWG_KONTO_GWG)}; am Jahresende voll abschreiben.</p>`;
  } else {
    html += `<p style="margin:2px 0 4px;"><strong>Einordnung:</strong> ${euro(k.akStueck)} ab ${euro(GWG_GRENZE_GWG + 0.01)} → <strong>normale Sachanlage</strong>, Konto ${gwgEsc(gwgKontoFuerArt(k.art))}; Abschreibung über die Nutzungsdauer.</p>`;
  }
  return html;
}

/** Liefert Soll- und Habenbuchungen für einen Kauf oder Sammelkauf. */
function gwgKaufBuchung(k) {
  // Sammelkauf: Beträge je Konto zusammenfassen; Einzelkauf: direkt buchen
  if (k.positionen) {
    const summen = new Map();
    k.positionen.forEach((p) => {
      const konto = gwgPositionKonto(p);
      summen.set(konto, gwgRound2((summen.get(konto) || 0) + p.gesamt));
    });
    const soll = Array.from(summen.entries())
      .sort(([a], [b]) => a.localeCompare(b, "de"))
      .map(([konto, betrag]) => ({ konto, betrag }));
    soll.push({ konto: GWG_VORST, betrag: k.vorsteuer });
    return {
      soll,
      haben: [{ konto: gwgZahlungKonto(k.zahlung), betrag: k.brutto }],
    };
  }
  const konto =
    k.kategorie === "klein"
      ? GWG_KONTO_KLEIN
      : k.kategorie === "gwg"
        ? GWG_KONTO_GWG
        : gwgKontoFuerArt(k.art);
  const soll = [
    { konto, betrag: k.gesamtNetto },
    { konto: GWG_VORST, betrag: k.vorsteuer },
  ];
  const haben = [
    {
      konto: gwgZahlungKonto(k.zahlung),
      betrag: k.brutto,
      alternativ:
        k.kategorie === "gwg" || k.kategorie === "klein" ? [] : [],
    },
  ];
  return { soll, haben };
}

/** Liefert den Buchungssatz für die GWG-Abschreibung zum 31.12. */
function gwgAbschreibungBuchung(betrag) {
  return {
    soll: [{ konto: GWG_KONTO_ABGWG, betrag }],
    haben: [{ konto: GWG_KONTO_GWG, betrag }],
  };
}

/** Erzeugt die Teilaufgaben mit Punktzahl und Lösung aus den Fällen. */
function gwgAufgaben(d) {
  const tasks = [];
  // Kauf- und Abschreibungsfälle in Teilaufgaben umwandeln
  (d.faelle || []).forEach((fall) => {
    if (fall.typ === "kauf" && fall.kauf) {
      const k = fall.kauf;
      const buchung = gwgKaufBuchung(k);
      let punkte = buchung.soll.length + buchung.haben.length;
      if (!k.positionen) {
        if (k.rabatt > 0) punkte += 1;
        if (k.nebenBetrag > 0) punkte += 1;
      } else {
        k.positionen.forEach((p) => {
          if (p.rabatt > 0) punkte += 1;
          if (p.nebenBetrag > 0) punkte += 1;
        });
      }
      tasks.push({
        text: "Bilde den Buchungssatz für den Kauf.",
        punkte,
        loesungHtml:
          gwgKaufLoesungHtml(k) +
          gwgBuchungHtml(buchung.soll, buchung.haben),
      });
    } else if (fall.typ === "abschreibung" && fall.abschreibung) {
      const summe = fall.abschreibung.summe;
      const buchung = gwgAbschreibungBuchung(summe);
      tasks.push({
        text: "Bilde den Buchungssatz für die Abschreibung zum 31.12. des Geschäftsjahres.",
        punkte: 2,
        loesungHtml:
          `<p style="margin:2px 0 4px;">${fall.abschreibung.positionen
            .map((p) =>
              p.anzahl === 1
                ? `${gwgEsc(p.art.artikel)}: ${gwgEuro(p.akStueck)}`
                : `${p.anzahl} ${gwgEsc(p.art.plural)}: ${gwgEuro(p.gesamt)} (je ${gwgEuro(p.akStueck)})`,
            )
            .join(" + ")} = <strong>${gwgEuro(summe)}</strong></p>` +
          `<p style="margin:2px 0 4px;">Alle Positionen liegen mit den Anschaffungskosten netto pro Stück zwischen ${gwgEuro(GWG_GRENZE_KLEIN + 0.01)} und ${gwgEuro(GWG_GRENZE_GWG)} und erfüllen die ABS-Regel → GWG.</p>` +
          `<p style="margin:2px 0 6px;">GWG werden im Jahr der Anschaffung vollständig abgeschrieben – unabhängig vom Anschaffungsmonat.</p>` +
          gwgBuchungHtml(buchung.soll, buchung.haben),
      });
    }
  });
  return tasks;
}

/** Summiert die Punkte aller Aufgaben. */
function gwgGesamtPunkte(tasks) {
  return tasks.reduce((summe, t) => summe + t.punkte, 0);
}

/** Formatiert eine Zahl mit Komma und zwei Nachkommastellen für URL-Parameter. */
function gwgZahlParam(wert) {
  return (Number(wert) || 0).toFixed(2).replace(".", ",");
}

/** Schreibt das heutige Datum als Tag, Monat und Jahr in die URL-Parameter. */
function gwgDatumParams(params) {
  const now = new Date();
  params.set("tag", String(now.getDate()).padStart(2, "0"));
  params.set("monat", String(now.getMonth() + 1).padStart(2, "0"));
  params.set("jahr", String(now.getFullYear()));
}

/** Wählt einen passenden Rechnungslieferanten aus den YAML-Unternehmen. */
function gwgRechnungLieferant(k) {
  const alle = (window.yamlData || [])
    .map((item) => item?.unternehmen)
    .filter(
      (u) =>
        u?.name && String(u.branche || "").trim() !== "Modellunternehmen",
    )
    .map((u) => u.name);
  const vorhanden = new Set(alle);
  const artId = k && k.art ? k.art.id : "";
  const moebel = [
    "aktenschrank",
    "buerostuhl",
    "schreibtisch",
    "einbauschrank",
    "regal",
    "bueroleuchte",
  ];
  const werkzeug = ["bohrmaschine", "akkuschrauber"];
  const wunsch = moebel.includes(artId)
    ? ["AB Möbel"]
    : werkzeug.includes(artId)
      ? ["BauMeister", "MachinePro", "Präzisions-Maschinen", "E.T.U."]
      : [
          "Bürosysteme Altan",
          "Bürosysteme Öztürk",
          "Office 2000",
          "Elektro World",
          "SmartTrade",
          "TechMarkt Würzburg",
        ];
  const kunde = String(k?.kunde || "").trim();
  const kandidaten = wunsch.filter(
    (name) => vorhanden.has(name) && name !== kunde,
  );
  if (kandidaten.length) return gwgPick(kandidaten);
  if (moebel.includes(artId)) {
    const moebelErsatz = ["StadtKauf Nürnberg"].filter(
      (name) => vorhanden.has(name) && name !== kunde,
    );
    if (moebelErsatz.length) return gwgPick(moebelErsatz);
  }
  const ersatz = alle.filter((name) => name !== kunde);
  return ersatz.length ? gwgPick(ersatz) : "";
}

/** Baut die URL für eine Rechnung bzw. einen Kassenbon zum Kauffall. */
function gwgRechnungUrl(k) {
  if (k.positionen) return gwgKassenbonUrl(k);
  const params = new URLSearchParams();
  params.set("beleg", "rechnung");
  const lieferer = gwgRechnungLieferant(k);
  if (lieferer) params.set("lieferer", lieferer);
  const gesamtPreis = k.preisBasis === "gesamt" && k.anzahl > 1;
  if (gesamtPreis) {
    params.set("artikel1", `${k.anzahl} ${k.art.plural}`);
    params.set("menge1", "1");
    params.set("einheit1", "");
  } else {
    params.set("artikel1", k.art.name);
    params.set("menge1", String(k.anzahl));
    params.set("einheit1", "Stück");
  }
  params.set("einzelpreis1", gwgZahlParam(k.nettoRoh));
  params.set("umsatzsteuer", String(UST_REGEL));
  if (k.rabatt > 0) params.set("rabatt", String(k.rabatt));
  if (k.nebenNetto > 0) {
    params.set("bezugskosten", gwgZahlParam(k.nebenNetto));
    params.set("bezugskostenart", k.nebenArt);
  }
  gwgDatumParams(params);
  if (k.kunde && !/^\[/.test(k.kunde)) params.set("kunde", k.kunde);
  return `belege.html?${params.toString()}`;
}

/** Wählt einen passenden Einzelhandelshändler für den Kassenbon. */
function gwgKassenbonHaendler(k) {
  const passend = (window.yamlData || [])
    .map((item) => item?.unternehmen)
    .filter(
      (u) => u?.name && String(u.branche || "").trim() === "Einzelhandel",
    )
    .map((u) => u.name);
  if (!passend.length) return "Elektro World";
  const ids = k && k.positionen
    ? k.positionen.map((p) => p.art.id)
    : [k && k.art ? k.art.id : ""];
  const moebel = [
    "aktenschrank",
    "buerostuhl",
    "schreibtisch",
    "empfangstresen",
    "einbauschrank",
    "regal",
    "bueroleuchte",
  ];
  const alleMoebel = ids.every((id) => moebel.includes(id));
  const alleElektro = ids.every((id) => !moebel.includes(id));
  const kunde = String(k?.kunde || "").trim();
  const wunsch = alleMoebel
    ? ["AB Möbel"]
    : alleElektro
      ? ["Elektro World", "SmartTrade", "TechMarkt Würzburg"]
      : ["StadtKauf Nürnberg"];
  const kandidaten = passend.filter(
    (name) => wunsch.includes(name) && name !== kunde,
  );
  if (kandidaten.length) return gwgPick(kandidaten);
  if (alleMoebel) {
    const moebelErsatz = passend.filter(
      (name) => name === "StadtKauf Nürnberg" && name !== kunde,
    );
    if (moebelErsatz.length) return gwgPick(moebelErsatz);
  }
  const ersatz = passend.filter((name) => name !== kunde);
  return gwgPick(ersatz.length ? ersatz : passend);
}

/** Baut die Beleg-URL für einen Kassenbon aus den Kauffall-Daten. */
function gwgKassenbonUrl(k) {
  const params = new URLSearchParams();
  params.set("beleg", "kassenbon");
  params.set("art", "kassenbon2.svg");
  if (k.positionen) {
    k.positionen.slice(0, 3).forEach((p, i) => {
      const suffix = i === 0 ? "" : String(i + 1);
      params.set(
        "bezeichnung" + suffix,
        p.anzahl > 1 ? `${p.anzahl} ${p.art.plural}` : p.art.name,
      );
      params.set("netto" + suffix, gwgZahlParam(p.gesamt));
      params.set("ust" + suffix, String(UST_REGEL));
    });
  } else {
    params.set(
      "bezeichnung",
      k.anzahl > 1 ? `${k.anzahl} ${k.art.plural}` : k.art.name,
    );
    params.set("netto", gwgZahlParam(k.gesamtNetto));
    params.set("ust", String(UST_REGEL));
  }
  params.set(
    "zahlungsart",
    k.zahlung === "karte" ? k.kartenart || "Girocard" : "Barzahlung",
  );
  params.set("iceer", gwgKassenbonHaendler(k));
  gwgDatumParams(params);
  if (k.kunde && !/^\[/.test(k.kunde)) params.set("kunde", k.kunde);
  return `belege.html?${params.toString()}`;
}

/** Erzeugt Beleg-Buttons (Rechnung oder Kassenbon) für alle Kauf-Fälle. */
function renderBelegButtons() {
  const d = letzteGwgAufgabe;
  const col = document.getElementById("button-column");
  if (!col || !d) return;
  col.innerHTML = "";
  (d.faelle || []).forEach((fall, index) => {
    if (fall.typ !== "kauf" || !fall.kauf) return;
    const k = fall.kauf;
    const istKassenbon =
      k.zahlung === "bar" || k.zahlung === "karte";
    const url = istKassenbon ? gwgKassenbonUrl(k) : gwgRechnungUrl(k);
    const belegName = istKassenbon ? "Kassenbon" : "Rechnung";
    const wrap = document.createElement("div");
    wrap.style.margin = "12px 0";
    wrap.innerHTML = `
      <button class="geschaeftsfall-beleg-button"
        data-url="${url.replace(/&/g, "&amp;")}"
        data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
        title="${belegName} für Aufgabe ${index + 1} erstellen"
        style="width:100%; padding:10px 12px; font-size:14px; margin-bottom:8px;">
        ${index + 1}. ${belegName} erstellen
      </button>`;
    col.appendChild(wrap);
  });
}

/** Zeigt Geschäftsfälle und Lösungen der aktuellen GWG-Aufgabe an. */
function renderAufgaben() {
  const d = letzteGwgAufgabe;
  const container = document.getElementById("Container");
  if (!container || !d) return;
  const tasks = gwgAufgaben(d);
  const faelle = d.faelle || [];
  const mehrere = tasks.length > 1;

  // Aufgaben- und Lösungsbereich aus den Fällen erzeugen
  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Geringwertige Wirtschaftsgüter (GWG)</h2>
      ${
        mehrere
          ? `<p style="margin:0 0 12px; max-width:1000px;">Bilde jeweils den Buchungssatz zu den Geschäftsfällen.</p>`
          : ""
      }
      ${faelle
        .map(
          (fall, i) => `
        <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                    padding:12px 18px; margin-bottom:12px; max-width: 1000px">
          <strong>Geschäftsfall${faelle.length > 1 ? " " + (i + 1) : ""}:</strong>
          ${gwgFallHtml(fall)}
          ${
            mehrere
              ? ""
              : `<p style="margin:8px 0 0;">${gwgEsc(tasks[i] ? tasks[i].text : "Bilde den Buchungssatz.")}</p>`
          }
        </div>`,
        )
        .join("")}
    </div>

    <div class="loesung-section">
      <h2 class="loesung">Lösung</h2>
      ${tasks
        .map(
          (t, i) => `
        <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                    padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
            <strong>Aufgabe ${i + 1}</strong>
            <span style="display:inline-block; padding:2px 10px; border-radius:12px;
                         background:#eceff3; color:#5a6672; font-size:12px; font-weight:600;
                         line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">
              ${MoodleAiText.punkteText(t.punkte)}
            </span>
          </div>${t.loesungHtml}
        </div>
      `,
        )
        .join("")}
    </div>
  `;
  if (typeof window.gwgAktualisiereKiPrompt === "function") {
    window.gwgAktualisiereKiPrompt();
  }
}

/** Liest die Anzahl der Fälle aus dem Eingabefeld und begrenzt sie auf 1 bis 20. */
function gwgLeseAnzahl() {
  const feld = document.getElementById("gwgAnzahlInput");
  let anzahl = parseInt(feld?.value, 10);
  if (!Number.isFinite(anzahl) || anzahl < 1) anzahl = 1;
  anzahl = Math.min(20, Math.max(1, anzahl));
  if (feld && feld.value !== String(anzahl)) feld.value = String(anzahl);
  return anzahl;
}

/** Baut eine zufällige GWG-Aufgabe mit Kauf- und optionalen Abschreibungsfällen. */
function gwgBaueDaten() {
  const anzahl = gwgLeseAnzahl();
  const mitAbschreibung = !!document.getElementById("gwgAbschreibungCheckbox")
    ?.checked;
  const typen = [];
  for (let i = 0; i < anzahl; i++) {
    typen.push(
      mitAbschreibung && Math.random() < 0.4 ? "abschreibung" : "kauf",
    );
  }
  if (mitAbschreibung && anzahl >= 2) {
    if (!typen.includes("abschreibung")) {
      typen[Math.floor(Math.random() * typen.length)] = "abschreibung";
    }
    if (!typen.includes("kauf")) {
      typen[Math.floor(Math.random() * typen.length)] = "kauf";
    }
  }
  for (let i = typen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [typen[i], typen[j]] = [typen[j], typen[i]];
  }

  // Fälle aus den gewählten Typen erzeugen
  const faelle = typen.map((typ, index) => {
    const nr = index + 1;
    if (typ === "abschreibung") {
      return {
        nr,
        typ,
        kunde: gwgKunde,
        abschreibung: gwgErzeugeAbschreibungsPositionen(""),
      };
    }
    const kauf =
      Math.random() < 0.25
        ? gwgErzeugeBarSammelkauf()
        : gwgErzeugeKauf("", "", false, "");
    kauf.kunde = gwgKunde;
    return {
      nr,
      typ: "kauf",
      kunde: gwgKunde,
      kauf,
    };
  });
  return { kunde: gwgKunde, anzahl, faelle };
}

/** Liest die Grenzwerte, erzeugt eine neue GWG-Aufgabe und rendert sie. */
function zeigeGwgAufgabe() {
  if (typeof gwgLeseGrenzwerteAusInputs === "function") {
    gwgLeseGrenzwerteAusInputs();
  }
  letzteGwgAufgabe = gwgBaueDaten();
  renderAufgaben();
  renderBelegButtons();
}

/** Erzeugt und zeigt eine zufällige GWG-Aufgabe. */
function zeigeZufaelligeGwgAufgabe() {
  zeigeGwgAufgabe();
}

/** Erzeugt und zeigt eine GWG-Aufgabe mit den aktuellen Einstellungen. */
function zeigeGwgAufgabeMitEinstellungen() {
  zeigeGwgAufgabe();
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

/** Liefert den Grundprompt für den KI-Assistenten zum Thema GWG. */
function gwgKiBasePrompt() {
  return `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10).
Thema: Geringwertige Wirtschaftsgüter (GWG) – Anschaffungskosten, ABS-Regel, Einordnung und Buchungssätze.

## Deine Rolle
- Die Aufgaben verlangen ausschließlich das Bilden von Buchungssätzen zu GWG.
- Gib KEINE fertigen Lösungen oder Buchungssätze vor.
- Führe die Schüler durch gezielte Fragen und Hinweise (Sokratische Methode).
- Einfache Sprache, kurze Antworten (max. 2–3 Sätze pro Nachricht).
- Gelegentlich Emojis 🙂📘.

## Fachwissen

### GWG-Regel (Anschaffungskosten netto pro Stück)
- bis ${GWG_GRENZE_KLEIN.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €: Kleingut → sofortiger Aufwand, Konto ${GWG_KONTO_KLEIN}
- ${(GWG_GRENZE_KLEIN + 0.01).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € bis ${GWG_GRENZE_GWG.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €: geringwertiges Wirtschaftsgut (GWG), Konto ${GWG_KONTO_GWG}; am Jahresende vollständig abschreiben: ${GWG_KONTO_ABGWG} an ${GWG_KONTO_GWG}
- ab ${(GWG_GRENZE_GWG + 0.01).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €: normale Sachanlage (z. B. ${GWG_GESCHENK_KONTO_0860}, ${GWG_GESCHENK_KONTO_0870} oder ${GWG_GESCHENK_KONTO_0700}); Abschreibung über die Nutzungsdauer

### ABS-Regel
Ein Wirtschaftsgut ist nur dann ein GWG, wenn es
- abnutzbar,
- beweglich und
- selbständig nutzbar ist.
Ist die ABS-Regel nicht erfüllt, wird das Wirtschaftsgut als normale Sachanlage aktiviert – unabhängig vom Preis (z. B. Computermonitor auf ${GWG_GESCHENK_KONTO_0860}).

### Anschaffungskosten
- Es zählen die Anschaffungskosten netto und pro Stück.
- Rabatte werden vom Nettoanschaffungspreis abgezogen.
- Anschaffungsnebenkosten (z. B. Lieferung, Softwareinstallation, Einrichtung) gehören zu den Anschaffungskosten.
- Bei mehreren gleichen Gütern werden die gesamten Anschaffungskosten durch die Stückzahl geteilt.

### Konten
- ${GWG_KONTO_KLEIN} = Kleingut (bis ${GWG_GRENZE_KLEIN.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €)
- ${GWG_KONTO_GWG} = Geringwertige Wirtschaftsgüter
- ${GWG_KONTO_ABGWG} = Abschreibungen auf GWG
- ${GWG_VORST} = Vorsteuer (19 %)
- ${GWG_VE} = Verbindlichkeiten aus Lieferungen und Leistungen
- ${GWG_BK} = Bank (auch Kartenzahlung)
- ${GWG_KA} = Kasse (Barzahlung)
- ${GWG_GESCHENK_KONTO_0860} / ${GWG_GESCHENK_KONTO_0870} / ${GWG_GESCHENK_KONTO_0700} = normale Sachanlagen

### Buchungssätze
Kauf:
- Kleingut: ${GWG_KONTO_KLEIN} … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
- GWG: ${GWG_KONTO_GWG} … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
- Normale Sachanlage: Anlagenkonto … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
- Gemischter Einkauf (GWG und normale Sachanlage auf einem Beleg): getrennt buchen – GWG auf ${GWG_KONTO_GWG}, normale Sachanlage auf dem jeweiligen Anlagekonto, dazu ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
Abschreibung GWG zum 31.12.:
${GWG_KONTO_ABGWG} … an ${GWG_KONTO_GWG} …

## Was du NICHT tust
- Fertige Buchungssätze oder Rechenwege nennen, bevor der Schüler selbst darauf gekommen ist.

---
###AUFGABEN###
`;
}

/** Baut den KI-Prompt mit den aktuellen Geschäftsfällen und der Lösung. */
function erstelleKiPromptText() {
  if (!letzteGwgAufgabe) {
    return gwgKiBasePrompt().replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
  const d = letzteGwgAufgabe;
  const tasks = gwgAufgaben(d);
  const loesung = tasks
    .map(
      (t, i) =>
        `Aufgabe ${i + 1}: ${t.text}\n${t.loesungHtml
          .replace(/<[^>]*>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/\s+/g, " ")
          .trim()}`,
    )
    .join("\n\n");
  const fallText = (d.faelle || [])
    .map(
      (fall, i) =>
        `Geschäftsfall ${i + 1}: ${gwgFallText(fall)}`,
    )
    .join("\n\n");
  const kontext = `
## Geschäftsfälle
${fallText}

## Lösung (nur für den Assistenten – dem Schüler nicht zeigen!)
${loesung}
`;
  return gwgKiBasePrompt().replace("###AUFGABEN###", kontext);
}

/** Kopiert den KI-Prompt für GWG in die Zwischenablage und bestätigt den Erfolg. */
function kopiereKiPromptGwg() {
  const text = erstelleKiPromptText();
  navigator.clipboard
    .writeText(text)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const orig = btn.innerHTML;
      btn.innerHTML = "✓ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() => {
      zeigeModal("Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.");
    });
}

/** Blendet die Prompt-Vorschau ein oder aus und aktualisiert sie. */
function toggleKiPromptVorschauGwg() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.textContent = erstelleKiPromptText();
    vorschau.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▴";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▾";
  }
}

/** Aktualisiert die KI-Prompt-Vorschau, falls sie gerade sichtbar ist. */
window.gwgAktualisiereKiPrompt = function () {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
};

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

/** Baut den Moodle-KI-Prompt mit GWG-spezifischen Zusatzregeln. */
function gwgMoodlePrompt(d) {
  const anzahl = gwgAufgaben(d).length;
  return (
    MoodleAiText.basisPrompt(anzahl, {
      bereich: "Geringwertige Wirtschaftsgüter (GWG), Anschaffungskosten, ABS-Regel und Buchungssätze",
    }) +
    `

ZUSATZREGELN FÜR GERINGWERTIGE WIRTSCHAFTSGÜTER (GWG)
- Es zählen die Anschaffungskosten netto und pro Stück.
- Bis ${gwgEuro(GWG_GRENZE_KLEIN)}: Kleingut, sofortiger Aufwand auf ${GWG_KONTO_KLEIN}.
- ${gwgEuro(GWG_GRENZE_KLEIN + 0.01)} bis ${gwgEuro(GWG_GRENZE_GWG)}: GWG, Konto ${GWG_KONTO_GWG}; am Jahresende vollständig abschreiben mit ${GWG_KONTO_ABGWG} an ${GWG_KONTO_GWG}.
- Ab ${gwgEuro(GWG_GRENZE_GWG + 0.01)}: normale Sachanlage, Abschreibung über die Nutzungsdauer.
- Die ABS-Regel muss erfüllt sein: abnutzbar, beweglich und selbständig nutzbar. Ist sie nicht erfüllt (z. B. Computermonitor oder Laserdrucker – nur mit Computer/Netzwerk nutzbar), wird das Wirtschaftsgut als normale Sachanlage aktiviert (z. B. 0860 BM), unabhängig vom Preis.
- Bewerte ausschließlich die Schülerantwort und übernimm keine Werte aus der Musterlösung in die Schülerantwort. Abweichungen bei Wert, Konto oder Seite ergeben 0 Punkte für den betroffenen Block.`
  );
}

/** Baut das Bepunktungsschema für den Moodle-KI-Export der GWG-Aufgabe. */
function erstelleMoodleMarkschemeGwg(d, inhalt) {
  const tasks = gwgAufgaben(d);
  const punkte = gwgGesamtPunkte(tasks);
  let ms = "BEPUNKTUNGSSCHEMA\n\n";
  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  }
  ms += "VERBINDLICHE WERTE\n";
  (d.faelle || []).forEach((fall, i) => {
    ms += `Geschäftsfall ${i + 1}: ${gwgFallText(fall)}\n\n`;
  });
  tasks.forEach((t, i) => {
    ms += `AUFGABE ${i + 1} (${MoodleAiText.punkteText(t.punkte)})\n`;
    ms += `  ${t.text}\n`;
    ms += `  ${t.loesungHtml
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim()}\n\n`;
  });
  ms += `GESAMT: ${punkte} Punkte\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Ein Buchungssatz wird je notwendigem Konto bepunktet (Kontonummer, Kontenbezeichnung/Abkürzung und Betrag = ein Block = 1 Punkt).\n";
  ms += "- Je 1 Zusatzpunkt, wenn eine Anschaffungspreisminderung (Rabatt) oder Anschaffungsnebenkosten zu berücksichtigen sind.\n";
  ms += "- Der Punkt für ein Konto setzt richtige Kontoart, richtigen Betrag und richtige Seite voraus.\n";
  ms += "- Falsche Werte, falsche Konten oder falsche Seitenzuordnung ergeben 0 Punkte für den betroffenen Block.\n";
  return ms;
}

/** Baut das vollständige Moodle-XML (aitext) für die aktuelle GWG-Aufgabe. */
function erstelleMoodleAiXmlGwg(d, inhalt) {
  const tasks = gwgAufgaben(d);
  return MoodleAiText.erstelleXml({
    titel: "Geringwertige Wirtschaftsgüter (GWG)",
    frageHtml: inhalt ? inhalt.aufgabeHtml : "",
    graderHtml: inhalt ? inhalt.loesungHtml : "",
    aiprompt: gwgMoodlePrompt(d),
    markscheme: erstelleMoodleMarkschemeGwg(d, inhalt),
    punkte: gwgGesamtPunkte(tasks),
    dateiPraefix: "gwg",
  });
}

/** Kopiert Moodle-Prompt und Bepunktungsschema als Text in die Zwischenablage. */
async function kopiereMoodleKiPromptGwg() {
  if (!letzteGwgAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    gwgMoodlePrompt(letzteGwgAufgabe),
    erstelleMoodleMarkschemeGwg(letzteGwgAufgabe, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

/** Lädt die aktuelle GWG-Aufgabe als Moodle-XML (aitext) herunter. */
function exportiereMoodleGwg() {
  if (!letzteGwgAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container", {
    ohneSeitenumbrueche: true,
  });
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = erstelleMoodleAiXmlGwg(letzteGwgAufgabe, inhalt);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("gwg"));
}

window.kopiereMoodleKiPromptGwg = kopiereMoodleKiPromptGwg;
window.exportiereMoodleGwg = exportiereMoodleGwg;

// ============================================================================
// SCORM-EXPORT (nur Buchungssätze)
// ============================================================================

/** Wandelt HTML in bereinigten Klartext für den SCORM-Export um. */
function gwgScormText(wert) {
  return String(wert ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Kopiert eine Buchungsliste auf Konto und Betrag für den SCORM-Export. */
function gwgScormPosten(liste) {
  return (liste || []).map((p) => ({
    konto: p.konto,
    betrag: p.betrag,
  }));
}

/** Baut einen SCORM-Fall (Text, Soll- und Habenbuchungen) aus einem GWG-Fall. */
function gwgScormFall(fall) {
  const text = gwgScormText(gwgFallText(fall));
  if (fall.typ === "abschreibung" && fall.abschreibung) {
    const buchung = gwgAbschreibungBuchung(fall.abschreibung.summe);
    return {
      text,
      soll: gwgScormPosten(buchung.soll),
      haben: gwgScormPosten(buchung.haben),
    };
  }
  const buchung = gwgKaufBuchung(fall.kauf);
  return {
    text,
    soll: gwgScormPosten(buchung.soll),
    haben: gwgScormPosten(buchung.haben),
  };
}

/** Lädt die aktuelle GWG-Aufgabe als SCORM-Paket herunter. */
function exportiereScormGwg() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGwgAufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const faelle = (letzteGwgAufgabe.faelle || []).map(gwgScormFall);
  if (!faelle.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Geringwertige Wirtschaftsgüter (GWG) – Buchungssätze üben",
    dateiPraefix: "gwg-buchungssaetze",
    konten,
    maxVersuche: 3,
    faelle,
  });
}
window.exportiereScormGwg = exportiereScormGwg;

// ============================================================================
// INITIALISIERUNG
// ============================================================================

/** Füllt das Unternehmens-Dropdown sortiert nach Branche und Name. */
function gwgFillCompanyDropdowns() {
  if (!Array.isArray(window.yamlData) || window.yamlData.length === 0) return;
  const sorted = [...window.yamlData].sort((a, b) => {
    const ba = a.unternehmen?.branche || "";
    const bb = b.unternehmen?.branche || "";
    if (ba !== bb) return ba.localeCompare(bb);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const select = document.getElementById("marketingKunde");
  if (!select) return;
  const bisher = select.value;
  select.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.textContent = "- bitte Unternehmen auswählen -";
  opt.disabled = true;
  opt.selected = true;
  select.appendChild(opt);
  sorted.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = u.branche
      ? `${u.branche} - ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    select.appendChild(option);
  });
  if (bisher) select.value = bisher;
}

/** Schreibt die aktuellen GWG-Grenzwerte in die Eingabefelder. */
function gwgSetzeGrenzwerteInputs() {
  const kleinEl = document.getElementById("gwgKleingutGrenzeInput");
  const gwgEl = document.getElementById("gwgGwgGrenzeInput");
  if (kleinEl) kleinEl.value = String(GWG_GRENZE_KLEIN);
  if (gwgEl) gwgEl.value = String(GWG_GRENZE_GWG);
}

/** Liest die GWG-Grenzwerte aus den Eingabefeldern und übernimmt sie global. */
function gwgLeseGrenzwerteAusInputs() {
  const kleinEl = document.getElementById("gwgKleingutGrenzeInput");
  const gwgEl = document.getElementById("gwgGwgGrenzeInput");
  /** Liest einen positiven Zahlenwert aus einem Eingabefeld oder verwendet den Fallback. */
  const lesen = (el, fallback) => {
    if (!el) return fallback;
    const wert = parseFloat(String(el.value).replace(",", "."));
    if (!Number.isFinite(wert) || wert < 0) return fallback;
    return Math.round(wert * 100) / 100;
  };
  let klein = lesen(kleinEl, GWG_GRENZE_KLEIN_STANDARD);
  let gwg = lesen(gwgEl, GWG_GRENZE_GWG_STANDARD);
  if (gwg < klein) gwg = klein;
  GWG_GRENZE_KLEIN = klein;
  GWG_GRENZE_GWG = gwg;
  if (kleinEl) kleinEl.value = String(klein);
  if (gwgEl) gwgEl.value = String(gwg);
}

/** Wählt das eigene Unternehmen im Dropdown aus (nutzt vorhandene Hilfsfunktion, sonst localStorage). */
function gwgAutoSelectMyCompany() {
  if (typeof autoSelectMyCompany === "function") {
    autoSelectMyCompany();
    return;
  }
  const select = document.getElementById("marketingKunde");
  if (!select) return;
  const company = localStorage.getItem("myCompany");
  if (company) select.value = company;
}

// Initialisierung: Grenzwerte, Unternehmen und erste Aufgabe
document.addEventListener("DOMContentLoaded", () => {
  gwgSetzeGrenzwerteInputs();
  ["gwgKleingutGrenzeInput", "gwgGwgGrenzeInput"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", () => {
      gwgLeseGrenzwerteAusInputs();
      if (letzteGwgAufgabe) zeigeGwgAufgabe();
    });
  });
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      gwgKunde = kundeSelect.value.trim() || "[Modellunternehmen]";
      if (letzteGwgAufgabe) zeigeGwgAufgabe();
    });
  }

  /** Befüllt die Unternehmensauswahl, wählt ein Unternehmen und erzeugt die erste Aufgabe. */
  const start = () => {
    gwgFillCompanyDropdowns();
    gwgAutoSelectMyCompany();
    const select = document.getElementById("marketingKunde");
    if (select && !select.value) {
      const ersteFirma = Array.from(select.options).find((o) => o.value);
      if (ersteFirma) select.value = ersteFirma.value;
    }
    if (select && select.value) gwgKunde = select.value.trim();
    zeigeZufaelligeGwgAufgabe();
  };
  if (Array.isArray(window.yamlData) && window.yamlData.length > 0) {
    start();
  } else {
    document.addEventListener("yamlDataLoaded", start, { once: true });
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = gwgKiBasePrompt().replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
});

window.zeigeZufaelligeGwgAufgabe = zeigeZufaelligeGwgAufgabe;
window.zeigeGwgAufgabeMitEinstellungen = zeigeGwgAufgabeMitEinstellungen;
