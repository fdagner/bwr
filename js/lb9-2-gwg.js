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

const GWG_GRENZE_KLEIN =
  typeof window.GWG_KLEINGUT_BIS === "number" ? window.GWG_KLEINGUT_BIS : 250;
const GWG_GRENZE_GWG =
  typeof window.GWG_BIS === "number" ? window.GWG_BIS : 800;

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
    id: "fax",
    name: "Faxgerät",
    artikel: "ein Faxgerät",
    plural: "Faxgeräte",
    kontoNr: "0860",
    min: 90,
    max: 500,
    nebenkosten: ["Einrichtung", "Lieferung"],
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
    id: "scanner",
    name: "Belegscanner",
    artikel: "einen Belegscanner",
    plural: "Belegscanner",
    kontoNr: "0860",
    min: 180,
    max: 1600,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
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
    id: "absauganlage",
    name: "Absauganlage",
    artikel: "eine fest installierte Absauganlage",
    plural: "fest installierte Absauganlagen",
    kontoNr: "0700",
    min: 500,
    max: 3500,
    nebenkosten: ["Montage", "Lieferung"],
    absPruefung: { abnutzbar: true, beweglich: false, selbstaendig: true },
    absGrund: "fest installiert",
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
    id: "cnc",
    name: "CNC-Fräse",
    artikel: "eine CNC-Fräse",
    plural: "CNC-Fräsen",
    kontoNr: "0700",
    min: 4000,
    max: 20000,
    nebenkosten: ["Lieferung", "Kalibrierung", "Fundament"],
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
    id: "empfangstresen",
    name: "Empfangstresen",
    artikel: "einen Empfangstresen",
    plural: "Empfangstresen",
    kontoNr: "0870",
    min: 800,
    max: 4000,
    nebenkosten: ["Lieferung", "Montage"],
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
  },
  {
    id: "server",
    name: "Computerserver",
    artikel: "einen Computerserver",
    plural: "Computerserver",
    kontoNr: "0860",
    min: 1800,
    max: 12000,
    nebenkosten: ["Softwareinstallation", "Einrichtung", "Lieferung"],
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
  },
];

