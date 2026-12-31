/**
 * @file Aufgaben-Generator "Investitionen in Sachanlagen" (LB 9.2).
 *
 * Erzeugt zufällige Zuordnungsaufgaben zu Investitionszielen (ökologisch,
 * ökonomisch, sozial) sowie zu Investitionsarten (Erweiterungs-, Ersatz- und
 * Rationalisierungsinvestition). Die Geschäftsfälle nennen ein ausgewähltes
 * Modellunternehmen statt "wir".
 */

const INV_AKTUELLES_JAHR = new Date().getFullYear();

function invErsetzteJahre(text) {
  return String(text).replace(/\{[YB]([+-]\d+)\}/g, (_, offset) => {
    return INV_AKTUELLES_JAHR + parseInt(offset, 10);
  });
}

function invEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function invRandomSample(arr, n) {
  const result = [];
  const pool = [...arr];
  while (result.length < n) {
    if (pool.length === 0) pool.push(...arr);
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
}

function invShuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ============================================================================
// INVESTITIONSZIELE (ökologisch, ökonomisch, sozial)
// ============================================================================

const investitionsZiele = {
  oekologisch: [
    "Das Unternehmen {UNTERNEHMEN} plant, in den nächsten vier Jahren seinen gesamten Strom aus erneuerbaren Energien wie Solar- und Windkraft zu beziehen und den Anteil von Strom aus Kohle oder Gas auf null zu senken.",
    "Das Unternehmen {UNTERNEHMEN} möchte bis in drei Jahren in energieeffiziente Heizungen und LED-Beleuchtung investieren, um in seinen Gebäuden und Hallen 30 % weniger Energie zu verbrauchen.",
    "Das Unternehmen {UNTERNEHMEN} will in den kommenden fünf Jahren Solaranlagen auf den Dächern seiner Firmengebäude installieren und damit einen Großteil des benötigten Stroms selbst erzeugen.",
    "Das Unternehmen {UNTERNEHMEN} möchte bis in sechs Jahren klimaneutral wirtschaften und stößt deshalb Investitionen an, die Treibhausgase bei Heizung, Produktion und Transport deutlich verringern.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} seinen Fuhrpark auf Elektrofahrzeuge oder andere umweltfreundliche Antriebe umstellen.",
    "Das Unternehmen {UNTERNEHMEN} plant, in den nächsten vier Jahren Abwärme aus der Produktion zu nutzen, statt sie ungenutzt entweichen zu lassen.",
    "Das Unternehmen {UNTERNEHMEN} möchte bis in drei Jahren Einwegverpackungen aus Plastik abschaffen und in recycelbare oder wiederverwendbare Verpackungen investieren.",
    "In vier Jahren will das Unternehmen {UNTERNEHMEN} die Abfallmenge in der Produktion um 40 % verringern, indem es in bessere Planung und Recyclinganlagen investiert.",
    "Das Unternehmen {UNTERNEHMEN} plant, in den nächsten vier Jahren 25 % weniger Wasser zu verbrauchen und dafür in eine Anlage zur Wasseraufbereitung und Wiederverwendung zu investieren.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} nur noch Rohstoffe einkaufen, die aus nachweislich umweltfreundlicher und fairer Herstellung stammen.",
    "Das Unternehmen {UNTERNEHMEN} möchte in den kommenden fünf Jahren den Anteil nachwachsender Rohstoffe in seinen Produkten auf mindestens 60 % erhöhen und den Einsatz von neuem Kunststoff verringern.",
    "Das Unternehmen {UNTERNEHMEN} will bis in drei Jahren in seinen Büros und Kantinen auf Einweggeschirr verzichten und Mehrweggeschirr einführen.",
  ],
  oekonomisch: [
    "Das Unternehmen {UNTERNEHMEN} will bis in drei Jahren in eine leistungsfähigere Produktionsanlage investieren und dadurch den Gesamtumsatz um 20 % steigern.",
    "Das Unternehmen {UNTERNEHMEN} plant, in den nächsten vier Jahren neue Vertriebsstandorte in mindestens drei Ländern aufzubauen und so neue Kunden zu gewinnen.",
    "Bis in fünf Jahren will das Unternehmen {UNTERNEHMEN} seinen Marktanteil im wichtigsten Produktbereich um 10 % erhöhen und dafür in Marketing und Vertrieb investieren.",
    "Das Unternehmen {UNTERNEHMEN} möchte bis in drei Jahren 20 % seines Umsatzes mit völlig neuen Produkten erzielen und investiert deshalb verstärkt in Forschung und Entwicklung.",
    "In vier Jahren will das Unternehmen {UNTERNEHMEN} sein Onlineangebot so ausbauen, dass mindestens ein Drittel der Einnahmen über digitale Kanäle erzielt wird.",
    "Das Unternehmen {UNTERNEHMEN} plant, innerhalb von drei Jahren die Herstellungskosten seiner meistverkauften Produkte um 15 % zu senken, ohne an Qualität zu verlieren.",
    "Das Unternehmen {UNTERNEHMEN} will bis nächstes Jahr in moderne Lagertechnik investieren und die Lagerkosten um 20 % senken.",
    "Bis in drei Jahren möchte das Unternehmen {UNTERNEHMEN} die Zeit vom Bestelleingang bis zur Lieferung um 30 % verkürzen und dafür seine Logistik verbessern.",
    "Das Unternehmen {UNTERNEHMEN} plant, Verwaltungsaufgaben wie Rechnungen und Bestellungen bis nächstes Jahr vollständig zu digitalisieren und zu automatisieren.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} jährlich mindestens fünf neue oder verbesserte Produkte auf den Markt bringen.",
    "Das Unternehmen {UNTERNEHMEN} möchte in vier Jahren einen eigenen Bereich für Forschung und Entwicklung aufbauen, um neue Ideen und Verbesserungen gezielt voranzutreiben.",
    "Das Unternehmen {UNTERNEHMEN} plant, bis in drei Jahren Roboter und automatische Maschinen einzusetzen, um gleichbleibend gute Qualität zu sichern.",
    "Das Unternehmen {UNTERNEHMEN} will bis nächstes Jahr die Kundenzufriedenheit durch schnelleren Service und bessere Beratung spürbar steigern.",
    "Bis in drei Jahren möchte das Unternehmen {UNTERNEHMEN} die Zahl der Kundenbeschwerden halbieren und dafür Produkte und Service laufend verbessern.",
  ],
  sozial: [
    "Das Unternehmen {UNTERNEHMEN} will bis in drei Jahren gleiche Arbeit für Frauen und Männer gleich bezahlen und dies regelmäßig überprüfen.",
    "Das Unternehmen {UNTERNEHMEN} plant, in vier Jahren den Anteil von Frauen in Führungspositionen auf mindestens 40 % zu erhöhen und dafür Frauen gezielt zu fördern.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} sicherstellen, dass alle Bewerberinnen und Bewerber unabhängig von Herkunft, Geschlecht oder Alter die gleichen Chancen auf eine Stelle haben.",
    "Das Unternehmen {UNTERNEHMEN} möchte bis nächstes Jahr ergonomische Arbeitsplätze schaffen und in gesunde Arbeitsbedingungen investieren, um die Zahl der Krankheitstage zu senken.",
    "Das Unternehmen {UNTERNEHMEN} plant, bis in drei Jahren die Zufriedenheit seiner Mitarbeitenden regelmäßig zu messen und aus den Ergebnissen konkrete Verbesserungen abzuleiten.",
    "Das Unternehmen {UNTERNEHMEN} will bis nächstes Jahr ein Programm einführen, das Mitarbeitende bei Stress und psychischen Belastungen unterstützt.",
    "Das Unternehmen {UNTERNEHMEN} plant, in vier Jahren die Arbeitsplätze so umzugestalten, dass sie auch für Menschen mit körperlichen Einschränkungen zugänglich und nutzbar sind.",
    "Bis nächstes Jahr möchte das Unternehmen {UNTERNEHMEN} jedem Mitarbeitenden mindestens fünf Tage pro Jahr für Weiterbildungen oder Schulungen bezahlen.",
    "Das Unternehmen {UNTERNEHMEN} will innerhalb von drei Jahren die Zahl seiner Ausbildungsplätze verdoppeln und jungen Menschen einen guten Start ins Berufsleben ermöglichen.",
    "Das Unternehmen {UNTERNEHMEN} plant, in vier Jahren ein Mentoring-Programm einzuführen, bei dem erfahrene Mitarbeitende jüngere Kolleginnen und Kollegen begleiten.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} für alle Mitarbeitenden einen persönlichen Entwicklungsplan erstellen und interne Aufstiegsmöglichkeiten fördern.",
    "Das Unternehmen {UNTERNEHMEN} möchte in den nächsten fünf Jahren jedem Mitarbeitenden ermöglichen, einmal pro Jahr bezahlt einen gemeinnützigen Einsatz zu leisten.",
    "Das Unternehmen {UNTERNEHMEN} plant, bis in drei Jahren an mindestens zwei sozialen Projekten in der Region teilzunehmen und lokale Vereine oder Schulen zu unterstützen.",
  ],
};

const investitionsZieleLabels = {
  oekologisch: "ökologisch",
  oekonomisch: "ökonomisch",
  sozial: "sozial",
};

// ============================================================================
// INVESTITIONSARTEN (Erweiterungs-, Ersatz-, Rationalisierungsinvestition)
// ============================================================================

const investitionsArten = {
  erweiterung: [
    "Das Unternehmen {UNTERNEHMEN} kauft eine zusätzliche Produktionsmaschine, um die Fertigungskapazität zu erhöhen und künftig mehr Produkte herstellen zu können.",
    "Das Unternehmen {UNTERNEHMEN} eröffnet eine neue Filiale in einer weiteren Stadt, um zusätzliche Kunden zu erreichen.",
    "Das Unternehmen {UNTERNEHMEN} erweitert seinen Fuhrpark um drei zusätzliche Lieferwagen, um mehr Bestellungen ausliefern zu können.",
    "Das Unternehmen {UNTERNEHMEN} baut eine neue Lagerhalle, weil das bisherige Lager für das wachsende Sortiment nicht mehr ausreicht.",
    "Das Unternehmen {UNTERNEHMEN} errichtet eine weitere Fertigungslinie, um die Produktion von 10.000 auf 15.000 Stück pro Monat zu steigern.",
    "Das Unternehmen {UNTERNEHMEN} erwirbt ein weiteres Grundstück und baut darauf ein zusätzliches Bürogebäude für neue Mitarbeitende.",
    "Das Unternehmen {UNTERNEHMEN} schafft eine zweite Verpackungsanlage an, um die gestiegene Nachfrage nach seinen Produkten bedienen zu können.",
    "Das Unternehmen {UNTERNEHMEN} richtet einen neuen Vertriebsstandort im Ausland ein, um neue Märkte zu erschließen.",
  ],
  ersatz: [
    "Das Unternehmen {UNTERNEHMEN} ersetzt eine 15 Jahre alte Drehmaschine, die nicht mehr wirtschaftlich repariert werden kann, durch ein neues Modell.",
    "Das Unternehmen {UNTERNEHMEN} tauscht seinen alten Firmenwagen gegen ein neues Fahrzeug aus, weil der bisherige Wagen ständig reparaturbedürftig ist.",
    "Das Unternehmen {UNTERNEHMEN} erneuert die defekte Heizungsanlage im Verwaltungsgebäude.",
    "Das Unternehmen {UNTERNEHMEN} ersetzt die alte Kasse durch ein neues Kassensystem, nachdem das bisherige Gerät ausgefallen ist.",
    "Das Unternehmen {UNTERNEHMEN} kauft als Ersatz für den verschlissenen Gabelstapler einen neuen Gabelstapler.",
    "Das Unternehmen {UNTERNEHMEN} erneuert die in die Jahre gekommene Beleuchtung in der Produktionshalle, weil die alten Lampen regelmäßig ausfallen.",
    "Das Unternehmen {UNTERNEHMEN} ersetzt seinen ausgedienten Computer im Büro durch ein neues Gerät.",
    "Das Unternehmen {UNTERNEHMEN} kauft für den altersschwachen Transporter ein neues Nutzfahrzeug.",
  ],
  rationalisierung: [
    "Das Unternehmen {UNTERNEHMEN} schafft einen modernen Industrieroboter an, um die gleiche Stückzahl mit weniger Personal und geringeren Kosten zu fertigen.",
    "Das Unternehmen {UNTERNEHMEN} investiert in eine automatische Verpackungsanlage, damit die Verpackung schneller und mit weniger Arbeitsstunden erledigt wird.",
    "Das Unternehmen {UNTERNEHMEN} führt ein neues Warenwirtschaftssystem ein, um Lagerbestellungen automatisch zu steuern und die Verwaltungskosten zu senken.",
    "Das Unternehmen {UNTERNEHMEN} kauft eine schnellere CNC-Maschine, die bei gleicher Produktionsmenge weniger Energie und Personal benötigt.",
    "Das Unternehmen {UNTERNEHMEN} investiert in eine vollautomatische Montagelinie, um die Produktionskosten pro Stück deutlich zu verringern.",
    "Das Unternehmen {UNTERNEHMEN} ersetzt manuelle Dateneingabe durch eine neue Software, die Arbeitsabläufe automatisiert und Zeit spart.",
    "Das Unternehmen {UNTERNEHMEN} schafft einen automatischen Hochregalbediener an, um die Lagerung effizienter und kostengünstiger zu gestalten.",
    "Das Unternehmen {UNTERNEHMEN} modernisiert seine Produktionsanlage so, dass dieselbe Leistung mit geringerem Material- und Energieeinsatz erbracht wird.",
  ],
};

const investitionsArtenLabels = {
  erweiterung: "Erweiterungsinvestition",
  ersatz: "Ersatzinvestition",
  rationalisierung: "Rationalisierungsinvestition",
};

let letzteInvestitionen = { art: "ziele", eintraege: [] };

// ============================================================================
// UNTERNEHMEN / DROPDOWN
// ============================================================================

function invAktuellerKunde() {
  const select = document.getElementById("investitionenKunde");
  return (
    (select && select.value ? select.value.trim() : "") ||
    localStorage.getItem("myCompany") ||
    "Musterunternehmen"
  );
}

function invFillCompanyDropdowns() {
  if (!Array.isArray(window.yamlData) || window.yamlData.length === 0) return;
  const sortedCompanies = [...window.yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(
      b.unternehmen?.name || "",
    );
  });
  const select = document.getElementById("investitionenKunde");
  if (!select) return;

  const bisher = select.value;
  select.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "– bitte Unternehmen auswählen –";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);

  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;
    const option = document.createElement("option");
    option.value = u.name;
    option.textContent = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();
    select.appendChild(option);
  });
  if (bisher) select.value = bisher;
}

