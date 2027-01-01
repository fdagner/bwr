"use strict";
/**
 * @file Zentrale Ladelogik für Modell- und benutzerdefinierte Unternehmen.
 *
 * Lädt `data/unternehmen.yml`, übernimmt ältere Importe aus
 * `uploadedYamlCompanyData` in `userCompanies`, führt Kern-, Import- und
 * Benutzerdaten in `window.yamlData` zusammen und stellt die gemeinsamen
 * Firmen-Helfer bereit.
 *
 * Erwartet `js-yaml` (`jsyaml`) und wird vor den Seitenskripten eingebunden.
 *
 * Stellt zusätzlich die gemeinsamen Unternehmens-Helfer bereit:
 * `getUserCompanies`, `autoSelectMyCompany` und
 * `autoSelectMyCompanyOnlyIfNeeded`.
 *
 * Löst nach dem Laden das Ereignis `yamlDataLoaded` auf `document` aus.
 */

/** Schlüssel des aktuell ausgewählten Modellunternehmens im Local Storage. */
const MY_COMPANY_STORAGE_KEY = "myCompany";

/**
 * Liest den Namen des aktuell ausgewählten Modellunternehmens.
 *
 * @returns {string} Name des Modellunternehmens oder eine leere Zeichenkette.
 */
function getMyCompany() {
  try {
    return (localStorage.getItem(MY_COMPANY_STORAGE_KEY) || "").trim();
  } catch (e) {
    return "";
  }
}

/**
 * Speichert das aktuell ausgewählte Modellunternehmen und benachrichtigt
 * alle Seitenkomponenten über `myCompanyChanged`.
 *
 * @param {string} name Name des Modellunternehmens; leer entfernt die Auswahl.
 * @returns {string} Der gespeicherte (getrimmte) Name.
 */
function setMyCompany(name) {
  const wert = String(name ?? "").trim();
  try {
    if (wert) localStorage.setItem(MY_COMPANY_STORAGE_KEY, wert);
    else localStorage.removeItem(MY_COMPANY_STORAGE_KEY);
  } catch (e) {
    /* localStorage nicht verfügbar */
  }
  const detail = { name: wert };
  try {
    document.dispatchEvent(
      new CustomEvent("myCompanyChanged", { detail }),
    );
    window.dispatchEvent(new CustomEvent("myCompanyChanged", { detail }));
    window.dispatchEvent(
      new StorageEvent("storage", { key: MY_COMPANY_STORAGE_KEY }),
    );
  } catch (e) {
    /* Event-API nicht verfügbar */
  }
  return wert;
}

/**
 * Entfernt die Auswahl des Modellunternehmens und benachrichtigt die Seiten.
 *
 * @returns {void}
 */
function clearMyCompany() {
  setMyCompany("");
}

/**
 * Liest die benutzerdefinierten Unternehmen aus dem Local Storage.
 *
 * @returns {Array<Object>} Gespeicherte Unternehmen oder eine leere Liste.
 */
function getUserCompanies() {
  const stored = localStorage.getItem("userCompanies");
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn("userCompanies im localStorage konnten nicht gelesen werden:", e);
    return [];
  }
}

/**
 * Wählt das im Local Storage gespeicherte eigene Unternehmen in den Dropdowns aus.
 *
 * @param {Object} [options] Optionale Einstellungen (selector, match, dispatchChange, onSelect).
 * @returns {void}
 */
