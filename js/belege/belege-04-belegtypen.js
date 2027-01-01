"use strict";
// ============================================================================
// BELEG-ANWENDUNG (Apply-Funktionen)
// ============================================================================
 /**
  * Applies the order/invoice line inputs to the SVG-based receipt form.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input
  *   validation.
  * @returns {void}
  */
function applyOrderData(validationUeberspringen = false) {
  if (!validationUeberspringen && !validateBelegFormular()) {
    return;
  }

  aktualisiereRechnungsnummerNachDatum();


  const selectedTag = document.getElementById("tag").value;
  const selectedMonat = document.getElementById("monat").value;
  const selectedTagKontoauszug =
    document.getElementById("tagKontoauszug").value;
  const selectedMonatKontoauszug =
    document.getElementById("monatKontoauszug").value;

  // Formatieren von Tag und Monat
  const formattedDatum = `${selectedTag}.${selectedMonat}.`;
  const formattedDatumKontoauszug = `${selectedTagKontoauszug}.${selectedMonatKontoauszug}.`;

  // 7 Tage abziehen
  if (SafeDOM.exists("rechnungDatum-7")) {
    const currentYear = new Date().getFullYear();
    const selectedDatumRechnung = new Date(
      `${selectedMonat}/${selectedTag}/${currentYear}`,
    );
    const sevenDaysAgoRechnung = new Date(selectedDatumRechnung);
    sevenDaysAgoRechnung.setDate(selectedDatumRechnung.getDate() - 7);
    const formattedSevenDaysAgoRechnung = `${sevenDaysAgoRechnung.getDate().toString().padStart(2, "0")}.${(sevenDaysAgoRechnung.getMonth() + 1).toString().padStart(2, "0")}.`;
    SafeDOM.setText("rechnungDatum-7", formattedSevenDaysAgoRechnung);
  }

  const zahlungszielRaw = document
    .getElementById("zahlungszielInput")
    ?.value?.trim();
  const zahlungszielInput = parseFloat(zahlungszielRaw) || 0;
  const elementsWithClassZiel = document.getElementById("rechnungDatumZiel");
  if (elementsWithClassZiel) {
    const currentYear = new Date().getFullYear();
    const selectedDatumZiel = new Date(
      `${selectedMonat}/${selectedTag}/${currentYear}`,
    );
    const datumZiel = new Date(selectedDatumZiel);
    datumZiel.setDate(selectedDatumZiel.getDate() + zahlungszielInput);
    const formattedZiel = `${datumZiel.getDate().toString().padStart(2, "0")}.${(datumZiel.getMonth() + 1).toString().padStart(2, "0")}.`;
    elementsWithClassZiel.textContent = formattedZiel;
  }

  // Annahme: Alle Elemente mit der Klasse 'rechnungsDatum' und kontoauszugDatum sollen aktualisiert werden
  SafeDOM.setClass("rechnungsDatum", formattedDatum);

  const elementsWithClassKontoauszug =
    document.getElementsByClassName("kontoauszugDatum");
  for (const element of elementsWithClassKontoauszug) {
    element.textContent = formattedDatumKontoauszug;
  }

  const currentYear = new Date().getFullYear();
  const selectedDatumKontoauszug = new Date(
    `${selectedMonatKontoauszug}/${selectedTagKontoauszug}/${currentYear}`,
  );
  // 7 Tage abziehen
  const sevenDaysAgoKontoauszug = new Date(selectedDatumKontoauszug);
  sevenDaysAgoKontoauszug.setDate(selectedDatumKontoauszug.getDate() - 7);

  // Formatieren des Datums in Format DD.MM.)
  const formattedSevenDaysAgoKontoauszug = `${sevenDaysAgoKontoauszug.getDate().toString().padStart(2, "0")}.${(sevenDaysAgoKontoauszug.getMonth() + 1).toString().padStart(2, "0")}.`;

  // Finde alle Elemente mit der Klasse 'kontoauszugDatum'
  const elementsWithClassKontoauszug7 =
    document.getElementsByClassName("kontoauszugDatum-7");

  for (const element of elementsWithClassKontoauszug7) {
    element.textContent = formattedSevenDaysAgoKontoauszug;
  }

  handleYearScript({
    jahrCheckbox: "scriptJahr",
    jahrInput: "jahr",
    jahrClass: "aktuellesJahr",
    customDefs: "customDefs",
    scriptId: "customJs",
    scriptFunction: "SVGonLoad",
  });

  handleYearScript({
    jahrCheckbox: "scriptJahrKontoauszug",
    jahrInput: "jahrKontoauszug",
    jahrClass: "aktuellesJahrKontoauszug",
    customDefs: "customDefsKontoauszug",
    scriptId: "customJsKontoauszug",
    scriptFunction: "SVGonLoadKontoauszug",
  });

  // Lese die eingegebenen Daten aus den Input-Feldern
  const artikel = document.getElementById("artikelInput").value;
  const menge = getNumericValue("mengeInput");
  const einheit = document.getElementById("einheitInput").value;
  const einzelpreis = getNumericValue("einzelpreisInput");

  // Lese die eingegebenen Daten aus den Input-Feldern
  const artikel2 = document.getElementById("artikelInput2").value;
  const menge2 = parseFloat(document.getElementById("mengeInput2").value);
  const einheit2 = document.getElementById("einheitInput2").value;
  const einzelpreis2 = parseFloat(
    document.getElementById("einzelpreisInput2").value,
  );
  const angebotLieferzeit = document.getElementById(
    "angebotLieferzeitInput",
  ).value;

  const rabattInput = getNumericValue("rabattInput");
  const bezugskostenInput = getNumericValue("bezugskostenInput");
  const umsatzsteuerInput = getNumericValue("umsatzsteuerInput");
  const skontoInput = getNumericValue("skontoInput");
  const skontofristInput = getNumericValue("skontofristInput");
  let gesamtpreis1 = menge * einzelpreis;
  let gesamtpreis2 = menge2 * einzelpreis2;
  const bezugskostenArtInput = document.getElementById(
    "bezugskostenArtInput",
  ).value;


  const hatEinheitSpalte1 = !!document.getElementById("einheit1");

  if (menge && einzelpreis) {
    gesamtpreis1 = menge * einzelpreis;
    SafeDOM.setText("pos1", "1");
    SafeDOM.setText("artikel1", artikel);
    if (hatEinheitSpalte1) {
      SafeDOM.setText("menge1", FormatHelper.numberSpace(menge));
      SafeDOM.setText("einheit1", einheit);
    } else {
      SafeDOM.setText("menge1", FormatHelper.numberSpace(menge) + " " + einheit);
    }
    SafeDOM.setText("einzelpreis1", FormatHelper.currency(einzelpreis));
    SafeDOM.setText("gesamtpreis1", FormatHelper.currency(gesamtpreis1));
  } else {
    gesamtpreis1 = 0;
    SafeDOM.setText("pos1", "");
    SafeDOM.setText("artikel1", artikel);
    SafeDOM.setText("menge1", "");
    SafeDOM.setText("einheit1", "");
    SafeDOM.setText("einzelpreis1", "");
    SafeDOM.setText("gesamtpreis1", "");
  }


  const hatEinheitSpalte2 = !!document.getElementById("einheit2");

  if (menge2 && einzelpreis2) {
    gesamtpreis2 = menge2 * einzelpreis2;
    SafeDOM.setText("pos2", "2");
    SafeDOM.setText("artikel2", artikel2);
    if (hatEinheitSpalte2) {
      SafeDOM.setText("menge2", FormatHelper.numberSpace(menge2));
      SafeDOM.setText("einheit2", einheit2);
    } else {
      SafeDOM.setText(
        "menge2",
        FormatHelper.numberSpace(menge2) + " " + einheit2,
      );
    }
    SafeDOM.setText("einzelpreis2", FormatHelper.currency(einzelpreis2));
    SafeDOM.setText("gesamtpreis2", FormatHelper.currency(gesamtpreis2));
  } else {
    gesamtpreis2 = 0;
    SafeDOM.setText("pos2", "");
    SafeDOM.setText("artikel2", artikel2);
    SafeDOM.setText("menge2", "");
    SafeDOM.setText("einheit2", "");
    SafeDOM.setText("einzelpreis2", "");
    SafeDOM.setText("gesamtpreis2", "");
  }

  const artikel2Zeile = document.getElementById("artikel2Zeile");
  if (artikel2Zeile) {
    artikel2Zeile.style.display = menge2 && einzelpreis2 ? "" : "none";
  }

  let angebotLieferzeitSVG = document.getElementById("angebotLieferzeit");
  if (angebotLieferzeitSVG) {
    angebotLieferzeitSVG.textContent = angebotLieferzeit;
  }

  const elemSkontoSuffix = document.getElementById("skontoSuffix");
  if (elemSkontoSuffix) {
    if (zahlungszielRaw !== "" && skontoInput > 0) {
      elemSkontoSuffix.textContent = `, ${skontoInput}% Skonto`;
    } else {
      elemSkontoSuffix.textContent = "";
    }
  }

  const elemZahlungsziel = document.getElementById("zahlungsziel");
  if (elemZahlungsziel) {
    if (zahlungszielRaw === "") {
      SafeDOM.remove("zahlungszielSatz");
    } else if (zahlungszielInput === 0) {
      const satz = document.getElementById("zahlungszielSatz");
      if (satz)
        satz.querySelector("text").textContent = "Zahlung fällig sofort";
    } else {
      elemZahlungsziel.textContent = zahlungszielInput;
    }
  }

  const elemSkonto = document.getElementById("skonto");
  if (elemSkonto) {
    document.getElementById("skonto").textContent = skontoInput;
    if (skontoInput === "" || parseFloat(skontoInput) === 0) {
      // Falls 0 oder leer, das Element mit der ID "skontotext" entfernen
      const skontotextElement = document.getElementById("skontotext");
      if (skontotextElement) {
        skontotextElement.remove();
      }
    } else {
      document.getElementById("skonto").textContent = skontoInput;
      document.getElementById("skontofrist").textContent = skontofristInput;
    }
  } else {
  }

  const zwischensumme = gesamtpreis1 + gesamtpreis2;
  const rabattsumme = (zwischensumme * rabattInput) / 100;
  let nettowert;
  let umsatzsteuersumme;
  let gesamtRechnungsbetrag;

  SafeDOM.setText("zwischensumme", FormatHelper.currency(zwischensumme));
  const hatWarenwertBlock = !!document.getElementById(
    "warenwertUstRechnungsbetrag",
  );
  if (bezugskostenInput > 0) {
    SafeDOM.setText("bezugskosten", bezugskostenArtInput);
    SafeDOM.setText(
      "bezugskostenSumme",
      FormatHelper.currency(bezugskostenInput),
    );
  } else if (!hatWarenwertBlock) {
    if (document.getElementById("lieferbedingungInput")?.checked) {
      SafeDOM.setText("bezugskosten", "frei Haus");
    } else {
      SafeDOM.setText("bezugskosten", "");
    }
    SafeDOM.setText("bezugskostenSumme", "");
  } else {
    SafeDOM.setText("bezugskosten", bezugskostenArtInput);
    SafeDOM.setText(
      "bezugskostenSumme",
      FormatHelper.currency(bezugskostenInput),
    );
  }

  // Rabatt-Bereich
  if (rabattInput > 0) {
    SafeDOM.setText("rabatt", `- ${rabattInput} % Rabatt`);
    SafeDOM.setText("rabattsumme", FormatHelper.currency(rabattsumme));
    nettowert = zwischensumme - rabattsumme + bezugskostenInput;
  } else {
    SafeDOM.setText("rabatt", " ");
    SafeDOM.setText("rabattsumme", " ");
    nettowert = zwischensumme + bezugskostenInput;
  }

  // Nettowert
  SafeDOM.setText("nettowert", FormatHelper.currency(nettowert));

  // Umsatzsteuer
  if (umsatzsteuerInput > 0) {
    umsatzsteuersumme = (nettowert * umsatzsteuerInput) / 100;
    SafeDOM.setText("ust", `+ ${umsatzsteuerInput}`);
    SafeDOM.setText("ustsumme", FormatHelper.currency(umsatzsteuersumme));
    gesamtRechnungsbetrag = nettowert + umsatzsteuersumme;
  } else {
    umsatzsteuersumme = " "; // oder 0, je nach Logik
    SafeDOM.setText("ust", " ");
    SafeDOM.setText("ustsumme", " ");
    gesamtRechnungsbetrag = nettowert;
  }

  SafeDOM.setText(
    "rechnungsbetrag",
    FormatHelper.currency(gesamtRechnungsbetrag),
  );

  // Platz machen wenn keine Bezugskosten oder Rabatt
  const warenwertUstRechnungsbetrag = document.getElementById(
    "warenwertUstRechnungsbetrag",
  );
  const warenwertUstRechnungsbetrag_quer = document.getElementById(
    "warenwertUstRechnungsbetrag_quer",
  );
  const gBezugskosten = document.getElementById("gBezugskosten");

  if (warenwertUstRechnungsbetrag) {
    if (bezugskostenInput > 0) {
    } else {
      SafeDOM.setAttr(
        "warenwertUstRechnungsbetrag",
        "transform",
        "translate(0, -30)",
      );
      SafeDOM.remove("gBezugskosten");
    }

    if (rabattInput > 0) {
    } else {
      SafeDOM.setAttr(
        "warenwertUstRechnungsbetrag",
        "transform",
        "translate(0, -30)",
      );
      if (gBezugskosten) {
        gBezugskosten.setAttribute("transform", "translate(0, -30)");
      }
    }
  }

  const elemWarenwert = document.getElementById("warenwert");
  const elemZwischensumme = document.getElementById("zwischensumme");
  if (elemWarenwert && warenwertUstRechnungsbetrag) {
    if (bezugskostenInput > 0 || rabattInput > 0) {
    } else {
      elemWarenwert.remove();
      elemZwischensumme.remove();
      warenwertUstRechnungsbetrag.setAttribute(
        "transform",
        "translate(0, -60)",
      );
    }
  }

  if (warenwertUstRechnungsbetrag_quer) {
    if (bezugskostenInput > 0) {
      warenwertUstRechnungsbetrag_quer.setAttribute(
        "transform",
        "translate(0, 0)",
      );
    } else {
      warenwertUstRechnungsbetrag_quer.setAttribute(
        "transform",
        "translate(200, 0)",
      );
      SafeDOM.remove("gBezugskosten");
    }
  }

  const inputLieferbedingung = document.getElementById("lieferbedingungInput");

  const elemBezugskostenBedingung = document.getElementById(
    "bezugskostenBedingung",
  );
  const elemBezugskostenBedingungZeile = document.getElementById(
    "bezugskostenBedingungZeile",
  );
  if (elemBezugskostenBedingung) {
    if (inputLieferbedingung && inputLieferbedingung.checked) {
      // Ohne Bezugskosten liefert der Verkäufer frei Haus, sonst ab Werk.
      elemBezugskostenBedingung.textContent =
        bezugskostenInput > 0 ? "ab Werk" : "frei Haus";
    } else {
      elemBezugskostenBedingung.textContent = "";
    }
    if (elemBezugskostenBedingungZeile) {
      elemBezugskostenBedingungZeile.style.display =
        inputLieferbedingung && inputLieferbedingung.checked ? "" : "none";
    }
  }

  const inputEigentumsvorbehalt = document.getElementById(
    "eigentumsvorbehaltInput",
  );
  const eigentumsvorbehalt = document.getElementById("Eigentumsvorbehalt");
  if (eigentumsvorbehalt) {
    if (inputEigentumsvorbehalt && inputEigentumsvorbehalt.checked) {
      // Eigentumsvorbehalt bleibt sichtbar
    } else {
      eigentumsvorbehalt.remove();
    }
  }


  const kontoauszugNummer = document.getElementById(
    "kontoauszugNummerInput",
  ).value;
  SafeDOM.setText("kontoauszugNummer", kontoauszugNummer);

  // Vorgang 1
  const kontoauszugVorgang1 = document.getElementById(
    "kontoauszugVorgang1Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang1", kontoauszugVorgang1);

  const wert1Input = document.getElementById(
    "kontoauszugWertstellung1Input",
  ).value;
  const wert1 = wert1Input ? parseFloat(wert1Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung1",
    wert1 !== 0 ? FormatHelper.currencyWithSign(wert1) : "",
  );

  // Vorgang 2
  const kontoauszugVorgang2 = document.getElementById(
    "kontoauszugVorgang2Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang2", kontoauszugVorgang2);

  const wert2Input = document.getElementById(
    "kontoauszugWertstellung2Input",
  ).value;
  const wert2 = wert2Input !== "" ? parseFloat(wert2Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung2",
    wert2 !== 0 ? FormatHelper.currencyWithSign(wert2) : "",
  );

  // Vorgang 3
  const kontoauszugVorgang3 = document.getElementById(
    "kontoauszugVorgang3Input",
  ).value;
  SafeDOM.setText("kontoauszugVorgang3", kontoauszugVorgang3);

  const wert3Input = document.getElementById(
    "kontoauszugWertstellung3Input",
  ).value;
  const wert3 = wert3Input ? parseFloat(wert3Input) : 0;
  SafeDOM.setText(
    "kontoauszugWertstellung3",
    wert3 !== 0 ? FormatHelper.currencyWithSign(wert3) : "",
  );

  // Alter Kontostand
  const kontostandAltInput = document.getElementById(
    "kontoauszugKontostand_altInput",
  ).value;
  const kontostandAlt = kontostandAltInput ? parseFloat(kontostandAltInput) : 0;
  SafeDOM.setText(
    "kontoauszugKontostand_alt",
    kontostandAlt !== 0 ? FormatHelper.currencyWithSign(kontostandAlt) : "",
  );

  const kontostandNeu = kontostandAlt + wert1 + wert2 + wert3;
  SafeDOM.setText(
    "kontoauszugKontostand_neu",
    FormatHelper.currencyWithSign(kontostandNeu),
  );

  /**
    * Removes an element by ID if it exists.
    *
    * @param {string} elementId DOM element ID.
    * @returns {void}
    */
  function removeIfExists(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.parentNode.removeChild(element);
    }
  }

  if (wert1 === 0 && kontoauszugVorgang1.trim() === "") {
    removeIfExists("kontoauszugDatum1");
  }

  if (wert2 === 0 && kontoauszugVorgang2.trim() === "") {
    removeIfExists("kontoauszugDatum2");
  }

  if (wert3 === 0 && kontoauszugVorgang3.trim() === "") {
    removeIfExists("kontoauszugDatum3");
  }
  // The text/subject inputs no longer exist: the placeholder text is embedded directly
  const emailTextInput = document.getElementById("emailInputText");
  if (emailTextInput) SafeDOM.setText("emailTextMessage", emailTextInput.value);

  const emailSubjectInput = document.getElementById("emailSubjectInput");
  if (emailSubjectInput)
    SafeDOM.setText("emailSubject", emailSubjectInput.value);

  loadCompanyData();
  loadSupplierData();
  loadKontoauszugData();
  loadEmailData();
  loadCompanyDataforEmail();
}

 /**
  * Applies the `quittung` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function quittungApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("quittung", validationUeberspringen);
}

 /**
  * Applies the `kassenbon` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function kassenbonApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("kassenbon", validationUeberspringen);
}

 /**
  * Applies the `lohnjournal` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function journalApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("lohnjournal", validationUeberspringen);
}

 /**
  * Applies the `anlagenkarte` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function anlagenkarteApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("anlagenkarte", validationUeberspringen);
}

 /**
  * Applies the `wertpapiere` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function wertpapiereApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("wertpapiere", validationUeberspringen);
}

/**
 * Applies the `immobilien` template and renders its SVG.
 *
 * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
 * @returns {Promise<void>}
 */
