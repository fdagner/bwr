/**
 * @file Gemeinsame Kontenauswahl-Helfer für die Buchungssatz-Generatoren.
 */

/**
 * Erzeugt die Konten-Auswahl im Grid und markiert alle Konten als ausgewählt.
 *
 * Erwartet die globalen Seitendaten `kontenDefinitionen` und `getKonto()`.
 *
 * @returns {void}
 */
function initializeKontoAuswahl() {
  const kontoGrid = document.getElementById("kontoGrid");
  if (!kontoGrid) return;

  kontoGrid.innerHTML = "";

  const typen = [
    { art: "aktiv", label: "Aktivkonten" },
    { art: "passiv", label: "Passivkonten" },
    { art: "ertrag", label: "Ertragskonten" },
    { art: "aufwand", label: "Aufwandskonten" },
    { art: "abschluss", label: "Abschlusskonten" },
  ];
  const nachArt = new Map();
  Object.entries(kontenDefinitionen).forEach(([kontoNr, info]) => {
    const konto = getKonto(kontoNr);
    const art = konto?.art || "aufwand";
    if (!nachArt.has(art)) nachArt.set(art, []);
    nachArt.get(art).push([kontoNr, info]);
  });

  typen.forEach(({ art, label }) => {
    const eintraege = nachArt.get(art);
    if (!eintraege || !eintraege.length) return;

    const feld = document.createElement("fieldset");
    feld.className = "field-card";
    const legend = document.createElement("legend");
    legend.textContent = label;
    feld.appendChild(legend);

    const liste = document.createElement("div");
    liste.className = "konto-liste";

    eintraege.forEach(([kontoNr, info]) => {
      const item = document.createElement("div");
      item.className = "konto-checkbox-item";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `konto-${kontoNr.replace(/\s/g, "-")}`;
      checkbox.value = kontoNr;
      checkbox.checked = true;
      checkbox.onchange = updateAuswahlInfo;

      const label = document.createElement("label");
      label.className = "konto-label";
      label.htmlFor = checkbox.id;

      const nummer = document.createElement("div");
      nummer.className = "konto-nummer";
      nummer.textContent = kontoNr;

      const beschreibung = document.createElement("div");
      beschreibung.className = "konto-beschreibung";
      beschreibung.textContent = info.beschreibung || "";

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
  const checkboxes = document.querySelectorAll(
    '#kontoGrid input[type="checkbox"]:checked',
  );
  return Array.from(checkboxes).map((cb) => cb.value);
}

/**
 * Aktualisiert die Statusanzeige über die Anzahl ausgewählter Konten.
 *
 * @returns {void}
 */
function updateAuswahlInfo() {
  const auswahlInfo = document.getElementById("auswahlInfo");
  const checkboxes = document.querySelectorAll(
    '#kontoGrid input[type="checkbox"]',
  );
  const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;

  if (!auswahlInfo) return;
  auswahlInfo.style.display = "block";

  if (checkedCount === 0) {
    auswahlInfo.textContent =
      "⚠️ Keine Konten ausgewählt - es werden alle verwendet";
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
  document
    .querySelectorAll('#kontoGrid input[type="checkbox"]')
    .forEach((cb) => (cb.checked = true));
  updateAuswahlInfo();
}

/**
 * Hebt die Auswahl aller Konten im Grid auf und aktualisiert die Statusanzeige.
 *
 * @returns {void}
 */
function alleKontenAbwaehlen() {
  document
    .querySelectorAll('#kontoGrid input[type="checkbox"]')
    .forEach((cb) => (cb.checked = false));
  updateAuswahlInfo();
}
