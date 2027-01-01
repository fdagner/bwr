"use strict";
// ============================================================================
// ============================================================================

const BELEG_APPLY_CONFIG = {
  quittung: {
    svgDropdown: "svgDropdownQuittung",
    container: "quittungContainer",
    jahrCheckbox: "scriptJahrQuittung",
    jahrInput: "jahrQuittung",
    jahrClass: "aktuellesJahrQuittung",
    customDefs: "customDefsQuittung",
    scriptId: "customJsQuittung",
    scriptFunction: "SVGonLoadQuittung",
    dataFunction: () => {
      // Quittung-spezifische Daten
      let quittungZweck = document.getElementById("quittungZweckInput").value;
      document.getElementById("quittungZweck").textContent = quittungZweck;

      const selectedTag = document.getElementById("tagQuittung").value;
      const selectedMonat = document.getElementById("monatQuittung").value;
      document.getElementById("quittungTag").textContent = selectedTag;
      document.getElementById("quittungMonat").textContent = selectedMonat;

      let quittungNetto =
        document.getElementById("quittungNettoInput").value || "0";
      quittungNetto = parseFloat(quittungNetto).toFixed(2);
      let [nettoVorKomma, nettoNachKomma] = quittungNetto.split(".");
      document.getElementById("quittungNetto").textContent = nettoVorKomma;
      document.getElementById("quittungNettoCent").textContent = nettoNachKomma;

      let quittungUST =
        document.getElementById("quittungUSTInput").value || "0";
      document.getElementById("quittungUST").textContent = quittungUST;

      let quittungUSTBetrag =
        (parseFloat(quittungNetto) * parseFloat(quittungUST)) / 100;
      quittungUSTBetrag = FormatHelper.roundToTwo(quittungUSTBetrag).toFixed(2);
      let [USTVorKomma, USTNachKomma] = quittungUSTBetrag.split(".");
      document.getElementById("quittungUSTBetrag").textContent = USTVorKomma;
      document.getElementById("quittungUSTBetragCent").textContent =
        USTNachKomma;

      let quittungSumme = (
        parseFloat(quittungUSTBetrag) + parseFloat(quittungNetto)
      ).toFixed(2);
      let [summeVorKomma, summeNachKomma] = quittungSumme.split(".");
      document.getElementById("quittungSumme").textContent = summeVorKomma;
      document.getElementById("quittungSummeCent").textContent = summeNachKomma;

      const quittungInWorten = zahlwort(parseFloat(summeVorKomma));
      document.getElementById("quittungInWorten").textContent =
        quittungInWorten;

      loadQuittungData();
      loadCompanyDataforQuittung();
    },
  },
  kassenbon: {
    svgDropdown: "svgDropdownKassenbon",
    container: "kassenbonContainer",
    jahrCheckbox: "scriptJahrKassenbon",
    jahrInput: "jahrKassenbon",
    jahrClass: "aktuellesJahrKassenbon",
    customDefs: "customDefsKassenbon",
    scriptId: "customJsKassenbon",
    scriptFunction: "SVGonLoadKassenbon",
    dataFunction: () => {
      // Kassenbon: bis zu 3 Artikel (Taxi-Vorlage nutzt nur Artikel 1)
      const artikel = [];
      for (let n = 1; n <= 3; n++) {
        const suffix = n === 1 ? "" : String(n);
        const zweckEl = document.getElementById("kassenbonZweckInput" + suffix);
        const nettoEl = document.getElementById("kassenbonNettoInput" + suffix);
        const ustEl = document.getElementById("kassenbonUSTInput" + suffix);
        if (!zweckEl || !nettoEl) continue;
        const zweck = zweckEl.value.trim();
        const nettoText = nettoEl.value.trim();
        if (zweck === "" && nettoText === "") continue;
        const ustText = ustEl ? ustEl.value.trim() : "19";
        const nettoWert = parseFloat(nettoText.replace(",", ".")) || 0;
        const ustWert = parseFloat(ustText.replace(",", ".")) || 0;
        artikel.push({
          zweck,
          netto: nettoText === "" ? null : nettoWert,
          ust: ustWert,
          brutto:
            nettoText === ""
              ? null
              : FormatHelper.roundToTwo(
                  nettoWert + (nettoWert * ustWert) / 100,
                ),
          mitBetrag: nettoText !== "",
        });
      }

      // Artikelzeilen 2/3 ein-/ausblenden (nur Klassisch/eBon haben sie)
      for (let n = 2; n <= 3; n++) {
        const zeile = document.getElementById("kassenbonArtikel" + n + "Zeile");
        if (zeile) zeile.style.display = artikel.length >= n ? "" : "none";
      }

      artikel.forEach((artikelObj, idx) => {
        const n = idx + 1;
        const zweckId = "kassenbonZweck" + (n === 1 ? "" : n);
        const bruttoClass = "kassenbonBrutto" + (n === 1 ? "1" : String(n));
        const zweckElem = document.getElementById(zweckId);
        if (zweckElem) {
          const zweck = artikelObj.zweck;
          zweckElem.textContent =
            zweck.length > 20 ? zweck.slice(0, 19).trimEnd() + "…" : zweck;
        }
        const code =
          artikelObj.mitBetrag && typeof window.UST_KENNZEICHEN === "function"
            ? window.UST_KENNZEICHEN(artikelObj.ust)
            : "";
        document.querySelectorAll(".kassenbonUstCode" + n).forEach((el) => {
          el.textContent = code;
        });
        const nettoElem = document.getElementById("kassenbonBetrag" + n);
        if (nettoElem)
          nettoElem.textContent = artikelObj.mitBetrag
            ? FormatHelper.currency(artikelObj.netto)
            : "";
        document.querySelectorAll("." + bruttoClass).forEach((element) => {
          element.textContent = artikelObj.mitBetrag
            ? FormatHelper.currency(artikelObj.brutto)
            : "";
        });
      });

      const selectedTag = document.getElementById("tagKassenbon").value;
      const selectedMonat = document.getElementById("monatKassenbon").value;
      document.getElementById("kassenbonTag").textContent = selectedTag;
      document.getElementById("kassenbonMonat").textContent = selectedMonat;
      document.getElementById("kassenbonUhrzeit").textContent =
        RandomHelper.time() + " Uhr";
      document.getElementById("kassenbonTransaktionsnummer").textContent =
        RandomHelper.sevenDigit();

      const mitBetragListe = artikel.filter((a) => a.mitBetrag);
      const summeNetto = mitBetragListe.reduce((s, a) => s + a.netto, 0);
      const summeUSTBetrag = mitBetragListe.reduce(
        (s, a) => s + FormatHelper.roundToTwo((a.netto * a.ust) / 100),
        0,
      );
      const summeBrutto = mitBetragListe.reduce((s, a) => s + a.brutto, 0);

      document.getElementById("kassenbonNetto").textContent =
        FormatHelper.currency(summeNetto);

      // UST-Satz anzeigen, wenn alle Artikel denselben Satz haben
      // (Kennzeichen A/B/C stehen an den Bezeichnungen)
      const saetze = [...new Set(artikel.map((a) => String(a.ust)))];
      document.getElementById("kassenbonUST").textContent =
        saetze.length === 1 ? saetze[0] : "";

      const ustA = document.getElementById("kassenbonUstA");
      if (ustA && window.UST_REGEL !== undefined)
        ustA.textContent = String(window.UST_REGEL);
      const ustB = document.getElementById("kassenbonUstB");
      if (ustB && window.UST_ERMAESSIGT !== undefined)
        ustB.textContent = String(window.UST_ERMAESSIGT);

      document.getElementById("kassenbonUSTBetrag").textContent =
        FormatHelper.currency(FormatHelper.roundToTwo(summeUSTBetrag));

      Array.from(document.getElementsByClassName("kassenbonBrutto")).forEach(
        (element) => {
          element.textContent = FormatHelper.currency(summeBrutto);
        },
      );

      let kassenbonZahlungsart = document.getElementById(
        "kassenbonDropdownZahlungsart",
      ).value;
      document.getElementById("kassenbonZahlungsart").textContent =
        kassenbonZahlungsart;

      loadKassenbonData();
      loadCompanyDataforKassenbon();
    },
  },

  anlagenkarte: {
    svgDropdown: "svgDropdownAnlagenkarte",
    container: "anlagenkarteContainer",
    jahrCheckbox: "scriptJahrAnlagenkarte",
    jahrInput: "jahrAnlagenkarte",
    jahrClass: "aktuellesJahrAnlagenkarte",
    customDefs: "customDefsAnlagenkarte",
    scriptId: "customJsAnlagenkarte",
    scriptFunction: "SVGonLoadAnlagenkarte",
    dataFunction: () => {
      const bezeichnung = document.getElementById(
        "anlagenkarteBezeichnungInput",
      ).value;
      document.getElementById("anlagenkarteBezeichnung").textContent =
        bezeichnung;

      const anlagekonto = document.getElementById(
        "anlagenkarteAnlagenkontoInput",
      ).value;
      document.getElementById("anlagenkarteAnlagenkonto").textContent =
        anlagekonto;

      const anschaffungskosten =
        parseFloat(
          document.getElementById("anlagenkarteAnschaffungskostenInput").value,
        ) || 0;
      document.getElementById("anlagenkarteAnschaffungskosten").textContent =
        FormatHelper.currency(anschaffungskosten);

      const nutzungsdauer =
        parseFloat(
          document.getElementById("anlagenkarteNutzungsdauerInput").value,
        ) || 0;
      document.getElementById("anlagenkarteNutzungsdauer").textContent =
        nutzungsdauer;

      const tag = document.getElementById("tagAnlagenkarte").value;
      const monat = document.getElementById("monatAnlagenkarte").value;
      document.getElementById("anlagenkarteTag").textContent = tag;
      document.getElementById("anlagenkarteMonat").textContent = monat;

      // Time-proportional depreciation in year 1 (toggle via checkbox)
      const zeitanteiligCheckbox = document.getElementById(
        "anlagenkarteZeitanteiligInput",
      );
      const jahr1Elem = document.getElementById("anlagenkarteJahr1");
      const abschreibung1Elem = document.getElementById(
        "anlagenkarteAbschreibung1",
      );
      const restbuchwert1Elem = document.getElementById(
        "anlagenkarteRestbuchwert1",
      );

      if (
        zeitanteiligCheckbox &&
        zeitanteiligCheckbox.checked &&
        nutzungsdauer > 0
      ) {
        const monatNum = parseInt(monat, 10) || 1;
        const monateJahr1 = 13 - monatNum; // Monate von Anschaffung bis Jahresende
        const jahresAbschreibung = anschaffungskosten / nutzungsdauer;
        const abschreibungJahr1 = FormatHelper.roundToTwo(
          (jahresAbschreibung * monateJahr1) / 12,
        );
        const restbuchwertJahr1 = FormatHelper.roundToTwo(
          anschaffungskosten - abschreibungJahr1,
        );

        if (jahr1Elem) jahr1Elem.textContent = "1";
        if (abschreibung1Elem)
          abschreibung1Elem.textContent =
            FormatHelper.currency(abschreibungJahr1);
        if (restbuchwert1Elem)
          restbuchwert1Elem.textContent =
            FormatHelper.currency(restbuchwertJahr1);
      } else {
        if (jahr1Elem) jahr1Elem.textContent = "";
        if (abschreibung1Elem) abschreibung1Elem.textContent = "";
        if (restbuchwert1Elem) restbuchwert1Elem.textContent = "";
      }

      loadAnlagenkarteData();
    },
  },
  immobilien: {
    svgDropdown: "svgDropdownImmobilien",
    container: "immobilienContainer",
    jahrCheckbox: "scriptJahrImmobilien",
    jahrInput: "jahrImmobilien",
    jahrClass: "aktuellesJahrImmobilien",
    customDefs: "customDefsImmobilien",
    scriptId: "customJsImmobilien",
    scriptFunction: "SVGonLoadImmobilien",
    dataFunction: () => {
      immobilienVerkaeufer = null;
      /** Kurzform für getElementById. */
      const img = (id) => document.getElementById(id);
      /** Liest einen getrimmten Eingabewert mit Fallback. */
      const value = (id, fallback = "") => {
        const el = img(id);
        return el ? String(el.value || fallback).trim() : fallback;
      };
      /** Liest einen Zahlenwert in deutscher Schreibweise aus einem Eingabefeld. */
      const num = (id) => {
        const raw = value(id);
        if (!raw) return 0;
        return parseFloat(raw.replace(/\./g, "").replace(",", ".")) || 0;
      };
      /** Setzt den Textinhalt eines Elements, falls es vorhanden ist. */
      const set = (id, text) => {
        const el = img(id);
        if (el) el.textContent = text;
      };

      if (typeof immobilienFelderAnpassen === "function") {
        immobilienFelderAnpassen();
      }

      const vorlage = value("svgDropdownImmobilien");
      const istKaufvertrag = vorlage === "immobilien_kaufvertrag.svg";
      const tag = value("tagImmobilien", "05");
      const monat = value("monatImmobilien", "01");
      const jahr = value("jahrImmobilien", String(new Date().getFullYear()));
      const datum = `${tag}.${monat}.${jahr}`;
      const strasse = value("immobilienObjektStrasseInput");
      const ort = value("immobilienObjektOrtInput");
      const adresse = [strasse, ort].filter(Boolean).join(", ");
      const artikel = value(
        "immobilienArtikelInput",
        istKaufvertrag
          ? "Grundstückskaufvertrag"
          : "Beurkundung und Gebühren lt. Anlage",
      );

      if (istKaufvertrag) {
        const grundstueckArt =
          value("immobilienGrundstueckArtInput", "bebaut") === "unbebaut"
            ? "unbebaut"
            : "bebaut";
        let landPreis = num("immobilienKaufpreisGrundstueckInput");
        let gebPreis =
          grundstueckArt === "bebaut"
            ? num("immobilienKaufpreisGebaeudeInput")
            : 0;
        if (landPreis <= 0 && gebPreis <= 0) {
          if (grundstueckArt === "bebaut") {
            landPreis = 350000;
            gebPreis = 500000;
          } else {
            landPreis = 850000;
          }
        }
        const gesamtPreis = FormatHelper.roundToTwo(landPreis + gebPreis);
        /** Formatiert einen Betrag in deutscher Schreibweise mit der Einheit Euro. */
        const euroText = (wert) =>
          `${(Number(wert) || 0).toLocaleString("de-DE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} Euro`;

        set("kaufvertragArtikel", artikel || "Grundstückskaufvertrag");
        set("kaufvertragDatum", datum);
        set("kaufvertragObjektAdresse", adresse);
        set("kaufvertragKaufpreis", euroText(gesamtPreis));
        if (grundstueckArt === "bebaut") {
          set(
            "kaufvertragObjektBeschreibung1",
            "Das Grundstück ist mit einer gewerblich genutzten Produktionshalle",
          );
          set(
            "kaufvertragObjektBeschreibung2",
            "einschließlich Büro- und Lagerflächen bebaut.",
          );
          set(
            "kaufvertragKaufpreisZeile1",
            "Der Kaufpreis für das Grundstück einschließlich der vorhandenen",
          );
          set(
            "kaufvertragKaufpreisZeile2",
            "Gebäude beträgt insgesamt:",
          );
          set(
            "kaufvertragKaufpreisAufteilung1",
            `Davon entfallen auf das Grundstück ${euroText(landPreis)} und auf das Gebäude ${euroText(gebPreis)}.`,
          );
        } else {
          set(
            "kaufvertragObjektBeschreibung1",
            "Das Grundstück ist unbebaut.",
          );
          set("kaufvertragObjektBeschreibung2", "");
          set(
            "kaufvertragKaufpreisZeile1",
            "Der Kaufpreis für das Grundstück beträgt insgesamt:",
          );
          set("kaufvertragKaufpreisZeile2", "");
          set("kaufvertragKaufpreisAufteilung1", "");
        }
        loadImmobilienData();
        return;
      }

      const beurkundung = num("immobilienBeurkundungInput");
      const grundschuld = num("immobilienGrundschuldInput");
      const gebuehren = num("immobilienGebuehrenInput");
      const netto = FormatHelper.roundToTwo(
        beurkundung + grundschuld + gebuehren,
      );
      const ustRaw = value("immobilienUstInput");
      const ustSatz =
        ustRaw === ""
          ? Number(window.UST_REGEL) || 0
          : num("immobilienUstInput");
      const ustBetrag = FormatHelper.roundToTwo((netto * ustSatz) / 100);
      const brutto = FormatHelper.roundToTwo(netto + ustBetrag);

      set("immobilienDatum", datum);
      const rechnungsnummerJahr = /^\d{4}$/.test(jahr)
        ? Number.parseInt(jahr, 10)
        : new Date().getFullYear();
      const rechnungsnummer =
        typeof rechnungsnummerAusDatum === "function"
          ? rechnungsnummerAusDatum(
              Number.parseInt(tag, 10),
              Number.parseInt(monat, 10),
              rechnungsnummerJahr,
            )
          : "";
      set("immobilienRechnungsnummer", rechnungsnummer || "");
      set("immobilienArtikel", artikel);
      set("immobilienBeurkundung", FormatHelper.currency(beurkundung));
      set("immobilienGrundschuld", FormatHelper.currency(grundschuld));
      set("immobilienGebuehren", FormatHelper.currency(gebuehren));
      set("immobilienSumme", FormatHelper.currency(netto));
      set("immobilienNettobetrag", FormatHelper.currency(netto));
      set("immobilienUstSatz", `+ ${ustSatz}`);
      set("immobilienUstBetrag", FormatHelper.currency(ustBetrag));
      set("immobilienRechnungsbetrag", FormatHelper.currency(brutto));
      loadImmobilienData();
      set("immobilienObjektAdresse", adresse);
    },
  },
  wertpapiere: {
    svgDropdown: "svgDropdownWertpapiere",
    container: "wertpapiereContainer",
    jahrCheckbox: "scriptJahrWertpapiere",
    jahrInput: "jahrWertpapiere",
    jahrClass: "aktuellesJahrWertpapiere",
    customDefs: "customDefsWertpapiere",
    scriptId: "customJsWertpapiere",
    scriptFunction: "SVGonLoadWertpapiere",
    dataFunction: () => {
      const bezeichnung = document.getElementById(
        "wertpapiereBezeichnungInput",
      ).value;
      document.getElementById("wertpapiereBezeichnung").textContent =
        bezeichnung;

      const isin = document.getElementById("wertpapiereISINInput").value;
      document.getElementById("wertpapiereISIN").textContent = isin;

      const stueckkurs = document.getElementById(
        "wertpapiereStueckkursInput",
      ).value;
      document.getElementById("wertpapiereStueckkurs").textContent =
        FormatHelper.currency(stueckkurs);

      const anzahl = document.getElementById("wertpapiereAnzahlInput").value;
      document.getElementById("wertpapiereAnzahl").textContent = anzahl;

      let kurswert = anzahl * stueckkurs;
      let spesen = kurswert * 0.01;
      let banklastschrift = kurswert + spesen;
      let bankgutschrift = kurswert - spesen;

      document.getElementById("wertpapiereKurswert").textContent =
        FormatHelper.currency(kurswert);
      document.getElementById("wertpapiereSpesen").textContent =
        FormatHelper.currency(spesen);
      document.getElementById("wertpapiereUhrzeit").textContent =
        RandomHelper.time() + " Uhr";

      const artInput = document.getElementById("wertpapiereArtInput");
      if (artInput.value === "wertpapiereKauf") {
        document.getElementById("wertpapiereArt").textContent = "gekauft";
        document.getElementById("wertpapiereBanklastschrift").textContent =
          FormatHelper.currency(banklastschrift);
        document.getElementById("wertpapiereSpesenart").textContent =
          "+ 1 % Spesen";
        document.getElementById("wertpapiereBankart").textContent =
          "Banklastschrift";
      } else {
        document.getElementById("wertpapiereArt").textContent = "verkauft";
        document.getElementById("wertpapiereBanklastschrift").textContent =
          FormatHelper.currency(bankgutschrift);
        document.getElementById("wertpapiereSpesenart").textContent =
          "- 1 % Spesen";
        document.getElementById("wertpapiereBankart").textContent =
          "Bankgutschrift";
      }

      const tag = document.getElementById("tagWertpapiereInput").value;
      const monat = document.getElementById("monatWertpapiereInput").value;
      document.getElementById("wertpapiereTag").textContent = tag;
      document.getElementById("wertpapiereMonat").textContent = monat;

      // Auftragsnummer
      let lastNum = parseInt(tag + monat, 10);
      let timestamp = new Date().getTime();
      lastNum = Math.max(lastNum + 1, timestamp);
      let shortened = lastNum.toString().slice(6);
      document.getElementById("wertpapiereAuftragsnummer").textContent =
        parseInt(shortened, 10);

      loadWertpapiereData();
    },
  },
  bescheid: {
    svgDropdown: "svgDropdownBescheid",
    container: "bescheidContainer",
    jahrCheckbox: "scriptJahrBescheid",
    jahrInput: "jahrBescheid",
    jahrClass: "aktuellesJahrBescheid",
    customDefs: "customDefsBescheid",
    scriptId: "customJsBescheid",
    scriptFunction: "SVGonLoadBescheid",
    dataFunction: () => {
      loadBescheidData();
      // SVG-Datum konsistent bleiben). Ohne Jahr in der Zulassung bleibt
      const artDropdown = document.getElementById("svgDropdownBescheid");
      if (artDropdown && artDropdown.value === "bescheid4.svg") {
        const briefInfo = bescheidKfzDatum(
          document.getElementById("bescheidZulassungInput").value,
        );
        if (briefInfo) {
          const brief = new Date(briefInfo.datum);
          brief.setDate(brief.getDate() + 7);
          const briefTag = String(brief.getDate()).padStart(2, "0");
          const briefMonat = String(brief.getMonth() + 1).padStart(2, "0");

          const tagSelect = document.getElementById("tagBescheid");
          if (tagSelect) tagSelect.value = briefTag;
          const monatSelect = document.getElementById("monatBescheid");
          if (monatSelect) monatSelect.value = briefMonat;

          const scriptJahrCheckbox =
            document.getElementById("scriptJahrBescheid");
          const jahrFeld = document.getElementById("jahrBescheid");
          if (jahrFeld && !(scriptJahrCheckbox && scriptJahrCheckbox.checked)) {
            if (!briefInfo.mitJahr) {
              jahrFeld.value = "";
            } else if (
              jahrFeld.dataset.kfzUser !== "1" &&
              (jahrFeld.dataset.kfzAuto === "1" || jahrFeld.value.trim() === "")
            ) {
              // Auto-Jahr nur solange der Nutzer das Feld nicht selbst
              jahrFeld.value = String(brief.getFullYear());
              jahrFeld.dataset.kfzAuto = "1";
            }
          }
        }
      }

      const tag = document.getElementById("tagBescheid").value;
      const monat = document.getElementById("monatBescheid").value;
      document.getElementById("bescheidTag").textContent = tag;
      document.getElementById("bescheidMonat").textContent = monat;

      // Grundsteuer
      const messbetrag = document.getElementById(
        "bescheidMessbetragInput",
      ).value;
      const hebesatz = document.getElementById("bescheidHebesatzInput").value;

      const messbetragElem = document.getElementById("bescheidMessbetrag");
      if (messbetragElem)
        messbetragElem.textContent = FormatHelper.currency(messbetrag);

      const hebesatzElem = document.getElementById("bescheidHebesatz");
      if (hebesatzElem) hebesatzElem.textContent = hebesatz + " %";

      const jahressteuerElem = document.getElementById("bescheidJahressteuer");
      if (jahressteuerElem) {
        const jahressteuer =
          parseFloat(messbetrag) * (parseFloat(hebesatz) / 100);
        jahressteuerElem.textContent = FormatHelper.currency(jahressteuer);

        const rate = FormatHelper.currency(jahressteuer / 4);
        const rateElements = document.getElementsByClassName("bescheidRate");
        for (const element of rateElements) {
          element.textContent = rate;
        }
      }

      // Grunderwerbsteuer
      const kaufpreisInput = document.getElementById("bescheidKaufpreisInput");
      if (kaufpreisInput) {
        /** Parst einen Zahlenwert in deutscher Schreibweise aus einem Eingabefeld. */
        const parseZahl = (id) => {
          const raw = document.getElementById(id)?.value ?? "";
          const text = String(raw).trim().replace(/\s/g, "");
          if (!text) return 0;
          if (text.includes(",")) {
            return parseFloat(text.replace(/\./g, "").replace(",", ".")) || 0;
          }
          return parseFloat(text) || 0;
        };
        const kaufpreis = parseZahl("bescheidKaufpreisInput");
        const steuersatz = parseZahl("bescheidSteuersatzInput");
        const steuer = FormatHelper.roundToTwo((kaufpreis * steuersatz) / 100);
        const kaufpreisElem = document.getElementById("bescheidKaufpreis");
        if (kaufpreisElem) {
          kaufpreisElem.textContent = FormatHelper.currency(kaufpreis);
        }
        const steuersatzElem = document.getElementById("bescheidSteuersatz");
        if (steuersatzElem) {
          steuersatzElem.textContent =
            String(steuersatz).replace(".", ",") + " %";
        }
        const steuerElem = document.getElementById("bescheidSteuerbetrag");
        if (steuerElem) {
          steuerElem.textContent = FormatHelper.currency(steuer);
        }
        const objektStrasse = document.getElementById(
          "bescheidObjektStrasse",
        );
        if (objektStrasse) {
          objektStrasse.textContent =
            document.getElementById("bescheidObjektStrasseInput")?.value || "";
        }
        const objektOrt = document.getElementById("bescheidObjektOrt");
        if (objektOrt) {
          objektOrt.textContent =
            document.getElementById("bescheidObjektOrtInput")?.value || "";
        }
      }

      // Abfallentsorgung
      const abfallgebuehr = document.getElementById(
        "bescheidAbfallgebuehrInput",
      ).value;
      const abfallgebuehrElem = document.getElementById(
        "bescheidAbfallgebuehr",
      );
      if (abfallgebuehrElem)
        abfallgebuehrElem.textContent = FormatHelper.currency(abfallgebuehr);

      const abfallbezeichnung = document.getElementById(
        "bescheidAbfallbezeichnungInput",
      ).value;
      const abfallbezeichnungElem = document.getElementById(
        "bescheidAbfallbezeichnung",
      );
      if (abfallbezeichnungElem)
        abfallbezeichnungElem.textContent = abfallbezeichnung;

      // Kraftfahrzeugsteuer
      const fahrzeugInput = document.getElementById("bescheidFahrzeugInput");
      if (fahrzeugInput) {
        const fahrzeugElem = document.getElementById("bescheidFahrzeug");
        if (fahrzeugElem) fahrzeugElem.textContent = fahrzeugInput.value || "–";
      }
      const betragInput = document.getElementById("bescheidBetragInput");
      if (betragInput) {
        const betragElem = document.getElementById("bescheidKfzBetrag");
        if (betragElem) {
          const betrag = betragInput.value.trim();
          if (betrag === "") {
            betragElem.textContent = "–";
          } else {
            // Deutsche Eingaben ("1.234,50") korrekt parsen:
            // Punkt = Tausender, Komma = Dezimalstelle
            let betragText = betrag.replace(/\s|€/g, "");
            if (betragText.includes(",")) {
              betragText = betragText.replace(/\./g, "").replace(",", ".");
            } else {
              betragText = betragText.replace(/\./g, "");
            }
            const betragWert = parseFloat(betragText);
            betragElem.textContent = !Number.isNaN(Number(betragWert))
              ? FormatHelper.currency(betragWert)
              : betrag;
          }
        }
      }
      const zulassungInput = document.getElementById("bescheidZulassungInput");
      if (zulassungInput) {
        const zulassungElem = document.getElementById("bescheidZulassung");
        if (zulassungElem) {
          let zuText = zulassungInput.value || "–";
          const jahrFeldZul = document.getElementById("jahrBescheid");
          if (jahrFeldZul && jahrFeldZul.value.trim() === "20..") {
            zuText = zuText.replace(/\d{4}$/, "20..");
          }
          zulassungElem.textContent = zuText;
        }

        const scriptJahrFrist = document.getElementById("scriptJahrBescheid");
        const jahrFeldFrist = document.getElementById("jahrBescheid");
        const scriptAktivFrist = !!(scriptJahrFrist && scriptJahrFrist.checked);
        const jahrTextFrist = jahrFeldFrist ? jahrFeldFrist.value.trim() : "";
        const fristOhneJahr = !scriptAktivFrist && jahrTextFrist === "";
        const jahrAnzeige =
          !scriptAktivFrist && jahrTextFrist === "20.." ? "20.." : null;
        const fristen = bescheidKfzFristen(
          zulassungInput.value,
          fristOhneJahr,
          jahrAnzeige,
        );
        const fristText = fristen.length ? fristen.join(" und ") : "–";
        const fristElem = document.getElementById("bescheidFrist");
        if (fristElem) {
          fristElem.textContent = fristen[0] || "–";
        }
        const fristJahr1 = document.getElementById("bescheidFristJahr1");
        const fristJahr2 = document.getElementById("bescheidFristJahr2");
        if (fristJahr1 || fristJahr2) {
          const jahrJetzt = new Date().getFullYear();
          const spalten = [
            {
              element: fristJahr1,
              datumId: "bescheidFristJahr1Datum",
              term: fristen[0],
              jahr: jahrJetzt,
              offset: 0,
            },
            {
              element: fristJahr2,
              datumId: "bescheidFristJahr2Datum",
              term: fristen[1],
              jahr: jahrJetzt + 1,
              offset: 1,
            },
          ];
          for (const spalte of spalten) {
            if (!spalte.element) continue;
            const ma = String(spalte.term || "").match(
              /^(\d{1,2}\.\d{1,2})\.?(.*)$/,
            );
            const datumSpan = document.getElementById(spalte.datumId);
            let jahrSpan = null;
            for (const kind of spalte.element.childNodes) {
              if (
                kind.nodeType === 1 &&
                kind.classList &&
                kind.classList.contains("bescheidFristJahr")
              ) {
                jahrSpan = kind;
                break;
              }
            }
            if (datumSpan) datumSpan.textContent = ma ? ma[1] + "." : "–";
            if (jahrSpan) {
              jahrSpan.textContent = scriptAktivFrist
                ? String(spalte.jahr)
                : ma && ma[2]
                  ? ma[2]
                  : "";
            }
          }
        }

        // Live-Anzeige im Formular mit aktualisieren
        const anzeigeElem = document.getElementById("bescheidFristAnzeige");
        if (anzeigeElem)
          anzeigeElem.textContent = fristen.length
            ? `${fristen[0]}${fristen[1] ? `, danach ${fristen[1]}` : ""}`
            : "–";
      }
    },
  },
  insolvenz: {
    svgDropdown: "svgDropdownInsolvenz",
    container: "insolvenzContainer",
    dataFunction: () => {
      insolvenzDatenAnwenden();
    },
  },
  mahnung: {
    svgDropdown: "svgDropdownMahnung",
    container: "mahnungContainer",
    jahrCheckbox: "scriptJahrMahnung",
    jahrInput: "jahrMahnung",
    jahrClass: "aktuellesJahrMahnung",
    customDefs: "customDefsMahnung",
    scriptId: "customJsMahnung",
    scriptFunction: "SVGonLoadMahnung",
    dataFunction: () => {
      const STUFEN = {
        1: {
          titel: "Zahlungserinnerung",
          hinweis: "Für diese Zahlungserinnerung fallen keine Mahngebühren an.",
        },
        2: {
          titel: "Mahnung",
          hinweis: "Die Kosten des Verfahrens gehen zu Ihren Lasten.",
        },
        3: {
          titel: "Letzte Mahnung",
          hinweis:
            "Bei fruchtlosem Fristablauf leiten wir das gerichtliche Mahnverfahren ein.",
        },
      };
      const stufeNr =
        parseInt(document.getElementById("mahnungStufeInput")?.value, 10) || 1;
      const stufe = STUFEN[stufeNr] || STUFEN[1];
      const titelElem = document.getElementById("mahnungTitel");
      if (titelElem) titelElem.textContent = stufe.titel;
      const hinweisElem = document.getElementById("mahnungHinweis");
      if (hinweisElem) hinweisElem.textContent = stufe.hinweis;

      const ohneZusatz = stufeNr === 1;
      const zinsFeld = document.getElementById("mahnungZinssatzInput");
      const standardBtn = document.getElementById("mahnungZinssatzStandard");
      const pauschaleFeld = document.getElementById("mahnungPauschaleInput");
      if (zinsFeld) zinsFeld.disabled = ohneZusatz;
      if (standardBtn) standardBtn.disabled = ohneZusatz;
      if (pauschaleFeld) pauschaleFeld.disabled = ohneZusatz;

      const einleitungElem = document.getElementById("mahnungEinleitungEnde");
      if (einleitungElem) {
        einleitungElem.textContent = ohneZusatz
          ? " Sicherlich handelt es sich um ein Versehen."
          : " Daher belasten wir Sie mit:";
      }
      const zahlText1 = document.getElementById("mahnungZahltext1");
      if (zahlText1) {
        zahlText1.textContent = ohneZusatz
          ? "Wir bitten Sie, den offenen Betrag spätestens bis zum "
          : "Wir bitten Sie, die Gesamtforderung spätestens bis zum ";
      }
      const zahlText2 = document.getElementById("mahnungZahltext2");
      if (zahlText2) zahlText2.textContent = " auf";

      // Briefdatum: Tag/Monat aus den Auswahllisten, Jahr aus dem Eingabefeld
      const tag = document.getElementById("tagMahnung").value;
      const monat = document.getElementById("monatMahnung").value;
      const tagElem = document.getElementById("mahnungTag");
      if (tagElem) tagElem.textContent = tag;
      const monatElem = document.getElementById("mahnungMonat");
      if (monatElem) monatElem.textContent = monat;
      const jahrBrief =
        parseInt(document.getElementById("jahrMahnung")?.value, 10) ||
        new Date().getFullYear();

      /** Formatiert eine Zahl zweistellig mit führender Null. */
      const p2 = (n) => String(n).padStart(2, "0");
      // ISO-Datum ('yyyy-mm-dd') als lokales Datum parsen, nicht als UTC
      /** Wandelt ein ISO-Datum in ein lokales Date-Objekt um. */
      const isoZuDatum = (iso) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
        if (!m) return null;
        const d = new Date(+m[1], +m[2] - 1, +m[3]);
        return Number.isNaN(Number(d)) ? null : d;
      };
      /** Formatiert ein Date-Objekt als deutsches Datum (TT.MM.JJJJ). */
      const de = (d) =>
        d
          ? `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`
          : "";

      const nrInput = document.getElementById("mahnungRechnungsNrInput");
      if (nrInput && nrInput.value.trim() === "") {
        nrInput.value = `${Math.floor(Math.random() * 9000) + 1000}/${String(jahrBrief).slice(-2)}`;
      }
      const nummerElem = document.getElementById("mahnungRechnungsNummer");
      if (nummerElem) nummerElem.textContent = nrInput?.value || "";

      // Rechnungsdatum
      const rechnungsdatum = isoZuDatum(
        document.getElementById("mahnungRechnungsdatumInput")?.value,
      );
      const rdElem = document.getElementById("mahnungRechnungsdatum");
      if (rdElem) rdElem.textContent = de(rechnungsdatum) || "—";

      const briefDatum = new Date(
        jahrBrief,
        parseInt(monat, 10) - 1,
        parseInt(tag, 10),
      );
      let faellig = isoZuDatum(
        document.getElementById("mahnungFaelligkeitInput")?.value,
      );
      if (!faellig && rechnungsdatum) {
        faellig = new Date(rechnungsdatum);
        faellig.setDate(faellig.getDate() + 30);
      }
      const tage = faellig
        ? Math.max(0, Math.floor((briefDatum - faellig) / 86400000))
        : 0;
      const tageElem = document.getElementById("mahnungTage");
      if (tageElem) tageElem.textContent = tage;

      const zinsEingabe = parseFloat(
        document.getElementById("mahnungZinssatzInput")?.value,
      );
      const satz = Number.isNaN(Number(zinsEingabe))
        ? typeof verzugszinsSatz === "function"
          ? verzugszinsSatz("unternehmen")
          : 11.02
        : zinsEingabe;
      const satzElem = document.getElementById("mahnungZinssatzText");
      if (satzElem) {
        satzElem.textContent = satz.toLocaleString("de-DE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      }

      const betrag =
        parseFloat(document.getElementById("mahnungBetragInput")?.value) || 0;
      const zinsen = ohneZusatz
        ? 0
        : typeof verzugszinsen === "function"
          ? verzugszinsen(betrag, satz, tage)
          : Math.round(((betrag * satz * tage) / (360 * 100)) * 100) / 100;
      const pauschaleEingabe = parseFloat(
        document.getElementById("mahnungPauschaleInput")?.value,
      );
      const pauschale = ohneZusatz
        ? 0
        : Number.isNaN(Number(pauschaleEingabe))
          ? typeof MAHNPAUSCHALE !== "undefined"
            ? MAHNPAUSCHALE
            : 40
          : pauschaleEingabe;

      const betragElem = document.getElementById("mahnungBetrag");
      if (betragElem) betragElem.textContent = FormatHelper.currency(betrag);
      const zinsenElem = document.getElementById("mahnungZinsen");
      if (zinsenElem) zinsenElem.textContent = FormatHelper.currency(zinsen);
      const pauschaleElem = document.getElementById("mahnungPauschale");
      if (pauschaleElem)
        pauschaleElem.textContent = FormatHelper.currency(pauschale);
      const summeElem = document.getElementById("mahnungSumme");
      if (summeElem)
        summeElem.textContent = FormatHelper.currency(
          FormatHelper.roundToTwo(betrag + zinsen + pauschale),
        );

      /** Blendet ein Element ein oder aus. */
      const zeige = (id, sichtbar) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("hidden", !sichtbar);
      };
      const sichtbarZins = zinsen !== 0;
      const sichtbarPauschale = pauschale !== 0;
      zeige("mahnungZeileZinsen", sichtbarZins);
      zeige("mahnungZeilePauschale", sichtbarPauschale);
      let yZeile = 470;
      /** Verschiebt eine Mahnungszeile an die aktuelle y-Position und erhöht den Zeilenzähler. */
      const ruecke = (id, basisY) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (yZeile === basisY) el.removeAttribute("transform");
        else el.setAttribute("transform", `translate(0, ${yZeile - basisY})`);
        yZeile += 25;
      };
      if (sichtbarZins) ruecke("mahnungZeileZinsen", 470);
      if (sichtbarPauschale) ruecke("mahnungZeilePauschale", 495);
      const summeY = sichtbarZins || sichtbarPauschale ? yZeile + 5 : 475;
      ["mahnungSummeOp", "mahnungSummeLabel", "mahnungSumme"].forEach((id) => {
        document.getElementById(id)?.setAttribute("y", summeY);
      });
      const summenlinie = document.getElementById("mahnungSummeLinie");
      if (summenlinie) summenlinie.setAttribute("y", summeY + 10);
      // nur Vorlage 2 (Rahmenbox) vorhanden
      const berechnungsbox = document.getElementById("mahnungBerechnungsbox");
      if (berechnungsbox)
        berechnungsbox.setAttribute("height", summeY + 12 - 415);

      // Zahlungsfrist: Briefdatum + Frist (Tage)
      const frist =
        parseInt(document.getElementById("mahnungFristInput")?.value, 10) || 0;
      const fristDatum = new Date(briefDatum);
      fristDatum.setDate(fristDatum.getDate() + frist);
      const fristElem = document.getElementById("mahnungFrist");
      if (fristElem) fristElem.textContent = de(fristDatum);

      loadMahnungData();
      loadMahnungEmpfaengerData();
    },
  },
  lohnjournal: {
    svgDropdown: "svgDropdownLohnjournal",
    container: "lohnjournalContainer",
    jahrCheckbox: null, // Kein Jahr-Script
    jahrInput: null,
    jahrClass: null,
    customDefs: null,
    scriptId: null,
    scriptFunction: null,
    dataFunction: () => {
      // Mitarbeiter-Array
      const mitarbeiter = [
        { name: "Smith, John", freibetrag: "0", steuerklasse: "I" },
        { name: "Garcia, Maria", freibetrag: "0", steuerklasse: "IV" },
        { name: "Müller, Hans", freibetrag: "0", steuerklasse: "I" },
        { name: "Nguyen, Linh", freibetrag: "0", steuerklasse: "III" },
        { name: "Andersen, Erik", freibetrag: "0", steuerklasse: "I" },
        { name: "Choi, Hye-jin", freibetrag: "0", steuerklasse: "IV" },
        { name: "Gomez, Juan", freibetrag: "0", steuerklasse: "I" },
        { name: "Abdullah, Fatima", freibetrag: "0", steuerklasse: "III" },
        { name: "Bauer, Stephan", freibetrag: "0", steuerklasse: "III" },
        { name: "Kovács, István", freibetrag: "0", steuerklasse: "I" },
        { name: "Santos, Sofia", freibetrag: "0", steuerklasse: "IV" },
        { name: "Ali, Ahmed", freibetrag: "0,5", steuerklasse: "I" },
        { name: "Hernandez, Carla", freibetrag: "0,5", steuerklasse: "III" },
        { name: "Novák, Katarina", freibetrag: "0,5", steuerklasse: "IV" },
        { name: "Fischer, Tobias", freibetrag: "0,5", steuerklasse: "I" },
        { name: "Silva, Pedro", freibetrag: "0,5", steuerklasse: "III" },
        { name: "Park, Min-woo", freibetrag: "2,0", steuerklasse: "IV" },
        { name: "Zhang, Wei", freibetrag: "2,0", steuerklasse: "I" },
        { name: "Molina, Ana", freibetrag: "2,0", steuerklasse: "III" },
        { name: "Schneider, Maria", freibetrag: "2,0", steuerklasse: "IV" },
        { name: "Mikhailova, Elena", freibetrag: "2,0", steuerklasse: "I" },
      ];

      /** Zieht zufällig `anzahl` verschiedene Einträge aus einer Liste. */
      const chooseRandom = (liste, anzahl) => {
        const result = [];
        const copy = [...liste];
        for (let i = 0; i < anzahl; i++) {
          const index = Math.floor(Math.random() * copy.length);
          result.push(copy.splice(index, 1)[0]);
        }
        return result;
      };

      /** Erzeugt ein zufälliges Bruttogehalt zwischen 2.000 und 6.000 Euro. */
      const genBruttogehalt = () =>
        (Math.round(Math.random() * 4000 + 2000) / 100) * 100;

      /** Berechnet die Sozialversicherungsanteile (KV/PV und RV/ALV) für ein Bruttogehalt. */
      const berechneSozialversicherung = (brutto) => {
        // monatlichen Grenzen gelten aktuell laut BEITRAGSBEMESSUNGSGRENZEN
        // in js/helpers/utils.js. Pauschale Gesamtabgabe 38,9 %
        // (AN+AG), aufgeteilt KV+PV (18,2 von 39,4 Punkte) bzw. RV+ALV (21,2 von 39,4),
        const anteilKvPv = 18.2 / 39.4;
        const anteilRvAlv = 21.2 / 39.4;
        const basisKvPv = bbgBasisKVPV(brutto);
        const basisRvAlv = bbgBasisRVALV(brutto);
        return (
          basisKvPv * 0.389 * anteilKvPv + basisRvAlv * 0.389 * anteilRvAlv
        );
      };

      const ausgewählt = chooseRandom(mitarbeiter, 3);

      for (let i = 0; i < 3; i++) {
        const elem = document.getElementById(`lohnjournalArbeitnehmer${i + 1}`);
        if (elem) {
          elem.textContent = `${ausgewählt[i].name} (${ausgewählt[i].steuerklasse}/${ausgewählt[i].freibetrag})`;
        }

        const brutto = genBruttogehalt();
        const steuern = berechneLohnsteuer(
          brutto,
          ausgewählt[i].steuerklasse,
          ausgewählt[i].freibetrag,
        );
        const sv = berechneSozialversicherung(brutto);
        const anBeitrag = sv * 0.5;
        const agBeitrag = sv * 0.5;
        const netto = brutto - steuern - anBeitrag;

        const setBrutto = document.getElementById(`lohnjournalBrutto${i + 1}`);
        if (setBrutto)
          setBrutto.textContent = FormatHelper.currency(brutto.toFixed(2));

        const setSteuern = document.getElementById(
          `lohnjournalSteuern${i + 1}`,
        );
        if (setSteuern)
          setSteuern.textContent = FormatHelper.currency(steuern.toFixed(2));

        const setAN = document.getElementById(`lohnjournalAN${i + 1}`);
        if (setAN)
          setAN.textContent = FormatHelper.currency(anBeitrag.toFixed(2));

        const setAG = document.getElementById(`lohnjournalAG${i + 1}`);
        if (setAG)
          setAG.textContent = FormatHelper.currency(agBeitrag.toFixed(2));

        const setNetto = document.getElementById(`lohnjournalNetto${i + 1}`);
        if (setNetto)
          setNetto.textContent = FormatHelper.currency(netto.toFixed(2));
      }

      const anzahlMitarbeiter = Math.floor(Math.random() * 31) + 15; // 15-45
      let summeBrutto = 0;
      let summeSteuern = 0;
      for (let i = 0; i < anzahlMitarbeiter; i++) {
        const brutto = genBruttogehalt();
        const mitarbeiterDaten =
          mitarbeiter[Math.floor(Math.random() * mitarbeiter.length)];
        summeBrutto += brutto;
        summeSteuern += berechneLohnsteuer(
          brutto,
          mitarbeiterDaten.steuerklasse,
          mitarbeiterDaten.freibetrag,
        );
      }
      const summeSV = berechneSozialversicherung(summeBrutto);
      const summeANBeitrag = summeSV * 0.5;
      const summeAGBeitrag = summeSV * 0.5;
      const summeNetto = summeBrutto - summeSteuern - summeANBeitrag;

      const setBruttoSumme = document.getElementById("lohnjournalBrutto4");
      if (setBruttoSumme)
        setBruttoSumme.textContent = FormatHelper.currency(
          summeBrutto.toFixed(2),
        );

      const setSteuernSumme = document.getElementById("lohnjournalSteuern4");
      if (setSteuernSumme)
        setSteuernSumme.textContent = FormatHelper.currency(
          summeSteuern.toFixed(2),
        );

      const setANSumme = document.getElementById("lohnjournalAN4");
      if (setANSumme)
        setANSumme.textContent = FormatHelper.currency(
          summeANBeitrag.toFixed(2),
        );

      const setAGSumme = document.getElementById("lohnjournalAG4");
      if (setAGSumme)
        setAGSumme.textContent = FormatHelper.currency(
          summeAGBeitrag.toFixed(2),
        );

      const setNettoSumme = document.getElementById("lohnjournalNetto4");
      if (setNettoSumme)
        setNettoSumme.textContent = FormatHelper.currency(
          summeNetto.toFixed(2),
        );

      const monate = [
        "Januar",
        "Februar",
        "März",
        "April",
        "Mai",
        "Juni",
        "Juli",
        "August",
        "September",
        "Oktober",
        "November",
        "Dezember",
      ];
      const monatElem = document.getElementById("lohnjournalMonat");
      if (monatElem)
        monatElem.textContent =
          monate[Math.floor(Math.random() * monate.length)];

      // Buchungssatz-Tabelle
      let output = "<h3>Aufgabe</h3>";
      output +=
        "<p>Von der Personalabteilung liegt ein Belegauszug vor. Bilde die Buchungssätze für die Erfassung des gesamten Personalaufwands, wenn die Auszahlung per Banküberweisung erfolgt.</p>";
      output += "<h3>Lösung</h3>";
      output +=
        '<table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:550px;margin:0 0 6px;"><tbody>';
      output += "<tr>";
      output += `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px">6200 LG</td>`;
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">${FormatHelper.currency(summeBrutto.toFixed(2))}</td>`;
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px">an</td>';
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px;text-align:left">2800 BK</td>';
      output += `<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px;text-align:right">${FormatHelper.currency(summeNetto.toFixed(2))}</td>`;
      output += "</tr><tr>";
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px"></td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px"></td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">4830 VFA</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">${FormatHelper.currency(summeSteuern.toFixed(2))}</td>`;
      output += "</tr><tr>";
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px"></td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px"></td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">4840 VSV</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">${FormatHelper.currency(summeANBeitrag.toFixed(2))}</td>`;
      output += "</tr></tbody></table>";
      output +=
        '<table style="border: 1px solid #ccc;white-space:nowrap;background-color:#fff;font-family:courier;min-width:550px;margin:0 0 6px;"><tbody><tr>';
      output +=
        '<td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px;min-width:120px">6400 AGASV</td>';
      output +=
        '<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px"></td>';
      output +=
        '<td style="text-align:center;width:100px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:50px">an</td>';
      output +=
        '<td style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">4840 VSV</td>';
      output += `<td style="text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;min-width:120px">${FormatHelper.currency(summeAGBeitrag.toFixed(2))}</td>`;
      output += "</tr></tbody></table>";

      document.getElementById("lohnjournalBuchungssatzContainer").innerHTML =
        output;

      loadLohnjournalData();
    },
  },
};

 // Generic receipt apply function
