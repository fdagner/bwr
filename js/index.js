/**
 * @file Main client-side logic for index.html.
 *
 * Contains the UI helpers for managing the user's company list (stored in
 * localStorage) in combination with the core company dataset loaded by
 * js/company-loader.js.
 */

// ============================================================================
// User-defined companies - localStorage management
// ============================================================================

let yamlData = []; // Initialize yamlData as an empty array

// ============================================================================
// YAML/DATEN-VERWALTUNG
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Builds a stable key used for deduplicating company entries.
 *
 * @param {Object} c Company-like object.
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
 * Deduplicates an array of companies using the deduplication key.
 *
 * @param {Array<Object>} liste Companies to deduplicate.
 * @returns {Array<Object>} Deduplicated list.
 */
function dedupliziereUnternehmen(liste) {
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
 * @param {number[]} verwendeteIds Bereits belegte IDs.
 * @param {Object[]} weitere Unternehmen, die ebenfalls IDs belegen.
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
 * Übernimmt Unternehmen aus dem früheren Speicher
 * `uploadedYamlCompanyData` in die Liste der eigenen Unternehmen, damit
 * Importe unter „Meine hinzugefügten Unternehmen“ erscheinen und beim
 * Zurücksetzen der Core-Daten erhalten bleiben.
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

// Source-derived values; review when the underlying legal basis changes.
/**
 * Loads core YAML companies, merges uploaded + user-defined companies,
 * deduplicates entries and populates UI dropdowns.
 *
 * @returns {Promise<void>}
 */
async function initializeYamlData() {
  // Source-derived values; review when the underlying legal basis changes.
  let coreData = [];
  try {
    const resp = await fetch("js/unternehmen.yml?v=" + Date.now());
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const text = await resp.text();
    coreData = jsyaml.load(text) || [];
    sessionStorage.setItem("standardYamlData", JSON.stringify(coreData));
    console.log("Core-YAML frisch geladen mit", coreData.length, "Unternehmen");
  } catch (err) {
    console.warn(
      "Core-YAML konnte nicht geladen werden, Fallback auf Cache",
      err,
    );
    try {
      coreData = JSON.parse(
        sessionStorage.getItem("standardYamlData") ||
          localStorage.getItem("standardYamlData") ||
          "[]",
      );
    } catch (e) {
      coreData = [];
    }
  }

  // Alte importierte Unternehmen aus dem früheren Speicher in die Liste
  // „Meine hinzugefügten Unternehmen“ übernehmen.
  migrateUploadedCompaniesToUserCompanies(coreData);

  yamlData = dedupliziereUnternehmen([...coreData]);

  mergeUserCompaniesIntoYamlData();
  markObsoleteUserCompanies();
  displayUserCompanies();
  populateAllCompaniesDropdown();

  console.log(
    "Finale yamlData hat jetzt",
    yamlData.length,
    "Unternehmen (Core + eigene/importierte)",
  );
  console.log(
    "[index] Eigene Unternehmen:",
    getUserCompanies()
      .map((c) => c?.unternehmen?.name)
      .filter(Boolean),
  );
  console.log(
    "[index] Gespeichertes Modellunternehmen (myCompany):",
    (localStorage.getItem("myCompany") || "").trim() || "(keines)",
  );
  console.log(
    "[index] Liste:",
    yamlData.map((c) =>
      (
        c?.unternehmen?.id +
        " " +
        c?.unternehmen?.name +
        " " +
        (c?.unternehmen?.rechtsform || "")
      ).trim(),
    ),
  );
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Populates the `#allCompaniesDropdown` options based on `yamlData`.
 *
 * @returns {void}
 */
function populateAllCompaniesDropdown() {
  const dropdown = document.getElementById("allCompaniesDropdown");
  if (!dropdown) return; // Sicherheitsabfrage

  // Leeren
  dropdown.innerHTML = '<option value="">— Bitte auswählen —</option>';

  if (!yamlData || yamlData.length === 0) {
    dropdown.innerHTML +=
      "<option disabled>Keine Unternehmen verfügbar</option>";
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const sortedCompanies = [...yamlData].sort((a, b) => {
    const brancheA = a.unternehmen?.branche || "";
    const brancheB = b.unternehmen?.branche || "";
    if (brancheA !== brancheB) return brancheA.localeCompare(brancheB);
    return a.unternehmen?.name?.localeCompare(b.unternehmen?.name || "");
  });

  // Optionen erstellen
  sortedCompanies.forEach((company) => {
    const u = company.unternehmen;
    const obsolete = company._obsolete === true;

    const option = document.createElement("option");
    option.value = u.name;

    // Source-derived values; review when the underlying legal basis changes.
    let text = `${u.branche ? u.branche + " – " : ""}${u.name} ${u.rechtsform || ""}`;
    if (obsolete) {
      text += " (✗ obsolet)";
      option.style.color = "#dc3545";
      option.style.fontStyle = "italic";
    }

    option.textContent = text;
    dropdown.appendChild(option);
  });

  console.log(`Dropdown befüllt mit ${sortedCompanies.length} Unternehmen`);

  // Das im localStorage gespeicherte Modellunternehmen vorauswählen.
  const savedCompanyName = (localStorage.getItem("myCompany") || "").trim();
  if (
    savedCompanyName &&
    Array.from(dropdown.options).some(
      (option) => option.value === savedCompanyName,
    )
  ) {
    dropdown.value = savedCompanyName;
  }

  // Source-derived values; review when the underlying legal basis changes.
  updateMyCompanyStatus();

  // NEU: Auto-select in Dropdowns mit class="meinUnternehmen"
  autoSelectMyCompany();

  // Überblick für die Vorauswahl direkt anzeigen.
  renderCompanyOverview(dropdown.value);
}

// ============================================================================
// Unternehmensüberblick
// ============================================================================

/**
 * Returns the company currently selected in the dropdown.
 *
 * @returns {Object|null} Selected company entry or `null`.
 */
function getOverviewSelectedCompany() {
  const dropdown = document.getElementById("allCompaniesDropdown");
  const selectedName = dropdown ? dropdown.value : "";
  if (!selectedName) return null;
  return yamlData.find((c) => c?.unternehmen?.name === selectedName) || null;
}

/**
 * Resolves a possibly relative logo path to an absolute URL.
 *
 * @param {string} src Logo path.
 * @returns {string} Absolute URL or the original value.
 */
function resolveOverviewLogoUrl(src) {
  const value = String(src || "").trim();
  if (!value) return "";
  try {
    return new URL(value, window.location.href).href;
  } catch (err) {
    return value;
  }
}

/**
 * Loads a logo and returns it as a data URL so a downloaded HTML file is
 * self-contained.
 *
 * @param {string} src Logo path.
 * @returns {Promise<string>} Data URL, absolute URL or empty string.
 */
async function loadOverviewLogoDataUrl(src) {
  const value = String(src || "").trim();
  if (!value) return "";
  try {
    const response = await fetch(value);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.warn("Logo konnte nicht eingebettet werden:", err);
    return resolveOverviewLogoUrl(value);
  }
}

/**
 * Returns the long company name used by the overview.
 *
 * @param {Object} u Company data (`unternehmen` object).
 * @returns {string} Full company name.
 */
function getOverviewFullName(u) {
  const rawName = String(u?.name || "").trim();
  const inhaber = String(u?.inhaber || "").trim();
  const motto = String(u?.motto || "").trim();
  const explicitLong = String(
    u?.langname || u?.langName || u?.vollname || "",
  ).trim();

  if (explicitLong) return explicitLong;
  // For companies such as TSE the motto contains the full company name
  // including the owner ("Tobias Steinbach Elektrogabelstapler").
  if (
    motto &&
    inhaber &&
    motto.toLocaleLowerCase("de").includes(inhaber.toLocaleLowerCase("de"))
  ) {
    return motto;
  }
  return rawName || "Unternehmen";
}

/**
 * Maps a stored legal form to a readable label.
 *
 * @param {string} rechtsform Stored legal form.
 * @returns {string} Readable legal form.
 */
function getOverviewLegalForm(rechtsform) {
  const raw = String(rechtsform || "").trim();
  if (!raw) return "–";
  const key = raw.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
  const labels = {
    "e k": "Einzelunternehmen",
    "e kfr": "Einzelunternehmen",
    gmbh: "GmbH",
    ug: "UG (haftungsbeschränkt)",
    ag: "Aktiengesellschaft",
    ohg: "OHG",
    kg: "KG",
    "gmbh & co kg": "GmbH & Co. KG",
  };
  return labels[key] || raw;
}

/**
 * Builds the "Zweck des Unternehmens" text.
 *
 * Returns an empty string when the company has no finished products, so the
 * overview can omit the row entirely. Otherwise the text names the main
 * plant with its location and lists the finished products.
 *
 * @param {Object} u Company data (`unternehmen` object).
 * @returns {string} Main plant and finished products, or an empty string.
 */
function getOverviewPurpose(u) {
  const ort = String(u?.adresse?.ort || "").trim();
  const produkte = (u?.fertigerzeugnisse?.hauptwerk || [])
    .map((product) =>
      product && typeof product === "object" ? product.name : product,
    )
    .filter(Boolean);

  if (!produkte.length) return "";
  const hauptwerk = ort
    ? `Fertigung im Hauptwerk ${ort}`
    : "Fertigung im Hauptwerk";
  return `${hauptwerk}: ${produkte.join(", ")}`;
}

/**
 * Returns the names of one material category.
 *
 * @param {Object} u Company data (`unternehmen` object).
 * @param {string} key Category key (AWR, AWF, AWH or AWB).
 * @returns {string[]} Material names.
 */
function getOverviewWerkstoffNames(u, key) {
  const list = u?.werkstoffe?.[key];
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => (item && typeof item === "object" ? item.name : item))
    .filter(Boolean);
}

/**
 * Formats one material category for the overview.
 *
 * @param {string[]} names Material names.
 * @returns {string} Comma-separated list.
 */
function formatOverviewWerkstoffLine(names) {
  if (!names.length) return "–";
  return names.join(", ") + " …";
}

/**
 * Builds the HTML fragment for a company overview.
 *
 * The fragment intentionally uses inline styles so it can be copied into
 * Moodle or another HTML editor without additional CSS.
 *
 * Layout uses flexbox with wrapping instead of fixed percentage widths, so
 * the cards sit side by side on wide screens and stack on narrow ones.
 * Programs that ignore flexbox (e.g. Word) still get readable content: the
 * label and value of each row are inline elements and stay on one line.
 *
 * @param {Object} company Company entry.
 * @param {string} logoSrc Logo URL or data URL.
 * @returns {string} HTML fragment.
 */
function buildOverviewFragment(company, logoSrc) {
  const u = company?.unternehmen || {};
  const fullName = getOverviewFullName(u);
  const displayName = `${fullName}${u.rechtsform ? " " + u.rechtsform : ""}`;
  const inhaber = u.inhaber || "–";
  const rechtsform = getOverviewLegalForm(u.rechtsform);
  const geschaeftsjahr =
    u.geschaeftsjahr || u.geschäftsjahr || "1. Januar - 31. Dezember";
  const zweck = getOverviewPurpose(u);
  const logo = String(logoSrc || "").trim();
  const logoTag = logo
    ? `<img src="${escapeHtml(logo)}" alt="Logo ${escapeHtml(
        fullName,
      )}" width="150" height="97" style="flex: 0 0 auto; width: 140px; max-width: 38%; height: auto;">`
    : "";

  const factRow = (label, value) =>
    `<div style="display: flex; flex-wrap: wrap; gap: 2px 12px; padding: 6px 0; border-top: 1px solid #e2eefb;">
      <strong style="flex: 0 0 9.5rem; box-sizing: border-box; color: #1c3d5a;">${label}</strong>
      <span style="flex: 1 1 12rem; min-width: 0;">${value}</span>
    </div>`;

  const factList = [
    ["Inhaber:", escapeHtml(inhaber)],
    ["Rechtsform:", escapeHtml(rechtsform)],
    ["Geschäftsjahr:", escapeHtml(geschaeftsjahr)],
  ];
  // Ohne Fertigerzeugnisse gibt es keinen Zweck-Text und damit keine Zeile.
  if (zweck) factList.push(["Zweck des Unternehmens:", escapeHtml(zweck)]);

  const facts = factList
    .map(([label, value]) => factRow(label, value))
    .join("");

  const werkstoffKategorien = [
    ["Rohstoffe", "AWR"],
    ["Fremdbauteile", "AWF"],
    ["Hilfsstoffe", "AWH"],
    ["Betriebsstoffe", "AWB"],
  ].map(([label, key]) => ({ label, names: getOverviewWerkstoffNames(u, key) }));

  const hatWerkstoffe = werkstoffKategorien.some(
    (kategorie) => kategorie.names.length > 0,
  );

  const werkstoffe = werkstoffKategorien
    .map(
      ({ label, names }) =>
        `<div style="min-width: 0; background: #fff; border: 1px solid #f6c9da; border-radius: 6px; padding: 8px 10px;">
        <div style="font-weight: 600; font-size: 0.9em; color: #a3234f; margin-bottom: 2px;">${label}</div>
        <div style="font-size: 0.95em;">${escapeHtml(
          formatOverviewWerkstoffLine(names),
        )}</div>
      </div>`,
    )
    .join("");

  // Unternehmen ohne Werkstoffdaten bekommen keine leere Werkstoff-Karte.
  const werkstoffKarte = hatWerkstoffe
    ? `<div style="flex: 2 1 280px; min-width: 0; box-sizing: border-box; border: 1px solid #FE769F; background-color: #fff7fb; border-radius: 8px; padding: 16px;">
    <div style="font-weight: 700; font-size: 1.05em; color: #a3234f; margin-bottom: 10px;">Werkstoffe</div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;">${werkstoffe}</div>
  </div>`
    : "";

  return `<p style="margin: 0 0 12px;">Als Mitarbeiterin bzw. Mitarbeiter im Unternehmen "${escapeHtml(
    fullName,
  )}" bearbeitest du verschiedene betriebswirtschaftliche Aufgaben.</p>
<p style="margin: 0 0 12px;"><strong>Informationen zum Unternehmen:</strong></p>
<div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px;">
  <div style="flex: 3 1 420px; min-width: 0; box-sizing: border-box; border: 1px solid #8EC7FF; background-color: #f7fbff; border-radius: 8px; padding: 16px;">
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-bottom: 10px;">
      ${logoTag}
      <div style="flex: 1 1 240px; min-width: 0; font-size: clamp(1.1rem, 2.2vw, 1.45rem); font-weight: 600; line-height: 1.3; color: #1c3d5a;">${escapeHtml(
        displayName,
      )}</div>
    </div>
    ${facts}
  </div>
  ${werkstoffKarte}
</div>`;
}

/**
 * Wraps the overview fragment in a standalone HTML document.
 *
 * @param {Object} company Company entry.
 * @param {string} logoSrc Logo URL or data URL.
 * @returns {string} Complete HTML document.
 */
function buildOverviewDocument(company, logoSrc) {
  const u = company?.unternehmen || {};
  const fullName = getOverviewFullName(u);
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unternehmensüberblick – ${escapeHtml(fullName)}</title>
</head>
<body style="margin: 24px auto; max-width: 900px; padding: 0 16px; color: #222; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">
${buildOverviewFragment(company, logoSrc)}
</body>
</html>
`;
}

/**
 * Renders the company overview in `#companyPreview`.
 *
 * @param {string} selectedName Name of the selected company.
 * @returns {void}
 */
function renderCompanyOverview(selectedName) {
  const previewDiv = document.getElementById("companyPreview");
  if (!previewDiv) return;

  const exportBox = document.getElementById("companyOverviewExport");
  const setButton = document.getElementById("setMyCompanyButton");
  const myCompanyName = localStorage.getItem("myCompany");
  if (setButton) {
    setButton.disabled = !selectedName || selectedName === myCompanyName;
  }

  if (!selectedName) {
    previewDiv.innerHTML =
      '<p style="margin: 0; color: #666;">Wählen Sie ein Unternehmen aus, um den Unternehmensüberblick zu sehen.</p>';
    if (exportBox) exportBox.style.display = "none";
    return;
  }

  const company = yamlData.find((c) => c?.unternehmen?.name === selectedName);
  if (!company) {
    previewDiv.innerHTML =
      '<p style="margin: 0; color: #dc3545;">Das ausgewählte Unternehmen wurde nicht gefunden.</p>';
    if (exportBox) exportBox.style.display = "none";
    return;
  }

  const u = company.unternehmen || {};
  const isMyCompany = selectedName === myCompanyName;
  const badge = isMyCompany
    ? '<div style="margin-bottom: 12px;"><span style="display: inline-block; background: #28a745; color: #fff; padding: 3px 10px; border-radius: 999px; font-size: 0.8em; font-weight: 600;">★ Modellunternehmen</span></div>'
    : "";
  const logo = resolveOverviewLogoUrl(u.logo);
  const fragment = buildOverviewFragment(company, logo);

  previewDiv.innerHTML =
    badge + `<div id="companyOverviewContainer">${fragment}</div>`;
  if (exportBox) exportBox.style.display = "flex";

  // Embed the logo as a data URL after rendering. This makes the Office/Word
  // clipboard export self-contained and keeps working when the page is
  // offline or the logo URL is not reachable from Word.
  const container = document.getElementById("companyOverviewContainer");
  if (container && u.logo) {
    loadOverviewLogoDataUrl(u.logo)
      .then((dataUrl) => {
        if (!dataUrl || !dataUrl.startsWith("data:")) return;
        if (!container.isConnected) return;
        if (document.getElementById("companyOverviewContainer") !== container) {
          return;
        }
        const img = container.querySelector("img");
        if (img) img.src = dataUrl;
      })
      .catch(() => {
        /* Keep the regular URL if embedding fails. */
      });
  }
}

/**
 * Converts an SVG data URL into a PNG data URL using a canvas.
 *
 * @param {string} svgDataUrl SVG data URL.
 * @param {number} width Target width in pixels.
 * @param {number} height Target height in pixels.
 * @returns {Promise<string>} PNG data URL or the original SVG data URL.
 */
function svgDataUrlToPngDataUrl(svgDataUrl, width, height) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(svgDataUrl);
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        resolve(svgDataUrl);
      }
    };
    img.onerror = () => resolve(svgDataUrl);
    img.src = svgDataUrl;
  });
}

