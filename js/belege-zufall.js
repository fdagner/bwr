/**
 * @file Zufallsgeneratoren f?r Rechnungen in belege.html; erzeugt realistische Beispielrechnungen aus dem geladenen Unternehmensdatensatz.
 */
// js/belege-zufall.js
// Random invoices (buttons in belege.html -> invoice)
// Loaded after belege.js; it uses the global functions/variables from there.

/**
 * Implements setRechnungDatumHeute.
 *
 * @returns {unknown}
 */
function setRechnungDatumHeute() {
  const now = new Date();
  const tag = String(now.getDate()).padStart(2, "0");
  const monat = String(now.getMonth() + 1).padStart(2, "0");
  const jahr = String(now.getFullYear());
  const tagSel = document.getElementById("tag");
  const monatSel = document.getElementById("monat");
  const jahrInput = document.getElementById("jahr");
  if (tagSel) tagSel.value = tag;
  if (monatSel) monatSel.value = monat;
  if (jahrInput) jahrInput.value = jahr;
}

/**
 * Leert die Eingabefelder des zweiten Artikels, damit bei zufälligen
 * Rechnungen keine alten Angaben stehen bleiben.
 *
 * @returns {void}
 */
function leereZweitenArtikel() {
  ["artikelInput2", "mengeInput2", "einheitInput2", "einzelpreisInput2"].forEach(
    (id) => {
      const element = document.getElementById(id);
      if (element) element.value = "";
    },
  );
}

/**
 * Implements zufaelligeAusgangsrechnungErstellen.
 *
 * @returns {unknown}
 */
function zufaelligeAusgangsrechnungErstellen() {
  leereZweitenArtikel();
  // Source-derived values; review when the underlying legal basis changes.
  const myCompany = (localStorage.getItem("myCompany") || "").trim();
  const liefererSelect = document.getElementById("datenLieferer");
  if (
    myCompany &&
    liefererSelect &&
    Array.from(liefererSelect.options).some((o) => o.value === myCompany)
  ) {
    liefererSelect.value = myCompany;
  }
  const liefererName = liefererSelect?.value;
  const company = (typeof yamlData !== "undefined" ? yamlData : []).find(
    (c) => c?.unternehmen?.name === liefererName,
  );
  const produkte = company?.unternehmen?.fertigerzeugnisse?.hauptwerk || [];
  if (produkte.length === 0) {
    zeigeModal(
      "Keine Fertigerzeugnisse für den gewählten Lieferer gefunden. Bitte wählen Sie ein Modell- oder Werkstoffunternehmen.",
    );
    return;
  }
  const produkt = produkte[Math.floor(Math.random() * produkte.length)];
  const min = Number(produkt.preis_min) || 0;
  const max = Number(produkt.preis_max) || min;
  const preis = min + Math.floor(Math.random() * (max - min + 1));
  const menge = 1 + Math.floor(Math.random() * 10);

  const artikelEl = document.getElementById("artikelInput");
  const mengeEl = document.getElementById("mengeInput");
  const einheitEl = document.getElementById("einheitInput");
  const preisEl = document.getElementById("einzelpreisInput");
  const einheit = produkt.einheit || "Stück";
  if (artikelEl) artikelEl.value = produkt.name || "";
  if (mengeEl) mengeEl.value = menge;
  if (einheitEl) einheitEl.value = einheit;
  if (preisEl) preisEl.value = preis;

  setRechnungDatumHeute();

  // Source-derived values; review when the underlying legal basis changes.
  try {
    const liefererName = document.getElementById("datenLieferer")?.value;
    const kandidaten = (typeof yamlData !== "undefined" ? yamlData : [])
      .map((c) => c?.unternehmen?.name)
      .filter((n) => n && n !== liefererName);
    if (kandidaten.length > 0) {
      const neuerEmpfaenger =
        kandidaten[Math.floor(Math.random() * kandidaten.length)];
      const kundeSelect = document.getElementById("datenKunde");
      if (kundeSelect) kundeSelect.value = neuerEmpfaenger;
    }
  } catch (e) {
    console.warn("Empfänger-Zufall fehlgeschlagen", e);
  }

  try {
    applySVGholen(true);
  } catch (e) {
    console.warn("applySVGholen fehlgeschlagen", e);
  }
}

/**
 * Implements zufaelligeEingangsrechnungErstellen.
 *
 * @returns {unknown}
 */