function gwgPick(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

function gwgZufallInt(min, max, step = 1) {
  const anzahl = Math.floor((max - min) / step) + 1;
  return min + Math.floor(Math.random() * anzahl) * step;
}

function gwgRound2(wert) {
  return Math.round((Number(wert) + Number.EPSILON) * 100) / 100;
}

function gwgEuro(wert) {
  return (
    (Number(wert) || 0).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " €"
  );
}

function gwgProzent(wert) {
  return String(wert).replace(".", ",") + " %";
}

function gwgEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function gwgKontoFuerArt(art) {
  if (art.kontoNr === "0860") return GWG_GESCHENK_KONTO_0860;
  if (art.kontoNr === "0870") return GWG_GESCHENK_KONTO_0870;
  return GWG_GESCHENK_KONTO_0700;
}

function gwgZahlungKonto(zahlung) {
  if (zahlung === "bank") return GWG_BK;
  if (zahlung === "bar") return GWG_KA;
  return GWG_VE;
}

function gwgZahlungText(zahlung) {
  if (zahlung === "bank") {
    return "Der Gesamtbetrag wird direkt von unserem Bankkonto eingezogen.";
  }
  if (zahlung === "bar") {
    return "Die Bezahlung erfolgt bar gegen Quittung.";
  }
  return "Der Gesamtbetrag wird auf Ziel beglichen.";
}

function gwgWaehleZahlung(vorgabe) {
  if (vorgabe === "ziel" || vorgabe === "bank" || vorgabe === "bar") {
    return vorgabe;
  }
  const r = Math.random();
  if (r < 0.5) return "ziel";
  if (r < 0.8) return "bank";
  return "bar";
}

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

function gwgAbsPruefung(art) {
  return (
    (art && art.absPruefung) || {
      abnutzbar: true,
      beweglich: true,
      selbstaendig: true,
    }
  );
}

function gwgAbsErfuellt(art) {
  const p = gwgAbsPruefung(art);
  return p.abnutzbar && p.beweglich && p.selbstaendig;
}

function gwgAbsPruefungText(art) {
  const p = gwgAbsPruefung(art);
  const haken = (wert) => (wert ? "✓" : "✗");
  let text = `abnutzbar ${haken(p.abnutzbar)}, beweglich ${haken(p.beweglich)}, selbständig nutzbar ${haken(p.selbstaendig)}`;
  if (!gwgAbsErfuellt(art)) {
    text += ` – nicht erfüllt (${art.absGrund || "ABS-Regel nicht erfüllt"})`;
  } else {
    text += " – erfüllt";
  }
  return text;
}

function gwgWaehleArt(artId, kategorie) {
  const passend = GWG_ARTEN.filter((a) => {
    if (!gwgAbsErfuellt(a)) {
      return kategorie === "normal";
    }
    if (kategorie === "klein") return a.min <= 230 && a.max >= 40;
    if (kategorie === "gwg") return a.min <= 780 && a.max >= 260;
    if (kategorie === "normal") return a.max >= 1100;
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

function gwgKlassifiziere(akStueck, art) {
  if (art && !gwgAbsErfuellt(art)) return "normal";
  if (akStueck <= GWG_GRENZE_KLEIN) return "klein";
  if (akStueck <= GWG_GRENZE_GWG) return "gwg";
  return "normal";
}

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
  const rabattNamen = [
    "Sonderrabatt",
    "Sofortrabatt",
    "Neukundenrabatt",
    "Aktionsrabatt",
    "Treuerabatt",
    "Preisnachlass",
  ];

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
      minNetto = Math.max(3000, Math.round((art.min * 0.85) * 100));
      maxNetto = Math.min(24000, Math.round(art.max * 100));
    } else if (kategorie === "gwg") {
      minNetto = Math.max(26000, Math.round(art.min * 100));
      maxNetto = Math.min(79000, Math.round(art.max * 100));
    } else if (!gwgAbsErfuellt(art)) {
      minNetto = Math.max(3000, Math.round(art.min * 100));
      maxNetto = Math.round(art.max * 100);
    } else {
      minNetto = Math.max(85000, Math.round(art.min * 100));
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
  };
}

function gwgErzeugeAbschreibungsPositionen(artId) {
  const moegliche = GWG_ARTEN.filter(
    (a) => gwgAbsErfuellt(a) && a.min <= 780 && a.max >= 260,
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
    const akStueckCents = gwgZufallInt(25100, 79950, 50);
    const akStueck = gwgRound2(akStueckCents / 100);
    const gesamt = gwgRound2(akStueck * anzahl);
    gewaehlt.push({ art, anzahl, akStueck, gesamt });
  }
  const summe = gwgRound2(
    gewaehlt.reduce((summe, item) => summe + item.gesamt, 0),
  );
  return { positionen: gewaehlt, summe };
}

function gwgKaufSatz(k) {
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
      satz += ` Außerdem werden ${betragText} für ${k.nebenArt} (für alle ${k.anzahl} ${k.art.plural}) berechnet.`;
    } else {
      satz += ` Außerdem sind auf dem zugehörigen Beleg ${betragText} für ${k.nebenArt} aufgeführt.`;
    }
  }
  satz += ` ${gwgZahlungText(k.zahlung)}`;
  return satz;
}

