"use strict";
/**
 * @file Inline-Logik der Parameterübersicht: lädt und formatiert aktuelle Zinssätze und Steuerparameter.
 */
(function () {
  /** Formatiert eine Zahl mit zwei Nachkommastellen im deutschen Zahlenformat. */
  const fmt = (v) =>
    typeof v === "number"
      ? v.toLocaleString("de-DE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : v;
  /** Formatiert eine Zahl als Prozentwert mit deutschem Dezimalkomma. */
  const fmtPct = (v) =>
    typeof v === "number"
      ? v.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + " %"
      : v;

  /** Baut den HTML-Abschnitt mit Überschrift, Gültigkeitsdatum und Karten für die übergebenen Parameter. */
  function section(titel, rows) {
    const datumMatch = String(titel).match(
      /<span class="param-card-date">[\s\S]*?<\/span>/,
    );
    const datumHtml = datumMatch ? datumMatch[0] : "";
    const titelText = datumHtml ? titel.replace(datumHtml, "").trim() : titel;
    let html = `<section class="param-section"><h2>${titelText}</h2><div class="param-grid">`;
    rows.forEach((r) => {
      const verwendung = r.verwendung || [];
      const verw =
        verwendung.length > 10
          ? `<span class="param-chip param-chip--text">Alle Seiten</span>`
          : verwendung
              .map((v) =>
                v.url
                  ? `<a class="param-chip" href="${v.url}">${v.label}</a>`
                  : `<span class="param-chip param-chip--text">${v.label}</span>`,
              )
              .join("");
      html += `<article class="param-card">
        <div class="param-card-top">
          <h4 class="param-card-title">${r.fachbegriff || r.name}</h4>
          <span class="param-card-value">${r.wert}</span>
        </div>
        <div class="param-card-divider" aria-hidden="true"></div>
        ${datumHtml}
        ${r.beschreibung ? `<p class="param-card-desc">${r.beschreibung}</p>` : ""}
        <code class="param-card-code" title="Konstante">${r.name}</code>
        ${verwendung.length ? `<div class="param-card-used"><span class="param-card-used-label">Verwendet in:</span>${verw}</div>` : ""}
      </article>`;
    });
    html += "</div></section>";
    return html;
  }

  const container = document.getElementById("uebersicht");
  let out = "";

  // Green tag showing the validity date (e.g. 2027 → Stand: 01.01.2027).
  /** Erzeugt den Gültigkeitsvermerk „Stand: 01.01.<Jahr>“. */
  const gueltigAb = (jahr) =>
    `<span class="param-card-date">Stand: 01.01.${jahr}</span>`;

  // Steuern
  out += section("Umsatzsteuer" + gueltigAb(2026), [
    {
      name: "UST_REGEL",
      fachbegriff: "Umsatzsteuer (Regelsatz)",
      wert: fmtPct(UST_REGEL),
      beschreibung: "Regelsatz (derzeit 19 %)",
      verwendung: [
        { label: "lb7-1-prozentrechnen", url: "lb7-1-prozentrechnen.html" },
        { label: "lb7-3-buchungssatz", url: "lb7-3-buchungssatz.html" },
        { label: "lb7-4-einkauf", url: "lb7-4-einkauf.html" },
        { label: "lb7-4-verkauf", url: "lb7-4-verkauf.html" },
        { label: "lb7-4-vordruck", url: "lb7-4-vordruck.html" },
        { label: "lb8-1-bestandskonten", url: "lb8-1-bestandskonten.html" },
        { label: "lb8-2-einkauf", url: "lb8-2-einkauf.html" },
        {
          label: "lb8-2-angebotsvergleich",
          url: "lb8-2-angebotsvergleich.html",
        },
        { label: "lb8-3-buchungmarketing", url: "lb8-3-buchungmarketing.html" },
        { label: "lb8-4-ausgangsfrachten", url: "lb8-4-ausgangsfrachten.html" },
        { label: "lb8-4-verkauf", url: "lb8-4-verkauf.html" },
        { label: "lb9-2-abschreibungen", url: "lb9-2-abschreibungen.html" },
        { label: "lb9-2-sachanlagen", url: "lb9-2-sachanlagen.html" },
        { label: "lb9-2-immobilien", url: "lb9-2-immobilien.html" },
        {
          label: "lb9-3-lieferantenkredit",
          url: "lb9-3-lieferantenkredit.html",
        },
        {
          label: "lb9-4-buchungenkapitalanlage",
          url: "lb9-4-buchungenkapitalanlage.html",
        },
        { label: "lb9-5-ewb", url: "lb9-5-ewb.html" },
        { label: "lb9-5-pwb", url: "lb9-5-pwb.html" },
        { label: "belege", url: "belege.html" },
      ],
    },
    {
      name: "UST_ERMAESSIGT",
      fachbegriff: "Umsatzsteuer (ermäßigt)",
      wert: fmtPct(UST_ERMAESSIGT),
      beschreibung: "Ermäßigter Satz (derzeit 7 %, z. B. Lebensmittel, Bücher)",
      verwendung: [
        { label: "lb7-1-prozentrechnen", url: "lb7-1-prozentrechnen.html" },
        { label: "lb8-3-buchungmarketing", url: "lb8-3-buchungmarketing.html" },
      ],
    },
  ]);

  // Grunderwerbsteuer
  out += section("Grunderwerbsteuer", [
    {
      name: "GRUNDERWERBSTEUER",
      fachbegriff: "Grunderwerbsteuer (Bayern)",
      wert: fmtPct(GRUNDERWERBSTEUER),
      beschreibung: "Steuersatz in Bayern (3,5 %)",
      verwendung: [
        {
          label: "lb9-2-immobilien",
          url: "lb9-2-immobilien.html",
        },
      ],
    },
  ]);

  // Geringwertige Wirtschaftsgüter
  out += section("Geringwertige Wirtschaftsgüter (GWG)", [
    {
      name: "GWG_KLEINGUT_BIS",
      fachbegriff: "Kleingut (bis 250 €)",
      wert: fmt(GWG_KLEINGUT_BIS) + " €",
      beschreibung:
        "Anschaffungskosten netto pro Stück bis 250,00 €: sofortiger Aufwand, Konto 6800 BMK.",
      verwendung: [
        {
          label: "lb9-2-gwg",
          url: "lb9-2-gwg.html",
        },
      ],
    },
    {
      name: "GWG_BIS",
      fachbegriff: "Geringwertige Wirtschaftsgüter (GWG)",
      wert: fmt(GWG_BIS) + " €",
      beschreibung:
        "Anschaffungskosten netto pro Stück von 250,01 € bis 800,00 €: Konto 0890 GWG, am Jahresende voll abschreiben (6540 ABGWG an 0890 GWG). Ab 800,01 € normale Sachanlage mit Abschreibung über die Nutzungsdauer.",
      verwendung: [
        {
          label: "lb9-2-gwg",
          url: "lb9-2-gwg.html",
        },
      ],
    },
  ]);

  // Aufbewahrungsfristen
  out += section("Aufbewahrungsfristen (HGB, AO, UStG)", [
    {
      name: "AUFBEWAHRUNG_BUCHUNGSBELEGE",
      fachbegriff: "Aufbewahrung Buchungsbelege",
      wert: AUFBEWAHRUNG_BUCHUNGSBELEGE + " Jahre",
      beschreibung:
        "Ein- und Ausgangsrechnungen, Quittungen, Kontoauszüge und sonstige Buchungsbelege (für Banken, Versicherungen und Wertpapierinstitute teils abweichende Übergänge/Regelungen Richtung 10 Jahre).",
      verwendung: [
        {
          label: "lb8-1-rechnung-auswerten",
          url: "lb8-1-rechnung-auswerten.html",
        },
      ],
    },
    {
      name: "AUFBEWAHRUNG_BUECHER",
      fachbegriff: "Aufbewahrung Bücher und Jahresabschlüsse",
      wert: AUFBEWAHRUNG_BUECHER + " Jahre",
      beschreibung:
        "Bücher, Aufzeichnungen, Inventare, Jahresabschlüsse, Eröffnungsbilanzen, Lageberichte und Zollunterlagen.",
    },
    {
      name: "AUFBEWAHRUNG_GESCHAEFTSBRIEFE",
      fachbegriff: "Aufbewahrung Handels- und Geschäftsbriefe",
      wert: AUFBEWAHRUNG_GESCHAEFTSBRIEFE + " Jahre",
      beschreibung:
        "Handels- und Geschäftsbriefe sowie sonstige steuerlich relevante Unterlagen (z. B. Angebote, Lieferscheine, soweit nicht buchungsrelevant).",
    },
  ]);

  // Familie
  out += section("Familie" + gueltigAb(KINDERFREIBETRAG.jahr), [
    {
      name: "KINDERGELD",
      fachbegriff: "Kindergeld",
      wert: fmt(KINDERGELD) + " €",
      beschreibung: "Kindergeld pro Kind und Monat",
      verwendung: [
        { label: "lb7-1-einkommensarten", url: "lb7-1-einkommensarten.html" },
        { label: "lb7-1-haushaltsplan", url: "lb7-1-haushaltsplan.html" },
        { label: "lb7-1-infografik", url: "lb7-1-infografik.html" },
      ],
    },
    {
      name: "KINDERFREIBETRAG.jahr",
      fachbegriff: "Kinderfreibetrag (Jahrgang)",
      wert: KINDERFREIBETRAG.jahr,
      beschreibung: "Gültiger Jahrgang",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "KINDERFREIBETRAG.einschlBeaEUR",
      fachbegriff: "Kinderfreibetrag (inkl. BEA)",
      wert: fmt(KINDERFREIBETRAG.einschlBeaEUR) + " €",
      beschreibung:
        "Freibetrag pro Kind und Jahr (beide Elternteile zusammen, inkl. BEA)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "KINDERFREIBETRAG.jeElternteilEUR",
      fachbegriff: "Kinderfreibetrag (je Elternteil)",
      wert: fmt(KINDERFREIBETRAG.jeElternteilEUR) + " €",
      beschreibung: "Freibetrag pro Kind und Jahr, je Elternteil",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
  ]);

  // Zinsen
  out += section("Zinsen" + gueltigAb(BASISZINSSATZ_SEIT.slice(-4)), [
    {
      name: "HAUPTREFINANZIERUNGSSATZ",
      fachbegriff: "Hauptrefinanzierungssatz",
      wert: fmtPct(HAUPTREFINANZIERUNGSSATZ),
      beschreibung:
        "EZB-Hauptrefinanzierungssatz, g\u00fcltig seit " +
        HAUPTREFINANZIERUNGSSATZ_SEIT,
      verwendung: [
        { label: "lb9-3-kreditvergleich", url: "lb9-3-kreditvergleich.html" },
      ],
    },
    {
      name: "MINDEST_NOMINALZINS",
      fachbegriff: "Mindestnominalzins",
      wert: fmtPct(MINDEST_NOMINALZINS),
      beschreibung: "Mindestzins in % p. a.",
      verwendung: [
        { label: "lb9-3-kreditvergleich", url: "lb9-3-kreditvergleich.html" },
      ],
    },
    {
      name: "VERZUGSZAUSCHLAG_VERBRAUCHER",
      fachbegriff: "Verzugszinszuschlag (Verbraucher)",
      wert: fmtPct(VERZUGSZAUSCHLAG_VERBRAUCHER),
      beschreibung: "Prozentpunkte (§ 288 Abs. 1 BGB)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "VERZUGSZAUSCHLAG_B2B",
      fachbegriff: "Verzugszinszuschlag (B2B)",
      wert: fmtPct(VERZUGSZAUSCHLAG_B2B),
      beschreibung: "Prozentpunkte (§ 288 Abs. 2 BGB)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "BASISZINSSATZ",
      fachbegriff: "Basiszinssatz",
      wert: fmtPct(BASISZINSSATZ),
      beschreibung: "Basiszinssatz (gültig seit " + BASISZINSSATZ_SEIT + ")",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "BASISZINSSATZ_SEIT",
      fachbegriff: "Basiszinssatz (gültig seit)",
      wert: BASISZINSSATZ_SEIT,
      beschreibung: "Gültigkeitsbeginn des Basiszinssatzes",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "MAHNPAUSCHALE",
      fachbegriff: "Mahnpauschale",
      wert: fmt(MAHNPAUSCHALE) + " €",
      beschreibung: "Pauschale Unkostenvergütung je Mahnung (§ 288 Abs. 5 BGB)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
  ]);

  // Sozialversicherung
  const bbg = BEITRAGSBEMESSUNGSGRENZEN;
  out += section(
    "Sozialversicherung (Beitragsbemessungsgrenzen)" + gueltigAb(bbg.jahr),
    [
      {
        name: "BEITRAGSBEMESSUNGSGRENZEN.kvPvMonat",
        fachbegriff: "BBG KV/PV (monatlich)",
        wert: fmt(bbg.kvPvMonat) + " €",
        beschreibung: "KV & PV, monatliche Grenze",
        verwendung: [{ label: "belege", url: "belege.html" }],
      },
      {
        name: "BEITRAGSBEMESSUNGSGRENZEN.kvPvJahr",
        fachbegriff: "BBG KV/PV (jährlich)",
        wert: fmt(bbg.kvPvJahr) + " €",
        beschreibung: "KV & PV, jährliche Grenze",
        verwendung: [{ label: "belege", url: "belege.html" }],
      },
      {
        name: "BEITRAGSBEMESSUNGSGRENZEN.rvAvMonat",
        fachbegriff: "BBG RV/ALV (monatlich)",
        wert: fmt(bbg.rvAvMonat) + " €",
        beschreibung: "RV & ALV, monatliche Grenze (bundeseinheitlich)",
        verwendung: [{ label: "belege", url: "belege.html" }],
      },
      {
        name: "BEITRAGSBEMESSUNGSGRENZEN.rvAvJahr",
        fachbegriff: "BBG RV/ALV (jährlich)",
        wert: fmt(bbg.rvAvJahr) + " €",
        beschreibung: "RV & ALV, jährliche Grenze",
        verwendung: [{ label: "belege", url: "belege.html" }],
      },
    ],
  );

  const mav = MINDESTAUSBILDUNGSVERGUETUNG;
  const mavRows = [
    {
      name: "MINDESTAUSBILDUNGSVERGUETUNG.jahr",
      fachbegriff: "Mindestausbildungsvergütung (Jahrgang)",
      wert: mav.jahr,
      beschreibung: "Gültiger Jahrgang",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
  ];
  Object.keys(mav.monatlich).forEach((k) => {
    mavRows.push({
      name: `MINDESTAUSBILDUNGSVERGUETUNG.monatlich[${k}]`,
      fachbegriff: `Mindestausbildungsvergütung (Jahr ${k})`,
      wert: fmt(mav.monatlich[k]) + " €",
      beschreibung: `Mindestvergütung im ${k}. Ausbildungsjahr (pro Monat)`,
      verwendung: [{ label: "belege", url: "belege.html" }],
    });
  });
  out += section("Mindestausbildungsvergütung" + gueltigAb(mav.jahr), mavRows);

  // Einkommensteuertarif
  const et = EINKOMMENSTEUERTARIF;
  out += section("Einkommensteuertarif" + gueltigAb(et.jahr), [
    {
      name: "EINKOMMENSTEUERTARIF.grundfreibetragLedig",
      fachbegriff: "Grundfreibetrag (Ledige)",
      wert: fmt(et.grundfreibetragLedig) + " €",
      beschreibung: "Grundfreibetrag (Ledige)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.grundfreibetragVerheiratet",
      fachbegriff: "Grundfreibetrag (Verheiratete)",
      wert: fmt(et.grundfreibetragVerheiratet) + " €",
      beschreibung: "Grundfreibetrag (Verheiratete, Splitting)",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.eingangssteuersatz",
      fachbegriff: "Eingangssteuersatz",
      wert: fmtPct(et.eingangssteuersatz),
      beschreibung: "Eingangssteuersatz",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.spitzensteuersatz",
      fachbegriff: "Spitzensteuersatz",
      wert: fmtPct(et.spitzensteuersatz),
      beschreibung: "Spitzensteuersatz",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.reichensteuersatz",
      fachbegriff: "Reichensteuersatz",
      wert: fmtPct(et.reichensteuersatz),
      beschreibung: "Reichensteuersatz",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.zone1Bis",
      fachbegriff: "Zone 1 (bis)",
      wert: fmt(et.zone1Bis) + " €",
      beschreibung: "Zone 1 bis",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.zone2Bis",
      fachbegriff: "Zone 2 (bis)",
      wert: fmt(et.zone2Bis) + " €",
      beschreibung: "Zone 2 bis",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
    {
      name: "EINKOMMENSTEUERTARIF.proportionalBis",
      fachbegriff: "Proportionalzone (bis)",
      wert: fmt(et.proportionalBis) + " €",
      beschreibung: "Proportionalzone bis",
      verwendung: [{ label: "belege", url: "belege.html" }],
    },
  ]);

  // Lohnsteuer
  const lst = LOHNSTEUER_PARAMETER;
  const vsp = lst.vorsorgepauschale;
  const lstVerwendung = [{ label: "belege", url: "belege.html" }];
  out += section(
    "Lohnsteuer (§ 39b EStG / PAP " + lst.jahr + ")" + gueltigAb(lst.jahr),
    [
      {
        name: "LOHNSTEUER_PARAMETER.arbeitnehmerPauschbetrag",
        fachbegriff: "Arbeitnehmer-Pauschbetrag",
        wert: fmt(lst.arbeitnehmerPauschbetrag) + " €",
        beschreibung: "Pauschbetrag für Werbungskosten, je Jahr",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.sonderausgabenPauschbetrag",
        fachbegriff: "Sonderausgaben-Pauschbetrag",
        wert: fmt(lst.sonderausgabenPauschbetrag) + " €",
        beschreibung: "Pauschbetrag für Sonderausgaben, je Jahr",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.bbgKvPv",
        fachbegriff: "BBG KV/PV (Lohnsteuer)",
        wert: fmt(vsp.bbgKvPv) + " €",
        beschreibung:
          "Beitragsbemessungsgrenze KV/PV in der Vorsorgepauschale, je Jahr",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.bbgRvAlv",
        fachbegriff: "BBG RV/ALV (Lohnsteuer)",
        wert: fmt(vsp.bbgRvAlv) + " €",
        beschreibung:
          "Beitragsbemessungsgrenze RV/ALV in der Vorsorgepauschale, je Jahr",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.rvSatzAn",
        fachbegriff: "Rentenversicherung (AN-Anteil)",
        wert: fmt(vsp.rvSatzAn * 100) + " %",
        beschreibung: "Arbeitnehmeranteil in der Vorsorgepauschale",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.alvSatzAn",
        fachbegriff: "Arbeitslosenversicherung (AN-Anteil)",
        wert: fmt(vsp.alvSatzAn * 100) + " %",
        beschreibung: "Arbeitnehmeranteil in der Vorsorgepauschale",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.kvSatzAnBasis",
        fachbegriff: "Krankenversicherung (AN-Basisanteil)",
        wert: fmt(vsp.kvSatzAnBasis * 100) + " %",
        beschreibung: "Arbeitnehmer-Basisanteil in der Vorsorgepauschale",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.zusatzbeitragSatz",
        fachbegriff: "Zusatzbeitrag KV (gesamt)",
        wert: fmt(vsp.zusatzbeitragSatz) + " %",
        beschreibung:
          "Kassenindividueller Zusatzbeitrag, je zur Hälfte von AN/AG getragen",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.pvSatzAnMitKind",
        fachbegriff: "Pflegeversicherung (mit Kind)",
        wert: fmt(vsp.pvSatzAnMitKind * 100) + " %",
        beschreibung:
          "Arbeitnehmeranteil, wenn ein Kinderfreibetrag > 0 gewählt ist",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.pvSatzAnKinderlos",
        fachbegriff: "Pflegeversicherung (kinderlos)",
        wert: fmt(vsp.pvSatzAnKinderlos * 100) + " %",
        beschreibung:
          "Arbeitnehmeranteil ohne Kinderfreibetrag (Kinderlosenzuschlag)",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.vorsorgepauschale.alvHoechstbetrag",
        fachbegriff: "ALV-Höchstbetrag (Vorsorgepauschale)",
        wert: fmt(vsp.alvHoechstbetrag) + " €",
        beschreibung:
          "Höchstbetrag für ALV + KV/PV im Vorsorgepauschalen-Teilbetrag, je Jahr",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.w1stkl5",
        fachbegriff: "W1 (Steuerklassen V/VI)",
        wert: fmt(lst.w1stkl5) + " €",
        beschreibung:
          "Tarifgrenze W1 für die Sonderformel der Steuerklassen V/VI",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.w2stkl5",
        fachbegriff: "W2 (Steuerklassen V/VI)",
        wert: fmt(lst.w2stkl5) + " €",
        beschreibung:
          "Tarifgrenze W2 für die Sonderformel der Steuerklassen V/VI",
        verwendung: lstVerwendung,
      },
      {
        name: "LOHNSTEUER_PARAMETER.w3stkl5",
        fachbegriff: "W3 (Steuerklassen V/VI)",
        wert: fmt(lst.w3stkl5) + " €",
        beschreibung:
          "Tarifgrenze W3 für die Sonderformel der Steuerklassen V/VI",
        verwendung: lstVerwendung,
      },
      {
        name: "ENTLASTUNGSBETRAG_ALLEINERZIEHENDE",
        fachbegriff: "Entlastungsbetrag Alleinerziehende",
        wert: fmt(ENTLASTUNGSBETRAG_ALLEINERZIEHENDE) + " €",
        beschreibung:
          "Entlastungsbetrag für Alleinerziehende (§ 24b EStG), Steuerklasse II, je Jahr",
        verwendung: lstVerwendung,
      },
    ],
  );

  // Kontenplan
  out += section("Kontenplan (KONTENPLAN)", [
    {
      name: "KONTENPLAN (Anzahl Konten)",
      wert: KONTENPLAN.length,
      beschreibung:
        "Zentraler Kontenplan aus js/helpers/utils.js – " +
        KONTENPLAN.length +
        " Konten (Klassen 0–8)",
      verwendung: [{ label: "Alle Seiten", url: "" }],
    },
  ]);

  container.innerHTML = out;
})();