async function immobilienApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("immobilien", validationUeberspringen);
}

 /**
  * Applies the `bescheid` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function bescheidApplySVGholen(validationUeberspringen = false) {
  await applyBelegWithSVG("bescheid", validationUeberspringen);
}

// ============================================================================
// ============================================================================
const INSOLVENZ_VERWALTER_BRANCHE = "Insolvenzverwaltung";

 /**
  * Returns candidate companies that can serve as insolvency administrators.
  *
  * @returns {Array<Object>} Matching companies.
  */
function insolvenzVerwalterKandidaten() {
  return (yamlData || []).filter(
    (c) =>
      (c.unternehmen?.branche || "").trim() === INSOLVENZ_VERWALTER_BRANCHE &&
      c.unternehmen?.name,
  );
}

 // Debtor: all companies from the YAML, including the model company
 /**
  * Returns debtor candidate companies (including all YAML companies except
  * the current user company).
  *
  * @returns {Array<Object>} Matching companies.
  */
function insolvenzSchuldnerKandidaten() {
  const myCompany = getMyCompany();
  return (yamlData || []).filter(
    (c) => c.unternehmen?.name && c.unternehmen.name.trim() !== myCompany,
  );
}

 /**
  * Populates insolvency dropdowns and selects default/random values.
  *
  * @returns {void}
  */
