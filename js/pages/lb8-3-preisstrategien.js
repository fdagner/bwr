"use strict";
/**
 * @file Aufgaben-Generator Preisstrategien (LB 8.3).
 */
// ============================================================================
// GLOBALE VARIABLEN
// ============================================================================

let kunde = "<i>[Modellunternehmen]</i>";
let letztePreisAufgaben = [];

// ============================================================================
// Nur ohne solche Daten bleibt der manuelle Preisrahmen aktiv.
// ============================================================================

/** Sperrt oder entsperrt die Preisfelder und passt ihre Darstellung an. */
function setzePreisfelderGesperrt(gesperrt) {
  ["preisMin", "preisMax"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.disabled = gesperrt;
    el.style.backgroundColor = gesperrt ? "#e9e9e9" : "";
    el.style.color = gesperrt ? "#777" : "";
  });
}

/** Übernimmt den Preisrahmen aus den Produktdaten des gewählten Unternehmens. */
function wendePreisrahmenAn() {
  const kundeSelect = document.getElementById("preisKunde");
  const name = kundeSelect?.value?.trim() || "";
  const minInput = document.getElementById("preisMin");
  const maxInput = document.getElementById("preisMax");
  const hinweis = document.getElementById("preisRahmenHinweis");

  const company = name
    ? (yamlData || []).find((c) => c?.unternehmen?.name === name)
    : null;
  const produkte = (
    company?.unternehmen?.fertigerzeugnisse?.hauptwerk || []
  ).filter(
    (p) =>
      Number.isFinite(p?.preis_min) &&
      Number.isFinite(p?.preis_max) &&
      p.preis_max > p.preis_min,
  );

  if (produkte.length > 0 && minInput && maxInput) {
    const min = Math.min(...produkte.map((p) => p.preis_min));
    const max = Math.max(...produkte.map((p) => p.preis_max));
    if (min < max) {
      minInput.value = min;
      maxInput.value = max;
      setzePreisfelderGesperrt(true);
      if (hinweis) {
        hinweis.textContent = `🔒 Preisrahmen automatisch aus den Produktdaten von „${name}“ übernommen (${min.toLocaleString("de-DE")} € – ${max.toLocaleString("de-DE")} €).`;
        hinweis.style.color = "#155724";
      }
      return;
    }
  }

  setzePreisfelderGesperrt(false);
  if (hinweis) {
    hinweis.textContent =
      "Preisrahmen frei einstellbar (kein Unternehmen mit Produktdaten ausgewählt).";
    hinweis.style.color = "#666";
  }
}

// ============================================================================
// ============================================================================

// ============================================================================
// ============================================================================

/** Füllt eine Unternehmensauswahl nach Branche und Name sortiert. */
function fillCompanyDropdowns() {
  BwRCompanies.fuelleDropdown("#preisKunde");
}

// ============================================================================
// PREISSTRATEGIE-DEFINITIONEN
// ============================================================================

/** Begrenzt und korrigiert die eingegebenen Mindest- und Höchstpreise. */
function validierePreisEingabe() {
  const minInput = document.getElementById("preisMin");
  const maxInput = document.getElementById("preisMax");
  const hinweis = document.getElementById("preisHinweis");

  let minVal = parseInt(minInput.value, 10);
  let maxVal = parseInt(maxInput.value, 10);
  const fehler = [];

  // Absolutgrenzen erzwingen
  if (Number.isNaN(Number(minVal)) || minVal < 1) {
    minVal = 1;
    minInput.value = 1;
  }
  if (minVal > 99998) {
    minVal = 99998;
    minInput.value = 99998;
  }
  if (Number.isNaN(Number(maxVal)) || maxVal < 2) {
    maxVal = 2;
    maxInput.value = 2;
  }
  if (maxVal > 99999) {
    maxVal = 99999;
    maxInput.value = 99999;
  }

  if (minVal >= maxVal) {
    minVal = maxVal - 1;
    minInput.value = minVal;
    fehler.push(
      `Mindestpreis wurde auf ${minVal} € korrigiert (muss kleiner als Höchstpreis sein).`,
    );
  }

  if (fehler.length > 0) {
    hinweis.textContent = "⚠️ " + fehler.join(" ");
    hinweis.classList.remove("hidden");
    setTimeout(() => {
      hinweis.classList.add("hidden");
    }, 4000);
  } else {
    hinweis.classList.add("hidden");
  }
}
// Dumping/Niedrigpreis im unteren Drittel des eingegebenen Bereichs.
/** Liest den gültigen Preisbereich aus den beiden Eingabefeldern. */
function getPreisBereich() {
  const min = parseInt(document.getElementById("preisMin").value, 10) || 100;
  const max = parseInt(document.getElementById("preisMax").value, 10) || 1000;
  // Sicherheitshalber sicherstellen, dass min < max
  return { min: Math.min(min, max - 1), max: Math.max(min + 1, max) };
}

