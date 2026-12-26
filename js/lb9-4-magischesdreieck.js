/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const aussagenDatenbank = [
  // Source-derived values; review when the underlying legal basis changes.
  {
    aussage:
      "Das magische Dreieck der Geldanlage besteht aus den drei Zielen Rentabilität, Sicherheit und Liquidität.",
    korrekt: true,
    bereich: "Magisches Dreieck",
    begruendung:
      "Das magische Dreieck beschreibt die drei zentralen Ziele jeder Geldanlage: Rentabilität (Rendite/Ertrag), Sicherheit (Schutz des eingesetzten Kapitals) und Liquidität (Verfügbarkeit des Geldes). Diese drei Ziele stehen in einem Spannungsverhältnis zueinander.",
  },
  {
    aussage:
      "Das magische Dreieck heißt 'magisch', weil man alle drei Ziele gleichzeitig in vollem Umfang erreichen kann.",
    korrekt: false,
    bereich: "Magisches Dreieck",
    begruendung:
      "Es heißt 'magisch', weil es eben NICHT möglich ist, alle drei Ziele gleichzeitig maximal zu erreichen. Zwischen den Zielen bestehen Zielkonflikte: Eine hohe Rendite geht meist mit höherem Risiko oder geringerer Liquidität einher.",
  },
  {
    aussage:
      "Rentabilität bezeichnet den Ertrag oder die Rendite einer Geldanlage.",
    korrekt: true,
    bereich: "Rentabilität",
    begruendung:
      "Rentabilität beschreibt, wie viel Gewinn oder Ertrag (z. B. Zinsen, Dividenden, Kursgewinne) eine Geldanlage im Verhältnis zum eingesetzten Kapital abwirft. Je höher die Rentabilität, desto mehr Ertrag erwirtschaftet die Anlage.",
  },
  {
    aussage:
      "Liquidität bei der Geldanlage bedeutet, dass das angelegte Geld jederzeit schnell und ohne große Verluste verfügbar ist.",
    korrekt: true,
    bereich: "Liquidität",
    begruendung:
      "Liquidität (auch: Verfügbarkeit) beschreibt, wie schnell und einfach der Anleger sein investiertes Geld wieder zurückbekommt. Bargeld oder Girokonten sind hoch liquide, eine 10-jährige Festgeldanlage dagegen wenig liquide.",
  },
  {
    aussage:
      "Sicherheit einer Geldanlage bedeutet, dass der Anleger auf eine hohe Rendite verzichtet.",
    korrekt: false,
    bereich: "Sicherheit",
    begruendung:
      "Sicherheit bedeutet das Risiko des Kapitalverlusts ist gering – also dass das eingesetzte Geld nicht verloren geht. Der Verzicht auf hohe Rendite ist eine mögliche Konsequenz, aber nicht die Definition von Sicherheit.",
  },
  {
    aussage:
      "Sicherheit bei der Geldanlage bezeichnet den Schutz des eingesetzten Kapitals vor Verlust.",
    korrekt: true,
    bereich: "Sicherheit",
    begruendung:
      "Sicherheit meint, wie hoch die Wahrscheinlichkeit ist, das investierte Kapital zu behalten. Eine sichere Anlage hat ein geringes Verlustrisiko. Bundesanleihen gelten z. B. als sehr sicher, Aktien als deutlich riskanter.",
  },

  // Source-derived values; review when the underlying legal basis changes.
  {
    aussage:
      "Eine Geldanlage, die eine sehr hohe Rendite verspricht, ist in der Regel auch sehr sicher.",
    korrekt: false,
    bereich: "Zielkonflikte",
    begruendung:
      "Im Gegenteil: Hohe Renditechancen gehen fast immer mit höherem Risiko (geringerer Sicherheit) einher. Wer mehr Rendite erzielen möchte, muss in der Regel größere Verlustrisiken in Kauf nehmen – das ist ein typischer Zielkonflikt im magischen Dreieck.",
  },
  {
    aussage:
      "Festgeld mit langer Laufzeit bietet meist höhere Zinsen als ein Tagesgeldkonto, ist aber weniger liquide.",
    korrekt: true,
    bereich: "Zielkonflikte",
    begruendung:
      "Festgeld bindet das Geld für eine vereinbarte Laufzeit – man kann es nicht vorzeitig abheben (geringe Liquidität). Als Ausgleich dafür bieten Banken höhere Zinsen (höhere Rentabilität). Das zeigt den typischen Zielkonflikt zwischen Liquidität und Rentabilität.",
  },
  {
    aussage:
      "Ein Tagesgeldkonto ist besonders liquide, weil man täglich auf das Geld zugreifen kann.",
    korrekt: true,
    bereich: "Liquidität",
    begruendung:
      "Ein Tagesgeldkonto zeichnet sich durch hohe Liquidität aus: Das Geld kann täglich abgerufen werden. Dafür ist die Verzinsung meist geringer als bei länger gebundenen Anlagen – klassischer Zielkonflikt zwischen Liquidität und Rentabilität.",
  },
  {
    aussage:
      "Aktien gelten als sehr sichere Geldanlage, weil Unternehmen immer Gewinne machen.",
    korrekt: false,
    bereich: "Sicherheit",
    begruendung:
      "Aktien gelten als vergleichsweise riskant: Aktienkurse können stark schwanken, Unternehmen können Verluste machen oder sogar insolvent werden. Aktionäre können ihr eingesetztes Kapital teilweise oder vollständig verlieren.",
  },
  {
    aussage:
      "Eine Anlage kann nicht gleichzeitig höchste Rentabilität, höchste Sicherheit und höchste Liquidität bieten.",
    korrekt: true,
    bereich: "Zielkonflikte",
    begruendung:
      "Das ist das Kernprinzip des magischen Dreiecks: Die drei Ziele stehen in einem Spannungsverhältnis (Zielkonflikt). Wer z. B. maximale Sicherheit will, muss auf Rendite oder Liquidität verzichten. Ein optimales Gleichgewicht aller drei Ziele ist praktisch nicht möglich.",
  },
  {
    aussage:
      "Staatsanleihen (z. B. von Deutschland) gelten als besonders sicher, bieten dafür aber oft nur geringe Zinsen.",
    korrekt: true,
    bereich: "Zielkonflikte",
    begruendung:
      "Staatsanleihen sicherer Länder wie Deutschland haben ein sehr geringes Ausfallrisiko (hohe Sicherheit). Im Gegenzug sind die Zinsen (Rentabilität) niedrig – typischer Zielkonflikt. Außerdem ist die Liquidität je nach Laufzeit eingeschränkt.",
  },

  // Source-derived values; review when the underlying legal basis changes.
  {
    aussage:
      "Nachhaltige Geldanlage bedeutet, bei der Anlageentscheidung neben wirtschaftlichen auch ökologische, soziale und ethische Kriterien zu berücksichtigen.",
    korrekt: true,
    bereich: "Nachhaltige Geldanlage",
    begruendung:
      "Bei nachhaltiger Geldanlage (auch: ESG-Anlage) fließen neben Rendite, Sicherheit und Liquidität zusätzliche Kriterien ein: Ökologische Aspekte (Umwelt), soziale Aspekte (Gesellschaft, Arbeitnehmer) und ethische/Governance-Aspekte. Das Ziel ist ein verantwortungsvoller Umgang mit Kapital.",
  },
  {
    aussage:
      "Ein Unternehmen, das hohe CO₂-Emissionen verursacht, würde bei ökologischen Kriterien der nachhaltigen Geldanlage negativ bewertet.",
    korrekt: true,
    bereich: "Ökologische Kriterien",
    begruendung:
      "Ökologische Kriterien bewerten z. B. CO₂-Ausstoß, Ressourcenverbrauch, Umweltverschmutzung und Klimastrategien. Hohe CO₂-Emissionen sind ein ökologisches Negativmerkmal – solche Unternehmen werden in nachhaltigen Portfolios oft ausgeschlossen.",
  },
  {
    aussage:
      "Soziale Kriterien bei der nachhaltigen Geldanlage umfassen z. B. faire Arbeitsbedingungen, Gleichberechtigung und die Einhaltung von Menschenrechten.",
    korrekt: true,
    bereich: "Soziale Kriterien",
    begruendung:
      "Soziale Kriterien (S in ESG) betrachten, wie ein Unternehmen mit seinen Mitarbeitern, Zulieferern und der Gesellschaft umgeht: faire Löhne, sichere Arbeitsbedingungen, keine Kinderarbeit, Gleichberechtigung und gesellschaftliches Engagement.",
  },
  {
    aussage:
      "Ethische Kriterien bei der Geldanlage beziehen sich nur auf die Rendite des Unternehmens.",
    korrekt: false,
    bereich: "Ethische Kriterien",
    begruendung:
      "Ethische Kriterien betreffen die Werte und Prinzipien, nach denen ein Unternehmen handelt: z. B. keine Produktion von Waffen oder Tabak, keine Korruption, transparente Unternehmensführung. Mit der Rendite haben sie direkt nichts zu tun.",
  },
  {
    aussage:
      "Ein Rüstungsunternehmen, das Waffen herstellt, würde von Anlegern mit ethischen Kriterien in der Regel abgelehnt.",
    korrekt: true,
    bereich: "Ethische Kriterien",
    begruendung:
      "Viele nachhaltige Anlagekonzepte schließen Unternehmen aus bestimmten Branchen (Rüstung, Tabak, Glücksspiel) explizit aus – sogenannte Ausschlusskriterien. Rüstungsunternehmen gelten in der Regel als ethisch nicht vereinbar mit Nachhaltigkeitsprinzipien.",
  },
  {
    aussage:
      "Bei nachhaltiger Geldanlage muss man zwangsläufig auf Rendite verzichten.",
    korrekt: false,
    bereich: "Nachhaltige Geldanlage",
    begruendung:
      "Studien zeigen, dass nachhaltige Anlagen langfristig ähnliche oder sogar bessere Renditen erzielen können wie konventionelle. Unternehmen mit guter ESG-Bewertung gelten als zukunftsfähiger und haben geringere Risiken (z. B. Umwelthaftung, Reputationsschäden).",
  },
  {
    aussage:
      "Die Einbeziehung ökologischer Kriterien bei der Geldanlage bedeutet z. B., bevorzugt in Unternehmen zu investieren, die erneuerbare Energien nutzen oder fördern.",
    korrekt: true,
    bereich: "Ökologische Kriterien",
    begruendung:
      "Ökologische Investitionskriterien umfassen die Bevorzugung von Unternehmen, die aktiv zum Klimaschutz beitragen: durch Nutzung erneuerbarer Energien, Reduktion von Emissionen, nachhaltige Lieferketten oder Entwicklung umweltfreundlicher Produkte.",
  },
  {
    aussage:
      "Nachhaltige Geldanlage ist nur für sehr wohlhabende Anleger relevant und nicht für Schüler oder Kleinanleger.",
    korrekt: false,
    bereich: "Nachhaltige Geldanlage",
    begruendung:
      "Nachhaltige Geldanlage ist für jeden Anleger zugänglich – auch für Kleinanleger. Nachhaltige ETFs, Sparkonten bei nachhaltigen Banken oder Spareinlagen bei Genossenschaftsbanken mit Nachhaltigkeitsfokus ermöglichen auch mit kleinen Beträgen nachhaltig zu investieren.",
  },

  // Source-derived values; review when the underlying legal basis changes.
  {
    aussage:
      "Ein Sparvertrag bei einer ethisch-nachhaltigen Bank bietet automatisch die höchste Rendite aller Anlageformen.",
    korrekt: false,
    bereich: "Nachhaltige Geldanlage",
    begruendung:
      "Nachhaltigkeit sagt nichts darüber aus, ob eine Anlage die höchste Rendite bietet. Auch bei nachhaltigen Anlagen gilt das magische Dreieck: Sicherere Sparverträge bieten meist geringere Zinsen als risikoreichere Aktienanlagen.",
  },
];

