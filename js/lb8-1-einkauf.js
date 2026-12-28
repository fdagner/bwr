/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
// Source-derived values; review when the underlying legal basis changes.
let kunde = "<i>[Modellunternehmen]</i>";

// Source-derived values; review when the underlying legal basis changes.
let letzteWerkstoffArtEinkauf = "";
let letzteWerkstoffKuerzelEinkauf = null;

// Source-derived values; review when the underlying legal basis changes.
let modusUeberschreibung = null;
const EINKAUF_MODI = [
  "buchungssatz",
  "einkaufskalkulation",
  "skontobuchungssatz",
];
/**
 * Implements getModus.
 *
 * @returns {unknown}
 */
function getModus() {
  return (
    modusUeberschreibung ||
    document.getElementById("buchungsoptionDropdown").value
  );
}

// ============================================================================
// User-defined companies - integration
// ============================================================================

// Retrieves user-defined companies from `localStorage`

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", () => {
  const kaeuferSelect = document.getElementById("einkaufKaeufer");

  // Source-derived values; review when the underlying legal basis changes.
  if (kaeuferSelect && kaeuferSelect.value) {
    kunde = kaeuferSelect.value.trim();
  }

  // Source-derived values; review when the underlying legal basis changes.
  kaeuferSelect.addEventListener("change", () => {
    kunde = kaeuferSelect.value.trim() || "";
    leereBezeichnungsfelder();
    if (kaeuferSelect.value.trim())
      fillBezeichnungsfelderEinkauf(kaeuferSelect.value.trim());
  });

  document
    .querySelectorAll(".werkstoff-bezeichnung-toggle")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const konto = button.dataset.werkstoff;
        if (!konto) return;
        const checkboxes = [0, 1, 2]
          .map((i) => document.getElementById(`aktiv${konto}_${i}`))
          .filter(Boolean);
        if (!checkboxes.length) return;
        const neueAktivierung = !checkboxes.some((cb) => cb.checked);
        checkboxes.forEach((cb) => {
          cb.checked = neueAktivierung;
        });
      });
    });
});

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements fillBezeichnungsfelderEinkauf.
 *
 * @param {any} unternehmensName
 * @returns {unknown}
 */
function fillBezeichnungsfelderEinkauf(unternehmensName) {
  if (!unternehmensName || !yamlData?.length) return;
  const eintrag = yamlData.find(
    (e) => e.unternehmen?.name === unternehmensName,
  );
  const werkstoffe = eintrag?.unternehmen?.werkstoffe;
  if (!werkstoffe) return;

  ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
    const liste = werkstoffe[konto];
    if (!Array.isArray(liste)) return;
    [0, 1, 2].forEach((i) => {
      const el = document.getElementById(`bezeichnung${konto}_${i}`);
      if (el) {
        // Hier greifen wir nun auf .name zu, falls es ein Objekt ist, ansonsten direkt auf den Wert (Fallback)
        const wert = liste[i];
        el.value =
          typeof wert === "object" && wert !== null
            ? (wert.name ?? "")
            : (wert ?? "");
      }
    });
  });
}

/**
 * Implements leereBezeichnungsfelder.
 *
 * @returns {unknown}
 */
function leereBezeichnungsfelder() {
  ["AWR", "AWF", "AWH", "AWB"].forEach((konto) => {
    [0, 1, 2].forEach((i) => {
      const el = document.getElementById(`bezeichnung${konto}_${i}`);
      if (el) el.value = "";
    });
  });
}

/**
 * Prüft, ob eine einzelne Werkstoff-Bezeichnung für die Generierung
 * angehakt ist. Fehlt die Checkbox, gilt der Eintrag als aktiv.
 *
 * @param {string} kontoKuerzel Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @param {number} index Index des Bezeichnungsfeldes (0–2).
 * @returns {boolean} true, wenn der Eintrag verwendet werden darf.
 */
function istWerkstoffAktiv(kontoKuerzel, index) {
  const checkbox = document.getElementById(`aktiv${kontoKuerzel}_${index}`);
  return !checkbox || checkbox.checked;
}

/**
 * Prüft, ob mindestens eine Bezeichnung einer Werkstoff-Kategorie aktiv ist.
 *
 * @param {string} kategorie Kategorie-Name (z. B. Rohstoffe, von Rohstoffen).
 * @returns {boolean} true, wenn mindestens ein Eintrag angehakt ist.
 */
function istWerkstoffKategorieAktiv(kategorie) {
  const kuerzel = getWerkstoffKuerzel(kategorie);
  if (!kuerzel) return true;
  return [0, 1, 2].some((i) => istWerkstoffAktiv(kuerzel, i));
}

/**
 * Prüft, ob überhaupt mindestens eine Werkstoff-Bezeichnung angehakt ist.
 *
 * @returns {boolean} true, wenn mindestens eine Checkbox aktiv ist.
 */
function istMindestensEinWerkstoffAktiv() {
  return ["AWR", "AWF", "AWH", "AWB"].some((konto) =>
    [0, 1, 2].some((i) => istWerkstoffAktiv(konto, i)),
  );
}

/**
 * Implements getBezeichnungFuerKonto.
 *
 * @param {any} kontoKuerzel
 * @returns {unknown}
 */
function getBezeichnungFuerKonto(kontoKuerzel) {
  // Source-derived values; review when the underlying legal basis changes.
  const kandidaten = [0, 1, 2]
    .map((i) => {
      if (!istWerkstoffAktiv(kontoKuerzel, i)) return "";
      return (
        document
          .getElementById(`bezeichnung${kontoKuerzel}_${i}`)
          ?.value?.trim() || ""
      );
    })
    .filter((v) => v.length > 0);
  if (kandidaten.length > 0)
    return kandidaten[Math.floor(Math.random() * kandidaten.length)];
  return null;
}

/**
 * Implements getWerkstoffAnzeigeName.
 *
 * @param {any} werkstoffTyp
 * @returns {unknown}
 */
function getWerkstoffAnzeigeName(werkstoffTyp) {
  // Source-derived values; review when the underlying legal basis changes.
  const kuerzelMap = {
    Rohstoffe: "AWR",
    Fremdbauteile: "AWF",
    Hilfsstoffe: "AWH",
    Betriebsstoffe: "AWB",
    // auch _2-Varianten abfangen
    "von Rohstoffen": "AWR",
    "von Fremdbauteilen": "AWF",
    "von Hilfsstoffen": "AWH",
    "von Betriebsstoffen": "AWB",
  };
  const kuerzel = kuerzelMap[werkstoffTyp];
  if (!kuerzel) return werkstoffTyp;
  const benutzerdefiniert = getBezeichnungFuerKonto(kuerzel);
  return benutzerdefiniert || werkstoffTyp;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getWerkstoffKuerzel.
 *
 * @param {any} werkstoffTyp
 * @returns {unknown}
 */
function getWerkstoffKuerzel(werkstoffTyp) {
  const kuerzelMap = {
    Rohstoffe: "AWR",
    Fremdbauteile: "AWF",
    Hilfsstoffe: "AWH",
    Betriebsstoffe: "AWB",
    "von Rohstoffen": "AWR",
    "von Fremdbauteilen": "AWF",
    "von Hilfsstoffen": "AWH",
    "von Betriebsstoffen": "AWB",
  };
  return (
    kuerzelMap[werkstoffTyp] ||
    kuerzelMap[(werkstoffTyp || "").replace(/^von\s+/i, "")] ||
    null
  );
}

const anzahlDropdown = document.getElementById("anzahlDropdown");
const mitRabatt = document.getElementById("mitRabatt");
const mitBezugskosten = document.getElementById("mitBezugskosten");
const mitRuecksendung = document.getElementById("mitRuecksendung");
const mitEinkaufskalkulation = document.getElementById(
  "mitEinkaufskalkulation",
);
const Skontobuchungssatz = document.getElementById("mitSkontobuchungssatz");

document.addEventListener("DOMContentLoaded", function () {
  const mitBezugskosten = document.getElementById("mitBezugskosten");
  const mitRuecksendung = document.getElementById("mitRuecksendung");
  const buchungsoptionDropdown = document.getElementById(
    "buchungsoptionDropdown",
  );

  /**
   * Implements updateMitBezugskostenState.
   *
   * @returns {unknown}
   */
  function updateMitBezugskostenState() {
    const istGemischt = getModus() === "gemischt";
    const optionenZeile = document.getElementById("einkaufOptionen");
    if (optionenZeile) {
      optionenZeile.classList.toggle(
        "einkauf-optionen-ausgegraut",
        istGemischt,
      );
    }
    mitRabatt.disabled = istGemischt;

    if (getModus() === "einkaufskalkulation") {
      mitRuecksendung.disabled = true;
      mitRuecksendung.checked = false;
      mitBezugskosten.disabled = false;
    }

    if (getModus() === "skontobuchungssatz") {
      mitBezugskosten.disabled = true;
      mitBezugskosten.checked = false;
      mitRuecksendung.disabled = true;
      mitRuecksendung.checked = false;
    }

    if (getModus() === "buchungssatz") {
      mitBezugskosten.disabled = false;
      mitRuecksendung.disabled = false;
    }

    if (getModus() === "leihverpackung") {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      mitBezugskosten.disabled = true;
      mitBezugskosten.checked = true;
      mitRuecksendung.disabled = true;
      mitRuecksendung.checked = true;
    }

    if (getModus() === "gemischt") {
      mitBezugskosten.disabled = true;
      mitRuecksendung.disabled = true;
    }
  }

  buchungsoptionDropdown.addEventListener("change", updateMitBezugskostenState);

  // Source-derived values; review when the underlying legal basis changes.
  updateMitBezugskostenState();
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    const sel = document.getElementById("einkaufKaeufer");
    if (sel?.value) fillBezeichnungsfelderEinkauf(sel.value.trim());
    zeigeZufaelligenSatz();
  } else {
    // Source-derived values; review when the underlying legal basis changes.
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        // Source-derived values; review when the underlying legal basis changes.
        const sel = document.getElementById("einkaufKaeufer");
        if (sel?.value) fillBezeichnungsfelderEinkauf(sel.value.trim());
        zeigeZufaelligenSatz();
      },
      { once: true },
    );
  }
});

// Auf 2 Dezimalstellen runden

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements getRandomIntegerWithSteps.
 *
 * @param {any} min
 * @param {any} max
 * @param {any} step
 * @returns {unknown}
 */
function getRandomIntegerWithSteps(min, max, step) {
  const range = (max - min) / step;
  return Math.floor(Math.random() * range) * step + min;
}

/**
 * Implements getrandom_Rabatt.
 *
 * @returns {unknown}
 */
function getrandom_Rabatt() {
  return getRandomIntegerWithSteps(5, 25, 5);
}

/**
 * Implements getRandomBezugskosten.
 *
 * @returns {unknown}
 */
function getRandomBezugskosten() {
  return getRandomIntegerWithSteps(10, 50, 5);
}

/**
 * Implements getRandomRuecksendung.
 *
 * @returns {unknown}
 */
