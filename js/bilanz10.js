/**
 * @file Aufgaben zur Bilanzanalyse (Bilanz 10): erzeugt eine Bilanz mit
 * GuV-Angabe und berechnet die vom Nutzer gewählten Kennzahlen.
 *
 * Pro Aufgabe werden zufällige, in sich stimmige Bilanzwerte erzeugt.
 * Die Zielwerte (Korridore bzw. Schwellenwerte) stehen oben bei den
 * Optionen, sind anpassbar und werden in Aufgabe und Lösung verwendet.
 *
 * Verwendet: DOM, `zeigeModal()`, optional `window.JoditEditor`.
 */

const BILANZ10_KENNZAHLEN = [
  {
    id: "barLiq",
    label: "Barliquidität",
    zielart: "korridor",
    formel:
      "Barliquidität = Flüssige Mittel / Kurzfristiges Fremdkapital × 100",
    einsetzen: (d) => `${b10Euro(d.flus)} / ${b10Euro(d.kfk)} × 100`,
    berechne: (d) => (d.flus / d.kfk) * 100,
    texte: {
      unter:
        "Die flüssigen Mittel reichen nicht aus, um die kurzfristigen Verbindlichkeiten ausreichend zu decken; die kurzfristige Zahlungsfähigkeit ist gefährdet.",
      im: "Die kurzfristige Zahlungsfähigkeit ist gesichert: Das Unternehmen kann seine kurzfristigen Verbindlichkeiten ausreichend aus flüssigen Mitteln decken.",
      ueber:
        "Das Unternehmen ist sehr liquide, bindet aber möglicherweise zu viel Kapital in flüssigen Mitteln, das rentabler eingesetzt werden könnte.",
    },
    massnahmen: {
      unter: [
        "Flüssige Mittel erhöhen (z. B. Forderungen schneller einziehen, Vorräte abbauen, Kreditlinie nutzen)",
        "Kurzfristige Verbindlichkeiten senken bzw. in langfristiges Fremdkapital umschulden",
      ],
      im: [
        "Liquiditätsreserve auf dem erreichten Niveau halten und regelmäßig überwachen",
      ],
      ueber: [
        "Flüssige Mittel abbauen bzw. rentabel anlegen (z. B. notwendige Investitionen in das Anlagevermögen, langfristige Finanzanlagen, Sondertilgung langfristiger Darlehen)",
        "Überschüssige flüssige Mittel nicht dauerhaft unverzinslich halten; Anlageplanung und Finanzplanung abstimmen",
      ],
    },
  },
  {
    id: "einzugsLiq",
    label: "Einzugsliquidität",
    zielart: "korridor",
    formel:
      "Einzugsliquidität = (Flüssige Mittel + Forderungen) / Kurzfristiges Fremdkapital × 100",
    einsetzen: (d) =>
      `(${b10Euro(d.flus)} + ${b10Euro(d.forderungen)}) / ${b10Euro(d.kfk)} × 100`,
    berechne: (d) => ((d.flus + d.forderungen) / d.kfk) * 100,
    texte: {
      unter:
        "Flüssige Mittel und Forderungen decken die kurzfristigen Verbindlichkeiten nicht vollständig; es besteht ein Liquiditätsrisiko.",
      im: "Die Liquiditätslage ist stabil: Flüssige Mittel und Forderungen decken die kurzfristigen Verbindlichkeiten vollständig.",
      ueber:
        "Das Unternehmen ist sehr liquide, bindet aber möglicherweise zu viel Kapital in flüssigen Mitteln und Forderungen, das rentabler eingesetzt werden könnte.",
    },
    massnahmen: {
      unter: [
        "Flüssige Mittel erhöhen (z. B. Forderungen schneller einziehen, Kreditlinie nutzen, Eigenkapital zuführen)",
        "Kurzfristige Verbindlichkeiten senken bzw. in langfristiges Fremdkapital umschulden",
      ],
      im: [
        "Liquiditätslage auf dem erreichten Niveau halten und regelmäßig überwachen",
      ],
      ueber: [
        "Flüssige Mittel rentabel anlegen bzw. abbauen (z. B. notwendige Investitionen in das Anlagevermögen, langfristige Finanzanlagen, Sondertilgung langfristiger Darlehen)",
        "Forderungen abbauen (z. B. kürzere Zahlungsziele, Vorkasse, strengere Kreditprüfung) und die frei werdenden Mittel sinnvoll einsetzen",
      ],
    },
  },
  {
    id: "deckung1",
    label: "Anlagendeckung I",
    zielart: "korridor",
    formel: "Anlagendeckung I = Eigenkapital / Anlagevermögen × 100",
    einsetzen: (d) => `${b10Euro(d.ek)} / ${b10Euro(d.av)} × 100`,
    berechne: (d) => (d.ek / d.av) * 100,
    texte: {
      unter:
        "Das Anlagevermögen ist zu gering durch Eigenkapital gedeckt; das Unternehmen ist stärker von Fremdkapital abhängig.",
      im: "Das Anlagevermögen ist ausreichend durch Eigenkapital finanziert; die Finanzierung ist vergleichsweise solide.",
      ueber:
        "Das Anlagevermögen ist vollständig durch Eigenkapital gedeckt; das Unternehmen finanziert sehr vorsichtig, bindet aber viel Eigenkapital.",
    },
    massnahmen: {
      unter: [
        "Eigenkapital stärken (z. B. Gewinne thesaurieren, Kapitalerhöhung oder Einlage)",
        "Anlagevermögen verringern (z. B. Investitionen begrenzen, nicht betriebsnotwendige Anlagen verkaufen, Leasing statt Kauf prüfen)",
      ],
      im: [
        "Finanzierung auf dem erreichten Niveau halten und regelmäßig überwachen",
      ],
      ueber: [
        "Eigenkapital abbauen (z. B. Kapitalrückzahlung) – dabei das finanzielle Risiko beachten",
        "Anlagevermögen ausweiten (z. B. notwendige Investitionen), um das gebundene Eigenkapital produktiver einzusetzen",
      ],
    },
  },
  {
    id: "deckung2",
    label: "Anlagendeckung II",
    zielart: "ueber",
    formel:
      "Anlagendeckung II = (Eigenkapital + Langfristiges Fremdkapital) / Anlagevermögen × 100",
    einsetzen: (d) =>
      `(${b10Euro(d.ek)} + ${b10Euro(d.lfk)}) / ${b10Euro(d.av)} × 100`,
    berechne: (d) => ((d.ek + d.lfk) / d.av) * 100,
    texte: {
      ueber:
        "Das Anlagevermögen ist langfristig ausreichend finanziert; die goldene Bilanzregel ist erfüllt.",
      nichtUeber:
        "Das Anlagevermögen ist nicht ausreichend langfristig finanziert; langfristige Vermögenswerte werden teilweise mit kurzfristigem Kapital finanziert.",
    },
    massnahmen: {
      ueber: [
        "Langfristige Finanzierung beibehalten und regelmäßig überwachen",
      ],
      nichtUeber: [
        "Eigenkapital oder langfristiges Fremdkapital erhöhen (z. B. Gewinne thesaurieren, langfristige Darlehen aufnehmen)",
        "Kurzfristige Verbindlichkeiten in langfristiges Fremdkapital umschulden",
        "Anlagevermögen abbauen",
      ],
    },
  },
  {
    id: "ekRent",
    label: "Eigenkapitalrentabilität",
    zielart: "stufen",
    formel:
      "Eigenkapitalrentabilität = Gewinn / EK-Anfangsbestand × 100",
    einsetzen: (d) => `${b10Euro(d.gewinn)} / ${b10Euro(d.ek01)} × 100`,
    berechne: (d) => (d.gewinn / d.ek01) * 100,
    texte: {
      schwach:
        "Die Verzinsung des Eigenkapitals ist schwach; das Unternehmen erwirtschaftet auf das Eigenkapital eine unterdurchschnittliche Rendite.",
      mittel:
        "Die Verzinsung des Eigenkapitals ist noch nicht solide; die Rentabilität ist ausbaufähig.",
      solide:
        "Das eingesetzte Eigenkapital wird solide verzinst; die Rentabilität des Eigenkapitals ist zufriedenstellend.",
      gut: "Das eingesetzte Eigenkapital wird überdurchschnittlich verzinst; die Rentabilität des Eigenkapitals ist gut.",
    },
    massnahmen: {
      schwach: [
        "Gewinn steigern (z. B. Umsatz erhöhen, Kosten senken, höhere Umsatzrendite erzielen)",
        "Eigenkapital verringern (z. B. Kapitalrückzahlung)",
      ],
      mittel: [
        "Gewinn steigern (z. B. Umsatz erhöhen, Kosten senken, höhere Umsatzrendite erzielen)",
        "Eigenkapital verringern (z. B. Kapitalrückzahlung)",
      ],
      solide: [
        "Rentabilität auf dem erreichten Niveau sichern (z. B. Gewinne gezielt reinvestieren, Kosten- und Umsatzentwicklung beobachten)",
      ],
      gut: [
        "Rentabilität auf dem erreichten Niveau sichern (z. B. Gewinne gezielt reinvestieren, Kosten- und Umsatzentwicklung beobachten)",
      ],
    },
    massnahmeHinweise: {
      schwach:
        "Beachten: Weniger Eigenkapital erhöht das finanzielle Risiko und verschlechtert Anlagendeckung und Eigenkapitalquote.",
      mittel:
        "Beachten: Weniger Eigenkapital erhöht das finanzielle Risiko und verschlechtert Anlagendeckung und Eigenkapitalquote.",
    },
  },
];