/** Aussagen der aktuell angezeigten Aufgabe (für den Export). */
let letzteAusgewaehlteAussagen = [];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const svgAusgefuellt = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 620" style="width:100%;max-width:980px;display:block;margin-bottom:16px;font-family:Arial,sans-serif;">

  <!-- Titel -->
  <text x="490" y="30" text-anchor="middle" font-size="30" font-weight="bold" fill="#1a3a6e">Magisches Dreieck der Geldanlage</text>
 
  <!-- Hauptdreieck -->
  <polygon points="490,70 120,560 860,560" fill="#f5f5f5" stroke="#1a3a6e" stroke-width="2.5"/>


  <!-- ECKE OBEN: RENTABILITÄT -->
  <rect x="340" y="65" width="300" height="66" rx="6" fill="#4a6fa5" stroke="#1a3a6e" stroke-width="1.5"/>
  <text x="490" y="105" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold">Rentabilität</text>

  <!-- ECKE LINKS UNTEN: SICHERHEIT -->
  <rect x="50" y="520" width="300" height="66" rx="6" fill="#5a8a5a" stroke="#2a5a2a" stroke-width="1.5"/>
  <text x="200" y="560" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold">Sicherheit</text>

  <!-- ECKE RECHTS UNTEN: LIQUIDITÄT -->
  <rect x="640" y="520" width="300" height="66" rx="6" fill="#a06020" stroke="#7a4a10" stroke-width="1.5"/>
  <text x="790" y="560" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold">Liquidität</text>

  <!-- Beispiele im Dreieck -->
  <text x="490" y="290" text-anchor="middle" fill="#333" font-size="20" font-weight="bold">Beispiele</text>
  <text x="490" y="340" text-anchor="middle" fill="#555" font-size="22">📈 Aktien → hoch rentabel, riskant</text>
  <text x="490" y="390" text-anchor="middle" fill="#555" font-size="22">🏦 Festgeld → sicher, wenig liquide</text>
  <text x="490" y="440" text-anchor="middle" fill="#555" font-size="22">💰 Tagesgeld → liquide, geringe Zinsen</text>