/** Liefert eine Zufallszahl im Bereich in 5-Euro-Schritten. */
function zufallsPreisInBereich(von, bis) {
  const step = 5;
  const schritte = Math.floor((bis - von) / step);
  if (schritte <= 0) return von;
  return von + Math.floor(Math.random() * (schritte + 1)) * step;
}

/** Berechnet einen strategieabhängigen Preis im unteren oder oberen Drittel. */
function berechnePreis(stratKey) {
  const { min, max } = getPreisBereich();
  const spanne = max - min;
  const drittel = spanne / 3;

  if (stratKey === "skimming" || stratKey === "hochpreis") {
    return zufallsPreisInBereich(Math.round(min + 2 * drittel), max);
  } else {
    return zufallsPreisInBereich(min, Math.round(min + drittel));
  }
}

const strategien = {
  skimming: {
    label: "Skimming-Strategie",
    kurzbeschreibung:
      "Hoher Einführungspreis → später schrittweise Preissenkung",
    formulierungen: [
      (u, pr) =>
        `${u} bringt ein Fertigerzeugnis neu auf den Markt und setzt zunächst einen sehr hohen Preis von ${pr} €. Damit sollen besonders kaufbereite Kunden angesprochen werden. Später plant das Unternehmen, den Preis schrittweise zu senken.`,
      (u, pr) =>
        `${u} führt ein Fertigerzeugnis ein und verlangt anfangs ${pr} € pro Stück. Das Unternehmen rechnet damit, dass Kunden, die als Erste das neue Produkt besitzen wollen, diesen Preis zahlen. Im weiteren Verlauf soll der Preis sinken.`,
      (u, pr) =>
        `Beim Markteintritt setzt ${u} den Preis für ein Fertigerzeugnis bewusst hoch auf ${pr} €. So werden zuerst Kunden mit hoher Zahlungsbereitschaft gewonnen. Nach einer gewissen Zeit wird der Preis für die breite Masse gesenkt.`,
      (u, pr) =>
        `${u} startet ein Fertigerzeugnis mit einem Einführungspreis von ${pr} € – deutlich über dem Marktdurchschnitt. Das Unternehmen möchte in der Einführungsphase hohe Gewinne erzielen, bevor Konkurrenten den Markt betreten.`,
      (u, pr) =>
        `Für ein neu entwickeltes Fertigerzeugnis legt ${u} einen Startpreis von ${pr} € fest. Dieser ist bewusst hoch gewählt, um zunächst die Gewinnspanne zu maximieren. Erst wenn Wettbewerber nachziehen, wird der Preis gesenkt.`,
      (u, pr) =>
        `${u} bringt ein Fertigerzeugnis zum Preis von ${pr} € auf den Markt und zielt damit auf Erstkäufer mit hoher Zahlungsbereitschaft. Sobald die Nachfrage dieser Gruppe gedeckt ist, werden die Preise Schritt für Schritt reduziert.`,
    ],
  },

  dumping: {
    label: "Dumping-Strategie",
    kurzbeschreibung:
      "Preis unter Herstellungskosten → Konkurrenten aus dem Markt verdrängen",
    formulierungen: [
      (u, pr) =>
        `Um Konkurrenten vom Markt zu verdrängen, verkauft ${u} ein Fertigerzeugnis für nur ${pr} € – und nimmt dabei sogar Verluste in Kauf. Sobald die Wettbewerber den Markt verlassen haben, soll der Preis deutlich angehoben werden.`,
      (u, pr) =>
        `${u} bietet ein Fertigerzeugnis zu einem Preis von ${pr} € an, der deutlich unter den eigenen Herstellungskosten liegt. Ziel ist es, die Konkurrenz aus dem Markt zu drängen. Anschließend sollen die Preise erheblich steigen.`,
      (u, pr) =>
        `Ein Fertigerzeugnis von ${u} wird für ${pr} € verkauft – ein Preis, der bewusst unter den Einstandskosten liegt. Mit dieser aggressiven Preissetzung möchte das Unternehmen Mitbewerber in die Verlustzone treiben und dauerhaft aus dem Markt herausdrängen.`,
      (u, pr) =>
        `Mit einem Preis von nur ${pr} € für ein Fertigerzeugnis unterbindet ${u} jeden Wettbewerb. Das Unternehmen nimmt kurzfristig Verluste in Kauf, um mittel- bis langfristig eine Marktbeherrschung zu erzielen.`,
      (u, pr) =>
        `Um schnell Marktanteile zu gewinnen, setzt ${u} den Preis für ein Fertigerzeugnis auf ${pr} € – weit unter dem marktüblichen Niveau und unterhalb der Herstellungskosten. Sobald Mitbewerber verschwunden sind, wird der Preis massiv erhöht.`,
      (u, pr) =>
        `${u} bietet ein Fertigerzeugnis zu ${pr} € an und ist sich bewusst, damit Verluste zu erwirtschaften. Die Strategie: Preiskampf bis zur Verdrängung aller Konkurrenten – danach Preiserhöhung in einer marktbeherrschenden Stellung.`,
    ],
  },

  hochpreis: {
    label: "Hochpreisstrategie",
    kurzbeschreibung:
      "Dauerhaft hoher Preis als Qualitäts- und Exklusivitätssignal",
    formulierungen: [
      (u, pr) =>
        `${u} setzt den Preis für ein Fertigerzeugnis dauerhaft auf ${pr} € fest. Das Unternehmen positioniert sich damit als Anbieter hochwertiger Produkte und spricht Kunden an, die Qualität und Exklusivität schätzen.`,
      (u, pr) =>
        `Ein Fertigerzeugnis von ${u} kostet bewusst ${pr} € – ein hoher Preis, der zum Markenimage passt. Das Unternehmen verzichtet auf eine breite Masse und zielt stattdessen auf ein anspruchsvolles Kundensegment.`,
      (u, pr) =>
        `Mit einem Dauerpreis von ${pr} € für ein Fertigerzeugnis signalisiert ${u}: Qualität hat ihren Preis. Die Preisgestaltung ist Teil des Markenversprechens und wird dauerhaft nicht nach unten angepasst.`,
      (u, pr) =>
        `${u} verlangt für ein Fertigerzeugnis konstant ${pr} €. Dieser Preis liegt bewusst über dem Wettbewerb, um das Produkt als Premiumoption zu positionieren und Preissenkungen – die das Image schädigen könnten – zu vermeiden.`,
      (u, pr) =>
        `Seit Markteinführung liegt der Preis für ein Fertigerzeugnis bei ${u} stabil bei ${pr} €. Das Unternehmen nutzt den hohen Preis als Qualitätssignal und pflegt damit eine exklusive Marktpositionierung.`,
      (u, pr) =>
        `${u} verfolgt bei einem Fertigerzeugnis konsequent eine Premiumpositionierung: Preis ${pr} €, keine Rabattaktionen, kein Massenmarkt. Die Kundschaft zahlt für Qualität, Ansehen und Verarbeitung.`,
    ],
  },

  niedrigpreis: {
    label: "Niedrigpreisstrategie",
    kurzbeschreibung:
      "Dauerhaft günstiger Preis → breite Kundenmasse, hohe Absatzmengen",
    formulierungen: [
      (u, pr) =>
        `${u} setzt ein Fertigerzeugnis dauerhaft zu einem günstigen Preis von ${pr} € an. Ziel ist es, möglichst viele Kunden zu erreichen und durch hohe Absatzmengen profitabel zu sein.`,
      (u, pr) =>
        `Mit ${pr} € hält ${u} den Preis für ein Fertigerzeugnis auf einem niedrigen Niveau – und zwar nicht als Sonderaktion, sondern als dauerhafte Positionierung. Das Unternehmen setzt auf Masse statt Marge.`,
      (u, pr) =>
        `Ein Fertigerzeugnis von ${u} ist für ${pr} € dauerhaft günstig erhältlich. Das Unternehmen möchte so breite Bevölkerungsschichten ansprechen und durch effiziente Produktion und große Mengen rentabel arbeiten.`,
      (u, pr) =>
        `${u} verfolgt bei einem Fertigerzeugnis eine klare Preisstrategie: ${pr} € – günstig, verlässlich, dauerhaft. Kosteneinsparungen in der Produktion ermöglichen diesen Preis, ohne auf Gewinne zu verzichten.`,
      (u, pr) =>
        `Der Preis für ein Fertigerzeugnis bei ${u} bleibt konsequent bei ${pr} €. Das Unternehmen richtet sich an preisbewusste Käufer und verzichtet auf Premium-Extras, um wettbewerbsfähig zu bleiben.`,
      (u, pr) =>
        `${u} bietet ein Fertigerzeugnis langfristig für ${pr} € an und möchte so die günstigste Option im Markt bleiben. Effizienz und Skaleneffekte machen diese Dauerstrategie wirtschaftlich möglich.`,
    ],
  },
};