/**
  * Applies the selected template for the given receipt type and updates
  * the container (SVG/template) and follow-up scripts.
  *
  * @param {string} belegType Receipt type key.
  * @param {boolean} validationUeberspringen When true, skip input validation.
  * @returns {Promise<void>}
  */
async function applyBelegWithSVG(belegType, validationUeberspringen = false) {
  if (!validationUeberspringen && !validateBelegFormular()) return;

  const config = BELEG_APPLY_CONFIG[belegType];
  if (!config) {
    console.error("Unbekannter Belegtyp:", belegType);
    return;
  }

  const selectedTemplate = document.getElementById(config.svgDropdown)?.value;
  const container = document.getElementById(config.container);

  if (selectedTemplate && container) {
    try {
      const svgData = await loadSVGTemplate(selectedTemplate);
      container.innerHTML = "";
      container.appendChild(safelyParseSVG(svgData));
    } catch (error) {
      console.error("Fehler beim Laden der SVG-Vorlage:", error);
      return;
    }
  }

  if (config.dataFunction) {
    config.dataFunction();
  }

  // 3. Jahr-Script handhaben
  handleYearScript(config);
}

// Jahr-Script Handling (wiederverwendbar)
/**
  * Handles the optional “year script” behaviour for templates.
  *
  * @param {Object} config Apply config entry for the receipt template.
  * @returns {void}
  */