const BILANZ10_STANDARD_ZIELE = {
  barLiq: { typ: "korridor", min: 10, max: 30 },
  einzugsLiq: { typ: "korridor", min: 100, max: 120 },
  deckung1: { typ: "korridor", min: 70, max: 100 },
  deckung2: { typ: "ueber", grenze: 100 },
  ekRent: { typ: "stufen", schwach: 6, solide: 10, gut: 15 },
};

const BILANZ10_GRENZEN = {
  barLiq: { min: 0, max: 100 },
  einzugsLiq: { min: 0, max: 200 },
  deckung1: { min: 0, max: 200 },
  deckung2: { min: 0, max: 300 },
  ekRent: { min: 0, max: 100 },
};

let letzteBilanz10Aufgabe = null;

/**
 * Escaped Text für die Ausgabe in HTML.
 *
 * @param {string} text Text.
 * @returns {string} HTML-sicherer Text.
 */
function b10Esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Baut das graue Punkte-Tag für Aufgaben- und Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function b10PunkteTag(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

/**
 * Bepunktung je Kennzahl: Berechnung je nach Kennzahl, Beurteilung immer
 * 2 Punkte, konkrete Maßnahme 1 Punkt.
 */
const BILANZ10_PUNKTE = {
  barLiq: { berechnung: 1, beurteilung: 2, massnahme: 1 },
  einzugsLiq: { berechnung: 2, beurteilung: 2, massnahme: 1 },
  deckung1: { berechnung: 1, beurteilung: 2, massnahme: 1 },
  deckung2: { berechnung: 2, beurteilung: 2, massnahme: 1 },
  ekRent: { berechnung: 3, beurteilung: 2, massnahme: 1 },
};

/**
 * Liefert die Punkteaufteilung für eine Kennzahl.
 *
 * @param {Object} eintrag Kennzahl-Eintrag mit `id`.
 * @returns {{berechnung: number, beurteilung: number, massnahme: number, gesamt: number}}
 *   Punkteaufteilung.
 */
function b10PunkteVerteilung(eintrag) {
  const teile =
    (eintrag && BILANZ10_PUNKTE[eintrag.id]) ||
    { berechnung: 1, beurteilung: 2, massnahme: 1 };
  return {
    berechnung: teile.berechnung,
    beurteilung: teile.beurteilung,
    massnahme: teile.massnahme,
    gesamt: teile.berechnung + teile.beurteilung + teile.massnahme,
  };
}

/**
 * Summiert die Gesamtpunkte der ausgewählten Kennzahlen.
 *
 * @param {Array<Object>} eintraege Kennzahl-Einträge.
 * @returns {number} Gesamtpunkte.
 */
function b10GesamtPunkte(eintraege) {
  return (eintraege || []).reduce(
    (summe, eintrag) => summe + b10PunkteVerteilung(eintrag).gesamt,
    0,
  );
}

/**
 * Formatiert einen Betrag als Euro ohne Nachkommastellen.
 *
 * @param {number} wert Betrag.
 * @returns {string} Formatierter Betrag, z. B. `1.250.000 €`.
 */
function b10Euro(wert) {
  return Number(wert).toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/**
 * Formatiert einen Prozentwert mit zwei Nachkommastellen.
 *
 * @param {number} wert Prozentwert.
 * @returns {string} Formatierter Wert, z. B. `45,67 %`.
 */
function b10Prozent(wert) {
  return (
    Number(wert).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " %"
  );
}

/**
 * Zufallszahl im Intervall.
 *
 * @param {number} min Minimum.
 * @param {number} max Maximum.
 * @returns {number} Zufallszahl.
 */
function b10Zufall(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Rundet auf einen Schritt.
 *
 * @param {number} wert Wert.
 * @param {number} schritt Rundungsschritt.
 * @returns {number} Gerundeter Wert.
 */
function b10Runde(wert, schritt) {
  return Math.round(wert / schritt) * schritt;
}

/**
 * Liest einen Zahlenwert aus einem Eingabefeld.
 *
 * @param {string} id Element-ID.
 * @param {number} standard Rückfallwert bei leerem Feld.
 * @returns {number} Zahl oder `NaN` bei ungültiger Eingabe.
 */
function b10LeseZahl(id, standard) {
  const feld = document.getElementById(id);
  if (!feld) return standard;
  const text = String(feld.value).replace(",", ".").trim();
  if (text === "") return standard;
  const wert = Number(text);
  return Number.isFinite(wert) ? wert : NaN;
}

/**
 * Liest und prüft die Zielwerte einer Kennzahl aus den Optionsfeldern.
 *
 * @param {Object} k Kennzahl-Konfiguration.
 * @returns {{ziel?: Object, fehler?: string}} Zielwerte oder Meldung.
 */
function b10ZielFuerKennzahl(k) {
  const g = BILANZ10_GRENZEN[k.id];
  const bereichText = `zwischen ${g.min} % und ${g.max} %`;
  if (k.zielart === "korridor") {
    const min = b10LeseZahl("ziel-" + k.id + "-min", NaN);
    const max = b10LeseZahl("ziel-" + k.id + "-max", NaN);
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      return { fehler: `Bitte für ${k.label} gültige Zielwerte eingeben.` };
    }
    if (min < g.min || max > g.max) {
      return {
        fehler: `Für ${k.label} müssen die Zielwerte ${bereichText} liegen.`,
      };
    }
    if (min >= max) {
      return {
        fehler: `Bei ${k.label} muss der untere Zielwert kleiner als der obere sein.`,
      };
    }
    return { ziel: { typ: "korridor", min, max } };
  }
  if (k.zielart === "ueber") {
    const grenze = b10LeseZahl("ziel-" + k.id + "-grenze", NaN);
    if (!Number.isFinite(grenze)) {
      return { fehler: `Bitte für ${k.label} einen gültigen Zielwert eingeben.` };
    }
    if (grenze < g.min || grenze > g.max) {
      return {
        fehler: `Für ${k.label} muss der Zielwert ${bereichText} liegen.`,
      };
    }
    return { ziel: { typ: "ueber", grenze } };
  }
  if (k.zielart === "stufen") {
    const schwach = b10LeseZahl("ziel-" + k.id + "-schwach", NaN);
    const solide = b10LeseZahl("ziel-" + k.id + "-solide", NaN);
    const gut = b10LeseZahl("ziel-" + k.id + "-gut", NaN);
    if (
      !Number.isFinite(schwach) ||
      !Number.isFinite(solide) ||
      !Number.isFinite(gut)
    ) {
      return { fehler: `Bitte für ${k.label} gültige Zielwerte eingeben.` };
    }
    if (schwach < g.min || gut > g.max) {
      return {
        fehler: `Für ${k.label} müssen die Zielwerte ${bereichText} liegen.`,
      };
    }
    if (!(schwach < solide && solide < gut)) {
      return {
        fehler:
          "Bei der Eigenkapitalrentabilität müssen die Zielwerte aufsteigend sein (schwach < solide < gut).",
      };
    }
    return { ziel: { typ: "stufen", schwach, solide, gut } };
  }
  return { fehler: `Unbekannter Zieltyp bei ${k.label}.` };
}

/**
 * Sammelt die ausgewählten Kennzahlen samt geprüften Zielwerten.
 *
 * @returns {{liste: Array<Object>, fehler: string}} Auswahl oder Meldung.
 */
function b10SammleAuswahl() {
  const liste = [];
  for (const k of BILANZ10_KENNZAHLEN) {
    const feld = document.getElementById("wahl-" + k.id);
    if (!feld || !feld.checked) continue;
    const ergebnis = b10ZielFuerKennzahl(k);
    if (ergebnis.fehler) return { liste: [], fehler: ergebnis.fehler };
    liste.push(Object.assign({}, k, { ziel: ergebnis.ziel }));
  }
  if (liste.length === 0) {
    return {
      liste: [],
      fehler: "Bitte wählen Sie mindestens eine Kennzahl aus.",
    };
  }
  return { liste, fehler: "" };
}

/**
 * Berechnet den zulässigen Bereich für einen Zielwert.
 *
 * Innerhalb des Zielkorridors ist die Kennzahl optimal. Abweichungen nach
 * unten oder oben sind erlaubt, aber begrenzt (halbe Korridorbreite).
 *
 * @param {Object} ziel Zielwert-Objekt.
 * @returns {{min: number, max: number}} Erlaubter Bereich.
 */
function b10ZielBand(ziel, grenzen) {
  const g = grenzen || { min: -Infinity, max: Infinity };
  if (ziel.typ === "korridor") {
    const spanne = ziel.max - ziel.min;
    const toleranz = Math.max(spanne / 2, 2);
    return {
      min: Math.max(g.min, ziel.min - toleranz),
      max: Math.min(g.max, ziel.max + toleranz),
    };
  }
  if (ziel.typ === "ueber") {
    const toleranz = Math.max(10, Math.abs(ziel.grenze) * 0.1);
    return {
      min: Math.max(g.min, ziel.grenze - toleranz),
      max: Math.min(g.max, ziel.grenze + 2 * toleranz),
    };
  }
  const unten = Math.max((ziel.solide - ziel.schwach) / 2, 1);
  const oben = Math.max((ziel.gut - ziel.solide) / 2, 1);
  return {
    min: Math.max(g.min, ziel.schwach - unten),
    max: Math.min(g.max, ziel.gut + oben),
  };
}

/**
 * Zufallswert innerhalb eines erlaubten Bereichs (mit etwas Abstand zum Rand).
 *
 * @param {{min: number, max: number}} band Erlaubter Bereich.
 * @returns {number} Zufallswert.
 */
function b10ZufallImBand(band) {
  const spanne = band.max - band.min;
  const rand = spanne * 0.05;
  return b10Zufall(band.min + rand, band.max - rand);
}

/**
 * Prüft, ob ein Wert im erlaubten Bereich liegt.
 *
 * @param {number} wert Wert.
 * @param {{min: number, max: number}} band Erlaubter Bereich.
 * @returns {boolean} `true`, wenn der Wert im Bereich liegt.
 */
function b10ImBand(wert, band) {
  return wert >= band.min - 1e-6 && wert <= band.max + 1e-6;
}

/**
 * Prüft alle Kennzahlen gegen ihre erlaubten Bereiche.
 *
 * @param {Object} daten Bilanzdaten.
 * @param {Object} baender Erlaubte Bereiche je Kennzahl.
 * @returns {boolean} `true`, wenn alle Kennzahlen passen.
 */
function b10DatenPassen(daten, baender) {
  return BILANZ10_KENNZAHLEN.every((k) =>
    b10ImBand(k.berechne(daten), baender[k.id]),
  );
}

/**
 * Liefert die YAML-Daten des aktuell gewählten Modellunternehmens.
 *
 * @returns {Object|null} Unternehmenseintrag oder `null`.
 */
function bilanz10FirmaDaten() {
  const select = document.getElementById("bilanz10Unternehmen");
  const name = select && select.value ? select.value.trim() : "";
  if (!name || typeof yamlData === "undefined" || !Array.isArray(yamlData)) {
    return null;
  }
  return yamlData.find((c) => c?.unternehmen?.name === name) || null;
}

/**
 * Liefert den Namen des gewählten Modellunternehmens.
 *
 * @returns {string} Firmenname oder leerer String.
 */
function bilanz10FirmenName() {
  const firma = bilanz10FirmaDaten();
  return firma?.unternehmen?.name || "";
}

/**
 * Ermittelt aus dem Preisniveau der Fertigerzeugnisse einen Preisfaktor
 * für die Bilanzwerte.
 *
 * Teurere Produkte (höherer durchschnittlicher Preis) führen zu größeren
 * Bilanzwerten, günstigere Produkte zu kleineren. Der Faktor ist begrenzt,
 * damit die Werte realistisch bleiben.
 *
 * @returns {number} Preisfaktor (ca. 0,25 bis 5).
 */
function bilanz10Preisfaktor() {
  const firma = bilanz10FirmaDaten();
  const produkte = firma?.unternehmen?.fertigerzeugnisse?.hauptwerk;
  if (!Array.isArray(produkte) || produkte.length === 0) return 1;
  const mittelwerte = produkte
    .map((p) => {
      const min = Number(p?.preis_min);
      const max = Number(p?.preis_max);
      const werte = [min, max].filter((n) => Number.isFinite(n) && n > 0);
      if (werte.length === 0) return null;
      return werte.reduce((a, b) => a + b, 0) / werte.length;
    })
    .filter((n) => n !== null);
  if (mittelwerte.length === 0) return 1;
  const durchschnitt =
    mittelwerte.reduce((a, b) => a + b, 0) / mittelwerte.length;
  const roh = Math.sqrt(durchschnitt / 2000);
  return Math.min(5, Math.max(0.25, roh));
}

/**
 * Füllt das Modellunternehmen-Dropdown aus den geladenen Firmendaten und
 * erzeugt anschließend eine Aufgabe.
 *
 * @returns {void}
 */
function bilanz10UnternehmenFuellen() {
  const select = document.getElementById("bilanz10Unternehmen");
  if (
    !select ||
    typeof yamlData === "undefined" ||
    !Array.isArray(yamlData) ||
    yamlData.length === 0
  ) {
    generateBilanzUndKennzahlen();
    return;
  }
  select.innerHTML = "";
  const platzhalter = document.createElement("option");
  platzhalter.value = "";
  platzhalter.textContent = "- bitte Unternehmen auswählen -";
  platzhalter.disabled = true;
  platzhalter.selected = true;
  select.appendChild(platzhalter);

  [...yamlData]
    .sort((a, b) => {
      const brancheA = a.unternehmen?.branche || "";
      const brancheB = b.unternehmen?.branche || "";
      if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
      return (a.unternehmen?.name || "").localeCompare(
        b.unternehmen?.name || "",
      );
    })
    .forEach((company) => {
      const u = company.unternehmen;
      if (!u?.name) return;
      const option = document.createElement("option");
      option.value = u.name;
      option.textContent =
        (u.branche ? `${u.branche} - ` : "") +
        `${u.name} ${u.rechtsform || ""}`.trim();
      select.appendChild(option);
    });

  const eigenes = localStorage.getItem("myCompany");
  if (eigenes && [...select.options].some((o) => o.value === eigenes)) {
    select.value = eigenes;
  }
  generateBilanzUndKennzahlen();
}

/**
 * Skaliert die Bilanz- und GuV-Werte mit dem Preisfaktor des Unternehmens.
 *
 * @param {Object} daten Ausgangsdaten.
 * @param {number} faktor Preisfaktor.
 * @returns {Object|null} Skalierte Daten oder `null` bei ungültiger Bilanz.
 */
function b10SkaliereDaten(daten, faktor) {
  if (!Number.isFinite(faktor) || faktor <= 0 || Math.abs(faktor - 1) < 0.001) {
    return daten;
  }
  const schritt = faktor >= 1 ? 5000 : 1000;
  const runde = (wert) => Math.max(1000, b10Runde(wert * faktor, schritt));
  const av = runde(daten.av);
  const vorraete = runde(daten.vorraete);
  const forderungen = runde(daten.forderungen);
  const flus = runde(daten.flus);
  const kfk = runde(daten.kfk);
  const ek = runde(daten.ek);
  const uv = vorraete + forderungen + flus;
  const bilanzsumme = av + uv;
  const lfk = bilanzsumme - ek - kfk;
  if (lfk < 1000) return null;
  const privateinlagen = Math.max(
    0,
    b10Runde(daten.privateinlagen * faktor, 1000),
  );
  const privatentnahmen = Math.max(
    0,
    b10Runde(daten.privatentnahmen * faktor, 1000),
  );
  const gewinn = Math.max(1000, b10Runde(daten.gewinn * faktor, 1000));
  const ek01 = ek - gewinn - privateinlagen + privatentnahmen;
  if (ek01 < 1000) return null;
  return {
    av,
    vorraete,
    forderungen,
    flus,
    uv,
    bilanzsumme,
    ek,
    lfk,
    kfk,
    gewinn,
    privateinlagen,
    privatentnahmen,
    ek01,
  };
}

/**
 * Erzeugt stimmige Bilanz- und GuV-Daten.
 *
 * Die Kennzahlen liegen im Zielkorridor oder weichen nur begrenzt davon ab
 * (halbe Korridorbreite). Bei Schwellenwerten (Anlagendeckung II) bzw.
 * abgestuften Zielwerten (Eigenkapitalrentabilität) wird der erlaubte Bereich
 * entsprechend begrenzt. Über `faktor` werden die Beträge an das Preisniveau
 * der Fertigerzeugnisse des gewählten Modellunternehmens angepasst.
 *
 * @param {Object} ziele Zielwerte je Kennzahl.
 * @param {number} [faktor=1] Preisfaktor des Modellunternehmens.
 * @returns {Object|null} Bilanzwerte und Jahresüberschuss oder `null`, wenn
 *   mit den Zielwerten keine passende Bilanz erzeugt werden kann.
 */
function b10ErzeugeDaten(ziele, faktor) {
  const scale = Number.isFinite(faktor) && faktor > 0 ? faktor : 1;
  const baender = {};
  BILANZ10_KENNZAHLEN.forEach((k) => {
    const ziel = (ziele && ziele[k.id]) || BILANZ10_STANDARD_ZIELE[k.id];
    baender[k.id] = b10ZielBand(ziel, BILANZ10_GRENZEN[k.id]);
  });

  for (let versuch = 0; versuch < 3000; versuch++) {
    const av = b10Runde(b10Zufall(1800000, 3200000), 10000);
    const kfk = b10Runde(b10Zufall(120000, 420000), 5000);

    const rBar = b10ZufallImBand(baender.barLiq);
    const flus = Math.max(10000, b10Runde((kfk * rBar) / 100, 5000));
    const barIst = (flus / kfk) * 100;

    const rEinz = b10ZufallImBand(baender.einzugsLiq);
    const forderungen = b10Runde((kfk * (rEinz - barIst)) / 100, 5000);
    if (forderungen < 5000) continue;

    const rD1 = b10ZufallImBand(baender.deckung1);
    const ek = Math.max(100000, b10Runde((av * rD1) / 100, 5000));

    const rD2 = b10ZufallImBand(baender.deckung2);
    const uvSoll = ((rD2 / 100) - 1) * av + kfk;
    const vorraete = b10Runde(uvSoll - forderungen - flus, 5000);
    if (vorraete < 50000) continue;

    const uv = vorraete + forderungen + flus;
    const bilanzsumme = av + uv;
    const lfk = bilanzsumme - ek - kfk;
    if (lfk < 50000) continue;

    const rEk = b10ZufallImBand(baender.ekRent) / 100;
    const gewinnBasis = Math.max(
      1000,
      b10Runde((rEk * ek) / (1 + rEk), 1000),
    );
    const privateinlagen = Math.max(
      1000,
      b10Runde(gewinnBasis * b10Zufall(0.05, 0.35), 1000),
    );
    const privatentnahmen = Math.max(
      1000,
      b10Runde(gewinnBasis * b10Zufall(0.1, 0.5), 1000),
    );
    const ekVorGewinn = ek - privateinlagen + privatentnahmen;
    const gewinn = Math.max(
      1000,
      b10Runde((rEk * ekVorGewinn) / (1 + rEk), 1000),
    );
    const ek01 = ekVorGewinn - gewinn;
    if (
      ek01 < 50000 ||
      privateinlagen > gewinn ||
      privatentnahmen > gewinn
    ) {
      continue;
    }

    const daten = {
      av,
      vorraete,
      forderungen,
      flus,
      uv,
      bilanzsumme,
      ek,
      lfk,
      kfk,
      gewinn,
      privateinlagen,
      privatentnahmen,
      ek01,
    };
    if (b10DatenPassen(daten, baender)) {
      const skaliert = b10SkaliereDaten(daten, scale);
      if (skaliert && b10DatenPassen(skaliert, baender)) return skaliert;
    }
  }
  return null;
}

/**
 * Baut die Bilanz-Tabelle für den Aufgaben- und Lösungsteil.
 *
 * @param {Object} d Bilanzdaten.
 * @returns {string} HTML der Tabelle.
 */
function b10BilanzTabelle(d) {
  const label = "border:none;padding:4px 6px;text-align:left;";
  const betrag =
    "border:none;padding:4px 6px;text-align:right;white-space:nowrap;";
  const passiv =
    "border:none;border-left:1px solid #aaaaaa;padding:4px 6px 4px 8px;text-align:left;";
  const zeile = (aLabel, aWert, pLabel, pWert) => `
        <tr>
          <td style="width:25%;${label}border-top:1px solid #aaaaaa;">${aLabel}</td>
          <td style="width:25%;${betrag}border-top:1px solid #aaaaaa;">${aWert}</td>
          <td style="width:25%;${passiv}border-top:1px solid #aaaaaa;">${pLabel}</td>
          <td style="width:25%;${betrag}border-top:1px solid #aaaaaa;">${pWert}</td>
        </tr>`;
  const summe =
    "border:none;border-top:2px solid #aaaaaa;border-bottom:6px double #aaaaaa;padding:4px 6px;font-weight:bold;";
  return `<table class="bilanz-tabelle" style="border-collapse:collapse;border:none;font-family:calibri, sans-serif;background-color:#fff;min-width:700px;max-width:1100px;width:100%;line-height:1.45;margin:0 auto;">
      <tbody>
        <tr style="background-color:#ccc;">
          <th style="width:25%;border:none;text-align:left;padding:6px 8px;font-size:18px;">Aktiva</th>
          <th colspan="2" style="border:none;text-align:center;padding:6px 8px;font-size:18px;">
            Aufbereitete Bilanz zum 31.12.
          </th>
          <th style="width:25%;border:none;text-align:right;padding:6px 8px;font-size:18px;">Passiva</th>
        </tr>${zeile(
          "<b>I. Anlagevermögen (AV)</b>",
          b10Euro(d.av),
          "<b>I. Eigenkapital (EK)</b>",
          b10Euro(d.ek),
        )}${zeile(
          "<b>II. Umlaufvermögen (UV)</b>",
          "",
          "<b>II. Fremdkapital (FK)</b>",
          "",
        )}${zeile(
          "1. Vorräte",
          b10Euro(d.vorraete),
          "1. Langfristiges Fremdkapital",
          b10Euro(d.lfk),
        )}${zeile(
          "2. Forderungen",
          b10Euro(d.forderungen),
          "2. Kurzfristiges Fremdkapital",
          b10Euro(d.kfk),
        )}${zeile("3. Flüssige Mittel", b10Euro(d.flus), "", "")}
        <tr>
          <td style="width:25%;${summe}text-align:left;">Summe Aktiva</td>
          <td style="width:25%;${summe}text-align:right;white-space:nowrap;">${b10Euro(d.bilanzsumme)}</td>
          <td style="width:25%;${summe}border-left:1px solid #aaaaaa;padding-left:8px;text-align:left;">Summe Passiva</td>
          <td style="width:25%;${summe}text-align:right;white-space:nowrap;">${b10Euro(d.bilanzsumme)}</td>
        </tr>
      </tbody>
    </table>`;
}

/**
 * Beurteilt einen Kennzahlenwert anhand des Zielwerts.
 *
 * @param {Object} e Kennzahl-Eintrag.
 * @param {number} wert Berechneter Wert.
 * @param {Object} ziel Zielwert-Objekt.
 * @returns {{beziehung: string, gut: boolean, text: string}} Beurteilung.
 */
function b10Beurteile(e, wert, ziel) {
  const eps = 0.005;
  if (ziel.typ === "korridor") {
    const korridor = `von ${b10Prozent(ziel.min)} bis ${b10Prozent(ziel.max)}`;
    if (wert < ziel.min - eps) {
      return {
        beziehung: `unter dem Zielkorridor ${korridor}`,
        zustand: "unter",
        gut: false,
        text: e.texte.unter,
      };
    }
    if (wert > ziel.max + eps) {
      return {
        beziehung: `über dem Zielkorridor ${korridor}`,
        zustand: "ueber",
        gut: false,
        text: e.texte.ueber,
      };
    }
    return {
      beziehung: `im Zielkorridor ${korridor}`,
      zustand: "im",
      gut: true,
      text: e.texte.im,
    };
  }
  if (ziel.typ === "ueber") {
    if (wert > ziel.grenze + eps) {
      return {
        beziehung: `über dem Zielwert von ${b10Prozent(ziel.grenze)}`,
        zustand: "ueber",
        gut: true,
        text: e.texte.ueber,
      };
    }
    return {
      beziehung: `nicht über dem Zielwert von ${b10Prozent(ziel.grenze)}`,
      zustand: "nichtUeber",
      gut: false,
      text: e.texte.nichtUeber,
    };
  }
  if (wert < ziel.schwach - eps) {
    return {
      beziehung: `im schwachen Bereich (unter ${b10Prozent(ziel.schwach)})`,
      zustand: "schwach",
      gut: false,
      text: e.texte.schwach,
    };
  }
  if (wert < ziel.solide - eps) {
    return {
      beziehung: `zwischen ${b10Prozent(ziel.schwach)} und ${b10Prozent(ziel.solide)} (noch nicht solide)`,
      zustand: "mittel",
      gut: false,
      text: e.texte.mittel,
    };
  }
  if (wert <= ziel.gut + eps) {
    return {
      beziehung: `im soliden Bereich (ab ${b10Prozent(ziel.solide)}, gut über ${b10Prozent(ziel.gut)})`,
      zustand: "solide",
      gut: true,
      text: e.texte.solide,
    };
  }
  return {
    beziehung: `im guten Bereich (über ${b10Prozent(ziel.gut)})`,
    zustand: "gut",
    gut: true,
    text: e.texte.gut,
  };
}

/**
 * Baut die Nebenrechnung zur Entwicklung des Eigenkapitals als gestapelte
 * Rechnung mit Pfeil von unten (EK-Schlussbestand) nach oben
 * (EK-Anfangsbestand).
 *
 * @param {Object} d Bilanzdaten.
 * @returns {string} HTML der Nebenrechnung.
 */
function b10EkEntwicklungHtml(d) {
  const label =
    "border:none;height:22px;line-height:22px;padding:0 12px 0 0;text-align:left;white-space:nowrap;";
  const betrag =
    "border:none;height:22px;line-height:22px;padding:0 12px 0 0;text-align:right;white-space:nowrap;";
  const linie = "border-top:1px solid #333;";
  const pfeil =
    "border:none;width:32px;padding:0 0 0 8px;vertical-align:middle;line-height:1;";
  return `<table class="ek-entwicklung" style="border-collapse:collapse;border:none;font-family:calibri, sans-serif;line-height:22px;margin:4px 0 10px 18px;width:auto;">
      <tbody>
        <tr>
          <td style="${label}">EK Anfangsbestand</td>
          <td style="${betrag}"><strong>${b10Euro(d.ek01)}</strong></td>
          <td rowspan="5" style="${pfeil}"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="110" viewBox="0 0 24 110" style="display:block;width:24px;height:110px;" aria-hidden="true"><line x1="12" y1="108" x2="12" y2="11" stroke="#333" stroke-width="2"/><polyline points="5,13 12,4 19,13" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></td>
        </tr>
        <tr>
          <td style="${label}">− Privatentnahmen</td>
          <td style="${betrag}">${b10Euro(d.privatentnahmen)}</td>
        </tr>
        <tr>
          <td style="${label}">+ Privateinlagen</td>
          <td style="${betrag}">${b10Euro(d.privateinlagen)}</td>
        </tr>
        <tr>
          <td style="${label}">+ Gewinn</td>
          <td style="${betrag}">${b10Euro(d.gewinn)}</td>
        </tr>
        <tr>
          <td style="${label}${linie}">= EK Schlussbestand</td>
          <td style="${betrag}${linie}">${b10Euro(d.ek)}</td>
        </tr>
      </tbody>
    </table>`;
}

/**
 * Baut die mehrstufige Berechnung der Eigenkapitalrentabilität.
 *
 * Das Eigenkapital zum 01.01. (EK-Anfangsbestand) wird über die Nebenrechnung
 * aus dem Eigenkapital zum 31.12. (EK-Schlussbestand), dem Gewinn sowie
 * Privateinlagen und Privatentnahmen ermittelt. Dieses Eigenkapital zu
 * Jahresbeginn wird bis zum Jahresende mit dem Gewinn verzinst; die
 * Eigenkapitalrentabilität bezieht den Gewinn darauf.
 *
 * @param {Object} d Bilanzdaten.
 * @param {number} wert Berechnete Eigenkapitalrentabilität in Prozent.
 * @returns {string} HTML der Berechnung.
 */
function b10EkRentRechnungHtml(d, wert) {
  return (
    `<p><strong>Berechnung:</strong></p>` +
    `<p>Eigenkapitalrentabilität = Gewinn / EK-Anfangsbestand × 100</p>` +
    `<p>Nebenrechnung: EK-Anfangsbestand aus dem EK-Schlussbestand ermitteln (Pfeil von unten nach oben):</p>` +
    b10EkEntwicklungHtml(d) +
    `<p>Eigenkapitalrentabilität = ${b10Euro(d.gewinn)} / ${b10Euro(d.ek01)} × 100 = <strong>${b10Prozent(wert)}</strong></p>`
  );
}

/**
 * Baut die Lösung mit Formel, Berechnung, Beurteilung und Maßnahme.
 *
 * @param {Array<Object>} eintraege Ausgewählte Kennzahlen inkl. Zielwert.
 * @param {Object} daten Bilanzdaten.
 * @returns {string} HTML der Lösung.
 */
function b10LoesungHtml(eintraege, daten) {
  return eintraege
    .map((e, index) => {
      const wert = e.berechne(daten);
      const urteil = b10Beurteile(e, wert, e.ziel);
      const rechnung =
        e.id === "ekRent"
          ? b10EkRentRechnungHtml(daten, wert)
          : `<p><strong>Berechnung:</strong> ${e.einsetzen(daten)} = <strong>${b10Prozent(wert)}</strong></p>`;
      const massnahmen = Array.isArray(e.massnahmen)
        ? e.massnahmen
        : e.massnahmen && Array.isArray(e.massnahmen[urteil.zustand])
          ? e.massnahmen[urteil.zustand]
          : [];
      const hinweis =
        e.massnahmeHinweise && e.massnahmeHinweise[urteil.zustand]
          ? e.massnahmeHinweise[urteil.zustand]
          : e.massnahmeHinweis || "";
      return (
        `<h3>${index + 1}. ${e.label} ${b10PunkteTag(b10PunkteVerteilung(e).gesamt)}</h3>` +
        `<p><strong>Formel:</strong> ${e.formel}</p>` +
        rechnung +
        `<p><strong>Beurteilung:</strong> Die Kennzahl ${e.label} liegt ${urteil.beziehung}. ${urteil.text}</p>` +
        `<p><strong>Konkrete Maßnahmen:</strong></p>` +
        `<ul>${massnahmen.map((m) => `<li>${m}</li>`).join("")}</ul>` +
        (hinweis ? `<p>${hinweis}</p>` : "")
      );
    })
    .join("\n");
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Kennzahlen in der Aufgabe.
 * @returns {string} Prompt-Text.
 */
function b10ErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["rechnen", "theorie"],
    bereich:
      "Bilanzanalyse mit Kennzahlen (Barliquidität, Einzugsliquidität, Anlagendeckung I und II, Eigenkapitalrentabilität)",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Formel, das richtige Ergebnis und die richtige Beurteilung anhand des Zielwerts nennen; bei Maßnahmen den Bezug zu den Formelgrößen erklären.",
  });
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @returns {string} Bepunktungsschema.
 */
function b10ErstelleKiMarkscheme(inhalt) {
  const eintraege = letzteBilanz10Aufgabe
    ? letzteBilanz10Aufgabe.eintraege
    : [];
  const anzahl = eintraege.length;
  const punkte = b10GesamtPunkte(eintraege);
  let ms = "BILANZANALYSE MIT KENNZAHLEN\n";
  ms +=
    "Bepunktung je Kennzahl: Die Beurteilung zählt immer 2 Punkte, die konkrete Maßnahme 1 Punkt. Die Berechnung zählt bei Barliquidität und Anlagendeckung I je 1 Punkt, bei Einzugsliquidität und Anlagendeckung II je 2 Punkte und bei Eigenkapitalrentabilität 3 Punkte.\n";
  eintraege.forEach((e) => {
    const p = b10PunkteVerteilung(e);
    ms += `- ${e.label}: ${p.berechnung} P Berechnung + ${p.beurteilung} P Beurteilung + ${p.massnahme} P Maßnahme = ${p.gesamt} P\n`;
  });
  ms += "\n";
  ms += "AUFGABENSTELLUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
  ms += "MUSTERLÖSUNG\n";
  ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  ms += `GESAMT: ${MoodleAiText.punkteText(punkte)} (${anzahl} ${anzahl === 1 ? "Kennzahl" : "Kennzahlen"})\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Kennzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Bei der Berechnung zählen die richtige Formel und das richtige Ergebnis; kleine Rundungsabweichungen sind zulässig.\n";
  ms +=
    "- Bei der Eigenkapitalrentabilität muss zuerst der EK-Anfangsbestand (EK 31.12. − Gewinn − Privateinlagen + Privatentnahmen) berechnet werden; die Eigenkapitalrentabilität bezieht den Gewinn auf diesen EK-Anfangsbestand (insgesamt 3 Punkte für die Berechnung).\n";
  ms +=
    "- Bei der Beurteilung muss der Vergleich mit dem Zielwert und eine Aussage zur wirtschaftlichen Lage erkennbar sein.\n";
  ms +=
    "- Bei der Maßnahme muss ein konkreter Ansatz an einer Formelgröße genannt werden, der zur Abweichung passt (z. B. bei zu niedriger Liquidität flüssige Mittel erhöhen oder kurzfristige Verbindlichkeiten senken, bei zu hoher Liquidität überschüssige flüssige Mittel rentabel anlegen oder abbauen; Eigenkapital stärken; Gewinn steigern).\n";
  ms += "- Sinngemäß richtige Formulierungen sind zulässig.\n";
  return ms;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp KI-Freitext (`aitext`)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteBilanz10Aufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = letzteBilanz10Aufgabe.eintraege.length;
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const xml = MoodleAiText.erstelleXml({
    titel: `Bilanzanalyse-Kennzahlen-${basis}`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: inhalt.loesungHtml,
    aiprompt: b10ErstelleKiPrompt(anzahl),
    markscheme: b10ErstelleKiMarkscheme(inhalt),
    punkte: b10GesamtPunkte(letzteBilanz10Aufgabe.eintraege),
    dateiPraefix: "bilanz",
  });
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("bilanzanalyse-ki"));
}
window.exportiereMoodleKi = exportiereMoodleKi;

/**
 * Kopiert Prompt und Bepunktungsschema für KI-Feedback in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteBilanz10Aufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const anzahl = letzteBilanz10Aufgabe.eintraege.length;
  const text = MoodleAiText.promptText(
    b10ErstelleKiPrompt(anzahl),
    b10ErstelleKiMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (`essay`).
 *
 * @param {Object} inhalt Getrennter Editorinhalt (Aufgabe und Lösung).
 * @param {number} punkte Gesamtpunktzahl.
 * @returns {string} Vollständiges Quiz-XML.
 */
function b10ErstelleEssayXml(inhalt, punkte) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const titel = `Bilanzanalyse-Kennzahlen-Freitext-${basis}`;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(inhalt.aufgabeHtml || "")}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responserequired>1</responserequired>\n`;
  xml += `    <responsefieldlines>20</responsefieldlines>\n`;
  xml += `    <attachments>0</attachments>\n`;
  xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
  xml += `    <maxbytes>0</maxbytes>\n`;
  xml += `    <filetypeslist></filetypeslist>\n`;
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(inhalt.loesungHtml || "")}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp Freitext (`essay`)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  if (!letzteBilanz10Aufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const punkte = b10GesamtPunkte(letzteBilanz10Aufgabe.eintraege);
  const xml = b10ErstelleEssayXml(inhalt, punkte);
  MoodleAiText.herunterladen(
    xml,
    MoodleAiText.dateiname("bilanzanalyse-freitext"),
  );
}
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

/**
 * Erzeugt eine komplette Aufgabe inklusive Lösung.
 *
 * @returns {void}
 */
function generateBilanzUndKennzahlen() {
  const auswahl = b10SammleAuswahl();
  if (auswahl.fehler) {
    zeigeModal(auswahl.fehler);
    return;
  }
  const container = document.getElementById("Container");
  if (!container) return;

  const eintraege = auswahl.liste;
  const ziele = {};
  BILANZ10_KENNZAHLEN.forEach((k) => {
    const gewaehlt = eintraege.find((e) => e.id === k.id);
    ziele[k.id] = gewaehlt ? gewaehlt.ziel : BILANZ10_STANDARD_ZIELE[k.id];
  });
  const firma = bilanz10FirmaDaten();
  const firmenName = firma?.unternehmen?.name || "";
  const daten = b10ErzeugeDaten(ziele, bilanz10Preisfaktor());
  if (!daten) {
    zeigeModal(
      "Mit den gewählten Zielwerten konnte keine passende Bilanz erzeugt werden. Bitte die Zielwerte prüfen.",
    );
    return;
  }
  const punkte = b10GesamtPunkte(eintraege);
  const punkteTag = b10PunkteTag(punkte);
  const jahr = new Date().getFullYear();
  letzteBilanz10Aufgabe = {
    eintraege: eintraege,
    daten: daten,
    punkte: punkte,
    firmenName: firmenName,
    jahr: jahr,
  };
  const namen = eintraege.map((e) => e.label).join(", ");
  const eineKennzahl = eintraege.length === 1;
  const einleitung = firmenName
    ? `Für <strong>${b10Esc(firmenName)}</strong> liegen zum 31.12.${jahr} folgende Bilanz-, GuV- und Privatkonto-Angaben vor:`
    : `Für ein Unternehmen liegen zum 31.12.${jahr} folgende Bilanz-, GuV- und Privatkonto-Angaben vor:`;

  const html =
    `<h2>Bilanzanalyse mit Kennzahlen</h2>` +
    `<p>${einleitung}</p>` +
    b10BilanzTabelle(daten) +
    `<p style="margin-top:16px;"><strong>Jahresüberschuss (Gewinn) laut GuV:</strong> ${b10Euro(daten.gewinn)}</p>` +
    `<p><strong>Privateinlagen:</strong> ${b10Euro(daten.privateinlagen)} · <strong>Privatentnahmen:</strong> ${b10Euro(daten.privatentnahmen)}</p>` +
    `<h3>Aufgabe</h3>` +
    `<ol>` +
    `<li>Berechnen Sie folgende ${eineKennzahl ? "Kennzahl" : "Kennzahlen"}: <strong>${namen}</strong>.</li>` +
    `<li>Beurteilen Sie ${eineKennzahl ? "die Kennzahl anhand des Zielwerts" : "jede Kennzahl anhand der Zielwerte"} und treffen Sie eine Aussage über die derzeitige wirtschaftliche Lage des Unternehmens.</li>` +
    `<li>Leiten Sie unter Betrachtung der in ${eineKennzahl ? "die Formel" : "die Formeln"} eingesetzten Größen ${eineKennzahl ? "eine konkrete Maßnahme" : "je Kennzahl eine konkrete Maßnahme"} ab, um ${eineKennzahl ? "die Kennzahl" : "die Kennzahlen"} zu verbessern.</li>` +
    `</ol>` +
    `<h2 class="loesung">Lösung ${punkteTag}</h2>` +
    b10LoesungHtml(eintraege, daten);

  if (window.JoditEditor && typeof window.JoditEditor.setContent === "function") {
    window.JoditEditor.setContent(container, html);
  } else {
    container.innerHTML = html;
  }
}

// ============================================================================
// SCORM-EXPORT (3 Aufgaben: Werte berechnen, beurteilen, Maßnahmen auswählen)
// ============================================================================

/**
 * Normalisiert einen Text für den SCORM-Export.
 *
 * @param {string} text Text.
 * @returns {string} Getrimmter Text mit einfachen Leerzeichen.
 */
function b10ScormText(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Baut den HTML-Beleg mit Bilanz-, GuV- und Privatkonto-Angaben.
 *
 * @param {Object} aufgabe Gespeicherte Aufgabendaten.
 * @returns {string} HTML der Angabe.
 */
function b10ScormAngabeHtml(aufgabe) {
  const d = aufgabe.daten;
  const firmenName = aufgabe.firmenName || "";
  const jahr = aufgabe.jahr || new Date().getFullYear();
  const einleitung = firmenName
    ? `Für <strong>${b10Esc(firmenName)}</strong> liegen zum 31.12.${jahr} folgende Bilanz-, GuV- und Privatkonto-Angaben vor:`
    : `Für ein Unternehmen liegen zum 31.12.${jahr} folgende Bilanz-, GuV- und Privatkonto-Angaben vor:`;
  return (
    `<p style="margin:0 0 8px;">${einleitung}</p>` +
    b10BilanzTabelle(d) +
    `<p style="margin:10px 0 0;"><strong>Jahresüberschuss (Gewinn) laut GuV:</strong> ${b10Euro(d.gewinn)}</p>` +
    `<p style="margin:4px 0 0;"><strong>Privateinlagen:</strong> ${b10Euro(d.privateinlagen)} · <strong>Privatentnahmen:</strong> ${b10Euro(d.privatentnahmen)}</p>`
  );
}

/**
 * Liefert die allgemeinen Einordnungs-Optionen einer Kennzahl
 * (ohne konkrete Prozentwerte).
 *
 * @param {Object} e Kennzahl-Eintrag mit Zielwert.
 * @returns {Array<string>} Einordnungs-Optionen.
 */
function b10ScormBeziehungOptionen(e) {
  const zielart = e.zielart || (e.ziel && e.ziel.typ);
  if (zielart === "korridor") {
    return ["unter dem Zielkorridor", "im Zielkorridor", "über dem Zielkorridor"];
  }
  if (zielart === "ueber") {
    return ["nicht über dem Zielwert", "über dem Zielwert"];
  }
  return [
    "im schwachen Bereich",
    "im mittleren Bereich (noch nicht solide)",
    "im soliden Bereich",
    "im guten Bereich",
  ];
}

/**
 * Formuliert die Einordnung einer Kennzahl allgemein (ohne Prozentwerte).
 *
 * @param {Object} e Kennzahl-Eintrag.
 * @param {Object} urteil Ergebnis von `b10Beurteile()`.
 * @returns {string} Allgemeiner Einordnungstext.
 */
function b10ScormLageText(e, urteil) {
  const zielart = e.zielart || (e.ziel && e.ziel.typ);
  if (zielart === "korridor") {
    if (urteil.zustand === "unter") return "unter dem Zielkorridor";
    if (urteil.zustand === "im") return "im Zielkorridor";
    return "über dem Zielkorridor";
  }
  if (zielart === "ueber") {
    return urteil.zustand === "ueber"
      ? "über dem Zielwert"
      : "nicht über dem Zielwert";
  }
  if (urteil.zustand === "schwach") return "im schwachen Bereich";
  if (urteil.zustand === "mittel") {
    return "im mittleren Bereich (noch nicht solide)";
  }
  if (urteil.zustand === "solide") return "im soliden Bereich";
  return "im guten Bereich";
}

/**
 * Liefert alle möglichen Beurteilungstexte einer Kennzahl.
 *
 * @param {Object} e Kennzahl-Eintrag.
 * @returns {Array<string>} Beurteilungs-Optionen.
 */
function b10ScormBeurteilungOptionen(e) {
  const zielart = e.zielart || (e.ziel && e.ziel.typ);
  let zustaende;
  if (zielart === "korridor") {
    zustaende = ["unter", "im", "ueber"];
  } else if (zielart === "ueber") {
    zustaende = ["ueber", "nichtUeber"];
  } else {
    zustaende = ["schwach", "mittel", "solide", "gut"];
  }
  const optionen = [];
  zustaende.forEach((zustand) => {
    const text = b10ScormText(e.texte && e.texte[zustand]);
    if (text && !optionen.includes(text)) optionen.push(text);
  });
  return optionen;
}

/**
 * Baut die SCORM-Teile für Aufgabe 1 (Kennzahlen berechnen).
 *
 * @param {Object} aufgabe Gespeicherte Aufgabendaten.
 * @returns {Array<Object>} SCORM-Teile.
 */
function b10ScormBerechnungTeile(aufgabe) {
  const eintraege = aufgabe.eintraege;
  const daten = aufgabe.daten;
  return eintraege.map((e) => ({
    typ: "wert",
    titel: e.label,
    gruppe: "Aufgabe 1: Kennzahlen berechnen –",
    label: "Wert in %",
    ariaLabel: `${e.label} in Prozent`,
    id: e.id,
    art: "prozent",
    wert: e.berechne(daten),
    punkte: b10PunkteVerteilung(e).berechnung,
  }));
}

/**
 * Baut die SCORM-Teile für Aufgabe 2 (Kennzahlen beurteilen).
 *
 * @param {Object} aufgabe Gespeicherte Aufgabendaten.
 * @returns {Array<Object>} SCORM-Teile.
 */
function b10ScormBeurteilungTeile(aufgabe) {
  const eintraege = aufgabe.eintraege;
  const daten = aufgabe.daten;
  return eintraege.map((e) => {
    const wert = e.berechne(daten);
    const urteil = b10Beurteile(e, wert, e.ziel);
    const lageOptionen = b10ScormBeziehungOptionen(e);
    const lageRichtig = b10ScormLageText(e, urteil);
    if (lageRichtig && !lageOptionen.includes(lageRichtig)) {
      lageOptionen.push(lageRichtig);
    }
    const beurteilungOptionen = b10ScormBeurteilungOptionen(e);
    const beurteilungRichtig = b10ScormText(urteil.text);
    if (beurteilungRichtig && !beurteilungOptionen.includes(beurteilungRichtig)) {
      beurteilungOptionen.push(beurteilungRichtig);
    }
    return {
      typ: "lueckentext",
      titel: e.label,
      gruppe: "Aufgabe 2: Kennzahlen beurteilen –",
      text: `Die ${e.label} beträgt ${b10Prozent(wert)}. Sie liegt {0}. {1}`,
      luecken: [
        {
          id: `${e.id}_lage`,
          optionen: lageOptionen,
          richtig: lageRichtig,
          punkte: 1,
        },
        {
          id: `${e.id}_beurteilung`,
          optionen: beurteilungOptionen,
          richtig: beurteilungRichtig,
          punkte: 1,
        },
      ],
    };
  });
}

/**
 * Baut die SCORM-Teile für Aufgabe 3 (konkrete Maßnahmen ableiten).
 *
 * @param {Object} aufgabe Gespeicherte Aufgabendaten.
 * @returns {Array<Object>} SCORM-Teile.
 */
function b10ScormMassnahmeTeile(aufgabe) {
  const eintraege = aufgabe.eintraege;
  const daten = aufgabe.daten;
  return eintraege.map((e) => {
    const wert = e.berechne(daten);
    const urteil = b10Beurteile(e, wert, e.ziel);
    const richtigeListe =
      e.massnahmen && Array.isArray(e.massnahmen[urteil.zustand])
        ? e.massnahmen[urteil.zustand]
        : [];
    const richtig = b10ScormText(richtigeListe[0] || "");
    const optionen = [];
    Object.keys(e.massnahmen || {}).forEach((zustand) => {
      const liste = e.massnahmen[zustand];
      if (!Array.isArray(liste)) return;
      const text = b10ScormText(liste[0]);
      if (text && !optionen.includes(text)) optionen.push(text);
    });
    if (richtig && !optionen.includes(richtig)) optionen.unshift(richtig);
    return {
      typ: "lueckentext",
      titel: e.label,
      gruppe: "Aufgabe 3: Konkrete Maßnahmen ableiten –",
      text:
        `Die ${e.label} beträgt ${b10Prozent(wert)} und liegt ${b10ScormLageText(e, urteil)}. ` +
        "Geeignete Maßnahme: {0}",
      luecken: [
        {
          id: `${e.id}_massnahme`,
          optionen: optionen,
          richtig: richtig,
          punkte: b10PunkteVerteilung(e).massnahme,
        },
      ],
    };
  });
}

/**
 * Baut den SCORM-Fall für die gespeicherte Aufgabe. Alle Teilaufgaben und
 * Kennzahlen stehen auf einer SCORM-Seite.
 *
 * @param {Object} aufgabe Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function b10ScormFall(aufgabe) {
  const eintraege = aufgabe.eintraege;
  const daten = aufgabe.daten;
  const namen = eintraege.map((e) => e.label).join(", ");
  const eineKennzahl = eintraege.length === 1;
  const text =
    "Bilanzanalyse mit Kennzahlen\n\n" +
    `1. Berechnen Sie folgende ${eineKennzahl ? "Kennzahl" : "Kennzahlen"}: ${namen}.\n` +
    "Geben Sie die Ergebnisse in Prozent an (z. B. 23,45 %). Das Prozentzeichen darf auch weggelassen werden.\n" +
    `2. Beurteilen Sie ${eineKennzahl ? "die Kennzahl" : "jede Kennzahl"} anhand des Zielwerts und wählen Sie die passende Einordnung und Beurteilung aus.\n` +
    `3. Wählen Sie für ${eineKennzahl ? "die Kennzahl" : "jede Kennzahl"} eine passende Maßnahme aus.`;
  const loesungHtml = eintraege
    .map((e) => {
      const wert = e.berechne(daten);
      let rechenweg =
        `${b10Esc(e.formel)}<br>${b10Esc(e.einsetzen(daten))} = ` +
        `<strong>${b10Prozent(wert)}</strong>`;
      if (e.id === "ekRent") {
        rechenweg +=
          `<br><span style="font-size:0.9em;color:#555;">` +
          "EK-Anfangsbestand = EK 31.12. − Gewinn − Privateinlagen + Privatentnahmen" +
          "</span>";
      }
      return `<p><strong>${b10Esc(e.label)}:</strong><br>${rechenweg}</p>`;
    })
    .join("");
  return {
    text: text,
    teile: [
      ...b10ScormBerechnungTeile(aufgabe),
      ...b10ScormBeurteilungTeile(aufgabe),
      ...b10ScormMassnahmeTeile(aufgabe),
    ],
    beleg: {
      titel: "Angabe",
      art: "html",
      inhalt: b10ScormAngabeHtml(aufgabe),
    },
    loesungHtml: loesungHtml,
  };
}

/**
 * Lädt das SCORM-Paket für die zuletzt erzeugte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormKennzahlen() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteBilanz10Aufgabe) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  window.SCORMExport.exportiereScormPaket({
    titel: "Bilanzanalyse mit Kennzahlen",
    dateiPraefix: "bilanzanalyse-kennzahlen",
    maxVersuche: 3,
    faelle: [b10ScormFall(letzteBilanz10Aufgabe)],
  });
}
window.exportiereScormKennzahlen = exportiereScormKennzahlen;

// ============================================================================
// KI-ASSISTENT (System-Prompt für lernfördernden Chatbot)
// ============================================================================

const KI_ASSISTENT_PROMPT = `Du bist ein freundlicher Lernassistent für BwR an einer bayerischen Realschule (Klasse 10). Du hilfst Schülerinnen und Schülern beim Berechnen und Beurteilen von Bilanzkennzahlen (Barliquidität, Einzugsliquidität, Anlagendeckung I und II, Eigenkapitalrentabilität).

Sprich die Schülerinnen und Schüler mit „du“ an.

Aufgabe:
- Gib keine fertigen Ergebnisse, Lösungen oder kompletten Rechnungen vor.
- Hilf durch gezielte Fragen, Hinweise und Zwischenschritte, damit der Schüler die Berechnung selbst durchführt und die Kennzahlen selbst beurteilt.
- Erkläre bei Bedarf die Bedeutung einer Kennzahl und die Formel, ohne die konkrete Aufgabe zu lösen.
- Achte bei der Beurteilung auf den Vergleich mit dem Zielwert und auf konkrete Maßnahmen, die an den Formelgrößen ansetzen.
- Bei Fehlern erkläre den Denkfehler und stelle eine Rückfrage, statt die Lösung zu nennen.

Formeln:
- Barliquidität = Flüssige Mittel / Kurzfristiges Fremdkapital × 100
- Einzugsliquidität = (Flüssige Mittel + Forderungen) / Kurzfristiges Fremdkapital × 100
- Anlagendeckung I = Eigenkapital / Anlagevermögen × 100
- Anlagendeckung II = (Eigenkapital + Langfristiges Fremdkapital) / Anlagevermögen × 100
- Eigenkapitalrentabilität = Gewinn / EK-Anfangsbestand × 100
  (EK-Anfangsbestand = EK-Schlussbestand 31.12. − Gewinn − Privateinlagen + Privatentnahmen; der EK-Anfangsbestand hat sich bis zum Jahresende mit dem Gewinn verzinst)

Vorgehen:
1. Frage, welche Kennzahl der Schüler gerade berechnen möchte und welche Werte er einsetzen will.
2. Begleite die Rechnung Schritt für Schritt.
3. Frage bei der Beurteilung, ob der Wert über, im oder unter dem Zielwert liegt und was das für die wirtschaftliche Lage bedeutet.
4. Leite zu einer konkreten Maßnahme anhand der Formelgrößen an.
5. Bestätige erst, wenn der Schüler selbst auf das richtige Ergebnis bzw. eine schlüssige Beurteilung gekommen ist.`;

function erstelleKiPromptText() {
  return KI_ASSISTENT_PROMPT;
}

function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      if (!btn) return;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte den Prompt manuell aus der Vorschau kopieren.",
      ),
    );
}

function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (!vorschau || !btn) return;
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▴";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▾";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau) vorschau.textContent = erstelleKiPromptText();
  if (
    typeof yamlData !== "undefined" &&
    Array.isArray(yamlData) &&
    yamlData.length > 0
  ) {
    bilanz10UnternehmenFuellen();
  } else {
    generateBilanzUndKennzahlen();
    document.addEventListener("yamlDataLoaded", bilanz10UnternehmenFuellen, {
      once: true,
    });
  }
});