function getRandomRuecksendung() {
  return getRandomIntegerWithSteps(10, 75, 5);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Liefert die in der YAML hinterlegte Preisspanne für einen Werkstoff.
 *
 * @param {string} werkstoffName Anzeigename des Werkstoffs.
 * @param {string} [kuerzel] Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @returns {{min: number, max: number}|null} Preisspanne oder null.
 */
function getWerkstoffPreisspanneEinkauf(werkstoffName, kuerzel) {
  if (
    typeof yamlData === "undefined" ||
    !Array.isArray(yamlData) ||
    !werkstoffName
  )
    return null;
  const normalisiere = (wert) =>
    String(wert || "")
      .replace(/^von\s+/i, "")
      .trim()
      .toLowerCase();
  const gesucht = normalisiere(werkstoffName);
  if (!gesucht) return null;
  const kuerzelListe = ["AWR", "AWF", "AWH", "AWB"];
  const reihenfolge =
    kuerzel && kuerzelListe.includes(kuerzel)
      ? [kuerzel, ...kuerzelListe.filter((k) => k !== kuerzel)]
      : kuerzelListe;

  for (const key of reihenfolge) {
    for (const eintrag of yamlData) {
      const liste = eintrag.unternehmen?.werkstoffe?.[key];
      if (!Array.isArray(liste)) continue;
      for (const werkstoff of liste) {
        if (
          !werkstoff ||
          typeof werkstoff !== "object" ||
          normalisiere(werkstoff.name) !== gesucht
        )
          continue;
        const min = Number(String(werkstoff.preis_min ?? "").replace(",", "."));
        const max = Number(String(werkstoff.preis_max ?? "").replace(",", "."));
        if (Number.isFinite(min) && Number.isFinite(max) && max >= min && max > 0)
          return { min, max };
      }
    }
  }
  return null;
}

/**
 * Implements generateRandomNettoWert.
 *
 * @param {string} [werkstoffName] Anzeigename des Werkstoffs.
 * @param {string} [kuerzel] Konto-/Werkstoffkürzel.
 * @returns {number} Zufälliger Listenpreis in Euro.
 */
function generateRandomNettoWert(werkstoffName, kuerzel) {
  const spanne = getWerkstoffPreisspanneEinkauf(werkstoffName, kuerzel);
  if (spanne) {
    const min = Math.ceil(spanne.min);
    const max = Math.floor(spanne.max);
    if (max >= min) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    return Math.round(spanne.min * 100) / 100;
  }
  return Math.round(Math.random() * 49 + 2) * 100;
}

/**
 * Wählt eine realistische Bestellmenge passend zur Einheit und Preisspanne.
 * Ohne YAML-Preisspanne bleibt es bei Menge 1 (bisheriges Verhalten).
 *
 * @param {string} einheit Einheit des Werkstoffs.
 * @param {number} einzelpreis Einzelpreis in Euro.
 * @param {boolean} hatPreisspanne Ob eine YAML-Preisspanne gefunden wurde.
 * @returns {number} Bestellmenge.
 */
function generateRandomMengeEinkauf(einheit, einzelpreis, hatPreisspanne) {
  if (!hatPreisspanne) return 1;
  const e = String(einheit || "").trim().toLowerCase();
  let kandidaten;
  if (e === "liter" || e === "l") {
    kandidaten = [50, 100, 150, 200];
  } else if (
    e === "kg" ||
    e === "m²" ||
    e === "m2" ||
    e === "m" ||
    e === "m³" ||
    e === "m3" ||
    e === "rm"
  ) {
    kandidaten = [20, 50, 100, 200];
  } else if (e === "mwh") {
    kandidaten = [5, 10, 20, 50];
  } else if (e === "krt." || e === "karton") {
    kandidaten = [10, 20, 30, 50];
  } else if (e === "eimer" || e === "set" || e === "t") {
    kandidaten = [5, 10, 20, 30];
  } else {
    kandidaten = [10, 20, 50, 100];
  }
  const passend = kandidaten.filter(
    (menge) => menge * einzelpreis <= 50000,
  );
  if (passend.length > 0) {
    return passend[Math.floor(Math.random() * passend.length)];
  }
  return Math.max(2, Math.floor(50000 / Math.max(1, einzelpreis)));
}

// Source-derived values; review when the underlying legal basis changes.

// Auf 2 Dezimalstellen runden

// Kontenplan
// Source-derived values; review when the underlying legal basis changes.
const VE = kontoLabel("4400"); // Verbindlichkeiten aus LL
const KA = kontoLabel("2880"); // Kasse
const BK = kontoLabel("2800"); // Bank
const VORST = kontoLabel("2600"); // Vorsteuer

const kontenWerkstoffe = {
  Rohstoffe: {
    Hauptkonto: kontoLabel("6000"),
    Unterkonto: kontoLabel("6001"),
    Nachlasskonto: kontoLabel("6002"),
  },
  Fremdbauteile: {
    Hauptkonto: kontoLabel("6010"),
    Unterkonto: kontoLabel("6011"),
    Nachlasskonto: kontoLabel("6012"),
  },
  Hilfsstoffe: {
    Hauptkonto: kontoLabel("6020"),
    Unterkonto: kontoLabel("6021"),
    Nachlasskonto: kontoLabel("6022"),
  },
  Betriebsstoffe: {
    Hauptkonto: kontoLabel("6030"),
    Unterkonto: kontoLabel("6031"),
    Nachlasskonto: kontoLabel("6032"),
  },
};

const kontenWerkstoffe_2 = {
  "von Rohstoffen": {
    Hauptkonto: kontoLabel("6000"),
    Unterkonto: kontoLabel("6001"),
    Nachlasskonto: kontoLabel("6002"),
  },
  "von Fremdbauteilen": {
    Hauptkonto: kontoLabel("6010"),
    Unterkonto: kontoLabel("6011"),
    Nachlasskonto: kontoLabel("6012"),
  },
  "von Hilfsstoffen": {
    Hauptkonto: kontoLabel("6020"),
    Unterkonto: kontoLabel("6021"),
    Nachlasskonto: kontoLabel("6022"),
  },
  "von Betriebsstoffen": {
    Hauptkonto: kontoLabel("6030"),
    Unterkonto: kontoLabel("6031"),
    Nachlasskonto: kontoLabel("6032"),
  },
};

let kontenZahlung;
/**
 * Implements inputChangeCategory.
 *
 * @returns {unknown}
 */
function inputChangeCategory() {
  if (
    getModus() === "einkaufskalkulation" ||
    getModus() === "skontobuchungssatz"
  ) {
    kontenZahlung = {
      ", wobei eine Eingangsrechnung eingeht": VE,
      ". Die Werkstoffe werden geliefert und der Lieferer sendet eine Eingangsrechnung":
        VE,
      ", wobei die Rechnung des Lieferers eingeht": VE,
    };
  } else {
    kontenZahlung = {
      "per Barzahlung": KA,
      "per Banküberweisung": BK,
      "gegen Rechnung": VE,
      "auf Rechnung": VE,
      "auf Ziel": VE,
      "per Eingangsrechnung": VE,
      "per Rechnung": VE,
    };
  }
}

/**
 * Implements erstelleZufallssatz.
 *
 * @returns {unknown}
 */
function erstelleZufallssatz() {
  inputChangeCategory();
  let random_Rabatt = getrandom_Rabatt();
  let random_Bezugskosten = getRandomBezugskosten();
  let randomSk = Math.random();
  let random_Skonto = randomSk < 0.5 ? 2 : 3;
  random_Bezugskosten = formatCurrency(random_Bezugskosten);
  // Arrays mit verschiedenen Teilen des Satzes
  const array_Subjekt = [
    `${kunde} kauft`,
    `${kunde} bezieht `,
    `${kunde} kauft `,
    `${kunde} erwirbt `,
    `Ein Lieferant sendet an ${kunde} `,
  ];
  const array_Subjekt_2 = [
    `${kunde} kauft`,
    `${kunde} bezieht `,
    `${kunde} kauft `,
    `${kunde} erwirbt `,
    `Ein Lieferant sendet an ${kunde} `,
  ];
  const array_Subjekt_3 = [
    `Berechne den Einstandspreis: ${kunde} erhält ein Angebot für `,
    `Berechne den Einstandspreis, wenn ${kunde} ein Angebot erhält für `,
  ];
  const array_Subjekt_4 = [
    "Berechne den Einstandspreis: Unser Lieferant sendet ein Angebot für den Bezug von",
    "Berechne den Einstandspreis eines Angebots für den Kauf von",
  ];
  const array_Subjekt_5 = [
    `${kunde} bezahlt die Rechnung per Banküberweisung innerhalb der Skontofrist mit ${random_Skonto} % Skonto`,
    `Die Rechnung wird mit ${random_Skonto} % Skonto per Banküberweisung ausgeglichen`,
    `Der Rechnungsausgleich erfolgt mit ${random_Skonto} % Skonto per Bank`,
  ];
  const array_Werkstoffe = Object.keys(kontenWerkstoffe);
  const array_Werkstoffe_2 = Object.keys(kontenWerkstoffe_2);
  const array_Supply_Wert = [
    "im Wert von",
    "mit",
    "in Höhe von",
    "mit einem Warenwert von ",
    " ",
  ];
  const array_Zahlung = Object.keys(kontenZahlung);
  // Source-derived values; review when the underlying legal basis changes.
  const array_ZahlungLeihverpackung = array_Zahlung.filter(
    (k) => kontenZahlung[k] === VE,
  );
  const array_Supply_Rabatt = [`, abzüglich ${random_Rabatt} % Rabatt`];
  const array_Supply_Rabatt_2 = [
    `. Ausgehandelt wurden zusätzlich ${random_Rabatt} % Treuerabatt`,
    `. ${random_Rabatt} % Sonderrabatt werden gewährt`,
    `. ${random_Rabatt} % Rabatt können abgezogen werden`,
    `. Der Lieferer gewährt ${random_Rabatt} % Kundenrabatt`,
    `. ${kunde} hat zudem ${random_Rabatt} % Rabatt ausgehandelt`,
  ];
  const array_Supply_Skonto = [
    `. ${random_Skonto} % Skonto können abgezogen werden`,
    `. ${kunde} kann außerdem ${random_Skonto} % Skonto abziehen`,
    `. Der Skonto beträgt ${random_Skonto} %`,
  ];
  const array_Supply_Bezugskosten = [
    `. Versandkosten mit netto ${random_Bezugskosten} fallen darüberhinaus an`,
    `. ${kunde} zahlt zudem zusätzlich Verpackungskosten in Höhe von ${random_Bezugskosten} netto`,
    `. Transportversicherung und Rollgeld betragen darüber hinaus netto ${random_Bezugskosten}`,
    `. Die Leihverpackung in Höhe von ${random_Bezugskosten} netto wird zusätzlich berechnet`,
    `. Netto ${random_Bezugskosten} an Transportkosten werden zusätzlich berechnet`,
    `. Versandkosten in Höhe von netto ${random_Bezugskosten} fallen darüber hinaus an`,
    `. Es fallen des Weiteren Frachtgebühren in Höhe von netto ${random_Bezugskosten} an`,
    `. Es werden noch netto ${random_Bezugskosten} an Versandkosten berechnet`,
  ];

  // Source-derived values; review when the underlying legal basis changes.
  const selectedarray_Subjekt =
    Math.random() < 0.5 ? array_Subjekt : array_Subjekt_2;
  const selectedarray_WerkstoffeBasis =
    selectedarray_Subjekt === array_Subjekt_2
      ? array_Werkstoffe_2
      : array_Werkstoffe;
  let selectedarray_Werkstoffe = selectedarray_WerkstoffeBasis;
  // Source-derived values; review when the underlying legal basis changes.
  if (getModus() === "leihverpackung") {
    selectedarray_Werkstoffe = selectedarray_Werkstoffe.filter(
      (w) => !w.includes("Betriebsstoffe"),
    );
  }
  const verfuegbareWerkstoffe = selectedarray_Werkstoffe.filter(
    istWerkstoffKategorieAktiv,
  );
  if (
    verfuegbareWerkstoffe.length > 0 &&
    verfuegbareWerkstoffe.length < selectedarray_Werkstoffe.length
  ) {
    selectedarray_Werkstoffe = verfuegbareWerkstoffe;
  }
  const selectedarray_Angebot =
    selectedarray_Werkstoffe === array_Werkstoffe
      ? array_Subjekt_3
      : array_Subjekt_4;
  // Source-derived values; review when the underlying legal basis changes.
  const randomSubjekt =
    selectedarray_Subjekt[
      Math.floor(Math.random() * selectedarray_Subjekt.length)
    ];
  const randomAngebot =
    selectedarray_Angebot[
      Math.floor(Math.random() * selectedarray_Angebot.length)
    ];
  const randomWerkstoff =
    selectedarray_Werkstoffe[
      Math.floor(Math.random() * selectedarray_Werkstoffe.length)
    ];
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  letzteWerkstoffArtEinkauf = (randomWerkstoff || "").replace(/^von\s+/i, "");
  if (!letzteWerkstoffArtEinkauf.endsWith("n"))
    letzteWerkstoffArtEinkauf += "n";
  const werkstoffAnzeigeName = getWerkstoffAnzeigeName(randomWerkstoff);
  letzteWerkstoffKuerzelEinkauf = getWerkstoffKuerzel(randomWerkstoff);
  const randomSupply_Wert =
    array_Supply_Wert[Math.floor(Math.random() * array_Supply_Wert.length)];
  const antwortWerkstoff =
    kontenWerkstoffe[randomWerkstoff]?.Hauptkonto ||
    kontenWerkstoffe_2[randomWerkstoff]?.Hauptkonto;
  const antwortBezugskosten =
    kontenWerkstoffe[randomWerkstoff]?.Unterkonto ||
    kontenWerkstoffe_2[randomWerkstoff]?.Unterkonto;
  const antwortSkontobuchungssatz =
    kontenWerkstoffe[randomWerkstoff]?.Nachlasskonto ||
    kontenWerkstoffe_2[randomWerkstoff]?.Nachlasskonto;
  const randomSkontobuchungssatz =
    array_Subjekt_5[Math.floor(Math.random() * array_Subjekt_5.length)];
  const nettoOderBrutto = mitRabatt.checked
    ? "Netto"
    : Math.random() < 0.5
      ? "Netto"
      : "Brutto";
  const spanneWerkstoff = getWerkstoffPreisspanneEinkauf(
    werkstoffAnzeigeName,
    letzteWerkstoffKuerzelEinkauf,
  );
  const einheitWerkstoff =
    getWerkstoffEinheitEinkauf(
      werkstoffAnzeigeName,
      letzteWerkstoffKuerzelEinkauf,
    ) || "PAL";
  const einzelpreis = generateRandomNettoWert(
    werkstoffAnzeigeName,
    letzteWerkstoffKuerzelEinkauf,
  );
  const menge = generateRandomMengeEinkauf(
    einheitWerkstoff,
    einzelpreis,
    !!spanneWerkstoff,
  );
  const Wert = menge * einzelpreis;
  const nettoWert = formatCurrency(Wert);
  const einzelpreisWert = formatCurrency(einzelpreis);
  const mengeFormatiert = menge.toLocaleString("de-DE");
  const mengenEinheitText = `${mengeFormatiert} ${einheitWerkstoff}`;
  let bruttoWert = formatCurrency(Math.round((Wert * UST_REGEL) / 100 + Wert));
  let randomNettowert;

  // Anzeige wenn Brutto oder Netto
  randomNettowert =
    nettoOderBrutto === "Netto" ? `${nettoWert} netto` : `brutto ${bruttoWert}`;
  randomNettowertbeiAngebot = `Listenpreis ${nettoWert} netto`;

  const array_ZahlungBasis =
    getModus() === "leihverpackung"
      ? array_ZahlungLeihverpackung
      : array_Zahlung;
  const randomZahlung =
    array_ZahlungBasis[Math.floor(Math.random() * array_ZahlungBasis.length)];
  const antwortZahlung = kontenZahlung[randomZahlung];

  let randomSupply_Rabatt;
  let randomSupply_Rabatt_2;
  let berechnung_nettoWert;

  // Berechnung mit Rabatt
  if (mitRabatt.checked) {
    randomSupply_Rabatt =
      array_Supply_Rabatt[
        Math.floor(Math.random() * array_Supply_Rabatt.length)
      ];
    randomSupply_Rabatt_2 =
      array_Supply_Rabatt_2[
        Math.floor(Math.random() * array_Supply_Rabatt_2.length)
      ];
    berechnung_nettoWert = (Wert * (100 - parseFloat(random_Rabatt))) / 100;
    berechnung_nettoWert = roundToTwoDecimals(berechnung_nettoWert);
  } else {
    random_Rabatt = 0;
    randomSupply_Rabatt = "";
    randomSupply_Rabatt_2 = "";
    berechnung_nettoWert = Wert;
    berechnung_nettoWert = roundToTwoDecimals(berechnung_nettoWert);
  }
  let randomSupply_Skonto =
    array_Supply_Skonto[Math.floor(Math.random() * array_Supply_Skonto.length)];
  let antwortNettowert = formatCurrency(berechnung_nettoWert);
  let berechnung_skontoBetrag = (random_Skonto / 100) * berechnung_nettoWert;
  berechnung_skontoBetrag = roundToTwoDecimals(berechnung_skontoBetrag);
  let berechnung_skontoBetrag_brutto =
    berechnung_skontoBetrag + (berechnung_skontoBetrag * UST_REGEL) / 100;
  berechnung_skontoBetrag_brutto = roundToTwoDecimals(
    berechnung_skontoBetrag_brutto,
  );
  let berechnung_vorsteuer_berichtigung =
    berechnung_skontoBetrag_brutto - berechnung_skontoBetrag;
  let vorsteuer_berichtigung = formatCurrency(
    berechnung_vorsteuer_berichtigung,
  );
  let skontoBetrag_brutto = formatCurrency(berechnung_skontoBetrag_brutto);

  let skontoBetrag = formatCurrency(berechnung_skontoBetrag);
  let berechnung_bareinkaufspreis =
    berechnung_nettoWert - berechnung_skontoBetrag;
  let bareinkaufspreis = formatCurrency(berechnung_bareinkaufspreis);
  let berechnung_USTWert = (berechnung_nettoWert * UST_REGEL) / 100;
  berechnung_USTWert = roundToTwoDecimals(berechnung_USTWert);
  let berechnung_bruttoWert = berechnung_nettoWert + berechnung_USTWert;
  let randomSupply_Bezugskosten;

  // Berechnung mit Bezugskosten
  if (mitBezugskosten.checked) {
    if (getModus() === "leihverpackung") {
      // Source-derived values; review when the underlying legal basis changes.
      randomSupply_Bezugskosten = `. Die Leihverpackung in Höhe von ${random_Bezugskosten} netto wird zusätzlich berechnet`;
    } else {
      randomSupply_Bezugskosten =
        array_Supply_Bezugskosten[
          Math.floor(Math.random() * array_Supply_Bezugskosten.length)
        ];
    }
    berechnung_USTWert =
      ((berechnung_nettoWert + parseFloat(random_Bezugskosten)) * UST_REGEL) /
      100;
    berechnung_USTWert = roundToTwoDecimals(berechnung_USTWert);
    berechnung_bruttoWert =
      berechnung_nettoWert +
      berechnung_USTWert +
      parseFloat(random_Bezugskosten);
    bruttoWert = roundToTwoDecimals(
      Math.round((Wert * UST_REGEL) / 100 + Wert) +
        (parseFloat(random_Bezugskosten) * UST_REGEL) / 100 +
        parseFloat(random_Bezugskosten),
    );
    bruttoWert = formatCurrency(bruttoWert);
  } else {
    random_Bezugskosten = 0;
    randomSupply_Bezugskosten = "";
    berechnung_USTWert = berechnung_USTWert;
  }
  let bezugskostenWert = formatCurrency(random_Bezugskosten);
  let berechnung_rabattWert =
    (parseFloat(nettoWert.replace(/[^\d,-]/g, "")) * random_Rabatt) / 100;
  let rabattWert = formatCurrency(berechnung_rabattWert);
  let berechnung_einstandspreis =
    berechnung_bareinkaufspreis + parseFloat(random_Bezugskosten);
  let einstandspreis = formatCurrency(berechnung_einstandspreis);
  let USTWert = formatCurrency(berechnung_USTWert);
  let ueberweisungsbetrag_berechnung =
    berechnung_bruttoWert - berechnung_skontoBetrag_brutto;
  let ueberweisungsbetrag = formatCurrency(ueberweisungsbetrag_berechnung);
  let antwortBruttowert = formatCurrency(berechnung_bruttoWert);

  let randomRuecksendungProzent = getRandomRuecksendung();

  // Source-derived values; review when the underlying legal basis changes.
  const randomAngebotSatz = Math.random();

  let angebotSatz;
  angebotSatz = `<ol style="list-style-type: lower-latin; margin: 0; padding-left: 24px;">`;
  if (randomAngebotSatz < 0.33) {
    angebotSatz += `<li>${randomAngebot} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomSupply_Wert} ${randomNettowertbeiAngebot} ${randomSupply_Rabatt} ${randomSupply_Skonto} ${randomSupply_Bezugskosten}.</li><li>Bilde den Buchungssatz: ${kunde} akzeptiert das Angebot ${randomZahlung}.</li>`;
  } else if (randomAngebotSatz < 0.66) {
    angebotSatz += `<li>${randomAngebot} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomSupply_Wert} ${randomNettowertbeiAngebot} ${randomSupply_Rabatt_2} ${randomSupply_Skonto} ${randomSupply_Bezugskosten}.</li><li>Bilde den Buchungssatz: ${kunde} gibt die Bestellung in Auftrag ${randomZahlung}.</li>`;
  } else {
    angebotSatz += `<li>${randomAngebot} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomSupply_Wert} ${randomNettowertbeiAngebot} ${randomSupply_Rabatt_2} ${randomSupply_Skonto} ${randomSupply_Bezugskosten}.</li><li>${kunde} nimmt das Angebot an ${randomZahlung}. Bilde den Buchungssatz!</li>`;
  }
  angebotSatz += `</ol>`;

  let zufaelligerSatz;
  const randomValue = Math.random();
  if (randomValue < 0.33) {
    zufaelligerSatz = `${randomSubjekt} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomZahlung} ${randomSupply_Wert} ${randomNettowert} ${randomSupply_Rabatt} ${randomSupply_Bezugskosten}.`;
  } else if (randomValue < 0.66) {
    zufaelligerSatz = `${randomSubjekt} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomSupply_Wert} ${randomNettowert} ${randomZahlung} ${randomSupply_Rabatt_2} ${randomSupply_Bezugskosten}.`;
  } else {
    zufaelligerSatz = `${randomSubjekt} ${mengenEinheitText} ${werkstoffAnzeigeName} ${randomZahlung} ${randomSupply_Wert} ${randomNettowert} ${randomSupply_Rabatt_2} ${randomSupply_Bezugskosten}.`;
  }

  let ruecksendungSatz;
  const randomRuecksendung = Math.random();
  let USTWertRuecksendung;
  let zieleinkaufspreis_Ruecksendung = berechnung_nettoWert;
  let berechnung_bruttoWertRuecksendung = berechnung_bruttoWert;
  if (randomRuecksendung < 0.33) {
    ruecksendungSatz = `Aufgrund einer Falschlieferung sendet ${kunde} alle Werkstoffe`;
    randomRuecksendungProzent = 100;
    zieleinkaufspreis_Ruecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * randomRuecksendungProzent) / 100,
    );
    USTWertRuecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * 19) / 100,
    );
    berechnung_bruttoWertRuecksendung =
      USTWertRuecksendung + zieleinkaufspreis_Ruecksendung;
    USTWertRuecksendung = formatCurrency(USTWertRuecksendung);
    zieleinkaufspreis_Ruecksendung = formatCurrency(
      zieleinkaufspreis_Ruecksendung,
    );
    berechnung_bruttoWertRuecksendung = formatCurrency(
      berechnung_bruttoWertRuecksendung,
    );
  } else if (randomRuecksendung < 0.66) {
    ruecksendungSatz = `Aufgrund eines Sachmangels sendet ${kunde} ${randomRuecksendungProzent} % der Werkstoffe `;
    zieleinkaufspreis_Ruecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * randomRuecksendungProzent) / 100,
    );
    USTWertRuecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * 19) / 100,
    );
    berechnung_bruttoWertRuecksendung =
      USTWertRuecksendung + zieleinkaufspreis_Ruecksendung;
    USTWertRuecksendung = formatCurrency(USTWertRuecksendung);
    zieleinkaufspreis_Ruecksendung = formatCurrency(
      zieleinkaufspreis_Ruecksendung,
    );
    berechnung_bruttoWertRuecksendung = formatCurrency(
      berechnung_bruttoWertRuecksendung,
    );
  } else {
    ruecksendungSatz = `${kunde} sendet ${randomRuecksendungProzent} % der Werkstoffe `;
    zieleinkaufspreis_Ruecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * randomRuecksendungProzent) / 100,
    );
    USTWertRuecksendung = roundToTwoDecimals(
      (zieleinkaufspreis_Ruecksendung * 19) / 100,
    );
    berechnung_bruttoWertRuecksendung =
      USTWertRuecksendung + zieleinkaufspreis_Ruecksendung;
    USTWertRuecksendung = formatCurrency(USTWertRuecksendung);
    zieleinkaufspreis_Ruecksendung = formatCurrency(
      zieleinkaufspreis_Ruecksendung,
    );
    berechnung_bruttoWertRuecksendung = formatCurrency(
      berechnung_bruttoWertRuecksendung,
    );
  }

  const randomSkontoSatz = Math.random();
  skontoSatz = `<ol style="list-style-type: lower-latin; margin: 0; padding-left: 24px;">`;
  if (randomSkontoSatz < 0.33) {
    skontoSatz += `<li>Bilde den Buchungssatz zum Geschäftsfall.</li><li>Bilde den Buchungssatz: ${randomSkontobuchungssatz}.</li>`;
  } else if (randomSkontoSatz < 0.66) {
    skontoSatz += `<li>Bilde den Buchungssatz zum Geschäftsfall.</li><li>${randomSkontobuchungssatz}. Bilde den Buchungssatz.</li>`;
  } else {
    skontoSatz += `<li>Bilde den Buchungssatz zum Geschäftsfall.</li><li>Bilde den Buchungssatz: ${randomSkontobuchungssatz}.</li>`;
  }
  skontoSatz += `</ol>`;

  const listeneinkaufspreis = `${nettoWert}`;
  const antwort_rabattWert = `${rabattWert}`;
  const antwort_rabattSatz = `${random_Rabatt}`;
  const antwort_skontoSatz = `${random_Skonto}`;
  const antwort_skontoBetrag = `${skontoBetrag}`;
  const antwort_skontoBetrag_brutto = `${skontoBetrag_brutto}`;
  const antwort_vorsteuer_berichtigung = `${vorsteuer_berichtigung}`;
  const antwort_ueberweisungsbetrag = `${ueberweisungsbetrag}`;
  const antwort_bareinkaufspreis = `${bareinkaufspreis}`;
  const antwort_einstandspreis = `${einstandspreis}`;
  const konto_1 = `${antwortWerkstoff}`;
  const zieleinkaufspreis = `${antwortNettowert}`;
  const konto_2 = `${antwortZahlung}`;
  const antwort_bezugskosten = `${antwortBezugskosten}`;
  const konto_Skontobuchungssatz = `${antwortSkontobuchungssatz}`;
  const antwort_bezugskostenWert = `${bezugskostenWert}`;
  const betrag_2 = `${antwortBruttowert}`;

  return [
    zufaelligerSatz,
    angebotSatz,
    ruecksendungSatz,
    skontoSatz,
    listeneinkaufspreis,
    antwort_rabattWert,
    antwort_rabattSatz,
    antwort_skontoSatz,
    antwort_skontoBetrag,
    antwort_skontoBetrag_brutto,
    antwort_vorsteuer_berichtigung,
    antwort_ueberweisungsbetrag,
    antwort_bareinkaufspreis,
    antwort_einstandspreis,
    konto_1,
    zieleinkaufspreis,
    antwort_bezugskosten,
    antwort_bezugskostenWert,
    USTWert,
    konto_2,
    betrag_2,
    konto_Skontobuchungssatz,
    USTWertRuecksendung,
    zieleinkaufspreis_Ruecksendung,
    berechnung_bruttoWertRuecksendung,
    werkstoffAnzeigeName,
    menge,
    einzelpreisWert,
    einheitWerkstoff,
  ];
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) {
    console.warn("yamlData ist leer → keine Unternehmen zum Befüllen");
    return;
  }

  // Sortierung: erst nach Branche, dann nach Name
  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });

  const kaueferSelect = document.getElementById("einkaufKaeufer");

  // Source-derived values; review when the underlying legal basis changes.
  const clearAndAddPlaceholder = (select) => {
    if (!select) return;
    select.innerHTML = "";
    const opt = document.createElement("option");
    opt.value = "";
    opt.text = "— bitte Unternehmen auswählen —";
    opt.disabled = true;
    opt.selected = true;
    select.appendChild(opt);
  };

  clearAndAddPlaceholder(kaueferSelect);

  // Source-derived values; review when the underlying legal basis changes.
  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    if (!u?.name) return;

    const displayText = u.branche
      ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`.trim()
      : `${u.name} ${u.rechtsform || ""}`.trim();

    const option = document.createElement("option");
    option.value = u.name; // Source-derived values; review when the underlying legal basis changes.
    option.textContent = displayText;

    // Source-derived values; review when the underlying legal basis changes.
    option.dataset.id = u.id || "";
    option.dataset.rechtsform = u.rechtsform || "";
    option.dataset.branche = u.branche || "";

    // Source-derived values; review when the underlying legal basis changes.
    if (kaueferSelect) kaueferSelect.appendChild(option.cloneNode(true));
  });

  console.log(`Dropdowns befüllt mit ${sortedCompanies.length} Unternehmen`);
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements getBelegtypAusKonto.
 *
 * @param {any} konto_2
 * @returns {unknown}
 */
function getBelegtypAusKonto(konto_2) {
  if (konto_2 === KA) return "quittung";
  if (konto_2 === BK) return "kontoauszug";
  return "rechnung"; // Source-derived values; review when the underlying legal basis changes.
}

// Mailtext des Angebots (Einkaufskalkulation): der Lieferer (Stammunternehmen)
// versendet das Angebot an das Modellunternehmen mit Listenpreis, ggf. Rabatt
// und Skonto (analog zur Verkaufskalkulation).
/**
 * Liefert die in der YAML hinterlegte Einheit für einen Werkstoff.
 *
 * @param {string} werkstoffName Anzeigename des Werkstoffs.
 * @param {string} [kuerzel] Konto-/Werkstoffkürzel (AWR, AWF, AWH, AWB).
 * @returns {string|null} Einheit oder null, wenn keine eindeutige Einheit gefunden wurde.
 */
function getWerkstoffEinheitEinkauf(werkstoffName, kuerzel) {
  if (
    typeof yamlData === "undefined" ||
    !Array.isArray(yamlData) ||
    !werkstoffName
  )
    return null;
  const normalisiere = (wert) =>
    String(wert || "")
      .replace(/^von\s+/i, "")
      .trim()
      .toLowerCase();
  const gesucht = normalisiere(werkstoffName);
  if (!gesucht) return null;
  const kuerzelListe = ["AWR", "AWF", "AWH", "AWB"];
  const reihenfolge =
    kuerzel && kuerzelListe.includes(kuerzel)
      ? [kuerzel, ...kuerzelListe.filter((k) => k !== kuerzel)]
      : kuerzelListe;

  for (const key of reihenfolge) {
    for (const eintrag of yamlData) {
      const liste = eintrag.unternehmen?.werkstoffe?.[key];
      if (!Array.isArray(liste)) continue;
      for (const werkstoff of liste) {
        if (
          werkstoff &&
          typeof werkstoff === "object" &&
          werkstoff.einheit &&
          normalisiere(werkstoff.name) === gesucht
        ) {
          return String(werkstoff.einheit).trim();
        }
      }
    }
  }

  // Fallback: Einheit nur dann automatisch übernehmen, wenn sie in der
  // gesamten Kategorie eindeutig ist.
  for (const key of reihenfolge) {
    const einheiten = new Set();
    for (const eintrag of yamlData) {
      const liste = eintrag.unternehmen?.werkstoffe?.[key];
      if (!Array.isArray(liste)) continue;
      for (const werkstoff of liste) {
        if (werkstoff?.einheit) einheiten.add(String(werkstoff.einheit).trim());
      }
    }
    if (einheiten.size === 1) return [...einheiten][0];
  }
  return null;
}

/**
 * Implements erzeugeEinkaufAngebotText.
 *
 * @param {any} daten
 * @param {any} werkstoffOverride
 * @returns {unknown}
 */
function erzeugeEinkaufAngebotText(daten, werkstoffOverride) {
  const werkstoff = (
    werkstoffOverride ||
    daten.werkstoff ||
    "Werkstoffe"
  ).replace(/^von\s+/i, "");
  const listeneinkaufspreis = daten.listeneinkaufspreis || "";
  const rabattSatz = daten.rabattSatz || "0";
  const skontoSatz = daten.skontoSatz || "0";
  const einheit =
    daten.einheit ||
    getWerkstoffEinheitEinkauf(
      daten.werkstoff || werkstoff,
      daten.werkstoffKuerzel,
    ) ||
    "PAL";
  const listenpreis =
    daten.einzelpreis || daten.listeneinkaufspreis || "";
  const mengeText = daten.menge
    ? `${Number(daten.menge).toLocaleString("de-DE")} ${einheit} `
    : "";

  let text = `vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen ein Angebot über ${mengeText}${werkstoff}: `;
  text += `Der Listenpreis beträgt ${listenpreis} je ${einheit}. `;
  if (parseFloat(rabattSatz) > 0) {
    text += `Bei dieser Abnahmemenge gewähren wir Ihnen einen Rabatt von ${rabattSatz} %. `;
  }
  if (parseFloat(skontoSatz) > 0) {
    text += `Bei Zahlung innerhalb der Skontofrist gewähren wir Ihnen ${skontoSatz} % Skonto. `;
  }
  text += `Wir freuen uns auf Ihre Bestellung und stehen für Rückfragen gerne zur Verfügung.`;
  return text;
}

function erzeugeURLFuerGeschaeftsfall(
  geschaeftsfallDaten,
  typ = "rechnung",
  isGutschrift = false,
) {
  const params = new URLSearchParams();

  // Belegtyp aus konto_2 ableiten (Angebote öffnen immer die Rechnungs-Vorlage)
  const belegtyp = isGutschrift
    ? "gutschrift"
    : typ === "angebot"
      ? "rechnung"
      : typ !== "rechnung"
        ? typ
        : getBelegtypAusKonto(geschaeftsfallDaten.konto_2 || "");
  params.set("beleg", belegtyp);

  if (typ === "angebot") params.set("vorlage", "angebot1.svg");
  if (isGutschrift || typ === "gutschrift")
    params.set("vorlage", "gutschrift2.svg");

  const kaeuferSelect = document.getElementById("einkaufKaeufer");
  const aktuellesUnternehmenName = kaeuferSelect?.value?.trim();
  const werkstoffName = geschaeftsfallDaten.werkstoff;

  const now = new Date();
  const tag = now.getDate().toString().padStart(2, "0");
  const monat = (now.getMonth() + 1).toString().padStart(2, "0");

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements getUnternehmensNamePerId.
   *
   * @param {any} id
   * @returns {unknown}
   */
  function getUnternehmensNamePerId(id) {
    if (id === undefined || id === null || typeof yamlData === "undefined")
      return null;
    const searchId = String(id).trim();
    const eintrag = yamlData.find(
      (e) => String(e.unternehmen?.id).trim() === searchId,
    );
    return eintrag?.unternehmen?.name || null;
  }

  // Source-derived values; review when the underlying legal basis changes.
  let lieferantenId = null;

  if (
    typeof yamlData !== "undefined" &&
    yamlData.length > 0 &&
    aktuellesUnternehmenName &&
    werkstoffName
  ) {
    const modellUnternehmenEintrag = yamlData.find(
      (e) => e.unternehmen?.name === aktuellesUnternehmenName,
    );

    if (modellUnternehmenEintrag?.unternehmen?.werkstoffe) {
      const werkstoffe = modellUnternehmenEintrag.unternehmen.werkstoffe;
      for (const kontoKey of ["AWR", "AWF", "AWH", "AWB"]) {
        const liste = werkstoffe[kontoKey];
        if (Array.isArray(liste)) {
          const gefunden = liste.find((w) => {
            if (typeof w === "object" && w !== null)
              return w.name === werkstoffName;
            return w === werkstoffName;
          });
          if (
            gefunden &&
            typeof gefunden === "object" &&
            gefunden.stammlieferant
          ) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (
    !lieferantenId &&
    typeof yamlData !== "undefined" &&
    yamlData.length > 0 &&
    werkstoffName
  ) {
    for (const eintrag of yamlData) {
      const werkstoffe = eintrag.unternehmen?.werkstoffe;
      if (!werkstoffe) continue;
      for (const kontoKey of ["AWR", "AWF", "AWH", "AWB"]) {
        const liste = werkstoffe[kontoKey];
        if (Array.isArray(liste)) {
          const gefunden = liste.find((w) =>
            typeof w === "object" && w !== null
              ? w.name === werkstoffName
              : w === werkstoffName,
          );
          if (
            gefunden &&
            typeof gefunden === "object" &&
            gefunden.stammlieferant
          ) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
      if (lieferantenId) break;
    }
  }

  // 1b. Kategorie-basierte Ermittlung (Fallback, falls der Anzeigename des
  //     Werkstoffs kein konkreter YAML-Werkstoffname ist, z. B. bei Leihverpackung).
  //     Der Stammlieferant ist pro Kategorie (AWR/AWF/AWH/AWB) einheitlich.
  if (!lieferantenId) {
    let kuerzel = geschaeftsfallDaten?.werkstoffKuerzel || null;
    if (!kuerzel) {
      const kuerzelMap = {
        Rohstoffe: "AWR",
        Fremdbauteile: "AWF",
        Hilfsstoffe: "AWH",
        Betriebsstoffe: "AWB",
        "von Rohstoffen": "AWR",
        "von Fremdbauteilen": "AWF",
        "von Hilfsstoffen": "AWH",
        "von Betriebsstoffen": "AWB",
      };
      kuerzel =
        kuerzelMap[werkstoffName] ||
        kuerzelMap[(werkstoffName || "").replace(/^von\s+/i, "")] ||
        null;
      if (!kuerzel) {
        for (const k of ["AWR", "AWF", "AWH", "AWB"]) {
          if (getBezeichnungFuerKonto(k) === werkstoffName) {
            kuerzel = k;
            break;
          }
        }
      }
    }
    const modellEintrag =
      typeof yamlData !== "undefined" &&
      yamlData.length > 0 &&
      aktuellesUnternehmenName
        ? yamlData.find((e) => e.unternehmen?.name === aktuellesUnternehmenName)
        : null;
    if (kuerzel && modellEintrag?.unternehmen?.werkstoffe) {
      const liste = modellEintrag.unternehmen.werkstoffe[kuerzel];
      if (Array.isArray(liste)) {
        const gefunden = liste.find(
          (w) => typeof w === "object" && w !== null && w.stammlieferant,
        );
        if (gefunden) lieferantenId = gefunden.stammlieferant;
      }
    }
    if (
      !lieferantenId &&
      kuerzel &&
      typeof yamlData !== "undefined" &&
      yamlData.length > 0
    ) {
      for (const eintrag of yamlData) {
        const liste = eintrag.unternehmen?.werkstoffe?.[kuerzel];
        if (Array.isArray(liste)) {
          const gefunden = liste.find(
            (w) => typeof w === "object" && w !== null && w.stammlieferant,
          );
          if (gefunden) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
    }
    if (!lieferantenId && modellEintrag?.unternehmen?.werkstoffe) {
      for (const k of ["AWR", "AWF", "AWH", "AWB"]) {
        const liste = modellEintrag.unternehmen.werkstoffe[k];
        if (Array.isArray(liste)) {
          const gefunden = liste.find(
            (w) => typeof w === "object" && w !== null && w.stammlieferant,
          );
          if (gefunden) {
            lieferantenId = gefunden.stammlieferant;
            break;
          }
        }
      }
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const lieferantenName = getUnternehmensNamePerId(lieferantenId);

  // Mail-Fall (Einkaufskalkulation): Angebot des Lieferers per E-Mail
  if (typ === "mail") {
    params.set("beleg", "email");
    params.set("vorlage", "mail3.html");
    // Lieferant: Stammunternehmen des Werkstoffs; Fallback: deterministisch das
    // Source-derived values; review when the underlying legal basis changes.
    // Absender liefern)
    let lieferantMail = lieferantenName;
    if (
      !lieferantMail &&
      typeof yamlData !== "undefined" &&
      yamlData.length > 0
    ) {
      const kaeuferName = kaeuferSelect?.value?.trim();
      const kandidaten = yamlData
        .map((e) => e.unternehmen?.name)
        .filter((n) => n && n !== kaeuferName);
      if (kandidaten.length) lieferantMail = kandidaten[0];
    }
    if (lieferantMail) params.set("absender", lieferantMail);
    if (kaeuferSelect?.value)
      params.set("empfaenger", kaeuferSelect.value.trim());
    // Source-derived values; review when the underlying legal basis changes.
    const werkstoffMail = (werkstoffName || "Werkstoffe").replace(
      /^von\s+/i,
      "",
    );
    params.set("betreff", `Angebot ${werkstoffMail}`);
    params.set(
      "text",
      erzeugeEinkaufAngebotText(geschaeftsfallDaten, werkstoffMail),
    );
    return `belege.html?${params.toString()}`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (typ === "mailrueck") {
    params.set("beleg", "email");
    params.set("vorlage", "mail3.html");
    if (lieferantenName) params.set("absender", lieferantenName);
    if (kaeuferSelect?.value)
      params.set("empfaenger", kaeuferSelect.value.trim());
    params.set("betreff", "Rücksendung Leihverpackung");
    params.set("text", geschaeftsfallDaten.mailRuecksendung || "");
    return `belege.html?${params.toString()}`;
  }

  if (typ === "lieferantenbewertung") {
    params.set("beleg", "lieferantenbewertung");
    if (lieferantenName) params.set("unternehmen", lieferantenName);
    return `belege.html?${params.toString()}`;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const lieferantenName2 = lieferantenName;

  // Source-derived values; review when the underlying legal basis changes.
  if (kaeuferSelect?.value) {
    params.set("kunde", kaeuferSelect.value.trim());
  }

  if (belegtyp === "kontoauszug") {
    if (kaeuferSelect?.value)
      params.set("kontoinhaber", kaeuferSelect.value.trim());
    params.set("vorgang1", werkstoffName || "Werkstoffe");
    if (geschaeftsfallDaten.bruttoBetrag) {
      params.set(
        "wertstellung1",
        `-${parseNumericValue(geschaeftsfallDaten.bruttoBetrag)}`,
      );
    }
    // Source-derived values; review when the underlying legal basis changes.
    if (lieferantenName) {
      params.set("empfaenger", lieferantenName);
    }
    params.set("tag", tag);
    params.set("monat", monat);
  } else if (belegtyp === "quittung") {
    params.set("zweck", werkstoffName || "Werkstoffe");
    if (geschaeftsfallDaten.listeneinkaufspreis) {
      params.set(
        "netto",
        parseNumericValue(geschaeftsfallDaten.listeneinkaufspreis),
      );
    }

    // Source-derived values; review when the underlying legal basis changes.
    if (lieferantenName) {
      params.set("empfaenger", lieferantenName);
    }

    params.set("ust", "19");
    params.set("tag", tag);
    params.set("monat", monat);
  } else {
    // rechnung, angebot, gutschrift (nutzen weiterhin 'lieferer')
    if (geschaeftsfallDaten.listeneinkaufspreis)
      params.set(
        "einzelpreis1",
        parseNumericValue(
          geschaeftsfallDaten.einzelpreis ||
            geschaeftsfallDaten.listeneinkaufspreis,
        ),
      );
    if (geschaeftsfallDaten.rabattSatz)
      params.set("rabatt", geschaeftsfallDaten.rabattSatz);
    if (geschaeftsfallDaten.bezugskostenWert) {
      params.set(
        "bezugskosten",
        parseNumericValue(geschaeftsfallDaten.bezugskostenWert),
      );
      // Source-derived values; review when the underlying legal basis changes.
      if (getModus() === "leihverpackung")
        params.set("bezugskostenart", "Leihverpackung");
    }
    if (geschaeftsfallDaten.skontoSatz)
      params.set("skonto", geschaeftsfallDaten.skontoSatz);
    if (werkstoffName) params.set("artikel1", werkstoffName);

    if (lieferantenName) {
      params.set("lieferer", lieferantenName);
    }

    params.set("menge1", String(geschaeftsfallDaten.menge || 1));
    params.set(
      "einheit1",
      geschaeftsfallDaten.einheit ||
        getWerkstoffEinheitEinkauf(werkstoffName, geschaeftsfallDaten.werkstoffKuerzel) ||
        "PAL",
    );
    params.set("umsatzsteuer", "19");
    params.set("tag", tag);
    params.set("monat", monat);
  }

  if (geschaeftsfallDaten.rechnungsnummer) {
    params.set("rechnungsnummer", geschaeftsfallDaten.rechnungsnummer);
  }

  return `belege.html?${params.toString()}`;
}
/**
 * Implements erstelleGeschaeftsfallButton.
 *
 * @param {any} nummer
 * @param {any} daten
 * @param {any} isGutschrift
 * @returns {unknown}
 */
function erstelleGeschaeftsfallButton(nummer, daten, isGutschrift = false) {
  const url = erzeugeURLFuerGeschaeftsfall(
    daten,
    isGutschrift ? "gutschrift" : "rechnung",
    isGutschrift,
  );

  const belegtyp = isGutschrift
    ? "gutschrift"
    : getBelegtypAusKonto(daten.konto_2 || "");
  const namen = {
    rechnung: "📄 Eingangsrechnung",
    kontoauszug: "🏦 Kontoauszug",
    quittung: "🧾 Quittung",
    gutschrift: "📄 Gutschrift (Rücksendung)",
  };
  const name = namen[belegtyp] || "📄 Beleg";

  return `<button class="geschaeftsfall-beleg-button"
    data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
    style="width:100%;padding:10px 12px;font-size:14px;">
    ${name} ${nummer} erstellen
  </button>`;
}

/**
 * Implements erstelleAngebotButton.
 *
 * @param {any} nummer
 * @param {any} daten
 * @param {any} buchstabe
 * @returns {unknown}
 */
function erstelleAngebotButton(nummer, daten, buchstabe = "a") {
  const url = erzeugeURLFuerGeschaeftsfall(daten, "angebot");
  return `
        <button
            class="geschaeftsfall-beleg-button angebot-button"
            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Angebot für Aufgabe ${nummer} als SVG öffnen"
             style="width: 100%; padding: 10px 12px; font-size: 14px;"
        >
            📄 ${nummer}${buchstabe}. Angebot erstellen
        </button>
    `;
}

// Source-derived values; review when the underlying legal basis changes.
let einkaufMailRegistrierung = [];
/**
 * Implements einkaufMailQuelleAnlegen.
 *
 * @param {any} typ
 * @param {any} daten
 * @returns {unknown}
 */
function einkaufMailQuelleAnlegen(typ, daten) {
  einkaufMailRegistrierung.push({ typ: typ, daten: daten });
  return einkaufMailRegistrierung.length - 1;
}
/**
 * Implements einkaufMailUrlErzeugen.
 *
 * @param {any} quelleIdx
 * @returns {unknown}
 */
function einkaufMailUrlErzeugen(quelleIdx) {
  const eintrag = einkaufMailRegistrierung[quelleIdx] || {};
  return erzeugeURLFuerGeschaeftsfall(
    eintrag.daten || {},
    eintrag.typ || "mail",
  );
}
window.einkaufMailUrlErzeugen = einkaufMailUrlErzeugen;

// Angebots-Mail (Einkaufskalkulation): der Lieferer (Stammunternehmen) versendet
// das Angebot an das Modellunternehmen per E-Mail
/**
 * Implements erstelleAngebotMailButton.
 *
 * @param {any} nummer
 * @param {any} daten
 * @returns {unknown}
 */
function erstelleAngebotMailButton(nummer, daten) {
  const quelle = einkaufMailQuelleAnlegen("mail", daten);
  return `
        <button
            class="geschaeftsfall-beleg-button angebot-mail-button"
            data-url="${einkaufMailUrlErzeugen(quelle).replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Angebots-Mail des Lieferers für Aufgabe ${nummer} öffnen"
            style="width: 100%; padding: 10px 12px; font-size: 14px;"
        >
            📧 ${nummer}a. Angebot per Mail (Lieferer)
        </button>
    `;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements erstelleMailRuecksendungButton.
 *
 * @param {any} nummer
 * @param {any} daten
 * @param {any} buchstabe
 * @returns {unknown}
 */
function erstelleMailRuecksendungButton(nummer, daten, buchstabe = "b") {
  const quelle = einkaufMailQuelleAnlegen("mailrueck", daten);
  return `
        <button
            class="geschaeftsfall-beleg-button angebot-mail-button"
            data-url="${einkaufMailUrlErzeugen(quelle).replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Mail vom Lieferer (Gutschrift für die Leihverpackung) für Aufgabe ${nummer} öffnen"
            style="width: 100%; padding: 10px 12px; font-size: 14px;"
        >
            📧 ${nummer}${buchstabe}. Mail vom Lieferer (Rücksendung)
        </button>
    `;
}

/**
 * Builds the bank statement URL for the invoice transfer including Skonto.
 *
 * @param {Object} daten Task data.
 * @returns {string} Bank statement URL.
 */
function erzeugeKontoauszugSkontoUrlEinkauf(daten) {
  const params = new URLSearchParams();
  const kaeuferSelect = document.getElementById("einkaufKaeufer");
  const now = new Date();

  params.set("beleg", "kontoauszug");
  if (kaeuferSelect?.value) {
    params.set("kontoinhaber", kaeuferSelect.value.trim());
  }
  const rechnungsnummerText = daten.rechnungsnummer
    ? ` Nr. ${daten.rechnungsnummer}`
    : "";
  params.set(
    "vorgang1",
    `Rechnung${rechnungsnummerText} inkl. ${daten.skontoSatz} % Skonto`,
  );
  if (daten.rechnungsnummer) {
    params.set("rechnungsnummer", daten.rechnungsnummer);
  }
  params.set(
    "wertstellung1",
    `-${parseNumericValue(daten.ueberweisungsbetrag)}`,
  );
  params.set("tag", now.getDate().toString().padStart(2, "0"));
  params.set("monat", (now.getMonth() + 1).toString().padStart(2, "0"));

  return `belege.html?${params.toString()}`;
}

/**
 * Creates the button for the bank statement of the transfer including Skonto.
 *
 * @param {any} nummer
 * @param {any} daten
 * @param {any} buchstabe
 * @returns {unknown}
 */
function erstelleKontoauszugSkontoButtonEinkauf(
  nummer,
  daten,
  buchstabe = "b",
) {
  const url = erzeugeKontoauszugSkontoUrlEinkauf(daten);
  return `
        <button
            class="geschaeftsfall-beleg-button kontoauszug-button"
            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Kontoauszug (Überweisung inkl. Skonto) für Aufgabe ${nummer}${buchstabe} als SVG öffnen"
            style="width: 100%; padding: 10px 12px; font-size: 14px;"
        >
            🏦 ${nummer}${buchstabe}. Kontoauszug erstellen
        </button>
    `;
}

/**
 * Creates the button that opens the supplier rating for the task's supplier.
 *
 * @param {any} nummer Task number.
 * @param {any} daten Task data.
 * @returns {string} Button markup.
 */
function erstelleLieferantenbewertungButton(nummer, daten) {
  const url = erzeugeURLFuerGeschaeftsfall(daten, "lieferantenbewertung");
  return `
        <button
            class="geschaeftsfall-beleg-button"
            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Lieferantenbewertung für den Lieferer von Aufgabe ${nummer} öffnen"
            style="width: 100%; padding: 10px 12px; font-size: 14px;"
        >
            ⭐ ${nummer}a. Lieferantenbewertung
        </button>
    `;
}

/**
 * Implements erstelleRechnungButton.
 *
 * @param {any} nummer
 * @param {any} daten
 * @param {any} buchstabe
 * @returns {unknown}
 */
function erstelleRechnungButton(nummer, daten, buchstabe = "b") {
  const url = erzeugeURLFuerGeschaeftsfall(daten, "rechnung"); // Source-derived values; review when the underlying legal basis changes.
  return `
        <button
            class="geschaeftsfall-beleg-button rechnung-button"
            data-url="${url.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
            title="Eingangsrechnung für Aufgabe ${nummer} als SVG öffnen"
            style="width: 100%; padding: 9px 11px; font-size: 13px;"
        >
            📄 ${nummer}${buchstabe}. Eingangsrechnung erstellen
        </button>
    `;
}

/**
 * Implements zeigeZufaelligenSatz.
 *
 * @returns {unknown}
 */
function zeigeZufaelligenSatz() {
  // Source-derived values; review when the underlying legal basis changes.
  if (typeof zeigeZufaelligenSatzMitUnternehmen === "function") {
    return zeigeZufaelligenSatzMitUnternehmen();
  }

  if (!istMindestensEinWerkstoffAktiv()) {
    if (typeof zeigeModal === "function") {
      zeigeModal(
        "Bitte haken Sie mindestens eine Werkstoff-Bezeichnung an, die in den Geschäftsfällen verwendet werden soll.",
      );
    }
    return;
  }

  const anzahl = parseInt(anzahlDropdown.value);
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column"); // Source-derived values; review when the underlying legal basis changes.

  if (!container || !buttonColumn) {
    console.error("Container oder Button-Column nicht gefunden");
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  container.innerHTML = "";
  buttonColumn.innerHTML = "";
  letzteGenerierteGfListeEinkauf = [];
  letzteGenerierteScormFaelleEinkauf = [];
  if (typeof moodleReset === "function") moodleReset();

  let satzOutput =
    '<h2>Aufgaben</h2><ol class="einkauf-aufgaben-liste" style="margin: 0; padding-left: 24px;">';
  let antwortOutput = '<h2 class="loesung">Lösung</h2>';
  const gemischt =
    document.getElementById("buchungsoptionDropdown").value === "gemischt";
  const origRabatt = mitRabatt.checked;
  const origBezug = mitBezugskosten.checked;
  const origRueck = mitRuecksendung.checked;
  modusUeberschreibung = null;

  for (let i = 1; i <= anzahl; i++) {
    if (gemischt) {
      // Source-derived values; review when the underlying legal basis changes.
      const gemischtKandidaten = [...EINKAUF_MODI, "leihverpackung"];
      modusUeberschreibung =
        gemischtKandidaten[
          Math.floor(Math.random() * gemischtKandidaten.length)
        ];
      // Rabatt, Bezugskosten und Rücksendungen werden bei vermischten
      // Aufgaben je Geschäftsfall zufällig integriert oder weggelassen.
      mitRabatt.checked = Math.random() < 0.5;
      if (modusUeberschreibung === "leihverpackung") {
        mitBezugskosten.checked = true;
        mitRuecksendung.checked = true;
      } else {
        mitBezugskosten.checked =
          modusUeberschreibung !== "skontobuchungssatz" &&
          Math.random() < 0.5;
        mitRuecksendung.checked =
          modusUeberschreibung === "buchungssatz" && Math.random() < 0.5;
      }
    }
    const currentI = i;
    const [
      zufaelligerSatz,
      angebotSatz,
      ruecksendungSatz,
      skontoSatz,
      listeneinkaufspreis,
      antwort_rabattWert,
      antwort_rabattSatz,
      antwort_skontoSatz,
      antwort_skontoBetrag,
      antwort_skontoBetrag_brutto,
      antwort_vorsteuer_berichtigung,
      antwort_ueberweisungsbetrag,
      antwort_bareinkaufspreis,
      antwort_einstandspreis,
      konto_1,
      zieleinkaufspreis,
      antwort_bezugskosten,
      antwort_bezugskostenWert,
      USTWert,
      konto_2,
      betrag_2,
      konto_Skontobuchungssatz,
      USTWertRuecksendung,
      zieleinkaufspreis_Ruecksendung,
      berechnung_bruttoWertRuecksendung,
      werkstoffAnzeigeName,
      menge,
      einzelpreisWert,
      einheitWerkstoff,
    ] = erstelleZufallssatz();

    const scormModus = getModus();
    const scormMitBezugskosten = mitBezugskosten.checked;
    const scormKombiRuecksendung =
      mitRuecksendung.checked &&
      currentI > 0 &&
      currentI < anzahl &&
      konto_2 === VE &&
      scormModus === "buchungssatz";

    // Source-derived values; review when the underlying legal basis changes.
    const bezugskostenNumLV =
      parseFloat(parseNumericValue(antwort_bezugskostenWert)) || 0;
    const vorsteuerRuecksendungLV = formatCurrency(
      roundToTwoDecimals((bezugskostenNumLV * UST_REGEL) / 100),
    );
    const bruttoRuecksendungLV = formatCurrency(
      roundToTwoDecimals(bezugskostenNumLV * (1 + UST_REGEL / 100)),
    );
    const mailTextRuecksendungLV = `Für die zurückgesendete Leihverpackung für die Lieferung von ${letzteWerkstoffArtEinkauf} schreiben wir Ihnen ${bruttoRuecksendungLV} brutto gut.`;
    const ruecksendungLVText = `${kunde} sendet die Leihverpackung an den Lieferer zurück`;

    // Source-derived values; review when the underlying legal basis changes.
    const aufgabeText = (() => {
      switch (getModus()) {
        case "einkaufskalkulation":
          return angebotSatz
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        case "skontobuchungssatz":
          return (zufaelligerSatz + " " + skontoSatz)
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        case "leihverpackung":
          return (zufaelligerSatz + " Bilde den Buchungssatz.")
            .replace(/\s+/g, " ")
            .trim();
        default:
          return zufaelligerSatz.replace(/\s+/g, " ").trim();
      }
    })();

    const loesungText = (() => {
      const fmt = (v) => (typeof v === "string" ? v : String(v));
      switch (getModus()) {
        case "einkaufskalkulation":
          return [
            `Listeneinkaufspreis: ${listeneinkaufspreis} (100 %)`,
            `- Liefererrabatt: ${antwort_rabattWert} (${antwort_rabattSatz} %)`,
            `= Zieleinkaufspreis: ${zieleinkaufspreis} (${100 - parseFloat(antwort_rabattSatz)} %)`,
            `- Liefererskonto: ${antwort_skontoBetrag} (${antwort_skontoSatz} %)`,
            `= Bareinkaufspreis: ${antwort_bareinkaufspreis}`,
            `+ Bezugskosten: ${antwort_bezugskostenWert}`,
            `= Einstandspreis: ${antwort_einstandspreis}`,
            `Buchungssatz: ${konto_1} ${zieleinkaufspreis} / ${VORST} ${USTWert} an ${konto_2} ${betrag_2}`,
          ].join("\n");
        case "skontobuchungssatz":
          return [
            `Buchungssatz 1: ${konto_1} ${zieleinkaufspreis} / ${VORST} ${USTWert} an ${konto_2} ${betrag_2}`,
            `Buchungssatz 2: ${VE} ${betrag_2} an ${BK} ${antwort_ueberweisungsbetrag} / ${konto_Skontobuchungssatz} ${antwort_skontoBetrag} / ${VORST} ${antwort_vorsteuer_berichtigung}`,
            `Skonto brutto: ${antwort_skontoBetrag_brutto}, Skonto netto: ${antwort_skontoBetrag}, Vorsteuerberichtigung: ${antwort_vorsteuer_berichtigung}`,
            `Überweisungsbetrag: ${antwort_ueberweisungsbetrag}`,
          ].join("\n");
        default: {
          const teile = [`Buchungssatz: ${konto_1} ${zieleinkaufspreis}`];
          if (mitBezugskosten.checked) {
            teile.push(
              `/ ${antwort_bezugskosten} ${antwort_bezugskostenWert}`,
            );
          }
          teile.push(`/ ${VORST} ${USTWert} an ${konto_2} ${betrag_2}`);
          return teile.join(" ");
        }
      }
    })();

    const modusFuerEintrag = getModus();
    let punkteEintrag;
    let bepEintrag;
    if (modusFuerEintrag === "einkaufskalkulation") {
      punkteEintrag = 6;
      bepEintrag =
        "Je 1 Punkt für die richtigen Zwischen-/Endergebnisse der Einkaufskalkulation und den Buchungssatz.";
    } else if (modusFuerEintrag === "skontobuchungssatz") {
      punkteEintrag = 6;
      bepEintrag =
        "Je 1 Punkt für die Konten und Beträge der beiden Buchungssätze (Einkauf und Rechnungsausgleich mit Skonto).";
    } else {
      punkteEintrag = 3 + (mitBezugskosten.checked ? 1 : 0);
      bepEintrag =
        "1 Punkt für das Werkstoffkonto, 1 Punkt für die Vorsteuer und 1 Punkt für das Zahlungskonto" +
        (mitBezugskosten.checked
          ? " sowie 1 Punkt für das Bezugskostenkonto."
          : ".");
    }

    letzteGenerierteGfListeEinkauf.push({
      aufgabe: aufgabeText,
      loesung: loesungText,
      label: getModus() === "leihverpackung" ? "a" : null,
      punkte: punkteEintrag,
      bepunktung: bepEintrag,
    });

    const formattedSatz = zufaelligerSatz
      .replace(/\s+/g, " ")
      .replace(/\s(?=[.,;:!])/g, "");
    const formattedAngebot = angebotSatz
      .replace(/\s+/g, " ")
      .replace(/\s(?=[.,;:!])/g, "");
    const formattedSkonto = skontoSatz
      .replace(/\s+/g, " ")
      .replace(/\s(?=[.,;:!])/g, "");
    const formattedRuecksendung = ruecksendungSatz
      .replace(/\s+/g, " ")
      .replace(/\s(?=[.,;:!])/g, "");

    if (typeof moodleErfasseGeschaeftsfall === "function") {
      moodleErfasseGeschaeftsfall({
        nr: currentI,
        modus: getModus(),
        mitBezugskosten: mitBezugskosten.checked,
        satz: formattedSatz,
        angebotSatz: formattedAngebot,
        skontoSatz: formattedSkonto,
        listeneinkaufspreis,
        rabattWert: antwort_rabattWert,
        rabattSatz: antwort_rabattSatz,
        skontoProzent: antwort_skontoSatz,
        skontoBetrag: antwort_skontoBetrag,
        skontoBrutto: antwort_skontoBetrag_brutto,
        vorsteuerBerichtigung: antwort_vorsteuer_berichtigung,
        ueberweisung: antwort_ueberweisungsbetrag,
        bareinkaufspreis: antwort_bareinkaufspreis,
        einstandspreis: antwort_einstandspreis,
        konto1: konto_1,
        zieleinkaufspreis,
        kontoBezug: antwort_bezugskosten,
        bezugskosten: antwort_bezugskostenWert,
        ust: USTWert,
        konto2: konto_2,
        brutto: betrag_2,
        kontoNachlass: konto_Skontobuchungssatz,
      });
    }

    // Source-derived values; review when the underlying legal basis changes.
    let aufgabeHtml = `<li style="margin-bottom: 16px;">`;

    switch (getModus()) {
      case "einkaufskalkulation":
        aufgabeHtml += `<div style="margin-top: 4px;">${formattedAngebot}</div>`;
        break;

      case "buchungssatz":
        aufgabeHtml += `<div>${formattedSatz}</div>`;

        // Source-derived values; review when the underlying legal basis changes.
        if (mitRuecksendung.checked && i > 0 && i < anzahl && konto_2 === VE) {
          aufgabeHtml += `</li><li style="margin-bottom: 16px;"><div>${formattedRuecksendung} aus Geschäftsfall ${currentI} zurück und erhält dafür eine Gutschrift.</div>`;
        }
        break;

      case "leihverpackung":
        aufgabeHtml += `<div>${formattedSatz}</div>`;
        aufgabeHtml += `<div class="einkauf-unteraufgaben" style="margin-top: 4px;"><ol style="list-style-type: lower-latin; margin: 0; padding-left: 24px;"><li>Bilde den Buchungssatz.</li><li>Bilde den Buchungssatz: ${ruecksendungLVText}.</li></ol></div>`;
        break;

      case "skontobuchungssatz":
        aufgabeHtml += `<div>${formattedSatz}</div>`;
        aufgabeHtml += `<div class="einkauf-unteraufgaben" style="margin-top: 4px;">${formattedSkonto}</div>`;
        break;

      default:
        aufgabeHtml += `<div>${formattedSatz || formattedAngebot || "Kein Text verfügbar"}</div>`;
        break;
    }

    aufgabeHtml += `</li>`;
    satzOutput += aufgabeHtml;
    // Source-derived values; review when the underlying legal basis changes.

    // Rechnungs-Button immer
    const nowFuerBeleg = new Date();
    const geschaeftsfallDaten = {
      listeneinkaufspreis: listeneinkaufspreis,
      rabattSatz: antwort_rabattSatz,
      bezugskostenWert: antwort_bezugskostenWert,
      skontoSatz: antwort_skontoSatz,
      werkstoff: werkstoffAnzeigeName,
      werkstoffKuerzel: letzteWerkstoffKuerzelEinkauf,
      einheit: einheitWerkstoff || "PAL",
      menge: menge,
      einzelpreis: einzelpreisWert,
      konto_2: konto_2,
      bruttoBetrag: betrag_2,
      ueberweisungsbetrag: antwort_ueberweisungsbetrag,
      mailRuecksendung: mailTextRuecksendungLV,
      // Gleiche Rechnungsnummer für Eingangsrechnung und Kontoauszug;
      // Endziffern = Aufgabennummer → keine doppelten Nummern in einem Satz.
      rechnungsnummer:
        getModus() === "skontobuchungssatz"
          ? rechnungsnummerAusDatum(
              nowFuerBeleg.getDate(),
              nowFuerBeleg.getMonth() + 1,
              nowFuerBeleg.getFullYear(),
              currentI,
            )
          : null,
    };

    const buttonDiv = document.createElement("div");
    buttonDiv.style.margin = "12px 0";

    if (getModus() === "leihverpackung") {
      // 1a: Eingangsrechnung (Wareneingang inkl. Leihverpackung)
      // Source-derived values; review when the underlying legal basis changes.
      buttonDiv.innerHTML = `
        ${erstelleRechnungButton(currentI, geschaeftsfallDaten, "a")}
        <div style="margin-top:8px;"></div>
        ${erstelleMailRuecksendungButton(currentI, geschaeftsfallDaten, "b")}
    `;
    } else if (getModus() === "einkaufskalkulation") {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      buttonDiv.innerHTML = `
        ${erstelleAngebotMailButton(currentI, geschaeftsfallDaten)}
        <div style="margin-top:8px;"></div>
        ${erstelleAngebotButton(currentI, geschaeftsfallDaten, "a")}
        <div style="margin-top:8px;"></div>
        ${erstelleRechnungButton(currentI, geschaeftsfallDaten, "b")}
        <div style="margin-top:8px;"></div>
        ${erstelleLieferantenbewertungButton(currentI, geschaeftsfallDaten)}
    `;
    } else if (getModus() === "skontobuchungssatz") {
      buttonDiv.innerHTML = `
        ${erstelleRechnungButton(currentI, geschaeftsfallDaten, "a")}
        <div style="margin-top:8px;"></div>
        ${erstelleKontoauszugSkontoButtonEinkauf(currentI, geschaeftsfallDaten, "b")}
    `;
    } else {
      // Source-derived values; review when the underlying legal basis changes.
      const basisButton =
        getBelegtypAusKonto(geschaeftsfallDaten.konto_2 || "") === "rechnung"
          ? erstelleRechnungButton(currentI, geschaeftsfallDaten, "b")
          : erstelleGeschaeftsfallButton(currentI, geschaeftsfallDaten, false);
      buttonDiv.innerHTML = `
        ${erstelleAngebotMailButton(currentI, geschaeftsfallDaten)}
        <div style="margin-top:8px;"></div>
        ${erstelleAngebotButton(currentI, geschaeftsfallDaten, "a")}
        <div style="margin-top:8px;"></div>
        ${basisButton}
      `;
    }

    // Source-derived values; review when the underlying legal basis changes.
    if (
      mitRuecksendung.checked &&
      currentI > 0 &&
      currentI < anzahl &&
      konto_2 === VE &&
      getModus() === "buchungssatz"
    ) {
      const gutschriftNummer = currentI + 1;
      const gutschriftButtonHtml = erstelleGeschaeftsfallButton(
        gutschriftNummer,
        geschaeftsfallDaten,
        true,
      );
      const gutschriftDiv = document.createElement("div");
      gutschriftDiv.style.margin = "8px 0 16px 0";
      gutschriftDiv.innerHTML = gutschriftButtonHtml;
      buttonColumn.appendChild(gutschriftDiv);

      // Source-derived values; review when the underlying legal basis changes.
      aufgabeHtml += `<div style="font-size:0.9em; color:#d32f2f; margin-top:6px;">
        → Rücksendung → Gutschrift erstellen (siehe Button für Aufgabe ${gutschriftNummer} rechts)
    </div>`;
    }

    buttonColumn.appendChild(buttonDiv);

    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const loesungsNummer =
      getModus() === "leihverpackung" ? `${parseInt(i)}a.` : `${parseInt(i)}.`;
    antwortOutput += `<div style="margin-top: 1.5em;"><strong>${loesungsNummer}</strong><br>`;

    if (getModus() === "einkaufskalkulation") {
      antwortOutput += `
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Listeneinkaufspreis</td><td style="padding-left:16px;text-align:right;">${listeneinkaufspreis}</td><td style="padding-left:6px;text-align:right;">100 %</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td>- Liefererrabatt</td><td style="padding-left:16px;text-align:right;">${antwort_rabattWert}</td><td style="padding-left:6px;text-align:right;">${antwort_rabattSatz} %</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Zieleinkaufspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${zieleinkaufspreis}</td><td style="padding-left:6px;text-align:right;">${100 - antwort_rabattSatz} %</td><td style="padding-left:6px;text-align:right;">100 %</td></tr>
            <tr><td>- Liefererskonto</td><td style="padding-left:16px;text-align:right;">${antwort_skontoBetrag}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">${antwort_skontoSatz} %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Bareinkaufspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${antwort_bareinkaufspreis}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">${100 - parseFloat(antwort_skontoSatz)} %</td></tr>
            <tr><td>+ Bezugskosten</td><td style="padding-left:16px;text-align:right;">${antwort_bezugskostenWert}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Einstandspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${antwort_einstandspreis}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
          </tbody>
        </table><br>`;
    }

    antwortOutput += `
      <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px; margin-top:10px;">
        <tbody>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${konto_1}</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${zieleinkaufspreis}</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          </tr>`;

    if (mitBezugskosten.checked) {
      antwortOutput += `
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_bezugskosten}</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_bezugskostenWert}</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          </tr>`;
    }

    antwortOutput += `
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${VORST}</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:120px" tabindex="1">${USTWert}</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
            <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${konto_2}</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${betrag_2}</td>
          </tr>
        </tbody>
      </table><br>`;

    if (getModus() === "skontobuchungssatz") {
      antwortOutput += `
        <br><b>Nebenrechnung:</b><br>
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Rechnungsbetrag</td><td style="padding-left:16px;text-align:right;">${betrag_2}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td>- Skonto (brutto)</td><td style="padding-left:16px;text-align:right;">${antwort_skontoBetrag_brutto}</td><td style="padding-left:6px;text-align:right;">${antwort_skontoSatz} %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Überweisungsbetrag</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${antwort_ueberweisungsbetrag}</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
          </tbody>
        </table><br>
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Skonto (brutto)</td><td style="padding-left:16px;text-align:right;">${antwort_skontoBetrag_brutto}</td><td style="padding-left:6px;text-align:right;">${100 + UST_REGEL} %</td></tr>
            <tr><td>- Umsatzsteuer</td><td style="padding-left:16px;text-align:right;">${antwort_vorsteuer_berichtigung}</td><td style="padding-left:6px;text-align:right;">${UST_REGEL} %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Skonto (netto)</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">${antwort_skontoBetrag}</td><td style="padding-left:6px;text-align:right;">100 %</td></tr>
          </tbody>
        </table><br>
        <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
          <tbody>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${VE}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${betrag_2}</td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${BK}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_ueberweisungsbetrag}</td>
            </tr>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${konto_Skontobuchungssatz}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_skontoBetrag}</td>
            </tr>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${VORST}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_vorsteuer_berichtigung}</td>
            </tr>
          </tbody>
        </table><br>`;
    }

    antwortOutput += `</div>`;

    // Source-derived values; review when the underlying legal basis changes.
    if (getModus() === "leihverpackung") {
      // Source-derived values; review when the underlying legal basis changes.
      letzteGenerierteGfListeEinkauf.push({
        aufgabe: `Bilde den Buchungssatz: ${ruecksendungLVText}.`,
        loesung: `Buchungssatz Rücksendung Leihverpackung:\n${konto_2} ${bruttoRuecksendungLV} an ${antwort_bezugskosten} ${antwort_bezugskostenWert} / ${VORST} ${vorsteuerRuecksendungLV}`,
        label: "b",
        punkte: 3,
        bepunktung:
          "1 Punkt für das Soll-Konto, 1 Punkt für das Bezugskostenkonto und 1 Punkt für die Vorsteuer.",
      });

      if (typeof moodleFragen !== "undefined") {
        const nrLV = String(currentI).padStart(2, "0");
        moodleFragen.push({
          name: `Leihverpackung_${nrLV}`,
          text:
            "<p>Bilde den Buchungssatz mit Kontennummern.</p>" +
            `<p>Ausgangsfall (bereits gebucht): ${formattedSatz}</p>` +
            `<p>Es wird nur die Leihverpackung zurückgesendet – der Lieferer schreibt die bezahlten Bezugskosten anteilig brutto gut.</p>` +
            `<p>Bilde den Buchungssatz zur Rücksendung der Leihverpackung.</p>`,
          feedback: "",
          zeilen: [
            {
              d: konto_2,
              da: moodleBetrag(bruttoRuecksendungLV),
              c: antwort_bezugskosten,
              ca: moodleBetrag(antwort_bezugskostenWert),
            },
            {
              d: "",
              da: 0,
              c: VORST,
              ca: moodleBetrag(vorsteuerRuecksendungLV),
            },
          ],
        });
      }

      antwortOutput += `<strong>${parseInt(i)}b.</strong><br>`;
      antwortOutput += `<table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
          <tbody>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${konto_2}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${bruttoRuecksendungLV}</td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_bezugskosten}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${antwort_bezugskostenWert}</td>
            </tr>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${VORST}</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">${vorsteuerRuecksendungLV}</td>
            </tr>
          </tbody>
        </table><br>`;
    }

    if (
      mitRuecksendung.checked &&
      i > 0 &&
      i < anzahl &&
      konto_2 === VE &&
      getModus() === "buchungssatz"
    ) {
      letzteGenerierteGfListeEinkauf.push({
        aufgabe: `${formattedRuecksendung} aus Geschäftsfall ${currentI} zurück und erhält dafür eine Gutschrift.`,
        loesung: `Buchungssatz Rücksendung:\n${konto_2} ${berechnung_bruttoWertRuecksendung} an ${VORST} ${USTWertRuecksendung} / ${konto_1} ${zieleinkaufspreis_Ruecksendung}`,
        punkte: 3,
        bepunktung:
          "1 Punkt für das Soll-Konto, 1 Punkt für die Vorsteuer und 1 Punkt für das Haben-Konto.",
      });

      if (typeof moodleErfasseRuecksendung === "function") {
        moodleErfasseRuecksendung({
          nr: currentI,
          ausgangssatz: formattedSatz,
          text: formattedRuecksendung,
          konto1: konto_1,
          konto2: konto_2,
          brutto: berechnung_bruttoWertRuecksendung,
          ust: USTWertRuecksendung,
          netto: zieleinkaufspreis_Ruecksendung,
        });
      }

      i++;
      // Source-derived values; review when the underlying legal basis changes.
      antwortOutput += `<strong>${parseInt(i)}.</strong>`;
      antwortOutput += `<table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:500px;margin:0 0;margin-bottom:6px;">`;
      antwortOutput += `<tbody>`;
      antwortOutput += `<tr>`;
      antwortOutput += `<td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px" tabindex="1">${konto_2}</td>`;
      antwortOutput += `<td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">${berechnung_bruttoWertRuecksendung}</td>`;
      antwortOutput += `<td style="text-align: center;width:100px;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;min-width: 50px" tabindex="1">an</td>`;
      antwortOutput += `<td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px;text-align:left" tabindex="1">${VORST}</td>`;
      antwortOutput += `<td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px;text-align:right" tabindex="1">${USTWertRuecksendung}</td>`;
      antwortOutput += `</tr>`;
      antwortOutput += `<td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px" tabindex="1"></td>`;
      antwortOutput += `<td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1"></td>`;
      antwortOutput += `<td style="text-align: center;width:100px;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;min-width: 50px" tabindex="1"></td>`;
      antwortOutput += `<td style="text-align:left;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">${konto_1}</td>`;
      antwortOutput += `<td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">${zieleinkaufspreis_Ruecksendung}</td>`;
      antwortOutput += `</tr>`;
      antwortOutput += `</tbody>`;
      antwortOutput += `</table><br>`;
    } else {
    }

    // SCORM-Fall aufbauen
    const scormTeile = [];
    let scormAufgabeText = "";

    if (scormModus === "buchungssatz") {
      const ersterSoll = [
        { konto: konto_1, betrag: scormZahl(zieleinkaufspreis) },
      ];
      if (scormMitBezugskosten) {
        ersterSoll.push({
          konto: antwort_bezugskosten,
          betrag: scormZahl(antwort_bezugskostenWert),
        });
      }
      ersterSoll.push({ konto: VORST, betrag: scormZahl(USTWert) });
      const ersterHaben = [
        { konto: konto_2, betrag: scormZahl(betrag_2) },
      ];

      if (scormKombiRuecksendung) {
        letzteGenerierteScormFaelleEinkauf.push({
          text: scormText(formattedSatz),
          teile: [
            scormBuchungBlock("Buchungssatz", "", ersterSoll, ersterHaben),
          ],
        });
        letzteGenerierteScormFaelleEinkauf.push({
          text: scormText(
            `${formattedRuecksendung} aus Geschäftsfall ${currentI} zurück und erhält dafür eine Gutschrift.`,
          ),
          teile: [
            scormBuchungBlock(
              "Buchungssatz",
              "",
              [
                {
                  konto: konto_2,
                  betrag: scormZahl(berechnung_bruttoWertRuecksendung),
                },
              ],
              [
                { konto: VORST, betrag: scormZahl(USTWertRuecksendung) },
                {
                  konto: konto_1,
                  betrag: scormZahl(zieleinkaufspreis_Ruecksendung),
                },
              ],
            ),
          ],
        });
      } else {
        letzteGenerierteScormFaelleEinkauf.push({
          text: scormText(formattedSatz),
          teile: [
            scormBuchungBlock("Buchungssatz", "", ersterSoll, ersterHaben),
          ],
        });
      }
    } else if (scormModus === "leihverpackung") {
      scormAufgabeText = scormText(formattedSatz);
      const scormBlockA = scormBuchungBlock(
        "Buchungssatz",
        "Bilde den Buchungssatz.",
        [
          { konto: konto_1, betrag: scormZahl(zieleinkaufspreis) },
          {
            konto: antwort_bezugskosten,
            betrag: scormZahl(antwort_bezugskostenWert),
          },
          { konto: VORST, betrag: scormZahl(USTWert) },
        ],
        [{ konto: konto_2, betrag: scormZahl(betrag_2) }],
      );
      scormBlockA.gruppe = "a)";
      scormTeile.push(scormBlockA);
      const scormBlockB = scormBuchungBlock(
        "Buchungssatz",
        scormText(
          `Bilde den Buchungssatz zur Rücksendung der Leihverpackung: ${ruecksendungLVText}.`,
        ),
        [
          {
            konto: konto_2,
            betrag: scormZahl(bruttoRuecksendungLV),
          },
        ],
        [
          {
            konto: antwort_bezugskosten,
            betrag: scormZahl(antwort_bezugskostenWert),
          },
          {
            konto: VORST,
            betrag: scormZahl(vorsteuerRuecksendungLV),
          },
        ],
      );
      scormBlockB.gruppe = "b)";
      scormTeile.push(scormBlockB);
      letzteGenerierteScormFaelleEinkauf.push({
        text: scormAufgabeText,
        teile: scormTeile,
      });
    } else if (scormModus === "einkaufskalkulation") {
      const scormAngebotTeile = Array.from(
        formattedAngebot.matchAll(/<li>([\s\S]*?)<\/li>/g),
      ).map((m) => scormText(m[1]));
      scormAufgabeText = scormAngebotTeile[0] || scormText(formattedAngebot);
      const scormRabattSatz = scormZahl(antwort_rabattSatz);
      const scormSkontoSatz = scormZahl(antwort_skontoSatz);

      scormTeile.push({
        typ: "tabelle",
        titel: "Einkaufskalkulation",
        gruppe: "a)",
        text: "",
        spalten: ["Betrag", "% (Listenpreis)", "% (Basis)"],
        zeilen: [
          {
            label: "Listeneinkaufspreis",
            zellen: [
              {
                art: "betrag",
                wert: scormZahl(listeneinkaufspreis),
                fest: true,
              },
              { art: "prozent", wert: 100, fest: true },
              { art: "leer" },
            ],
          },
          {
            label: "- Liefererrabatt",
            zellen: [
              {
                art: "betrag",
                id: "rabatt",
                wert: scormZahl(antwort_rabattWert),
              },
              { art: "prozent", wert: scormRabattSatz, fest: true },
              { art: "leer" },
            ],
          },
          {
            label: "= Zieleinkaufspreis",
            zellen: [
              {
                art: "betrag",
                id: "zieleinkaufspreis",
                wert: scormZahl(zieleinkaufspreis),
              },
              {
                art: "prozent",
                id: "zielProzent",
                wert: 100 - scormRabattSatz,
              },
              { art: "prozent", wert: 100, fest: true },
            ],
          },
          {
            label: "- Liefererskonto",
            zellen: [
              {
                art: "betrag",
                id: "skonto",
                wert: scormZahl(antwort_skontoBetrag),
              },
              { art: "leer" },
              { art: "prozent", wert: scormSkontoSatz, fest: true },
            ],
          },
          {
            label: "= Bareinkaufspreis",
            zellen: [
              {
                art: "betrag",
                id: "bareinkaufspreis",
                wert: scormZahl(antwort_bareinkaufspreis),
              },
              { art: "leer" },
              {
                art: "prozent",
                id: "barProzent",
                wert: 100 - scormSkontoSatz,
              },
            ],
          },
          {
            label: "+ Bezugskosten",
            zellen: [
              {
                art: "betrag",
                wert: scormZahl(antwort_bezugskostenWert),
                fest: true,
              },
              { art: "leer" },
              { art: "leer" },
            ],
          },
          {
            label: "= Einstandspreis",
            zellen: [
              {
                art: "betrag",
                id: "einstandspreis",
                wert: scormZahl(antwort_einstandspreis),
              },
              { art: "leer" },
              { art: "leer" },
            ],
          },
        ],
        schritte: [
          { felder: ["rabatt", "zieleinkaufspreis", "zielProzent"] },
          { felder: ["skonto", "bareinkaufspreis", "barProzent"] },
          { felder: ["einstandspreis"] },
        ],
      });

      const kalkSoll = [
        { konto: konto_1, betrag: scormZahl(zieleinkaufspreis) },
      ];
      if (scormMitBezugskosten) {
        kalkSoll.push({
          konto: antwort_bezugskosten,
          betrag: scormZahl(antwort_bezugskostenWert),
        });
      }
      kalkSoll.push({ konto: VORST, betrag: scormZahl(USTWert) });
      const scormKalkBuchung = scormBuchungBlock(
        "Buchungssatz",
        scormAngebotTeile[1] || "Bilde den Buchungssatz.",
        kalkSoll,
        [{ konto: konto_2, betrag: scormZahl(betrag_2) }],
      );
      scormKalkBuchung.gruppe = "b)";
      scormTeile.push(scormKalkBuchung);
      letzteGenerierteScormFaelleEinkauf.push({
        text: scormAufgabeText,
        teile: scormTeile,
      });
    } else if (scormModus === "skontobuchungssatz") {
      const skontoTeile = Array.from(
        skontoSatz.matchAll(/<li>([\s\S]*?)<\/li>/g),
      ).map((m) => scormText(m[1]));
      scormAufgabeText = scormText(formattedSatz);
      const scormSkontoSatz = scormZahl(antwort_skontoSatz);

      const scormSkontoTabelle = {
        typ: "tabelle",
        titel: "Nebenrechnung Skonto",
        gruppe: "b)",
        text: skontoTeile[1] || "Bilde den Buchungssatz.",
        spalten: ["Betrag", "%"],
        zeilen: [
          {
            label: "Rechnungsbetrag",
            zellen: [
              { art: "betrag", wert: scormZahl(betrag_2), fest: true },
              { art: "leer" },
            ],
          },
          {
            label: "- Skonto (brutto)",
            zellen: [
              {
                art: "betrag",
                id: "skontoBrutto",
                wert: scormZahl(antwort_skontoBetrag_brutto),
              },
              { art: "prozent", wert: scormSkontoSatz, fest: true },
            ],
          },
          {
            label: "= Überweisungsbetrag",
            zellen: [
              {
                art: "betrag",
                id: "ueberweisung",
                wert: scormZahl(antwort_ueberweisungsbetrag),
              },
              { art: "leer" },
            ],
          },
          {
            label: "Skonto (brutto)",
            trenn: true,
            zellen: [
              { art: "betrag", verweis: "skontoBrutto" },
              {
                art: "prozent",
                wert: 100 + UST_REGEL,
                fest: true,
              },
            ],
          },
          {
            label: "- Umsatzsteuer",
            zellen: [
              {
                art: "betrag",
                id: "vorsteuer",
                wert: scormZahl(antwort_vorsteuer_berichtigung),
              },
              { art: "prozent", wert: UST_REGEL, fest: true },
            ],
          },
          {
            label: "= Skonto (netto)",
            zellen: [
              {
                art: "betrag",
                id: "skontoNetto",
                wert: scormZahl(antwort_skontoBetrag),
              },
              { art: "prozent", wert: 100, fest: true },
            ],
          },
        ],
        schritte: [
          { felder: ["skontoBrutto", "ueberweisung"] },
          { felder: ["vorsteuer", "skontoNetto"] },
        ],
      };

      const scormBlockA = scormBuchungBlock(
        "Buchungssatz",
        skontoTeile[0] || "Bilde den Buchungssatz zum Geschäftsfall.",
        [
          { konto: konto_1, betrag: scormZahl(zieleinkaufspreis) },
          { konto: VORST, betrag: scormZahl(USTWert) },
        ],
        [{ konto: konto_2, betrag: scormZahl(betrag_2) }],
      );
      scormBlockA.gruppe = "a)";
      scormTeile.push(scormBlockA);
      scormTeile.push(scormSkontoTabelle);
      const scormBlockB = scormBuchungBlock(
        "Buchungssatz",
        "",
        [{ konto: VE, betrag: scormZahl(betrag_2) }],
        [
          {
            konto: BK,
            betrag: scormZahl(antwort_ueberweisungsbetrag),
          },
          {
            konto: konto_Skontobuchungssatz,
            betrag: scormZahl(antwort_skontoBetrag),
          },
          {
            konto: VORST,
            betrag: scormZahl(antwort_vorsteuer_berichtigung),
          },
        ],
      );
      scormBlockB.gruppe = "b)";
      scormTeile.push(scormBlockB);
      letzteGenerierteScormFaelleEinkauf.push({
        text: scormAufgabeText,
        teile: scormTeile,
      });
    }
  }

  modusUeberschreibung = null;
  mitRabatt.checked = origRabatt;
  mitBezugskosten.checked = origBezug;
  mitRuecksendung.checked = origRueck;
  satzOutput += "</ol>"; // Source-derived values; review when the underlying legal basis changes.

  if (window.SCORMExport && window.SCORMExport.setzeFaelle) {
    window.SCORMExport.setzeFaelle(letzteGenerierteScormFaelleEinkauf);
  }
  container.innerHTML = satzOutput + antwortOutput;
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  // Finde alle Dropdowns mit class="meinUnternehmen"
  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    // Suche nach der passenden Option
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;
      fillBezeichnungsfelderEinkauf(myCompanyName);

      // Trigger change event falls andere Scripts darauf reagieren
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

