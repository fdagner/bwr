/**
 * @file Loads chart-of-accounts-related company data from YAML.
 *
 * Fetches `js/unternehmen.yml` (core companies), merges user-uploaded YAML
 * companies from `localStorage`, deduplicates companies by `unternehmen.id`
 * and `unternehmen.name`, and exposes the resulting list as `window.yamlData`.
 *
 * Dispatches the `yamlDataLoaded` event on `document` once data is ready.
 */
// js/company-loader.js
// Zentrale Ladelogik für Modellunternehmen und benutzerdefinierte Unternehmen.
// Wird einmal pro Seite geladen (nach js-yaml.min.js, vor dem Seitenskript).
// Stellt global bereit: yamlData (Array), getUserCompanies, saveUserCompanies,
// mergeUserCompaniesIntoYamlData, getCompanyByName, refreshCompanies, companiesReady.
// Löst das Ereignis 'yamlDataLoaded' auf document aus, sobald die Daten bereit sind.

var yamlData = [];

(function () {
  "use strict";

   /** Erstellt einen stabilen Schlüssel zum Deduplizieren von Unternehmen. */
   function unternehmenSchluessel(c) {
    return (
      String(c?.unternehmen?.id ?? "") +
      "|" +
      String(c?.unternehmen?.name ?? "")
        .trim()
        .toLowerCase()
    );
  }
   /** Prüft, ob ein Unternehmen bereits in den Kern-YAML-Daten vorhanden ist. */
   function existiertInCore(unternehmen, coreData) {
    const s = unternehmenSchluessel(unternehmen);
    const name = String(unternehmen?.unternehmen?.name ?? "")
      .trim()
      .toLowerCase();
    return (coreData || []).some(
      (c) =>
        unternehmenSchluessel(c) === s ||
        String(c?.unternehmen?.name ?? "")
          .trim()
          .toLowerCase() === name,
    );
  }
   /** Entfernt doppelte Unternehmen anhand ihres Schlüssels. */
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

   /** Lädt die benutzerdefinierten Unternehmen aus dem Local Storage. */
   function getUserCompanies() {
    const stored = localStorage.getItem("userCompanies");
    if (!stored) return [];
    try {
      return JSON.parse(stored) || [];
    } catch (e) {
      return [];
    }
  }
   /** Speichert die benutzerdefinierten Unternehmen im Local Storage. */
   function saveUserCompanies(companies) {
    localStorage.setItem("userCompanies", JSON.stringify(companies || []));
  }

   /** Lädt die Kern-Unternehmensdaten aus der YAML-Datei (mit Cache-Fallback). */
   async function fetchCore() {
    try {
      const resp = await fetch("js/unternehmen.yml?v=" + Date.now());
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

   /** Lädt hochgeladene YAML-Unternehmen, bereinigt Duplikate und vergibt kollisionsfreie IDs. */
   async function loadUploaded(coreData) {
    const uploadedJSON = localStorage.getItem("uploadedYamlCompanyData");
    if (!uploadedJSON) return [];
    let uploaded;
    try {
      uploaded = JSON.parse(uploadedJSON);
    } catch (e) {
      localStorage.removeItem("uploadedYamlCompanyData");
      return [];
    }
    if (!Array.isArray(uploaded)) return [];
    const verwendeteIds = new Set(coreData.map((c) => c?.unternehmen?.id));
    const zusaetzliche = [];
    for (const u of uploaded) {
      if (existiertInCore(u, coreData)) continue; // exaktes Duplikat
      if (verwendeteIds.has(u?.unternehmen?.id)) {
        const maxId = Math.max(
          0,
          ...[...coreData, ...zusaetzliche].map(
            (c) => Number(c?.unternehmen?.id) || 0,
          ),
        );
        let neueId = maxId + 1;
        while (
          verwendeteIds.has(neueId) ||
          zusaetzliche.some((x) => x?.unternehmen?.id === neueId)
        )
          neueId++;
        const copy = JSON.parse(JSON.stringify(u));
        if (copy.unternehmen) copy.unternehmen.id = neueId;
        verwendeteIds.add(neueId);
        zusaetzliche.push(copy);
      } else {
        verwendeteIds.add(u?.unternehmen?.id);
        zusaetzliche.push(u);
      }
    }
    if (zusaetzliche.length === 0) {
      localStorage.removeItem("uploadedYamlCompanyData");
    } else {
      localStorage.setItem(
        "uploadedYamlCompanyData",
        JSON.stringify(zusaetzliche),
      );
    }
    return zusaetzliche;
  }

   /** Markiert benutzerdefinierte Unternehmen und fügt sie in window.yamlData ein. */
   function mergeUserCompaniesIntoYamlData() {
    const userCompanies = getUserCompanies();
    if (userCompanies.length === 0) return;
    userCompanies.forEach((c) => {
      c._isUserCompany = true;
    });
    const base = yamlData.filter((c) => !c._isUserCompany);
    yamlData = [...base, ...userCompanies];
    window.yamlData = yamlData;
  }

  let readyPromise = null;
  let loaded = false;

   /** Initialisiert die Unternehmensliste aus Kern-, Upload- und Benutzerdaten. */
   async function init() {
    const coreData = await fetchCore();
    const zusaetzliche = await loadUploaded(coreData);
    yamlData = dedupliziere([...coreData, ...zusaetzliche]);
    window.yamlData = yamlData;
    // Benutzerdefinierte Unternehmen anhängen.
    const userCompanies = getUserCompanies();
    if (userCompanies.length > 0) {
      userCompanies.forEach((c) => {
        c._isUserCompany = true;
      });
      const base = yamlData.filter((c) => !c._isUserCompany);
      yamlData = [...base, ...userCompanies];
      window.yamlData = yamlData;
    }
    loaded = true;
    // Diagnoseprotokoll: Anzahl und Namen der Unternehmen sowie gespeichertes Modellunternehmen.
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

   /** Gibt Unternehmensinformationen in der Konsole aus und liefert eine Zusammenfassung. */
   function showCompanyInfo() {
    const userCompanies = getUserCompanies();
    const myCompany = (localStorage.getItem("myCompany") || "").trim();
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
   /** Liefert die aktuell geladene Unternehmensliste. */
   function getCompanies() {
    return yamlData;
  }
   /** Sucht ein Unternehmen exakt nach seinem Namen. */
   function getCompanyByName(name) {
    return (yamlData || []).find((c) => c?.unternehmen?.name === name);
  }
   /** Gibt an, ob die Unternehmensdaten bereits initialisiert wurden. */
   function isLoaded() {
    return loaded;
  }
   /** Liefert ein Promise, das nach Abschluss der Initialisierung aufgelöst wird. */
   function companiesReady() {
    if (!readyPromise) readyPromise = init();
    return readyPromise;
  }
   /** Setzt die Initialisierung zurück und lädt die Unternehmen neu. */
   async function refreshCompanies() {
    readyPromise = null;
    await companiesReady();
  }

  // Kompatibilität: Leerfunktionen für Seiten, die sie noch aufrufen.
   /** Kompatibilitätsfunktion: liefert nur den Ladezustand. */
   function loadYamlFromLocalStorage() {
    return loaded;
  }
   /** Kompatibilitätsfunktion ohne Funktion; die YAML-Daten lädt der Loader selbst. */
   function loadDefaultYaml() {
    /* handled by loader */
  }

  // Globale Funktionen bereitstellen.
  window.BwRCompanies = {
    getCompanies,
    getCompanyByName,
    getUserCompanies,
    saveUserCompanies,
    mergeUserCompaniesIntoYamlData,
    refreshCompanies,
    companiesReady,
    isLoaded,
    showCompanyInfo,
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

  // Automatischer Start
  readyPromise = init();
})();
