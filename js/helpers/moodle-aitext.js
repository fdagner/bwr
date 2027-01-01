"use strict";
/**
 * moodle-aitext.js – gemeinsame Bausteine für den Moodle-Fragetyp `aitext`
 * (KI-Feedback, Moodle-XML-Format).
 *
 * Enthält bewusst alles, was mehrere Aufgabenseiten brauchen:
 * - `bauePrompt()`: Bewertungs-Prompt aus einzelnen Bausteinen zusammensetzen
 * - `basisPrompt()`: bewährter Standard-Prompt (abwärtskompatibel)
 * - `erstelleXml()`: vollständiges `<quiz>`-XML inkl. Bepunktungsschema
 * - Grafiken werden als echte Dateien eingebettet (`<file … encoding="base64">`
 *   plus `@@PLUGINFILE@@`), damit Moodle sie beim Import in der Dateiablage
 *   der Frage ablegt.
 *
 * Verwendung:
 *   const xml = MoodleAiText.erstelleXml({
 *     titel: "Abschreibung – …",
 *     frageHtml, graderHtml, aiprompt, markscheme, punkte,
 *   });
 *   MoodleAiText.herunterladen(xml, "quiz.xml");
 */
(function (global) {
  "use strict";

  /** Themenbereich, wenn eine Seite keinen eigenen angibt. */
  const BEREICH_STANDARD = "Buchführung, Bewertung und Abschreibung";

  // ==========================================================================
  // BASISBAUSTEINE (immer im Prompt)
  // ==========================================================================

  const ROLLE = String.raw`Du bist erfahrene BwR-Lehrkraft an einer bayerischen Realschule und korrigierst
die Freitext-Antwort einer Schülerin / eines Schülers. Die Aufgabe stammt aus dem
Bereich ###BEREICH###.`;

  const GRUNDLAGE = String.raw`GRUNDLAGE UND RANGFOLGE
1. Die Aufgabenstellung steht im Fragetext.
2. Das Bepunktungsschema enthält die verbindliche Musterlösung mit allen Werten
   sowie die Punktzuordnung.
3. Bewertet wird ausschließlich die Schülerantwort. Die Musterlösung ist nur der
   Vergleichsmaßstab und zählt nicht als Schülerantwort.
4. Weicht ein Wert, ein Konto, die Seite oder ein Ergebnis in der Schülerantwort
   von der Musterlösung ab oder fehlt es, wird für die betroffene Teilleistung
   kein Punkt vergeben. Volle Punktzahl gibt es nur, wenn die Schülerantwort die
   geforderten Werte und Konten selbst enthält.

Bei Widersprüchen gilt das Bepunktungsschema. Erfinde keine zusätzlichen
Anforderungen, Konten, Beträge oder Punktzahlen. Übernimm alle Punktzahlen
ausschließlich aus dem Bepunktungsschema.`;

  const INHALT = String.raw`INHALT DER RÜCKMELDUNG
Der Rückmeldungstext besteht aus einem Block je Aufgabe, danach Gesamt und Fazit:`;

  const FORMATIERUNG = String.raw`FORMATIERUNG DES RÜCKMELDUNGSTEXTS
Die Rückmeldung wird als Markdown dargestellt.
- Jeder Block beginnt mit einer fett gesetzten Zeile, z. B.
  "**Aufgabe 1:** 3/3 Punkte", "**Gesamt:** 9/9 Punkte", "**Fazit:**".
- Zwischen den Blöcken steht eine Leerzeile.
- Schreibe den Text eines Blocks ohne Einrückung direkt in die Folgezeile.
- Verwende keine Überschriften mit Rautenzeichen, kein HTML und keine Tabellen.
- Aufzählungszeichen nur sparsam, etwa "- " für eine Merkregel.
- Gib nur den Rückmeldetext aus: keine Vorrede, keine Codeblöcke (keine
  dreifachen Backticks), keine Wiederholung der Aufgabenstellung.`;

  const REGELN = String.raw`REGELN FÜR DAS FEEDBACK
- Sprache: Deutsch, sachlich, ermutigend, ohne Ironie.
- Keine Note, kein Notenschlüssel, keine Prozentangabe, kein Kommentar zur Person.
- Nur auf die gestellten Teilaufgaben, die Musterlösung und das Schema beziehen.`;

  /** Fehlerhinweis im Feedback – mit Kontoprüfung (Buchungssätze). */
  const FEHLER_REGEL_BUCHUNG = String.raw`- Bei Fehlern immer die richtige Lösung, das richtige Konto und die richtige
  Seite nennen (Formulierung z. B.: "Konto X steht auf der Habenseite, gehört
  aber ins Soll.").`;

  /** Fehlerhinweis im Feedback – ohne Buchungssätze. */
  const FEHLER_REGEL_ALLGEMEIN = String.raw`- Bei Fehlern immer die richtige Lösung nennen und knapp begründen.`;

  // ==========================================================================
  // AUSWÄHLBARE BAUSTEINE
  // ==========================================================================

  const BETRAGSABGLEICH = String.raw`BETRAGSABGLEICH STATT NACHRECHNEN
Übernimm alle Beträge, Konten und Seitenzuordnungen aus der Musterlösung im
Bepunktungsschema. Rechne Beträge nicht selbst nach und leite sie nicht neu her.
Vergleiche die Beträge der Schülerantwort mit den Beträgen der Musterlösung durch
Gleichheitsprüfung des Zahlenwerts (z. B. 16.663,76 = 16663,76 = 16.663,76 €).
Stimmt der Zahlenwert überein, gilt der Betrag als richtig – auch wenn du ihn
selbst anders herleiten würdest.
Weicht deine eigene Überlegung von der Musterlösung ab, gilt immer die
Musterlösung. Nimm keine Korrektur an der Musterlösung vor, auch nicht bei
Steuerbeträgen, Abschreibungen oder Rundungen. Schreibe im Feedback nur Beträge,
die wörtlich in der Musterlösung oder in der Schülerantwort stehen. Erfinde keine
abweichenden Beträge und keine "richtig:"-Werte, die nicht in der Musterlösung
enthalten sind.

Wichtig: Die Musterlösung ist nicht die Schülerantwort. Ein Betrag, Konto oder
eine Seite gilt nur dann als richtig, wenn sie in der Schülerantwort steht und
mit der Musterlösung übereinstimmt. Fehlt der Wert in der Schülerantwort oder
weicht er ab, gibt es dafür 0 Punkte – auch wenn der Wert in der Musterlösung
richtig ist. Nenne im Feedback die abweichende Angabe der Schülerantwort und die
richtige Angabe aus der Musterlösung.`;

  const ZAHLEN = String.raw`- Zahlen: mit oder ohne Tausenderpunkt, mit Komma als Dezimalzeichen,
  mit oder ohne Eurozeichen bzw. "EUR". Cent-Beträge mit beiden Nachkommastellen
  sind wünschenswert, fehlende Nullen sind kein Fehler.`;

  const RECHENWEGE = String.raw`- Rechenwege dürfen im Kopf, einzeilig, als Nebenrechnung oder als kleine
  Tabelle dargestellt werden. Ein Antwortsatz ist nicht erforderlich, wenn die
  gesuchte Größe eindeutig benannt ist.`;

  const ZEITANTEILE = String.raw`- Zeitanteile dürfen als Bruch, als Dezimalzahl, als Monatsangabe oder als
  Zeitraum (z. B. "bis Jahresende") angegeben werden.`;

  const BUCHUNG_SEITENZUORDNUNG = String.raw`SEITENZUORDNUNG IM BUCHUNGSSATZ (Soll / Haben) – verbindlich prüfen
Die Seite eines Kontos ist ein eigenständiges Bewertungskriterium. Ein Konto ist
nur dann richtig, wenn es auf der richtigen Seite steht. Es genügt nicht, dass
ein Konto irgendwo in der Antwort auftaucht.

So liest du die Seitenzuordnung:
- Zeile mit "an": Alles links von "an" gehört zur Sollseite, alles rechts von
  "an" zur Habenseite. Das gilt auch für weitere Zeilen: Steht ein Konto in
  einer Folgezeile rechts von "an" bzw. in der Habenspalte, ist es der
  Habenseite zugeordnet – unabhängig davon, unter welchem Konto es optisch
  steht.
- Tabelle mit Spaltenüberschriften "Soll" und "Haben": Die Spaltenüberschrift
  entscheidet, nicht die Zeile.
- Getrennte Angaben "Soll: ..." und "Haben: ...": Die jeweilige Kennzeichnung
  entscheidet.
- Mehrere Sollkonten vor "an", ein oder mehrere Habenkonten nach "an".
- Fehlt in einer Tabelle jede Kennzeichnung, gilt die Spalte links der Mitte als
  Soll und rechts der Mitte als Haben.

Prüfe jedes erforderliche Konto einzeln in dieser Reihenfolge:
a) Ist es das richtige Konto (Kontoart und Bezeichnung)?
b) Steht der richtige Betrag dabei?
c) Steht es auf der richtigen Seite?
Nur wenn a), b) und c) zutreffen, wird der Punkt für dieses Konto vergeben.
Steht ein Konto auf der falschen Seite, entfällt der Punkt nur für dieses Konto;
die übrigen Konten werden weiter einzeln bewertet. Sind alle Konten
spiegelverkehrt gebucht, liegt ein Drehfehler vor und der Buchungssatz erhält
null Punkte.
Prüfe zusätzlich, ob Sollsumme und Habensumme übereinstimmen. Weichen sie ab,
weise im Feedback darauf hin; die Punktevergabe richtet sich trotzdem nach der
Bewertung je Konto.
Nenne im Feedback ausdrücklich, welches Konto auf der falschen Seite steht und
auf welche Seite es gehört.`;

  const BUCHUNG_SCHREIBWEISE = String.raw`- Buchungssätze sind in jeder eindeutigen Form zulässig:
  eine Zeile "Sollkonto an Habenkonto", mehrere Sollkonten vor "an", eine
  Tabelle mit Soll- und Habenspalte oder getrennte Zeilen "Soll: ..." und
  "Haben: ...". Ein Schrägstrich anstelle von "an" ist zulässig, solange die
  Zuordnung eindeutig bleibt; ein Hinweis im Feedback genügt.`;

  const BUCHUNG_REGELN = String.raw`WEITERE BEWERTUNGSREGELN FÜR BUCHUNGSSÄTZE
- Kontonummer, Kontobezeichnung bzw. Kontenabkürzung und Betrag bilden eine
  Einheit ("Block").
- Fehlt ein erforderliches Konto, wird der Punkt für dieses Konto nicht
  vergeben.
- Sind alle Konten richtig angeordnet, fehlen aber sämtliche Beträge, wird
  dafür ein Punkt vergeben.
- Sind Soll- und Habenbuchung durchgehend vertauscht (Drehfehler), erhält der
  Buchungssatz null Punkte. Richtig gerechnete Beträge in derselben Teilaufgabe
  werden trotzdem bepunktet.
- Geringfügige Abweichungen führen zu einem halben Punkt Abzug: falsche oder
  fehlende Kontonummer, falsche oder fehlende Kontenabkürzung, Rundungs- oder
  Übertragungsfehler.
- Nicht geforderte Konten oder Buchungssätze: ein Punkt Abzug
  ("- 1 P: nicht erforderlich"), insgesamt nie unter null Punkte.
- Fehlt ein für den Lösungsweg notwendiger Rechenweg, obwohl das Ergebnis
  stimmt, wird ein Punkt abgezogen.`;

  const BUCHUNG_KONTROLLE = String.raw`Gehe deine Punktevergabe noch einmal durch und prüfe für jeden vergebenen
Kontopunkt, ob das Konto wirklich auf der richtigen Seite steht. Korrigiere die
Punkte, bevor du antwortest.`;

  const BERECHNUNGEN = String.raw`BEWERTUNG VON BERECHNUNGEN
- Je gesondert zu berechnendem Betrag gibt es einen Punkt; zusätzlich ein
  Punkt, wenn ein eigener Gedankenschritt nötig ist (z. B. Zuordnung von Kosten,
  Ermittlung eines Zeitanteils oder einer Nutzungsdauer).
- Die Umrechnung von brutto nach netto ergibt ab der 8. Jahrgangsstufe keinen
  eigenen Punkt mehr.
- Ein falsch gerundetes Ergebnis führt zu einem halben Punkt Abzug.`;

  const THEORIE = String.raw`BEWERTUNG VON THEORIE- UND BEGRÜNDUNGSAUFGABEN
- Je gefordertem Aspekt (z. B. Fachbegriff, Merkmal, Grund, Beispiel) gibt es die
  im Schema vorgesehene Punktzahl. Die Anzahl der geforderten Aspekte steht im
  Schema.
- Sinngemäß richtige Formulierungen sind richtig, auch wenn sie nicht wörtlich
  der Musterlösung entsprechen. Andere Reihenfolge und andere Beispiele sind
  zulässig, wenn sie fachlich passen.
- Fachbegriffe müssen inhaltlich richtig verwendet sein. Ein bloßes Aufzählen von
  Stichwörtern ohne Begründung ergibt nur die Punkte, die das Schema dafür
  vorsieht.
- Wird eine Begründung verlangt, genügt ein Satz, wenn der Zusammenhang klar ist.
- Rechtschreibung, Ausdruck und Satzbau werden nicht bepunktet.
- Eine Antwort, die nur die Aufgabenstellung wiederholt oder am Thema vorbeigeht,
  ergibt null Punkte.`;

  const DIAGRAMM = String.raw`BEWERTUNG VON DIAGRAMM- UND AUSWERTUNGSAUFGABEN
- Abgelesene Werte gelten als richtig, wenn sie innerhalb der im Schema
  angegebenen Toleranz liegen. Ohne Angabe gilt ein kleiner Ablesespielraum.
- Einheit und Bezugsgröße (z. B. Achse, Jahr, Kategorie) müssen stimmen.
- Für das Ablesen eines Werts gibt es die im Schema vorgesehene Punktzahl; für
  die Deutung oder Begründung des Verlaufs die dort genannten Punkte.
- Eine richtige Tendenz ohne Zahlenbeleg wird nur bepunktet, wenn das Schema es
  ausdrücklich vorsieht.
- Werte aus der falschen Achse oder der falschen Kategorie sind falsch.`;

  const FOLGEFEHLER = String.raw`FOLGEFEHLER
Ist ein Zwischenergebnis falsch, der weitere Weg aber methodisch korrekt und
nachvollziehbar damit weitergeführt, werden die Folgeschritte normal bepunktet.
Der Fehler wird nur einmal abgezogen und im Feedback an der Stelle genannt, an
der er entstanden ist. Folgefehler gelten nur, wenn eine Teilaufgabe inhaltlich
auf der vorherigen aufbaut; unabhängig lösbare Teilaufgaben werden getrennt
bewertet.`;

  /**
   * Katalog der auswählbaren Bausteine. `gruppe` steuert die Gliederung im
   * Baukasten, `label` und `beschreibung` die Beschriftung.
   */
  const BAUSTEINE = {
    betragsabgleich: {
      gruppe: "zahlen",
      label: "Betragsabgleich",
      beschreibung:
        "Beträge aus der Musterlösung übernehmen und nicht selbst nachrechnen.",
    },
    zahlen: {
      gruppe: "zahlen",
      label: "Zahlenschreibweisen",
      beschreibung:
        "Tausenderpunkt, Komma und Eurozeichen sind ohne Punktabzug zulässig.",
    },
    rechenwege: {
      gruppe: "zahlen",
      label: "Rechenwege",
      beschreibung: "Kopf, einzeilig, Nebenrechnung oder Tabelle sind erlaubt.",
    },
    zeitanteile: {
      gruppe: "zahlen",
      label: "Zeitanteile",
      beschreibung: "Bruch, Dezimalzahl, Monatsangabe oder Zeitraum.",
    },
    berechnungen: {
      gruppe: "zahlen",
      label: "Berechnungen",
      beschreibung:
        "Ein Punkt je Betrag, Zusatzpunkt für Gedankenschritte, Rundungsregel.",
    },
    folgefehler: {
      gruppe: "zahlen",
      label: "Folgefehler",
      beschreibung:
        "Methodisch richtige Folgeschritte trotz falschem Zwischenergebnis bepunkten.",
    },
    seitenzuordnung: {
      gruppe: "buchen",
      label: "Seitenzuordnung (Soll/Haben)",
      beschreibung:
        "Konto nur richtig, wenn es auf der richtigen Seite steht – inkl. Drehfehler.",
    },
    buchungsschreibweise: {
      gruppe: "buchen",
      label: "Schreibweise Buchungssätze",
      beschreibung:
        "Zeile, Tabelle, „Soll/Haben“ oder Schrägstrich sind zulässig.",
    },
    buchungsregeln: {
      gruppe: "buchen",
      label: "Buchungsregeln",
      beschreibung:
        "Kontoblock, fehlende Konten, halbe Punkte, nicht geforderte Buchungen.",
    },
    kontokontrolle: {
      gruppe: "buchen",
      label: "Kontokontrolle",
      beschreibung:
        "Selbstkontrolle: jeden Kontopunkt noch einmal auf die Seite prüfen.",
    },
    theorie: {
      gruppe: "theorie",
      label: "Theorie / Begründen",
      beschreibung:
        "Fachbegriffe, Merkmale und Begründungen; sinngemäß richtig zählt.",
    },
    diagramm: {
      gruppe: "diagramm",
      label: "Diagramm / Auswerten",
      beschreibung:
        "Ablesetoleranz, Einheit und Bezugsgröße, Deutung des Verlaufs.",
    },
  };

  /**
   * Aufgabentypen mit den Bausteinen, die beim Anklicken vorausgewählt werden.
   */
  const TYPEN = {
    buchen: {
      label: "Buchen (Buchungssätze)",
      beschreibung: "Soll/Haben, Konten und Seitenzuordnung prüfen.",
      bausteine: [
        "betragsabgleich",
        "zahlen",
        "rechenwege",
        "folgefehler",
        "seitenzuordnung",
        "buchungsschreibweise",
        "buchungsregeln",
        "kontokontrolle",
      ],
    },
    rechnen: {
      label: "Rechnen",
      beschreibung: "Beträge, Rechenwege, Rundung und Folgefehler.",
      bausteine: [
        "betragsabgleich",
        "zahlen",
        "rechenwege",
        "zeitanteile",
        "berechnungen",
        "folgefehler",
      ],
    },
    theorie: {
      label: "Theorie / Begründen",
      beschreibung: "Fachbegriffe, Merkmale und Begründungen bewerten.",
      bausteine: ["theorie"],
    },
    diagramm: {
      label: "Diagramm / Auswerten",
      beschreibung: "Werte ablesen, Toleranzen und Deutung bewerten.",
      bausteine: ["diagramm", "zahlen"],
    },
  };

  /**
   * Vereinigt die Bausteine der angegebenen Aufgabentypen.
   *
   * @param {Array<string>} typen Typ-IDs, z. B. `["buchen", "rechnen"]`.
   * @returns {Array<string>} Baustein-IDs ohne Dopplungen.
   */
  function bausteineFuerTypen(typen) {
    const liste = Array.isArray(typen) && typen.length ? typen : ["rechnen"];
    const menge = new Set();
    liste.forEach(function (typ) {
      const eintrag = TYPEN[typ];
      if (eintrag) eintrag.bausteine.forEach((b) => menge.add(b));
    });
    return Array.from(menge);
  }

  /**
   * Baut den Vorgehens-Abschnitt mit fortlaufender Nummerierung.
   *
   * @param {boolean} mitBuchungen Buchungssatz-Schritt einfügen.
   * @returns {string} Abschnitt.
   */
  function vorgehen(mitBuchungen) {
    const schritte = [
      "Prüfe die Antwort Aufgabe für Aufgabe gegen Musterlösung und Schema.",
    ];
    if (mitBuchungen) {
      schritte.push(
        "Prüfe bei jedem Buchungssatz zuerst die Seitenzuordnung (siehe unten) und\n   erst danach die Punkte.",
      );
    }
    schritte.push(
      "Vergib nur die im Schema vorgesehenen Punkte und nur für zutreffende\n   Teilleistungen. Höchstpunktzahl je Aufgabe und Gesamtpunktzahl dürfen nicht\n   überschritten werden.",
      "Es gibt nie weniger als null Punkte. Für falsche Lösungen werden Punkte nicht\n   gegeben, nicht abgezogen.",
      'Ein "echter Punktabzug" ist nur zulässig, wo das Schema ihn ausdrücklich\n   vorsieht (z. B. nicht geforderte Zusatzangaben).',
      "Eine leere Antwort, die bloße Wiederholung der Aufgabenstellung oder eine\n   Antwort, die das Wesen der Aufgabe nicht erfasst, ergibt null Punkte.",
    );
    return (
      "VORGEHEN\n" +
      schritte
        .map(function (schritt, index) {
          return index + 1 + ". " + schritt;
        })
        .join("\n")
    );
  }

  /**
   * Baut den Selbstkontroll-Abschnitt.
   *
   * @param {boolean} mitKontokontrolle Buchungssatz-Kontrolle ergänzen.
   * @returns {string} Abschnitt.
   */
  function selbstkontrolle(mitKontokontrolle) {
    let text = "SELBSTKONTROLLE VOR DER AUSGABE\n";
    if (mitKontokontrolle) text += BUCHUNG_KONTROLLE + "\n\n";
    text +=
      "Prüfe vor der Ausgabe, dass jeder Betrag, den du im Feedback nennst, entweder in\n" +
      "der Schülerantwort oder in der Musterlösung steht. Entferne jeden selbst\n" +
      "berechneten Betrag.\n" +
      "Prüfe außerdem jede Aufgabe: Wenn du dort eine Abweichung bei Wert, Konto, Seite\n" +
      "oder Ergebnis nennst, darf die Aufgabe nicht die volle Punktzahl haben. Vergib\n" +
      "die volle Punktzahl nur, wenn die Schülerantwort alle geforderten Werte und\n" +
      "Konten selbst enthält. Korrigiere die Punkte vor der Ausgabe.";
    return text;
  }

  /**
   * Baut das Ausgabeformat für die angegebene Aufgabenzahl.
   *
   * @param {number} anzahl Anzahl der Teilaufgaben.
   * @returns {string} Ausgabezeilen.
   */
  function ausgabeformat(anzahl) {
    const zeilen = [
      "Aufgabe 1: x/y Punkte – <1–2 Sätze: was stimmt, was fehlt, ggf. richtige Lösung>",
    ];
    for (let i = 2; i <= anzahl; i++) {
      zeilen.push(`Aufgabe ${i}: x/y Punkte – <...>`);
    }
    zeilen.push("Gesamt: x/G Punkte");
    zeilen.push(
      "Fazit: <1–2 Sätze, wertschätzend und konkret, mit dem wichtigsten nächsten",
    );
    zeilen.push("Lernschritt>");
    zeilen.push(
      "Dabei stehen y und G für die Höchstpunktzahlen aus dem Bepunktungsschema.",
    );
    return zeilen.join("\n");
  }

  /**
   * Setzt den Bewertungs-Prompt aus den gewählten Bausteinen zusammen.
   *
   * @param {Object} optionen Einstellungen.
   * @param {number} [optionen.anzahl=1] Anzahl der Teilaufgaben.
   * @param {string} [optionen.bereich] Themenbereich für den Einleitungssatz.
   * @param {Array<string>} [optionen.bausteine] Baustein-IDs. Ohne Angabe
   *   werden die Bausteine der `typen` verwendet.
   * @param {Array<string>} [optionen.typen] Aufgabentypen (`buchen`, `rechnen`,
   *   `theorie`, `diagramm`).
   * @param {string} [optionen.fehlerRegel] Eigene Zeile "Bei Fehlern …".
   * @returns {string} Fertiger Prompt-Text.
   */
  function bauePrompt(optionen) {
    const opts = optionen || {};
    const anzahl = Math.max(1, Math.round(Number(opts.anzahl) || 1));
    const bereich = String(opts.bereich || BEREICH_STANDARD).trim();
    const aktiv = new Set(
      Array.isArray(opts.bausteine)
        ? opts.bausteine
        : bausteineFuerTypen(opts.typen),
    );
    const mitBuchungen =
      aktiv.has("seitenzuordnung") ||
      aktiv.has("buchungsregeln") ||
      aktiv.has("buchungsschreibweise") ||
      aktiv.has("kontokontrolle");
    const fehlerRegel =
      opts.fehlerRegel ||
      (mitBuchungen ? FEHLER_REGEL_BUCHUNG : FEHLER_REGEL_ALLGEMEIN);

    // Prompt-Blöcke in fester Reihenfolge zusammenstellen.
    const teile = [];
    teile.push(ROLLE.replace("###BEREICH###", () => bereich));
    teile.push(GRUNDLAGE);
    if (aktiv.has("betragsabgleich")) teile.push(BETRAGSABGLEICH);
    teile.push(vorgehen(mitBuchungen));
    if (aktiv.has("seitenzuordnung")) teile.push(BUCHUNG_SEITENZUORDNUNG);

    const schreibweisen = [];
    if (aktiv.has("zahlen")) schreibweisen.push(ZAHLEN);
    if (aktiv.has("rechenwege")) schreibweisen.push(RECHENWEGE);
    if (aktiv.has("zeitanteile")) schreibweisen.push(ZEITANTEILE);
    if (schreibweisen.length) {
      teile.push(
        "ZULÄSSIGE SCHREIBWEISEN (kein Punktabzug)\n" +
          schreibweisen.join("\n"),
      );
    }

    if (aktiv.has("buchungsschreibweise")) teile.push(BUCHUNG_SCHREIBWEISE);
    if (aktiv.has("buchungsregeln")) teile.push(BUCHUNG_REGELN);
    if (aktiv.has("berechnungen")) teile.push(BERECHNUNGEN);
    if (aktiv.has("theorie")) teile.push(THEORIE);
    if (aktiv.has("diagramm")) teile.push(DIAGRAMM);
    if (aktiv.has("folgefehler")) teile.push(FOLGEFEHLER);

    teile.push(selbstkontrolle(aktiv.has("kontokontrolle")));
    teile.push(INHALT + "\n" + ausgabeformat(anzahl));
    teile.push(FORMATIERUNG);
    teile.push(REGELN + "\n" + fehlerRegel);

    // Leerzeilen und überflüssige Leerzeichen am Zeilenende bereinigen.
    return teile
      .join("\n\n")
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  /**
   * Baut den Bewertungs-Prompt mit der Ausgabevorlage für `anzahl` Aufgaben.
   *
   * Abwärtskompatibel: Ohne `bausteine`/`typen` gilt der bisherige Standard
   * (Rechnen, bei `buchungen !== false` zusätzlich die Buchungssatz-Regeln).
   *
   * @param {number} anzahl Anzahl der Teilaufgaben.
   * @param {Object} [optionen] Feineinstellungen für die Aufgabenseite.
   * @param {boolean} [optionen.buchungen=true] `false` lässt alle
   *   Buchungssatz-Regeln weg.
   * @param {string} [optionen.bereich] Themenbereich für den Einleitungssatz.
   * @param {string} [optionen.fehlerRegel] Eigene Zeile "Bei Fehlern …".
   * @param {Array<string>} [optionen.bausteine] Baustein-IDs.
   * @param {Array<string>} [optionen.typen] Aufgabentypen.
   * @returns {string} Fertiger Prompt-Text.
   */
  function basisPrompt(anzahl, optionen) {
    const opts = Object.assign({}, optionen || {});
    opts.anzahl = anzahl;
    if (!Array.isArray(opts.bausteine) && !Array.isArray(opts.typen)) {
      opts.typen = opts.buchungen === false ? ["rechnen"] : ["buchen", "rechnen"];
    }
    return bauePrompt(opts);
  }

  /** Wandelt Sonderzeichen für die Verwendung in XML-Texten und -Attributen um. */
  function xmlEsc(s) {
  return xmlEscape(s);
}

  /** Bettet einen Text als CDATA-Abschnitt ein und maskiert enthaltene Endsequenzen. */
  function cdata(s) {
    return (
      "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
    );
  }

  /** Kodiert einen UTF-8-Text blockweise als Base64-String. */
  function base64(text) {
    const bytes = new TextEncoder().encode(String(text ?? ""));
    let binaer = "";
    const block = 0x8000;
    for (let i = 0; i < bytes.length; i += block) {
      binaer += String.fromCharCode.apply(null, bytes.subarray(i, i + block));
    }
    return btoa(binaer);
  }

  /** Liest Breite und Höhe eines SVG-Elements aus Attributen bzw. viewBox aus. */
  function svgMasse(svg) {
    /** Parst ein Größenattribut in ganze Pixel; Prozentangaben ergeben 0. */
    const zahl = function (name) {
      const roh = svg.getAttribute(name) || "";
      if (roh.indexOf("%") >= 0) return 0;
      const wert = parseFloat(roh);
      return wert > 0 ? Math.round(wert) : 0;
    };
    let w = zahl("width");
    let h = zahl("height");
    const vb = (svg.getAttribute("viewBox") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      if (!w && !h) {
        w = Math.round(vb[2]);
        h = Math.round(vb[3]);
      } else if (!w) {
        w = Math.round((h * vb[2]) / vb[3]);
      } else if (!h) {
        h = Math.round((w * vb[3]) / vb[2]);
      }
    }
    return { w: w, h: h };
  }

  /**
   * Erzeugt aus SVG-ID, Titel oder Ersatz einen sicheren ASCII-Dateinamen
   * ohne Endung für eingebettete Grafiken.
   */
  function dateiBasis(svg, ersatz) {
    const titelEl = svg.querySelector("title");
    const roh =
      (svg.getAttribute("id") || "").replace(/SVG$/i, "") ||
      (titelEl && titelEl.textContent ? titelEl.textContent : "") ||
      ersatz;
    const basis = String(roh)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ß/g, "ss")
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    return basis || ersatz;
  }

  /**
   * Wandelt eingebettete SVG- und Data-URL-Bilder in Moodle-Plugin-Dateien um
   * und liefert das angepasste HTML samt Dateiinhalten zurück.
   */
  function grafikenAlsDateien(html, praefix) {
    const prefix = praefix || "grafik";
    const halter = document.createElement("div");
    halter.innerHTML = String(html ?? "");
    const dateien = [];
    const vergeben = Object.create(null);
    let nr = 0;
    /** Vergibt einen eindeutigen Dateinamen mit Endung und merkt ihn als belegt. */
    const nameFuer = function (basis, endung) {
      nr += 1;
      let name = (basis || prefix + "-" + nr) + "." + endung;
      let zaehler = 2;
      while (vergeben[name]) {
        name = (basis || prefix + "-" + nr) + "-" + zaehler + "." + endung;
        zaehler += 1;
      }
      vergeben[name] = true;
      return name;
    };

    // Inline-SVGs als eigenständige SVG-Dateien ablegen und durch img-Tags ersetzen.
    Array.from(halter.querySelectorAll("svg")).forEach(function (svg) {
      if (svg.parentElement && svg.parentElement.closest("svg")) return;
      let svgFuerDatei = svg;
      if (typeof global.bereiteSvgMarkupFuerExport === "function") {
        try {
          const fertig = global.bereiteSvgMarkupFuerExport(svg.outerHTML);
          if (fertig) {
            const tmp = document.createElement("div");
            tmp.innerHTML = fertig;
            const vorbereitet = tmp.querySelector("svg");
            if (vorbereitet) svgFuerDatei = vorbereitet;
          }
        } catch (e) {
          console.warn("SVG-Aufbereitung fuer Export fehlgeschlagen", e);
        }
      }
      const masse = svgMasse(svgFuerDatei);
      const name = nameFuer(dateiBasis(svgFuerDatei, prefix), "svg");
      const kopie = svgFuerDatei.cloneNode(true);
      kopie.removeAttribute("data-beleg-vektor");
      if (!kopie.getAttribute("xmlns")) {
        kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      }
      if (!kopie.getAttribute("xmlns:xlink")) {
        kopie.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
      }
      const markup =
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        new XMLSerializer().serializeToString(kopie);
      const img = document.createElement("img");
      img.setAttribute("src", "@@PLUGINFILE@@/" + name);
      if (masse.w) img.setAttribute("width", masse.w);
      if (masse.h) img.setAttribute("height", masse.h);
      img.setAttribute("alt", "");
      const style = svg.getAttribute("style");
      if (style) img.setAttribute("style", style);
      svg.replaceWith(img);
      dateien.push({ name: name, base64: base64(markup) });
    });

    // Data-URL-Bilder als Dateien übernehmen und src auf @@PLUGINFILE@@ umstellen.
    Array.from(halter.querySelectorAll("img")).forEach(function (img) {
      const treffer = /^data:image\/([a-z0-9.+-]+);base64,(.*)$/i.exec(
        img.getAttribute("src") || "",
      );
      if (!treffer) return;
      let endung = treffer[1].toLowerCase();
      if (endung === "jpeg") endung = "jpg";
      if (endung === "svg+xml") endung = "svg";
      const name = nameFuer(prefix, endung);
      img.setAttribute("src", "@@PLUGINFILE@@/" + name);
      dateien.push({ name: name, base64: treffer[2] });
    });

    return { html: halter.innerHTML, dateien: dateien };
  }

  /**
   * Baut das vollständige Moodle-XML für einen Fragetyp `aitext`
   * einschließlich der eingebetteten Dateien.
   */
  function erstelleXml(o) {
    // Grafiken aus Frage und Lösung als Dateien aufbereiten.
    const frage = grafikenAlsDateien(
      o.frageHtml || "",
      o.dateiPraefix || "beleg",
    );
    const loesung = o.graderHtml
      ? grafikenAlsDateien(o.graderHtml, "loesung")
      : { html: "", dateien: [] };
    /** Serialisiert eine Dateiliste als Base64-`<file>`-Einträge für das XML. */
    const dateienXml = function (liste) {
      return liste
        .map(
          (d) =>
            `      <file name="${xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
        )
        .join("");
    };

    // XML-Kopf und Frageelement mit eingebetteten Dateien zusammensetzen.
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
    xml += `  <question type="aitext">\n`;
    xml += `    <name>\n      <text>${xmlEsc(o.titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${cdata(frage.html)}</text>\n${dateienXml(frage.dateien)}    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${Number(o.punkte) || 0}</defaultgrade>\n`;
    xml += `    <penalty>0</penalty>\n`;
    xml += `    <hidden>0</hidden>\n`;
    xml += `    <idnumber></idnumber>\n`;
    xml += `    <responseformat>editor</responseformat>\n`;
    xml += `    <responsefieldlines>10</responsefieldlines>\n`;
    xml += `    <minwordlimit></minwordlimit>\n`;
    xml += `    <maxwordlimit></maxwordlimit>\n`;
    xml += `    <graderinfo format="html">\n      <text>${cdata(loesung.html)}</text>\n${dateienXml(loesung.dateien)}    </graderinfo>\n`;
    xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
    xml += `    <aiprompt>${cdata(o.aiprompt || "")}</aiprompt>\n`;
    xml += `    <markscheme>${cdata(o.markscheme || "")}</markscheme>\n`;
    xml += `    <model></model>\n`;
    xml += `    <spellcheck>0</spellcheck>\n`;
    xml += `  </question>\n\n</quiz>\n`;
    return xml;
  }

  /**
   * Entfernt HTML-Tags und Entities aus einem Text (für Klartext-Ausgaben).
   *
   * @param {string} html Beliebiger HTML-Text.
   * @returns {string} Klartext.
   */
  function klartext(html) {
    let s = String(html ?? "");
    // Einrückungen und Zeilenumbrüche des Quelltexts zu einem Leerzeichen
    // machen, sonst entstehen große Lücken im Prompt.
    s = s.replace(/[\s\u00a0]+/g, " ");
    s = s
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(td|th)>/gi, " | ")
      .replace(/<\/(p|div|li|tr|h\d)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"');
    return s
      .split("\n")
      .map((zeile) =>
        zeile
          .replace(/[ \t\u00a0]+/g, " ")
          .replace(/(\s*\|\s*)+/g, " | ")
          .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
          .trim(),
      )
      .filter((zeile) => zeile !== "")
      .join("\n");
  }

  /**
   * Baut eine Klartext-Zeile „x Punkte" bzw. „1 Punkt".
   *
   * @param {number} n Punktzahl.
   * @returns {string} Beschriftung.
   */
  function punkteText(n) {
    return n === 1 ? "1 Punkt" : `${n} Punkte`;
  }

  /**
   * Baut den Text für die Zwischenablage: Prompt plus Bepunktungsschema.
   *
   * @param {string} aiprompt Bewertungs-Prompt.
   * @param {string} markscheme Bepunktungsschema.
   * @returns {string} Text zum Einfügen in Moodle oder einen KI-Chat.
   */
  function promptText(aiprompt, markscheme) {
    return (
      "PROMPT (KI-Feedback)\n\n" +
      String(aiprompt || "") +
      "\n\n===== BEPUNKTUNGSSCHEMA =====\n\n" +
      String(markscheme || "")
    );
  }

  /**
   * Liest den Editorinhalt eines Containers und prüft ihn für den KI-Export.
   * Zeigt bei einem Fehler automatisch eine Meldung an.
   *
   * @param {string} [containerId="Container"] ID des Editor-Containers.
   * @returns {Object|null} Geprüfter Editorinhalt oder `null` bei Fehler.
   */
  function leseUndPruefeInhalt(containerId) {
    const inhalt = leseEditorInhalt(containerId || "Container");
    const fehler = pruefeEditorInhalt(inhalt);
    if (fehler) {
      if (typeof zeigeModal === "function") zeigeModal(fehler);
      return null;
    }
    return inhalt;
  }

  /**
   * Kopiert einen fertigen Prompt-Text und zeigt die Rückmeldung an.
   *
   * @param {string} text Zu kopierender Prompt inkl. Bepunktungsschema.
   * @param {string} [erfolgText] Meldung bei Erfolg.
   * @returns {Promise<boolean>} `true`, wenn das Kopieren geklappt hat.
   */
  async function kopierePrompt(text, erfolgText) {
    const ok = await kopiereInZwischenablage(text);
    if (typeof zeigeModal === "function") {
      zeigeModal(
        ok
          ? erfolgText || "Prompt und Bepunktungsschema wurden kopiert."
          : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
      );
    }
    return ok;
  }

  /**
   * Gemeinsamer Ablauf für das Kopieren eines KI-Prompts: optionale Vorprüfung,
   * Editorinhalt lesen und prüfen, Prompt bauen und kopieren.
   *
   * @param {Object} konfig Konfiguration:
   *   - `pruefe`: optionale Funktion, die eine Fehlermeldung oder `""` liefert;
   *   - `leseInhalt`: optionale Funktion, die den Editorinhalt liest;
   *   - `containerId`:alternativer Editor-Container (Standard `"Container"`);
   *   - `inhaltGeprueft`: `true`, wenn der Inhalt bereits geprüft wurde;
   *   - `erstelle`: Funktion `(inhalt) => ({ prompt, markscheme })`;
   *   - `erfolgText`: optionale Erfolgsmeldung.
   * @returns {Promise<boolean>} `true`, wenn der Prompt kopiert wurde.
   */
  async function kopierePromptFuerSeite(konfig) {
    const o = konfig || {};
    if (typeof o.pruefe === "function") {
      const fehler = o.pruefe();
      if (fehler) {
        if (typeof zeigeModal === "function") zeigeModal(fehler);
        return false;
      }
    }
    const inhalt =
      typeof o.leseInhalt === "function"
        ? o.leseInhalt()
        : o.inhaltGeprueft
          ? leseEditorInhalt(o.containerId || "Container")
          : leseUndPruefeInhalt(o.containerId || "Container");
    if (!inhalt) return false;
    const teile = typeof o.erstelle === "function" ? o.erstelle(inhalt) : null;
    if (!teile) return false;
    return kopierePrompt(
      promptText(teile.prompt, teile.markscheme),
      o.erfolgText,
    );
  }

  /**
   * Lädt eine XML-Datei mit Zeitstempel-Dateiname herunter.
   *
   * @param {string} xml XML-Inhalt.
   * @param {string} thema Kurzname für den Dateinamen.
   * @returns {void}
   */
  function exportiereXml(xml, thema) {
    herunterladen(xml, dateiname(thema));
  }

  /**
   * Kopiert einen Text in die Zwischenablage (mit Fallback ohne Clipboard-API).
   *
   * @param {string} text Zu kopierender Text.
   * @returns {Promise<boolean>} `true`, wenn das Kopieren geklappt hat.
   */
  async function kopiereInZwischenablage(text) {
    if (typeof kopiereText === "function") {
      return kopiereText(text);
    }
    return false;
  }

  /** Startet den Download einer XML-Datei über einen temporären Blob-Link. */
  function herunterladen(xml, dateiname) {
  ladeXml(xml, dateiname);
}

  /**
   * Erzeugt einen Dateinamen mit Zeitstempel, z. B.
   * `quiz-abschreibung-20261212-1430.xml`.
   *
   * @param {string} thema Kurzname des Themas.
   * @returns {string} Dateiname.
   */
  function dateiname(thema) {
    const d = new Date();
    /** Formatiert eine Zahl zweistellig mit führender Null. */
    const p = (n) => String(n).padStart(2, "0");
    return (
      "quiz-" +
      String(thema || "aufgabe")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") +
      "-" +
      d.getFullYear() +
      p(d.getMonth() + 1) +
      p(d.getDate()) +
      "-" +
      p(d.getHours()) +
      p(d.getMinutes()) +
      ".xml"
    );
  }

  // ==========================================================================
  // EDITOR-INHALT (gemeinsam für KI-Freitext und KI-Feedback)
  // ==========================================================================

  /**
   * Normalisiert einen Text für die Erkennung der Lösungsüberschrift.
   *
   * @param {string} text Rohtext.
   * @returns {string} Kleingeschriebener Text ohne überflüssige Leerzeichen.
   */
  function normalisiereText(text) {
    return String(text || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  /**
   * Liest den aktuellen HTML-Inhalt eines Editor-Containers.
   *
   * Nutzt Jodit, wenn der Editor initialisiert ist, sonst `innerHTML`.
   *
   * @param {string|HTMLElement} containerOrId Container oder Element-ID.
   * @returns {string} Aktueller HTML-Inhalt (leer, wenn nicht gefunden).
   */
  function leseEditorHtml(containerOrId) {
    const container =
      typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
    if (!container) return "";
    try {
      if (
        global.JoditEditor &&
        typeof global.JoditEditor.getHTML === "function" &&
        (container._jodit || container.closest?.(".jodit-container"))
      ) {
        const html = global.JoditEditor.getHTML(container);
        if (typeof html === "string") return html;
      }
      if (container._jodit && container._jodit.editor) {
        return container._jodit.editor.innerHTML || "";
      }
    } catch (e) {
      console.warn("Editor-Inhalt konnte nicht gelesen werden:", e);
    }
    return container.innerHTML || "";
  }

  /**
   * Findet im Editor-Inhalt die Überschrift, ab der die Lösung beginnt.
   *
   * Erkannt werden:
   * - Elemente mit Klasse `loesung` oder `loesung-section`
   * - Überschriften (h1–h6), die mit „Lösung“, „Lösungen“ oder „Musterlösung“
   *   beginnen (Groß-/Kleinschreibung und Umlaute egal)
   * - Absätze/Textelemente, die genau „Lösung“ o. Ä. enthalten
   *
   * Das gefundene Element wird auf die oberste Ebene unter `root` gehoben,
   * damit der HTML-Schnitt keine Tags zerschneidet.
   *
   * @param {HTMLElement} root Temporärer Container mit dem Editor-HTML.
   * @returns {HTMLElement|null} Grenzelement oder `null`.
   */
  function findeLoesungsMarker(root) {
    if (!root || !root.querySelector) return null;
    // Zuerst über Klasse, sonst über typische Lösungsüberschriften suchen.
    let marker = root.querySelector(".loesung, .loesung-section");
    if (!marker) {
      marker = Array.from(root.querySelectorAll("h1,h2,h3,h4,h5,h6")).find(
        (el) => /^(muster)?l(ö|oe)sung(en)?\b/.test(normalisiereText(el.textContent)),
      );
    }
    if (!marker) {
      marker = Array.from(
        root.querySelectorAll("p,div,strong,b,span"),
      ).find((el) => {
        if (
          el.querySelector(
            "p,div,strong,b,span,h1,h2,h3,h4,h5,h6",
          )
        ) {
          return false;
        }
        return /^(muster)?l(ö|oe)sung(en)?\s*[:\-–]?$/.test(
          normalisiereText(el.textContent),
        );
      });
    }
    if (!marker) return null;
    while (marker.parentElement && marker.parentElement !== root) {
      marker = marker.parentElement;
    }
    return marker;
  }

  /**
   * Trennt den Editor-Inhalt in Aufgabe und Lösung.
   *
   * Wenn keine Lösungsüberschrift gefunden wird, bleibt der gesamte Inhalt
   * als Aufgabe erhalten und `loesungGefunden` ist `false`. Die aufrufende
   * Seite kann dann eine verständliche Meldung anzeigen, statt kaputtes XML
   * zu exportieren.
   *
   * @param {string} html HTML aus dem Editor.
   * @returns {{html:string, aufgabeHtml:string, loesungHtml:string,
   *   loesungGefunden:boolean, hinweis:string}} Aufgeteilter Inhalt.
   */
  function trenneAufgabeLoesung(html) {
    const original = String(html || "").trim();
    if (!original) {
      return {
        html: "",
        aufgabeHtml: "",
        loesungHtml: "",
        loesungGefunden: false,
        hinweis: "Der Editor ist leer. Bitte zuerst eine Aufgabe erstellen.",
      };
    }
    const halter = document.createElement("div");
    halter.innerHTML = original;
    let marker = null;
    try {
      marker = findeLoesungsMarker(halter);
    } catch (e) {
      console.warn("Lösungsüberschrift konnte nicht gesucht werden:", e);
    }
    if (!marker) {
      return {
        html: original,
        aufgabeHtml: original,
        loesungHtml: "",
        loesungGefunden: false,
        hinweis:
          "Keine Lösungsüberschrift im Editor gefunden. Bitte den Lösungsbereich mit einer Überschrift „Lösung“ (z. B. H2) kennzeichnen oder neu generieren. Der Export wurde abgebrochen.",
      };
    }
    const vorher = document.createElement("div");
    const nachher = document.createElement("div");
    let imLoesungsteil = false;
    // Knoten bis zum Lösungsmarker der Aufgabe, alle folgenden der Lösung zuordnen.
    Array.from(halter.childNodes).forEach((knoten) => {
      if (knoten === marker) imLoesungsteil = true;
      (imLoesungsteil ? nachher : vorher).appendChild(knoten.cloneNode(true));
    });
    return {
      html: original,
      aufgabeHtml: vorher.innerHTML.trim(),
      loesungHtml: nachher.innerHTML.trim(),
      loesungGefunden: true,
      hinweis: "",
    };
  }

  /**
   * Liest den aktuellen Editor-Inhalt und trennt Aufgabe und Lösung.
   *
   * @param {string|HTMLElement} containerOrId Container oder Element-ID.
   * @param {{ohneSeitenumbrueche?: boolean}} [optionen] Optionen.
   * @returns {{html:string, aufgabeHtml:string, loesungHtml:string,
   *   loesungGefunden:boolean, hinweis:string}|null} Inhalt oder `null`,
   *   wenn der Container nicht existiert.
   */
  function leseEditorInhalt(containerOrId, optionen) {
    const opts = optionen || {};
    const container =
      typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
    if (!container) return null;
    let html = leseEditorHtml(container);
    if (opts.ohneSeitenumbrueche) {
      html = html.replace(
        /<div\b[^>]*class=["'][^"']*\bseitenumbruch\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
        "",
      );
    }
    return trenneAufgabeLoesung(html);
  }

  /**
   * Prüft, ob der gelesene Editor-Inhalt für einen KI-Export geeignet ist.
   *
   * @param {Object|null} inhalt Ergebnis von `leseEditorInhalt()`.
   * @returns {string} Leerer String, wenn alles in Ordnung ist, sonst eine
   *   verständliche Fehlermeldung für den Nutzer.
   */
  function pruefeEditorInhalt(inhalt) {
    if (!inhalt) return "Der Editor wurde nicht gefunden.";
    if (!inhalt.loesungGefunden || !String(inhalt.loesungHtml || "").trim()) {
      return (
        inhalt.hinweis ||
        "Keine Lösung im Editor gefunden. Bitte zuerst eine Aufgabe mit Lösung erstellen."
      );
    }
    if (!String(inhalt.aufgabeHtml || "").trim()) {
      return "Vor der Lösungsüberschrift steht keine Aufgabenstellung. Bitte den Editorinhalt prüfen.";
    }
    return "";
  }

  global.MoodleAiText = {
    bauePrompt: bauePrompt,
    basisPrompt: basisPrompt,
    bausteineFuerTypen: bausteineFuerTypen,
    BAUSTEINE: BAUSTEINE,
    TYPEN: TYPEN,
    erstelleXml: erstelleXml,
    grafikenAlsDateien: grafikenAlsDateien,
    svgMasse: svgMasse,
    base64: base64,
    cdata: cdata,
    xmlEsc: xmlEsc,
    klartext: klartext,
    punkteText: punkteText,
    herunterladen: herunterladen,
    dateiname: dateiname,
    promptText: promptText,
    kopiereInZwischenablage: kopiereInZwischenablage,
    kopierePrompt: kopierePrompt,
    kopierePromptFuerSeite: kopierePromptFuerSeite,
    leseEditorHtml: leseEditorHtml,
    trenneAufgabeLoesung: trenneAufgabeLoesung,
    leseEditorInhalt: leseEditorInhalt,
    leseUndPruefeInhalt: leseUndPruefeInhalt,
    pruefeEditorInhalt: pruefeEditorInhalt,
    exportiereXml: exportiereXml,
  };
})(typeof window !== "undefined" ? window : this);