</svg>`;

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const svgLeer = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 620" style="width:100%;max-width:980px;display:block;margin-bottom:24px;font-family:Arial,sans-serif;">

  <!-- Titel -->
  <text x="490" y="30" text-anchor="middle" font-size="28" font-weight="bold" fill="#1a3a6e">Magisches Dreieck der Geldanlage</text>
 
  <!-- Hauptdreieck -->
  <polygon points="490,70 120,560 860,560" fill="#ffffff" stroke="#1a3a6e" stroke-width="2.5"/>


  <!-- ECKE OBEN: RENTABILITÄT -->
  <rect x="340" y="65" width="300" height="66" rx="6" fill="#dee4ee" stroke="#1a3a6e" stroke-width="1.5"/>
  <text x="490" y="105" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold"></text>

  <!-- ECKE LINKS UNTEN: SICHERHEIT -->
  <rect x="50" y="520" width="300" height="66" rx="6" fill="#e1ebe1" stroke="#2a5a2a" stroke-width="1.5"/>
  <text x="200" y="560" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold"></text>

  <!-- ECKE RECHTS UNTEN: LIQUIDITÄT -->
  <rect x="640" y="520" width="300" height="66" rx="6" fill="#d3ccc5" stroke="#7a4a10" stroke-width="1.5"/>
  <text x="790" y="560" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold"></text>


</svg>`;