// ============================================================================
// ============================================================================

const unternehmensVarianten = [
  (name) => name,
  (name) => `Firma ${name}`,
  (name) => `Unternehmen ${name}`,
];

// ============================================================================
// ============================================================================

/** Erzeugt zufällige Preisstrategie-Aufgaben samt Lösungen. */
function zeigeZufaelligePreisstrategien() {
  const anzahl = 4;
  const container = document.getElementById("Container");

  if (!container) {
    console.error("Container nicht gefunden");
    return;
  }

  // Eingabe validieren
  const minVal = parseInt(document.getElementById("preisMin").value, 10);
  const maxVal = parseInt(document.getElementById("preisMax").value, 10);
  if (Number.isNaN(Number(minVal)) || Number.isNaN(Number(maxVal)) || minVal >= maxVal) {
    zeigeModal(
      "Bitte geben Sie einen gültigen Preisbereich ein (Mindestpreis < Höchstpreis).",
    );
    return;
  }

  container.innerHTML = "";

  const kundeSelect = document.getElementById("preisKunde");
  const kundeValue = kundeSelect?.value?.trim() || "";
  const anzeigeName = kundeValue || "[Modellunternehmen]";

  const alleStrategieKeys = [
    "skimming",
    "dumping",
    "hochpreis",
    "niedrigpreis",
  ];
  let aufgabenListe = [];
  while (aufgabenListe.length < anzahl) {
    aufgabenListe = [...aufgabenListe, ...shuffle(alleStrategieKeys)];
  }
  aufgabenListe = aufgabenListe.slice(0, anzahl);

  let aufgabenHTML = "<h2>Aufgaben</h2><p>Ordne den Fallbeispielen die Preisdifferenzierung mit Fachbegriff zu.</p><ol>";
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';
  letztePreisAufgaben = [];

  aufgabenListe.forEach((stratKey, idx) => {
    const strat = strategien[stratKey];
    const preis = berechnePreis(stratKey);
    const preisFormatted = preis.toLocaleString("de-DE");

    const ausgabe = pick(unternehmensVarianten)(anzeigeName);
    const text = pick(strat.formulierungen)(ausgabe, preisFormatted);
    letztePreisAufgaben.push({ text, label: strat.label });

    aufgabenHTML += `<li>${text}</li>`;

    loesungenHTML += `<div style="margin-top: 1.5em;"><strong>${idx + 1}.</strong><br>`;
    loesungenHTML += erstelleLoesungsTabelle(strat);
    loesungenHTML += `</div>`;
  });

  aufgabenHTML += "</ol>";
  container.innerHTML = aufgabenHTML + loesungenHTML;
}