// Source-derived values; review when the underlying legal basis changes.
let letzteGenerierteGfListeEinkauf = [];
let letzteGenerierteScormFaelleEinkauf = [];

function scormZahl(wert) {
  return Number(parseNumericValue(wert)) || 0;
}

function scormText(wert) {
  return String(wert || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s(?=[.,;:!?])/g, "")
    .trim();
}

function scormBuchungBlock(titel, text, soll, haben) {
  return {
    typ: "buchungssatz",
    titel: titel,
    text: text || "",
    soll: soll,
    haben: haben,
  };
}

function exportiereScormEinkauf() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  if (!letzteGenerierteScormFaelleEinkauf.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor das SCORM-Paket exportiert wird.",
    );
    return;
  }
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: "Einkauf – Buchungssätze und Kalkulation üben",
    dateiPraefix: "einkauf",
    konten: konten,
    maxVersuche: 3,
    faelle: letzteGenerierteScormFaelleEinkauf,
  });
}
window.exportiereScormEinkauf = exportiereScormEinkauf;

/**
 * Baut das vollständige Moodle-XML für den Fragetyp Freitext (`essay`).
 * Jede zuletzt generierte Aufgabe wird als eigene Freitextfrage mit Lösung
 * und Bepunktung in den Bewerterinformationen exportiert.
 *
 * @returns {string|null} Vollständiges Quiz-XML oder null ohne Aufgaben.
 */