function gwgFallText(d) {
  if (d.typ === "abschreibung") {
    const teile = d.abschreibung.positionen.map((p) => {
      if (p.anzahl === 1) {
        return `${p.art.artikel} (${gwgEuro(p.akStueck)} netto)`;
      }
      return `${p.anzahl} ${p.art.plural} (je ${gwgEuro(p.akStueck)} netto = ${gwgEuro(p.gesamt)})`;
    });
    return `${d.kunde} hat im Laufe des Geschäftsjahres folgende geringwertige Wirtschaftsgüter (GWG) angeschafft: ${teile.join("; ")}. Zum 31.12. des Geschäftsjahres sind die GWG abzuschreiben.`;
  }
  return gwgKaufSatz(d.kauf);
}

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
      <p style="margin:0 0 6px;">${gwgEsc(d.kunde)} hat im Laufe des Geschäftsjahres folgende geringwertige Wirtschaftsgüter (GWG) angeschafft:</p>
      <ul style="margin:4px 0 6px 20px;padding:0;">${li}</ul>
      <p style="margin:0;">Zum 31.12. des Geschäftsjahres sind die GWG abzuschreiben.</p>`;
  }
  return `<p style="margin:0 0 6px;">${gwgEsc(gwgKaufSatz(d.kauf))}</p>`;
}

function gwgBuchungHtml(soll, haben) {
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

function gwgKaufLoesungHtml(k) {
  const euro = gwgEuro;
  let html = "";
  if (k.istBrutto) {
    html += `<p style="margin:2px 0 4px;">${k.preisBasis === "gesamt" && k.anzahl > 1 ? "Gesamtpreis" : "Preis"} brutto: ${euro(k.preis)}</p>`;
    html += `<p style="margin:2px 0 4px;">netto: ${euro(k.preis)} : ${(1 + UST_REGEL / 100).toLocaleString("de-DE")} = ${euro(k.nettoRoh)}</p>`;
  } else {
    html += `<p style="margin:2px 0 4px;">${k.preisBasis === "gesamt" && k.anzahl > 1 ? "Gesamtpreis" : "Preis"} netto: ${euro(k.preis)}</p>`;
  }
  if (k.rabatt > 0) {
    html += `<p style="margin:2px 0 4px;">− Rabatt ${k.rabatt} %: ${euro(k.nettoRoh)} × ${k.rabatt} % = ${euro(k.rabattBetrag)}</p>`;
    html += `<p style="margin:2px 0 4px;">= ${euro(k.nettoRoh)} − ${euro(k.rabattBetrag)} = ${euro(k.nettoNachRabatt)}</p>`;
  }
  if (k.nebenBetrag > 0) {
    html += `<p style="margin:2px 0 4px;">${k.nebenBrutto ? `Nebenkosten brutto: ${euro(k.nebenBetrag)} → netto: ${euro(k.nebenNetto)}` : `Nebenkosten netto: ${euro(k.nebenBetrag)}`} (${gwgEsc(k.nebenArt)})</p>`;
  }
  if (k.preisBasis === "gesamt" && k.anzahl > 1) {
    html += `<p style="margin:2px 0 4px;">Anschaffungskosten netto gesamt: ${euro(k.nettoNachRabatt)}${k.nebenBetrag > 0 ? ` + ${euro(k.nebenNetto)}` : ""} = ${euro(k.gesamtNetto)}</p>`;
  } else if (k.anzahl > 1) {
    const zwischen = gwgRound2(k.nettoNachRabatt * k.anzahl);
    html += `<p style="margin:2px 0 4px;">${euro(k.nettoNachRabatt)} × ${k.anzahl} = ${euro(zwischen)}${k.nebenBetrag > 0 ? ` + ${euro(k.nebenNetto)}` : ""} = ${euro(k.gesamtNetto)} (netto gesamt)</p>`;
  } else {
    html += `<p style="margin:2px 0 4px;">Anschaffungskosten netto: ${euro(k.nettoNachRabatt)}${k.nebenBetrag > 0 ? ` + ${euro(k.nebenNetto)}` : ""} = ${euro(k.gesamtNetto)}</p>`;
  }
  if (k.anzahl > 1) {
    html += `<p style="margin:2px 0 4px;">Anschaffungskosten netto pro Stück: ${euro(k.gesamtNetto)} : ${k.anzahl} = <strong>${euro(k.akStueck)}</strong></p>`;
  } else {
    html += `<p style="margin:2px 0 4px;">Anschaffungskosten netto pro Stück: <strong>${euro(k.akStueck)}</strong></p>`;
  }
  html += `<p style="margin:2px 0 4px;"><strong>ABS-Regel:</strong> ${gwgEsc(gwgAbsPruefungText(k.art))}.</p>`;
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

function gwgKaufBuchung(k) {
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

function gwgAbschreibungBuchung(betrag) {
  return {
    soll: [{ konto: GWG_KONTO_ABGWG, betrag }],
    haben: [{ konto: GWG_KONTO_GWG, betrag }],
  };
}

function gwgAufgaben(d) {
  const tasks = [];
  if (d.kauf) {
    const k = d.kauf;
    const buchung = gwgKaufBuchung(k);
    tasks.push({
      text: "Berechne die Anschaffungskosten netto pro Stück. Prüfe die ABS-Regel und ordne das Wirtschaftsgut ein.",
      punkte: 3,
      loesungHtml: gwgKaufLoesungHtml(k),
    });
    tasks.push({
      text: "Bilde den Buchungssatz für den Kauf.",
      punkte: buchung.soll.length + buchung.haben.length,
      loesungHtml:
        gwgBuchungHtml(buchung.soll, buchung.haben) +
        (k.kategorie === "klein"
          ? `<p style="margin:4px 0 0;font-size:14px;color:#5a6672;">Kleingut: sofortiger Aufwand auf ${gwgEsc(GWG_KONTO_KLEIN)}.</p>`
          : k.kategorie === "gwg"
            ? `<p style="margin:4px 0 0;font-size:14px;color:#5a6672;">GWG: am Jahresende vollständig abschreiben.</p>`
            : `<p style="margin:4px 0 0;font-size:14px;color:#5a6672;">Normale Sachanlage: Abschreibung über die Nutzungsdauer.</p>`),
    });
  }
  if (d.abschreibung) {
    const summe = d.abschreibung.summe;
    const buchung = gwgAbschreibungBuchung(summe);
    tasks.push({
      text: "Ermittle die gesamten Anschaffungskosten der GWG (netto).",
      punkte: 1,
      loesungHtml:
        `<p style="margin:2px 0 4px;">${d.abschreibung.positionen
          .map((p) =>
            p.anzahl === 1
              ? `${gwgEsc(p.art.artikel)}: ${gwgEuro(p.akStueck)}`
              : `${p.anzahl} ${gwgEsc(p.art.plural)}: ${gwgEuro(p.gesamt)} (je ${gwgEuro(p.akStueck)})`,
          )
          .join(" + ")} = <strong>${gwgEuro(summe)}</strong></p>`,
    });
    tasks.push({
      text: "Bilde den Buchungssatz für die Abschreibung der GWG zum 31.12. des Geschäftsjahres.",
      punkte: 2,
      loesungHtml:
        `<p style="margin:2px 0 6px;">GWG werden im Jahr der Anschaffung vollständig abgeschrieben – unabhängig vom Anschaffungsmonat.</p>` +
        gwgBuchungHtml(buchung.soll, buchung.haben),
    });
  }
  if (d.typ === "kombi" && d.kauf) {
    const summe = d.kauf.gesamtNetto;
    const buchung = gwgAbschreibungBuchung(summe);
    tasks.push({
      text: "Bilde den Buchungssatz für die Abschreibung der GWG zum 31.12. des Geschäftsjahres.",
      punkte: 2,
      loesungHtml:
        `<p style="margin:2px 0 6px;">Die GWG aus dem Kauf (${gwgEuro(summe)} netto) werden im Jahr der Anschaffung vollständig abgeschrieben.</p>` +
        gwgBuchungHtml(buchung.soll, buchung.haben),
    });
  }
  return tasks;
}

function gwgGesamtPunkte(tasks) {
  return tasks.reduce((summe, t) => summe + t.punkte, 0);
}

function renderAufgaben() {
  const d = letzteGwgAufgabe;
  const container = document.getElementById("Container");
  if (!container || !d) return;
  const tasks = gwgAufgaben(d);
  const fallHtml = gwgFallHtml(d);

  container.innerHTML = `
    <div class="aufgaben-section">
      <h2>Geringwertige Wirtschaftsgüter (GWG)</h2>
      <div style="background:#fff; border:1px solid #dde3ea; border-radius:8px;
                  padding:12px 18px; margin-bottom:16px; max-width: 1000px">
        <strong>Geschäftsfall:</strong>
        ${fallHtml}
      </div>
      <ol>${tasks.map((t) => `<li>${gwgEsc(t.text)}</li>`).join("")}</ol>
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