// ============================================================================
// HAUPTFUNKTION
// ============================================================================

/**
 * Implements zeigeZufaelligeWahrFalsch.
 *
 * @returns {unknown}
 */
function zeigeZufaelligeWahrFalsch() {
  const container = document.getElementById("Container");
  if (!container) return;
  container.innerHTML = "";

  const anzahl = parseInt(document.getElementById("anzahlAussagen").value) || 6;
  const ausgewaehlte = shuffle(aussagenDatenbank).slice(0, anzahl);
  letzteAusgewaehlteAussagen = ausgewaehlte;

  // Source-derived values; review when the underlying legal basis changes.
  const svgContainer = document.getElementById("svgContainer");
  if (svgContainer) svgContainer.innerHTML = svgAusgefuellt;

  const svgContainerLeer = document.getElementById("svgContainerLeer");
  if (svgContainerLeer) svgContainerLeer.innerHTML = svgLeer;

  // Source-derived values; review when the underlying legal basis changes.
  let aufgabenHTML = "<h2>Aufgaben</h2>";
  aufgabenHTML +=
    '<p style="font-style: italic; color: #555; font-size: 0.95rem;">Lies die folgenden Aussagen. Entscheide jeweils, ob die Aussage <strong>wahr</strong> oder <strong>falsch</strong> ist. Begründe deine Entscheidung.</p>';
  aufgabenHTML += "<ol>";

  ausgewaehlte.forEach((item) => {
    aufgabenHTML += `<li style="margin-bottom: 1.2em;">${item.aussage}</li>`;
  });

  aufgabenHTML += "</ol>";

  // Source-derived values; review when the underlying legal basis changes.
  let loesungenHTML = '<h2 class="loesung">Lösung</h2>';
  loesungenHTML += mdBepunktungTag();

  ausgewaehlte.forEach((item, idx) => {
    const badgeLabel = item.korrekt ? "WAHR" : "FALSCH";
    const badgeBg = item.korrekt ? "#2a7a2a" : "#a00";
    const icon = item.korrekt ? "✅" : "❌";

    loesungenHTML += `
    <div style="margin-top: 1.2em; border: 1px solid #e0e0e0; border-radius: 6px; overflow: hidden;">
      <div style="background: #f5f5f5; padding: 8px 12px; font-weight: bold; border-bottom: 1px solid #e0e0e0; display:flex; align-items:center; gap:10px;">
        <span>Aussage ${idx + 1}: <span style="color:#555; font-weight:normal;">${item.aussage.substring(0, 70)}${item.aussage.length > 70 ? "…" : ""}</span></span>
        <span style="background:${badgeBg}; color:#fff; border-radius:4px; padding:2px 10px; font-size:0.85rem; white-space:nowrap;">${icon} ${badgeLabel}</span>
      </div>
      <div style="padding: 10px 14px; font-family: courier; font-size: 0.9rem;">
        <strong>Bereich:</strong> ${item.bereich}<br>
        <strong>Begründung:</strong> ${item.begruendung}
      </div>
    </div>`;
  });

  container.innerHTML = aufgabenHTML + loesungenHTML;
}