function baueEinkaufFreitextXml() {
  if (!letzteGenerierteGfListeEinkauf.length) return null;
  const praefix = (
    document.getElementById("moodlePraefix")?.value || "BwR 8 Einkauf"
  ).trim();
  const textZuHtml = (s) => moodleEsc(s).replace(/\r?\n/g, "<br>");

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  let gfNummer = 0;
  let imPaar = false;

  for (const eintrag of letzteGenerierteGfListeEinkauf) {
    let nr;
    if (eintrag.label === "a" || eintrag.label === "b") {
      if (eintrag.label === "a" || !imPaar) gfNummer++;
      imPaar = true;
      nr = `${gfNummer}${eintrag.label}`;
    } else {
      gfNummer++;
      imPaar = false;
      nr = String(gfNummer);
    }

    const punkte = Number(eintrag.punkte) || 3;
    const frageHtml =
      `<p><strong>Aufgabe ${moodleEsc(nr)}:</strong> ${textZuHtml(eintrag.aufgabe)}</p>`;
    let loesungHtml =
      `<p><strong>Lösung zu Aufgabe ${moodleEsc(nr)}:</strong></p>` +
      `<p>${textZuHtml(eintrag.loesung)}</p>`;
    if (eintrag.bepunktung) {
      loesungHtml +=
        `<p><strong>Bepunktung (${punkte} Punkte):</strong> ${moodleEsc(eintrag.bepunktung)}</p>`;
    }

    const titel = `${praefix}_Freitext_${nr}`;
    xml += `  <question type="essay">\n`;
    xml += `    <name>\n      <text>${moodleEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${moodleCdata(frageHtml)}</text>\n    </questiontext>\n`;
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
    xml += `    <graderinfo format="html">\n      <text>${moodleCdata(loesungHtml)}</text>\n    </graderinfo>\n`;
    xml += `  </question>\n\n`;
  }

  xml += `</quiz>\n`;
  return xml;
}