function invAutoSelectMyCompany() {
  const select = document.getElementById("investitionenKunde");
  if (!select) return;
  const myCompany = (localStorage.getItem("myCompany") || "").trim();
  if (myCompany) {
    const opt = Array.from(select.options).find(
      (o) => o.value === myCompany || o.text === myCompany,
    );
    if (opt) {
      select.value = opt.value;
      return;
    }
  }
  if (!select.value) {
    const ersteFirma = Array.from(select.options).find((o) => o.value);
    if (ersteFirma) select.value = ersteFirma.value;
  }
}

// ============================================================================
// AUFGABENGENERATOR
// ============================================================================

function updateInvestitionen() {
  const artSelect = document.getElementById("investitionenArt");
  const art = artSelect && artSelect.value === "arten" ? "arten" : "ziele";
  const anzahlInput = document.getElementById("anzahlInvestitionen");
  const anzahlRaw = parseInt(anzahlInput?.value, 10);
  const anzahl = Math.max(
    3,
    Math.min(10, Number.isFinite(anzahlRaw) ? anzahlRaw : 6),
  );
  if (anzahlInput && String(anzahl) !== anzahlInput.value) {
    anzahlInput.value = String(anzahl);
  }

  const unternehmen = invAktuellerKunde();
  const quellen = art === "arten" ? investitionsArten : investitionsZiele;
  const labels =
    art === "arten" ? investitionsArtenLabels : investitionsZieleLabels;
  const keys = Object.keys(quellen);

  const auswahlKeys = [];
  for (let i = 0; i < anzahl; i++) {
    auswahlKeys.push(keys[i % keys.length]);
  }
  const counts = {};
  keys.forEach((k) => (counts[k] = 0));
  auswahlKeys.forEach((k) => counts[k]++);

  const gezogen = {};
  keys.forEach((k) => {
    gezogen[k] = invRandomSample(quellen[k], counts[k]);
  });

  const eintraege = auswahlKeys.map((k) => {
    const roh = gezogen[k].shift();
    return {
      text: invErsetzteJahre(String(roh).replace(/\{UNTERNEHMEN\}/g, unternehmen)),
      kategorieName: labels[k],
    };
  });
  const gemischt = invShuffle(eintraege);
  letzteInvestitionen = { art, eintraege: gemischt };

  const istArten = art === "arten";
  const anweisung = document.getElementById("investitionenAnweisung");
  if (anweisung) {
    anweisung.textContent = istArten
      ? "Ordne die folgenden Investitionen den drei Investitionsarten zu: Erweiterungsinvestition, Ersatzinvestition oder Rationalisierungsinvestition."
      : "Ordne die folgenden Investitionsziele den drei Kategorien zu: ökologisch, ökonomisch oder sozial.";
  }
  const spalteMitte = istArten ? "Investitionsvorhaben" : "Investitionsziel";
  const spalteRechts = istArten ? "Investitionsart" : "Kategorie";
  [
    "investitionenSpalteMitte",
    "investitionenSpalteMitteLoesung",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = spalteMitte;
  });
  [
    "investitionenSpalteRechts",
    "investitionenSpalteRechtsLoesung",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = spalteRechts;
  });

  const body = document.getElementById("investitionen-body");
  const bodyL = document.getElementById("investitionen-body-l");
  if (body) {
    body.innerHTML = gemischt
      .map(
        (eintrag, i) => `
        <tr>
          <td style="text-align:center; border:1px solid #ccc; padding:10px;">${i + 1}</td>
          <td style="border:1px solid #ccc; padding:10px;">${invEsc(eintrag.text)}</td>
          <td style="border:1px solid #ccc; padding:10px;"></td>
        </tr>`,
      )
      .join("");
  }
  if (bodyL) {
    bodyL.innerHTML = gemischt
      .map(
        (eintrag, i) => `
        <tr>
          <td style="text-align:center; border:1px solid #ccc; padding:10px;">${i + 1}</td>
          <td style="border:1px solid #ccc; padding:10px;">${invEsc(eintrag.text)}</td>
          <td style="font-weight:bold; text-align:center; border:1px solid #ccc; padding:10px;">${invEsc(eintrag.kategorieName)}</td>
        </tr>`,
      )
      .join("");
  }
}