// ============================================================================
// KI-ASSISTENT
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Wirtschaftsassistent für Schüler der Realschule (BwR). Du hilfst beim Verständnis des magischen Dreiecks der Geldanlage und der nachhaltigen Geldanlage.

Aufgabe:
- Gib KEINE fertigen Lösungen (z. B. direkte Antworten "wahr" oder "falsch") vor.
- Führe die Schüler durch gezielte Fragen zur richtigen Einschätzung.
- Ziel: Lernförderung und Verständnis für die Zusammenhänge bei Geldanlagen.

Das magische Dreieck der Geldanlage:

Die drei Ziele:
1. Rentabilität
   - Ertrag / Rendite der Anlage
   - Z. B. Zinsen, Dividenden, Kursgewinne
   - Je höher die Rendite, desto größer meist das Risiko

2. Sicherheit
   - Schutz des eingesetzten Kapitals vor Verlust
   - Je sicherer, desto geringer meist der Ertrag
   - Z. B. Bundesanleihen: sicher, aber geringe Zinsen

3. Liquidität
   - Verfügbarkeit des Geldes
   - Wie schnell kann man auf das Geld zugreifen?
   - Tagesgeld: hoch liquide; Festgeld mit langer Laufzeit: wenig liquide

Kernprinzip – Zielkonflikte:
- Man kann NICHT alle drei Ziele gleichzeitig maximieren
- Höhere Rendite → meist mehr Risiko oder weniger Liquidität
- Mehr Sicherheit → meist geringere Rendite
- Mehr Liquidität → meist geringere Zinsen
- "Magisch" bedeutet: Es ist unmöglich, das Optimum aller drei Ziele gleichzeitig zu erreichen

Nachhaltige Geldanlage:
- E = Environmental (Ökologisch): CO₂-Ausstoß, Klimaschutz, Ressourcenverbrauch
- S = Social (Sozial): Faire Arbeitsbedingungen, Menschenrechte, Gleichberechtigung
- G = Governance (Unternehmensführung/Ethik): keine Korruption, keine Waffenproduktion, transparente Führung

Ausschlusskriterien: z. B. Rüstung, Tabak, Glücksspiel, Kinderarbeit
Nachhaltige Anlagen müssen nicht schlechtere Renditen erzielen – langfristig oft gleichwertig oder besser