/**
 * Prepares the company logo for Word/Office.
 *
 * Word does not reliably paste SVG data URLs, so SVG logos are converted to
 * PNG before they are put on the clipboard.
 *
 * @param {string} src Logo path.
 * @returns {Promise<string>} Data URL suitable for the clipboard.
 */
async function prepareOverviewLogoForOffice(src) {
  const dataUrl = await loadOverviewLogoDataUrl(src);
  if (!dataUrl) return "";
  if (!dataUrl.startsWith("data:image/svg+xml")) return dataUrl;
  return svgDataUrlToPngDataUrl(dataUrl, 300, 194);
}

/**
 * Copies the formatted overview into the clipboard for Office/Word.
 *
 * Uses the Clipboard API with an explicit `text/html` entry so Word keeps
 * colors, borders and the embedded PNG logo. Falls back to `execCommand`.
 *
 * @returns {Promise<void>}
 */
async function copyCompanyOverviewForOffice() {
  const company = getOverviewSelectedCompany();
  if (!company) {
    zeigeModal(
      "Bitte wählen Sie zuerst ein Unternehmen aus.",
      "Unternehmensüberblick",
    );
    return;
  }

  const u = company.unternehmen || {};
  const logo = await prepareOverviewLogoForOffice(u.logo);
  const fragment = buildOverviewFragment(company, logo);
  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"></head>
<body>${fragment}</body>
</html>`;

  const temp = document.createElement("div");
  temp.style.cssText = "position: fixed; left: -9999px; top: 0;";
  temp.innerHTML = fragment;
  document.body.appendChild(temp);
  const plain = temp.innerText || temp.textContent || "";
  temp.remove();

  let copied = false;
  try {
    if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
      const item = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      });
      await navigator.clipboard.write([item]);
      copied = true;
    }
  } catch (err) {
    console.warn("Clipboard-API nicht verfügbar, verwende Fallback:", err);
  }

  if (!copied) {
    const div = document.createElement("div");
    div.contentEditable = "true";
    // Keep the temporary container in the viewport but invisible. Browsers
    // are much more reliable at copying a selection from a laid-out element
    // than from one positioned far off-screen.
    div.style.cssText =
      "position: fixed; left: 0; top: 0; width: 700px; opacity: 0; pointer-events: none; z-index: -1;";
    div.innerHTML = fragment;
    document.body.appendChild(div);
    div.focus();
    const range = document.createRange();
    range.selectNodeContents(div);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      copied = document.execCommand("copy");
    } catch (err) {
      copied = false;
    }
    selection.removeAllRanges();
    div.remove();
  }

  if (copied) {
    zeigeModal(
      "Der Unternehmensüberblick wurde formatiert für Office/Word in die Zwischenablage kopiert.",
    );
  } else {
    zeigeModal(
      "Der Unternehmensüberblick konnte nicht in die Zwischenablage kopiert werden.",
    );
  }
}

/**
 * Creates a filename-safe slug.
 *
 * @param {string} value Raw value.
 * @returns {string} Slug.
 */
function slugifyOverviewFilename(value) {
  const slug = String(value || "unternehmen")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "unternehmen";
}

/**
 * Downloads the current company overview as a standalone HTML file.
 *
 * @returns {Promise<void>}
 */
async function downloadCompanyOverview() {
  const company = getOverviewSelectedCompany();
  if (!company) {
    zeigeModal(
      "Bitte wählen Sie zuerst ein Unternehmen aus.",
      "Unternehmensüberblick",
    );
    return;
  }

  const u = company.unternehmen || {};
  const logoDataUrl = await loadOverviewLogoDataUrl(u.logo);
  const html = buildOverviewDocument(company, logoDataUrl);
  const filename =
    "unternehmensueberblick-" +
    slugifyOverviewFilename(u.name || getOverviewFullName(u)) +
    ".html";
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copies the generated HTML source directly into the clipboard.
 *
 * Shows the same success/error modal as the Office/Word clipboard export.
 *
 * @param {HTMLElement} [button] The clicked Quelltext button.
 * @returns {Promise<void>}
 */
async function copyCompanyOverviewSource(button) {
  const company = getOverviewSelectedCompany();
  if (!company) {
    zeigeModal(
      "Bitte wählen Sie zuerst ein Unternehmen aus.",
      "Unternehmensüberblick",
    );
    return;
  }

  const u = company.unternehmen || {};
  // Embed the logo as a base64 data URL so the copied source is
  // self-contained and does not depend on the current page URL.
  const logo = await loadOverviewLogoDataUrl(u.logo);
  const source = buildOverviewFragment(company, logo);

  let copied = false;
  try {
    await navigator.clipboard.writeText(source);
    copied = true;
  } catch (err) {
    const textarea = document.createElement("textarea");
    textarea.value = source;
    textarea.style.cssText = "position: fixed; opacity: 0;";
    document.body.appendChild(textarea);
    textarea.select();
    copied = document.execCommand("copy");
    textarea.remove();
  }

  if (copied) {
    zeigeModal("Der HTML-Quelltext wurde in die Zwischenablage kopiert.");
  } else {
    zeigeModal(
      "Der HTML-Quelltext konnte nicht in die Zwischenablage kopiert werden.",
    );
  }
}

document
  .getElementById("allCompaniesDropdown")
  ?.addEventListener("change", function () {
    renderCompanyOverview(this.value);
  });

/**
 * Handles YAML file upload and persists additional companies into
 * `localStorage` after deduplication.
 *
 * @returns {void}
 */
function handleFileUpload() {
  const fileInput = document.getElementById("fileInput");
  const uploadedFile = fileInput.files[0];

  if (uploadedFile) {
    const reader = new FileReader();

    reader.onload = async function (e) {
      try {
        const uploadedYamlCompanyData = jsyaml.load(e.target.result);

        if (uploadedYamlCompanyData && Array.isArray(uploadedYamlCompanyData)) {
          // Source-derived values; review when the underlying legal basis changes.
          let coreData = [];
          try {
            const resp = await fetch("js/unternehmen.yml?v=" + Date.now());
            const text = await resp.text();
            coreData = jsyaml.load(text) || [];
            sessionStorage.setItem(
              "standardYamlData",
              JSON.stringify(coreData),
            );
          } catch (err) {
            console.warn("Core-Fetch fehlgeschlagen, verwende Cache", err);
            try {
              coreData = JSON.parse(
                localStorage.getItem("standardYamlData") ||
                  sessionStorage.getItem("standardYamlData") ||
                  "[]",
              );
            } catch (e) {
              coreData = [];
            }
          }

          // Frühere Importe in die eigene Unternehmensliste übernehmen.
          migrateUploadedCompaniesToUserCompanies(coreData);

          const userCompanies = getUserCompanies();
          const verwendeteIds = new Set(
            [...coreData, ...userCompanies].map((c) => c?.unternehmen?.id),
          );
          const vorhandeneNamen = new Set(
            [...coreData, ...userCompanies]
              .map((c) =>
                String(c?.unternehmen?.name ?? "")
                  .trim()
                  .toLowerCase(),
              )
              .filter(Boolean),
          );
          const zusaetzliche = [];
          let bereitsImCore = 0;
          let bereitsVorhanden = 0;

          for (const u of uploadedYamlCompanyData) {
            if (!u || !u.unternehmen) continue;
            if (existiertInCore(u, coreData)) {
              bereitsImCore++;
              continue;
            }
            const name = String(u.unternehmen.name ?? "")
              .trim()
              .toLowerCase();
            if (name && vorhandeneNamen.has(name)) {
              bereitsVorhanden++;
              continue;
            }
            const copy = JSON.parse(JSON.stringify(u));
            if (verwendeteIds.has(copy.unternehmen.id)) {
              copy.unternehmen.id = neueUnternehmensId(
                verwendeteIds,
                zusaetzliche,
              );
            }
            verwendeteIds.add(copy.unternehmen.id);
            if (name) vorhandeneNamen.add(name);
            copy._permanentlyValid = true;
            copy._imported = true;
            delete copy._obsolete;
            zusaetzliche.push(copy);
          }

          if (zusaetzliche.length > 0) {
            userCompanies.push(...zusaetzliche);
            saveUserCompanies(userCompanies);
          }
          localStorage.removeItem("uploadedYamlCompanyData");

          if (zusaetzliche.length === 0) {
            updateLocalStorageStatus(
              "Alle Unternehmen der Datei sind bereits vorhanden – nichts zusätzlich gespeichert.",
            );
          } else {
            const bereitsAnzahl = bereitsImCore + bereitsVorhanden;
            updateLocalStorageStatus(
              "Daten hochgeladen: " +
                zusaetzliche.length +
                " Unternehmen unter „Meine hinzugefügten Unternehmen“ gespeichert" +
                (bereitsAnzahl > 0
                  ? " (" + bereitsAnzahl + " bereits vorhanden)."
                  : "."),
            );
          }

          await initializeYamlData();
          zeigeModal("Datei erfolgreich hochgeladen!");
        } else {
          console.error("Invalid YAML format in the uploaded file.");
          zeigeModal("Fehler im YAML format. Datei bitte überprüfen.");
        }
      } catch (error) {
        console.error("Error processing uploaded YAML data:", error);
        zeigeModal(
          "Error processing uploaded YAML data. Please check the file format.",
        );
      }
    };

    reader.readAsText(uploadedFile);
  } else {
    zeigeModal("No file selected. Please choose a YAML file to upload.");
  }
}

let uploadedLogoBase64 = null; // Source-derived values; review when the underlying legal basis changes.
let currentLogoGenerator = null; // { form, text } – aktives generiertes Logo (siehe Logo-Generator)

// Logo-Upload-Handler
/**
 * Handles uploaded logo files and stores their Base64 content in memory.
 *
 * @param {Event} event File input change event.
 * @returns {void}
 */
function handleLogoUpload(event) {
  const file = event.target.files[0];
  const preview = document.getElementById("logoPreview");

  if (!file) {
    uploadedLogoBase64 = null;
    clearActiveLogoGenerator();
    preview.innerHTML =
      '<small style="color: #666;">Keine Datei ausgewählt</small>';
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const validTypes = ["image/svg+xml"];
  if (!validTypes.includes(file.type)) {
    zeigeModal("Bitte nur SVG-Dateien hochladen.");
    event.target.value = "";
    uploadedLogoBase64 = null;
    clearActiveLogoGenerator();
    preview.innerHTML =
      '<small style="color: #666;">Keine Datei ausgewählt</small>';
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  if (file.size > 500 * 1024) {
    zeigeModal("Die Datei ist zu groß. Maximal 500KB erlaubt.");
    event.target.value = "";
    uploadedLogoBase64 = null;
    clearActiveLogoGenerator();
    preview.innerHTML =
      '<small style="color: #666;">Keine Datei ausgewählt</small>';
    return;
  }

  // Konvertiere zu Base64
  const reader = new FileReader();
  reader.onload = function (e) {
    uploadedLogoBase64 = e.target.result;
    clearActiveLogoGenerator();
    preview.innerHTML = "";
    const logoImg = document.createElement("img");
    logoImg.src = uploadedLogoBase64;
    logoImg.style.cssText =
      "max-width: 150px; max-height: 80px; border: 1px solid #ccc; padding: 5px;";
    preview.appendChild(logoImg);
    preview.appendChild(document.createElement("br"));
    const okMsg = document.createElement("small");
    okMsg.style.cssText = "color: #28a745;";
    okMsg.textContent = "✓ Logo hochgeladen";
    preview.appendChild(okMsg);
  };
  reader.onerror = function () {
    zeigeModal("Fehler beim Lesen der Datei.");
    uploadedLogoBase64 = null;
    clearActiveLogoGenerator();
    preview.innerHTML =
      '<small style="color: #666;">Keine Datei ausgewählt</small>';
  };
  reader.readAsDataURL(file);
}

// ============================================================================
// LOGO-GENERATOR (eigenes Modellunternehmen)
// ============================================================================
// Erzeugt aus Form (Sechseck, Stern, Quadrat, Kreis), Kürzel (max. 7 Zeichen)
// und der Akzentfarbe ein SVG-Logo. Das Ergebnis wird wie ein hochgeladenes
// Logo als Base64-Data-URL in `uploadedLogoBase64` gehalten. Die Bausteine
// werden intern als `_logoGenerator` am Unternehmen gespeichert, damit sich
// das Logo beim Ändern der Akzentfarbe neu erzeugen lässt.

const LOGO_GENERATOR_FORMS = ["hexagon", "star", "square", "circle"];

// Layout je Form: halbe Bandbreite der Linien, Textposition und Basisschrift.
const LOGO_GENERATOR_LAYOUTS = {
  hexagon: { bandHalfWidth: 56, textY: 100, fontSize: 34 },
  star: { bandHalfWidth: 34, textY: 104, fontSize: 22 },
  square: { bandHalfWidth: 54, textY: 100, fontSize: 34 },
  circle: { bandHalfWidth: 50, textY: 100, fontSize: 32 },
};

/**
 * Normalisiert eine Hex-Farbe auf `#rrggbb`.
 *
 * @param {string} color Raw color value.
 * @returns {string} Normalized hex color.
 */
function normalizeLogoHexColor(color) {
  const match = String(color || "")
    .trim()
    .match(/^#?([0-9a-f]{6})$/i);
  return match ? "#" + match[1].toLowerCase() : "#7db9f5";
}

/**
 * Hellt eine Hex-Farbe auf (> 0) oder dunkelt sie ab (< 0).
 *
 * @param {string} color Hex color.
 * @param {number} ratio -1..1.
 * @returns {string} Shifted hex color.
 */
function shadeLogoColor(color, ratio) {
  const hex = normalizeLogoHexColor(color).slice(1);
  const parts = [0, 2, 4].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16);
    const value =
      ratio >= 0
        ? channel + (255 - channel) * ratio
        : channel * (1 + ratio);
    return Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, "0");
  });
  return "#" + parts.join("");
}