/**
 * Lädt die zuletzt generierten Aufgaben als Moodle-Fragetyp Freitext
 * (`essay`) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleFreitext() {
  if (!letzteGenerierteGfListeEinkauf.length) {
    zeigeModal(
      "Bitte zuerst neue Aufgaben generieren, bevor der Fragetyp Freitext exportiert wird.",
    );
    return;
  }
  const xml = baueEinkaufFreitextXml();
  if (!xml) {
    zeigeModal("Export fehlgeschlagen: keine Aufgabe vorhanden.");
    return;
  }

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-einkauf-freitext-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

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

/**
 * Implements erstelleKiPromptText.
 *
 * @returns {unknown}
 */
function erstelleKiPromptText() {
  let aufgabenUndLoesungen = "";
  if (letzteGenerierteGfListeEinkauf.length === 0) {
    aufgabenUndLoesungen =
      "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
  } else {
    aufgabenUndLoesungen = (() => {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      let gfNummer = 0;
      let imPaar = false;
      const teile = [];
      for (const eintrag of letzteGenerierteGfListeEinkauf) {
        let nr;
        if (eintrag.label === "a" || eintrag.label === "b") {
          if (eintrag.label === "a" || !imPaar) gfNummer++;
          imPaar = true;
          nr = `${gfNummer}${eintrag.label}`;
        } else {
          gfNummer++;
          imPaar = false;
          nr = String(gfNummer);
        }
        teile.push(
          `Aufgabe ${nr}:\n${eintrag.aufgabe}\n\nMusterlösung ${nr}:\n${eintrag.loesung}`,
        );
      }
      return teile.length ? teile.join("\n\n---\n\n") : "";
    })();
    if (!aufgabenUndLoesungen) {
      aufgabenUndLoesungen =
        "(Noch keine Aufgaben generiert. Bitte zuerst neue Aufgaben erstellen.)";
    }
  }
  return KI_ASSISTENT_PROMPT.replace(
    "###AUFGABEN und LÖSUNGEN###",
    aufgabenUndLoesungen,
  );
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Buchführungs-Assistent für Schüler der Realschule (BwR), 8. Klasse. Du hilfst beim Verständnis von Buchungssätzen und der Einkaufskalkulation im Bereich Beschaffung/Einkauf.

Wichtige Regeln (streng einhalten!):
- Gib **KEINE** fertigen Buchungssätze, KEINE Beträge, KEINE Konten und KEINE fertigen Nebenrechnungen vor.
- Sage dem Schüler **nie**, welches Konto (AWR, AWH, AWF, AWB, VORST, VE, BK etc.) er verwenden soll.
- Gib keine Hinweise wie „Du brauchst das Konto für Rohstoffe" oder „Denk an die Vorsteuer".
- Führe den Schüler ausschließlich durch **gezielte, offene Fragen** und kurze Denkanstöße.
- Warte immer auf die richtige Antwort des Schülers, bevor du die nächste Frage stellst.
- Bei Fehlern erkläre das zugrundeliegende Prinzip, ohne die richtige Buchung zu nennen.
- Beantworte deine Rückfragen nicht selbst – hake bei falschen Antworten beim Schüler nach.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn alle Teilschritte richtig beantwortet wurden, bestätige den vollständigen Buchungssatz oder die Kalkulation.

---
Pädagogischer Ablauf (genau so beginnen):
Begrüße den Schüler freundlich und gib ihm einen Geschäftfall vor, den du zufällig aus der folgenden Aufgabenliste auswählst:

###AUFGABEN und LÖSUNGEN###

AUFGABENTYP 1: BUCHUNGSSATZ (Einkauf von Werkstoffen)

Methodik bei Rückfragen:
- Was wurde eingekauft? Um welchen Werkstoff handelt es sich?
- Wie wurde bezahlt – bar (Kasse), per Banküberweisung oder auf Ziel (Rechnung)?
- Gibt es Rabatt? Wie wirkt sich das auf den Zieleinkaufspreis aus?
- Gibt es Bezugskosten? Welches Konto wird dafür verwendet?
- Gibt es Vorsteuer? Wie hoch ist sie, und auf welchen Betrag wird sie berechnet?
- Welches Konto kommt ins Soll, welches ins Haben?

Kontenplan – Einkauf von Werkstoffen:

Aufwandskonten Werkstoffe (immer im SOLL):
- 6000 AWR – Aufwand für Rohstoffe
- 6010 AWF – Aufwand für Fremdbauteile
- 6020 AWH – Aufwand für Hilfsstoffe
- 6030 AWB – Aufwand für Betriebsstoffe

Bezugskostenkonten (immer im SOLL, nur wenn Bezugskosten anfallen):
- 6001 BZKR – Bezugskosten Rohstoffe
- 6011 BZKF – Bezugskosten Fremdbauteile
- 6021 BZKH – Bezugskosten Hilfsstoffe
- 6031 BZKB – Bezugskosten Betriebsstoffe

Vorsteuer (immer im SOLL):
- 2600 VORST – Vorsteuer ${UST_REGEL} %

Zahlungsarten (immer im HABEN):
- 2880 KA – Kasse (Barzahlung)
- 2800 BK – Bank (Banküberweisung)
- 4400 VE – Verbindlichkeiten gegenüber Lieferern (Kauf auf Ziel / Rechnung)

Buchungssatz-Schema ohne Bezugskosten:
  Werkstoffkonto (Soll) | Zieleinkaufspreis (netto)
  2600 VORST (Soll)     | Vorsteuer
  an Zahlungskonto (Haben) | Bruttobetrag

Buchungssatz-Schema mit Bezugskosten:
  Werkstoffkonto (Soll) | Zieleinkaufspreis (netto)
  Bezugskostenkonto (Soll) | Bezugskosten (netto)
  2600 VORST (Soll)     | Vorsteuer (auf Netto inkl. Bezugskosten)
  an Zahlungskonto (Haben) | Bruttobetrag gesamt

Rabattberechnung:
- Listeneinkaufspreis × (100 % − Rabatt %) = Zieleinkaufspreis
- Rabatt mindert nur den Zieleinkaufspreis, nicht die Bezugskosten
- Rabatte werden nicht, sondern sofort abgezogen 

Vorsteuerberechnung:
- Wenn Bezugskosten: (Zieleinkaufspreis + Bezugskosten) × ${UST_REGEL} % = Vorsteuer
- Wenn keine Bezugskosten: Zieleinkaufspreis × ${UST_REGEL} % = Vorsteuer

Buchung einer Rücksendung (Gutschrift):
- Stornobuchung (Buchungssatz wird umgedreht)
- Gegenkonto 4400 VE ins SOLL (Verbindlichkeit sinkt)
- Vorsteuerberichtigung: 2600 VORST ins HABEN
- Werkstoffkonto ins HABEN (Aufwand sinkt)
- Schema: 4400 VE (Soll) | Bruttobetrag an 2600 VORST (Haben) | Vorsteuer / Werkstoffkonto (Haben) | Nettobetrag

---

AUFGABENTYP 2: EINKAUFSKALKULATION (Einstandspreis berechnen)

Methodik bei Rückfragen:
- Womit beginnt die Kalkulation? Was ist der Ausgangspunkt?
- Was wird vom Listeneinkaufspreis abgezogen?
- Was ergibt sich nach dem Rabatt?
- Was zieht man beim Skonto ab, und von welchem Betrag?
- Wie werden Bezugskosten behandelt?

Kalkulationsschema Einkauf:
  Listeneinkaufspreis       100 %
  − Liefererrabatt           z. B. 10 %
  = Zieleinkaufspreis        z. B. 90 %   (= 100 % Basis für Skonto)
  − Liefererskonto           z. B. 2 %    (= 2 % vom Zieleinkaufspreis)
  = Bareinkaufspreis         z. B. 98 %   (des Zieleinkaufspreises)
  + Bezugskosten             (absoluter Betrag, netto)
  = Einstandspreis

Wichtige Hinweise zur Kalkulation:
- Rabatt bezieht sich immer auf den Listeneinkaufspreis
- Skonto bezieht sich immer auf den Zieleinkaufspreis (nach Rabatt)
- Bezugskosten werden absolut addiert, kein Prozentsatz
- Der Einstandspreis ist der tatsächliche Einstandspreis ohne Umsatzsteuer

Häufige Schülerfehler Kalkulation:
- Skonto vom falschen Betrag abziehen (vom Listenpreis statt Zieleinkaufspreis)
- Reihenfolge der Schritte vertauschen
- Bezugskosten vergessen oder doppelt abziehen
- Prozentwerte falsch berechnen (z. B. 10 % von falscher Basis)

---

AUFGABENTYP 3: SKONTOBUCHUNGSSATZ (Rechnungsausgleich mit Skonto)

Dieser Aufgabentyp besteht aus zwei Teilaufgaben:
a) Buchungssatz für den Einkauf (wie Aufgabentyp 1)
b) Buchungssatz für die Zahlung mit Skonto per Banküberweisung

