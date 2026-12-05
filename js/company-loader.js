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
// Central, global loading logic for model companies and user-added companies.
// Loaded once per page (after js-yaml.min.js, before the page script).
// Provides globally: yamlData (array), getUserCompanies, saveUserCompanies,
// mergeUserCompaniesIntoYamlData, getCompanyByName, refreshCompanies, companiesReady.
// Dispatches the 'yamlDataLoaded' event on document once the data is ready.

var yamlData = [];

(function () {
  "use strict";

   /**
    * Builds a stable key for deduplicating company entries.
    *
    * @param {Object} c Company-like object.
    * @param {Object} [c.unternehmen] Company data.
    * @param {string|number} [c.unternehmen.id] Company id.
    * @param {string} [c.unternehmen.name] Company name.
    * @returns {string} Deduplication key of the form `<id>|<lowercased-name>`.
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
    * Checks whether a company already exists in the core YAML dataset.
    *
    * @param {Object} unternehmen Company-like object.
    * @param {Array<Object>} coreData Core company list.
    * @returns {boolean} `true` when the company is already present.
    */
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
  /**
    * Deduplicates an array of companies using the deduplication key.
    *
    * @param {Array<Object>} liste Companies to deduplicate.
    * @returns {Array<Object>} Deduplicated list.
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
    * Returns the list of user-uploaded companies stored in `localStorage`.
    *
    * @returns {Array<Object>} Stored companies (empty array on errors).
    */
   function getUserCompanies() {
    const stored = localStorage.getItem("userCompanies");
    if (!stored) return [];
    try {
      return JSON.parse(stored) || [];
    } catch (e) {
      return [];
    }
  }
  /**
    * Persists the given companies into `localStorage`.
    *
    * @param {Array<Object>} companies Companies to store.
    * @returns {void}
    */
   function saveUserCompanies(companies) {
    localStorage.setItem("userCompanies", JSON.stringify(companies || []));
  }

  /**
    * Fetches the core YAML company dataset from the server.
    *
    * @returns {Promise<Array<Object>>} Core company list.
    */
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

  /**
    * Loads and validates user-uploaded YAML companies from `localStorage`.
    *
    * Uploaded companies are deduplicated against `coreData` and rewritten
    * with fresh ids when id collisions occur.
    *
    * @param {Array<Object>} coreData Core companies used for deduplication.
    * @returns {Promise<Array<Object>>} Additional companies.
    */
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

  /**
    * Marks user-added companies as user entries and merges them into
    * `window.yamlData`.
    *
    * @returns {void}
    */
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

  /**
    * Initializes `yamlData` by combining core, uploaded, and user-added
    * companies.
    *
    * @returns {Promise<Array<Object>>} Final company list.
    */
   async function init() {
    const coreData = await fetchCore();
    const zusaetzliche = await loadUploaded(coreData);
    yamlData = dedupliziere([...coreData, ...zusaetzliche]);
    window.yamlData = yamlData;
    // Append user companies.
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
    // Diagnostic log: how many, which, user companies and saved model company.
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
    * Logs company information to the console and returns a small summary.
    *
    * @returns {{count:number, userCompanies:Array<string>, myCompany:string|null, list:Array<string>}}
    *   Summary object.
    */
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
  /**
    * Returns the currently loaded company dataset.
    *
    * @returns {Array<Object>} Current `yamlData` array.
    */
   function getCompanies() {
    return yamlData;
  }
  /**
    * Finds a company by its `unternehmen.name`.
    *
    * @param {string} name Exact company name.
    * @returns {Object|undefined} Matching company object.
    */
   function getCompanyByName(name) {
    return (yamlData || []).find((c) => c?.unternehmen?.name === name);
  }
  /**
    * Indicates whether the dataset has been initialized.
    *
    * @returns {boolean} `true` once initialization finished.
    */
   function isLoaded() {
    return loaded;
  }
  /**
    * Returns a promise that resolves when initialization finished.
    *
    * @returns {Promise<Array<Object>>} Promise resolving to `yamlData`.
    */
   function companiesReady() {
    if (!readyPromise) readyPromise = init();
    return readyPromise;
  }
  /**
    * Re-initializes companies (resets the ready promise and reloads core and uploads).
    *
    * @returns {Promise<void>}
    */
   async function refreshCompanies() {
    readyPromise = null;
    await companiesReady();
  }

  // Back-compat: no-op loaders for pages that still call them.
  /**
    * Backward-compatibility helper; the new loader no longer reads a separate YAML file
    * directly in the page.
    *
    * @returns {boolean} Whether initialization completed.
    */
   function loadYamlFromLocalStorage() {
    return loaded;
  }
  /**
    * Backward-compatibility helper; core YAML is loaded by the loader itself.
    *
    * @returns {void}
    */
   function loadDefaultYaml() {
    /* handled by loader */
  }

  // Expose globals.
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

  // Auto-start
  readyPromise = init();
})();