function insolvenzOptionenBefuellen() {
  if (!Array.isArray(yamlData) || yamlData.length === 0) return;
  const schuldnerSel = document.getElementById("datenInsolvenzSchuldner");
  const verwalterSel = document.getElementById("datenInsolvenzVerwalter");
  if (!schuldnerSel || !verwalterSel) return;

  const schuldner = insolvenzSchuldnerKandidaten();
  // Wie in den anderen Beleg-Dropdowns: nach Branche (dann Name) sortiert
  schuldner.sort((a, b) => {
    const bA = a.unternehmen?.branche || "",
      bB = b.unternehmen?.branche || "";
    return bA !== bB
      ? bA.localeCompare(bB)
      : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  const verwalter = insolvenzVerwalterKandidaten();

  /** Befüllt ein Auswahlfeld mit den übergebenen Unternehmen und erhält die aktuelle Auswahl. */
  const baue = (sel, liste) => {
    const aktuell = sel.value;
    sel.innerHTML = "";
    const leer = document.createElement("option");
    leer.value = "";
    leer.text = "— bitte auswählen —";
    leer.disabled = true;
    sel.appendChild(leer);
    liste.forEach((c) => {
      const o = document.createElement("option");
      o.value = c.unternehmen.name;
      o.text = c.unternehmen.branche
        ? `${c.unternehmen.branche} – ${c.unternehmen.name} ${c.unternehmen.rechtsform || ""}`.trim()
        : c.unternehmen.name;
      sel.appendChild(o);
    });
    if (aktuell && Array.from(sel.options).some((o) => o.value === aktuell))
      sel.value = aktuell;
  };

  if (schuldnerSel.options.length !== schuldner.length + 1)
    baue(schuldnerSel, schuldner);
  if (verwalterSel.options.length !== verwalter.length + 1)
    baue(verwalterSel, verwalter);

  /** Wählt zufällig ein Unternehmen aus, wenn noch keine gültige Auswahl vorliegt. */
  const zufallsAuswahl = (sel, liste) => {
    if (sel.value && Array.from(sel.options).some((o) => o.value === sel.value))
      return;
    if (liste.length === 0) {
      sel.value = "";
      return;
    }
    sel.value =
      liste[Math.floor(Math.random() * liste.length)].unternehmen.name;
  };
  zufallsAuswahl(schuldnerSel, schuldner);
  zufallsAuswahl(verwalterSel, verwalter);

  // gespeicherte Modellunternehmen (myCompany).
  const modellSel = document.getElementById("datenInsolvenzModellunternehmen");
  if (modellSel) {
    const modell = (yamlData || []).filter(
      (c) =>
        (c.unternehmen?.branche || "").trim() === "Modellunternehmen" &&
        c.unternehmen?.name,
    );
    modell.sort((a, b) => {
      const bA = a.unternehmen?.branche || "",
        bB = b.unternehmen?.branche || "";
      return bA !== bB
        ? bA.localeCompare(bB)
        : (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
    });
    if (modellSel.options.length !== modell.length + 1) baue(modellSel, modell);
    if (
      !modellSel.value ||
      !Array.from(modellSel.options).some((o) => o.value === modellSel.value)
    ) {
      const myCompany = getMyCompany();
      const match = myCompany
        ? Array.from(modellSel.options).find((o) => o.value === myCompany)
        : null;
      modellSel.value = match
        ? match.value
        : modell.length > 0
          ? modell[0].unternehmen.name
          : "";
    }
  }
}

// Deutsche TT.MM.JJJJ-Daten: n Tage weiterrechnen (nur volle Jahresangabe)
 /**
  * Adds a number of days to a German date string.
  *
  * @param {string} text Date string in `TT.MM.JJJJ` format.
  * @param {number} tage Number of days to add.
  * @returns {string} Formatted date string (`TT.MM.JJJJ`) or empty string.
  */
function insolvenzDatumPlusTage(text, tage) {
  const m = String(text || "")
    .trim()
    .match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return "";
  const d = new Date(
    parseInt(m[3], 10),
    parseInt(m[2], 10) - 1,
    parseInt(m[1], 10),
  );
  d.setDate(d.getDate() + tage);
  /** Formatiert eine Zahl zweistellig mit führender Null. */
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

 /**
  * Parses a monetary amount from German notation.
  *
  * @param {string} text Raw amount text (may include `€`, spaces, `.` thousand separators and `,` decimals).
  * @returns {number|null} Parsed positive number, or null when invalid.
  */
function insolvenzParseBetrag(text) {
  const t = String(text || "")
    .replace(/€/g, "")
    .replace(/\s+/g, "");
  if (!t) return null;
  const n = Number(t.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// existieren nur in der jeweiligen SVG; fehlende Elemente werden von
// svgText ignoriert.
 /**
  * Applies insolvency form and SVG fields based on current dropdown values.
  *
  * @returns {void}
  */
function insolvenzDatenAnwenden() {
  const schuldnerSel = document.getElementById("datenInsolvenzSchuldner");
  const verwalterSel = document.getElementById("datenInsolvenzVerwalter");
  if (!schuldnerSel || !verwalterSel) return;

  insolvenzOptionenBefuellen();

  const schuldner = (yamlData || []).find(
    (c) => c.unternehmen?.name === schuldnerSel.value,
  );
  const verwalter = (yamlData || []).find(
    (c) => c.unternehmen?.name === verwalterSel.value,
  );

  /** Schreibt einen Text in ein SVG-Element, falls es existiert. */
  const svgText = (id, wert) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(wert ?? "");
  };
  /** Befüllt ein Eingabefeld mit einem Standardwert, wenn es noch leer ist. */
  const setzeDefault = (id, wert) => {
    const el = document.getElementById(id);
    if (el && !(el.value || "").trim()) el.value = wert;
  };
  const naechsterSchritt = [0, 15, 30, 45];
  /** Liefert eine zufällige Vormittagsuhrzeit (volle Stunde plus Viertelstunde). */
  const zufallsUhrzeitVormittags = () => {
    const stunde = 8 + Math.floor(Math.random() * 4);
    const minute = naechsterSchritt[Math.floor(Math.random() * 4)];
    /** Formatiert eine Zahl zweistellig mit führender Null. */
    const p = (n) => String(n).padStart(2, "0");
    return `${p(stunde)}.${p(minute)}`;
  };

  if (schuldner) {
    const u = schuldner.unternehmen;
    setzeDefault(
      "insolvenzOeffnungDateInput",
      (() => {
        const d = new Date();
        /** Formatiert eine Zahl zweistellig mit führender Null. */
        const p = (n) => String(n).padStart(2, "0");
        return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
      })(),
    );
  }
  const datumText = (
    document.getElementById("insolvenzOeffnungDateInput")?.value || ""
  ).trim();
  setzeDefault("insolvenzFristInput", insolvenzDatumPlusTage(datumText, 42));

  const datum = datumText || "TT.MM.JJJJ";
  const zeit = zufallsUhrzeitVormittags();
  const grund =
    document.getElementById("insolvenzGrundInput")?.value ||
    "Zahlungsunfähigkeit und Überschuldung";
  // Ort des Registergerichts = Ort der Schuldner/-in
  const gericht = schuldner?.unternehmen?.adresse?.ort
    ? "Amtsgericht " + schuldner.unternehmen.adresse.ort
    : "Amtsgericht ###";
  const frist =
    (document.getElementById("insolvenzFristInput")?.value || "").trim() ||
    "TT.MM.JJJJ";

  if (schuldner) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    svgText(
      "insolvenzSchuldnerZeile1",
      `${firma}, ${u.adresse?.strasse || ""},`,
    );
    svgText(
      "insolvenzSchuldnerZeile2",
      `${u.adresse?.plz || ""} ${u.adresse?.ort || ""},`,
    );
    svgText("insolvenzSchuldnerInhaber", u.inhaber ? ` ${u.inhaber}` : "");
  }
  svgText("insolvenzRegistergericht", gericht);
  svgText("insolvenzGrund", grund);
  svgText("insolvenzOeffnungDatum", datum);
  svgText("insolvenzOeffnungZeit", zeit);
  svgText("insolvenzFrist", frist);

  if (verwalter) {
    const v = verwalter.unternehmen;
    svgText("insolvenzVerwalterName", v.name || "");
    svgText(
      "insolvenzVerwalterAdresse",
      `${v.adresse?.strasse || ""}, ${v.adresse?.plz || ""} ${v.adresse?.ort || ""}`.replace(
        /^,\s*/,
        "",
      ),
    );
    svgText("insolvenzVerwalterTelefon", v.kontakt?.telefon || "");
    svgText("insolvenzVerwalterTelefax", v.kontakt?.telefax || "");
    svgText("insolvenzVerwalterEmail", v.kontakt?.email || "");
  }

  // IDs existieren nur in den jeweiligen Vorlagen (svgText ignoriert
  // fehlende Elemente).
  const gewaehlteVorlage =
    document.getElementById("svgDropdownInsolvenz")?.value || "";
  const vorlage2Aktiv = gewaehlteVorlage.endsWith("insolvenz2.svg");
  const vorlage3Aktiv = gewaehlteVorlage.endsWith("insolvenz3.svg");
  const vorlageSchreibenAktiv = vorlage2Aktiv || vorlage3Aktiv;
  const forderungSektion = document.getElementById("insolvenzForderungSektion");
  if (forderungSektion) {
    forderungSektion.classList.toggle("hidden", !vorlageSchreibenAktiv);
  }
  /** Blendet ein Element ein oder aus. */
  const setzeSichtbar = (id, sichtbar) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", !sichtbar);
  };
  setzeSichtbar("insolvenzEroeffnungDetails", !vorlageSchreibenAktiv);
  setzeSichtbar("insolvenzEroeffnungHinweis", !vorlageSchreibenAktiv);
  const titel = document.getElementById("insolvenzEroeffnungTitel");
  if (titel)
    titel.textContent = vorlageSchreibenAktiv
      ? "Insolvenzverwalter"
      : "Eröffnungsbeschluss";
  setzeSichtbar("insolvenzVerwalterLabel", !vorlageSchreibenAktiv);
  setzeSichtbar("insolvenzQuoteGruppe", !vorlage3Aktiv);
  const forderungTitel = document.getElementById("insolvenzForderungTitel");
  if (forderungTitel)
    forderungTitel.textContent = vorlage3Aktiv
      ? "Forderung"
      : "Zweifelhafte Forderung";

  if (schuldner && vorlage2Aktiv) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    const gerichtOrt = u.adresse?.ort || "###";
    const azBuchstaben = ["BT", "IN", "O", "IK"];
    /** Liefert eine ganzzahlige Zufallszahl zwischen min und max (inklusive). */
    const zufallsInt = (min, max) =>
      min + Math.floor(Math.random() * (max - min + 1));
    const az = `${zufallsInt(50, 899)} ${
      azBuchstaben[zufallsInt(0, azBuchstaben.length - 1)]
    } ${zufallsInt(100, 499)}/${zufallsInt(1, 29)}`;
    const betragInput = document.getElementById(
      "insolvenzForderungBetragInput",
    );
    /** Formatiert einen Betrag mit zwei Nachkommastellen in deutscher Schreibweise. */
    const formatBetrag = (n) =>
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    const betragEingabe = insolvenzParseBetrag(betragInput?.value);
    const betrag = betragEingabe
      ? formatBetrag(Math.min(betragEingabe, 999999))
      : `${zufallsInt(5000, 35000).toLocaleString("de-DE")},${String(zufallsInt(0, 99)).padStart(2, "0")}`;
    const quoteInput = document.getElementById("insolvenzQuoteInput");
    let quote = parseFloat((quoteInput?.value || "").replace(",", "."));
    if (!Number.isFinite(quote) || quote <= 0) quote = 20;
    quote = Math.max(1, Math.min(100, Math.round(quote * 10) / 10));
    const quoteText = quote % 1 === 0 ? String(quote) : quote.toFixed(1);
    if (quoteInput) quoteInput.value = quoteText.replace(".", ",");

    svgText("insolvenzBoxZeile1", `${az}. Im Insolvenzverfahren über`);
    svgText("insolvenzBoxZeile2", `das Vermögen der Firma ${firma},`);
    svgText(
      "insolvenzBoxZeile3",
      `${u.adresse?.strasse || ""}, ${u.adresse?.plz || ""} ${gerichtOrt}, findet mit`,
    );
    svgText("insolvenzBoxGericht", gerichtOrt);
    svgText("insolvenzForderungZeile2", `${firma} beträgt ${betrag} €. Eine`);
    svgText(
      "insolvenzForderungZeile3",
      `Insolvenzquote von ${quote} % wurde ermittelt. Die`,
    );
  }

  if (schuldner && vorlage3Aktiv) {
    const u = schuldner.unternehmen;
    const firma = `${u.name}${u.rechtsform ? " " + u.rechtsform : ""}`.trim();
    const betragInput = document.getElementById(
      "insolvenzForderungBetragInput",
    );
    /** Formatiert einen Betrag mit zwei Nachkommastellen in deutscher Schreibweise. */
    const formatBetrag = (n) =>
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    /** Liefert eine ganzzahlige Zufallszahl zwischen min und max (inklusive). */
    const zufallsInt = (min, max) =>
      min + Math.floor(Math.random() * (max - min + 1));
    const betragEingabe = insolvenzParseBetrag(betragInput?.value);
    const betrag = betragEingabe
      ? formatBetrag(Math.min(betragEingabe, 999999))
      : `${zufallsInt(5000, 35000).toLocaleString("de-DE")},${String(zufallsInt(0, 99)).padStart(2, "0")}`;

    svgText("insolvenzAbweisungZeile2", `der Firma ${firma},`);
    svgText("insolvenzAbweisungZeile3", "wurde abgewiesen.");
    svgText("insolvenzAbweisungForderung", `${firma} beträgt ${betrag} €.`);
  }
  if (verwalter) {
    // Zusatz in einer eigenen Zeile unter dem Namen zeigt.
    const name2 = (verwalter.unternehmen?.name || "").replace(
      /^Rechtsanwalt\s+/i,
      "",
    );
    svgText("insolvenzVerwalterName2", name2);
    const initialien = name2
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((wort) => `${wort[0].toUpperCase()}.`)
      .join(" ");
    svgText("insolvenzVerwalterInitialien", initialien);
  }
}

 /**
  * Applies the `insolvenz` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function insolvenzApplySVGholen(validationUeberspringen = false) {
  // damit Sammlung/URL-Parameter die Werte wie bei den anderen Belegen
  insolvenzOptionenBefuellen();
  await applyBelegWithSVG("insolvenz", validationUeberspringen);
}
window.insolvenzApplySVGholen = insolvenzApplySVGholen;

 /**
  * Applies the `mahnung` template and renders its SVG.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
async function mahnungApplySVGholen(validationUeberspringen = false) {
  const absender = document.getElementById("datenMahnung");
  if (absender && !absender.value) {
    const meine = getMyCompany();
    const kandidat =
      yamlData.find((item) => item.unternehmen.name === meine) ||
      yamlData.find(
        (item) => item.unternehmen.branche?.trim() === "Modellunternehmen",
      ) ||
      yamlData.find((item) => item.unternehmen.name);
    if (kandidat) absender.value = kandidat.unternehmen.name;
  }
  const empfaenger = document.getElementById("datenMahnungEmpfaenger");
  if (empfaenger && !empfaenger.value) {
    const absenderName = document.getElementById("datenMahnung")?.value;
    const kandidat = yamlData.find(
      (item) => item.unternehmen.name && item.unternehmen.name !== absenderName,
    );
    if (kandidat) empfaenger.value = kandidat.unternehmen.name;
  }
  await applyBelegWithSVG("mahnung", validationUeberspringen);
}

// ============================================================================
// ============================================================================
let belegStartErstellungLaeuft = false;

 /**
  * Automatically builds all relevant receipts (including SVG/templates).
  *
  * @returns {Promise<void>}
  */
async function alleBelegeAutomatischErstellen() {
  if (belegStartErstellungLaeuft) return;
  belegStartErstellungLaeuft = true;
  const still = true;

  try {
    await applySVGholen(still);
  } catch (err) {
    console.warn("Startaufbau Rechnung/Kontoauszug/Mail fehlgeschlagen:", err);
  }

  // darf die restlichen nicht mehr abbrechen.
  const jobs = [
    ["Quittung", () => quittungApplySVGholen(still)],
    ["Kassenbon", () => kassenbonApplySVGholen(still)],
    ["Bescheid", () => bescheidApplySVGholen(still)],
    ["Mahnung", () => mahnungApplySVGholen(still)],
    ["Anlagenkarte", () => anlagenkarteApplySVGholen(still)],
    ["Immobilien", () => immobilienApplySVGholen(still)],
    ["Wertpapiere", () => wertpapiereApplySVGholen(still)],
    ["Insolvenz", () => insolvenzApplySVGholen(still)],
    ["Lohnjournal", () => journalApplySVGholen(still)],
    ["Lohnabrechnung", () => lohnabrechnungApplySVGholen(still)],
  ];
  for (const [name, job] of jobs) {
    try {
      await job();
    } catch (err) {
      console.warn(`Startaufbau ${name} fehlgeschlagen:`, err);
    }
  }
  window._belegeInitialisiert = true;
  try {
    document.dispatchEvent(new Event("belegeInitialisiert"));
  } catch (e) {}
}

// ============================================================================
// SPEZIALFUNKTIONEN
// ============================================================================
 /**
  * Converts a number into German words.
  *
  * @param {number|string} zahl Input number.
  * @returns {string} German text representation.
  */
function zahlwort(zahl) {
  const sonderzahlen = [];
  sonderzahlen[11] = "elf";
  sonderzahlen[12] = "zwölf";
  sonderzahlen[16] = "sechzehn";
  sonderzahlen[17] = "siebzehn";

  const zahlen = [];
  zahlen[1] = "ein";
  zahlen[2] = "zwei";
  zahlen[3] = "drei";
  zahlen[4] = "vier";
  zahlen[5] = "fünf";
  zahlen[6] = "sechs";
  zahlen[7] = "sieben";
  zahlen[8] = "acht";
  zahlen[9] = "neun";
  zahlen[10] = "zehn";
  zahlen[20] = "zwanzig";
  zahlen[30] = "dreißig";
  zahlen[40] = "vierzig";
  zahlen[50] = "fünfzig";
  zahlen[60] = "sechzig";
  zahlen[70] = "siebzig";
  zahlen[80] = "achtzig";
  zahlen[90] = "neunzig";

  const einheiten = ["", "tausend", "Million", "Milliarde", "Billion"];
  let trennschritte = 1000;
  let zahlinworten = "";
  let zahlenblock = 0;
  let einer = 0;
  let zehn = 0;
  let hunderter = 0;
  let einheitenendung = "";

  if (zahl === 0) zahlinworten = "null";
  for (let i = 0; i < Math.ceil(zahl.toString().length / 3); i++) {
    if (i > einheiten.length - 1) return "Zahl nicht unterstützt";
    if (i === 0) zahlenblock = zahl % trennschritte;
    else
      zahlenblock =
        ((zahl % trennschritte) - (zahl % (trennschritte / 1000))) /
        (trennschritte / 1000);
    einer = zahlenblock % 10;
    zehn = zahlenblock % 100;
    hunderter = (zahlenblock - (zahlenblock % 100)) / 100;
    einheitenendung = einheiten[i].slice(-1);

    if (zahlenblock > 0) {
      if (zahlenblock > 1 && einheitenendung === "n")
        zahlinworten = " " + einheiten[i] + "en " + zahlinworten;
      else if (zahlenblock > 1 && einheitenendung === "e")
        zahlinworten = " " + einheiten[i] + "n " + zahlinworten;
      else if (zahlenblock > 0 && i === 1)
        zahlinworten = einheiten[i] + zahlinworten;
      else zahlinworten = " " + einheiten[i] + " " + zahlinworten;
    }

    if (zehn > 0) {
      if (zehn === 1 && i === 0) zahlinworten = "eins" + zahlinworten;
      else if (zehn === 1 && i === 1) zahlinworten = "ein" + zahlinworten;
      else if (zehn === 1 && i > 1) zahlinworten = "eine" + zahlinworten;
      else if (sonderzahlen[zehn])
        zahlinworten = sonderzahlen[zehn] + zahlinworten;
      else {
        if (zehn > 9) zahlinworten = zahlen[zehn - einer] + zahlinworten;
        if (zehn > 20 && einer > 0) zahlinworten = "und" + zahlinworten;
        if (einer > 0) zahlinworten = zahlen[einer] + zahlinworten;
      }
    }

    if (hunderter > 0)
      zahlinworten = zahlen[hunderter] + "hundert" + zahlinworten;

    trennschritte *= 1000;
  }
  return zahlinworten.trim();
}

// ============================================================================
// UI-FUNKTIONEN
// ============================================================================
 /**
  * Updates SVG element fill colors and related UI based on the color picker.
  *
  * @returns {void}
  */
function updateColors() {
  let colorPicker = document.getElementById("colorPicker");
  let colorElements = document.querySelectorAll("#rechnung1Container .colorSVG");
  let textColorliefererInformationen2 = document.getElementById(
    "liefererInformationen2",
  );
  if (textColorliefererInformationen2 !== null) {
    textColorliefererInformationen2.setAttribute("fill", colorPicker.value);
  } else {
  }
  // Update the color of SVG elements and other elements with the color picker value
  colorElements.forEach(function (element) {
    if (element instanceof SVGElement) {
      element.setAttribute("fill", colorPicker.value);
    } else {
      element.style.backgroundColor = colorPicker.value;
    }
  });
  document
    .querySelectorAll("#rechnung1Container .colorSVGStroke")
    .forEach(function (element) {
      element.setAttribute("stroke", colorPicker.value);
    });
  adjustTextColor();
}

document.addEventListener("DOMContentLoaded", function () {
  let colorPicker = document.getElementById("colorPicker");
  colorPicker.addEventListener("input", updateColors);
});

// ============================================================================
// SVG/TEMPLATE-VERWALTUNG
// ============================================================================
 /**
  * Applies the currently selected SVG/HTML template and then updates order
  * data.
  *
  * @param {boolean} [validationUeberspringen=false] When true, skip input validation.
  * @returns {Promise<void>}
  */
function applySVGholen(validationUeberspringen = false) {
  return applySVG().then(() => {
    applyOrderData(validationUeberspringen);
    adjustTextColor();
  });
}