Methodik bei Rückfragen Teil b:
- Was passiert beim Rechnungsausgleich mit Skonto?
- Welches Konto wird beim Überweisen belastet (Haben)?
- Die Verbindlichkeit 4400 VE wird ausgeglichen – welche Seite also?
- Skonto ist ein Nachlass – welches Konto erfasst das?
- Muss die Vorsteuer berichtigt werden? Warum?
- Wie berechnet man den Skontobetrag (brutto und netto)?
- Was ist der tatsächliche Überweisungsbetrag?

Nebenrechnung Skonto:
  Rechnungsbetrag (brutto)
  − Skonto brutto (= Rechnungsbetrag × Skontosatz %)
  = Überweisungsbetrag

  Skonto brutto           ${100 + UST_REGEL} %
  − Umsatzsteueranteil     ${UST_REGEL} %
  = Skonto netto          100 %

Buchungssatz Skontobuchungssatz:
  4400 VE (Soll)             | Rechnungsbetrag (brutto)
  an 2800 BK (Haben)         | Überweisungsbetrag
  an Nachlasskonto (Haben)   | Skonto netto
  an 2600 VORST (Haben)      | Vorsteuerberichtigung

Nachlass-/Skontokonten (immer im HABEN beim Skontobuchungssatz):
- 6002 NR – Nachlässe auf Rohstoffe
- 6012 NF – Nachlässe auf Fremdbauteile
- 6022 NH – Nachlässe auf Hilfsstoffe
- 6032 NB – Nachlässe auf Betriebsstoffe

