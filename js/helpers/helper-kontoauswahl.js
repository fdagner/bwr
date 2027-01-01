"use strict";
/**
 * @file Gemeinsame Kontenauswahl-Helfer für die Buchungssatz-Generatoren.
 */

let kontoAuswahlKonfiguration = null;

/**
 * Liefert die Standardkonfiguration für die Kontenauswahl.
 *
 * Erwartet die globalen Seitendaten `kontenDefinitionen` und `getKonto()`.
 *
 * @returns {Object} Konfiguration für die Kontenauswahl.
 */
function holeKontoAuswahlKonfiguration() {
  if (kontoAuswahlKonfiguration) return kontoAuswahlKonfiguration;
  kontoAuswahlKonfiguration = {
    gridSelector: "#kontoGrid",
    infoSelector: "#auswahlInfo",
    gruppen: [
      { art: "aktiv", label: "Aktivkonten" },
      { art: "passiv", label: "Passivkonten" },
      { art: "ertrag", label: "Ertragskonten" },
      { art: "aufwand", label: "Aufwandskonten" },
      { art: "abschluss", label: "Abschlusskonten" },
    ],
    holeEintraege: function () {
      if (typeof kontenDefinitionen === "undefined") return [];
      return Object.entries(kontenDefinitionen).map(function ([
        kontoNr,
        info,
      ]) {
        const konto = getKonto(kontoNr);
        return {
          wert: kontoNr,
          art: konto?.art || "aufwand",
          nummer: kontoNr,
          beschreibung: info?.beschreibung || "",
          titel: "",
          checkboxId: "konto-" + kontoNr.replace(/\s/g, "-"),
        };
      });
    },
    leerText: "⚠️ Keine Konten ausgewählt - es werden alle verwendet",
  };
  return kontoAuswahlKonfiguration;
}

/**
 * Überschreibt Einstellungen der Kontenauswahl für die aktuelle Seite.
 *
 * @param {Object} optionen Einstellungen wie `gridSelector`, `infoSelector`,
 *   `gruppen`, `holeEintraege` oder `leerText`.
 * @returns {void}
 */
function konfiguriereKontoAuswahl(optionen) {
  const basis = holeKontoAuswahlKonfiguration();
  kontoAuswahlKonfiguration = Object.assign({}, basis, optionen || {});
}

/**
 * Erzeugt die Konten-Auswahl im Grid und markiert alle Konten als ausgewählt.
 *
 * @returns {void}
 */
function initializeKontoAuswahl() {
  const optionen = holeKontoAuswahlKonfiguration();
  const kontoGrid = document.querySelector(optionen.gridSelector);
  if (!kontoGrid) return;

  kontoGrid.innerHTML = "";

  const nachArt = new Map();
  optionen.holeEintraege().forEach(function (eintrag) {
    if (!nachArt.has(eintrag.art)) nachArt.set(eintrag.art, []);
    nachArt.get(eintrag.art).push(eintrag);
  });

  optionen.gruppen.forEach(function ({ art, label }) {
    const eintraege = nachArt.get(art);
    if (!eintraege || !eintraege.length) return;

    const feld = document.createElement("fieldset");
    feld.className = "field-card";
    const legend = document.createElement("legend");
    legend.textContent = label;
    feld.appendChild(legend);

    const liste = document.createElement("div");
    liste.className = "konto-liste";
    liste.tabIndex = 0;
    liste.setAttribute("role", "group");
    liste.setAttribute("aria-label", label + " – Kontenauswahl");

    eintraege.forEach(function (eintrag) {
      const item = document.createElement("div");
      item.className = "konto-checkbox-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = eintrag.checkboxId;
      checkbox.value = eintrag.wert;
      checkbox.checked = true;
      checkbox.onchange = updateAuswahlInfo;

      const label = document.createElement("label");
      label.className = "konto-label";
      label.htmlFor = checkbox.id;
      if (eintrag.titel) label.title = eintrag.titel;

      const nummer = document.createElement("div");
      nummer.className = "konto-nummer";
      nummer.textContent = eintrag.nummer;

      const beschreibung = document.createElement("div");
      beschreibung.className = "konto-beschreibung";
      beschreibung.textContent = eintrag.beschreibung;

      label.appendChild(nummer);
      label.appendChild(beschreibung);

      item.appendChild(checkbox);
      item.appendChild(label);

      liste.appendChild(item);
    });

    feld.appendChild(liste);
    kontoGrid.appendChild(feld);
  });

  updateAuswahlInfo();
}

/**
 * Liefert die Kontonummern aller aktuell ausgewählten Konten.
 *
 * @returns {Array<string>} Ausgewählte Kontonummern.
 */
function getAusgewaehlteKonten() {
  const optionen = holeKontoAuswahlKonfiguration();
  const checkboxes = document.querySelectorAll(
    optionen.gridSelector + ' input[type="checkbox"]:checked',
  );
  return Array.from(checkboxes).map((cb) => cb.value);
}

/**
 * Aktualisiert die Statusanzeige über die Anzahl ausgewählter Konten.
 *
 * @returns {void}
 */
function updateAuswahlInfo() {
  const optionen = holeKontoAuswahlKonfiguration();
  const auswahlInfo = document.querySelector(optionen.infoSelector);
  const checkboxes = document.querySelectorAll(
    optionen.gridSelector + ' input[type="checkbox"]',
  );
  const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;

  if (!auswahlInfo) return;
  auswahlInfo.classList.remove("hidden");

  if (checkedCount === 0) {
    auswahlInfo.textContent = optionen.leerText;
    auswahlInfo.style.background = "#fff3cd";
    auswahlInfo.style.color = "#856404";
  } else if (checkedCount === checkboxes.length) {
    auswahlInfo.textContent = "✓ Alle Konten ausgewählt";
    auswahlInfo.style.background = "#d4edda";
    auswahlInfo.style.color = "#155724";
  } else {
    auswahlInfo.textContent = `✓ ${checkedCount} von ${checkboxes.length} Konten ausgewählt`;
    auswahlInfo.style.background = "#d1ecf1";
    auswahlInfo.style.color = "#0c5460";
  }
}

/**
 * Wählt alle Konten im Grid aus und aktualisiert die Statusanzeige.
 *
 * @returns {void}
 */
function alleKontenAuswaehlen() {
  const optionen = holeKontoAuswahlKonfiguration();
  document
    .querySelectorAll(optionen.gridSelector + ' input[type="checkbox"]')
    .forEach((cb) => (cb.checked = true));
  updateAuswahlInfo();
}

/**
 * Hebt die Auswahl aller Konten im Grid auf und aktualisiert die Statusanzeige.
 *
 * @returns {void}
 */
function alleKontenAbwaehlen() {
  const optionen = holeKontoAuswahlKonfiguration();
  document
    .querySelectorAll(optionen.gridSelector + ' input[type="checkbox"]')
    .forEach((cb) => (cb.checked = false));
  updateAuswahlInfo();
}