function zufaelligeEingangsrechnungErstellen() {
  leereZweitenArtikel();
  // Source-derived values; review when the underlying legal basis changes.
  const myCompany = (localStorage.getItem("myCompany") || "").trim();
  const kundeSelect = document.getElementById("datenKunde");
  if (
    myCompany &&
    kundeSelect &&
    Array.from(kundeSelect.options).some((o) => o.value === myCompany)
  ) {
    kundeSelect.value = myCompany;
  }
  const kundeName = kundeSelect?.value;
  const empfaenger = (typeof yamlData !== "undefined" ? yamlData : []).find(
    (c) => c?.unternehmen?.name === kundeName,
  );
  const werkstoffe = empfaenger?.unternehmen?.werkstoffe || {};
  const kategorien = ["AWR", "AWF", "AWH", "AWB"].filter(
    (k) => Array.isArray(werkstoffe[k]) && werkstoffe[k].length > 0,
  );
  if (kategorien.length === 0) {
    zeigeModal(
      "Keine Werkstoffe für den gewählten Empfänger gefunden. Bitte wählen Sie ein Modell- oder Werkstoffunternehmen.",
    );
    return;
  }
  const kategorie = kategorien[Math.floor(Math.random() * kategorien.length)];
  const liste = werkstoffe[kategorie];
  const werkstoff = liste[Math.floor(Math.random() * liste.length)];
  const werkstoffName =
    typeof werkstoff === "object"
      ? werkstoff.name || ""
      : String(werkstoff || "");
  const stammlieferantId =
    typeof werkstoff === "object" ? werkstoff.stammlieferant : null;

  if (stammlieferantId != null) {
    const lieferant = (typeof yamlData !== "undefined" ? yamlData : []).find(
      (c) => String(c?.unternehmen?.id) === String(stammlieferantId),
    );
    if (lieferant) {
      const liefererSelect = document.getElementById("datenLieferer");
      if (liefererSelect) {
        liefererSelect.value = lieferant.unternehmen.name;
      }
    } else {
      console.warn("Stammlieferant nicht gefunden:", stammlieferantId);
    }
  }

  const menge = 10 + Math.floor(Math.random() * 91);
  const einheit =
    typeof werkstoff === "object" && werkstoff.einheit
      ? werkstoff.einheit
      : "Stück";
  const pmin =
    typeof werkstoff === "object" &&
    Number.isFinite(Number(werkstoff.preis_min))
      ? Number(werkstoff.preis_min)
      : 10;
  const pmax =
    typeof werkstoff === "object" &&
    Number.isFinite(Number(werkstoff.preis_max))
      ? Number(werkstoff.preis_max)
      : 200;
  const preis = pmin + Math.floor(Math.random() * (pmax - pmin + 1));

  const artikelEl = document.getElementById("artikelInput");
  const mengeEl = document.getElementById("mengeInput");
  const einheitEl = document.getElementById("einheitInput");
  const preisEl = document.getElementById("einzelpreisInput");
  if (artikelEl) artikelEl.value = werkstoffName;
  if (mengeEl) mengeEl.value = menge;
  if (einheitEl) einheitEl.value = einheit;
  if (preisEl) preisEl.value = preis;

  setRechnungDatumHeute();

  try {
    applySVGholen(true);
  } catch (e) {
    console.warn("applySVGholen fehlgeschlagen", e);
  }
}

// Explizit global exponieren
/**
 * Erzeugt aus einem Live-SVG eine eigenständige, maßhaltige Kopie.
 *
 * Das Live-SVG trägt einen responsiven Inline-Style
 * (`width:100%;max-width:720px;height:auto`). Wird es so serialisiert,
 * kann es beim Rastern (Image/Canvas) oder in einem Export-Dokument auf
 * seine Standardgröße zurückfallen und dadurch das Seitenverhältnis
 * verfälschen. Deshalb wird der Style entfernt und `width`/`height` fest
 * aus der `viewBox` gesetzt.
 *
 * @param {SVGSVGElement} svg Lebendes SVG-Element.
 * @returns {{markup: string, width: number, height: number}} Kopie mit
 *   expliziten Maßen und ohne responsiven Style.
 */