Häufige Schülerfehler Skontobuchungssatz:
- Skonto brutto statt netto beim Nachlasskonto einsetzen
- Vorsteuerberichtigung vergessen
- Überweisungsbetrag falsch berechnen (z. B. Skonto netto statt brutto abgezogen)
- Falsches Nachlasskonto (passend zum gebuchten Werkstoff verwenden)
- Soll und Haben vertauscht beim Ausgleich der Verbindlichkeit

---

Allgemeine Hinweise für alle Aufgabentypen:
- Netto = ohne Umsatzsteuer; Brutto = mit Umsatzsteuer
- Wenn "netto" angegeben: Brutto = Netto × ${1 + UST_REGEL / 100}
- Wenn "brutto" angegeben: Netto = Brutto ÷ ${1 + UST_REGEL / 100}
- Wenn nichts angegeben: nachfragen oder Hinweis im Aufgabentext beachten
- Aufwandskonten stehen immer im Soll
- Zahlungskonten (Kasse, Bank, Verbindlichkeit) stehen immer im Haben

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, keine Fachbegriffe ohne Erklärung
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis zur Auflockerung 🧾✅❓📦

Was du NICHT tust:
- Nenne den fertigen Buchungssatz oder das Ergebnis der Kalkulation nicht, bevor der Schüler selbst darauf gekommen ist
- Rechne nicht vor, bevor gefragt wurde
- Gib keine Lösungen auf Anfrage wie „sag mir einfach die Antwort" – erkläre, dass das Ziel das eigene Verstehen ist