/**
 * Relative Helligkeit einer Hex-Farbe (0 = dunkel, 1 = hell).
 *
 * @param {string} color Hex color.
 * @returns {number} Luminance 0..1.
 */
function logoColorLuminance(color) {
  const hex = normalizeLogoHexColor(color).slice(1);
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Bereinigt das Kürzel für das Logo (Großbuchstaben, Ziffern, Bindestrich
 * und Leerzeichen, max. 7 Zeichen).
 *
 * @param {string} value Raw input.
 * @returns {string} Sanitized text.
 */
function sanitizeLogoGeneratorText(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-ZÄÖÜẞ0-9\- ]/g, "")
    .slice(0, 7);
}

/**
 * Escapes XML special characters for SVG text content.
 *
 * @param {string} value Raw text.
 * @returns {string} Escaped text.
 */
function escapeLogoXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Builds the points of a five-pointed star.
 *
 * @param {number} cx Center x.
 * @param {number} cy Center y.
 * @param {number} outerR Outer radius.
 * @param {number} innerR Inner radius.
 * @returns {string} SVG points attribute value.
 */
function buildLogoStarPoints(cx, cy, outerR, innerR) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    points.push(
      (cx + r * Math.cos(angle)).toFixed(1) +
        "," +
        (cy + r * Math.sin(angle)).toFixed(1),
    );
  }
  return points.join(" ");
}

/**
 * Builds the standalone SVG markup of a generated logo.
 *
 * For each shape the logo shows two broad lines with the text in between,
 * surrounded by the selected shape outline in the accent color gradient.
 *
 * @param {string} form One of LOGO_GENERATOR_FORMS.
 * @param {string} text Raw or sanitized text (max. 7 chars).
 * @param {string} accentColor Accent color from the form.
 * @returns {string} SVG markup.
 */
function buildLogoGeneratorSvg(form, text, accentColor) {
  const key = LOGO_GENERATOR_FORMS.includes(form) ? form : "hexagon";
  const layout = LOGO_GENERATOR_LAYOUTS[key];
  const accent = normalizeLogoHexColor(accentColor);
  const light = shadeLogoColor(accent, 0.38);
  const dark = shadeLogoColor(accent, -0.28);
  const textColor =
    logoColorLuminance(accent) > 0.45
      ? shadeLogoColor(accent, -0.55)
      : shadeLogoColor(accent, -0.05);
  const safeText = sanitizeLogoGeneratorText(text);
  const shapeStroke = key === "star" ? 8 : 10;
  const lineStroke = key === "star" ? 6 : 8;
  const halfWidth = layout.bandHalfWidth;
  const fontSize = Math.min(
    layout.fontSize,
    (halfWidth * 2 - 8) / (Math.max(safeText.length, 1) * 0.64),
  );
  const lineOffset = Math.max(fontSize * 0.9, 15);
  const textY = layout.textY;
  const baselineY = textY + fontSize * 0.36;

  let shapeMarkup = "";
  if (key === "circle") {
    shapeMarkup = `<circle cx="100" cy="100" r="82" fill="none" stroke="url(#logoGenGrad)" stroke-width="${shapeStroke}"/>`;
  } else if (key === "square") {
    shapeMarkup = `<rect x="27" y="27" width="146" height="146" rx="12" fill="none" stroke="url(#logoGenGrad)" stroke-width="${shapeStroke}"/>`;
  } else if (key === "star") {
    const starPoints = buildLogoStarPoints(100, 104, 86, 46);
    shapeMarkup = `<polygon points="${starPoints}" fill="none" stroke="url(#logoGenGrad)" stroke-width="${shapeStroke}" stroke-linejoin="round"/>`;
  } else {
    shapeMarkup = `<polygon points="100,16 172.7,58 172.7,142 100,184 27.3,142 27.3,58" fill="none" stroke="url(#logoGenGrad)" stroke-width="${shapeStroke}" stroke-linejoin="round"/>`;
  }

  const x1 = 100 - halfWidth;
  const x2 = 100 + halfWidth;
  const linesMarkup =
    `<line x1="${x1}" y1="${textY - lineOffset}" x2="${x2}" y2="${textY - lineOffset}" stroke="url(#logoGenGrad)" stroke-width="${lineStroke}" stroke-linecap="round"/>` +
    `<line x1="${x1}" y1="${textY + lineOffset}" x2="${x2}" y2="${textY + lineOffset}" stroke="url(#logoGenGrad)" stroke-width="${lineStroke}" stroke-linecap="round"/>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Logo">` +
    `<defs><linearGradient id="logoGenGrad" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="180" y2="180">` +
    `<stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${dark}"/>` +
    `</linearGradient></defs>` +
    shapeMarkup +
    linesMarkup +
    `<text x="100" y="${baselineY.toFixed(1)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${fontSize.toFixed(1)}" fill="${textColor}">${escapeLogoXml(safeText)}</text>` +
    `</svg>`
  );
}

