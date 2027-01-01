/**
 * @file Gemeinsame Helfer für benutzerdefinierte Unternehmen im Local Storage.
 */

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
  const myCompanyName = localStorage.getItem("myCompany");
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
  const company = localStorage.getItem("myCompany");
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
