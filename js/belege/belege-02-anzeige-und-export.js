"use strict";
// ============================================================================
// User-defined companies - localStorage management
// ============================================================================

let uploadedLogoBase64 = null;

// Retrieves user-defined companies from `localStorage`

/**
 * Lädt die Unternehmensdaten über den gemeinsamen Loader und aktualisiert
 * anschließend alle Beleg-Dropdowns.
 *
 * @returns {Promise<void>}
 */
function ladeUnternehmenUndDropdowns() {
  return BwRCompanies.companiesReady()
    .then(() => {
      updateAllDropdowns();
    })
    .catch((error) => {
      console.error("Fehler beim Laden der Unternehmensdaten:", error);
    });
}

document.addEventListener("DOMContentLoaded", function () {
  ladeUnternehmenUndDropdowns();

  ["tag", "monat", "jahr"].forEach((feldId) => {
    document.getElementById(feldId)?.addEventListener(
      "change",
      aktualisiereRechnungsnummerNachDatum,
    );
  });
  aktualisiereRechnungsnummerNachDatum();

  initializeDropdownHandlers(); // deine Event-Listener

  lohnabrechnungsBerufFeldUmschalten();
  const selLohnabrechnung = document.getElementById(
    "svgDropdownLohnabrechnung",
  );
  if (selLohnabrechnung)
    selLohnabrechnung.addEventListener(
      "change",
      lohnabrechnungsBerufFeldUmschalten,
    );

});

/**
 * Restores a previously opened receipt snapshot into the UI.
 *
 * @param {Object} item Stored receipt snapshot.
 * @returns {void}
 */
function restoreOpenedBeleg(item) {
  if (!item) return;
  const tabMap = {
    rechnung: "rechnung",
    kontoauszug: "kontoauszug",
    quittung: "quittung",
    kassenbon: "kassenbon",
    email: "email",
    newspaper: "newspaper",
    lohnabrechnung: "lohnabrechnung",
    lohnjournal: "lohnjournal",
    lohnsteuertabelle: "lohnsteuertabelle",
    lieferantenbewertung: "lieferantenbewertung",
    bescheid: "bescheid",
    anlagenkarte: "anlagenkarte",
    immobilien: "immobilien",
    wertpapiere: "wertpapiere",
    mahnung: "mahnung",
    insolvenz: "insolvenz",
  };
  const rawMarkup =
    item.htmlContent ||
    item.svgContent ||
    (item.content && item.content.trim().startsWith("<") ? item.content : null);
  if (
    !rawMarkup &&
    !item.formState &&
    item.content &&
    item.content.startsWith("data:image/")
  ) {
    zeigeModal(
      "Dieser Beleg wurde nur als Bild ohne Vorlagendaten gespeichert. Bitte neu sammeln, um ihn bearbeiten zu können.",
    );
    return;
  }

  if (item.formState && item.formState.fields) {
    const belegType = item.belegType || item.formState.belegType || "rechnung";
    const tabName = tabMap[belegType] || belegType;
    if (typeof openTabFromURL === "function") openTabFromURL(tabName);
    for (const [elId, info] of Object.entries(item.formState.fields)) {
      const el = document.getElementById(elId);
      const vorher = el ? String(el.value) : null;
      if (typeof setFieldValue === "function") {
        setFieldValue(elId, info.value, info.type);
      }
      // Selekt-Umschaltung "nachziehen": change-Event feuern, damit die
      if (
        el &&
        el.tagName === "SELECT" &&
        info.type !== "checkbox" &&
        String(el.value) !== vorher
      ) {
        try {
          el.dispatchEvent(new Event("change", { bubbles: true }));
        } catch (e) {}
      }
    }
    const savedHtml = item.htmlContent || item.formState.containerHtml || "";
    setTimeout(async function () {
      if (belegType === "email") {
        try {
          await emailVorlageAnwenden();
        } catch (e) {
          console.warn(e);
        }
        const c = document.getElementById("emailContainer");
        if (c && savedHtml) c.innerHTML = savedHtml;
      } else if (belegType === "newspaper") {
        const colRange = document.getElementById("newspaperColumnRange");
        const colVal = document.getElementById("newspaperColumnValue");
        if (colRange && colVal) colVal.innerText = colRange.value;
        const applyBtn = document.getElementById("newspaperApplyChangesButton");
        if (applyBtn) applyBtn.click();
        const nd = document.getElementById("newspaperDiv");
        const nc = document.getElementById("newspaperContent");
        const colorIn = document.getElementById("newspaperColorInput");
        if (nd && colorIn) nd.style.backgroundColor = colorIn.value;
        if (nc && colRange) nc.style.columnCount = colRange.value;
      } else if (belegType === "rechnung" || belegType === "kontoauszug") {
        try {
          await applySVGholen(true);
        } catch (e) {
          console.warn("applySVGholen failed", e);
        }
      } else if (typeof executeApplyFunction === "function") {
        executeApplyFunction(belegType);
      }
    }, 150);
    return;
  }

  if (rawMarkup && typeof detectBelegType === "function") {
    try {
      const doc =
        typeof parseBelegMarkup === "function"
          ? parseBelegMarkup(rawMarkup)
          : new DOMParser().parseFromString(
              String(rawMarkup).replace(/&nbsp;/g, "&#160;"),
              "image/svg+xml",
            );
      const belegType = item.belegType || detectBelegType(doc);
      if (belegType) {
        const extractedData = extractBelegData(doc, belegType);
        window._lastImportData = extractedData;
        const tabName = tabMap[belegType] || belegType;
        setTimeout(function () {
          jumpToBeleg(belegType, tabName)
            .then(function () {
              if (belegType === "rechnung" || belegType === "kontoauszug") {
                try {
                  applySVGholen(true);
                } catch (e) {
                  console.warn("applySVGholen failed", e);
                }
              }
            })
            .catch(function (e) {
              console.warn("jumpToBeleg failed", e);
            });
        }, 200);
        return;
      }
    } catch (e) {
      console.warn("Beleg import failed", e);
    }
  }
  const cid = item.containerId || "rechnung1Container";
  const container = document.getElementById(cid);
  if (container) container.innerHTML = rawMarkup || item.content || "";
}