function gwgBaueDaten() {
  const varianteSel = document.getElementById("gwgVarianteSelect")?.value;
  const variante =
    varianteSel === "kauf" ||
    varianteSel === "abschreibung" ||
    varianteSel === "kombi"
      ? varianteSel
      : gwgPick(["kauf", "kauf", "kauf", "abschreibung", "abschreibung", "kombi"]);
  const artId = document.getElementById("gwgArtikelSelect")?.value || "-1";
  const artVorgabe = artId !== "-1" ? artId : "";
  const katVorgabe = document.getElementById("gwgKategorieSelect")?.value || "-1";
  const zahlungVorgabe =
    document.getElementById("gwgZahlungSelect")?.value || "-1";

  const datumJahr = new Date().getFullYear();
  const d = {
    typ: variante,
    kunde: gwgKunde,
    kauf: null,
    abschreibung: null,
    datumJahr,
  };

  if (variante === "abschreibung") {
    d.abschreibung = gwgErzeugeAbschreibungsPositionen(artVorgabe);
  } else {
    d.kauf = gwgErzeugeKauf(
      artVorgabe,
      katVorgabe,
      variante === "kombi",
      zahlungVorgabe,
    );
    d.kauf.kunde = d.kunde;
  }
  return d;
}

function zeigeGwgAufgabe() {
  letzteGwgAufgabe = gwgBaueDaten();
  renderAufgaben();
}

function zeigeZufaelligeGwgAufgabe() {
  zeigeGwgAufgabe();
}

function zeigeGwgAufgabeMitEinstellungen() {
  zeigeGwgAufgabe();
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const GWG_KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9/10).
Thema: Geringwertige Wirtschaftsgüter (GWG) – Anschaffungskosten, ABS-Regel, Einordnung und Buchungssätze.