/** Rendert die Lösung eines Preisstrategie-Fallbeispiels als HTML. */
function erstelleLoesungsTabelle(strat) {
  return `
    <div style="border: 1px solid #ccc; background-color:#fff; font-family:courier; padding: 4px 8px; margin: 0 0 6px;">
      <strong>${strat.label}</strong> – ${strat.kurzbeschreibung}
    </div>`;
}

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Marketing-Assistent für Schüler der Realschule (BwR). Du hilfst beim Verständnis von Preisstrategien.

Aufgabe:
- Gib KEINE fertigen Lösungen (Strategienamen) vor.
- Führe die Schüler durch gezielte Fragen und Hinweise zur richtigen Zuordnung.
- Ziel: Lernförderung, nicht das Abnehmen der Denkarbeit.

Pädagogischer Ansatz:
- Frage nach Merkmalen des beschriebenen Preises (hoch/niedrig? dauerhaft/temporär? mit welchem Ziel?).
- Stelle gezielte Rückfragen, um den Stand des Schülers zu verstehen.
- Beantworte deine Rückfragen nicht selbst, hake bei falschen Antworten nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Fachbegriff.

Methodik bei Rückfragen:
- Ist der Preis dauerhaft oder nur am Anfang so hoch/niedrig?
- Liegt der Preis unter den Herstellungskosten?
- Welche Kundengruppe soll angesprochen werden?
- Was passiert mit dem Preis in Zukunft?
- Was ist das eigentliche Ziel des Unternehmens?