function handleYearScript(config) {
  if (!config.jahrCheckbox) return;

  const useScript = document.getElementById(config.jahrCheckbox)?.checked;
  const customDefs = config.customDefs
    ? document.getElementById(config.customDefs)
    : null;
  const rootSvg = customDefs ? customDefs.ownerSVGElement : null;
  const yearElements = document.querySelectorAll(`.${config.jahrClass}`);

  // Altes Script immer zuerst entfernen
  document.getElementById(config.scriptId)?.remove();

  if (!useScript) {
    const jahrInput = document.getElementById(config.jahrInput);
    yearElements.forEach((el) => {
      el.textContent = jahrInput?.value || "";
    });

    // Skript-Teile entfernen
    if (rootSvg) rootSvg.removeAttribute("onload");
  } else {
    const currentYear = new Date().getFullYear();
    yearElements.forEach((el) => {
      el.textContent = currentYear;
    });

    window[config.scriptFunction] = function () {
      document.querySelectorAll(`.${config.jahrClass}`).forEach((el) => {
        el.textContent = new Date().getFullYear();
      });
    };

    if (customDefs) {
      const script = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "script",
      );
      script.id = config.scriptId;
      script.textContent =
        "function " +
        config.scriptFunction +
        "() {" +
        'const elements = document.querySelectorAll(".' +
        config.jahrClass +
        '");' +
        "elements.forEach(function(el) { el.textContent = new Date().getFullYear(); });" +
        // View-Jahr + Offset (data-jahroffset), damit inline SVG immer das
        // richtige Jahr zeigt
        'const fj = document.querySelectorAll(".bescheidFristJahr");' +
        'fj.forEach(function(el) { el.textContent = new Date().getFullYear() + parseInt(el.getAttribute("data-jahroffset") || "0", 10); });' +
        "}";
      customDefs.appendChild(script);
    }

    if (rootSvg) rootSvg.setAttribute("onload", config.scriptFunction + "()");
  }
}
