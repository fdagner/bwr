/**
 * @file Aufgaben-Generator "Investitionen in Sachanlagen" (LB 9.2).
 *
 * Erzeugt zufällige Zuordnungsaufgaben zu Investitionszielen (ökologisch,
 * ökonomisch, sozial) sowie zu Investitionsarten (Erweiterungs-, Ersatz- und
 * Rationalisierungsinvestition). Die Geschäftsfälle nennen ein ausgewähltes
 * Modellunternehmen statt "wir".
 */

const INV_AKTUELLES_JAHR = new Date().getFullYear();

/** Ersetzt Jahres-Platzhalter wie `{Y+1}` durch das aktuelle Jahr plus Versatz. */
function invErsetzteJahre(text) {
  return String(text).replace(/\{[YB]([+-]\d+)\}/g, (_, offset) => {
    return INV_AKTUELLES_JAHR + parseInt(offset, 10);
  });
}

/** Maskiert HTML-Sonderzeichen in einem Text für die Ausgabe als HTML. */
function invEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Zieht zufällig `n` Elemente aus `arr` (mit Zurücklegen, falls `n` größer ist). */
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

/** Mischt eine Kopie des Arrays zufällig (Fisher-Yates-Verfahren). */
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
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer Photovoltaikanlage für sein Betriebsgebäude, um den Strombedarf künftig aus erneuerbarer Sonnenenergie zu decken.",
    "Das Unternehmen {UNTERNEHMEN} möchte in den nächsten drei Jahren energieeffiziente Heizungen und LED-Beleuchtung anschaffen, um in seinen Gebäuden und Hallen 30 % weniger Energie zu verbrauchen.",
    "Das Unternehmen {UNTERNEHMEN} will in den kommenden fünf Jahren Solaranlagen auf den Dächern seiner Firmengebäude anschaffen und installieren, um einen Großteil des benötigten Stroms selbst zu erzeugen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer modernen Produktionsmaschine mit geringerem Energieverbrauch, um seine Treibhausgase deutlich zu senken.",
    "Bis in drei Jahren will das Unternehmen {UNTERNEHMEN} seine alten Diesel-Firmenwagen durch elektrisch betriebene Fahrzeuge ersetzen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer Anlage zur Nutzung von Abwärme, damit die bei der Produktion entstehende Wärme nicht ungenutzt verloren geht.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer modernen Reinigungsanlage mit geschlossenem Wasser- und Lösungsmittelkreislauf, um den Wasserverbrauch und den Schadstoffeintrag in der Produktion zu senken.",
    "Das Unternehmen {UNTERNEHMEN} will eine moderne Recyclinganlage anschaffen, um Produktionsabfälle zu verringern und Rohstoffe zurückzugewinnen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer Wasseraufbereitungsanlage, um in der Produktion 25 % weniger Frischwasser zu verbrauchen.",
    "Das Unternehmen {UNTERNEHMEN} möchte langlebige und reparierbare Maschinen anschaffen, um den Material- und Rohstoffverbrauch in der Produktion deutlich zu senken.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung hocheffizienter Elektromotoren für seine Produktionsmaschinen, um den Stromverbrauch deutlich zu senken.",
    "Das Unternehmen {UNTERNEHMEN} will eine moderne Filteranlage anschaffen, die den Schadstoffausstoß seiner Produktionshalle verringert.",
  ],
  oekonomisch: [
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer zusätzlichen Produktionsmaschine, um seine Fertigungskapazität zu erhöhen und den Umsatz um 20 % zu steigern.",
    "Das Unternehmen {UNTERNEHMEN} will in neue Verkaufsräume und Ladenausstattung investieren, um in mindestens drei weiteren Städten neue Kunden zu gewinnen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung zusätzlicher Lieferwagen, um mehr Bestellungen ausliefern und seinen Marktanteil erhöhen zu können.",
    "Das Unternehmen {UNTERNEHMEN} möchte in neue Maschinen und Laborgeräte für Forschung und Entwicklung investieren, um jährlich mindestens fünf neue Produkte auf den Markt zu bringen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung einer modernen Lager- und Förderanlage, um die Lagerkosten um 20 % zu senken.",
    "Das Unternehmen {UNTERNEHMEN} will moderne Produktionsanlagen anschaffen, mit denen die Herstellungskosten seiner Produkte um 15 % gesenkt werden können.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung neuer Computer und Bürogeräte, um Verwaltungsaufgaben schneller und kostengünstiger zu erledigen.",
    "Das Unternehmen {UNTERNEHMEN} möchte eine neue Produktionslinie anschaffen, um die Zeit vom Bestelleingang bis zur Lieferung um 30 % zu verkürzen.",
    "Das Unternehmen {UNTERNEHMEN} will in automatische Verpackungsmaschinen investieren, um gleichbleibend gute Qualität zu sichern und Fehler zu vermeiden.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung eines neuen Warenlagers mit moderner Regaltechnik, um sein Sortiment zu erweitern und mehr Kunden zu bedienen.",
    "Das Unternehmen {UNTERNEHMEN} möchte in neue Betriebsgebäude investieren, um zusätzliche Kunden zu gewinnen und den Umsatz zu steigern.",
    "Das Unternehmen {UNTERNEHMEN} will eine neue Fertigungsstraße anschaffen, um die Produktion zu erweitern und seinen Absatz zu erhöhen.",
  ],
  sozial: [
    "Das Unternehmen {UNTERNEHMEN} will ergonomische Bürostühle, höhenverstellbare Schreibtische und gute Bürobeleuchtung anschaffen, um die Gesundheit seiner Mitarbeitenden zu schützen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung ergonomischer Hebehilfen und verstellbarer Bedienpulte für seine Produktionsmaschinen, um die körperliche Belastung seiner Mitarbeitenden zu verringern.",
    "Das Unternehmen {UNTERNEHMEN} will in moderne Sicherheitseinrichtungen und Schutzeinrichtungen an seinen Produktionsmaschinen investieren, um Arbeitsunfälle zu vermeiden.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung schadstoffarmer Absauganlagen für seine Werkstätten, um die Arbeitsbedingungen und die Gesundheit der Mitarbeitenden zu verbessern.",
    "Das Unternehmen {UNTERNEHMEN} möchte in ergonomische Werkbänke und höhenverstellbare Arbeitsplätze in der Montage investieren, um die Gesundheit seiner Mitarbeitenden zu schützen.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung von Ausbildungsmaschinen und modernen Werkzeugen, um mehr Auszubildende in der Produktion ausbilden zu können.",
    "Das Unternehmen {UNTERNEHMEN} will in Schulungscomputer und Lernstationen für die Qualifizierung seiner Mitarbeitenden an den Produktionsanlagen investieren.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung von Maschinen mit leicht verständlicher Bedienung und gut lesbaren Displays, um älteren Mitarbeitenden und Menschen mit Einschränkungen die Arbeit zu erleichtern.",
    "Das Unternehmen {UNTERNEHMEN} möchte in schwingungsarme Maschinen und rutschfeste Böden in der Produktionshalle investieren, um die Belastung der Mitarbeitenden zu senken.",
    "Das Unternehmen {UNTERNEHMEN} will ergonomische Transport- und Hebehilfen für schwere Werkstücke anschaffen, um schwere körperliche Arbeit in der Produktion zu vermeiden.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung moderner Schutzmasken und Absauggeräte für Lackier- und Schleifarbeiten, um die Mitarbeitenden vor gesundheitsgefährdenden Stoffen zu schützen.",
    "Das Unternehmen {UNTERNEHMEN} möchte in altersgerechte Maschinenbedienpulte und ergonomische Sitze an den Produktionsanlagen investieren, um ältere Mitarbeitende länger im Betrieb halten zu können.",
    "Das Unternehmen {UNTERNEHMEN} plant die Anschaffung von Ausbildungsrobotern und Übungsanlagen, um Auszubildende sicher an modernen Produktionsmaschinen zu schulen.",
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
    "Das Unternehmen {UNTERNEHMEN} erwirbt ein weiteres Grundstück und errichtet darauf ein neues Geschäftsgebäude für eine zusätzliche Filiale, um mehr Kunden zu erreichen.",
    "Das Unternehmen {UNTERNEHMEN} erweitert seinen Fuhrpark um drei zusätzliche Lieferwagen, um mehr Bestellungen ausliefern zu können.",
    "Das Unternehmen {UNTERNEHMEN} baut eine neue Lagerhalle, weil das bisherige Lager für das wachsende Sortiment nicht mehr ausreicht.",
    "Das Unternehmen {UNTERNEHMEN} errichtet eine weitere Fertigungslinie, um die Produktion von 10.000 auf 15.000 Stück pro Monat zu steigern.",
    "Das Unternehmen {UNTERNEHMEN} erwirbt ein weiteres Grundstück und baut darauf ein zusätzliches Bürogebäude für neue Mitarbeitende.",
    "Das Unternehmen {UNTERNEHMEN} schafft eine zweite Verpackungsanlage an, um die gestiegene Nachfrage nach seinen Produkten bedienen zu können.",
    "Das Unternehmen {UNTERNEHMEN} erwirbt im Ausland ein neues Betriebsgebäude mit Büroausstattung für einen zusätzlichen Vertriebsstandort, um neue Märkte zu erschließen.",
  ],
  ersatz: [
    "Das Unternehmen {UNTERNEHMEN} ersetzt eine 15 Jahre alte Drehmaschine, die nicht mehr wirtschaftlich repariert werden kann, durch ein neues Modell.",
    "Das Unternehmen {UNTERNEHMEN} schafft als Ersatz für seinen alten Firmenwagen ein neues Fahrzeug an, weil der bisherige Wagen ständig reparaturbedürftig ist.",
    "Das Unternehmen {UNTERNEHMEN} schafft als Ersatz für die defekte Heizungsanlage im Verwaltungsgebäude eine neue Heizungsanlage an.",
    "Das Unternehmen {UNTERNEHMEN} ersetzt die alte Kasse durch ein neues Kassensystem, nachdem das bisherige Gerät ausgefallen ist.",
    "Das Unternehmen {UNTERNEHMEN} kauft als Ersatz für den verschlissenen Gabelstapler einen neuen Gabelstapler.",
    "Das Unternehmen {UNTERNEHMEN} schafft als Ersatz für die in die Jahre gekommene Beleuchtung in der Produktionshalle neue LED-Lampen an, weil die alten Lampen regelmäßig ausfallen.",
    "Das Unternehmen {UNTERNEHMEN} ersetzt seinen ausgedienten Computer im Büro durch ein neues Gerät.",
    "Das Unternehmen {UNTERNEHMEN} kauft für den altersschwachen Transporter ein neues Nutzfahrzeug.",
  ],
  rationalisierung: [
    "Das Unternehmen {UNTERNEHMEN} schafft einen modernen Industrieroboter an, um die gleiche Stückzahl mit weniger Personal und geringeren Kosten zu fertigen.",
    "Das Unternehmen {UNTERNEHMEN} investiert in eine automatische Verpackungsanlage, damit die Verpackung schneller und mit weniger Arbeitsstunden erledigt wird.",
    "Das Unternehmen {UNTERNEHMEN} schafft neue Computer, Barcode-Scanner und automatische Lagerregale an, um Lagerbestellungen automatisch zu steuern und die Verwaltungskosten zu senken.",
    "Das Unternehmen {UNTERNEHMEN} kauft eine schnellere CNC-Maschine, die bei gleicher Produktionsmenge weniger Energie und Personal benötigt.",
    "Das Unternehmen {UNTERNEHMEN} investiert in eine vollautomatische Montagelinie, um die Produktionskosten pro Stück deutlich zu verringern.",
    "Das Unternehmen {UNTERNEHMEN} schafft leistungsfähige Computer und Scanner an, um die manuelle Dateneingabe zu beschleunigen und Arbeitszeit zu sparen.",
    "Das Unternehmen {UNTERNEHMEN} schafft einen automatischen Hochregalbediener an, um die Lagerung effizienter und kostengünstiger zu gestalten.",
    "Das Unternehmen {UNTERNEHMEN} schafft eine neue Produktionsanlage an, die dieselbe Leistung mit geringerem Material- und Energieeinsatz erbringt.",
  ],
};