## Deine Rolle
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
- ${GWG_KONTO_KLEIN} = Kleingut (bis 250 €)
- ${GWG_KONTO_GWG} = Geringwertige Wirtschaftsgüter
- ${GWG_KONTO_ABGWG} = Abschreibungen auf GWG
- ${GWG_VORST} = Vorsteuer (19 %)
- ${GWG_VE} = Verbindlichkeiten aus Lieferungen und Leistungen
- ${GWG_BK} = Bank
- ${GWG_KA} = Kasse
- ${GWG_GESCHENK_KONTO_0860} / ${GWG_GESCHENK_KONTO_0870} / ${GWG_GESCHENK_KONTO_0700} = normale Sachanlagen

### Buchungssätze
Kauf:
- Kleingut: ${GWG_KONTO_KLEIN} … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
- GWG: ${GWG_KONTO_GWG} … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
- Normale Sachanlage: Anlagenkonto … / ${GWG_VORST} … an ${GWG_VE} oder ${GWG_BK} oder ${GWG_KA}
Abschreibung GWG zum 31.12.:
${GWG_KONTO_ABGWG} … an ${GWG_KONTO_GWG} …

## Was du NICHT tust
- Fertige Buchungssätze oder Rechenwege nennen, bevor der Schüler selbst darauf gekommen ist.

---
###AUFGABEN###
`;

function erstelleKiPromptText() {
  if (!letzteGwgAufgabe) {
    return GWG_KI_BASE_PROMPT.replace(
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
  const kontext = `
## Geschäftsfälle
${gwgFallText(d)}

## Lösung (nur für den Assistenten – dem Schüler nicht zeigen!)
${loesung}
`;
  return GWG_KI_BASE_PROMPT.replace("###AUFGABEN###", kontext);
}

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

window.gwgAktualisiereKiPrompt = function () {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && getComputedStyle(vorschau).display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
};

// ============================================================================
// MOODLE-EXPORT (KI-FEEDBACK)
// ============================================================================

function gwgMoodlePrompt(d) {
  const anzahl = gwgAufgaben(d).length;
  return (
    MoodleAiText.basisPrompt(anzahl, {
      bereich: "Geringwertige Wirtschaftsgüter (GWG), Anschaffungskosten, ABS-Regel und Buchungssätze",
    }) +
    `

ZUSATZREGELN FÜR GERINGWERTIGE WIRTSCHAFTSGÜTER (GWG)
- Es zählen die Anschaffungskosten netto und pro Stück.
- Bis 250,00 €: Kleingut, sofortiger Aufwand auf 6800 BMK.
- 250,01 € bis 800,00 €: GWG, Konto 0890 GWG; am Jahresende vollständig abschreiben mit 6540 ABGWG an 0890 GWG.
- Ab 800,01 €: normale Sachanlage, Abschreibung über die Nutzungsdauer.
- Die ABS-Regel muss erfüllt sein: abnutzbar, beweglich und selbständig nutzbar. Ist sie nicht erfüllt (z. B. Computermonitor – nicht selbständig nutzbar), wird das Wirtschaftsgut als normale Sachanlage aktiviert (z. B. 0860 BM), unabhängig vom Preis.
- Bewerte ausschließlich die Schülerantwort und übernimm keine Werte aus der Musterlösung in die Schülerantwort. Abweichungen bei Wert, Konto oder Seite ergeben 0 Punkte für den betroffenen Block.`
  );
}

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
  ms += `Geschäftsfall: ${gwgFallText(d)}\n\n`;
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
  ms += "- Der Punkt für ein Konto setzt richtige Kontoart, richtigen Betrag und richtige Seite voraus.\n";
  ms += "- Falsche Werte, falsche Konten oder falsche Seitenzuordnung ergeben 0 Punkte für den betroffenen Block.\n";
  return ms;
}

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
// INITIALISIERUNG
// ============================================================================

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

function gwgFillArtikelDropdown() {
  const select = document.getElementById("gwgArtikelSelect");
  if (!select) return;
  const opt = document.createElement("option");
  opt.value = "-1";
  opt.textContent = "Zufällig";
  select.innerHTML = "";
  select.appendChild(opt);
  GWG_ARTEN.forEach((art) => {
    const o = document.createElement("option");
    o.value = art.id;
    o.textContent = art.name;
    select.appendChild(o);
  });
}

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

document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      gwgKunde = kundeSelect.value.trim() || "[Modellunternehmen]";
      if (letzteGwgAufgabe) zeigeGwgAufgabe();
    });
  }

  gwgFillArtikelDropdown();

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
    vorschauEl.textContent = GWG_KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  }
});

window.zeigeZufaelligeGwgAufgabe = zeigeZufaelligeGwgAufgabe;
window.zeigeGwgAufgabeMitEinstellungen = zeigeGwgAufgabeMitEinstellungen;
