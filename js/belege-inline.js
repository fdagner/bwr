/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
document.addEventListener("DOMContentLoaded", () => {
  [
    "umsatzsteuerInput",
    "quittungUSTInput",
    "kassenbonUSTInput",
    "immobilienUstInput",
  ].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) el.value = UST_REGEL;
    },
  );
  const steuersatz = document.getElementById("bescheidSteuersatzInput");
  if (steuersatz && typeof GRUNDERWERBSTEUER === "number") {
    steuersatz.value = GRUNDERWERBSTEUER;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);

  for (const [key, value] of params) {
    const field = document.getElementById(key + "Input");
    if (field) {
      field.value = decodeURIComponent(value).replace(/<[^>]*>/g, "");
    }
  }

  // Automatically generate the receipt.
  if (typeof applyOrderData === "function") {
    setTimeout(() => applyOrderData(), 500);
  }
});

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements updateFields.
 *
 * @returns {unknown}
 */
function updateFields() {
  const sel = document.getElementById("svgDropdownBescheid").value;
  const grund = sel === "bescheid1.svg";
  const kfz = sel === "bescheid4.svg";
  const grunderwerb = sel === "bescheid5.svg";
  document.getElementById("bescheidGrundsteuer").style.display = grund
    ? "block"
    : "none";
  document.getElementById("bescheidAbfall").style.display =
    grund || kfz || grunderwerb ? "none" : "block";
  document.getElementById("bescheidKraftfahrzeugsteuer").style.display = kfz
    ? "block"
    : "none";
  const grunderwerbFeld = document.getElementById("bescheidGrunderwerbsteuer");
  if (grunderwerbFeld) {
    grunderwerbFeld.style.display = grunderwerb ? "block" : "none";
  }
}

  // Live display of the computed (annual) deadline inside the form.
/**
 * Implements bescheidKfzFristAnzeige.
 *
 * @returns {unknown}
 */
function bescheidKfzFristAnzeige() {
  const anzeige = document.getElementById("bescheidFristAnzeige");
  if (!anzeige) return;
  // Deadline without year when no year is present in the receipt (year
  // field is empty or admission is without year). "Use script" always
  // prints a year; "20.." in the year field prints the placeholder
  // "20.." instead of a real year.
  const scriptJahr = document.getElementById("scriptJahrBescheid");
  const jahrFeld = document.getElementById("jahrBescheid");
  const scriptAktiv = !!(scriptJahr && scriptJahr.checked);
  const jahrText = jahrFeld ? jahrFeld.value.trim() : "";
  const ohneJahr = !scriptAktiv && jahrText === "";
  const jahrAnzeige = !scriptAktiv && jahrText === "20.." ? "20.." : null;
  const fristen =
    typeof window.bescheidKfzFristen === "function"
      ? window.bescheidKfzFristen(
          document.getElementById("bescheidZulassungInput").value,
          ohneJahr,
          jahrAnzeige,
        )
      : [];
  anzeige.textContent = fristen.length
    ? `${fristen[0]}${fristen[1] ? `, danach ${fristen[1]}` : ""}`
    : "–";
}

document
  .getElementById("svgDropdownBescheid")
  .addEventListener("change", () => {
    updateFields();
    // Switch the template immediately to the selected type.
    if (typeof bescheidApplySVGholen === "function") {
      bescheidApplySVGholen(true);
    }
  });

// Purchase date: include live computation of the deadline display.
document
  .getElementById("bescheidZulassungInput")
  .addEventListener("input", bescheidKfzFristAnzeige);

// Year field: user edits (including clearing) take over; the automatic
// year filling (letter date) no longer applies afterwards.
const jahrBescheidFeld = document.getElementById("jahrBescheid");
if (jahrBescheidFeld) {
  jahrBescheidFeld.addEventListener("input", () => {
    jahrBescheidFeld.dataset.kfzUser = "1";
    delete jahrBescheidFeld.dataset.kfzAuto;
    bescheidKfzFristAnzeige();
  });
}

  // Immobilien: "Kaufvertrag" blendet USt und Notarkosten aus und zeigt
  // Grundstücksart, Verkäufer und die Kaufpreisfelder ein.
(function () {
  const vorlage = document.getElementById("svgDropdownImmobilien");
  const grundstueckArt = document.getElementById(
    "immobilienGrundstueckArtInput",
  );
  const verkaeufer = document.getElementById("datenImmobilienVerkaeufer");
  if (!vorlage) return;

  const aktualisiere = () => {
    if (typeof immobilienFelderAnpassen === "function") {
      immobilienFelderAnpassen();
    }
    if (typeof immobilienApplySVGholen === "function") {
      immobilienApplySVGholen(true);
    }
  };

  vorlage.addEventListener("change", aktualisiere);
  grundstueckArt?.addEventListener("change", aktualisiere);
  verkaeufer?.addEventListener("change", aktualisiere);
  if (typeof immobilienFelderAnpassen === "function") {
    immobilienFelderAnpassen();
  }
})();

  // Cash receipt: items 2/3 only for Classic/eBon, not for Taxi.