function normalisiereSvg(svg) {
  const clone = svg.cloneNode(true);
  if (clone.querySelectorAll) {
    clone.querySelectorAll("script").forEach(function (s) {
      s.remove();
    });
  }
  clone.removeAttribute("style");
  const vb = svg.viewBox && svg.viewBox.baseVal;
  let width =
    vb && vb.width > 0 ? vb.width : parseFloat(svg.getAttribute("width")) || 0;
  let height =
    vb && vb.height > 0
      ? vb.height
      : parseFloat(svg.getAttribute("height")) || 0;
  if (!width || !height) {
    const rect = svg.getBoundingClientRect();
    width = Math.round(rect.width) || 800;
    height = Math.round(rect.height) || 600;
  }
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  clone.setAttribute("width", width);
  clone.setAttribute("height", height);
  return {
    markup: new XMLSerializer().serializeToString(clone),
    width: width,
    height: height,
  };
}

/**
 * Implements svgContainerToPng.
 *
 * @param {any} container
 * @returns {unknown}
 */
async function svgContainerToPng(container) {
  if (!container) throw new Error("Kein Container gefunden");
  const svg = container.querySelector(":scope > svg");
  if (!svg) {
    if (typeof html2canvas !== "function")
      throw new Error("html2canvas nicht verfügbar");
    const target = container.firstElementChild || container;
    const canvas = await html2canvas(target, {
      scale: 2,
      backgroundColor: "#ffffff",
    });
    return canvas.toDataURL("image/png");
  }
  const norm = normalisiereSvg(svg);
  const svgBlob = new Blob([norm.markup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(svgBlob);
  return new Promise(function (resolve, reject) {
    const img = new Image();
    img.onload = function () {
      const canvas = document.createElement("canvas");
      const scale = 2;
      canvas.width = Math.round(norm.width * scale);
      canvas.height = Math.round(norm.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("SVG konnte nicht gerendert werden"));
    };
    img.src = url;
  });
}

/**
 * Implements captureBelegFormState.
 *
 * @param {any} belegType
 * @param {any} container
 * @returns {unknown}
 */
function captureBelegFormState(belegType, container) {
  const fields = {};
  if (typeof URL_PARAM_CONFIG !== "undefined" && URL_PARAM_CONFIG[belegType]) {
    for (const [, paramConfig] of Object.entries(URL_PARAM_CONFIG[belegType])) {
      const el = document.getElementById(paramConfig.elementId);
      if (!el) continue;
      fields[paramConfig.elementId] = {
        type:
          paramConfig.type ||
          (el.tagName === "SELECT"
            ? "select"
            : el.tagName === "TEXTAREA"
              ? "textarea"
              : "input"),
        value: el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value,
      };
    }
  }
  return {
    belegType: belegType,
    fields: fields,
    containerHtml: container ? container.innerHTML : "",
  };
}

// Source-derived values; review when the underlying legal basis changes.
const BELEG_CONTAINER_TYPE = {
  rechnung1Container: "rechnung",
  kontoauszugContainer: "kontoauszug",
  quittungContainer: "quittung",
  kassenbonContainer: "kassenbon",
  emailContainer: "email",
  newspaperContainer: "newspaper",
  lohnabrechnungContainer: "lohnabrechnung",
  lohnjournalContainer: "lohnjournal",
  lohnsteuertabelleContainer: "lohnsteuertabelle",
  lieferantenbewertungContainer: "lieferantenbewertung",
  bescheidContainer: "bescheid",
  insolvenzContainer: "insolvenz",
  mahnungContainer: "mahnung",
  anlagenkarteContainer: "anlagenkarte",
  immobilienContainer: "immobilien",
  wertpapiereContainer: "wertpapiere",
};

// Baut eine teilbare URL aus den aktuellen Formularfeldern
/**
 * Implements buildBelegShareUrl.
 *
 * @param {any} containerId
 * @returns {unknown}
 */
function buildBelegShareUrl(containerId) {
  const cid = containerId || "rechnung1Container";
  // Belegtyp aus Container-ID ableiten
  let belegType = "rechnung";
  if (cid.indexOf("kontoauszug") >= 0) belegType = "kontoauszug";
  else if (cid.indexOf("quittung") >= 0) belegType = "quittung";
  else if (cid.indexOf("kassenbon") >= 0) belegType = "kassenbon";
  else if (cid.indexOf("email") >= 0) belegType = "email";
  else if (cid.indexOf("newspaper") >= 0) belegType = "newspaper";
  else if (cid.indexOf("lohnabrechnung") >= 0) belegType = "lohnabrechnung";
  else if (cid.indexOf("lohnjournal") >= 0) belegType = "lohnjournal";
  else if (cid.indexOf("lohnsteuertabelle") >= 0)
    belegType = "lohnsteuertabelle";
  else if (cid.indexOf("lieferantenbewertung") >= 0)
    belegType = "lieferantenbewertung";
  else if (cid.indexOf("bescheid") >= 0) belegType = "bescheid";
  else if (cid.indexOf("insolvenz") >= 0) belegType = "insolvenz";
  else if (cid.indexOf("mahnung") >= 0) belegType = "mahnung";
  else if (cid.indexOf("anlagenkarte") >= 0) belegType = "anlagenkarte";
  else if (cid.indexOf("immobilien") >= 0) belegType = "immobilien";
  else if (cid.indexOf("wertpapiere") >= 0) belegType = "wertpapiere";

  const params = new URLSearchParams();
  params.set("beleg", belegType);

  // Source-derived values; review when the underlying legal basis changes.
  if (typeof URL_PARAM_CONFIG !== "undefined" && URL_PARAM_CONFIG[belegType]) {
    for (const [paramName, cfg] of Object.entries(
      URL_PARAM_CONFIG[belegType],
    )) {
      const el = document.getElementById(cfg.elementId);
      if (!el) continue;
      const val =
        el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value || "";
      if (val === "" || val === null) continue;
      params.set(paramName, val);
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const form = document.querySelector(".rechnung-form") || document;
  form.querySelectorAll("input, select, textarea").forEach(function (el) {
    if (!el.id) return;
    const val =
      el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value || "";
    if (val === "" || val === null) return;
    // skip if already set via config
    // Source-derived values; review when the underlying legal basis changes.
  });

  // newspaper: contenteditable values als text param
  if (belegType === "newspaper") {
    const hl = document.getElementById("newspaperHeadlineInput");
    const tx = document.getElementById("newspaperTextInput");
    const sr = document.getElementById("newspaperSourceInput");
    const ci = document.getElementById("newspaperColorInput");
    const cr = document.getElementById("newspaperColumnRange");
    if (hl && hl.value) params.set("ueberschrift", hl.value);
    if (tx && tx.value) params.set("text", tx.value);
    if (sr && sr.value) params.set("quelle", sr.value);
    if (ci && ci.value) params.set("farbe", ci.value);
    if (cr && cr.value) params.set("spalten", cr.value);
  }

  // email: save subject and body text from the contenteditable areas.
  if (belegType === "email") {
    const subj = document.getElementById("emailSubject");
    const body = document.getElementById("emailTextMessage");
    if (subj && subj.textContent.trim())
      params.set("betreff", subj.textContent.trim());
    if (body && body.textContent.trim())
      params.set("text", body.textContent.trim());
  }

  // Vorlage aus svgDropdown (generisch)
  const svgDd =
    document.getElementById("svgDropdown") ||
    document.getElementById("svgDropdownEmail");
  if (svgDd && svgDd.value && !params.has("vorlage"))
    params.set("vorlage", svgDd.value);

  return (
    window.location.origin +
    window.location.pathname.replace(/[^/]*$/, "") +
    "belege.html?" +
    params.toString()
  );
}

/**
 * Implements belegZurSammlung.
 *
 * @param {any} containerId
 * @returns {unknown}
 */
async function belegZurSammlung(containerId) {
  const cid = containerId || "rechnung1Container";
  const container = document.getElementById(cid);
  if (!container) {
    zeigeModal("Keine Beleg-Vorschau gefunden.");
    return;
  }
  const belegType = BELEG_CONTAINER_TYPE[cid] || "rechnung";
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  let updateZiel = null;
  let alterTitel = null;
  if (window.belegAusSammlung && window.belegAusSammlung.id) {
    try {
      const alt = await Collection.getItem(window.belegAusSammlung.id);
      if (alt && alt.collectionId) {
        updateZiel = window.belegAusSammlung;
        alterTitel = alt.title || null;
      } else {
        window.belegAusSammlung = null; // Source-derived values; review when the underlying legal basis changes.
        aktualisiereSammlungButtons();
      }
    } catch (e) {
      window.belegAusSammlung = null;
    }
  }
  // Source-derived values; review when the underlying legal basis changes.
  let defaultTitle = "Rechnung";
  try {
    if (alterTitel) {
      defaultTitle = alterTitel; // Titel des Original-Eintrags vorschlagen
    } else if (typeof buildExportFilename === "function") {
      defaultTitle = buildExportFilename(belegType, "png")
        .trim()
        .replace(/\.[a-zA-Z0-9]{2,5}$/i, "")
        .trim();
    } else if (
      typeof buildExportTitel === "function" &&
      typeof exportDatumString === "function"
    ) {
      defaultTitle = (exportDatumString() + "_" + buildExportTitel(belegType))
        .trim()
        .replace(/\.[a-zA-Z0-9]{2,5}$/i, "")
        .trim();
    }
  } catch (e) {
    console.warn("defaultTitle failed", e);
  }
  const res = await Collection.showCollectDialog({
    defaultTitle: defaultTitle,
    hasSolution: false,
    hasFormat: false,
    okLabel: updateZiel ? "Speichern" : undefined,
    preselectCollection: updateZiel ? updateZiel.collectionId : undefined,
  });
  if (!res) return;
  try {
    const svgEl = container.querySelector(":scope > svg");
    const isSvg = !!svgEl;
    const pngContent = await svgContainerToPng(container);
    const rawInner = container.innerHTML || "";
    // SVG-Markup mit festen Maßen speichern (Style entfernt), damit
    // Anzeige, Export und erneutes Rastern das Seitenverhältnis behalten.
    const svgContent = svgEl
      ? normalisiereSvg(svgEl)
          .markup.replace(/&nbsp;/g, "&#160;")
          .replace(/&copy;/g, "&#169;")
          .replace(/&reg;/g, "&#174;")
          .replace(/&trade;/g, "&#8482;")
      : null;
    const htmlContent = isSvg ? null : rawInner;
    const payload = {
      collectionId: res.collectionId,
      type: "beleg",
      title: (res.title || "Rechnung")
        .trim()
        .replace(/\.[a-zA-Z0-9]{2,5}$/i, "")
        .trim(),
      content: isSvg ? svgContent : htmlContent,
      thumbnail:
        '<img src="' +
        pngContent +
        '" style="max-width:100%;max-height:100%;object-fit:contain;" />',
      containerId: cid,
      belegType: belegType,
      shareUrl: buildBelegShareUrl(cid),
      pngContent: pngContent,
      svgContent: svgContent,
      htmlContent: htmlContent,
      formState: captureBelegFormState(belegType, container),
    };
    if (updateZiel) {
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      payload.collectionId = res.collectionId;
      await Collection.updateItem(updateZiel.id, payload);
      zeigeModal("Beleg in der Sammlung aktualisiert.");
    } else {
      await Collection.collectItem(payload);
      zeigeModal("Beleg zur Sammlung hinzugefügt.");
    }
  } catch (e) {
    if (e && e.message === "MAX_ITEMS") {
      zeigeModal("Sammlung voll (max. 25 Einträge).");
    } else {
      console.error(e);
      zeigeModal(
        "Fehler beim Hinzufügen zur Sammlung: " +
          (e && e.message ? e.message : e),
      );
    }
  }
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements aktualisiereSammlungButtons.
 *
 * @returns {unknown}
 */
function aktualisiereSammlungButtons() {
  const offene = !!(window.belegAusSammlung && window.belegAusSammlung.id);
  document
    .querySelectorAll(
      'button[data-on-click*="belegZurSammlung"], button[onclick*="belegZurSammlung("]',
    )
    .forEach(function (btn) {
      if (offene) {
        btn.textContent = "+ Speichern";
        btn.title = "Aktualisiert den ursprünglichen Sammlungseintrag";
        btn.setAttribute(
          "aria-label",
          "Aktualisiert den ursprünglichen Sammlungseintrag",
        );
        btn.setAttribute(
          "data-tooltip",
          "Aktualisiert den ursprünglichen Sammlungseintrag",
        );
      } else {
        btn.textContent = "+ Sammlung";
        btn.title = "Zur Sammlung hinzufügen";
        btn.setAttribute("aria-label", "Zur Sammlung hinzufügen");
        btn.setAttribute("data-tooltip", "Zur Sammlung hinzufügen");
      }
    });
}
window.belegZurSammlung = belegZurSammlung;
window.aktualisiereSammlungButtons = aktualisiereSammlungButtons;

window.setRechnungDatumHeute = setRechnungDatumHeute;
window.zufaelligeAusgangsrechnungErstellen =
  zufaelligeAusgangsrechnungErstellen;
window.zufaelligeEingangsrechnungErstellen =
  zufaelligeEingangsrechnungErstellen;