document.addEventListener(
  "yamlDataLoaded",
  function () {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("openBeleg");
    if (!id || !window.Collection) return;
    /** Lädt den angeforderten Beleg aus der Sammlung und stellt ihn wieder her. */
    const run = function () {
      Collection.getItem(id)
        .then(function (item) {
          // statt addItem). Reine Parameter-Links (shareUrl ohne openBeleg)
          // bleiben NEUTRAL und erzeugen einen neuen Eintrag.
          if (item && item.collectionId) {
            window.belegAusSammlung = {
              id: item.id,
              collectionId: item.collectionId,
            };
          } else {
            window.belegAusSammlung = null;
          }
          if (typeof aktualisiereSammlungButtons === "function")
            aktualisiereSammlungButtons();
          restoreOpenedBeleg(item);
        })
        .catch(function (e) {
          console.warn("openBeleg failed", e);
        });
    };
    if (window._belegeInitialisiert) run();
    else document.addEventListener("belegeInitialisiert", run, { once: true });
  },
  { once: true },
);

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("belegImportInput");

// Klick auf das Input selbst darf nicht zur Dropzone hochbubbeln
fileInput.addEventListener("click", (e) => e.stopPropagation());

dropZone.addEventListener("click", () => fileInput.click());

// Drag & Drop Styling
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) handleBelegImport(file);
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (file) handleBelegImport(file);
  fileInput.value = "";
});

// ============================================================================
// DROPDOWN-VERWALTUNG
// ============================================================================
/**
 * Rebuilds all dropdowns from `yamlData`.
 *
 * @returns {void}
 */
function updateAllDropdowns() {
  if (!yamlData || yamlData.length === 0) return;

  // Sortiere Daten einmal
  const sortedData = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    return brancheA.localeCompare(brancheB);
  });

  Object.keys(DROPDOWN_CONFIG).forEach((dropdownId) => {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.text = "— Bitte Unternehmen auswählen —";
    placeholder.disabled = true;
    placeholder.selected = true;
    dropdown.appendChild(placeholder);

    sortedData.forEach((company) => {
      const option = document.createElement("option");
      option.value = company.unternehmen.name;
      option.text =
        `${company.unternehmen.branche} - ${company.unternehmen.name} ${company.unternehmen.rechtsform || ""}`.trim();
      dropdown.appendChild(option);
    });

    dropdown.value = "";

    const myCompany = getMyCompany();
    if (myCompany && dropdown.classList.contains("meinUnternehmen")) {
      const opt = Array.from(dropdown.options).find(
        (o) => o.value.trim() === myCompany || o.text.trim() === myCompany,
      );
      if (opt) {
        dropdown.value = opt.value;
        dropdown.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  });

  // Signal an andere Scripts (z. B. beleg_url_parameter.js), dass die
  document.dispatchEvent(new Event("yamlDataLoaded"));

  alleBelegeAutomatischErstellen();
}

// ============================================================================
// EVENT-HANDLER & INITIALISIERUNG
// ============================================================================
/**
 * Attaches `change` listeners for each entry in `DROPDOWN_CONFIG`.
 *
 * @returns {void}
 */
function initializeDropdownHandlers() {
  Object.entries(DROPDOWN_CONFIG).forEach(([dropdownId, config]) => {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    dropdown.addEventListener("change", () => {
      config.onChange();
      if (config.autoUpdate) {
        applyOrderData();
      }
    });
  });
}

/**
 * Debounces a function call.
 *
 * @param {Function} func Function to debounce.
 * @param {number} wait Debounce delay in milliseconds.
 * @returns {(...args: unknown[]) => void} Debounced function.
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    /** Führt die Funktion nach Ablauf der Wartezeit mit den letzten Argumenten aus. */
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Vereinfachte reloadDropdownOptions
/**
 * Rebuilds dropdown options.
 *
 * @returns {void}
 */
function reloadDropdownOptions() {
  updateAllDropdowns();
}