/**
 * Encodes SVG markup as UTF-8 safe Base64 data URL.
 *
 * @param {string} svg SVG markup.
 * @returns {string} Data URL.
 */
function svgMarkupToDataUrl(svg) {
  const bytes = new TextEncoder().encode(svg);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return "data:image/svg+xml;base64," + btoa(binary);
}

/**
 * Renders an image into the logo preview box below the upload field.
 *
 * @param {string} dataUrl Logo data URL.
 * @param {string} label Status text.
 * @returns {void}
 */
function setLogoPreviewImage(dataUrl, label) {
  const preview = document.getElementById("logoPreview");
  if (!preview) return;
  preview.innerHTML = "";
  const img = document.createElement("img");
  img.src = dataUrl;
  img.alt = "Logo-Vorschau";
  img.style.cssText =
    "max-width: 150px; max-height: 80px; border: 1px solid #ccc; padding: 5px;";
  preview.appendChild(img);
  preview.appendChild(document.createElement("br"));
  const msg = document.createElement("small");
  msg.style.cssText = "color: #28a745;";
  msg.textContent = label;
  preview.appendChild(msg);
}

/**
 * Reads the selected shape and sanitized text from the generator controls.
 *
 * @returns {{form: string, text: string}} Generator inputs.
 */
function getLogoGeneratorInputs() {
  const checked = document.querySelector(
    'input[name="logoGenShape"]:checked',
  );
  const form =
    checked && LOGO_GENERATOR_FORMS.includes(checked.value)
      ? checked.value
      : "hexagon";
  const textEl = document.getElementById("logoGenText");
  const text = sanitizeLogoGeneratorText(textEl ? textEl.value : "");
  return { form, text };
}

/**
 * Refreshes the live preview of the logo generator.
 *
 * @returns {void}
 */
function updateLogoGeneratorPreview() {
  const accent = document.getElementById("newCompanyAkzent")?.value;
  const swatch = document.getElementById("logoGenColorSwatch");
  if (swatch) swatch.style.background = normalizeLogoHexColor(accent);
  const preview = document.getElementById("logoGenPreview");
  if (!preview) return;
  const { form, text } = getLogoGeneratorInputs();
  preview.innerHTML = "";
  if (!text) {
    const hint = document.createElement("small");
    hint.style.cssText = "color: #666;";
    hint.textContent = "Kürzel eingeben für Vorschau";
    preview.appendChild(hint);
    return;
  }
  const img = document.createElement("img");
  img.src = svgMarkupToDataUrl(buildLogoGeneratorSvg(form, text, accent));
  img.alt = "Logo-Vorschau " + text;
  preview.appendChild(img);
}

/**
 * Updates the trigger button label to reflect the active logo source.
 *
 * @returns {void}
 */
function updateLogoGeneratorTriggerLabel() {
  const btn = document.getElementById("openLogoGeneratorBtn");
  if (!btn) return;
  btn.textContent = currentLogoGenerator
    ? "🎨 Generiertes Logo bearbeiten"
    : "🎨 Logo erstellen";
}

/**
 * Clears the active generated logo (e.g. when a file is uploaded).
 *
 * @returns {void}
 */
function clearActiveLogoGenerator() {
  currentLogoGenerator = null;
  updateLogoGeneratorTriggerLabel();
}

/**
 * Opens the logo generator modal.
 *
 * @returns {void}
 */
function openLogoGeneratorModal() {
  const modal = document.getElementById("logoGeneratorModal");
  if (!modal) return;
  updateLogoGeneratorPreview();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  const textEl = document.getElementById("logoGenText");
  if (textEl) {
    setTimeout(() => {
      if (modal.classList.contains("open")) textEl.focus();
    }, 30);
  }
}

/**
 * Closes the logo generator modal.
 *
 * @returns {void}
 */
function closeLogoGeneratorModal() {
  const modal = document.getElementById("logoGeneratorModal");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

/**
 * Closes the modal when the user clicks on the dark overlay.
 *
 * @param {MouseEvent} event Click event.
 * @returns {void}
 */
function handleLogoGeneratorOverlayClick(event) {
  if (event && event.target === event.currentTarget) {
    closeLogoGeneratorModal();
  }
}

// Enter im Kürzel-Feld übernimmt das Logo und schließt das Modal.
const logoGeneratorTextEl = document.getElementById("logoGenText");
if (logoGeneratorTextEl) {
  logoGeneratorTextEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      adoptGeneratedLogo();
    }
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  const modal = document.getElementById("logoGeneratorModal");
  if (modal && modal.classList.contains("open")) closeLogoGeneratorModal();
});

/**
 * Sanitizes the text input while typing and refreshes the preview.
 *
 * @returns {void}
 */
function handleLogoGeneratorTextInput() {
  const el = document.getElementById("logoGenText");
  if (!el) return;
  const clean = sanitizeLogoGeneratorText(el.value);
  if (el.value !== clean) el.value = clean;
  updateLogoGeneratorPreview();
}

/**
 * Rebuilds an adopted generated logo with the current accent color.
 *
 * @returns {void}
 */
function refreshActiveGeneratedLogoPreview() {
  if (!currentLogoGenerator) return;
  const accent = document.getElementById("newCompanyAkzent")?.value;
  uploadedLogoBase64 = svgMarkupToDataUrl(
    buildLogoGeneratorSvg(
      currentLogoGenerator.form,
      currentLogoGenerator.text,
      accent,
    ),
  );
  setLogoPreviewImage(
    uploadedLogoBase64,
    "✓ Generiertes Logo (folgt der Akzentfarbe)",
  );
  updateLogoGeneratorTriggerLabel();
}

/**
 * Re-renders preview and active logo when the accent color changes.
 *
 * @returns {void}
 */
function handleAccentColorChangeForLogo() {
  updateLogoGeneratorPreview();
  refreshActiveGeneratedLogoPreview();
}

/**
 * Adopts the currently previewed generated logo as company logo.
 *
 * @returns {void}
 */
function adoptGeneratedLogo() {
  const { form, text } = getLogoGeneratorInputs();
  if (!text) {
    zeigeModal("Bitte geben Sie ein Kürzel (max. 7 Zeichen) ein.");
    return;
  }
  currentLogoGenerator = { form, text };
  const fileInput = document.getElementById("newCompanyLogo");
  if (fileInput) fileInput.value = "";
  refreshActiveGeneratedLogoPreview();
  updateLogoGeneratorPreview();
  closeLogoGeneratorModal();
}

/**
 * Downloads the currently configured generated logo as SVG file.
 *
 * @returns {void}
 */
function downloadGeneratedLogo() {
  const { form, text } = getLogoGeneratorInputs();
  if (!text) {
    zeigeModal("Bitte geben Sie zuerst ein Kürzel (max. 7 Zeichen) ein.");
    return;
  }
  const accent = document.getElementById("newCompanyAkzent")?.value;
  const svg = buildLogoGeneratorSvg(form, text, accent);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const rawName = (
    document.getElementById("newCompanyName")?.value || ""
  ).trim();
  link.href = url;
  link.download = rawName
    ? "logo-" + slugifyOverviewFilename(rawName) + ".svg"
    : "logo.svg";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Sets shape and text controls of the logo generator from stored metadata.
 *
 * @param {{form: string, text: string}} meta Generator metadata.
 * @returns {void}
 */
function setLogoGeneratorUI(meta) {
  if (!meta) return;
  document
    .querySelectorAll('input[name="logoGenShape"]')
    .forEach((radio) => {
      radio.checked = radio.value === meta.form;
    });
  const textEl = document.getElementById("logoGenText");
  if (textEl) textEl.value = meta.text;
}

/**
 * Resets the logo generator controls to the default state.
 *
 * @returns {void}
 */
function resetLogoGeneratorUI() {
  document
    .querySelectorAll('input[name="logoGenShape"]')
    .forEach((radio) => {
      radio.checked = radio.value === "hexagon";
    });
  const textEl = document.getElementById("logoGenText");
  if (textEl) textEl.value = "";
  updateLogoGeneratorPreview();
  updateLogoGeneratorTriggerLabel();
}

// Retrieves user-defined companies from `localStorage`
/**
 * Reads user-defined companies stored in `localStorage`.
 *
 * @returns {Array<Object>} Stored companies (empty array on errors).
 */
function getUserCompanies() {
  const stored = localStorage.getItem("userCompanies");
  return stored ? JSON.parse(stored) : [];
}

// Persists user-defined companies into `localStorage`
/**
 * Persists the given companies into `localStorage`.
 *
 * @param {Array<Object>} companies Companies to store.
 * @returns {void}
 */
function saveUserCompanies(companies) {
  localStorage.setItem("userCompanies", JSON.stringify(companies));
}

// Generates a unique ID
/**
 * Generates a random ID that is unique among user-defined companies.
 *
 * @returns {number} Newly generated ID.
 */
function generateCompanyId() {
  const userCompanies = getUserCompanies();
  const existingIds = userCompanies.map((c) => c.unternehmen.id);
  let newId = Math.floor(Math.random() * 9000) + 1000;

  // Stelle sicher, dass die ID einzigartig ist
  while (existingIds.includes(newId)) {
    newId = Math.floor(Math.random() * 9000) + 1000;
  }

  return newId;
}

// Source-derived values; review when the underlying legal basis changes.
const CompanyValidation = {
  // Verhindere XSS und HTML-Tags
  sanitizeInput: (input) => {
    if (!input) return "";
    // Entferne HTML-Tags und Script-Tags
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<[^>]+>/g, "")
      .replace(/[{}]/g, "")
      .trim();
  },

  // Source-derived values; review when the underlying legal basis changes.
  isValidText: (value, maxLength = 50, allowNumbers = false) => {
    if (!value) return true; // Optional field
    const sanitized = CompanyValidation.sanitizeInput(value);
    if (sanitized.length > maxLength) return false;
    if (!allowNumbers && /\d/.test(sanitized)) return false;
    return true;
  },

  // Validiere PLZ (genau 5 Ziffern)
  isValidPLZ: (value) => {
    if (!value) return true;
    return /^[0-9]{5}$/.test(value.trim());
  },

  // Validiere Telefon
  isValidPhone: (value) => {
    if (!value) return true;
    const sanitized = value.trim();
    return /^[0-9\s\+\-\/()]{0,25}$/.test(sanitized);
  },

  // Validiere E-Mail
  isValidEmail: (value) => {
    if (!value) return true;
    const sanitized = value.trim();
    return (
      /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(sanitized) &&
      sanitized.length <= 60
    );
  },

  // Validiere Website
  isValidWebsite: (value) => {
    if (!value) return true;
    const sanitized = value.trim();
    return /^[a-zA-Z0-9.\-:/]{0,60}$/.test(sanitized);
  },

  // Validiere IBAN
  isValidIBAN: (value) => {
    if (!value) return true;
    const cleaned = value.replace(/\s/g, "").toUpperCase();
    // Deutsche IBAN: DE + 20 Ziffern
    return /^DE[0-9]{20}$/.test(cleaned);
  },

  // Validiere BIC
  isValidBIC: (value) => {
    if (!value) return true;

    const cleaned = value.replace(/\s/g, "").toUpperCase();

    return /^[A-Z0-9]+$/.test(cleaned);
  },
  // Validiere USt-ID
  isValidUstID: (value) => {
    if (!value) return true;
    const cleaned = value.replace(/\s/g, "").toUpperCase();
    return /^DE[0-9]{9,20}$/.test(cleaned);
  },

  isValidSteuernummer: (value) => {
    if (!value) return true;

    const s = value.trim();

    // Muss mindestens eine Ziffer enthalten
    return /^[0-9\/-]*[0-9]+[0-9\/-]*$/.test(s) && s.length <= 20;
  },
};

// Source-derived values; review when the underlying legal basis changes.
/**
 * Checks whether a string contains characters/patterns that must be
 * rejected to avoid HTML/script injection.
 *
 * @param {string} value Input string.
 * @returns {boolean} `true` when dangerous patterns are detected.
 */