const kassenbonDropdown = document.getElementById("svgDropdownKassenbon");
  // Fill the VAT dropdowns from the central rules in utils.js
  // Source-derived values; review when the underlying legal basis changes.
/**
 * Implements kassenbonUstDropdownsBefuellen.
 *
 * @returns {unknown}
 */
function kassenbonUstDropdownsBefuellen() {
  const saetze = [
    [window.UST_REGEL, "A – " + window.UST_REGEL + " % (regulär)"],
    [window.UST_ERMAESSIGT, "B – " + window.UST_ERMAESSIGT + " % (vermindert)"],
    [0, "C – 0 % (steuerfrei)"],
  ];
  for (const id of [
    "kassenbonUSTInput",
    "kassenbonUSTInput2",
    "kassenbonUSTInput3",
  ]) {
    const select = document.getElementById(id);
    if (!select || select.options.length > 0 || !window.UST_REGEL) continue;
    for (const [wert, text] of saetze) {
      const option = document.createElement("option");
      option.value = String(wert);
      option.textContent = text;
      select.appendChild(option);
    }
  }
}

if (kassenbonDropdown) {
  const kassenbonArtikelSichtbar = () => {
    const taxi = kassenbonDropdown.value === "kassenbontaxi.svg";
    ["kassenbonArtikel2", "kassenbonArtikel3"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = taxi ? "none" : "";
    });
  };
  kassenbonDropdown.addEventListener("change", kassenbonArtikelSichtbar);
  window.addEventListener("load", () => {
    kassenbonArtikelSichtbar();
    kassenbonUstDropdownsBefuellen();
  });
  document.addEventListener("DOMContentLoaded", kassenbonUstDropdownsBefuellen);
}

  // "Use script": write the current year into the year field (the field is
  // Source-derived values; review when the underlying legal basis changes.
const scriptJahrBescheidBox = document.getElementById("scriptJahrBescheid");
if (scriptJahrBescheidBox) {
  scriptJahrBescheidBox.addEventListener("change", () => {
    if (
      scriptJahrBescheidBox.checked &&
      typeof bescheidKfzFristAnzeige === "function"
    ) {
      jahrBescheidFeld.value = String(new Date().getFullYear());
      bescheidKfzFristAnzeige();
    }
  });
}

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // deadline is preserved).
(function () {
  const insolvenzOeffnung = document.getElementById("insolvenzOeffnungDateInput");
  if (!insolvenzOeffnung) return;
  insolvenzOeffnung.addEventListener("input", () => {
    const frist = document.getElementById("insolvenzFristInput");
    if (
      frist &&
      !frist.value.trim() &&
      typeof insolvenzDatumPlusTage === "function"
    ) {
      frist.value = insolvenzDatumPlusTage(insolvenzOeffnung.value, 42);
    }
  });
})();

  // Replaces BOTH previous load handlers (addEventListener + window.onload).