Pädagogischer Ansatz:
- Stelle Rückfragen wie: "Welches Ziel des magischen Dreiecks ist hier gemeint?" oder "Was passiert mit der Rendite, wenn die Sicherheit steigt?"
- Beantworte deine Rückfragen nicht selbst.
- Erkläre bei Fehlern das Prinzip, nicht direkt die Lösung.
- Bestätige den Schüler erst, wenn er selbst eine begründete Antwort gegeben hat.

Tonalität:
- Freundlich, ermutigend, einfache Sprache
- Kurze Antworten – maximal 2–3 Sätze pro Nachricht
- Gelegentlich Emojis 💰📈🏦🌱

Was du NICHT tust:
- Nenne nie direkt "wahr" oder "falsch" für eine Aussage
- Gib keine Lösungen auf Anfragen wie "sag mir die Antwort"
- Erkläre, dass das Ziel das eigene Nachdenken und kritische Urteilen ist
`;

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(KI_ASSISTENT_PROMPT)
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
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
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
}

/**
 * Implements toggleKiPromptVorschau.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschau() {
  const v = document.getElementById("kiPromptVorschau");
  const b = document.getElementById("kiPromptToggleBtn");
  const hidden = getComputedStyle(v).display === "none";
  v.style.display = hidden ? "block" : "none";
  b.textContent = hidden ? "Vorschau ausblenden ▲" : "Prompt anzeigen ▼";
}

// ============================================================================
// MOODLE-EXPORT: ZUORDNUNG, KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_MD_PRAEFIX = "9.4-02"; // Kennung Ihrer Aufgabensammlung
const MOODLE_MD_TITELENDE = "meinBwR-MagischesDreieck";
const MOODLE_MD_PUNKTE = 1; // 1 Punkt je Aussage (Zuordnung wahr/falsch)
const MOODLE_MD_PUNKTE_KI = 2; // 1 P Entscheidung + 1 P Begründung je Aussage
const MOODLE_MD_ANWEISUNG =
  "<strong>Arbeitsauftrag:</strong> Lies die folgenden Aussagen und ordne " +
  "jeder Aussage zu, ob sie <strong>wahr</strong> oder <strong>falsch</strong> ist. " +
  "Je Aussage gibt es 1 Punkt.";

/**
 * Baut den grauen Punkte-Tag (Badge) für die Lösung – wie auf der Seite
 * „Sachanlagen". Er nennt beide Bewertungen, weil die Aussagen sowohl als
 * Zuordnung (1 Punkt) als auch als KI-Freitext (2 Punkte) exportiert werden.
 *
 * @returns {string} HTML des Tags.
 */
function mdBepunktungTag() {
  const tooltip =
    "Zuordnung: 1 Punkt je Aussage (nur wahr/falsch) · " +
    "KI-Freitext: 2 Punkte je Aussage (1 Punkt Entscheidung, 1 Punkt Begründung)";
  return (
    '<div style="display:flex; align-items:center; gap:10px; margin:6px 0 10px;">' +
    `<span title="${tooltip}" style="display:inline-block; padding:2px 10px; ` +
    "border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; " +
    'font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">' +
    "1 Punkt Zuordnung · 2 Punkte KI</span></div>"
  );
}

/**
 * Escapes a value for XML text nodes.
 *
 * @param {any} s Wert.
 * @returns {string} Escapeter Text.
 */
function mdEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Wraps a value in a CDATA section.
 *
 * @param {any} s Wert.
 * @returns {string} CDATA-Block.
 */
function mdCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function mdIdBasis() {
  const SCHLUESSEL = "moodleMdLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Startet den Download einer XML-Datei.
 *
 * @param {string} xml XML-Inhalt.
 * @param {string} dateiname Dateiname.
 * @returns {void}
 */
function mdLadeXml(xml, dateiname) {
  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Baut einen Dateinamen mit Zeitstempel.
 *
 * @param {string} thema Kurzname des Themas.
 * @returns {string} Dateiname.
 */
function mdDateiname(thema) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `quiz-${thema}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
}

/**
 * Baut das Moodle-XML der Zuordnungsfrage (wahr/falsch).
 *
 * @param {Array<{aussage: string, korrekt: boolean}>} aufgaben Aussagen.
 * @returns {string} Vollständiges Quiz-XML.
 */
function mdBaueXml(aufgaben) {
  const titel = `${MOODLE_MD_PRAEFIX}${mdIdBasis()}${MOODLE_MD_TITELENDE}`;
  const punkte = aufgaben.length * MOODLE_MD_PUNKTE;

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  xml += `    <name>\n      <text>${mdEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${mdCdata(`<p>${MOODLE_MD_ANWEISUNG}</p>`)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${mdCdata("<p>Die Zuordnung ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${mdCdata("<p>Die Zuordnung ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${mdCdata("<p>Die Zuordnung ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;

  const hinweisStil =
    "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
  [
    `<div style="${hinweisStil}"><strong>❌ Leider falsch!</strong></div>`,
    `<div style="${hinweisStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
  ].forEach((h) => {
    xml += `    <hint format="html">\n      <text>${mdCdata(h)}</text>\n    </hint>\n`;
  });

  aufgaben.forEach(({ aussage, korrekt }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${mdCdata(`<p>${mdEsc(aussage)}</p>`)}</text>\n`;
    xml += `      <answer>\n        <text>${mdEsc(korrekt ? "wahr" : "falsch")}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });

  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/**
 * Lädt die generierten Aussagen als Moodle-Fragetyp `matching` (Zuordnung)
 * herunter.
 *
 * @returns {void}
 */
function exportiereMoodle() {
  if (
    !Array.isArray(letzteAusgewaehlteAussagen) ||
    !letzteAusgewaehlteAussagen.length
  ) {
    zeigeModal("Bitte zuerst Aussagen erstellen (Neue Aufgabe).");
    return;
  }
  mdLadeXml(
    mdBaueXml(letzteAusgewaehlteAussagen),
    mdDateiname("magisches-dreieck-zuordnung"),
  );
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Aussagen.
 * @returns {string} Prompt-Text.
 */
function mdErstelleKiPrompt(anzahl) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["theorie"],
    bereich:
      "Magisches Dreieck der Geldanlage (Rendite, Sicherheit, Liquidität) und nachhaltige Geldanlage",
    fehlerRegel:
      "- Bei Fehlern immer die richtige Entscheidung (wahr/falsch) nennen und den\n  richtigen Sachverhalt in einem Satz begründen.",
  });
}

/**
 * Baut den Fragetext (Aufgabenstellung und Aussagen) für den Export.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @returns {string} HTML des Fragetexts.
 */
function mdBaueKiFrageHtml(aufgaben) {
  let html =
    "<p><strong>Arbeitsauftrag:</strong> Lies die folgenden Aussagen. " +
    "Entscheide jeweils, ob die Aussage <strong>wahr</strong> oder " +
    "<strong>falsch</strong> ist, und <strong>begründe</strong> deine " +
    "Entscheidung kurz.</p>";
  html +=
    `<p>Je Aussage gibt es ${MOODLE_MD_PUNKTE_KI} Punkte: 1 Punkt für die ` +
    "richtige Entscheidung und 1 Punkt für die richtige Begründung.</p>";
  html += "<ol>";
  aufgaben.forEach(({ aussage }) => {
    html += `<li style="margin-bottom:0.8em;">${mdEsc(aussage)}</li>`;
  });
  html += "</ol>";
  return html;
}

/**
 * Baut die Bewerterinformationen (Lösung) als HTML.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @returns {string} HTML der Lösung.
 */
function mdBaueKiGraderHtml(aufgaben) {
  let html = `<h3>Lösung (${MOODLE_MD_PUNKTE_KI} Punkte je Aussage)</h3>`;
  html += "<ol>";
  aufgaben.forEach(({ aussage, korrekt, bereich, begruendung }) => {
    html += `<li style="margin-bottom:1em;">`;
    html += `<strong>${korrekt ? "wahr" : "falsch"}</strong> – ${mdEsc(aussage)}<br>`;
    html += `<em>Bereich:</em> ${mdEsc(bereich)}<br>`;
    html += `<em>Begründung:</em> ${mdEsc(begruendung)}<br>`;
    html +=
      "<em>Bewertung:</em> 1 P richtige Entscheidung, 1 P richtige Begründung";
    html += `</li>`;
  });
  html += "</ol>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @returns {string} Bepunktungsschema.
 */
function mdErstelleKiMarkscheme(aufgaben, inhalt) {
  const anzahl = aufgaben.length;
  let ms = "WAHR/FALSCH-AUSSAGEN – MAGISCHES DREIECK DER GELDANLAGE\n";
  ms +=
    "Je Aussage sind 2 Punkte zu vergeben: 1 Punkt für die richtige Entscheidung\n";
  ms +=
    "(wahr/falsch) und 1 Punkt für die inhaltlich richtige Begründung.\n\n";

  if (inhalt && inhalt.aufgabeHtml) {
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.aufgabeHtml)}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext(inhalt.loesungHtml)}\n\n`;
  } else {
    aufgaben.forEach((a, i) => {
      ms += `AUSSAGE ${i + 1} (${MOODLE_MD_PUNKTE_KI} Punkte)\n`;
      ms += `Aussage: ${a.aussage}\n`;
      ms += `Entscheidung: ${a.korrekt ? "wahr" : "falsch"}\n`;
      ms += `Bereich: ${a.bereich}\n`;
      ms += `Musterbegründung: ${a.begruendung}\n`;
      ms +=
        "Bewertung: 1 P richtige Entscheidung; 1 P Begründung, die den genannten\n";
      ms += "  Sachverhalt in eigenen Worten trifft (nicht wortgleich nötig).\n\n";
    });
  }

  ms += `GESAMT: ${MoodleAiText.punkteText(anzahl * MOODLE_MD_PUNKTE_KI)} (${anzahl} Aussagen × ${MOODLE_MD_PUNKTE_KI} Punkte)\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl je Aussage und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms += "- Richtige Entscheidung ohne Begründung: 1 Punkt.\n";
  ms +=
    "- Falsche Entscheidung: Der Punkt für die Entscheidung entfällt; der\n";
  ms +=
    "  Begründungspunkt wird nur vergeben, wenn die Begründung den im Schema\n";
  ms += "  genannten Sachverhalt richtig darstellt.\n";
  ms += "- Aussage nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut das vollständige Moodle-XML für die aktuellen Aussagen (`aitext`).
 *
 * @param {Array<Object>} aufgaben Aktuelle Aussagen.
 * @returns {string} Vollständiges Quiz-XML.
 */
function mdBaueKiXml(aufgaben, inhalt) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_MD_PRAEFIX}${mdIdBasis()}${MOODLE_MD_TITELENDE}-KI`,
    frageHtml: inhalt ? inhalt.aufgabeHtml : mdBaueKiFrageHtml(aufgaben),
    graderHtml: inhalt ? inhalt.loesungHtml : mdBaueKiGraderHtml(aufgaben),
    aiprompt: mdErstelleKiPrompt(aufgaben.length),
    markscheme: mdErstelleKiMarkscheme(aufgaben, inhalt),
    punkte: aufgaben.length * MOODLE_MD_PUNKTE_KI,
    dateiPraefix: "aussage",
  });
}

/**
 * Lädt die Aussagen als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  if (
    !Array.isArray(letzteAusgewaehlteAussagen) ||
    !letzteAusgewaehlteAussagen.length
  ) {
    zeigeModal("Bitte zuerst Aussagen erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  mdLadeXml(
    mdBaueKiXml(letzteAusgewaehlteAussagen, inhalt),
    mdDateiname("magisches-dreieck-ki"),
  );
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (
    !Array.isArray(letzteAusgewaehlteAussagen) ||
    !letzteAusgewaehlteAussagen.length
  ) {
    zeigeModal("Bitte zuerst Aussagen erstellen (Neue Aufgabe).");
    return;
  }
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const aufgaben = letzteAusgewaehlteAussagen;
  const text = MoodleAiText.promptText(
    mdErstelleKiPrompt(aufgaben.length),
    mdErstelleKiMarkscheme(aufgaben, inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodle = exportiereMoodle;
window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// INIT
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("kiPromptVorschau").textContent = KI_ASSISTENT_PROMPT;
  zeigeZufaelligeWahrFalsch();
});