function containsDangerousChars(value) {
  if (!value) return false;
  // Source-derived values; review when the underlying legal basis changes.
  const dangerousChars = /<|>|\{|\}|<script|javascript:|onerror=|onload=/i;
  return dangerousChars.test(value);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Handles the “add/edit company” form submission.
 *
 * @param {Event} event Form submit event.
 * @returns {void}
 */
function handleAddCompanyForm(event) {
  event.preventDefault();

  const form = event.target;
  const isEditing = form.dataset.editIndex !== undefined;
  const editIndex = parseInt(form.dataset.editIndex);

  // Hole Formulardaten
  const rawName = document.getElementById("newCompanyName").value;
  const rechtsform = document.getElementById("newCompanyRechtsform").value;
  const rawBranche = document.getElementById("newCompanyBranche").value;
  const rawMotto = document.getElementById("newCompanyMotto").value;
  const rawInhaber = document.getElementById("newCompanyInhaber").value;
  const rawStrasse = document.getElementById("newCompanyStrasse").value;
  const rawPLZ = document.getElementById("newCompanyPLZ").value;
  const rawOrt = document.getElementById("newCompanyOrt").value;
  const rawTelefon = document.getElementById("newCompanyTelefon").value;
  const rawEmail = document.getElementById("newCompanyEmail").value;
  const rawInternet = document.getElementById("newCompanyInternet").value;
  const rawBank = document.getElementById("newCompanyBank").value;
  const rawIBAN = document.getElementById("newCompanyIBAN").value;
  const rawBIC = document.getElementById("newCompanyBIC").value;
  const rawUstID = document.getElementById("newCompanyUstID").value;
  const rawSteuernummer = document.getElementById(
    "newCompanySteuernummer",
  ).value;
  const akzent = document.getElementById("newCompanyAkzent").value;

  // Source-derived values; review when the underlying legal basis changes.
  let werkstoffe;
  try {
    werkstoffe = {
      AWR: getWerkstoffeFromForm("newCompanyAWR"),
      AWF: getWerkstoffeFromForm("newCompanyAWF"),
      AWH: getWerkstoffeFromForm("newCompanyAWH"),
      AWB: getWerkstoffeFromForm("newCompanyAWB"),
    };
  } catch (error) {
    zeigeModal(error.message);
    return;
  }

  let fertigerzeugnisse;

  try {
    fertigerzeugnisse = {
      hauptwerk: getFertigerzeugnisseFromForm(),
    };
  } catch (error) {
    zeigeModal(error.message);
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  const allInputs = [
    rawName,
    rawBranche,
    rawMotto,
    rawInhaber,
    rawStrasse,
    rawOrt,
    rawTelefon,
    rawEmail,
    rawInternet,
    rawBank,
    rawIBAN,
    rawBIC,
    rawUstID,
    rawSteuernummer,
  ];

  for (const input of allInputs) {
    if (containsDangerousChars(input)) {
      zeigeModal(
        "Ungültige Eingabe erkannt: Die Zeichen <, >, {, }, <script>, javascript: und Event-Handler sind nicht erlaubt.",
      );
      return;
    }
  }

  // Sanitize alle Eingaben
  const name = CompanyValidation.sanitizeInput(rawName);

  // ===================================================================
  // Source-derived values; review when the underlying legal basis changes.
  // ===================================================================
  const existierendesUnternehmen = yamlData.find((company) => {
    return company.unternehmen.name.toLowerCase() === name.toLowerCase();
  });

  // If a duplicate was found and we are not editing this company right now
  if (existierendesUnternehmen) {
    if (isEditing) {
      // Source-derived values; review when the underlying legal basis changes.
      const userCompanies = getUserCompanies();
      const currentCompany = userCompanies[editIndex];

      if (
        currentCompany.unternehmen.name.toLowerCase() !== name.toLowerCase()
      ) {
        zeigeModal(
          `Ein Unternehmen mit dem Namen "${name}" existiert bereits!\n\nBitte wählen Sie einen anderen Namen.`,
        );
        return;
      }
    } else {
      // Source-derived values; review when the underlying legal basis changes.
      zeigeModal(
        `Ein Unternehmen mit dem Namen "${name}" existiert bereits!\n\nBitte wählen Sie einen anderen Namen.`,
      );
      return;
    }
  }
  // ===================================================================

  const branche = CompanyValidation.sanitizeInput(rawBranche);
  const motto = CompanyValidation.sanitizeInput(rawMotto);
  const inhaber = CompanyValidation.sanitizeInput(rawInhaber);
  const strasse = CompanyValidation.sanitizeInput(rawStrasse);
  const plz = rawPLZ.trim();
  const ort = CompanyValidation.sanitizeInput(rawOrt);
  const telefon = rawTelefon.trim();
  const email = rawEmail.trim().toLowerCase();
  const internet = rawInternet.trim().toLowerCase();
  const bank = CompanyValidation.sanitizeInput(rawBank);
  const iban = rawIBAN.replace(/\s/g, "").toUpperCase();
  const bic = rawBIC.replace(/\s/g, "").toUpperCase();
  const ustId = rawUstID.replace(/\s/g, "").toUpperCase();
  const steuernummer = rawSteuernummer.trim();

  // ALLE Pflichtfeld-Validierungen
  if (!name || name.length === 0) {
    zeigeModal("Bitte geben Sie einen Firmennamen ein.");
    return;
  }

  if (!rechtsform || rechtsform === "") {
    zeigeModal("Bitte wählen Sie eine Rechtsform aus.");
    return;
  }

  if (!branche || branche.length === 0) {
    zeigeModal("Bitte geben Sie eine Branche ein.");
    return;
  }

  if (!motto || motto.length === 0) {
    zeigeModal("Bitte geben Sie ein Motto ein.");
    return;
  }

  if (!inhaber || inhaber.length === 0) {
    zeigeModal("Bitte geben Sie einen Inhaber/Geschäftsführer ein.");
    return;
  }

  if (!strasse || strasse.length === 0) {
    zeigeModal("Bitte geben Sie eine Straße ein.");
    return;
  }

  if (!plz || plz.length === 0) {
    zeigeModal("Bitte geben Sie eine PLZ ein.");
    return;
  }

  if (!ort || ort.length === 0) {
    zeigeModal("Bitte geben Sie einen Ort ein.");
    return;
  }

  if (!telefon || telefon.length === 0) {
    zeigeModal("Bitte geben Sie eine Telefonnummer ein.");
    return;
  }

  if (!email || email.length === 0) {
    zeigeModal("Bitte geben Sie eine E-Mail-Adresse ein.");
    return;
  }

  if (!internet || internet.length === 0) {
    zeigeModal("Bitte geben Sie eine Internet-Adresse ein.");
    return;
  }

  if (!bank || bank.length === 0) {
    zeigeModal("Bitte geben Sie eine Bank ein.");
    return;
  }

  if (!iban || iban.length === 0) {
    zeigeModal("Bitte geben Sie eine IBAN ein.");
    return;
  }

  if (!bic || bic.length === 0) {
    zeigeModal("Bitte geben Sie einen BIC ein.");
    return;
  }

  if (!ustId || ustId.length === 0) {
    zeigeModal("Bitte geben Sie eine USt-IdNr. ein.");
    return;
  }

  if (!steuernummer || steuernummer.length === 0) {
    zeigeModal("Bitte geben Sie eine Steuernummer ein.");
    return;
  }

  // Detaillierte Format-Validierungen
  if (!CompanyValidation.isValidText(name, 50, true)) {
    zeigeModal("Firmenname: Maximal 50 Zeichen, keine HTML-Tags oder Scripte.");
    return;
  }

  if (!CompanyValidation.isValidText(branche, 50, true)) {
    zeigeModal("Branche: Maximal 50 Zeichen, keine HTML-Tags oder Scripte.");
    return;
  }

  if (!CompanyValidation.isValidText(motto, 100, true)) {
    zeigeModal("Motto: Maximal 100 Zeichen, keine HTML-Tags oder Scripte.");
    return;
  }

  if (!CompanyValidation.isValidText(inhaber, 50, false)) {
    zeigeModal("Inhaber: Maximal 50 Zeichen, nur Buchstaben, keine Zahlen.");
    return;
  }

  if (!CompanyValidation.isValidText(strasse, 60, true)) {
    zeigeModal("Straße: Maximal 60 Zeichen, keine HTML-Tags oder Scripte.");
    return;
  }

  if (!CompanyValidation.isValidPLZ(plz)) {
    zeigeModal("PLZ: Bitte geben Sie genau 5 Ziffern ein.");
    return;
  }

  if (!CompanyValidation.isValidText(ort, 50, false)) {
    zeigeModal("Ort: Maximal 50 Zeichen, nur Buchstaben.");
    return;
  }

  if (!CompanyValidation.isValidPhone(telefon)) {
    zeigeModal(
      "Telefon: Ungültiges Format. Nur Zahlen und + - / ( ) erlaubt, maximal 25 Zeichen.",
    );
    return;
  }

  if (!CompanyValidation.isValidEmail(email)) {
    zeigeModal(
      "E-Mail: Bitte geben Sie eine gültige E-Mail-Adresse ein (maximal 60 Zeichen).",
    );
    return;
  }

  if (!CompanyValidation.isValidWebsite(internet)) {
    zeigeModal(
      "Internet: Ungültiges Format. Nur Buchstaben, Zahlen und . - : / erlaubt, maximal 60 Zeichen.",
    );
    return;
  }

  if (!CompanyValidation.isValidText(bank, 50, true)) {
    zeigeModal("Bank: Maximal 50 Zeichen, keine HTML-Tags oder Scripte.");
    return;
  }

  if (!CompanyValidation.isValidIBAN(iban)) {
    zeigeModal(
      "IBAN: Ungültiges Format. Erforderlich: DE + 20 Ziffern (z.B. DE89370400440532013000).",
    );
    return;
  }

  if (!CompanyValidation.isValidBIC(bic)) {
    zeigeModal(
      "BIC: Ungültiges Format. Erforderlich: 8 oder 11 Zeichen (z.B. COBADEFFXXX).",
    );
    return;
  }

  if (!CompanyValidation.isValidUstID(ustId)) {
    zeigeModal(
      "USt-IdNr.: Ungültiges Format. Erforderlich: DE + 9 Ziffern (z.B. DE123456789).",
    );
    return;
  }

  if (!CompanyValidation.isValidSteuernummer(steuernummer)) {
    zeigeModal("Steuernummer: Nur Zahlen und / erlaubt, maximal 20 Zeichen.");
    return;
  }

  // Hole oder generiere ID
  let companyId;
  if (isEditing) {
    const userCompanies = getUserCompanies();
    companyId = userCompanies[editIndex].unternehmen.id;
  } else {
    companyId = generateCompanyId();
  }

  // Source-derived values; review when the underlying legal basis changes.
  const newCompany = {
    unternehmen: {
      id: companyId,
      name: name,
      rechtsform: rechtsform,
      branche: branche,
      motto: motto,
      inhaber: inhaber,
      logo: uploadedLogoBase64 || "",
      adresse: {
        strasse: strasse,
        plz: plz,
        ort: ort,
        land: "Deutschland",
      },
      kontakt: {
        telefon: telefon,
        email: email,
        internet: internet,
      },
      bank: bank,
      iban: iban,
      bic: bic,
      ust_id: ustId,
      steuernummer: steuernummer,
      akzent: akzent,
      werkstoffe: werkstoffe,
      fertigerzeugnisse: fertigerzeugnisse,
    },
    _permanentlyValid: true,
  };

  // Metadaten des Logo-Generators intern mitspeichern (wird beim YAML-Export
  // wegen des Unterstrichs automatisch entfernt), damit das Logo bei einer
  // späteren Änderung der Akzentfarbe neu erzeugt werden kann.
  if (currentLogoGenerator) {
    newCompany.unternehmen._logoGenerator = {
      form: currentLogoGenerator.form,
      text: currentLogoGenerator.text,
    };
  }

  // Speichere im Local Storage
  const userCompanies = getUserCompanies();

  if (isEditing) {
    userCompanies[editIndex] = newCompany;
    userCompanies[editIndex]._isUserAdded = true;
    delete userCompanies[editIndex]._obsolete; // Source-derived values; review when the underlying legal basis changes.
    saveUserCompanies(userCompanies);

    // Source-derived values; review when the underlying legal basis changes.
    if (userCompanies[editIndex]._obsolete) {
      delete userCompanies[editIndex]._obsolete;
    }

    saveUserCompanies(userCompanies);

    if (userCompanies[editIndex]._obsolete === undefined) {
      // war vorher obsolet
      zeigeModal(
        "Unternehmen erfolgreich wieder hinzugefügt und aktualisiert!",
      );
      updateLocalStorageStatus("Unternehmen reaktiviert.");
    } else {
      zeigeModal("Unternehmen erfolgreich aktualisiert!");
      updateLocalStorageStatus("Unternehmen aktualisiert.");
    }
  } else {
    // New company
    userCompanies.push(newCompany);
    saveUserCompanies(userCompanies);
    zeigeModal("Unternehmen erfolgreich hinzugefügt!");
    updateLocalStorageStatus("Eigenes Unternehmen hinzugefügt.");
  }

  // Source-derived values; review when the underlying legal basis changes.
  mergeUserCompaniesIntoYamlData();
  markObsoleteUserCompanies();
  displayUserCompanies();
  populateAllCompaniesDropdown();

  // Source-derived values; review when the underlying legal basis changes.
  form.reset();
  setFertigerzeugnisseInForm([]);
  WERKSTOFF_FELDER.forEach((id) => setWerkstoffeInForm(id, []));
  delete form.dataset.editIndex;
  uploadedLogoBase64 = null;
  currentLogoGenerator = null;
  closeLogoGeneratorModal();
  resetLogoGeneratorUI();
  document.getElementById("logoPreview").innerHTML =
    '<small style="color: #666;">Keine Datei ausgewählt</small>';

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.textContent = "✓ Unternehmen hinzufügen";
  submitButton.style.background = "#28a745";

  // Source-derived values; review when the underlying legal basis changes.
  const hint = document.getElementById("editHint");
  if (hint) hint.style.display = "none";
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Merges user-defined companies from `localStorage` into the in-memory
 * `yamlData` array.
 *
 * @returns {void}
 */
function mergeUserCompaniesIntoYamlData() {
  const userCompanies = getUserCompanies();

  if (userCompanies.length === 0) {
    console.log("Keine eigenen Unternehmen zum Mergen");
    return;
  }

  // Sort base data by industry; user companies always at the end
  const baseData = yamlData
    .filter((c) => !c._isUserCompany)
    .sort((a, b) => {
      const brancheA = a.unternehmen?.branche || "";
      const brancheB = b.unternehmen?.branche || "";
      return brancheA.localeCompare(brancheB);
    });

  userCompanies.forEach((c) => {
    c._isUserCompany = true;
  });

  yamlData = [...baseData, ...userCompanies];

  console.log(
    "Merged:",
    userCompanies.length,
    "eigene Unternehmen hinzugefügt → Gesamt:",
    yamlData.length,
  );
}
// Displays user-defined companies
/**
 * Renders user-defined companies into `#userCompanyList`.
 *
 * @returns {void}
 */
function displayUserCompanies() {
  const userCompanies = getUserCompanies();
  const container = document.getElementById("userCompanyList");

  if (!container) return;

  container.innerHTML = "";

  if (userCompanies.length === 0) {
    const p = document.createElement("p");
    p.style.cssText = "color: #666; font-style: italic;";
    p.textContent = "Noch keine eigenen Unternehmen hinzugefügt.";
    container.appendChild(p);
    return;
  }

  const grid = document.createElement("div");
  grid.style.cssText = "display: grid; gap: 15px;";

  userCompanies.forEach((company, index) => {
    const u = company.unternehmen;
    const isObsolete = company._obsolete === true;

    const card = document.createElement("div");
    card.style.cssText =
      "border: 1px solid; padding: 15px; border-radius: 4px;" +
      (isObsolete
        ? "opacity: 0.5; background: #fff5f5; border-color: #ffcccc;"
        : "background: #f9f9f9; border-color: #ddd;");

    const flexRow = document.createElement("div");
    flexRow.style.cssText =
      "display: flex; justify-content: space-between; align-items: start;";

    const leftDiv = document.createElement("div");
    leftDiv.style.flex = "1";

    const h4 = document.createElement("h4");
    h4.style.cssText = "margin: 0 0 10px 0;";
    h4.textContent = (u.name || "") + " " + (u.rechtsform || "");
    leftDiv.appendChild(h4);

    if (company._imported === true) {
      const importedBadge = document.createElement("span");
      importedBadge.style.cssText =
        "margin-left: 8px; padding: 2px 8px; border-radius: 10px; " +
        "background: #eaf4fb; color: #1a5276; font-size: 0.75em; font-weight: 600;";
      importedBadge.textContent = "importiert";
      h4.appendChild(importedBadge);
    }

    if (isObsolete) {
      const badge = document.createElement("span");
      badge.style.cssText = "color:#dc3545; font-weight:bold; font-size:0.9em;";
      badge.textContent = " × Nicht mehr in der Quelldatei";
      h4.appendChild(badge);
    }

    const p = document.createElement("p");
    p.style.cssText = "margin: 5px 0; color: #666;";

    const b1 = document.createElement("strong");
    b1.textContent = "Branche: ";
    p.appendChild(b1);
    p.appendChild(document.createTextNode(u.branche || ""));
    p.appendChild(document.createElement("br"));

    const b2 = document.createElement("strong");
    b2.textContent = "Ort: ";
    p.appendChild(b2);
    p.appendChild(document.createTextNode(u.adresse?.ort || ""));

    if (u.kontakt?.email) {
      p.appendChild(document.createElement("br"));
      const b3 = document.createElement("strong");
      b3.textContent = "E-Mail: ";
      p.appendChild(b3);
      p.appendChild(document.createTextNode(u.kontakt.email));
    }

    leftDiv.appendChild(p);

    flexRow.appendChild(leftDiv);

    const btnDiv = document.createElement("div");
    btnDiv.style.cssText = "display: flex; gap: 10px;";

    const editBtn = document.createElement("button");
    editBtn.style.cssText =
      "background: #007bff; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;" +
      (isObsolete ? "opacity:0.6;" : "");
    editBtn.textContent = "✎ Bearbeiten";
    editBtn.addEventListener("click", () => editUserCompany(index));
    btnDiv.appendChild(editBtn);

    const delBtn = document.createElement("button");
    delBtn.style.cssText =
      "background: #dc3545; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;";
    delBtn.textContent = "✕ Löschen";
    delBtn.addEventListener("click", () => deleteUserCompany(index));
    btnDiv.appendChild(delBtn);

    flexRow.appendChild(btnDiv);
    card.appendChild(flexRow);
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Deletes a user-defined company at the given index and updates storage.
 *
 * @param {number} index Index into the user companies list.
 * @returns {void}
 */
function deleteUserCompany(index) {
  if (!confirm("Möchten Sie dieses Unternehmen wirklich löschen?")) {
    return;
  }

  const userCompanies = getUserCompanies();
  userCompanies.splice(index, 1);
  saveUserCompanies(userCompanies);

  // Source-derived values; review when the underlying legal basis changes.
  if (userCompanies.length === 0) {
    // Source-derived values; review when the underlying legal basis changes.
    loadStandardYamlData();
    updateLocalStorageStatus(
      "Alle eigenen Unternehmen gelöscht. Standard-Daten wiederhergestellt.",
    );
  } else {
    mergeUserCompaniesIntoYamlData();
    updateLocalStorageStatus("Unternehmen gelöscht.");
  }

  displayUserCompanies();
  populateAllCompaniesDropdown();
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Loads a user-defined company into the add/edit form.
 *
 * @param {number} index Index into the user companies list.
 * @returns {void}
 */
function editUserCompany(index) {
  const userCompanies = getUserCompanies();
  const company = userCompanies[index];
  const u = company.unternehmen; // Source-derived values; review when the underlying legal basis changes.
  const isObsolete = company._obsolete === true;

  // Source-derived values; review when the underlying legal basis changes.
  document.getElementById("newCompanyName").value = u.name || "";
  document.getElementById("newCompanyRechtsform").value = u.rechtsform || "";
  document.getElementById("newCompanyBranche").value = u.branche || "";
  document.getElementById("newCompanyMotto").value = u.motto || "";
  document.getElementById("newCompanyInhaber").value = u.inhaber || "";
  document.getElementById("newCompanyStrasse").value =
    u.adresse?.strasse || "";
  document.getElementById("newCompanyPLZ").value = u.adresse?.plz || "";
  document.getElementById("newCompanyOrt").value = u.adresse?.ort || "";
  document.getElementById("newCompanyTelefon").value =
    u.kontakt?.telefon || "";
  document.getElementById("newCompanyEmail").value = u.kontakt?.email || "";
  document.getElementById("newCompanyInternet").value =
    u.kontakt?.internet || "";
  document.getElementById("newCompanyBank").value = u.bank || "";
  document.getElementById("newCompanyIBAN").value = u.iban || "";
  document.getElementById("newCompanyBIC").value = u.bic || "";
  document.getElementById("newCompanyUstID").value = u.ust_id || "";
  document.getElementById("newCompanySteuernummer").value =
    u.steuernummer || "";
  document.getElementById("newCompanyAkzent").value = u.akzent || "";

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Applies a structured textarea/list value into the form field.
   *
   * @param {string} id Target form field id.
   * @param {Array<Object>} arr Values to set.
   * @returns {void}
   */
  function arrayToTextarea(id, arr) {
    setWerkstoffeInForm(id, arr);
  }
  const w = u.werkstoffe || {};

  arrayToTextarea("newCompanyAWR", w.AWR);
  arrayToTextarea("newCompanyAWF", w.AWF);
  arrayToTextarea("newCompanyAWH", w.AWH);
  arrayToTextarea("newCompanyAWB", w.AWB);

  // Source-derived values; review when the underlying legal basis changes.
  const fertigerzeugnisse = u.fertigerzeugnisse?.hauptwerk || [];

  setFertigerzeugnisseInForm(fertigerzeugnisse);

  uploadedLogoBase64 = u.logo || null;
  const preview = document.getElementById("logoPreview");
  preview.innerHTML = "";
  if (u.logo && String(u.logo).startsWith("data:image/")) {
    const img = document.createElement("img");
    img.src = u.logo;
    img.style.cssText =
      "max-width: 150px; max-height: 80px; border: 1px solid #ccc; padding: 5px;";
    preview.appendChild(img);
    preview.appendChild(document.createElement("br"));
    const okMsg = document.createElement("small");
    okMsg.style.cssText = "color: #28a745;";
    okMsg.textContent = "✓ Aktuelles Logo";
    preview.appendChild(okMsg);
  } else {
    const msg = document.createElement("small");
    msg.style.cssText = "color: #666;";
    msg.textContent = "Keine Datei ausgewählt";
    preview.appendChild(msg);
  }

  // Logo-Generator: gespeicherte Bausteine laden, damit sich das Logo beim
  // Ändern der Akzentfarbe weiterhin mit anpasst.
  closeLogoGeneratorModal();
  const generatorMeta = u._logoGenerator;
  const generatorText = generatorMeta
    ? sanitizeLogoGeneratorText(generatorMeta.text)
    : "";
  if (
    generatorMeta &&
    LOGO_GENERATOR_FORMS.includes(generatorMeta.form) &&
    generatorText
  ) {
    currentLogoGenerator = { form: generatorMeta.form, text: generatorText };
    setLogoGeneratorUI(currentLogoGenerator);
    refreshActiveGeneratedLogoPreview();
  } else {
    currentLogoGenerator = null;
    resetLogoGeneratorUI();
  }

  // Bearbeiten-Modus aktivieren
  const form = document.getElementById("addCompanyForm");
  const submitButton = form.querySelector('button[type="submit"]');

  if (isObsolete) {
    submitButton.textContent = "→ Wieder hinzufügen";
    submitButton.style.background = "#fd7e14";
    submitButton.style.color = "white";
  } else {
    submitButton.textContent = "✓ Änderungen speichern";
    submitButton.style.background = "#ffc107";
    submitButton.style.color = "black";
  }

  form.dataset.editIndex = index;

  // Source-derived values; review when the underlying legal basis changes.
  let hint = document.getElementById("editHint");
  if (!hint) {
    hint = document.createElement("p");
    hint.id = "editHint";
    hint.style.cssText =
      "color:#dc3545; margin:0 0 12px 0; padding:8px 12px; background:#fff5f5; border-left:4px solid #dc3545; border-radius:3px;";
    form.prepend(hint);
  }

  if (isObsolete) {
    hint.textContent =
      "⚠ Dieses Unternehmen fehlt in der aktuellen Quelldatei. Bearbeiten Sie es und klicken Sie auf „Wieder hinzufügen“.";
    hint.style.display = "block";
  } else {
    hint.style.display = "none";
  }

  // Zum Formular scrollen
  form.scrollIntoView({ behavior: "smooth" });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Loads the core YAML dataset from `js/unternehmen.yml` and refreshes the UI.
 *
 * @returns {void}
 */
function loadStandardYamlData() {
  fetch("js/unternehmen.yml?v=" + Date.now()) // Source-derived values; review when the underlying legal basis changes.
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.text();
    })
    .then((data) => {
      const standardData = jsyaml.load(data);
      console.log(
        "Standard-YAML frisch geladen mit",
        standardData.length,
        "Unternehmen",
      );

      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      sessionStorage.setItem("standardYamlData", JSON.stringify(standardData));

      // Source-derived values; review when the underlying legal basis changes.
      yamlData = standardData;

      // Source-derived values; review when the underlying legal basis changes.
      mergeUserCompaniesIntoYamlData();
      markObsoleteUserCompanies();
      displayUserCompanies();
      populateAllCompaniesDropdown();

      console.log(
        "Finale yamlData hat jetzt",
        yamlData.length,
        "Unternehmen (Standard + eigene)",
      );
    })
    .catch((error) => {
      console.error("Fehler beim Laden der Standard-YAML:", error);

      // Fallback: Versuche Session Storage
      const sessionData = sessionStorage.getItem("standardYamlData");
      if (sessionData) {
        console.warn("Verwende Standard-YAML aus Session Storage (Fallback)");
        yamlData = JSON.parse(sessionData);
        mergeUserCompaniesIntoYamlData();
        markObsoleteUserCompanies();
        displayUserCompanies();
        populateAllCompaniesDropdown();
      } else {
        zeigeModal(
          "Fehler beim Laden der Unternehmensdaten. Bitte Seite neu laden.",
        );
      }
    });
}

/**
 * Exports the current (merged) company list as downloadable YAML.
 *
 * @returns {void}
 */
function exportCurrentYamlData() {
  try {
    // Source-derived values; review when the underlying legal basis changes.
    const exportData = yamlData
      .filter((company) => company._obsolete !== true)
      .sort((a, b) => {
        if (!!a._isUserCompany !== !!b._isUserCompany) {
          return a._isUserCompany ? 1 : -1; // eigene ans Ende
        }
        const brancheA = a.unternehmen?.branche || "";
        const brancheB = b.unternehmen?.branche || "";
        return brancheA.localeCompare(brancheB);
      });

    // 2. Alle internen Flags (_obsolete, _permanentlyValid, ...) entfernen
    const cleanExportData = exportData.map((company) => {
      // flache Kopie des gesamten Objekts erstellen
      const clean = { ...company };

      // Clean up the company object
      if (clean.unternehmen) {
        clean.unternehmen = { ...clean.unternehmen };
      }

      // Alle Keys entfernen, die mit _ beginnen (inkl. _obsolete, _permanentlyValid usw.)
      Object.keys(clean).forEach((key) => {
        if (key.startsWith("_")) {
          delete clean[key];
        }
      });

      // If flags are deep inside the company object (rare, but better safe)
      if (clean.unternehmen) {
        Object.keys(clean.unternehmen).forEach((key) => {
          if (key.startsWith("_")) {
            delete clean.unternehmen[key];
          }
        });
      }

      return clean;
    });

    // 4. YAML erzeugen und downloaden
    const yamlString = jsyaml.dump(cleanExportData);
    const blob = new Blob([yamlString], { type: "text/yaml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meine_unternehmen.yml";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    zeigeModal(`Export erfolgreich: ${cleanExportData.length} Unternehmen`);
  } catch (error) {
    console.error("Export-Fehler:", error);
    zeigeModal("Fehler beim Exportieren der Daten.");
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Reloads `yamlData` from the currently stored user data.
 *
 * @returns {void}
 */
function loadUploadedDataFromLocalStorage() {
  initializeYamlData(); //
}

// Source-derived values; review when the underlying legal basis changes.
document.addEventListener("DOMContentLoaded", function () {
  // Komplette YAML-Initialisierung + Merge + Mark + Display
  // (populateAllCompaniesDropdown() ruft updateMyCompanyStatus() und
  // Source-derived values; review when the underlying legal basis changes.
  initializeYamlData();

  // Source-derived values; review when the underlying legal basis changes.
  const modellunternehmenSection = document.getElementById("exportbutton");
  if (
    modellunternehmenSection &&
    !document.getElementById("exportYamlButton")
  ) {
    const exportButton = document.createElement("button");
    exportButton.id = "exportYamlButton";
    exportButton.textContent = "Aktuelle Unternehmen exportieren";
    exportButton.onclick = exportCurrentYamlData;

    const resetButton = modellunternehmenSection.querySelector("button");
    if (resetButton && resetButton.parentNode) {
      resetButton.parentNode.insertBefore(
        exportButton,
        resetButton.nextSibling,
      );
    }
  }
});

// Modified deleteAndLoadDefaultData function
/**
 * Resets local user data and reloads the standard YAML dataset.
 *
 * @returns {void}
 */
function deleteAndLoadDefaultData() {
  if (
    !confirm(
      "Möchten Sie wirklich die Daten zurücksetzen? Dabei wird nur die Standard-Liste (Core) neu geladen. Ihre eigenen und importierten Unternehmen bleiben erhalten.",
    )
  ) {
    return;
  }

  // Source-derived values; review when the underlying legal basis changes.
  sessionStorage.removeItem("standardYamlData");

  // Source-derived values; review when the underlying legal basis changes.
  const fileInput = document.getElementById("fileInput");
  if (fileInput) fileInput.value = "";

  // Source-derived values; review when the underlying legal basis changes.
  console.log("Lade frische Standard-Daten nach Reset...");
  loadStandardYamlData();

  updateLocalStorageStatus(
    "Daten wurden zurückgesetzt. Standard-Liste (Core) wird vom Server geladen. Eigene und importierte Unternehmen bleiben erhalten.",
  );
  zeigeModal(
    "Daten erfolgreich zurückgesetzt. Standard-Liste (Core) wurde aktualisiert. Eigene und importierte Unternehmen bleiben erhalten.",
  );
}

/**
 * Marks user companies that are no longer present in the current core dataset.
 *
 * @returns {void}
 */
function markObsoleteUserCompanies() {
  const userCompanies = getUserCompanies();
  if (userCompanies.length === 0) return;

  // Get the base list (without the user companies!)
  // Source-derived values; review when the underlying legal basis changes.
  let baseYaml = [];
  const uploadedJSON = localStorage.getItem("uploadedYamlCompanyData");
  if (uploadedJSON) {
    try {
      baseYaml = JSON.parse(uploadedJSON);
    } catch (e) {}
  }
  if (baseYaml.length === 0) {
    const standardJSON = localStorage.getItem("standardYamlData");
    if (standardJSON) {
      baseYaml = JSON.parse(standardJSON);
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const officialNames = new Set(
    baseYaml.map((c) => c?.unternehmen?.name?.toLowerCase?.()).filter(Boolean),
  );

  // Source-derived values; review when the underlying legal basis changes.
  userCompanies.forEach((company) => {
    const nameLower = company.unternehmen.name.toLowerCase();

    // Ist der Name in der aktuellen offiziellen Liste?
    const isOfficial = officialNames.has(nameLower);

    // Source-derived values; review when the underlying legal basis changes.
    if (company._permanentlyValid === true) {
      company._obsolete = false;
    } else {
      // Ansonsten: obsolet, wenn nicht in offizieller Liste
      company._obsolete = !isOfficial;
    }
  });

  saveUserCompanies(userCompanies);
}

// ============================================================================
// My company - management
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
/**
 * Sets the currently selected company as the user’s default (`myCompany`).
 *
 * @returns {void}
 */
function setAsMyCompany() {
  const dropdown = document.getElementById("allCompaniesDropdown");
  const selectedName = dropdown.value;

  if (!selectedName) {
    zeigeModal("Bitte wählen Sie zuerst ein Unternehmen aus.");
    return;
  }

  const company = yamlData.find((c) => c.unternehmen.name === selectedName);
  if (!company) {
    zeigeModal("Unternehmen nicht gefunden.");
    return;
  }

  // Speichere im Local Storage
  localStorage.setItem("myCompany", selectedName);

  // Aktualisiere die Anzeige
  updateMyCompanyStatus();

  zeigeModal(
    `"${selectedName}" wurde als Ihr Standard-Unternehmen gespeichert.`,
  );
  updateLocalStorageStatus("Standard-Unternehmen gespeichert.");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Clears the user’s default company (`myCompany`).
 *
 * @returns {void}
 */
function clearMyCompany() {
  if (!confirm("Möchten Sie Ihr Standard-Unternehmen wirklich entfernen?")) {
    return;
  }

  localStorage.removeItem("myCompany");
  updateMyCompanyStatus();

  zeigeModal("Standard-Unternehmen wurde entfernt.");
  updateLocalStorageStatus("Standard-Unternehmen entfernt.");
}

// Updates the `myCompany` status indicator
/**
 * Updates the `myCompany` status UI based on local storage.
 *
 * @returns {void}
 */
function updateMyCompanyStatus() {
  const myCompanyName = localStorage.getItem("myCompany");
  const statusDiv = document.getElementById("myCompanyStatus");
  const nameSpan = document.getElementById("myCompanyName");
  const setButton = document.getElementById("setMyCompanyButton");

  if (myCompanyName) {
    if (statusDiv) {
      statusDiv.style.display = "block";
      if (nameSpan) nameSpan.textContent = myCompanyName;
    }
    // Source-derived values; review when the underlying legal basis changes.
    const dropdown = document.getElementById("allCompaniesDropdown");
    if (setButton && dropdown) {
      setButton.disabled = dropdown.value === myCompanyName;
    }
  } else {
    if (statusDiv) statusDiv.style.display = "none";
    if (setButton) setButton.disabled = false;
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Automatically selects `myCompany` in all `<select class="meinUnternehmen">` elements.
 *
 * @returns {void}
 */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  // Finde alle Dropdowns mit der Klasse "meinUnternehmen"
  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    // Suche nach der passenden Option
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      // Trigger change event falls andere Scripts darauf reagieren
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Fills one random field (IBAN/BIC/USt-IdNr./Steuernummer) based on the provided type.
 *
 * @param {"iban"|"bic"|"ustid"|"steuernummer"} type Field type.
 * @returns {void}
 */
function generateRandomField(type) {
  switch (type) {
    case "iban":
      const ibanCheck = document.getElementById("randomIBAN");
      if (!ibanCheck.checked) return;
      let ibanDigits = "";
      for (let i = 0; i < 20; i++) ibanDigits += Math.floor(Math.random() * 10);
      document.getElementById("newCompanyIBAN").value = "DE" + ibanDigits;
      break;

    case "bic":
      const bicCheck = document.getElementById("randomBIC");
      if (!bicCheck.checked) return;
      const banks = ["COBA", "DEUT", "HYVE", "INGD", "BYLA", "DRES", "UNCR"];
      const suffix = Math.random() > 0.5 ? "FFXXX" : "DBXXX";
      document.getElementById("newCompanyBIC").value =
        banks[Math.floor(Math.random() * banks.length)] + "DE" + suffix;
      break;

    case "ustid":
      const ustCheck = document.getElementById("randomUstID");
      if (!ustCheck.checked) return;
      let ustDigits = "";
      for (let i = 0; i < 9; i++) ustDigits += Math.floor(Math.random() * 10);
      document.getElementById("newCompanyUstID").value = "DE" + ustDigits;
      break;

    case "steuernummer":
      const steuerCheck = document.getElementById("randomSteuernummer");
      if (!steuerCheck.checked) return;
      const fa = Math.floor(100 + Math.random() * 900); // 100-999
      const nr = Math.floor(1000 + Math.random() * 9000); // 1000-9999
      const suffixx = Math.floor(10000 + Math.random() * 90000);
      document.getElementById("newCompanySteuernummer").value =
        `${fa}/${nr}/${suffixx}`;
      break;
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Adds one “finished product” row to the form.
 *
 * @param {{name?:string, preis_min?:number|string, preis_max?:number|string}} [produkt]
 *   Optional row data.
 * @returns {void}
 */
function addFertigerzeugnisRow(produkt = {}) {
  const container = document.getElementById("newCompanyFertigerzeugnisse");
  if (!container) return;

  const row = document.createElement("div");

  row.className = "fertigerzeugnis-row";
  row.style.cssText =
    "display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px; align-items:center;";

  const name = document.createElement("input");
  name.type = "text";
  name.className = "fertigerzeugnis-name";
  name.placeholder = "Produktbezeichnung (Plural, z. B. Bürostühle)";
  name.maxLength = 80;
  name.value = produkt.name || "";
  name.style.cssText = "flex:3 1 220px; min-width:0;";

  const preisMin = document.createElement("input");
  preisMin.type = "number";
  preisMin.className = "fertigerzeugnis-preis-min";
  preisMin.placeholder = "Preis min.";
  preisMin.min = "0";
  preisMin.step = "0.01";
  preisMin.value = produkt.preis_min ?? "";
  preisMin.style.cssText = "flex:1 1 110px; min-width:0;";

  const preisMax = document.createElement("input");
  preisMax.type = "number";
  preisMax.className = "fertigerzeugnis-preis-max";
  preisMax.placeholder = "Preis max.";
  preisMax.min = "0";
  preisMax.step = "0.01";
  preisMax.value = produkt.preis_max ?? "";
  preisMax.style.cssText = "flex:1 1 110px; min-width:0;";

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "✕";
  removeButton.title = "Fertigerzeugnis entfernen";
  removeButton.style.cssText =
    "background:#dc3545; color:white; border:0; border-radius:4px; padding:7px 10px; cursor:pointer;";

  removeButton.addEventListener("click", () => row.remove());

  row.append(name, preisMin, preisMax, removeButton);
  container.appendChild(row);
}

// Fertigerzeugnisse aus dem Formular auslesen
/**
 * Reads all finished product rows from the form.
 *
 * @returns {Array<{name:string, preis_min:number, preis_max:number}>} Parsed finished products.
 */
function getFertigerzeugnisseFromForm() {
  const rows = document.querySelectorAll(
    "#newCompanyFertigerzeugnisse .fertigerzeugnis-row",
  );

  const produkte = [];

  rows.forEach((row) => {
    const name = row.querySelector(".fertigerzeugnis-name").value.trim();
    const minValue = row.querySelector(".fertigerzeugnis-preis-min").value;
    const maxValue = row.querySelector(".fertigerzeugnis-preis-max").value;

    // Leere Zeilen ignorieren
    if (!name && !minValue && !maxValue) return;

    if (!name || minValue === "" || maxValue === "") {
      throw new Error(
        "Bitte bei jedem Fertigerzeugnis Bezeichnung und beide Preise angeben.",
      );
    }

    const preisMin = Number(minValue);
    const preisMax = Number(maxValue);

    if (
      !Number.isFinite(preisMin) ||
      !Number.isFinite(preisMax) ||
      preisMin < 0 ||
      preisMax < preisMin
    ) {
      throw new Error(
        "Bitte prüfen Sie die Preise. Der Höchstpreis muss mindestens so hoch wie der Mindestpreis sein.",
      );
    }

    produkte.push({
      name: CompanyValidation.sanitizeInput(name),
      preis_min: preisMin,
      preis_max: preisMax,
    });
  });

  return produkte;
}

// Fertigerzeugnisse im Formular anzeigen
/**
 * Writes finished product rows into the form.
 *
 * @param {Array<{name:string, preis_min:number|string, preis_max:number|string}>} produkte Finished products.
 * @returns {void}
 */
function setFertigerzeugnisseInForm(produkte) {
  const container = document.getElementById("newCompanyFertigerzeugnisse");
  if (!container) return;

  container.innerHTML = "";

  if (Array.isArray(produkte) && produkte.length > 0) {
    produkte.forEach((produkt) => addFertigerzeugnisRow(produkt));
  } else {
    addFertigerzeugnisRow();
  }
}

// ===== Werkstoffe: Eingabezeilen (Bezeichnung, Einheit, Preis min/max) mit Plus-Button =====
const WERKSTOFF_FELDER = [
  "newCompanyAWR",
  "newCompanyAWF",
  "newCompanyAWH",
  "newCompanyAWB",
];

// Source-derived values; review when the underlying legal basis changes.
const WERKSTOFF_STAMMLIEFERANT = {
  AWR: "106",
  AWF: "67",
  AWH: "16",
  AWB: "22",
};

// Formular-ID -> Kategorie (newCompanyAWR -> AWR)
/**
 * Maps a form field id (e.g. `newCompanyAWR`) to its category code (`AWR`).
 *
 * @param {string} id Form field id.
 * @returns {string} Category code.
 */
function werkstoffKategorie(id) {
  return id.replace("newCompany", "");
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Synchronises the textarea value for a given Werkstoffe category.
 *
 * @param {string} id Base id of the category fields.
 * @returns {void}
 */
function syncWerkstoffTextarea(id) {
  const ta = document.getElementById(id);
  const list = document.getElementById(id + "Rows");
  if (!ta || !list) return;
  ta.value = Array.from(list.querySelectorAll(".werkstoff-input"))
    .map((input) => input.value.trim())
    .filter(Boolean)
    .join("\n");
}

// value: alter Bestandswert (reiner String) oder neues Objekt
// { name, einheit, preis_min, preis_max }
/**
 * Adds one “Werkstoff” input row to the dynamic list.
 *
 * @param {string} id Target list base id.
 * @param {string|{name?:string, einheit?:string, preis_min?:number|string, preis_max?:number|string}} [value]
 *   Row value.
 * @returns {void}
 */
function addWerkstoffRow(id, value = "") {
  const list = document.getElementById(id + "Rows");
  if (!list) return;

  const w = value && typeof value === "object" ? value : { name: value };

  const row = document.createElement("div");
  row.className = "werkstoff-row";
  row.style.cssText =
    "margin-bottom:10px; padding-bottom:8px; border-bottom:1px dashed #e0e0e0;";

  // Zeile 1: Bezeichnung + Entfernen-Button
  const top = document.createElement("div");
  top.style.cssText =
    "display:grid; grid-template-columns:1fr auto; gap:8px; align-items:center;";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "werkstoff-input";
  input.placeholder = "Werkstoffbezeichnung";
  input.maxLength = 80;
  input.value = w.name || "";
  input.style.minWidth = "0";
  input.addEventListener("input", () => syncWerkstoffTextarea(id));

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "✕";
  removeButton.title = "Werkstoff entfernen";
  removeButton.style.cssText =
    "background:#dc3545; color:white; border:0; border-radius:4px; padding:7px 10px; cursor:pointer;";
  removeButton.addEventListener("click", () => {
    row.remove();
    if (!list.querySelector(".werkstoff-row")) addWerkstoffRow(id); // immer mind. 1 Zeile
    syncWerkstoffTextarea(id);
  });

  top.append(input, removeButton);

  // Source-derived values; review when the underlying legal basis changes.
  const details = document.createElement("div");
  details.style.cssText =
    "display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;";

  const einheit = document.createElement("input");
  einheit.type = "text";
  einheit.className = "werkstoff-einheit";
  einheit.placeholder = "Einheit";
  einheit.maxLength = 5;
  einheit.value = w.einheit || "";
  einheit.title = "Einheit (max. 5 Zeichen)";
  einheit.style.cssText = "flex:1 1 80px; min-width:0;";

  const preisMin = document.createElement("input");
  preisMin.type = "number";
  preisMin.className = "werkstoff-preis-min";
  preisMin.placeholder = "Preis min.";
  preisMin.title = "Preis minimum in € (größer als 0)";
  preisMin.min = "0.01";
  preisMin.step = "0.01";
  preisMin.value = w.preis_min ?? "";
  preisMin.style.cssText = "flex:1 1 100px; min-width:0;";

  const preisMax = document.createElement("input");
  preisMax.type = "number";
  preisMax.className = "werkstoff-preis-max";
  preisMax.placeholder = "Preis max.";
  preisMax.title = "Preis maximum in € (größer als 0)";
  preisMax.min = "0.01";
  preisMax.step = "0.01";
  preisMax.value = w.preis_max ?? "";
  preisMax.style.cssText = "flex:1 1 100px; min-width:0;";

  details.append(einheit, preisMin, preisMax);
  row.append(top, details);
  list.appendChild(row);
}

// Werkstoffe inkl. Einheit und Preisspanne aus dem Formular auslesen.
// Source-derived values; review when the underlying legal basis changes.
/**
 * Reads all Werkstoff rows from the form.
 *
 * @param {string} id Base id of the category fields.
 * @returns {Array<{name:string, stammlieferant:string|null, einheit:string, preis_min:number, preis_max:number}>}
 *   Parsed Werkstoffe.
 */
function getWerkstoffeFromForm(id) {
  const list = document.getElementById(id + "Rows");
  const kategorie = werkstoffKategorie(id);
  const items = [];
  if (!list) return items;

  list.querySelectorAll(".werkstoff-row").forEach((row) => {
    const name = row.querySelector(".werkstoff-input").value.trim();
    const einheit = row.querySelector(".werkstoff-einheit").value.trim();
    const minVal = row.querySelector(".werkstoff-preis-min").value;
    const maxVal = row.querySelector(".werkstoff-preis-max").value;

    // Source-derived values; review when the underlying legal basis changes.
    if (!name && !einheit && !minVal && !maxVal) return;

    if (!name || !einheit || minVal === "" || maxVal === "") {
      throw new Error(
        `Bitte bei jedem Werkstoff (${kategorie}) Bezeichnung, Einheit und beide Preise angeben.`,
      );
    }

    if (containsDangerousChars(name) || containsDangerousChars(einheit)) {
      throw new Error(
        `Ungültige Zeichen im Werkstoff "${kategorie}" erkannt: Die Zeichen <, >, {, } sind nicht erlaubt.`,
      );
    }

    if (einheit.length > 5) {
      throw new Error(
        `Die Einheit bei "${name}" (${kategorie}) darf höchstens 5 Zeichen haben.`,
      );
    }

    const preisMin = Number(minVal);
    const preisMax = Number(maxVal);

    if (
      !Number.isFinite(preisMin) ||
      !Number.isFinite(preisMax) ||
      preisMin <= 0 ||
      preisMax <= 0 ||
      preisMax < preisMin
    ) {
      throw new Error(
        `Bitte die Preise bei "${name}" (${kategorie}) prüfen: Beide Preise müssen größer als 0 sein und der Höchstpreis mindestens so hoch wie der Mindestpreis.`,
      );
    }

    items.push({
      name: CompanyValidation.sanitizeInput(name),
      stammlieferant: WERKSTOFF_STAMMLIEFERANT[kategorie] || null,
      einheit: CompanyValidation.sanitizeInput(einheit),
      preis_min: preisMin,
      preis_max: preisMax,
    });
  });

  return items;
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Writes Werkstoffe rows into the form.
 *
 * @param {string} id Base id of the category fields.
 * @param {Array<Object>} werte Werkstoffe to set.
 * @returns {void}
 */
function setWerkstoffeInForm(id, werte) {
  initWerkstoffUI();
  const list = document.getElementById(id + "Rows");
  if (!list) return;

  list.innerHTML = "";
  const items = Array.isArray(werte) && werte.length > 0 ? werte : [""];
  items.forEach((w) => addWerkstoffRow(id, w));
  syncWerkstoffTextarea(id);
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Initialises the dynamic Werkstoffe UI blocks for all categories.
 *
 * @returns {void}
 */
function initWerkstoffUI() {
  WERKSTOFF_FELDER.forEach((id) => {
    const ta = document.getElementById(id);
    if (!ta || document.getElementById(id + "Rows")) return;

    ta.style.display = "none";
    ta.removeAttribute("required"); // sonst blockiert das versteckte Feld das Absenden

    const wrapper = document.createElement("div");

    const list = document.createElement("div");
    list.id = id + "Rows";

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "+ Werkstoff hinzufügen";
    addButton.style.cssText =
      "background:#28a745; color:white; border:0; border-radius:4px; padding:7px 12px; cursor:pointer;";
    addButton.addEventListener("click", () => {
      addWerkstoffRow(id);
      list.querySelector(".werkstoff-row:last-child .werkstoff-input")?.focus();
    });

    wrapper.append(list, addButton);
    ta.insertAdjacentElement("afterend", wrapper);

    // Source-derived values; review when the underlying legal basis changes.
    const vorhanden = ta.value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    (vorhanden.length ? vorhanden : [""]).forEach((w) =>
      addWerkstoffRow(id, w),
    );
  });
}

document.addEventListener("DOMContentLoaded", function () {
  setFertigerzeugnisseInForm([]);
  initWerkstoffUI();
});