window.addEventListener("load", function () {
  // Set notice type from URL (if valid).
  const art = new URLSearchParams(window.location.search).get("art");
  const dropdown = document.getElementById("svgDropdownBescheid");
  if (art && Array.from(dropdown.options).some((o) => o.value === art)) {
    dropdown.value = art;
  }
  updateFields();
  // Admission: default = today (TT.MM.YYYY), only when still empty.
  const zulassungInput = document.getElementById("bescheidZulassungInput");
  if (zulassungInput && !zulassungInput.value.trim()) {
    const heute = new Date();
    const p = (n) => String(n).padStart(2, "0");
    zulassungInput.value = `${p(heute.getDate())}.${p(
      heute.getMonth() + 1,
    )}.${heute.getFullYear()}`;
  }
  // Source-derived values; review when the underlying legal basis changes.
  const betragInput = document.getElementById("bescheidBetragInput");
  if (betragInput && !betragInput.value.trim()) {
    const cents = Math.round((500 + Math.random() * 1000) * 100);
    betragInput.value = (cents / 100).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  bescheidKfzFristAnzeige();
});

  // Interest rate settings and info banner.
(function () {
  const bannerWert = document.getElementById("mahnungBasiszinsBannerWert");
  const bannerSeit = document.getElementById("mahnungBasiszinsBannerSeit");
  const bannerB2b = document.getElementById("mahnungB2bBannerWert");
  const zinssatzInput = document.getElementById("mahnungZinssatzInput");

  // Banner/loading formatting: German interest value "2.02".
  const mahnungZinsText = (x) =>
    Number(x).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  /**
   * Implements mahnungUpdateZinssatzAnzeige.
   *
   * @returns {unknown}
   */
  function mahnungUpdateZinssatzAnzeige() {
    if (bannerWert && typeof getBasiszinssatz === "function") {
      bannerWert.textContent = mahnungZinsText(getBasiszinssatz()) + " %";
    } else if (bannerWert) {
      bannerWert.textContent = mahnungZinsText(2.02) + " %";
    }
    if (bannerSeit && typeof BASISZINSSATZ_SEIT !== "undefined") {
      bannerSeit.textContent = BASISZINSSATZ_SEIT;
    }
    if (bannerB2b && typeof verzugszinsSatz === "function") {
      bannerB2b.textContent =
        mahnungZinsText(verzugszinsSatz("unternehmen")) + " % p. a.";
    }
  }

  // Default button: set the interest-rate field back to base rate + 9 pp.
  document
    .getElementById("mahnungZinssatzStandard")
    .addEventListener("click", function () {
      if (typeof verzugszinsSatz === "function") {
        zinssatzInput.value = verzugszinsSatz("unternehmen");
      }
      if (typeof mahnungApplySVGholen === "function") mahnungApplySVGholen();
    });

  // Template switch: build the reminder (Mahnung) immediately with the newly
  // selected template.
  document
    .getElementById("svgDropdownMahnung")
    ?.addEventListener("change", function () {
      if (typeof mahnungApplySVGholen === "function") mahnungApplySVGholen();
    });

  document.addEventListener("basiszinschange", function () {
    mahnungUpdateZinssatzAnzeige();
    if (
      zinssatzInput &&
      document.activeElement !== zinssatzInput &&
      typeof verzugszinsSatz === "function"
    ) {
      zinssatzInput.value = verzugszinsSatz("unternehmen");
    }
  });

  window.addEventListener("load", function () {
    // Bring the interest-rate field to the valid value.
    if (zinssatzInput && typeof verzugszinsSatz === "function") {
      zinssatzInput.value = verzugszinsSatz("unternehmen");
    }
    // Date: prefill (letter) with today; maturity is 30 days earlier.
    const heute = new Date();
    const iso = (d) => {
      const p = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    };
    const datumBrief = document.getElementById("mahnungRechnungsdatumInput");
    const datumFaellig = document.getElementById("mahnungFaelligkeitInput");
    if (datumFaellig && !datumFaellig.value) {
      const rueck = new Date(heute);
      rueck.setDate(rueck.getDate() - 30);
      datumFaellig.value = iso(rueck);
    }
    if (datumBrief && !datumBrief.value) {
      const rechnung = new Date(heute);
      rechnung.setDate(rechnung.getDate() - 45);
      datumBrief.value = iso(rechnung);
    }

    // Set the letter date picker to today.
    const p0 = (n) => String(n).padStart(2, "0");
    const tagSel = document.getElementById("tagMahnung");
    const monatSel = document.getElementById("monatMahnung");
    if (
      tagSel &&
      tagSel.querySelector(`option[value="${p0(new Date().getDate())}"]`)
    ) {
      tagSel.value = p0(new Date().getDate());
    }
    if (
      monatSel &&
      monatSel.querySelector(`option[value="${p0(new Date().getMonth() + 1)}"]`)
    ) {
      monatSel.value = p0(new Date().getMonth() + 1);
    }

    // Prefill the letter year (current year) if empty.
    const jahrInput = document.getElementById("jahrMahnung");
    if (jahrInput && !jahrInput.value) {
      jahrInput.value = String(new Date().getFullYear());
      // If the receipt was already rendered without a year, rebuild it.
      const jahrElem = document.querySelector(
        "#mahnungContainer .aktuellesJahrMahnung",
      );
      if (
        jahrElem &&
        !jahrElem.textContent &&
        typeof mahnungApplySVGholen === "function"
      ) {
        mahnungApplySVGholen();
      }
    }
    mahnungUpdateZinssatzAnzeige();
  });
})();

// Get the element with id="defaultOpen" and click on it
document.getElementById("defaultOpen").click();

/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  // Find all dropdowns with class="meinUnternehmen".
  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    // Find the matching option.
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      // Trigger change event in case other scripts react to it.
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

/**
 * Implements autoSelectMyCompanyOnlyIfNeeded.
 *
 * @returns {unknown}
 */
function autoSelectMyCompanyOnlyIfNeeded() {
  const company = localStorage.getItem("myCompany");
  if (!company) return;

  document.querySelectorAll("select.meinUnternehmen").forEach((select) => {
  // Set only when empty or a placeholder.
    if (
      !select.value ||
      select.value.trim() === "" ||
      select.value === "Bitte wählen"
    ) {
      const opt = Array.from(select.options).find(
        (o) => o.value === company || o.text === company,
      );
      if (opt) {
        select.value = opt.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeURLParameters(); // zuerst!

  // Once the company data is loaded (belege.js fires 'yamlDataLoaded').
  if (
    typeof yamlData !== "undefined" &&
    yamlData?.length > 0 &&
    document.querySelector("select.meinUnternehmen")?.options.length > 0
  ) {
    autoSelectMyCompanyOnlyIfNeeded();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        autoSelectMyCompanyOnlyIfNeeded();
      },
      { once: true },
    );
  }
});
