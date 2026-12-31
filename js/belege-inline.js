/**
 * @file Ergänzende Inline-Funktionen für den Belege-Generator (belege.html): Initialisierung und Berechnungen zu Steuersätzen und Formularfeldern.
 */
// Standard-Steuersätze in die Formularfelder eintragen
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

// Formularfelder aus URL-Parametern vorbelegen
document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);

  for (const [key, value] of params) {
    const field = document.getElementById(key + "Input");
    if (field) {
      field.value = decodeURIComponent(value).replace(/<[^>]*>/g, "");
    }
  }

  // Beleg automatisch erzeugen.
  if (typeof applyOrderData === "function") {
    setTimeout(() => applyOrderData(), 500);
  }
});

/** Blendet die Bescheid-Felder passend zur gewählten Vorlage ein oder aus. */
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

  // Berechnete (jährliche) Frist live im Formular anzeigen.
/** Zeigt die berechnete Kfz-Steuer-Frist im Formular an (ggf. mit Folgejahr). */
function bescheidKfzFristAnzeige() {
  const anzeige = document.getElementById("bescheidFristAnzeige");
  if (!anzeige) return;
  // Frist ohne Jahr anzeigen, wenn das Jahrfeld leer oder die Zulassung ohne
  // Jahr ist; „Skript verwenden“ druckt immer ein Jahr, „20..“ bleibt Platzhalter.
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
    // Vorlage sofort auf den gewählten Typ umschalten.
    if (typeof bescheidApplySVGholen === "function") {
      bescheidApplySVGholen(true);
    }
  });

// Zulassungsdatum: Fristanzeige live mitberechnen.
document
  .getElementById("bescheidZulassungInput")
  .addEventListener("input", bescheidKfzFristAnzeige);

// Jahresfeld: Benutzereingaben (auch Leeren) haben Vorrang vor der automatischen Jahresfüllung.
const jahrBescheidFeld = document.getElementById("jahrBescheid");
if (jahrBescheidFeld) {
  jahrBescheidFeld.addEventListener("input", () => {
    jahrBescheidFeld.dataset.kfzUser = "1";
    delete jahrBescheidFeld.dataset.kfzAuto;
    bescheidKfzFristAnzeige();
  });
}

  // Immobilien: "Kaufvertrag" blendet USt und Notarkosten aus und zeigt
  // Grundstücksart sowie die Kaufpreisfelder ein.
(function () {
  const vorlage = document.getElementById("svgDropdownImmobilien");
  const grundstueckArt = document.getElementById(
    "immobilienGrundstueckArtInput",
  );
  if (!vorlage) return;

  /** Passt Felder und SVG-Vorschau der Immobilien-Vorlage an. */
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
  if (typeof immobilienFelderAnpassen === "function") {
    immobilienFelderAnpassen();
  }
})();

  // Kassenbon: Artikel 2 und 3 nur bei Classic/eBon, nicht bei Taxi.
const kassenbonDropdown = document.getElementById("svgDropdownKassenbon");
  // Umsatzsteuer-Auswahlfelder aus den zentralen Sätzen in utils.js befüllen.
/** Befüllt die Umsatzsteuer-Auswahlfelder des Kassenbons mit den zentralen Steuersätzen. */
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
  /** Blendet Artikel 2 und 3 bei der Taxi-Vorlage aus. */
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

  // „Skript verwenden“: aktuelles Jahr in das Jahresfeld schreiben.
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

  // Insolvenzfrist automatisch aus dem Öffnungsdatum (+42 Tage) vorschlagen, solange leer.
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

  // Vorlage aus URL, Standardwerte und Fristanzeige beim Laden initialisieren.