function autoSelectMyCompany(options) {
  const opts = options || {};
  const myCompanyName = getMyCompany();
  if (!myCompanyName) return;

  const dropdowns = document.querySelectorAll(
    opts.selector || "select.meinUnternehmen",
  );

  dropdowns.forEach((dropdown) => {
    const optionsArr = Array.from(dropdown.options);
    const matchingOption =
      opts.match === "includes"
        ? optionsArr.find((opt) => opt.value.includes(myCompanyName))
        : optionsArr.find((opt) => opt.value === myCompanyName);

    if (!matchingOption) return;
    dropdown.value = matchingOption.value;

    if (typeof opts.onSelect === "function") {
      opts.onSelect(myCompanyName, dropdown);
    } else if (typeof fillBezeichnungsfelderEinkauf === "function") {
      fillBezeichnungsfelderEinkauf(myCompanyName);
    }

    if (opts.dispatchChange !== false) {
      dropdown.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

/**
 * Wählt das eigene Unternehmen nur dann aus, wenn im Dropdown noch kein Unternehmen gewählt ist.
 *
 * @returns {void}
 */
function autoSelectMyCompanyOnlyIfNeeded() {
  const company = getMyCompany();
  if (!company) return;

  document.querySelectorAll("select.meinUnternehmen").forEach((select) => {
    if (
      select.value &&
      select.value.trim() !== "" &&
      select.value !== "Bitte wählen"
    ) {
      return;
    }
    const opt = Array.from(select.options).find(
      (o) => o.value === company || o.text === company,
    );
    if (opt) {
      select.value = opt.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

/**
 * Befüllt ein oder mehrere Unternehmens-Dropdowns aus `yamlData`
 * (sortiert nach Branche und Name) und wählt optional das gespeicherte
 * Modellunternehmen vor.
 *
 * @param {string|Element|Array<Element>} ziel CSS-Selektor oder Select-Element(e).
 * @param {Object} [optionen] Einstellungen:
 *   - `platzhalter`: Text der deaktivierten Leeroption, `false` = keine;
 *   - `wert`: `"name"` (Standard), `"vollname"` (Name + Rechtsform) oder
 *     `"index"` (Position in der Unternehmensliste);
 *   - `dataset`: `false` verhindert `data-id`/`data-rechtsform`/`data-branche`;
 *   - `daten`: eigene Unternehmensliste statt `yamlData`;
 *   - `filter`: Filterfunktion `(unternehmen) => boolean`;
 *   - `sortierung`: `"none"` behält die Reihenfolge bei;
 *   - `meineFirma`: `false` verhindert die Vorauswahl von `myCompany`;
 *   - `leerWarnen`: `true` gibt eine Konsolenwarnung bei leeren Daten aus.
 * @returns {number} Anzahl der befüllten Unternehmen.
 */
function fuelleUnternehmensDropdown(ziel, optionen) {
  const opts = optionen || {};
  const selects = [];
  if (typeof ziel === "string") {
    selects.push(...document.querySelectorAll(ziel));
  } else if (ziel instanceof Element) {
    selects.push(ziel);
  } else if (ziel && typeof ziel[Symbol.iterator] === "function") {
    for (const eintrag of ziel) {
      if (typeof eintrag === "string") {
        selects.push(...document.querySelectorAll(eintrag));
      } else if (eintrag instanceof Element) {
        selects.push(eintrag);
      }
    }
  }
  if (!selects.length) return 0;

  const quelle = Array.isArray(opts.daten)
    ? opts.daten
    : typeof yamlData !== "undefined" && Array.isArray(yamlData)
      ? yamlData
      : [];
  if (!quelle.length) {
    if (opts.leerWarnen) {
      console.warn("yamlData ist leer → keine Unternehmen zum Befüllen");
    }
    return 0;
  }

  const unternehmen = quelle
    .map((eintrag) =>
      eintrag && eintrag.unternehmen ? eintrag.unternehmen : eintrag,
    )
    .filter((u) => u && u.name)
    .filter((u) => typeof opts.filter !== "function" || opts.filter(u));

  if (opts.sortierung !== "none") {
    unternehmen.sort((a, b) => {
      const brancheA = a.branche || "";
      const brancheB = b.branche || "";
      if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
      return (a.name || "").localeCompare(b.name || "");
    });
  }

  const platzhalter =
    opts.platzhalter === false
      ? null
      : typeof opts.platzhalter === "string"
        ? opts.platzhalter
        : "— bitte Unternehmen auswählen —";
  const wertModus = opts.wert || "name";
  const mitDataset = opts.dataset !== false;
  const meineFirma = getMyCompany();

  selects.forEach((select) => {
    select.innerHTML = "";
    if (platzhalter !== null) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.text = platzhalter;
      opt.disabled = true;
      opt.selected = true;
      select.appendChild(opt);
    }
    unternehmen.forEach((u, index) => {
      const vollname = `${u.name} ${u.rechtsform || ""}`.trim();
      const displayText = u.branche
        ? `${u.branche} – ${vollname}`
        : vollname;
      const option = document.createElement("option");
      option.value =
        wertModus === "vollname"
          ? vollname
          : wertModus === "index"
            ? String(index)
            : u.name;
      option.textContent = displayText;
      if (mitDataset) {
        option.dataset.id = u.id || "";
        option.dataset.rechtsform = u.rechtsform || "";
        option.dataset.branche = u.branche || "";
      }
      select.appendChild(option);
    });

    if (opts.meineFirma !== false && meineFirma) {
      const passendeOption = Array.from(select.options).find(
        (o) => o.value === meineFirma || o.text === meineFirma,
      );
      if (passendeOption) select.value = passendeOption.value;
    }
  });

  return unternehmen.length;
}

let yamlData = [];
window.yamlData = yamlData;

(function () {
  "use strict";

  let coreCompanies = [];
  let readyPromise = null;
  let loaded = false;

  /**
   * Erstellt einen stabilen Schlüssel zum Deduplizieren von Unternehmen.
   *
   * @param {Object} c Unternehmensobjekt.
   * @returns {string} Schlüssel aus ID und normalisiertem Namen.
   */
  function unternehmenSchluessel(c) {
    return (
      String(c?.unternehmen?.id ?? "") +
      "|" +
      String(c?.unternehmen?.name ?? "")
        .trim()
        .toLowerCase()
    );
  }

  /**
   * Prüft, ob ein Unternehmen bereits in den Kern-YAML-Daten vorhanden ist.
   *
   * @param {Object} unternehmen Zu prüfendes Unternehmen.
   * @param {Array<Object>} coreData Kern-Unternehmensliste.
   * @returns {boolean} `true`, wenn das Unternehmen bereits vorhanden ist.
   */
  function existiertInCore(unternehmen, coreData) {
    const schluessel = unternehmenSchluessel(unternehmen);
    const name = String(unternehmen?.unternehmen?.name ?? "")
      .trim()
      .toLowerCase();
    return (coreData || []).some(
      (c) =>
        unternehmenSchluessel(c) === schluessel ||
        String(c?.unternehmen?.name ?? "")
          .trim()
          .toLowerCase() === name,
    );
  }

  /**
   * Entfernt doppelte Unternehmen anhand ihres Schlüssels.
   *
   * @param {Array<Object>} liste Unternehmensliste.
   * @returns {Array<Object>} Deduplizierte Liste.
   */
  function dedupliziere(liste) {
    const seen = new Set();
    const out = [];
    for (const c of liste || []) {
      const key = unternehmenSchluessel(c);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
    return out;
  }

  /**
   * Vergibt eine neue, noch nicht verwendete Unternehmens-ID.
   *
   * @param {Iterable<number|string>} verwendeteIds Bereits belegte IDs.
   * @param {Object[]} [weitere] Weitere Unternehmen, deren IDs belegt sind.
   * @returns {number} Neue ID.
   */
  function neueUnternehmensId(verwendeteIds, weitere = []) {
    const belegt = new Set(verwendeteIds || []);
    (weitere || []).forEach((c) => {
      if (c?.unternehmen?.id !== undefined) belegt.add(c.unternehmen.id);
    });
    let maxId = 0;
    belegt.forEach((id) => {
      const n = Number(id) || 0;
      if (n > maxId) maxId = n;
    });
    let neueId = maxId + 1;
    while (belegt.has(neueId)) neueId++;
    return neueId;
  }

  /**
   * Speichert die benutzerdefinierten Unternehmen im Local Storage.
   *
   * @param {Array<Object>} companies Unternehmen, die gespeichert werden.
   * @returns {void}
   */
  function saveUserCompanies(companies) {
    localStorage.setItem("userCompanies", JSON.stringify(companies || []));
  }

  /**
   * Lädt die Kern-Unternehmensdaten aus der YAML-Datei (mit Cache-Fallback).
   *
   * @returns {Promise<Array<Object>>} Kern-Unternehmensliste.
   */
  async function fetchCore() {
    try {
      const resp = await fetch("data/unternehmen.yml", { cache: "no-cache" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const text = await resp.text();
      const coreData = jsyaml.load(text) || [];
      try {
        sessionStorage.setItem("standardYamlData", JSON.stringify(coreData));
      } catch (e) {}
      try {
        localStorage.setItem("standardYamlData", JSON.stringify(coreData));
      } catch (e) {}
      return coreData;
    } catch (err) {
      console.warn(
        "Core-YAML konnte nicht frisch geladen werden, Fallback auf Cache",
        err,
      );
      try {
        const s =
          sessionStorage.getItem("standardYamlData") ||
          localStorage.getItem("standardYamlData");
        return s ? JSON.parse(s) || [] : [];
      } catch (e) {
        return [];
      }
    }
  }

  /**
   * Übernimmt Unternehmen aus dem früheren Speicher `uploadedYamlCompanyData`
   * in die Liste der eigenen Unternehmen (`userCompanies`).
   *
   * @param {Array<Object>} coreData Unternehmen aus der Core-Datei.
   * @returns {number} Anzahl übernommener Unternehmen.
   */
  function migrateUploadedCompaniesToUserCompanies(coreData) {
    const uploadedJSON = localStorage.getItem("uploadedYamlCompanyData");
    if (!uploadedJSON) return 0;

    let uploaded;
    try {
      uploaded = JSON.parse(uploadedJSON);
    } catch (err) {
      console.warn("uploadedYamlCompanyData korrupt → entfernt", err);
      localStorage.removeItem("uploadedYamlCompanyData");
      return 0;
    }

    if (!Array.isArray(uploaded)) {
      localStorage.removeItem("uploadedYamlCompanyData");
      return 0;
    }

    const userCompanies = getUserCompanies();
    const verwendeteIds = new Set(
      [...(coreData || []), ...userCompanies].map((c) => c?.unternehmen?.id),
    );
    let uebernommen = 0;

    for (const u of uploaded) {
      if (!u || !u.unternehmen) continue;
      if (existiertInCore(u, coreData)) continue;

      const name = String(u.unternehmen.name ?? "")
        .trim()
        .toLowerCase();
      const bereitsInUserListe = userCompanies.some((c) => {
        const vorhandenerName = String(c?.unternehmen?.name ?? "")
          .trim()
          .toLowerCase();
        return (
          unternehmenSchluessel(c) === unternehmenSchluessel(u) ||
          (name && vorhandenerName === name)
        );
      });
      if (bereitsInUserListe) continue;

      const kopie = JSON.parse(JSON.stringify(u));
      if (verwendeteIds.has(kopie.unternehmen.id)) {
        kopie.unternehmen.id = neueUnternehmensId(verwendeteIds);
      }
      verwendeteIds.add(kopie.unternehmen.id);
      kopie._permanentlyValid = true;
      kopie._imported = true;
      delete kopie._obsolete;
      userCompanies.push(kopie);
      uebernommen++;
    }

    saveUserCompanies(userCompanies);
    localStorage.removeItem("uploadedYamlCompanyData");
    if (uebernommen > 0) {
      console.log(
        uebernommen,
        "importierte Unternehmen in „Meine hinzugefügten Unternehmen“ übernommen",
      );
    }
    return uebernommen;
  }

  /**
   * Markiert benutzerdefinierte Unternehmen und führt sie in `yamlData` ein.
   *
   * @returns {void}
   */
  function mergeUserCompaniesIntoYamlData() {
    const userCompanies = getUserCompanies();
    const base = yamlData.filter((c) => !c._isUserCompany);
    if (userCompanies.length === 0) {
      yamlData = base;
      window.yamlData = yamlData;
      return;
    }
    userCompanies.forEach((c) => {
      if (c && typeof c === "object") c._isUserCompany = true;
    });
    yamlData = [...base, ...userCompanies];
    window.yamlData = yamlData;
  }

  /**
   * Initialisiert die Unternehmensliste aus Kern-, Import- und Benutzerdaten.
   *
   * @returns {Promise<Array<Object>>} Geladene Unternehmensliste.
   */
  async function init() {
    const coreData = await fetchCore();
    coreCompanies = Array.isArray(coreData) ? coreData : [];
    migrateUploadedCompaniesToUserCompanies(coreCompanies);
    yamlData = dedupliziere([...coreCompanies]);
    mergeUserCompaniesIntoYamlData();
    loaded = true;

    try {
      showCompanyInfo();
    } catch (e) {
      console.warn("company-loader log fehlgeschlagen", e);
    }
    try {
      document.dispatchEvent(new Event("yamlDataLoaded"));
    } catch (e) {}
    return yamlData;
  }

  /**
   * Gibt Unternehmensinformationen in der Konsole aus und liefert eine Zusammenfassung.
   *
   * @returns {Object} Zusammenfassung über geladene und eigene Unternehmen.
   */
  function showCompanyInfo() {
    const userCompanies = getUserCompanies();
    const myCompany = getMyCompany();
    console.log("[company-loader] Unternehmen geladen:", yamlData.length);
    console.log(
      "[company-loader] Eigene Unternehmen (" + userCompanies.length + "):",
      userCompanies.map((c) => c?.unternehmen?.name).filter(Boolean),
    );
    console.log(
      "[company-loader] Gespeichertes Modellunternehmen (myCompany):",
      myCompany || "(keines)",
    );
    const liste = yamlData.map((c) =>
      (
        c?.unternehmen?.id +
        " " +
        c?.unternehmen?.name +
        " " +
        (c?.unternehmen?.rechtsform || "")
      ).trim(),
    );
    console.log("[company-loader] Liste:", liste);
    return {
      count: yamlData.length,
      userCompanies: userCompanies
        .map((c) => c?.unternehmen?.name)
        .filter(Boolean),
      myCompany: myCompany || null,
      list: liste,
    };
  }

  /**
   * Liefert die aktuell geladene Unternehmensliste.
   *
   * @returns {Array<Object>} Unternehmensliste.
   */
  function getCompanies() {
    return yamlData;
  }

  /**
   * Liefert die Kern-Unternehmen ohne Benutzer- und Importdaten.
   *
   * @returns {Array<Object>} Kopie der Kern-Unternehmensliste.
   */
  function getCoreCompanies() {
    return [...coreCompanies];
  }

  /**
   * Sucht ein Unternehmen exakt nach seinem Namen.
   *
   * @param {string} name Unternehmensname.
   * @returns {Object|undefined} Gefundenes Unternehmen.
   */
  function getCompanyByName(name) {
    return (yamlData || []).find((c) => c?.unternehmen?.name === name);
  }

  /**
   * Gibt an, ob die Unternehmensdaten bereits initialisiert wurden.
   *
   * @returns {boolean} Ladestatus.
   */
  function isLoaded() {
    return loaded;
  }

  /**
   * Liefert ein Promise, das nach Abschluss der Initialisierung aufgelöst wird.
   *
   * @returns {Promise<Array<Object>>} Promise auf die Unternehmensliste.
   */
  function companiesReady() {
    if (!readyPromise) readyPromise = init();
    return readyPromise;
  }

  /**
   * Lädt die Unternehmen neu und aktualisiert die globale Liste.
   *
   * @returns {Promise<Array<Object>>} Promise auf die neu geladene Liste.
   */
  async function refreshCompanies() {
    readyPromise = null;
    loaded = false;
    return companiesReady();
  }

  /**
   * Kompatibilitätsfunktion: liefert nur den Ladezustand.
   *
   * @returns {boolean} Ladestatus.
   */
  function loadYamlFromLocalStorage() {
    return loaded;
  }

  /**
   * Kompatibilitätsfunktion: die YAML-Daten lädt der Loader selbst.
   *
   * @returns {void}
   */
  function loadDefaultYaml() {
    /* handled by loader */
  }

  // Globale Funktionen bereitstellen.
  window.BwRCompanies = {
    getCompanies,
    getCoreCompanies,
    getCompanyByName,
    getUserCompanies,
    saveUserCompanies,
    mergeUserCompaniesIntoYamlData,
    neueUnternehmensId,
    refreshCompanies,
    companiesReady,
    isLoaded,
    showCompanyInfo,
    getMyCompany,
    setMyCompany,
    clearMyCompany,
    fuelleDropdown: fuelleUnternehmensDropdown,
    unternehmenSchluessel,
    existiertInCore,
  };
  window.showCompanyInfo = showCompanyInfo;
  window.getUserCompanies = getUserCompanies;
  window.saveUserCompanies = saveUserCompanies;
  window.mergeUserCompaniesIntoYamlData = mergeUserCompaniesIntoYamlData;
  window.getCompanyByName = getCompanyByName;
  window.refreshCompanies = refreshCompanies;
  window.companiesReady = companiesReady;
  window.loadYamlFromLocalStorage = loadYamlFromLocalStorage;
  window.loadDefaultYaml = loadDefaultYaml;
  window.getMyCompany = getMyCompany;
  window.setMyCompany = setMyCompany;
  window.clearMyCompany = clearMyCompany;
  window.fuelleUnternehmensDropdown = fuelleUnternehmensDropdown;

  // Automatischer Start
  readyPromise = init();
})();
