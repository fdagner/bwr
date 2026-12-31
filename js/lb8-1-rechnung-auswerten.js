/**
 * @file Aufgabengenerator „Rechnung auswerten“.
 *
 * Der Lehrer wählt eine in der Sammlung gespeicherte Rechnung aus. Daraus
 * werden drei zufällige Wahr/Falsch-Aussagen (A–C) aus unterschiedlichen
 * Kategorien sowie die passende Lösung erzeugt.
 */
(function () {
  "use strict";

  let aktuellerBeleg = null;
  let aktuelleFakten = null;
  let aktuelleAussagen = [];
  let letzteSignatur = "";
  let aktuellesModellunternehmen = "";

  const KENNBUCHSTABEN = ["A", "B", "C"];
  const MOODLE_BELEG_PRAEFIX = "8.1-03#T";
  const TABELLE_STYLE =
    "width:100%;border-collapse:collapse;background:#fff;margin:0;font-size:0.97rem;line-height:1.5;";
  const TABELLE_ZELLE_STYLE =
    "border:1px solid #333;padding:8px 12px;vertical-align:top;text-align:left;";
  const TABELLE_KENNBUCHSTABE_STYLE =
    "border:1px solid #333;padding:8px 12px;width:36px;min-width:36px;text-align:center;vertical-align:middle;font-weight:700;background:#f2f5f9;";
  const TABELLE_KOPF_STYLE =
    "border:1px solid #333;padding:8px 12px;vertical-align:top;text-align:left;background:#f2f5f9;font-weight:600;";

  // Hilfsfunktionen für Formatierung und Belegauswertung
  /** Maskiert Sonderzeichen für sichere HTML-Ausgabe. */
  function htmlEsc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Erzeugt ein gestyltes Punkte-Tag für die Lösungsanzeige. */
  function punkteTag(punkte) {
    const n = Math.max(0, Number(punkte) || 0);
    return (
      '<span style="display:inline-block; padding:2px 10px; border-radius:12px; ' +
      "background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; " +
      'line-height:1.7; letter-spacing:0.02em; white-space:nowrap; vertical-align:middle; margin-left:8px;">' +
      `${n} ${n === 1 ? "Punkt" : "Punkte"}</span>`
    );
  }

  /** Rundet eine Zahl kaufmännisch auf zwei Dezimalstellen. */
  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  /** Parst eine Zahl tolerant im deutschen oder internationalen Format. */
  function parseZahl(value) {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : NaN;
    }
    let text = String(value == null ? "" : value)
      .trim()
      .replace(/\s/g, "");
    if (!text) return NaN;
    if (text.includes(",") && text.includes(".")) {
      text = text.replace(/\./g, "").replace(",", ".");
    } else if (text.includes(",")) {
      text = text.replace(",", ".");
    }
    const n = Number(text);
    return Number.isFinite(n) ? n : NaN;
  }

  /** Liefert den Zahlenwert oder einen Fallback bei ungültiger Eingabe. */
  function zahlOder(value, fallback) {
    const n = parseZahl(value);
    return Number.isFinite(n) ? n : fallback;
  }

  /** Formatiert einen Betrag als Euro-Währung. */
  function formatEuro(value) {
    if (typeof formatCurrency === "function") return formatCurrency(value);
    return (
      Number(value || 0)
        .toFixed(2)
        .replace(".", ",") + " €"
    );
  }

  /** Formatiert eine Zahl in deutscher Schreibweise mit optionalen Nachkommastellen. */
  function formatZahlDe(value, maxDigits) {
    const digits = maxDigits === undefined ? 2 : maxDigits;
    const n = Number(value);
    if (!Number.isFinite(n)) return "";
    return n.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits,
    });
  }

  /** Formatiert eine Zahl als Prozentwert im deutschen Format. */
  function formatProzent(value) {
    return formatZahlDe(value, 2) + " %";
  }

  /** Formatiert ein Date als TT.MM.JJJJ. */
  function formatDatum(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return "";
    /** Formatiert Zahlen zweistellig. */
    const p = (n) => String(n).padStart(2, "0");
    return `${p(date.getDate())}.${p(date.getMonth() + 1)}.${date.getFullYear()}`;
  }

  /** Addiert eine Anzahl Tage auf ein Datum. */
  function addDays(date, days) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return null;
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + Number(days || 0));
    return d;
  }

  /** Mischt eine Array-Kopie zufällig (Fisher-Yates). */
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Liefert ein zufälliges Element aus einer nicht leeren Liste. */
  function zufallsElement(list) {
    if (!Array.isArray(list) || !list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  /** Liest einen getrimmten Formularwert aus dem gespeicherten Beleg. */
  function feldWert(item, elementId) {
    const fields = item && item.formState && item.formState.fields;
    if (!fields || !Object.prototype.hasOwnProperty.call(fields, elementId)) {
      return "";
    }
    const info = fields[elementId];
    return String(info && info.value !== undefined ? info.value : "").trim();
  }

  /** Prüft, ob ein Formularfeld im gespeicherten Beleg vorhanden ist. */
  function hatFeld(item, elementId) {
    const fields = item && item.formState && item.formState.fields;
    return !!(
      fields &&
      Object.prototype.hasOwnProperty.call(fields, elementId)
    );
  }

  /** Extrahiert den sichtbaren Text aus SVG-/HTML-Markup eines Belegs. */
  function markupText(item) {
    const raw =
      (item && (item.svgContent || item.htmlContent)) ||
      (item &&
        item.content &&
        String(item.content).trim().startsWith("<") &&
        item.content) ||
      "";
    if (!raw) return "";
    const text = String(raw);
    try {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const t = doc.body ? doc.body.textContent : "";
      if (t) return t.replace(/\s+/g, " ");
    } catch (e) {
      /* Fallback unten */
    }
    return text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  }

  /** Liest den Text eines bestimmten Elements aus dem Beleg-Markup. */
  function belegElementText(item, elementId) {
    const raw =
      (item && (item.svgContent || item.htmlContent)) ||
      (item &&
        item.content &&
        String(item.content).trim().startsWith("<") &&
        item.content) ||
      "";
    if (!raw) return "";
    const markup = String(raw);
    try {
      const doc = new DOMParser().parseFromString(markup, "text/html");
      const el = doc.querySelector(`[id="${elementId}"]`);
      if (el) return String(el.textContent || "").replace(/\s+/g, " ").trim();
    } catch (e) {
      /* Fallback unten */
    }
    try {
      const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
      const el = doc.querySelector(`[id="${elementId}"]`);
      if (el) return String(el.textContent || "").replace(/\s+/g, " ").trim();
    } catch (e) {
      /* Fallback unten */
    }
    return "";
  }

  /** Sucht ein Unternehmen nach Namen in den geladenen YAML-Daten. */
  function findeUnternehmen(name) {
    const liste = Array.isArray(window.yamlData) ? window.yamlData : [];
    const gesucht = String(name || "").trim();
    if (!gesucht) return null;
    return (
      liste.find((c) => c && c.unternehmen && c.unternehmen.name === gesucht) ||
      null
    );
  }

  /** Wartet, bis die Unternehmensdaten geladen sind. */
  async function warteAufFirmen() {
    if (typeof window.companiesReady === "function") {
      try {
        await window.companiesReady();
        return;
      } catch (e) {
        /* Fallback unten */
      }
    }
    if (Array.isArray(window.yamlData) && window.yamlData.length) return;
    // Auf yamlDataLoaded warten, höchstens 1,5 Sekunden
    await new Promise((resolve) => {
      let fertig = false;
      /** Beendet das Warten auf die Unternehmensdaten. */
      const done = () => {
        if (fertig) return;
        fertig = true;
        resolve();
      };
      document.addEventListener("yamlDataLoaded", done, { once: true });
      setTimeout(done, 1500);
    });
  }

  /** Befüllt die Auswahl der Modellunternehmen aus den YAML-Daten. */
  function fuelleModellunternehmenSelect() {
    const select = document.getElementById("modellunternehmenSelect");
    if (!select) return;
    const unternehmen = (Array.isArray(window.yamlData) ? window.yamlData : [])
      .map((c) => c && c.unternehmen)
      .filter((u) => u && u.name);
    unternehmen.sort((a, b) => {
      const brancheA = a.branche || "";
      const brancheB = b.branche || "";
      if (brancheA !== brancheB) return brancheA.localeCompare(brancheB, "de");
      return (a.name || "").localeCompare(b.name || "", "de");
    });
    const gespeichert = (localStorage.getItem("myCompany") || "").trim();
    select.innerHTML =
      '<option value="">– Modellunternehmen wählen –</option>' +
      unternehmen
        .map((u) => {
          const anzeige = (
            u.branche
              ? `${u.branche} – ${u.name} ${u.rechtsform || ""}`
              : `${u.name} ${u.rechtsform || ""}`
          ).trim();
          return `<option value="${htmlEsc(u.name)}">${htmlEsc(anzeige)}</option>`;
        })
        .join("");
    select.value = unternehmen.some((u) => u.name === gespeichert)
      ? gespeichert
      : "";
    aktuellesModellunternehmen = select.value;
  }

  /** Liefert das aktuell ausgewählte Modellunternehmen. */
  function holeModellunternehmen() {
    const select = document.getElementById("modellunternehmenSelect");
    const selected = select ? String(select.value || "").trim() : "";
    return selected || aktuellesModellunternehmen.trim();
  }

  /**
   * Wertet die gespeicherten Formulardaten einer Rechnung aus.
   *
   * @param {Object} item Eintrag aus der Sammlung.
   * @returns {Object} Faktenobjekt für die Aussagen-Erzeugung.
   */
  function analysiereBeleg(item, modellName) {
    const sellerName = feldWert(item, "datenLieferer") || "Rechnungssteller";
    const buyerName = feldWert(item, "datenKunde") || "Kunde";
    const sellerCompany = findeUnternehmen(sellerName);
    const buyerCompany = findeUnternehmen(buyerName);
    const modell =
      String(modellName || holeModellunternehmen() || "").trim();
    const modellKlein = modell.toLowerCase();
    const istAusgang =
      !!modell && String(sellerName).trim().toLowerCase() === modellKlein;
    const istEingang =
      !!modell && String(buyerName).trim().toLowerCase() === modellKlein;
    const perspektive = istAusgang
      ? "ausgang"
      : istEingang
        ? "eingang"
        : "";
    const modellCompany = istAusgang
      ? sellerCompany
      : istEingang
        ? buyerCompany
        : findeUnternehmen(modell);

    const bezugskosten = zahlOder(feldWert(item, "bezugskostenInput"), 0);
    const rabatt = zahlOder(feldWert(item, "rabattInput"), 0);
    const menge1 = zahlOder(feldWert(item, "mengeInput"), 0);
    const preis1 = zahlOder(feldWert(item, "einzelpreisInput"), 0);
    const menge2 = zahlOder(feldWert(item, "mengeInput2"), 0);
    const preis2 = zahlOder(feldWert(item, "einzelpreisInput2"), 0);

    const zwischensumme = round2(menge1 * preis1 + menge2 * preis2);
    const rabattBetrag = round2((zwischensumme * rabatt) / 100);
    const nettowert = round2(zwischensumme - rabattBetrag + bezugskosten);
    const ustSatz = zahlOder(feldWert(item, "umsatzsteuerInput"), 19);
    const ustBetrag = ustSatz > 0 ? round2((nettowert * ustSatz) / 100) : 0;
    const bruttobetrag = round2(nettowert + ustBetrag);
    const hatSummen = zwischensumme > 0;

    const tag = parseInt(feldWert(item, "tag"), 10);
    const monat = parseInt(feldWert(item, "monat"), 10);
    const jahr = parseInt(feldWert(item, "jahr"), 10);
    let rechnungsdatum = null;
    if (
      Number.isInteger(tag) &&
      Number.isInteger(monat) &&
      Number.isInteger(jahr) &&
      monat >= 1 &&
      monat <= 12 &&
      tag >= 1 &&
      tag <= 31
    ) {
      const d = new Date(jahr, monat - 1, tag);
      if (
        d.getFullYear() === jahr &&
        d.getMonth() === monat - 1 &&
        d.getDate() === tag
      ) {
        rechnungsdatum = d;
      }
    }

    const zahlungsziel = zahlOder(feldWert(item, "zahlungszielInput"), 30);
    const skonto = zahlOder(feldWert(item, "skontoInput"), 0);
    const skontofrist = zahlOder(feldWert(item, "skontofristInput"), 0);
    const faelligkeit = rechnungsdatum
      ? addDays(rechnungsdatum, zahlungsziel)
      : null;
    const skontoEnde =
      rechnungsdatum && skonto > 0 && skontofrist > 0
        ? addDays(rechnungsdatum, skontofrist)
        : null;

    const text = markupText(item);
    let lieferbedingung = "";
    if (hatFeld(item, "lieferbedingungInput")) {
      const wert = feldWert(item, "lieferbedingungInput").toLowerCase();
      const checked = wert === "1" || wert === "true";
      if (checked) {
        lieferbedingung = bezugskosten > 0 ? "ab Werk" : "frei Haus";
      }
    } else if (/frei\s+Haus/i.test(text)) {
      lieferbedingung = "frei Haus";
    } else if (/ab\s+Werk/i.test(text)) {
      lieferbedingung = "ab Werk";
    }

    let eigentumsvorbehalt = false;
    if (hatFeld(item, "eigentumsvorbehaltInput")) {
      const wert = feldWert(item, "eigentumsvorbehaltInput").toLowerCase();
      eigentumsvorbehalt = wert === "1" || wert === "true";
    } else {
      eigentumsvorbehalt = /eigentumsvorbehalt/i.test(text);
    }

    return {
      item,
      sellerName,
      buyerName,
      sellerCompany,
      buyerCompany,
      modellName: modell,
      modellCompany,
      perspektive,
      artikel: feldWert(item, "artikelInput") || "Ware",
      bezugskosten,
      rabatt,
      zwischensumme,
      nettowert,
      ustSatz,
      ustBetrag,
      bruttobetrag,
      hatSummen,
      rechnungsdatum,
      zahlungsziel,
      skonto,
      skontofrist,
      faelligkeit,
      skontoEnde,
      lieferbedingung,
      eigentumsvorbehalt,
      hatReinNetto: /rein\s+netto/i.test(text),
      hatUstIdNr: /ust[\s-]*id\s*nr/i.test(text),
    };
  }

  // Kategorien mit Antwortkandidaten für die Aussagen aufbauen
  /** Erstellt einen Antwortkandidaten mit Text, Korrektheit und Begründung. */
  function kandidat(text, korrekt, begruendung) {
    return { text, korrekt, begruendung };
  }

  /** Erzeugt Aussagen zur Lieferbedingung (ab Werk / frei Haus). */
  function kategorieLieferbedingung(f) {
    if (!f.lieferbedingung) return null;
    const istAbWerk = f.lieferbedingung === "ab Werk";
    const istEingang = f.perspektive === "eingang";
    const modellName = f.modellName || (istEingang ? f.buyerName : f.sellerName);
    const kostenName = istEingang
      ? `„${f.modellName || f.buyerName}“`
      : `„${f.sellerName}“`;
    const grund = istAbWerk
      ? `Bei „ab Werk“ trägt der Käufer die Transportkosten; im Beleg sind ${formatEuro(
          f.bezugskosten,
        )} Bezugskosten ausgewiesen.`
      : "Im Beleg ist „frei Haus“ angegeben; der Verkäufer trägt die Kosten der Lieferung.";
    return {
      name: "Lieferbedingung",
      candidates: [
        kandidat(
          "Der Fachbegriff für die vereinbarte Lieferbedingung lautet „ab Werk“.",
          istAbWerk,
          istAbWerk
            ? `Im Beleg ist die Lieferbedingung „ab Werk“ angegeben; die Bezugskosten von ${formatEuro(
                f.bezugskosten,
              )} trägt der Käufer.`
            : "Im Beleg ist „frei Haus“ statt „ab Werk“ angegeben; Bezugskosten fallen nicht an.",
        ),
        kandidat(
          `${kostenName} trägt die Kosten der Lieferung.`,
          istEingang ? istAbWerk : !istAbWerk,
          grund,
        ),
        kandidat(
          `„${modellName}“ muss die Kosten für die Lieferung nicht übernehmen.`,
          istEingang ? !istAbWerk : istAbWerk,
          grund,
        ),
      ],
    };
  }

  /** Erzeugt Aussagen zum Eigentumsvorbehalt. */
  function kategorieEigentumsvorbehalt(f) {
    const seller = `„${f.sellerName}“`;
    const istEingang = f.perspektive === "eingang";
    const modell = `„${f.modellName || f.buyerName}“`;
    const hatVorbehalt = !!f.eigentumsvorbehalt;
    const sicherungsSatz = istEingang
      ? `Beim vorliegenden Eigentumsvorbehalt wird ${modell} erst mit vollständiger Zahlung Eigentümer der Ware.`
      : `Beim vorliegenden Eigentumsvorbehalt sichert sich ${seller} das Eigentum an der Ware bis zur vollständigen Zahlung.`;
    return {
      name: "Eigentumsvorbehalt",
      candidates: [
        kandidat(
          "Im Beleg ist ein Eigentumsvorbehalt festgelegt.",
          hatVorbehalt,
          hatVorbehalt
            ? "Im Beleg ist ein Eigentumsvorbehalt vereinbart."
            : "Im Beleg ist kein Eigentumsvorbehalt vereinbart.",
        ),
        kandidat(
          sicherungsSatz,
          hatVorbehalt,
          hatVorbehalt
            ? `Wegen des Eigentumsvorbehalts bleibt ${seller} bis zur vollständigen Bezahlung Eigentümer der Ware.`
            : "Im Beleg ist kein Eigentumsvorbehalt vereinbart.",
        ),
        kandidat(
          "Im Beleg ist kein Eigentumsvorbehalt festgelegt.",
          !hatVorbehalt,
          hatVorbehalt
            ? "Im Beleg ist ein Eigentumsvorbehalt vereinbart."
            : "Im Beleg ist kein Eigentumsvorbehalt vereinbart.",
        ),
      ],
    };
  }

  /** Bestimmt Rechtsformgruppe, Artikel und Bezeichnung aus der Rechtsform. */
  function rechtsformInfo(u) {
    if (!u) return null;
    const rf = String(u.rechtsform || "").trim();
    if (!rf) return null;
    const klein = rf.toLowerCase().replace(/\s+/g, " ").trim();
    if (/^e\.?\s*k/.test(klein) || klein === "ek") {
      return {
        gruppe: "Einzelunternehmen",
        artikel: "ein",
        rechtsform: rf,
      };
    }
    // Personengesellschaften vor Kapitalgesellschaften prüfen, damit
    // z. B. „GmbH & Co. KG“ als Personengesellschaft gilt.
    if (/(^|\s)(ohg|kg|gbr|partg|partgmbb)(\s|$)/.test(klein)) {
      return {
        gruppe: "Personengesellschaft",
        artikel: "eine",
        rechtsform: rf,
      };
    }
    if (/(^|\s)(gmbh|ug|ag|kgaa|se|ggmbh)(\s|$)/.test(klein)) {
      return {
        gruppe: "Kapitalgesellschaft",
        artikel: "eine",
        rechtsform: rf,
      };
    }
    return null;
  }

  /** Erzeugt Aussagen zu Rechtsformen und gesellschaftsrechtlichen Begriffen. */
  function kategorieRechtsform(f) {
    const firmen = [];
    [f.sellerCompany, f.buyerCompany].forEach((firma) => {
      const u = firma && firma.unternehmen;
      if (!u) return;
      const name = String(u.name || "").trim();
      if (!name) return;
      if (firmen.some((x) => String(x.unternehmen.name || "").trim() === name)) {
        return;
      }
      if (!rechtsformInfo(u)) return;
      firmen.push(firma);
    });

    const typen = [
      { label: "Einzelunternehmen", artikel: "ein", plural: "Einzelunternehmen" },
      {
        label: "Kapitalgesellschaft",
        artikel: "eine",
        plural: "Kapitalgesellschaften",
      },
      {
        label: "Personengesellschaft",
        artikel: "eine",
        plural: "Personengesellschaften",
      },
    ];
    const candidates = [];

    firmen.forEach((firma) => {
      const u = firma.unternehmen;
      const name = String(u.name || "").trim();
      const info = rechtsformInfo(u);
      if (!info) return;
      typen.forEach((typ) => {
        const istRichtig = typ.label === info.gruppe;
        const aussage = `„${name}“ ist ${typ.artikel} ${typ.label}.`;
        const begruendung = istRichtig
          ? `„${name}“ hat den Rechtsformzusatz „${info.rechtsform}“; damit ist das Unternehmen ${typ.artikel} ${typ.label}.`
          : `„${name}“ hat den Rechtsformzusatz „${info.rechtsform}“ und ist ${info.artikel} ${info.gruppe}, nicht ${typ.artikel} ${typ.label}.`;
        candidates.push(kandidat(aussage, istRichtig, begruendung));
      });
    });

    /** Normalisiert die Rechtsform für den Vergleich. */
    const normalisiereRechtsform = (u) =>
      String((u && u.rechtsform) || "")
        .toLowerCase()
        .replace(/\./g, "")
        .replace(/\s+/g, " ")
        .trim();
    const hatGmbH = firmen.some((firma) =>
      normalisiereRechtsform(firma.unternehmen).includes("gmbh"),
    );
    const hatEk = firmen.some((firma) => {
      const rf = normalisiereRechtsform(firma.unternehmen);
      return /^e\s*k$/.test(rf) || /^e\s*kfr$/.test(rf);
    });
    const hatEkfr = firmen.some((firma) =>
      /^e\s*kfr$/.test(normalisiereRechtsform(firma.unternehmen)),
    );
    const agFirmen = firmen.filter((firma) =>
      /^(ag|aktiengesellschaft)$/.test(
        normalisiereRechtsform(firma.unternehmen),
      ),
    );

    if (hatGmbH) {
      candidates.push(
        kandidat(
          "Die Abkürzung „GmbH“ steht für „Genossenschaft mit beschränkter Haftung“.",
          false,
          "GmbH steht für „Gesellschaft mit beschränkter Haftung“; eine Genossenschaft wird mit „eG“ abgekürzt.",
        ),
        kandidat(
          "Die Abkürzung „GmbH“ steht für „Gesellschaft mit beschränkter Haftung“.",
          true,
          "GmbH ist die Abkürzung für „Gesellschaft mit beschränkter Haftung“.",
        ),
      );
    }
    if (hatEk) {
      candidates.push(
        kandidat(
          "Die Abkürzung „e. K.“ steht für „eingetragener Kaufmann“.",
          true,
          "e. K. steht für „eingetragener Kaufmann“; bei einer Frau wird „e. Kfr.“ für „eingetragene Kauffrau“ verwendet.",
        ),
        kandidat(
          "Die Abkürzung „e. K.“ beim Einzelunternehmen steht für „einzelner Kaufmann“.",
          false,
          "Die Abkürzung e. K. steht für „eingetragener Kaufmann“ (bzw. e. Kfr. für „eingetragene Kauffrau“), nicht für „einzelner Kaufmann“.",
        ),
      );
    }
    if (hatEkfr) {
      candidates.push(
        kandidat(
          "Die Abkürzung „e. Kfr.“ steht für „eingetragene Kauffrau“.",
          true,
          "e. Kfr. ist die Abkürzung für „eingetragene Kauffrau“.",
        ),
      );
    }
    if (agFirmen.length) {
      candidates.push(
        kandidat(
          "Die Aktionäre einer AG sind Eigentümer des Unternehmens.",
          true,
          "Bei einer Aktiengesellschaft (AG) sind die Aktionäre die Eigentümer des Unternehmens.",
        ),
        kandidat(
          "Die Aktionäre einer AG sind nicht Eigentümer, sondern Gläubiger des Unternehmens.",
          false,
          "Die Aktionäre sind Eigentümer der AG; Gläubiger sind z. B. Banken oder Anleihegläubiger.",
        ),
        kandidat(
          "Eine AG kann sich Kapital durch die Ausgabe neuer Aktien beschaffen.",
          true,
          "Eine Aktiengesellschaft kann durch die Ausgabe neuer Aktien Eigenkapital am Kapitalmarkt beschaffen.",
        ),
        kandidat(
          "Eine AG kann sich kein Kapital durch die Ausgabe neuer Aktien beschaffen.",
          false,
          "Die Ausgabe neuer Aktien ist für eine AG eine Möglichkeit, Kapital zu beschaffen.",
        ),
      );
    }

    const geordnet = firmen.slice().sort((a, b) => {
      const aModell = a === f.modellCompany ? 1 : 0;
      const bModell = b === f.modellCompany ? 1 : 0;
      return bModell - aModell;
    });
    if (geordnet.length >= 2) {
      const u1 = geordnet[0].unternehmen;
      const u2 = geordnet[1].unternehmen;
      const i1 = rechtsformInfo(u1);
      const i2 = rechtsformInfo(u2);
      if (i1 && i2) {
        const name1 = String(u1.name || "").trim();
        const name2 = String(u2.name || "").trim();
        typen.forEach((typ) => {
          const beide = i1.gruppe === typ.label && i2.gruppe === typ.label;
          const aussage = `Sowohl „${name1}“ als auch „${name2}“ sind jeweils als ${typ.label} im Handelsregister eingetragen.`;
          const begruendung = beide
            ? `„${name1}“ hat den Rechtsformzusatz „${i1.rechtsform}“ und „${name2}“ den Rechtsformzusatz „${i2.rechtsform}“; beide sind ${typ.plural}.`
            : `„${name1}“ ist ${i1.artikel} ${i1.gruppe} (${i1.rechtsform}), „${name2}“ ist ${i2.artikel} ${i2.gruppe} (${i2.rechtsform}); sie sind daher nicht beide ${typ.plural}.`;
          candidates.push(kandidat(aussage, beide, begruendung));
        });
      }
    }

    const modell = f.modellCompany && f.modellCompany.unternehmen;
    if (modell) {
      const info = rechtsformInfo(modell);
      if (info && info.gruppe === "Einzelunternehmen") {
        const name = modell.name || f.modellName || f.sellerName;
        const rf = info.rechtsform;
        const inhaber = String(modell.inhaber || "").trim();
        const falsch = inhaber
          ? `${inhaber} haftet ausschließlich mit dem Geschäftsvermögen.`
          : `Bei „${name}“ (${rf}) ist die Haftung auf das Geschäftsvermögen beschränkt.`;
        const wahr = inhaber
          ? `${inhaber} haftet auch mit dem Privatvermögen.`
          : `Bei „${name}“ (${rf}) ist die Haftung nicht auf das Geschäftsvermögen beschränkt.`;
        candidates.push(
          kandidat(
            wahr,
            true,
            `„${name}“ ist ein Einzelunternehmen (${rf}); die Inhaberhaftung erstreckt sich auch auf das Privatvermögen.`,
          ),
          kandidat(
            falsch,
            false,
            `„${name}“ ist ein Einzelunternehmen (${rf}); die Haftung ist nicht auf das Geschäftsvermögen beschränkt.`,
          ),
        );
        if (inhaber) {
          const vollname = `${name} ${rf}`.trim();
          candidates.push(
            kandidat(
              `Die alleinige Verantwortung für die Geschäftsführung im Einzelunternehmen „${vollname}“ hat ${inhaber}.`,
              true,
              `„${name}“ ist ein Einzelunternehmen (${rf}); Inhaber ${inhaber} führt die Geschäfte allein.`,
            ),
          );
        }
      }
    }

    if (!candidates.length) return null;
    return { name: "Rechtsform", candidates };
  }

  /** Erzeugt Aussagen zum Zahlungsziel und Fälligkeitsdatum. */
  function kategorieZahlungsziel(f) {
    if (!f.faelligkeit) return null;
    const datum = formatDatum(f.faelligkeit);
    let falschesDatum;
    if (f.skontoEnde && formatDatum(f.skontoEnde) !== datum) {
      falschesDatum = formatDatum(f.skontoEnde);
    } else {
      falschesDatum = formatDatum(addDays(f.faelligkeit, 7));
    }
    const istEingang = f.perspektive === "eingang";
    const modell = `„${f.modellName || f.buyerName}“`;
    const text = istEingang
      ? `Der Lieferant „${f.sellerName}“ gewährt ${modell} ein Zahlungsziel bis zum DATUM.`
      : `„${f.modellName || f.sellerName}“ gewährt ein Zahlungsziel bis zum DATUM.`;
    const grund = f.rechnungsdatum
      ? `Rechnungsdatum ${formatDatum(
          f.rechnungsdatum,
        )} + ${formatZahlDe(f.zahlungsziel, 0)} Tage Zahlungsziel.`
      : `Zahlungsziel: ${formatZahlDe(f.zahlungsziel, 0)} Tage.`;
    return {
      name: "Zahlungsziel",
      candidates: [
        kandidat(
          text.replace("DATUM", datum),
          true,
          `Das Zahlungsziel endet am ${datum}. ${grund}`,
        ),
        kandidat(
          text.replace("DATUM", falschesDatum),
          false,
          `Das Zahlungsziel endet nicht am ${falschesDatum}, sondern am ${datum}. ${grund}`,
        ),
        kandidat(
          "Ohne Angabe des Zahlungsziels wäre die Rechnung sofort nach Eingang fällig.",
          true,
          "Ist kein Zahlungsziel vereinbart, ist die Rechnung sofort fällig.",
        ),
        kandidat(
          "Ohne Angabe des Zahlungsziels wäre die Rechnung erst nach 30 Tagen fällig.",
          false,
          "Ist kein Zahlungsziel vereinbart, ist die Rechnung sofort fällig; eine Frist von 30 Tagen gilt nicht automatisch.",
        ),
      ],
    };
  }

  /** Erzeugt Aussagen zu Skonto, Skontofrist und Abzugsmöglichkeiten. */
  function kategorieSkonto(f) {
    const hatSkonto = f.skonto > 0 && f.skontofrist > 0;
    const istEingang = f.perspektive === "eingang";
    const kundeName =
      belegElementText(f.item, "nameKunde") ||
      (f.buyerCompany &&
      f.buyerCompany.unternehmen &&
      f.buyerCompany.unternehmen.name
        ? `${f.buyerCompany.unternehmen.name} ${
            f.buyerCompany.unternehmen.rechtsform || ""
          }`.trim()
        : "") ||
      f.buyerName;
    const lieferantName =
      belegElementText(f.item, "nameLieferer") || f.sellerName;
    const modell = `„${kundeName}“`;
    const wer = istEingang
      ? `Der Lieferant „${lieferantName}“`
      : `„${lieferantName}“`;
    const wem = istEingang ? modell : "dem Kunden";
    const zahler = kundeName;
    const grund = hatSkonto
      ? `Im Beleg sind ${formatProzent(
          f.skonto,
        )} Skonto bei Zahlung innerhalb von ${formatZahlDe(
          f.skontofrist,
          0,
        )} Tagen vereinbart.`
      : "Im Beleg sind 0 % Skonto bzw. keine Skontofrist angegeben.";
    const candidates = [
      kandidat(
        `${wer} gewährt ${wem} einen Anreiz für eine schnellere Bezahlung.`,
        hatSkonto,
        grund,
      ),
      kandidat(
        `${wer} gewährt ${wem} keinen Anreiz für eine schnellere Bezahlung.`,
        !hatSkonto,
        grund,
      ),
      kandidat(
        `„${kundeName}“ darf den Rabatt nur bei frühzeitiger Zahlung abziehen.`,
        false,
        hatSkonto
          ? `Bei frühzeitiger Zahlung wird Skonto (${formatProzent(
              f.skonto,
            )} innerhalb von ${formatZahlDe(
              f.skontofrist,
              0,
            )} Tagen) abgezogen; Rabatt ist ein Preisnachlass und nicht an die Zahlungsfrist gebunden.`
          : "Rabatt ist ein Preisnachlass und wird unabhängig von der Zahlungsfrist gewährt; nur Skonto kann bei frühzeitiger Zahlung abgezogen werden.",
      ),
    ];
    if (hatSkonto && f.skontoEnde && zahler) {
      const datumSkonto = formatDatum(f.skontoEnde);
      const datumDanach = formatDatum(addDays(f.skontoEnde, 1));
      candidates.push(
        kandidat(
          `Gibt „${zahler}“ die Online-Überweisung zur Bezahlung der Rechnung am ${datumDanach} in Auftrag, so ist ein Skontoabzug von ${formatProzent(
            f.skonto,
          )} möglich.`,
          false,
          `Die Skontofrist endet am ${datumSkonto}; am ${datumDanach} ist kein Skontoabzug mehr möglich.`,
        ),
        kandidat(
          `Gibt „${zahler}“ die Online-Überweisung zur Bezahlung der Rechnung am ${datumSkonto} in Auftrag, so ist ein Skontoabzug von ${formatProzent(
            f.skonto,
          )} möglich.`,
          true,
          `Die Skontofrist endet am ${datumSkonto}; bei Zahlung bis zu diesem Datum sind ${formatProzent(
            f.skonto,
          )} Skonto möglich.`,
        ),
      );
    }
    return { name: "Skonto", candidates };
  }

  /** Erzeugt Aussagen zur Zahlungsbedingung „rein netto“. */
  function kategorieReinNetto(f) {
    if (!f.faelligkeit || !f.hatReinNetto) return null;
    const tage = formatZahlDe(f.zahlungsziel, 0);
    const istEingang = f.perspektive === "eingang";
    const modell = `„${f.modellName || f.buyerName}“`;
    const zahler = istEingang ? modell : `der Kunde „${f.buyerName}“`;
    const empfaenger = istEingang
      ? `„${f.sellerName}“`
      : `„${f.modellName || f.sellerName}“`;
    return {
      name: "Zahlungsbedingung",
      candidates: [
        kandidat(
          `Der Vermerk „rein netto“ bedeutet, dass ${zahler} den Rechnungsbetrag ohne Abzug innerhalb von ${tage} Tagen an ${empfaenger} bezahlen muss.`,
          true,
          `„Rein netto“ heißt: Der Rechnungsbetrag wird ohne Skontoabzug innerhalb von ${tage} Tagen bezahlt.`,
        ),
        kandidat(
          `Der Vermerk „rein netto“ bedeutet, dass ${zahler} ausschließlich den Warenwert netto innerhalb von ${tage} Tagen an ${empfaenger} bezahlen muss.`,
          false,
          `„Rein netto“ bezieht sich auf den gesamten Rechnungsbetrag ohne Abzug – nicht ausschließlich auf den Warenwert netto.`,
        ),
        kandidat(
          `Der Vermerk „rein netto“ bedeutet, dass ${zahler} innerhalb von ${tage} Tagen ohne Umsatzsteuer zahlt.`,
          false,
          `„Rein netto“ heißt: Der Rechnungsbetrag einschließlich Umsatzsteuer wird ohne Skontoabzug innerhalb von ${tage} Tagen bezahlt.`,
        ),
      ],
    };
  }

  /** Erzeugt Aussagen zu Rabatt und Sofortrabatt. */
  function kategorieRabatt(f) {
    const istEingang = f.perspektive === "eingang";
    const geber = istEingang
      ? `Der Lieferant „${f.sellerName}“`
      : `„${f.modellName || f.sellerName}“`;
    const hatRabatt = f.rabatt > 0;
    const rabattInfo = hatRabatt
      ? `Im Beleg sind ${formatProzent(f.rabatt)} Rabatt ausgewiesen.`
      : "Im Beleg ist kein Rabatt ausgewiesen.";
    return {
      name: "Rabatt",
      candidates: [
        kandidat(
          `${geber} gewährt einen Rabatt. Ein Beispiel hierfür ist der Treuerabatt.`,
          hatRabatt,
          hatRabatt
            ? `${rabattInfo} Rabatte werden sofort vom Rechnungsbetrag abgezogen; der Treuerabatt ist eine Form des Rabatts und damit ein Sofortrabatt.`
            : `${rabattInfo} Der Treuerabatt ist zwar eine Rabattart, wird hier aber nicht gewährt.`,
        ),
        kandidat(
          `${geber} gewährt einen Sofortrabatt. Ein Beispiel hierfür ist der Treuerabatt.`,
          hatRabatt,
          hatRabatt
            ? `${rabattInfo} Rabatte werden sofort vom Rechnungsbetrag abgezogen (Sofortrabatt); der Treuerabatt ist ein Beispiel dafür.`
            : `${rabattInfo} Ohne Rabatt im Beleg wird auch kein Sofortrabatt gewährt; der Treuerabatt ist ein Beispiel für einen Sofortrabatt.`,
        ),
        kandidat(
          `${geber} gewährt keinen Sofortrabatt.`,
          !hatRabatt,
          hatRabatt
            ? `${rabattInfo} Rabatte werden sofort abgezogen und sind daher Sofortrabatte.`
            : `${rabattInfo} Daher wird kein Sofortrabatt gewährt.`,
        ),
      ],
    };
  }

  /** Erzeugt Aussagen zu Umsatzsteuer und USt-IdNr. */
  function kategorieUmsatzsteuer(f) {
    const candidates = [];
    if (f.hatUstIdNr) {
      candidates.push(
        kandidat(
          "Die Abkürzung USt-IdNr. steht für Umsatzsteuer-Identifikationsnummer.",
          true,
          "USt-IdNr. ist die Abkürzung für Umsatzsteuer-Identifikationsnummer.",
        ),
        kandidat(
          "Die Abkürzung USt-IdNr. steht für Steuernummer.",
          false,
          "USt-IdNr. steht für Umsatzsteuer-Identifikationsnummer; die Steuernummer ist davon zu unterscheiden.",
        ),
      );
    }
    if (f.hatSummen && f.artikel && f.artikel !== "Ware") {
      const istErmaessigt = f.ustSatz === 7;
      candidates.push(
        kandidat(
          `Der Verkauf von „${f.artikel}“ unterliegt dem ermäßigten Umsatzsteuersatz.`,
          istErmaessigt,
          istErmaessigt
            ? `Im Beleg wurden „${f.artikel}“ mit 7 % Umsatzsteuer (ermäßigter Steuersatz) abgerechnet.`
            : `Im Beleg wurden „${f.artikel}“ mit ${formatProzent(
                f.ustSatz,
              )} Umsatzsteuer abgerechnet; der ermäßigte Umsatzsteuersatz beträgt 7 %.`,
        ),
      );
    }
    if (!candidates.length) return null;
    return { name: "Umsatzsteuer", candidates };
  }

  /** Erzeugt Aussagen zur gesetzlichen Aufbewahrungsfrist. */
  function kategorieAufbewahrung() {
    const jahre =
      Number(window.AUFBEWAHRUNG_BUCHUNGSBELEGE) > 0
        ? Number(window.AUFBEWAHRUNG_BUCHUNGSBELEGE)
        : 8;
    return {
      name: "Aufbewahrung",
      candidates: [
        kandidat(
          `Gemäß den Grundsätzen ordnungsgemäßer Buchführung muss dieser Beleg ${jahre} Jahre lang aufbewahrt werden.`,
          true,
          `Rechnungen bzw. Buchungsbelege müssen nach den Grundsätzen ordnungsgemäßer Buchführung derzeit ${jahre} Jahre lang aufbewahrt werden.`,
        ),
        kandidat(
          "Gemäß den Grundsätzen ordnungsgemäßer Buchführung muss dieser Beleg zwei Jahre lang aufbewahrt werden.",
          false,
          `Rechnungen bzw. Buchungsbelege müssen derzeit ${jahre} Jahre lang aufbewahrt werden, nicht zwei Jahre.`,
        ),
      ],
    };
  }

  /** Erzeugt Aussagen zum Verwendungszweck von Überweisungen. */
  function kategorieZahlungsverkehr() {
    return {
      name: "Zahlungsverkehr",
      candidates: [
        kandidat(
          "Die Angabe der Rechnungsnummer im Verwendungszweck einer Überweisung erleichtert dem Empfänger der Zahlung die Zuordnung des Geldbetrages.",
          true,
          "Die Rechnungsnummer im Verwendungszweck ermöglicht dem Empfänger eine eindeutige Zuordnung der Zahlung zur Rechnung.",
        ),
        kandidat(
          "Die Angabe der Rechnungsnummer im Verwendungszweck einer Überweisung erschwert dem Empfänger der Zahlung die Zuordnung des Geldbetrages.",
          false,
          "Die Rechnungsnummer erleichtert die Zuordnung der Zahlung zur Rechnung; sie erschwert sie nicht.",
        ),
      ],
    };
  }

  /** Sammelt alle für den Beleg verfügbaren Aussagen-Kategorien. */
  function baueKategorien(fakten) {
    return [
      kategorieLieferbedingung(fakten),
      kategorieEigentumsvorbehalt(fakten),
      kategorieRechtsform(fakten),
      kategorieZahlungsziel(fakten),
      kategorieSkonto(fakten),
      kategorieReinNetto(fakten),
      kategorieRabatt(fakten),
      kategorieUmsatzsteuer(fakten),
      kategorieAufbewahrung(fakten),
      kategorieZahlungsverkehr(fakten),
    ].filter(Boolean);
  }

  /**
   * Wählt drei Aussagen aus unterschiedlichen Kategorien mit mindestens einer
   * wahren und einer falschen Aussage aus.
   *
   * @param {Array<Object>} kategorien Verfügbare Kategorien.
   * @returns {Array<Object>} Drei gemischte Aussagen A–C.
   */
  function waehleAussagen(kategorien) {
    const pool = (kategorien || []).filter(
      (k) => k && Array.isArray(k.candidates) && k.candidates.length,
    );
    if (pool.length < 3) return [];

    for (let versuch = 0; versuch < 600; versuch++) {
      const auswahlKategorien = shuffle(pool).slice(0, 3);
      const auswahl = auswahlKategorien.map((kategorie) => {
        const kandidat = zufallsElement(kategorie.candidates);
        return {
          kategorie: kategorie.name,
          text: kandidat.text,
          korrekt: !!kandidat.korrekt,
          begruendung: kandidat.begruendung,
        };
      });
      if (!auswahl.some((a) => a.korrekt)) continue;
      if (!auswahl.some((a) => !a.korrekt)) continue;
      const signatur = auswahl
        .map((a) => a.text)
        .sort()
        .join("|");
      if (signatur === letzteSignatur && versuch < 500) continue;
      letzteSignatur = signatur;
      return shuffle(auswahl).map((aussage, index) => ({
        ...aussage,
        kennbuchstabe: KENNBUCHSTABEN[index],
      }));
    }
    return [];
  }

  // Belegauswahl, Vorschau und Editor-Ausgabe
  /** Prüft, ob ein Sammlungseintrag eine Rechnung (kein Angebot/Gutschrift) ist. */
  function istRechnung(item) {
    if (!item || typeof item !== "object") return false;
    const typ = item.belegType || (item.formState && item.formState.belegType);
    if (typ && typ !== "rechnung") return false;

    const vorlage = feldWert(item, "svgDropdown").toLowerCase();
    if (/(angebot|gutschrift|kostenvoranschlag|kostensch)/.test(vorlage)) {
      return false;
    }

    const text = markupText(item);
    if (/(angebot|gutschrift|kostenvoranschlag|kostensch)/i.test(text)) {
      return false;
    }

    if (typ === "rechnung") return true;
    return /rechnung/i.test(String(item.title || "")) || /rechnung/i.test(text);
  }

  /** Erstellt die HTML-Vorschau eines gespeicherten Belegs. */
  function belegVorschauHtml(item) {
    const markup =
      (item && (item.svgContent || item.htmlContent)) ||
      (item &&
        item.content &&
        String(item.content).trim().startsWith("<") &&
        item.content);
    if (markup) return belegVorschauMitBreite(String(markup));
    if (item && item.pngContent) {
      return `<img src="${htmlEsc(
        item.pngContent,
      )}" alt="Rechnung" style="width:600px;max-width:100%;height:auto;display:block;margin:0 auto;" />`;
    }
    if (item && item.thumbnail) {
      return belegVorschauMitBreite(String(item.thumbnail));
    }
    return "<p>Für diesen Beleg ist keine Vorschau gespeichert.</p>";
  }

  /** Bettet Beleg-Markup mit fester Anzeigebreite für die Vorschau ein. */
  function belegVorschauMitBreite(markup) {
    const halter = document.createElement("div");
    halter.innerHTML = markup;
    let ziel = halter.querySelector("svg, img");
    if (ziel && ziel.tagName.toLowerCase() === "svg") {
      const vorbereiten = window.bereiteSvgMarkupFuerExport;
      if (typeof vorbereiten === "function") {
        const fertig = vorbereiten(ziel.outerHTML);
        if (fertig) {
          const tmp = document.createElement("div");
          tmp.innerHTML = fertig;
          const neuesSvg = tmp.querySelector("svg");
          if (neuesSvg) {
            ziel.replaceWith(neuesSvg);
            ziel = neuesSvg;
          }
        }
      }
    }
    if (ziel) {
      const istSvg = ziel.tagName.toLowerCase() === "svg";
      if (istSvg) {
        // Anzeigegröße auch als Attribute setzen. Sonst kombiniert
        // LibreOffice beim Einfügen die CSS-Breite (600px) mit der alten
        // SVG-Höhe (z. B. 1050) und verzerrt den Beleg.
        const vb = (ziel.getAttribute("viewBox") || "")
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        let vw = vb.length === 4 && vb[2] > 0 ? vb[2] : 0;
        let vh = vb.length === 4 && vb[3] > 0 ? vb[3] : 0;
        if (
          (!vw || !vh) &&
          ziel.getAttribute("width") &&
          ziel.getAttribute("height")
        ) {
          vw = parseFloat(ziel.getAttribute("width")) || 0;
          vh = parseFloat(ziel.getAttribute("height")) || 0;
        }
        if (vw > 0 && vh > 0) {
          ziel.setAttribute("width", "600");
          ziel.setAttribute("height", String(Math.round((600 * vh) / vw)));
        }
      }
      ziel.style.width = "600px";
      ziel.style.maxWidth = "100%";
      ziel.style.height = "auto";
      ziel.style.display = "block";
      ziel.style.margin = "0 auto";
      // SVG-Beleg im Editor vektoriell halten; sonst rasiert ihn
      // editorZuBase64 nach dem Einfügen zu PNG.
      if (istSvg) {
        ziel.setAttribute("data-beleg-vektor", "1");
      }
    }
    return halter.innerHTML;
  }

  /** Schreibt HTML in den Editor (Jodit oder Container-Fallback). */
  function setzeEditorHtml(html) {
    const container = document.getElementById("Container");
    if (!container) return;
    if (
      window.JoditEditor &&
      typeof window.JoditEditor.setContent === "function"
    ) {
      window.JoditEditor.setContent(container, html || "");
    } else {
      container.innerHTML = html || "";
    }
  }

  /** Rendert Aufgabenblatt und Lösung in den Editor. */
  function renderAufgabenblatt() {
    if (!aktuellerBeleg || !aktuelleAussagen.length) {
      setzeEditorHtml("");
      return;
    }

    const aussagenHtml = aktuelleAussagen
      .map(
        (a) =>
          `<tr><td class="kennbuchstabe" style="${TABELLE_KENNBUCHSTABE_STYLE}">${
            a.kennbuchstabe
          }</td><td style="${TABELLE_ZELLE_STYLE}">${htmlEsc(
            a.text,
          )}</td></tr>`,
      )
      .join("");
    const loesungHtml = aktuelleAussagen
      .map(
        (a) => `<tr>
          <td class="kennbuchstabe" style="${TABELLE_KENNBUCHSTABE_STYLE}">${
            a.kennbuchstabe
          }</td>
          <td style="${TABELLE_ZELLE_STYLE}">${htmlEsc(a.text)}</td>
          <td class="ergebnis ${
            a.korrekt ? "ergebnis-richtig" : "ergebnis-falsch"
          }" style="${TABELLE_ZELLE_STYLE}white-space:nowrap;font-weight:700;color:${
            a.korrekt ? "#1b5e20" : "#b71c1c"
          };">${a.korrekt ? "richtig" : "falsch"}</td>
          <td style="${TABELLE_ZELLE_STYLE}">${htmlEsc(a.begruendung)}</td>
        </tr>`,
      )
      .join("");

    const html = `
      <article class="rechnung-aufgabe">
        <header class="aufgabe-kopf">
          <p>
            Gib auf deinem Lösungsblatt unter Angabe des Kennbuchstabens an, ob die
            Aussagen A bis C zum Beleg richtig oder falsch sind. Begründe deine
            Entscheidung, wenn falsche Aussagen vorliegen.
          </p>
        </header>

        <section class="beleg-block">
          <div class="beleg-vorschau">${belegVorschauHtml(aktuellerBeleg)}</div>
        </section>

        <section class="aussagen-block" style="margin-top:32px;">
          <h3 style="margin:0 0 10px;">Aussagen</h3>
          <table class="aussagen-tabelle" style="${TABELLE_STYLE}">
            <tbody>${aussagenHtml}</tbody>
          </table>
        </section>

        <section class="loesung-bereich">
          <h2 class="loesung">Lösung ${punkteTag(3)}</h2>
          <table class="loesung-tabelle" style="${TABELLE_STYLE}">
            <thead>
              <tr>
                <th style="${TABELLE_KOPF_STYLE}">Buchstabe</th>
                <th style="${TABELLE_KOPF_STYLE}">Aussage</th>
                <th style="${TABELLE_KOPF_STYLE}">Ergebnis</th>
                <th style="${TABELLE_KOPF_STYLE}">Begründung</th>
              </tr>
            </thead>
            <tbody>${loesungHtml}</tbody>
          </table>
        </section>
      </article>
    `;
    setzeEditorHtml(html);
  }

  /** Aktiviert die Aussagen-Schaltfläche und aktualisiert den Status. */
  function aktualisiereButtons() {
    const hatBeleg = !!aktuellerBeleg && aktuelleAussagen.length > 0;
    const btnNeue = document.getElementById("neueAussagenBtn");
    if (btnNeue) btnNeue.disabled = !hatBeleg;
    const status = document.getElementById("rechnung-auswerten-status");
    if (status) {
      if (aktuellerBeleg) {
        let info = `Ausgewählter Beleg: „${
          aktuellerBeleg.title || "Rechnung"
        }“`;
        if (aktuelleFakten && aktuelleFakten.perspektive === "ausgang") {
          info += ` · Ausgangsrechnung von „${aktuelleFakten.modellName}“`;
        } else if (aktuelleFakten && aktuelleFakten.perspektive === "eingang") {
          info += ` · Eingangsrechnung von „${aktuelleFakten.modellName}“`;
        } else if (aktuelleFakten && aktuelleFakten.modellName) {
          info += ` · Rechnung passt nicht zum ausgewählten Unternehmen „${aktuelleFakten.modellName}“`;
        } else {
          info += " · Kein Modellunternehmen ausgewählt";
        }
        status.textContent = info;
      } else {
        const modell = holeModellunternehmen();
        status.textContent = modell
          ? `Noch kein Beleg ausgewählt. Modellunternehmen: „${modell}“`
          : "Noch kein Beleg ausgewählt.";
      }
    }
  }

  // Ablaufsteuerung der Aussagen-Generierung
  /** Wählt einen Beleg, erzeugt Aussagen und zeigt das Aufgabenblatt an. */
  async function ladeBeleg(item) {
    if (!item) return false;
    await warteAufFirmen();
    const select = document.getElementById("modellunternehmenSelect");
    if (select && !select.options.length) fuelleModellunternehmenSelect();
    const modell = holeModellunternehmen();
    if (!modell) {
      zeigeModal(
        "Bitte zuerst ein Modellunternehmen auswählen. Die Rechnung muss vom Modellunternehmen stammen oder an das Modellunternehmen adressiert sein.",
      );
      return false;
    }
    const fakten = analysiereBeleg(item, modell);
    if (fakten.perspektive !== "ausgang" && fakten.perspektive !== "eingang") {
      zeigeModal(
        `Das Modellunternehmen „${modell}“ kommt in dieser Rechnung weder als Lieferant noch als Kunde vor. Lieferant: „${fakten.sellerName}“, Kunde: „${fakten.buyerName}“. Bitte ein passendes Modellunternehmen auswählen oder eine andere Rechnung wählen.`,
      );
      return false;
    }
    aktuellesModellunternehmen = modell;
    const aussagen = waehleAussagen(baueKategorien(fakten));
    if (!aussagen.length) {
      zeigeModal(
        "Aus diesem Beleg konnten nicht genügend passende Aussagen erzeugt werden. Bitte einen anderen Beleg wählen oder die Rechnung mit vollständigen Angaben (Datum, Zahlungsziel, Skonto, Umsatzsteuer usw.) neu in der Sammlung speichern.",
      );
      return false;
    }
    aktuellerBeleg = item;
    aktuelleFakten = fakten;
    aktuelleAussagen = aussagen;
    renderAufgabenblatt();
    aktualisiereButtons();
    const container = document.getElementById("Container");
    if (container && container.scrollIntoView) {
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }

  /** Erzeugt für den aktuellen Beleg neue Zufallsaussagen. */
  async function neueAussagen() {
    if (!aktuellerBeleg) return;
    await ladeBeleg(aktuellerBeleg);
  }

  /** Öffnet die Sammlungsauswahl gefiltert nach Rechnungen. */
  async function oeffneBelegAuswahl() {
    const picker =
      window.JoditEditor &&
      window.JoditEditor.waehleBelegAusSammlung;
    if (typeof picker !== "function") {
      zeigeModal("Die Sammlungsauswahl ist nicht verfügbar.");
      return;
    }
    await picker({
      titel: "Rechnung aus Sammlung einfügen",
      filter: istRechnung,
      leerText:
        "Diese Sammlung enthält keine Rechnungen. Bitte eine andere Sammlung wählen oder im Belege-Generator eine Rechnung zur Sammlung hinzufügen.",
      meta: (item) => {
        const datum = item.createdAt
          ? new Date(item.createdAt).toLocaleDateString("de-DE")
          : "";
        return datum ? `Rechnung · gespeichert am ${datum}` : "Rechnung";
      },
      onSelect: async (item) => {
        await ladeBeleg(item);
      },
    });
  }

  // Punkteberechnung und Exporte
  /** Berechnet die Gesamtpunktzahl (richtig 1, falsch 2 Punkte). */
  function punkteFuerAussagen(aussagen) {
    return (aussagen || []).reduce(
      (summe, a) => summe + (a.korrekt ? 1 : 2),
      0,
    );
  }

  /** Formatiert eine Punktzahl mit Singular/Plural. */
  function punkteText(punkte) {
    return `${punkte} ${punkte === 1 ? "Punkt" : "Punkte"}`;
  }

  /** Prüft, ob Beleg und Aussagen für einen Export vorhanden sind. */
  function rechnungExportBereit() {
    if (!aktuellerBeleg || !aktuelleAussagen.length) {
      zeigeModal(
        "Bitte zuerst eine Rechnung aus der Sammlung einfügen und Aussagen erzeugen.",
      );
      return false;
    }
    return true;
  }

  /** Erzeugt einen Zeitstempel als Basis für Moodle-Frage-IDs. */
  function rechnungIdBasis() {
    const d = new Date();
    /** Formatiert Zahlen zweistellig. */
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  }

  /** Konvertiert einen Beleg in die passende SCORM-Inhaltsstruktur. */
  function belegFuerScorm(item) {
    if (!item) return null;
    const content = item.content ? String(item.content) : "";
    if (item.svgContent && String(item.svgContent).trim()) {
      return { titel: "Beleg", art: "svg", inhalt: String(item.svgContent) };
    }
    if (/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(content)) {
      return { titel: "Beleg", art: "svg", inhalt: content };
    }
    if (item.htmlContent && String(item.htmlContent).trim()) {
      return { titel: "Beleg", art: "html", inhalt: String(item.htmlContent) };
    }
    if (content && /<[a-z][\s\S]*>/i.test(content)) {
      return {
        titel: "Beleg",
        art: /<svg[\s>]/i.test(content) ? "svg" : "html",
        inhalt: content,
      };
    }
    if (item.pngContent && /^data:image\//i.test(String(item.pngContent))) {
      return { titel: "Beleg", art: "png", inhalt: String(item.pngContent) };
    }
    if (content && /^data:image\//i.test(content.trim())) {
      return { titel: "Beleg", art: "png", inhalt: content.trim() };
    }
    if (content.trim()) {
      return { titel: "Beleg", art: "text", inhalt: content };
    }
    return null;
  }

  /** Baut den SCORM-Fall mit Auswahlfragen zu den Aussagen. */
  function baueRechnungScormFall() {
    const fall = {
      text: "Beurteile die Aussagen A bis C zum vorliegenden Beleg: Richtig oder Falsch?",
      teile: aktuelleAussagen.map((a) => ({
        typ: "auswahl",
        titel: a.kennbuchstabe,
        text: a.text,
        label: "Bewertung",
        optionen: ["Richtig", "Falsch"],
        richtig: a.korrekt ? 0 : 1,
        punkte: 1,
      })),
    };
    const beleg = belegFuerScorm(aktuellerBeleg);
    if (beleg) fall.beleg = beleg;
    let loesung = "<h3>Lösung</h3><ul>";
    aktuelleAussagen.forEach((a) => {
      loesung += `<li><strong>${htmlEsc(a.kennbuchstabe)}:</strong> ${
        a.korrekt ? "Richtig" : "Falsch"
      } – ${htmlEsc(a.begruendung)}</li>`;
    });
    loesung += "</ul>";
    fall.loesungHtml = loesung;
    return fall;
  }

  /** Exportiert die aktuelle Aufgabe als SCORM-Paket. */
  function exportiereRechnungScorm() {
    if (!window.SCORMExport) {
      zeigeModal("SCORM-Export ist nicht geladen.");
      return;
    }
    if (!rechnungExportBereit()) return;
    window.SCORMExport.exportiereScormPaket({
      titel: "Beleg auswerten – Aussagen richtig/falsch",
      dateiPraefix: "beleg-auswerten",
      maxVersuche: 3,
      faelle: [baueRechnungScormFall()],
    });
  }

  /** Trennt Editor-HTML in Aufgaben- und Lösungsbereich. */
  function trenneRechnungInhalt(html) {
    const original = String(html || "").trim();
    if (!original) {
      return {
        html: "",
        aufgabeHtml: "",
        loesungHtml: "",
        loesungGefunden: false,
        hinweis: "Der Editor ist leer. Bitte zuerst eine Aufgabe erstellen.",
      };
    }
    const halter = document.createElement("div");
    halter.innerHTML = original;
    let loesung = halter.querySelector(".loesung-bereich");
    if (!loesung) {
      const h2 = Array.from(halter.querySelectorAll("h2")).find((el) =>
        /^(muster)?l(ö|oe)sung/i.test(
          String(el.textContent || "").replace(/\s+/g, " ").trim(),
        ),
      );
      if (h2) loesung = h2.closest("section") || h2;
    }
    if (!loesung) {
      return {
        html: original,
        aufgabeHtml: original,
        loesungHtml: "",
        loesungGefunden: false,
        hinweis:
          "Keine Lösungsüberschrift im Editor gefunden. Bitte den Lösungsbereich mit der Überschrift „Lösung“ kennzeichnen oder neu generieren. Der Export wurde abgebrochen.",
      };
    }
    // Pfad zum Lösungsbereich im DOM ermitteln und dort entfernen
    const pfad = [];
    let cur = loesung;
    while (cur && cur !== halter) {
      const parent = cur.parentElement;
      if (!parent) break;
      pfad.unshift(Array.prototype.indexOf.call(parent.children, cur));
      cur = parent;
    }
    const aufgabeClone = halter.cloneNode(true);
    let ziel = aufgabeClone;
    pfad.forEach((idx) => {
      ziel = ziel ? ziel.children[idx] : null;
    });
    if (ziel) ziel.remove();
    return {
      html: original,
      aufgabeHtml: aufgabeClone.innerHTML.trim(),
      loesungHtml: loesung.outerHTML,
      loesungGefunden: true,
      hinweis: "",
    };
  }

  /** Liest und validiert den aktuellen Editorinhalt für Exporte. */
  function holeRechnungEditorInhalt() {
    if (!rechnungExportBereit()) return null;
    if (typeof MoodleAiText === "undefined") {
      zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
      return null;
    }
    const html = MoodleAiText.leseEditorHtml(document.getElementById("Container"));
    const inhalt = trenneRechnungInhalt(html);
    const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
    if (fehler) {
      zeigeModal(fehler);
      return null;
    }
    return inhalt;
  }

  /** Baut das Moodle-XML für die Zuordnungsfrage der Aussagen. */
  function erstelleRechnungZuordnungXml() {
    const punkte = aktuelleAussagen.length;
    const frageHtml =
      "<p><strong>Arbeitsauftrag:</strong> Gib an, ob die folgenden Aussagen A bis C zum Beleg <strong>richtig</strong> oder <strong>falsch</strong> sind.</p>" +
      `<div class="beleg-vorschau">${belegVorschauHtml(aktuellerBeleg)}</div>`;
    const grafik = MoodleAiText.grafikenAlsDateien(frageHtml, "beleg");
    const dateien = grafik.dateien
      .map(
        (d) =>
          `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
      )
      .join("");
    const titel = `${MOODLE_BELEG_PRAEFIX}${rechnungIdBasis()}meinBwR-Beleg-auswerten-Zuordnung`;
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
    xml += `  <question type="matching">\n`;
    xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(grafik.html)}</text>\n${dateien}    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
    xml += `    <shuffleanswers>false</shuffleanswers>\n`;
    xml += `    <correctfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Zuordnung ist richtig.</p>")}</text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Zuordnung ist teilweise richtig.</p>")}</text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text>${MoodleAiText.cdata("<p>Die Zuordnung ist falsch.</p>")}</text>\n    </incorrectfeedback>\n`;
    xml += `    <shownumcorrect/>\n`;
    aktuelleAussagen.forEach((a) => {
      xml += `    <subquestion format="html">\n`;
      xml += `      <text>${MoodleAiText.cdata(`<p><strong>${MoodleAiText.xmlEsc(a.kennbuchstabe)}:</strong> ${MoodleAiText.xmlEsc(a.text)}</p>`)}</text>\n`;
      xml += `      <answer>\n        <text>${a.korrekt ? "richtig" : "falsch"}</text>\n      </answer>\n`;
      xml += `    </subquestion>\n`;
    });
    xml += `  </question>\n\n</quiz>\n`;
    return xml;
  }

  /** Lädt die Zuordnungsfrage als Moodle-XML herunter. */
  function exportiereRechnungZuordnung() {
    if (typeof MoodleAiText === "undefined") {
      zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
      return;
    }
    if (!rechnungExportBereit()) return;
    MoodleAiText.herunterladen(
      erstelleRechnungZuordnungXml(),
      MoodleAiText.dateiname("beleg-auswerten-zuordnung"),
    );
  }

  /** Baut die Bewerterinformationen mit Bepunktung für den Freitext-Export. */
  function erstelleRechnungGraderHtml(inhalt) {
    let html = String((inhalt && inhalt.loesungHtml) || "").trim();
    html = html.replace(
      /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
      "<h3>Lösung</h3>",
    );
    const punkte = punkteFuerAussagen(aktuelleAussagen);
    html += `<h3>Bepunktung (${punkteText(punkte)})</h3><ul>`;
    aktuelleAussagen.forEach((a) => {
      html += `<li><strong>${htmlEsc(a.kennbuchstabe)}:</strong> ${
        a.korrekt
          ? "richtig – 1 Punkt für die richtige Entscheidung"
          : "falsch – 2 Punkte: 1 Punkt für die richtige Entscheidung „falsch“, 1 Punkt für die Begründung"
      }</li>`;
    });
    html += `<li><strong>Gesamt: ${punkteText(punkte)}</strong></li></ul>`;
    html +=
      "<p>Nur bei falschen Aussagen ist eine Begründung erforderlich. Bei richtigen Aussagen genügt die richtige Entscheidung.</p>";
    return html;
  }

  /** Erzeugt den KI-Bewertungsprompt für die Freitextantwort. */
  function erstelleRechnungKiPrompt() {
    const punkte = punkteFuerAussagen(aktuelleAussagen);
    const zeilen = aktuelleAussagen.map(
      (a) =>
        `${a.kennbuchstabe}: ${
          a.korrekt
            ? "richtig (1 Punkt)"
            : "falsch (2 Punkte: 1 Punkt Entscheidung + 1 Punkt Begründung)"
        }`,
    );
    return [
      "Du bist erfahrene BwR-Lehrkraft an einer bayerischen Realschule und bewertest die Freitext-Antwort einer Schülerin / eines Schülers zur Aufgabe „Beleg auswerten“.",
      "",
      "AUFGABE",
      "Die Schülerin/der Schüler soll die Aussagen A bis C zum vorliegenden Beleg beurteilen, ob sie richtig oder falsch sind.",
      "Bei falschen Aussagen ist zusätzlich eine kurze, sachlich richtige Begründung erforderlich. Bei richtigen Aussagen ist keine Begründung notwendig.",
      "",
      `BEPUNKTUNG (verbindlich, insgesamt ${punkte} Punkte)`,
      "- Richtige Aussage: 1 Punkt für die richtige Entscheidung „richtig“; keine Begründung erforderlich.",
      "- Falsche Aussage: 2 Punkte – 1 Punkt für die richtige Entscheidung „falsch“ und 1 Punkt für eine sachlich richtige Begründung.",
      "- Wird eine falsche Aussage als falsch erkannt, fehlt aber die Begründung oder ist sie fachlich falsch, wird nur 1 Punkt vergeben.",
      "- Falsche Entscheidung: 0 Punkte für die Aussage, auch wenn eine Begründung genannt ist.",
      `- Höchstens ${punkte} Punkte; keine Minuspunkte; nicht bearbeitete Aussage 0 Punkte.`,
      "- Sinngemäß richtige Begründungen sind zulässig; Fachbegriffe müssen inhaltlich richtig verwendet sein.",
      "- Rechtschreibung, Ausdruck und Satzbau werden nicht bepunktet.",
      "",
      "PUNKTE JE AUSSAGE",
      ...zeilen.map((z) => "- " + z),
      "",
      "Musterlösung und verbindliche Begründungen stehen im Bepunktungsschema. Bei Widersprüchen gilt das Bepunktungsschema.",
      "",
      "AUSGABEFORMAT",
      `Gib nur den Rückmeldetext als Markdown aus: Je Aussage ein Abschnitt mit Buchstabe, x/y Punkten und kurzer Rückmeldung; danach „Gesamt: x/${punkte} Punkte“ und ein kurzes Fazit. Keine Vorrede, keine Wiederholung der Aufgabenstellung, kein HTML, keine Codeblöcke.`,
    ].join("\n");
  }

  /** Erstellt das Bepunktungsschema für die KI-Bewertung. */
  function erstelleRechnungMarkscheme(inhalt) {
    const punkte = punkteFuerAussagen(aktuelleAussagen);
    const anzahlFalsch = aktuelleAussagen.filter((a) => !a.korrekt).length;
    const anzahlRichtig = aktuelleAussagen.length - anzahlFalsch;
    let ms = "BELEG AUSWERTEN – AUSSAGEN RICHTIG/FALSCH\n";
    ms += `Insgesamt ${punkteText(punkte)} (${anzahlRichtig} richtige Aussage(n) × 1 Punkt, ${anzahlFalsch} falsche Aussage(n) × 2 Punkte).\n\n`;
    ms += "BEPUNKTUNG\n";
    ms += "- Richtige Aussage: 1 Punkt für die richtige Entscheidung „richtig“; keine Begründung erforderlich.\n";
    ms += "- Falsche Aussage: 2 Punkte – 1 Punkt für die richtige Entscheidung „falsch“, 1 Punkt für eine sachlich richtige Begründung.\n";
    ms += "- Falsche Entscheidung: 0 Punkte für die Aussage, auch wenn eine Begründung genannt ist.\n";
    ms += "- Nur bei falschen Aussagen ist eine Begründung notwendig.\n";
    ms += `- Höchstens ${punkte} Punkte; keine Minuspunkte; nicht bearbeitete Aussage 0 Punkte.\n\n`;
    ms += "AUFGABENSTELLUNG\n";
    ms += `${MoodleAiText.klartext((inhalt && inhalt.aufgabeHtml) || "")}\n\n`;
    ms += "MUSTERLÖSUNG\n";
    ms += `${MoodleAiText.klartext((inhalt && inhalt.loesungHtml) || "")}\n\n`;
    ms += "PUNKTE JE AUSSAGE\n";
    aktuelleAussagen.forEach((a) => {
      ms += `${a.kennbuchstabe}: ${a.korrekt ? "richtig" : "falsch"} – ${
        a.korrekt
          ? "1 Punkt (Entscheidung)"
          : "2 Punkte (Entscheidung + Begründung)"
      }\n`;
      if (!a.korrekt) ms += `   Musterbegründung: ${a.begruendung}\n`;
    });
    ms += `GESAMT: ${punkteText(punkte)}\n`;
    return ms;
  }

  /** Baut das Moodle-XML für die Freitextfrage. */
  function erstelleRechnungFreitextXml(inhalt) {
    const punkte = punkteFuerAussagen(aktuelleAussagen);
    const frage = MoodleAiText.grafikenAlsDateien(
      (inhalt && inhalt.aufgabeHtml) || "",
      "beleg",
    );
    const dateien = frage.dateien
      .map(
        (d) =>
          `      <file name="${MoodleAiText.xmlEsc(d.name)}" path="/" encoding="base64">${d.base64}</file>\n`,
      )
      .join("");
    const titel = `${MOODLE_BELEG_PRAEFIX}${rechnungIdBasis()}meinBwR-Beleg-auswerten-Freitext`;
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
    xml += `  <question type="essay">\n`;
    xml += `    <name>\n      <text>${MoodleAiText.xmlEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${MoodleAiText.cdata(frage.html)}</text>\n${dateien}    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${punkte}</defaultgrade>\n    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
    xml += `    <responseformat>editor</responseformat>\n    <responserequired>1</responserequired>\n    <responsefieldlines>20</responsefieldlines>\n    <attachments>0</attachments>\n    <attachmentsrequired>0</attachmentsrequired>\n    <maxbytes>0</maxbytes>\n    <filetypeslist></filetypeslist>\n`;
    xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
    xml += `    <graderinfo format="html">\n      <text>${MoodleAiText.cdata(erstelleRechnungGraderHtml(inhalt))}</text>\n    </graderinfo>\n`;
    xml += `  </question>\n\n</quiz>\n`;
    return xml;
  }

  /** Exportiert die Aufgabe als KI-gestützte Freitextfrage (Moodle-XML). */
  function exportiereRechnungKiFreitext() {
    const inhalt = holeRechnungEditorInhalt();
    if (!inhalt) return;
    const punkte = punkteFuerAussagen(aktuelleAussagen);
    const xml = MoodleAiText.erstelleXml({
      titel: `${MOODLE_BELEG_PRAEFIX}${rechnungIdBasis()}meinBwR-Beleg-auswerten-KI`,
      frageHtml: inhalt.aufgabeHtml || "",
      graderHtml: erstelleRechnungGraderHtml(inhalt),
      aiprompt: erstelleRechnungKiPrompt(),
      markscheme: erstelleRechnungMarkscheme(inhalt),
      punkte: punkte,
      dateiPraefix: "beleg",
    });
    MoodleAiText.herunterladen(
      xml,
      MoodleAiText.dateiname("beleg-auswerten-ki"),
    );
  }

  /** Exportiert die Aufgabe als Freitextfrage (Moodle-XML). */
  function exportiereRechnungFreitext() {
    const inhalt = holeRechnungEditorInhalt();
    if (!inhalt) return;
    const xml = erstelleRechnungFreitextXml(inhalt);
    MoodleAiText.herunterladen(
      xml,
      MoodleAiText.dateiname("beleg-auswerten-freitext"),
    );
  }

  /** Kopiert Prompt und Bepunktungsschema für die KI-Bewertung. */
  async function kopiereRechnungKiFeedback() {
    const inhalt = holeRechnungEditorInhalt();
    if (!inhalt) return;
    const text = MoodleAiText.promptText(
      erstelleRechnungKiPrompt(),
      erstelleRechnungMarkscheme(inhalt),
    );
    const ok = await MoodleAiText.kopiereInZwischenablage(text);
    zeigeModal(
      ok
        ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
        : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
    );
  }

  window.exportiereRechnungScorm = exportiereRechnungScorm;
  window.exportiereRechnungZuordnung = exportiereRechnungZuordnung;
  window.exportiereRechnungKiFreitext = exportiereRechnungKiFreitext;
  window.exportiereRechnungFreitext = exportiereRechnungFreitext;
  window.kopiereRechnungKiFeedback = kopiereRechnungKiFeedback;

  /** Initialisiert Ereignisse, Modellunternehmen-Auswahl und Status. */
  async function init() {
    // Schaltflächen und Modellunternehmen-Auswahl verdrahten
    const btnBeleg = document.getElementById("belegAuswahlBtn");
    const btnNeue = document.getElementById("neueAussagenBtn");
    const modellSelect = document.getElementById("modellunternehmenSelect");
    if (btnBeleg) btnBeleg.addEventListener("click", oeffneBelegAuswahl);
    if (btnNeue) btnNeue.addEventListener("click", neueAussagen);
    if (modellSelect) {
      modellSelect.addEventListener("change", async () => {
        const vorher = aktuellesModellunternehmen;
        if (aktuellerBeleg) {
          const ok = await ladeBeleg(aktuellerBeleg);
          if (!ok) {
            modellSelect.value = vorher || "";
            aktuellesModellunternehmen = vorher || "";
          }
        } else {
          aktuellesModellunternehmen = modellSelect.value;
          aktualisiereButtons();
        }
      });
    }
    await warteAufFirmen();
    fuelleModellunternehmenSelect();
    aktualisiereButtons();
  }

  window.RechnungAuswerten = {
    analysiereBeleg,
    baueKategorien,
    waehleAussagen,
    ladeBeleg,
    neueAussagen,
    oeffneBelegAuswahl,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