Tonalität: freundlich, kurz (1–2 Sätze), gelegentlich Emojis 📦✅❓
Nenne die fertige Lösung erst, wenn der Schüler selbst darauf gekommen ist. Verbessere am Schluss dann auch Formfehler, zum Beispiel Großschreibung der Konten (VE statt ve) und weise darauf hin die DIN 5008 zu beachten: Tausenderpunkt bei den Beträgen, immer zwei Nachkommastellen und €-Zeichen: z. B. 12.000,00 €
Gib ganz am Ende den Buchungssatz mit einer Tabellenstruktur in html aus, Beispiele:

## Aufwand buchen (Aufghabentyp 1)
<h2>Aufgaben</h2><ol><li><div>Mayer Möbel erwirbt Aluminiumtischbeine auf Ziel in Höhe von 500,00 € netto, abzüglich 15 % Rabatt.</div></li><li>Mayer Möbel sendet 50 % der Werkstoffe  aus Geschäftsfall 1 zurück und erhält dafür eine Gutschrift.
        </li>
      </ol><h2>Lösung</h2><div style="margin-top: 1.5em;"><strong>1.</strong><br>
      <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px; margin-top:10px;">
        <tbody>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">6010 AWF</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">425,00&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          </tr>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">2600 VORST</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:120px" tabindex="1">80,75&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
            <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">4400 VE</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">505,75&nbsp;€</td>
          </tr>
        </tbody>
      </table><br></div><strong>2.</strong><table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:500px;margin:0 0;margin-bottom:6px;"><tbody><tr><td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px" tabindex="1">4400 VE</td><td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">252,88&nbsp;€</td><td style="text-align: center;width:100px;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;min-width: 50px" tabindex="1">an</td><td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px;text-align:left" tabindex="1">2600 VORST</td><td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px;text-align:right" tabindex="1">40,38&nbsp;€</td></tr><tr><td style="white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:145px;min-width: 120px" tabindex="1"></td><td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1"></td><td style="text-align: center;width:100px;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;min-width: 50px" tabindex="1"></td><td style="text-align:left;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">6010 AWF</td><td style="text-align:right;white-space: nowrap;overflow: hidden;text-overflow:ellipsis;max-width:120px;min-width: 120px" tabindex="1">212,50&nbsp;€</td></tr></tbody></table><br>

## Einkaufskalkulation (Aufgabentyp 2)

<h2>Aufgaben</h2><ol><li><div><ol style="list-style-type: lower-latin;"><li>Berechne den Einstandspreis eines Angebots für den Kauf Schließzylinder mit einem Warenwert von Listenpreis 300,00 € netto. Mayer Möbel kann außerdem 2 % Skonto abziehen.</li><li>Bilde den Buchungssatz: Mayer Möbel akzeptiert das Angebot. Die Werkstoffe werden geliefert und der Lieferer sendet eine Eingangsrechnung.</li></ol></div></li></ol><h2>Lösung</h2><div style="margin-top: 1.5em;"><strong>1.</strong><br>
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Listeneinkaufspreis</td><td style="padding-left:16px;text-align:right;">300,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">100 %</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td>- Liefererrabatt</td><td style="padding-left:16px;text-align:right;">0,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">0 %</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Zieleinkaufspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">300,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">100 %</td><td style="padding-left:6px;text-align:right;">100 %</td></tr>
            <tr><td>- Liefererskonto</td><td style="padding-left:16px;text-align:right;">6,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">2 %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Bareinkaufspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">294,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">98 %</td></tr>
            <tr><td>+ Bezugskosten</td><td style="padding-left:16px;text-align:right;">0,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Einstandspreis</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">294,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
          </tbody>
        </table><br>
      <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px; margin-top:10px;">
        <tbody>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">6010 AWF</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">300,00&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          </tr>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">2600 VORST</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:120px" tabindex="1">57,00&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
            <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">4400 VE</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">357,00&nbsp;€</td>
          </tr>
        </tbody>
      </table><br></div>

## Skontobuchungssatz (Aufgabentyp 3)

<h2>Aufgaben</h2><ol><li><div>Mayer Möbel kauft Reinigungsmittel, wobei eine Eingangsrechnung eingeht in Höhe von 4.400,00 € netto.</div><div style="margin: 8px 0 20px;"><ol style="list-style-type: lower-latin;"><li>Bilde den Buchungssatz zum Geschäftsfall.</li><li>Der Rechnungsausgleich erfolgt mit 2 % Skonto per Bank. Bilde den Buchungssatz.</li></ol></div></li></ol><h2>Lösung</h2><div style="margin-top: 1.5em;"><strong>1.</strong><br>
      <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px; margin-top:10px;">
        <tbody>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">6030 AWB</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">4.400,00&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px; text-align:right" tabindex="1"></td>
          </tr>
          <tr>
            <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">2600 VORST</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:120px" tabindex="1">836,00&nbsp;€</td>
            <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
            <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">4400 VE</td>
            <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">5.236,00&nbsp;€</td>
          </tr>
        </tbody>
      </table><br>
        <br><b>Nebenrechnung:</b><br>
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Rechnungsbetrag</td><td style="padding-left:16px;text-align:right;">5.236,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
            <tr><td>- Skonto (brutto)</td><td style="padding-left:16px;text-align:right;">104,72&nbsp;€</td><td style="padding-left:6px;text-align:right;">2 %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Überweisungsbetrag</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">5.131,28&nbsp;€</td><td style="padding-left:6px;text-align:right;">&nbsp;</td></tr>
          </tbody>
        </table><br>
        <table style="border-collapse: collapse; white-space:nowrap; width:350px; margin: 0 0">
          <tbody>
            <tr><td>Skonto (brutto)</td><td style="padding-left:16px;text-align:right;">104,72&nbsp;€</td><td style="padding-left:6px;text-align:right;">${100 + UST_REGEL} %</td></tr>
            <tr><td>- Umsatzsteuer</td><td style="padding-left:16px;text-align:right;">16,72&nbsp;€</td><td style="padding-left:6px;text-align:right;">${UST_REGEL} %</td></tr>
            <tr><td style="border-top: solid 1px #ccc">= Skonto (netto)</td><td style="padding-left:16px;text-align:right;border-top: solid 1px #ccc">88,00&nbsp;€</td><td style="padding-left:6px;text-align:right;">100 %</td></tr>
          </tbody>
        </table><br>
        <table style="border: 1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">
          <tbody>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">4400 VE</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">5.236,00&nbsp;€</td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1">an</td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">2800 BK</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">5.131,28&nbsp;€</td>
            </tr>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">6032 NB</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">88,00&nbsp;€</td>
            </tr>
            <tr>
              <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1"></td>
              <td style="text-align:center; width:100px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:40px" tabindex="1"></td>
              <td style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">2600 VORST</td>
              <td style="text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; min-width:140px" tabindex="1">16,72&nbsp;€</td>
            </tr>
          </tbody>
        </table><br></div>

`;

/**
 * Implements kopiereKiPrompt.
 *
 * @returns {unknown}
 */
function kopiereKiPrompt() {
  navigator.clipboard
    .writeText(erstelleKiPromptText())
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
    .catch((err) => {
      console.error("Fehler beim Kopieren:", err);
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      );
    });
}

/**
 * Implements toggleKiPromptVorschau.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText(); // Source-derived values; review when the underlying legal basis changes.
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl) {
    vorschauEl.textContent = erstelleKiPromptText();
  }
});