window.addEventListener("load", function () {
  // Bescheidtyp aus der URL übernehmen, falls gültig.
  const art = new URLSearchParams(window.location.search).get("art");
  const dropdown = document.getElementById("svgDropdownBescheid");
  if (art && Array.from(dropdown.options).some((o) => o.value === art)) {
    dropdown.value = art;
  }
  updateFields();
  // Zulassungsdatum: heute als Standard (TT.MM.YYYY), nur wenn leer.
  const zulassungInput = document.getElementById("bescheidZulassungInput");
  if (zulassungInput && !zulassungInput.value.trim()) {
    const heute = new Date();
    /** Formatiert eine Zahl zweistellig mit führender Null. */
    const p = (n) => String(n).padStart(2, "0");
    zulassungInput.value = `${p(heute.getDate())}.${p(
      heute.getMonth() + 1,
    )}.${heute.getFullYear()}`;
  }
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

  // Zinssatz-Einstellungen und Infobanner der Mahnung.
(function () {
  const bannerWert = document.getElementById("mahnungBasiszinsBannerWert");
  const bannerSeit = document.getElementById("mahnungBasiszinsBannerSeit");
  const bannerB2b = document.getElementById("mahnungB2bBannerWert");
  const zinssatzInput = document.getElementById("mahnungZinssatzInput");

  // Zinssatz für Banner und Anzeige im deutschen Format (z. B. 2,02).
  /** Formatiert einen Zinssatz mit zwei Dezimalstellen im deutschen Format. */
  const mahnungZinsText = (x) =>
    Number(x).toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  /** Aktualisiert die Anzeige von Basiszinssatz und Verzugszinssatz im Mahnungsformular. */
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

  // Standardschaltfläche: Zinssatzfeld wieder auf Basiszinssatz + 9 Prozentpunkte setzen.
  document
    .getElementById("mahnungZinssatzStandard")
    .addEventListener("click", function () {
      if (typeof verzugszinsSatz === "function") {
        zinssatzInput.value = verzugszinsSatz("unternehmen");
      }
      if (typeof mahnungApplySVGholen === "function") mahnungApplySVGholen();
    });

  // Vorlagenwechsel: Mahnung sofort mit der neu gewählten Vorlage aufbauen.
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
    // Zinssatzfeld auf den gültigen Wert setzen.
    if (zinssatzInput && typeof verzugszinsSatz === "function") {
      zinssatzInput.value = verzugszinsSatz("unternehmen");
    }
    // Datumsfelder vorbelegen: Rechnungsdatum 45 Tage zurück, Fälligkeit 30 Tage zurück.
    const heute = new Date();
    /** Formatiert ein Datum als ISO-String (JJJJ-MM-TT). */
    const iso = (d) => {
      /** Formatiert eine Zahl zweistellig mit führender Null. */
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

    // Briefdatum (Tag und Monat) auf heute setzen.
    /** Formatiert Tag oder Monat zweistellig mit führender Null. */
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

    // Briefjahr mit dem aktuellen Jahr vorbelegen, falls leer.
    const jahrInput = document.getElementById("jahrMahnung");
    if (jahrInput && !jahrInput.value) {
      jahrInput.value = String(new Date().getFullYear());
      // Bereits ohne Jahr gerenderten Beleg neu aufbauen.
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

// Standardmäßig geöffneten Reiter aktivieren.
document.getElementById("defaultOpen").click();

/** Wählt das gespeicherte Modellunternehmen in allen passenden Dropdowns aus. */
function autoSelectMyCompany() {
  const myCompanyName = localStorage.getItem("myCompany");

  if (!myCompanyName) return;

  // Alle Unternehmens-Dropdowns durchsuchen.
  const dropdowns = document.querySelectorAll("select.meinUnternehmen");

  dropdowns.forEach((dropdown) => {
    // Passende Option suchen.
    const options = Array.from(dropdown.options);
    const matchingOption = options.find((opt) => opt.value === myCompanyName);

    if (matchingOption) {
      dropdown.value = myCompanyName;

      // Change-Event auslösen, damit andere Skripte reagieren.
      const event = new Event("change", { bubbles: true });
      dropdown.dispatchEvent(event);

      console.log(`"${myCompanyName}" automatisch in Dropdown ausgewählt`);
    }
  });
}

/** Wählt das gespeicherte Modellunternehmen nur in leeren Dropdowns vor. */
function autoSelectMyCompanyOnlyIfNeeded() {
  const company = localStorage.getItem("myCompany");
  if (!company) return;

  document.querySelectorAll("select.meinUnternehmen").forEach((select) => {
  // Nur setzen, wenn das Feld leer oder ein Platzhalter ist.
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

  // Sobald die Unternehmensdaten geladen sind ('yamlDataLoaded'), Auswahl anwenden.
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