const investitionsArtenLabels = {
  erweiterung: "Erweiterungsinvestition",
  ersatz: "Ersatzinvestition",
  rationalisierung: "Rationalisierungsinvestition",
};

// ============================================================================
// KOMBINIERTE FÄLLE: Investitionsart + Investitionsziel(e)
// ============================================================================

const kombinierteInvestitionen = {
  erweiterung: [
    {
      text: "Das Unternehmen {UNTERNEHMEN} kauft eine neue, leistungsfähigere Maschine, um mehr Produkte herstellen und gleichzeitig die Stückkosten senken zu können.",
      ziele: ["ökonomisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} errichtet eine zusätzliche Produktionshalle mit Photovoltaikanlage und Wärmedämmung, um die Kapazität zu erweitern und gleichzeitig Energiekosten und CO₂-Ausstoß zu senken.",
      ziele: ["ökonomisch", "ökologisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} rüstet eine zusätzliche Montagelinie mit barrierefreien Arbeitsplätzen und ergonomischen Bedienpulten aus, um mehr Menschen mit Behinderung einzustellen und die Produktivität zu steigern.",
      ziele: ["sozial", "ökonomisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} kauft zusätzliche Produktionsmaschinen mit leicht verständlicher Steuerung, um mehr Auszubildende und angelernte Mitarbeitende einzusetzen und die Fehlerquote zu senken.",
      ziele: ["sozial", "ökonomisch"],
    },
  ],
  ersatz: [
    {
      text: "Das Unternehmen {UNTERNEHMEN} ersetzt eine verschlissene Drehmaschine durch eine neue Maschine gleicher Leistung, weil die alte nicht mehr wirtschaftlich repariert werden kann.",
      ziele: ["ökonomisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} ersetzt seine alten Diesel-Transporter durch elektrisch betriebene Fahrzeuge, weil die bisherigen Fahrzeuge verschlissen sind, und senkt damit die Emissionen.",
      ziele: ["ökologisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} ersetzt verschlissene Schutzvorrichtungen an seinen Produktionsmaschinen durch neue Sicherheitseinrichtungen, um die Gesundheit seiner Mitarbeitenden zu schützen.",
      ziele: ["sozial"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} ersetzt seine alten Bürostühle durch ergonomische Stühle und höhenverstellbare Schreibtische, um die Gesundheit seiner Mitarbeitenden zu schützen.",
      ziele: ["sozial"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} schafft als Ersatz für seine defekte Heizungsanlage eine moderne Wärmepumpe an, die Heizkosten und CO₂-Ausstoß deutlich senkt.",
      ziele: ["ökonomisch", "ökologisch"],
    },
  ],
  rationalisierung: [
    {
      text: "Das Unternehmen {UNTERNEHMEN} schafft eine vollautomatische Montagelinie an, um bei gleicher Ausbringungsmenge Personal- und Fertigungskosten zu senken.",
      ziele: ["ökonomisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} kauft eine neue Produktionsanlage mit Wärmerückgewinnung, um den Energieverbrauch und die Stückkosten bei gleicher Leistung zu senken.",
      ziele: ["ökonomisch", "ökologisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} schafft automatische Hebehilfen an, um schwere körperliche Arbeit zu verringern und gleichzeitig die Arbeitskosten zu senken.",
      ziele: ["sozial", "ökonomisch"],
    },
    {
      text: "Das Unternehmen {UNTERNEHMEN} schafft leistungsfähige Computer und Scanner an, um die manuelle Dateneingabe zu beschleunigen und Personalkosten zu sparen.",
      ziele: ["ökonomisch"],
    },
  ],
};

const INVESTITIONS_ZIEL_SPALTEN = [
  {
    key: "ökonomisch",
    headerId: "investitionenSpalteZielOekonomisch",
    loesungId: "investitionenSpalteZielOekonomischLoesung",
  },
  {
    key: "ökologisch",
    headerId: "investitionenSpalteZielOekologisch",
    loesungId: "investitionenSpalteZielOekologischLoesung",
  },
  {
    key: "sozial",
    headerId: "investitionenSpalteZielSozial",
    loesungId: "investitionenSpalteZielSozialLoesung",
  },
];

/** Verknüpft die enthaltenen Investitionsziele in fester Reihenfolge mit „und“. */
function invZielName(ziele) {
  const reihenfolge = ["ökonomisch", "ökologisch", "sozial"];
  return reihenfolge.filter((z) => ziele.includes(z)).join(" und ");
}

let letzteInvestitionen = { art: "ziele", eintraege: [] };

// ============================================================================
// UNTERNEHMEN / DROPDOWN
// ============================================================================

/** Ermittelt das gewählte Unternehmen aus Dropdown, localStorage oder Fallback. */
function invAktuellerKunde() {
  const select = document.getElementById("investitionenKunde");
  return (
    (select && select.value ? select.value.trim() : "") ||
    localStorage.getItem("myCompany") ||
    "Musterunternehmen"
  );
}

/** Befüllt das Unternehmens-Dropdown sortiert nach Branche und Name. */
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

/** Wählt automatisch das in localStorage gespeicherte Unternehmen aus. */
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

/** Erzeugt eine neue Investitionsaufgabe und aktualisiert Aufgabentabellen, Lösungen und Exportknopf. */
function updateInvestitionen() {
  const artSelect = document.getElementById("investitionenArt");
  const artWert = artSelect ? artSelect.value : "ziele";
  const art = ["ziele", "arten", "kombination"].includes(artWert)
    ? artWert
    : "ziele";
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
  const istArten = art === "arten";
  const istKombi = art === "kombination";
  const quellen = istKombi
    ? kombinierteInvestitionen
    : istArten
      ? investitionsArten
      : investitionsZiele;
  const labels = istKombi
    ? investitionsArtenLabels
    : istArten
      ? investitionsArtenLabels
      : investitionsZieleLabels;
  const keys = Object.keys(quellen);

  // Auswahl gleichmäßig auf die vorhandenen Kategorien verteilen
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

  // Aufgabentexte mit Unternehmensname und Jahresangaben aufbereiten
  const eintraege = auswahlKeys.map((k) => {
    const roh = gezogen[k].shift();
    if (istKombi) {
      return {
        text: invErsetzteJahre(
          String(roh.text).replace(/\{UNTERNEHMEN\}/g, unternehmen),
        ),
        artName: labels[k],
        ziele: roh.ziele,
        zielName: invZielName(roh.ziele),
      };
    }
    return {
      text: invErsetzteJahre(String(roh).replace(/\{UNTERNEHMEN\}/g, unternehmen)),
      kategorieName: labels[k],
    };
  });
  const gemischt = invShuffle(eintraege);
  letzteInvestitionen = { art, eintraege: gemischt };

  // Anweisung, Spaltenköpfe und Exportknopf an die Aufgabenart anpassen
  const anweisung = document.getElementById("investitionenAnweisung");
  if (anweisung) {
    anweisung.textContent = istKombi
      ? "Ordne den folgenden Investitionssituationen jeweils die Investitionsart zu und kreuze die verfolgten Investitionsziele an. Eine Investition kann mehrere Ziele gleichzeitig verfolgen."
      : istArten
        ? "Ordne die folgenden Investitionen den drei Investitionsarten zu: Erweiterungsinvestition, Ersatzinvestition oder Rationalisierungsinvestition."
        : "Ordne jedes der folgenden Investitionsziele der passenden Kategorie zu: ökologisch, ökonomisch oder sozial.";
  }
  const spalteMitte = istKombi
    ? "Investitionssituation"
    : istArten
      ? "Investitionsvorhaben"
      : "Investitionsziel";
  const spalteRechts = istKombi
    ? "Investitionsart"
    : istArten
      ? "Investitionsart"
      : "Kategorie";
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
  INVESTITIONS_ZIEL_SPALTEN.forEach(({ headerId, loesungId }) => {
    [headerId, loesungId].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = istKombi ? "" : "none";
    });
  });
  const moodleBtn = document.getElementById("moodleExportBtn");
  if (moodleBtn) {
    const buttonTitel = istKombi
      ? "Moodle-Fragetyp (Lückentext)"
      : "Moodle-Fragetyp (Zuordnung)";
    moodleBtn.textContent = istKombi
      ? "Fragetyp Lückentext"
      : "Fragetyp Zuordnung";
    moodleBtn.title = buttonTitel;
    moodleBtn.setAttribute("aria-label", buttonTitel);
    moodleBtn.dataset.export = istKombi ? "lueckentext" : "zuordnung";
  }

  // Aufgaben- und Lösungstabelle zeilenweise aufbauen
  const zielZellenAufgabe = INVESTITIONS_ZIEL_SPALTEN.map(
    () => `<td style="border:1px solid #ccc; padding:10px;"></td>`,
  ).join("");
  /** Baut die Lösungszellen der drei Ziel-Spalten mit „X“ für zutreffende Ziele. */
  const zielZellenLoesung = (eintrag) =>
    INVESTITIONS_ZIEL_SPALTEN.map(
      ({ key }) =>
        `<td style="text-align:center; border:1px solid #ccc; padding:10px; font-weight:bold;">${Array.isArray(eintrag.ziele) && eintrag.ziele.includes(key) ? "X" : ""}</td>`,
    ).join("");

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
          ${istKombi ? zielZellenAufgabe : ""}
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
          <td style="font-weight:bold; text-align:center; border:1px solid #ccc; padding:10px;">${invEsc(istKombi ? eintrag.artName : eintrag.kategorieName)}</td>
          ${istKombi ? zielZellenLoesung(eintrag) : ""}
        </tr>`,
      )
      .join("");
  }

  const tabelleAufgabe = body?.closest("table");
  const tabelleLoesung = bodyL?.closest("table");
  const kartenAufgabe = document.getElementById("investitionenKartenAufgabe");
  const kartenLoesung = document.getElementById("investitionenKartenLoesung");
  if (tabelleAufgabe) tabelleAufgabe.style.display = istKombi ? "none" : "";
  if (tabelleLoesung) tabelleLoesung.style.display = istKombi ? "none" : "";
  if (kartenAufgabe) kartenAufgabe.style.display = istKombi ? "" : "none";
  if (kartenLoesung) kartenLoesung.style.display = istKombi ? "" : "none";
  // Kombinierte Fälle als mehrzeilige Tabelle je Investitionssituation
  if (istKombi) {
    const zellStil =
      "border:1px solid #ccc; padding:9px 10px; vertical-align:middle;";
    /** Baut die HTML-Tabelle für kombinierte Investitionsfälle (optional mit Lösung). */
    const kombinierteTabelle = (loesung) => {
      const antwortStil = `${zellStil} text-align:center; font-weight:bold;`;
      /** Erzeugt das Zellenpaar Zielbezeichnung und Lösungsmarkierung. */
      const zielPaar = (eintrag, key) => {
        const hatZiel =
          Array.isArray(eintrag.ziele) && eintrag.ziele.includes(key);
        const inhalt = loesung && hatZiel ? "X" : "&nbsp;";
        return `<td style="${zellStil}"><strong>${key}:</strong></td><td style="${antwortStil}">${inhalt}</td>`;
      };
      const zeilen = gemischt
        .map((eintrag, i) => {
          const antwort = loesung ? invEsc(eintrag.artName) : "";
          return `
            <tr>
              <td rowspan="3" style="${zellStil} text-align:center;">${i + 1}</td>
              <td colspan="6" style="${zellStil}">${invEsc(eintrag.text)}</td>
            </tr>
            <tr>
              <td colspan="6" style="${zellStil}"><strong>Investitionsart:</strong> ${antwort}</td>
            </tr>
            <tr>
              ${zielPaar(eintrag, "ökonomisch")}
              ${zielPaar(eintrag, "ökologisch")}
              ${zielPaar(eintrag, "sozial")}
            </tr>`;
        })
        .join("");
      return `
        <table style="width:100%; min-width:750px; border-collapse:collapse; table-layout:fixed; font-family:Arial,sans-serif; font-size:16px; overflow-wrap:break-word; hyphens:auto;">
          <colgroup>
            <col style="width: 6%;" />
            <col style="width: 18%;" />
            <col style="width: 13%;" />
            <col style="width: 18%;" />
            <col style="width: 13%;" />
            <col style="width: 18%;" />
            <col style="width: 14%;" />
          </colgroup>
          <thead>
            <tr style="background-color:#ededed; font-weight:bold; text-align:center;">
              <th style="${zellStil} width:45px;">Nr.</th>
              <th colspan="6" style="${zellStil}">Investitionssituation</th>
            </tr>
          </thead>
          <tbody>${zeilen}</tbody>
        </table>`;
    };
    if (kartenAufgabe) kartenAufgabe.innerHTML = kombinierteTabelle(false);
    if (kartenLoesung) kartenLoesung.innerHTML = kombinierteTabelle(true);
  } else {
    if (kartenAufgabe) kartenAufgabe.innerHTML = "";
    if (kartenLoesung) kartenLoesung.innerHTML = "";
  }
}

// ============================================================================
// MOODLE-FRAGETYP ZUORDNUNG (MATCHING)
// ============================================================================

const MOODLE_INV_PRAEFIX = "9.2-INV#T";
const MOODLE_INV_TITELENDE = "meinBwR-Zuordnen";

/** Maskiert &, < und > für die Verwendung in Moodle-XML. */
function invMoodleEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Packt einen String in einen CDATA-Block und escaped enthaltenes `]]>`. */
function invMoodleCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/** Liefert einen fortlaufenden Zeitstempel `JJMMTTHHMMSS` für eindeutige Moodle-Fragenamen. */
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
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/** Baut das Moodle-XML einer Zuordnungsfrage (`matching`) aus Titel, Anweisung und Aufgaben. */
function invBaueMatchingFrageXml(titel, anweisung, aufgaben) {
  const punkte = aufgaben.length * 1;
  let xml = `  <question type="matching">\n`;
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

  // Zwei gestaffelte Feedback-Hinweise für falsche Antworten
  const hintStil =
    "margin:4px 0;padding:8px 14px;border:1px solid #e0b4b4;background:#fdecea;border-radius:8px;color:#b03030;";
  const hinweise = [
    `<div style="${hintStil}"><strong>❌ Leider falsch!</strong></div>`,
    `<div style="${hintStil}"><strong>❌ Immer noch nicht richtig!</strong></div>`,
  ];
  hinweise.forEach((h) => {
    xml += `    <hint format="html">\n      <text>${invMoodleCdata(h)}</text>\n    </hint>\n`;
  });

  xml += `  </question>\n\n`;
  return xml;
}

/** Baut das vollständige Quiz-XML mit Zuordnungsfrage für Ziele oder Investitionsarten. */
function invBaueMatchingXml(art, aufgaben) {
  const anweisung =
    art === "arten"
      ? "Ordne die folgenden Investitionen den drei Investitionsarten zu: Erweiterungsinvestition, Ersatzinvestition oder Rationalisierungsinvestition."
      : "Ordne jedes der folgenden Investitionsziele der passenden Kategorie zu: ökologisch, ökonomisch oder sozial.";
  const titel = `${MOODLE_INV_PRAEFIX}${invMoodleIdBasis()}${MOODLE_INV_TITELENDE}`;
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n' +
    invBaueMatchingFrageXml(titel, anweisung, aufgaben) +
    "</quiz>\n"
  );
}

/** Formatiert Antwortoptionen als Moodle-Cloze-Liste mit „=“ vor richtigen Optionen. */
function invClozeOptionen(optionen, richtige) {
  const richtig = Array.isArray(richtige) ? richtige : [richtige];
  return optionen
    .map((option) => (richtig.includes(option) ? "=" : "") + invMoodleEsc(option))
    .join("~");
}

/** Baut das Moodle-Cloze-XML für kombinierte Investitionsfälle mit Art- und Zielauswahl. */
function invBaueKombiClozeXml(eintraege) {
  const basis = invMoodleIdBasis();
  const titel = `${MOODLE_INV_PRAEFIX}${basis}Kombi${MOODLE_INV_TITELENDE}`;
  const artenOptionen = [
    "Erweiterungsinvestition",
    "Ersatzinvestition",
    "Rationalisierungsinvestition",
  ];
  const zielOptionen = ["ökonomisch", "ökologisch", "sozial"];
  const intro =
    "<p>Ordne den folgenden Investitionssituationen jeweils die Investitionsart zu und kreuze die verfolgten Investitionsziele an. Eine Investition kann mehrere Ziele gleichzeitig verfolgen.</p>";
  const faelleHtml = eintraege
    .map((e, index) => {
      const artFeld = `{1:MULTICHOICE:${invClozeOptionen(artenOptionen, [e.artName])}}`;
      const zielFeld = `{1:MULTIRESPONSE_H:${invClozeOptionen(zielOptionen, e.ziele || [])}}`;
      return (
        `<div style="margin:0 0 16px;padding:10px 12px;border:1px solid #c9dcec;` +
        `background:#fff;border-radius:6px;font-size:15px;line-height:1.7;color:#222;">` +
        `<div style="margin-bottom:8px;"><strong>Situation ${index + 1}:</strong> ${invMoodleEsc(e.text)}</div>` +
        `<div style="margin-bottom:4px;">Investitionsart: ${artFeld}</div>` +
        `<div>Investitionsziele: ${zielFeld}</div>` +
        `</div>`
      );
    })
    .join("");
  const fragetext = intro + faelleHtml;
  const loesung =
    `<p><strong>Lösung</strong></p><ol>` +
    eintraege
      .map(
        (e) =>
          `<li><strong>${invMoodleEsc(e.artName)}</strong> – ${invMoodleEsc(e.zielName)}</li>`,
      )
      .join("") +
    `</ol>`;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="cloze">\n`;
  xml += `    <name>\n      <text>${invMoodleEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${invMoodleCdata(fragetext)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text>${invMoodleCdata(loesung)}</text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${eintraege.length * 2}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/** Exportiert die zuletzt erzeugte Aufgabe als Moodle-XML-Datei (Zuordnung oder Lückentext). */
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
  let xml;
  let dateiPraefix = "quiz-investitionen";
  if (letzteInvestitionen.art === "kombination") {
    xml = invBaueKombiClozeXml(letzteInvestitionen.eintraege);
    dateiPraefix = "cloze-investitionen";
  } else {
    const aufgaben = letzteInvestitionen.eintraege.map((e) => ({
      text: e.text,
      label: e.kategorieName,
    }));
    xml = invBaueMatchingXml(letzteInvestitionen.art, aufgaben);
  }

  const d = new Date();
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `${dateiPraefix}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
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
// MOODLE-EXPORT: FREITEXT (TABELLE IN DER ANTWORTVORLAGE)
// ============================================================================

/** Baut die Antworttabelle als HTML für den Freitext-Export, wahlweise mit Lösung. */
function invMoodleAntwortTabelle(art, eintraege, loesung) {
  const kopfStil =
    "border:1px solid #555; padding:6px 8px; background-color:#d9d9d9; text-align:left;";
  const zellStil =
    "border:1px solid #555; padding:6px 8px; vertical-align:middle;";
  const leer = `<td style="${zellStil}">&nbsp;</td>`;

  if (art === "kombination") {
    /** Erzeugt das Zellenpaar Zielbezeichnung und Lösungsmarkierung. */
    const zielPaar = (eintrag, key) => {
      const hatZiel =
        Array.isArray(eintrag.ziele) && eintrag.ziele.includes(key);
      const inhalt = loesung && hatZiel ? "X" : "&nbsp;";
      return `<td style="${zellStil}"><strong>${key}:</strong></td><td style="${zellStil} text-align:center; font-weight:bold;">${inhalt}</td>`;
    };
    const zeilen = eintraege
      .map((eintrag, i) => {
        const antwort = loesung ? invMoodleEsc(eintrag.artName) : "";
        return `<tr>
          <td rowspan="3" style="${zellStil} text-align:center;">${i + 1}</td>
          <td colspan="6" style="${zellStil}">${invMoodleEsc(eintrag.text)}</td>
        </tr>
        <tr>
          <td colspan="6" style="${zellStil}"><strong>Investitionsart:</strong> ${antwort}</td>
        </tr>
        <tr>
          ${zielPaar(eintrag, "ökonomisch")}
          ${zielPaar(eintrag, "ökologisch")}
          ${zielPaar(eintrag, "sozial")}
        </tr>`;
      })
      .join("");
    return `<table style="width:100%; max-width:760px; border-collapse:collapse; table-layout:fixed; font-family:Arial,sans-serif; font-size:15px; background-color:#fff;">
      <colgroup>
        <col style="width:6%;" /><col style="width:18%;" /><col style="width:13%;" />
        <col style="width:18%;" /><col style="width:13%;" /><col style="width:18%;" /><col style="width:14%;" />
      </colgroup>
      <thead>
        <tr>
          <th style="${kopfStil} text-align:center;">Nr.</th>
          <th colspan="6" style="${kopfStil}">Investitionssituation</th>
        </tr>
      </thead>
      <tbody>${zeilen}</tbody>
    </table>`;
  }

  const istArten = art === "arten";
  const spalte2 = istArten ? "Investitionsvorhaben" : "Investitionsziel";
  const spalte3 = istArten ? "Investitionsart" : "Kategorie";
  const zeilen = eintraege
    .map((eintrag, i) => {
      const antwort = loesung
        ? `<td style="${zellStil}">${invMoodleEsc(eintrag.kategorieName)}</td>`
        : leer;
      return `<tr>
        <td style="${zellStil} text-align:center;">${i + 1}</td>
        <td style="${zellStil}">${invMoodleEsc(eintrag.text)}</td>
        ${antwort}
      </tr>`;
    })
    .join("");
  return `<table style="width:100%; max-width:760px; border-collapse:collapse; font-family:Arial,sans-serif; font-size:15px; background-color:#fff;">
    <thead>
      <tr>
        <th style="${kopfStil} width:40px; text-align:center;">Nr.</th>
        <th style="${kopfStil}">${spalte2}</th>
        <th style="${kopfStil} width:170px;">${spalte3}</th>
      </tr>
    </thead>
    <tbody>${zeilen}</tbody>
  </table>`;
}

/** Baut das Moodle-XML einer Freitextaufgabe mit Antwortvorlage und Lösungsinfo. */
function invBaueFreitextXml(art, eintraege) {
  const basis = invMoodleIdBasis();
  const anweisung =
    art === "kombination"
      ? "Ordne den folgenden Investitionssituationen jeweils die Investitionsart zu und kreuze die verfolgten Investitionsziele an. Eine Investition kann mehrere Ziele gleichzeitig verfolgen."
      : art === "arten"
        ? "Ordne die folgenden Investitionen den drei Investitionsarten zu: Erweiterungsinvestition, Ersatzinvestition oder Rationalisierungsinvestition."
        : "Ordne jedes der folgenden Investitionsziele der passenden Kategorie zu: ökologisch, ökonomisch oder sozial.";
  const titel = `${MOODLE_INV_PRAEFIX}${basis}Freitext`;
  const punkte =
    eintraege.length * (art === "kombination" ? 2 : 1);
  const vorlage = invMoodleAntwortTabelle(art, eintraege, false);
  const loesung = invMoodleAntwortTabelle(art, eintraege, true);
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${invMoodleEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${invMoodleCdata(`<p>${invMoodleEsc(anweisung)}</p>`)}</text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responserequired>1</responserequired>\n`;
  xml += `    <responsefieldlines>20</responsefieldlines>\n`;
  xml += `    <attachments>0</attachments>\n`;
  xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
  xml += `    <maxbytes>0</maxbytes>\n`;
  xml += `    <filetypeslist></filetypeslist>\n`;
  xml += `    <responsetemplate format="html">\n      <text>${invMoodleCdata(vorlage)}</text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${invMoodleCdata(loesung)}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

/** Exportiert die zuletzt erzeugte Aufgabe als Moodle-Freitext-XML-Datei. */
function exportiereMoodleFreitext() {
  if (!letzteInvestitionen.eintraege.length) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const xml = invBaueFreitextXml(
    letzteInvestitionen.art,
    letzteInvestitionen.eintraege,
  );
  const d = new Date();
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `freitext-investitionen-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;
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
window.exportiereMoodleFreitext = exportiereMoodleFreitext;

// ============================================================================
// SCORM-EXPORT
// ============================================================================

/** Exportiert die zuletzt erzeugte Aufgabe als SCORM-Paket über `SCORMExport`. */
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
  const istKombi = letzteInvestitionen.art === "kombination";
  const artenOptionen = [
    "Erweiterungsinvestition",
    "Ersatzinvestition",
    "Rationalisierungsinvestition",
  ];
  let faelle;

  if (istKombi) {
    const zielOptionen = ["ökonomisch", "ökologisch", "sozial"];
    faelle = letzteInvestitionen.eintraege.map((e) => {
      const richtigeZiele = Array.isArray(e.ziele) ? e.ziele : [];
      return {
        text: e.text,
        teile: [
          {
            typ: "auswahl",
            titel: "",
            text: "Wähle die richtige Investitionsart aus.",
            label: "Investitionsart",
            optionen: artenOptionen,
            richtig: artenOptionen.indexOf(e.artName),
            punkte: 1,
          },
          {
            typ: "luecke",
            titel: "",
            text: "Kreuze die verfolgten Investitionsziele an (Mehrfachauswahl möglich).",
            luecken: [
              {
                id: "ziele",
                label: "Investitionsziele",
                optionen: zielOptionen,
                richtig: richtigeZiele
                  .map((z) => zielOptionen.indexOf(z))
                  .filter((i) => i >= 0),
                mehrfach: true,
                punkte: 1,
              },
            ],
          },
        ],
      };
    });
  } else {
    const optionen = istArten
      ? artenOptionen
      : ["ökologisch", "ökonomisch", "sozial"];
    const text = istArten
      ? "Ordne das Investitionsvorhaben der richtigen Investitionsart zu."
      : "Ordne das Investitionsziel der richtigen Kategorie zu.";
    const label = istArten ? "Investitionsart" : "Kategorie";

    faelle = letzteInvestitionen.eintraege.map((e) => ({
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
  }

  window.SCORMExport.exportiereScormPaket({
    titel: istKombi
      ? "Investitionen in Sachanlagen – Investitionsart und Investitionsziel"
      : istArten
        ? "Investitionen in Sachanlagen – Investitionsarten"
        : "Investitionen in Sachanlagen – Investitionsziele",
    dateiPraefix: istKombi
      ? "investitionen-kombination"
      : istArten
        ? "investitionsarten"
        : "investitionsziele",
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

  /** Füllt die Auswahl und zeigt die erste Aufgabe an. */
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