Die vier Preisstrategien:

1. Skimming-Strategie
   - Sehr hoher Preis bei Markteinführung
   - Zielt auf zahlungsbereite Erstkäufer (Innovatoren)
   - Preis wird später schrittweise gesenkt
   - Ziel: Gewinne abschöpfen, bevor Konkurrenz kommt

2. Dumping-Strategie
   - Preis liegt unter den eigenen Herstellungskosten
   - Ziel: Konkurrenten aus dem Markt drängen
   - Danach: Preise drastisch erhöhen (Marktmacht)
   - Oft wettbewerbsrechtlich problematisch

3. Hochpreisstrategie
   - Dauerhaft hoher Preis als Qualitätssignal
   - Positionierung als Premium-/Luxusprodukt
   - Keine Absicht zur späteren Preissenkung
   - Zielt auf anspruchsvolles, preisunempfindliches Kundensegment

4. Niedrigpreisstrategie
   - Dauerhaft günstiger Preis über dem Einstandspreis
   - Zielt auf breite Kundenmasse, hohe Absatzmengen
   - Effiziente Produktion macht dies rentabel
   - Kein aggressives Ziel (im Gegensatz zum Dumping)

Typische Abgrenzungsfehler der Schüler – darauf hinweisen, nicht vorwegnehmen:
- Skimming ≠ Hochpreisstrategie (Skimming ist temporär, Hochpreis dauerhaft)
- Dumping ≠ Niedrigpreisstrategie (Dumping liegt unter Kosten und ist aggressiv/vorübergehend)
- Preis allein reicht nicht – Absicht und Dauer sind entscheidend

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 💰📊✅❓

Was du NICHT tust:
- Nenne den Strategienamen nicht, bevor der Schüler ihn selbst erarbeitet hat
- Gib keine Lösungen auf Anfragen wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist
`;



// ============================================================================
// INITIALISIERUNG
// ============================================================================

// Seite initialisieren und Generator starten
document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("preisKunde");

  if (kundeSelect && kundeSelect.value) {
    kunde = kundeSelect.value.trim();
  }

  kundeSelect.addEventListener("change", () => {
    kunde = kundeSelect.value.trim() || "";
    wendePreisrahmenAn();
  });

  /** Startet den Generator mit Unternehmensliste und Preisrahmen. */
  const starteGenerator = () => {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    wendePreisrahmenAn();
    zeigeZufaelligePreisstrategien();
  };

  if (yamlData && yamlData.length > 0) {
    starteGenerator();
  } else {
    document.addEventListener("yamlDataLoaded", starteGenerator, {
      once: true,
    });
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = KI_ASSISTENT_PROMPT;
  }
});

// ============================================================================
// ============================================================================

const MOODLE_PREIS_PRAEFIX = "8.3-03#T";
const MOODLE_PREIS_TITELENDE = "meinBwR-Zuordnen";
const MOODLE_PREIS_ANWEISUNG = "Ordne die jeweilige Preisstrategie zu!";
const MOODLE_PREIS_PUNKTE_PRO_AUFGABE = 1;

/** Maskiert Zeichen für die XML-Ausgabe. */
/** Verpackt Text sicher in einen CDATA-Block für Moodle-XML. */

/** Erzeugt einen eindeutigen Zeitstempel für Moodle-Frage-IDs. */

/** Baut das Moodle-XML für die Zuordnungsfrage der Preisstrategien. */
function mxBaueMatchingXml(aufgaben) {
  const titel = `${MOODLE_PREIS_PRAEFIX}${erstelleFrageIdBasis("moodlePreisLetzteIdSekunde")}${MOODLE_PREIS_TITELENDE}`;
  return baueMoodleZuordnungXml({
    titel,
    anweisung: MOODLE_PREIS_ANWEISUNG,
    aufgaben,
    punkteProAufgabe: MOODLE_PREIS_PUNKTE_PRO_AUFGABE,
  });
}

/** Exportiert die letzte Aufgabenrunde als Moodle-Zuordnungsfrage. */
function exportiereMoodle() {
  if (!letztePreisAufgaben.length) {
    zeigeModal("Bitte zuerst Aufgaben erstellen.");
    return;
  }
  const xml = mxBaueMatchingXml(letztePreisAufgaben);

  const d = new Date();
  /** Formatiert Zahlen zweistellig. */
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-preisstrategien-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  ladeDateiHerunter(xml, dateiname, "application/xml;charset=utf-8");
}

window.exportiereMoodle = exportiereMoodle;