// ============================================================================
// MOODLE-FRAGETYP ZUORDNUNG (MATCHING)
// ============================================================================

const MOODLE_INV_PRAEFIX = "9.2-INV#T";
const MOODLE_INV_TITELENDE = "meinBwR-Zuordnen";

function invMoodleEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function invMoodleCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

function invMoodleIdBasis() {
  const SCHLUESSEL = "moodleInvestitionenLetzteIdSekunde";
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

function invBaueMatchingXml(art, aufgaben) {
  const punkte = aufgaben.length * 1;
  const anweisung =
    art === "arten"
      ? "Ordne die folgenden Investitionen den drei Investitionsarten zu: Erweiterungsinvestition, Ersatzinvestition oder Rationalisierungsinvestition."
      : "Ordne die folgenden Investitionsziele den drei Kategorien zu: ökologisch, ökonomisch oder sozial.";
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="matching">\n`;
  const titel = `${MOODLE_INV_PRAEFIX}${invMoodleIdBasis()}${MOODLE_INV_TITELENDE}`;
  xml += `    <name>\n      <text>${invMoodleEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${invMoodleCdata(`<p>${invMoodleEsc(anweisung)}</p>`)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <shuffleanswers>true</shuffleanswers>\n`;
  xml += `    <correctfeedback format="html">\n      <text>${invMoodleCdata("<p>Die Antwort ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
  xml += `    <partiallycorrectfeedback format="html">\n      <text>${invMoodleCdata("<p>Die Antwort ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
  xml += `    <incorrectfeedback format="html">\n      <text>${invMoodleCdata("<p>Die Antwort ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
  xml += `    <shownumcorrect/>\n`;

  aufgaben.forEach(({ text, label }) => {
    xml += `    <subquestion format="html">\n`;
    xml += `      <text>${invMoodleCdata(`<p>${invMoodleEsc(text)}</p><hr>`)}</text>\n`;
    xml += `      <answer>\n        <text>${invMoodleEsc(label)}</text>\n      </answer>\n`;
    xml += `    </subquestion>\n`;
  });

  const hintStil =
    "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
  const hinweise = [
    `<div style="${hintStil}"><strong>❌ Leider falsch!</strong></div>`,
    `<div style="${hintStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
  ];
  hinweise.forEach((h) => {
    xml += `    <hint format="html">\n      <text>${invMoodleCdata(h)}</text>\n    </hint>\n`;
  });

  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

function exportiereMoodle() {
  if (!letzteInvestitionen.eintraege.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  if (letzteInvestitionen.eintraege.length < 2) {
    zeigeModal(
      "Moodle benötigt für eine Zuordnungsfrage mindestens 2 Einträge. Bitte mehr Einträge erstellen.",
    );
    return;
  }
  const aufgaben = letzteInvestitionen.eintraege.map((e) => ({
    text: e.text,
    label: e.kategorieName,
  }));
  const xml = invBaueMatchingXml(letzteInvestitionen.art, aufgaben);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-investitionen-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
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

// ============================================================================
// SCORM-EXPORT
// ============================================================================

function exportiereScormInvestitionen() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteInvestitionen.eintraege.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const istArten = letzteInvestitionen.art === "arten";
  const optionen = istArten
    ? [
        "Erweiterungsinvestition",
        "Ersatzinvestition",
        "Rationalisierungsinvestition",
      ]
    : ["ökologisch", "ökonomisch", "sozial"];
  const text = istArten
    ? "Ordne das Investitionsvorhaben der richtigen Investitionsart zu."
    : "Ordne das Investitionsziel der richtigen Kategorie zu.";
  const label = istArten ? "Investitionsart" : "Kategorie";

  const faelle = letzteInvestitionen.eintraege.map((e) => ({
    text: e.text,
    teile: [
      {
        typ: "auswahl",
        titel: "",
        text,
        label,
        optionen,
        richtig: optionen.indexOf(e.kategorieName),
        punkte: 1,
      },
    ],
  }));

  window.SCORMExport.exportiereScormPaket({
    titel: istArten
      ? "Investitionen in Sachanlagen – Investitionsarten"
      : "Investitionen in Sachanlagen – Investitionsziele",
    dateiPraefix: istArten ? "investitionsarten" : "investitionsziele",
    maxVersuche: 3,
    faelle,
  });
}
window.exportiereScormInvestitionen = exportiereScormInvestitionen;

// ============================================================================
// INITIALISIERUNG
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const kunde = document.getElementById("investitionenKunde");
  if (kunde) kunde.addEventListener("change", () => updateInvestitionen());
  const art = document.getElementById("investitionenArt");
  if (art) art.addEventListener("change", () => updateInvestitionen());
  const anzahl = document.getElementById("anzahlInvestitionen");
  if (anzahl) anzahl.addEventListener("change", () => updateInvestitionen());

  const start = () => {
    invFillCompanyDropdowns();
    invAutoSelectMyCompany();
    // Falls keine Modellunternehmen geladen sind, trotzdem eine Aufgabe zeigen
    updateInvestitionen();
  };
  if (Array.isArray(window.yamlData) && window.yamlData.length > 0) {
    start();
  } else {
    document.addEventListener("yamlDataLoaded", start, { once: true });
  }
});
