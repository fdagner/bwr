/**
 * @file Generates supplier rating receipts (Lieferantenbewertung) as SVG for
 * `belege.html`.
 *
 * The generator renders a supplier rating certificate with company, rank,
 * overall rating, review count and category stars in three different layouts.
 * Values can be entered manually or generated randomly.
 *
 * Used by: belege.html
 */

const LIEFERANTENBEWERTUNG_KATEGORIEN = [
  {
    key: "qualitaet",
    label: "Qualität",
    inputId: "lieferantenbewertungQualitaetInput",
    defaultWert: 3,
  },
  {
    key: "service",
    label: "Service",
    inputId: "lieferantenbewertungServiceInput",
    defaultWert: 1,
  },
  {
    key: "preis",
    label: "Preis",
    inputId: "lieferantenbewertungPreisInput",
    defaultWert: 5,
  },
  {
    key: "lieferzeit",
    label: "Lieferzeit",
    inputId: "lieferantenbewertungLieferzeitInput",
    defaultWert: 4,
  },
];

const LIEFERANTENBEWERTUNG_LAYOUTS = ["klassisch", "modern", "kompakt"];
const LIEFERANTENBEWERTUNG_GESAMT_PLAETZE = 500;

/**
 * Escapes text for use in SVG/XML markup.
 *
 * @param {string} text Raw text.
 * @returns {string} XML-safe text.
 */
function lieferantenbewertungEsc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Parses a German or English formatted number.
 *
 * @param {string|number} wert Raw value.
 * @param {number} fallback Fallback when the value is not numeric.
 * @returns {number} Parsed number.
 */
function lieferantenbewertungParseZahl(wert, fallback = 0) {
  const zahl = Number(String(wert ?? "").replace(",", "."));
  return Number.isFinite(zahl) ? zahl : fallback;
}

/**
 * Clamps a numeric value to a range.
 *
 * @param {number} wert Value.
 * @param {number} min Minimum.
 * @param {number} max Maximum.
 * @returns {number} Clamped value.
 */
function lieferantenbewertungBegrenze(wert, min, max) {
  return Math.min(max, Math.max(min, wert));
}

/**
 * Formats a number with German decimal comma.
 *
 * @param {number} wert Value.
 * @param {number} [nachkomma=2] Decimal places.
 * @returns {string} Formatted number.
 */
function lieferantenbewertungZahl(wert, nachkomma = 2) {
  return Number(wert).toLocaleString("de-DE", {
    minimumFractionDigits: nachkomma,
    maximumFractionDigits: nachkomma,
  });
}

/**
 * Formats an integer with German thousands separator.
 *
 * @param {number} wert Value.
 * @returns {string} Formatted number without decimals.
 */
function lieferantenbewertungGanzzahl(wert) {
  return Math.round(Number(wert) || 0).toLocaleString("de-DE");
}

/**
 * Shortens long text for SVG lines.
 *
 * @param {string} text Text.
 * @param {number} maxLength Maximum length.
 * @returns {string} Shortened text.
 */
function lieferantenbewertungKuerzen(text, maxLength = 38) {
  const s = String(text || "");
  if (s.length <= maxLength) return s;
  return s.slice(0, maxLength - 1).trimEnd() + "…";
}

/**
 * Builds the company display name with legal form and town from YAML.
 *
 * @param {string} name Company name from the dropdown.
 * @returns {string} Display text.
 */
function lieferantenbewertungFirmenName(name) {
  if (!name) return "";
  const eintrag =
    typeof yamlData !== "undefined" && Array.isArray(yamlData)
      ? yamlData.find((e) => e.unternehmen?.name === name)
      : null;
  const u = eintrag?.unternehmen;
  if (!u) return name;
  const rechtsform = u.rechtsform ? ` ${u.rechtsform}` : "";
  const ort = u.adresse?.ort ? `, ${u.adresse.ort}` : "";
  return `${u.name}${rechtsform}${ort}`;
}

/**
 * Builds a single SVG star polygon.
 *
 * @param {number} cx Center x.
 * @param {number} cy Center y.
 * @param {number} r Outer radius.
 * @param {boolean} gefuellt Whether the star is filled.
 * @param {string} farbe Fill/stroke color.
 * @param {string} [randFarbe] Stroke color.
 * @returns {string} SVG polygon markup.
 */
function lieferantenbewertungStern(
  cx,
  cy,
  r,
  gefuellt,
  farbe,
  randFarbe = farbe,
) {
  const punkte = [];
  for (let i = 0; i < 10; i++) {
    const winkel = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.42;
    punkte.push(
      `${(cx + Math.cos(winkel) * radius).toFixed(1)},${(cy + Math.sin(winkel) * radius).toFixed(1)}`,
    );
  }
  return `<polygon points="${punkte.join(" ")}" fill="${gefuellt ? farbe : "#ffffff"}" stroke="${randFarbe}" stroke-width="${Math.max(1, r * 0.11).toFixed(2)}" stroke-linejoin="round"/>`;
}

/**
 * Builds a row of five stars.
 *
 * @param {number} x X position of the first star center.
 * @param {number} y Y position of the star centers.
 * @param {number} wert Number of filled stars (0–5).
 * @param {number} r Star radius.
 * @param {string} farbe Fill/stroke color.
 * @param {string} [randFarbe] Stroke color.
 * @param {number} [abstandFaktor=2.35] Center spacing factor.
 * @returns {string} SVG group markup.
 */
function lieferantenbewertungSterneReihe(
  x,
  y,
  wert,
  r,
  farbe,
  randFarbe = farbe,
  abstandFaktor = 2.35,
) {
  let ausgabe = `<g>`;
  const anzahl = lieferantenbewertungBegrenze(Math.round(wert), 0, 5);
  for (let i = 0; i < 5; i++) {
    ausgabe += lieferantenbewertungStern(
      x + i * r * abstandFaktor,
      y,
      r,
      i < anzahl,
      farbe,
      randFarbe,
    );
  }
  ausgabe += `</g>`;
  return ausgabe;
}

/**
 * Builds the hidden metadata block used for SVG import.
 *
 * @param {Object} d Normalized rating data.
 * @returns {string} SVG metadata markup.
 */
function lieferantenbewertungMetadaten(d) {
  return (
    `<metadata>` +
    `<desc id="lieferantenbewertungUnternehmen">${lieferantenbewertungEsc(d.unternehmen || "")}</desc>` +
    `<desc id="lieferantenbewertungLayout">${lieferantenbewertungEsc(d.layout)}</desc>` +
    `<desc id="lieferantenbewertungPlatz">${lieferantenbewertungEsc(String(d.platz))}</desc>` +
    `<desc id="lieferantenbewertungBewertung">${lieferantenbewertungEsc(lieferantenbewertungZahl(d.bewertung, 2))}</desc>` +
    `<desc id="lieferantenbewertungAnzahl">${lieferantenbewertungEsc(String(Math.round(Number(d.anzahl) || 0)))}</desc>` +
    d.kategorien
      .map(
        (kat) =>
          `<desc id="lieferantenbewertung${kat.key.charAt(0).toUpperCase()}${kat.key.slice(1)}">${lieferantenbewertungEsc(String(kat.wert))}</desc>`,
      )
      .join("") +
    `</metadata>`
  );
}

/**
 * Layout 1: classic industrial supplier portal.
 *
 * @param {Object} d Normalized rating data.
 * @returns {{breite: number, hoehe: number, inhalt: string}} Layout data.
 */
function lieferantenbewertungLayoutKlassisch(d) {
  const breite = 760;
  const hoehe = 430;
  const teile = [];
  const farbe = "#111827";

  teile.push(
    `<rect x="0.75" y="0.75" width="${breite - 1.5}" height="${hoehe - 1.5}" fill="#ffffff" stroke="${farbe}" stroke-width="1.5"/>`,
    `<rect x="7" y="7" width="${breite - 14}" height="${hoehe - 14}" fill="none" stroke="#e5e7eb" stroke-width="1"/>`,
    `<rect x="1" y="1" width="${breite - 2}" height="65" fill="#f3f4f6"/>`,
    `<line x1="1" y1="66" x2="${breite - 1}" y2="66" stroke="${farbe}" stroke-width="2.5"/>`,
    `<text x="30" y="43" font-size="25" font-weight="bold" fill="${farbe}">Lieferantenbewertung</text>`,
    `<text x="${breite - 30}" y="42" font-size="12" text-anchor="end" fill="#6b7280">Bewertungsübersicht</text>`,
    `<text x="30" y="98" font-size="16" fill="#1f2937">Hier die Bewertung für Ihre Lieferantenauswahl:</text>`,
    `<text x="30" y="132" font-size="26" font-weight="bold" fill="${farbe}">${lieferantenbewertungEsc(lieferantenbewertungKuerzen(d.firmenAnzeige, 36))}</text>`,
  );

  // Rang-Box rechts
  teile.push(
    `<rect x="590" y="80" width="140" height="92" rx="5" fill="#ffffff" stroke="${farbe}" stroke-width="1.2"/>`,
    `<text x="660" y="108" font-size="17" font-weight="bold" text-anchor="middle" fill="${farbe}">Nr. ${d.platz}</text>`,
    `<text x="660" y="128" font-size="13" text-anchor="middle" fill="${farbe}">von ${LIEFERANTENBEWERTUNG_GESAMT_PLAETZE}</text>`,
    `<text x="660" y="146" font-size="12" text-anchor="middle" fill="#1f2937">gelisteten</text>`,
    `<text x="660" y="162" font-size="12" text-anchor="middle" fill="#1f2937">Lieferanten</text>`,
  );

  // Gesamtbewertung in dezenter Panel-Fläche
  teile.push(
    `<rect x="24" y="154" width="520" height="72" rx="8" fill="#f8fafc" stroke="#e5e7eb" stroke-width="1"/>`,
    `<rect x="24" y="154" width="5" height="72" rx="2.5" fill="#1f3a63"/>`,
    `<text x="44" y="204" font-size="38" font-weight="bold" fill="${farbe}">Ø</text>`,
    `<text x="88" y="202" font-size="30" font-weight="bold" fill="${farbe}">${lieferantenbewertungEsc(lieferantenbewertungZahl(d.bewertung, 2))} von 5</text>`,
    `<text x="350" y="202" font-size="15" fill="#374151">(${lieferantenbewertungEsc(lieferantenbewertungGanzzahl(d.anzahl))} Bewertungen)</text>`,
  );

  // Kategorien
  d.kategorien.forEach((kat, index) => {
    const y = 268 + index * 34;
    if (index > 0) {
      teile.push(
        `<line x1="90" y1="${y - 21}" x2="360" y2="${y - 21}" stroke="#e5e7eb" stroke-width="1"/>`,
      );
    }
    teile.push(
      `<text x="90" y="${y}" font-size="18" fill="${farbe}">${lieferantenbewertungEsc(kat.label)}</text>`,
      lieferantenbewertungSterneReihe(225, y - 6, kat.wert, 12, farbe),
    );
  });

  // Legende
  teile.push(
    `<rect x="420" y="238" width="290" height="132" rx="8" fill="#f9fafb" stroke="#cbd5e1" stroke-width="1.2"/>`,
    `<text x="438" y="261" font-size="13.5" font-style="italic" fill="${farbe}">So lesen Sie unsere Sterne:</text>`,
    lieferantenbewertungSterneReihe(445, 286, 5, 9, farbe),
    `<text x="554" y="291" font-size="13" fill="${farbe}">ausgezeichnet</text>`,
    lieferantenbewertungSterneReihe(445, 324, 0, 9, farbe),
    `<text x="554" y="329" font-size="13" fill="${farbe}">sehr schlecht</text>`,
  );

  return { breite, hoehe, inhalt: teile.join("") };
}

/**
 * Layout 2: modern dashboard card.
 *
 * @param {Object} d Normalized rating data.
 * @returns {{breite: number, hoehe: number, inhalt: string}} Layout data.
 */
function lieferantenbewertungLayoutModern(d) {
  const breite = 760;
  const hoehe = 420;
  const teile = [];
  const dunkel = "#18324f";
  const blau = "#2563eb";
  const gold = "#f59e0b";
  const goldRand = "#d97706";
  const grau = "#64748b";

  teile.push(
    `<rect x="1" y="1" width="${breite - 2}" height="${hoehe - 2}" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>`,
    `<rect x="1" y="1" width="${breite - 2}" height="86" rx="18" fill="${dunkel}"/>`,
    `<rect x="1" y="50" width="${breite - 2}" height="37" fill="${dunkel}"/>`,
    `<text x="30" y="38" font-size="25" font-weight="bold" fill="#ffffff">Lieferanten-Check</text>`,
    `<text x="30" y="62" font-size="13" fill="#cbd5e1">Bewertung im Überblick</text>`,
    `<rect x="570" y="22" width="160" height="44" rx="22" fill="#2c4a6b"/>`,
    `<text x="650" y="49" font-size="13" font-weight="bold" text-anchor="middle" fill="#ffffff">Platz ${d.platz} von ${LIEFERANTENBEWERTUNG_GESAMT_PLAETZE}</text>`,
  );

  // Firmenkarte
  teile.push(
    `<rect x="30" y="102" width="700" height="72" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1"/>`,
    `<rect x="30" y="102" width="6" height="72" rx="3" fill="${blau}"/>`,
    `<text x="54" y="136" font-size="24" font-weight="bold" fill="#0f172a">${lieferantenbewertungEsc(lieferantenbewertungKuerzen(d.firmenAnzeige, 42))}</text>`,
    `<text x="54" y="157" font-size="12.5" fill="${grau}">Bewertung für Ihre Lieferantenauswahl</text>`,
  );

  // Bewertungskarte links
  const fortschritt = lieferantenbewertungBegrenze(d.bewertung, 0, 5) / 5;
  teile.push(
    `<rect x="30" y="190" width="205" height="152" rx="12" fill="#ffffff" stroke="#dbe3ee" stroke-width="1"/>`,
    `<text x="52" y="252" font-size="38" font-weight="bold" fill="${blau}">${lieferantenbewertungEsc(lieferantenbewertungZahl(d.bewertung, 2))}</text>`,
    `<text x="166" y="252" font-size="16" fill="#475569">von 5</text>`,
    `<text x="52" y="278" font-size="13" fill="${grau}">Ø Gesamtbewertung</text>`,
    `<text x="52" y="300" font-size="13" font-weight="bold" fill="#334155">${lieferantenbewertungEsc(lieferantenbewertungGanzzahl(d.anzahl))} Bewertungen</text>`,
    `<rect x="52" y="314" width="160" height="8" rx="4" fill="#e2e8f0"/>`,
    `<rect x="52" y="314" width="${(160 * fortschritt).toFixed(1)}" height="8" rx="4" fill="${blau}"/>`,
  );

  // Kategorien 2x2
  d.kategorien.forEach((kat, index) => {
    const x = index % 2 === 0 ? 250 : 495;
    const y = index < 2 ? 190 : 275;
    const w = 235;
    teile.push(
      `<rect x="${x}" y="${y}" width="${w}" height="72" rx="10" fill="#ffffff" stroke="#dbe3ee" stroke-width="1"/>`,
      `<text x="${x + 16}" y="${y + 25}" font-size="15" font-weight="bold" fill="#334155">${lieferantenbewertungEsc(kat.label)}</text>`,
      `<text x="${x + w - 16}" y="${y + 25}" font-size="13" font-weight="bold" text-anchor="end" fill="${blau}">${kat.wert}/5</text>`,
      lieferantenbewertungSterneReihe(
        x + 22,
        y + 50,
        kat.wert,
        8.5,
        gold,
        goldRand,
      ),
    );
  });

  // Legende unten
  teile.push(
    `<text x="30" y="386" font-size="14" fill="${grau}">Sterne:</text>`,
    lieferantenbewertungSterneReihe(108, 381, 5, 8, gold, goldRand),
    `<text x="202" y="386" font-size="14" fill="${grau}">ausgezeichnet</text>`,
    lieferantenbewertungSterneReihe(368, 381, 0, 8, gold, goldRand),
    `<text x="462" y="386" font-size="14" fill="${grau}">sehr schlecht</text>`,
  );

  return { breite, hoehe, inhalt: teile.join("") };
}

/**
 * Layout 3: compact teal sidebar layout.
 *
 * @param {Object} d Normalized rating data.
 * @returns {{breite: number, hoehe: number, inhalt: string}} Layout data.
 */
function lieferantenbewertungLayoutKompakt(d) {
  const breite = 760;
  const hoehe = 400;
  const teile = [];
  const teal = "#0f766e";
  const dunkel = "#0f172a";
  const grau = "#6b7280";

  teile.push(
    `<rect x="0.5" y="0.5" width="${breite - 1}" height="${hoehe - 1}" fill="#ffffff" stroke="#d1d5db" stroke-width="1"/>`,
    // Seitenleiste
    `<rect x="0.5" y="0.5" width="176" height="${hoehe - 1}" fill="${teal}"/>`,
    `<text x="20" y="42" font-size="20" font-weight="bold" fill="#ffffff">Lieferanten-</text>`,
    `<text x="20" y="69" font-size="20" font-weight="bold" fill="#ffffff">bewertung</text>`,
    `<line x1="20" y1="88" x2="152" y2="88" stroke="#5eead4" stroke-width="1.5"/>`,
    `<text x="20" y="108" font-size="11.5" fill="#ccfbf1">Bewertung im Überblick</text>`,
    `<rect x="20" y="156" width="136" height="96" rx="10" fill="#115e59" stroke="#5eead4" stroke-width="1"/>`,
    `<text x="88" y="188" font-size="21" font-weight="bold" text-anchor="middle" fill="#ffffff">Nr. ${d.platz}</text>`,
    `<text x="88" y="210" font-size="13" text-anchor="middle" fill="#ccfbf1">von ${LIEFERANTENBEWERTUNG_GESAMT_PLAETZE}</text>`,
    `<text x="88" y="228" font-size="10.5" text-anchor="middle" fill="#ccfbf1">gelisteten</text>`,
    `<text x="88" y="242" font-size="10.5" text-anchor="middle" fill="#ccfbf1">Lieferanten</text>`,
  );

  // Hauptbereich
  teile.push(
    `<text x="200" y="34" font-size="12" font-weight="bold" fill="${teal}">LIEFERANTENBEWERTUNG</text>`,
    `<text x="200" y="68" font-size="24" font-weight="bold" fill="${dunkel}">${lieferantenbewertungEsc(lieferantenbewertungKuerzen(d.firmenAnzeige, 34))}</text>`,
    `<text x="200" y="90" font-size="12.5" fill="${grau}">Hier die Bewertung für Ihre Lieferantenauswahl:</text>`,
    `<text x="200" y="166" font-size="36" font-weight="bold" fill="${teal}">Ø ${lieferantenbewertungEsc(lieferantenbewertungZahl(d.bewertung, 2))} von 5</text>`,
    `<text x="200" y="190" font-size="13" fill="#374151">(${lieferantenbewertungEsc(lieferantenbewertungGanzzahl(d.anzahl))} Bewertungen)</text>`,
  );

  // Kategorien 2x2
  d.kategorien.forEach((kat, index) => {
    const x = index % 2 === 0 ? 200 : 470;
    const y = index < 2 ? 208 : 288;
    const w = 260;
    teile.push(
      `<rect x="${x}" y="${y}" width="${w}" height="68" rx="10" fill="#f0fdfa" stroke="#99f6e4" stroke-width="1"/>`,
      `<text x="${x + 14}" y="${y + 24}" font-size="14" font-weight="bold" fill="#134e4a">${lieferantenbewertungEsc(kat.label)}</text>`,
      `<text x="${x + w - 14}" y="${y + 24}" font-size="12" font-weight="bold" text-anchor="end" fill="${teal}">${kat.wert}/5</text>`,
      lieferantenbewertungSterneReihe(x + 22, y + 48, kat.wert, 8.5, teal),
    );
  });

  // Legende
  teile.push(
    lieferantenbewertungSterneReihe(210, 382, 5, 6, teal),
    `<text x="282" y="386" font-size="13" fill="${grau}">ausgezeichnet</text>`,
    lieferantenbewertungSterneReihe(392, 382, 0, 6, teal),
    `<text x="464" y="386" font-size="13" fill="${grau}">sehr schlecht</text>`,
  );

  return { breite, hoehe, inhalt: teile.join("") };
}

/**
 * Builds the complete SVG for the supplier rating.
 *
 * @param {Object} d Normalized rating data.
 * @returns {string} SVG markup.
 */
function lieferantenbewertungBaueSvg(d) {
  const layoutFn =
    d.layout === "modern"
      ? lieferantenbewertungLayoutModern
      : d.layout === "kompakt"
        ? lieferantenbewertungLayoutKompakt
        : lieferantenbewertungLayoutKlassisch;
  const { breite, hoehe, inhalt } = layoutFn(d);
  return (
    `<svg id="lieferantenbewertungSVG" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" ` +
    `style="width:100%;max-width:${breite}px;height:auto;background-color:#fff" ` +
    `font-family="Helvetica, Arial, sans-serif">` +
    lieferantenbewertungMetadaten(d) +
    inhalt +
    `</svg>`
  );
}

/**
 * Collects all unique parent suppliers (Stammlieferanten) of the model
 * company's materials across all material categories.
 *
 * @returns {string[]} Supplier company names.
 */
function lieferantenbewertungStammlieferanten() {
  if (
    typeof yamlData === "undefined" ||
    !Array.isArray(yamlData) ||
    yamlData.length === 0
  )
    return [];
  const firmen = yamlData.map((e) => e.unternehmen).filter(Boolean);
  const myCompany = (localStorage.getItem("myCompany") || "").trim();
  const kategorien = ["AWR", "AWF", "AWH", "AWB"];
  const modell = myCompany
    ? firmen.find((u) => u.name === myCompany)
    : firmen.find((u) =>
        kategorien.some(
          (key) =>
            Array.isArray(u.werkstoffe?.[key]) &&
            u.werkstoffe[key].length > 0,
        ),
      );
  if (!modell) return [];

  const ids = new Set();
  kategorien.forEach((key) => {
    const liste = modell.werkstoffe?.[key];
    if (!Array.isArray(liste)) return;
    liste.forEach((w) => {
      if (w && typeof w === "object" && w.stammlieferant)
        ids.add(String(w.stammlieferant));
    });
  });

  const namen = [];
  ids.forEach((id) => {
    const firma = firmen.find((u) => String(u.id) === id);
    if (firma?.name && !namen.includes(firma.name)) namen.push(firma.name);
  });
  return namen;
}

/**
 * Picks a random parent supplier of the model company.
 *
 * @returns {string} Company name or empty string.
 */
function lieferantenbewertungZufaelligerLieferant() {
  const namen = lieferantenbewertungStammlieferanten();
  if (namen.length === 0) return "";
  return namen[Math.floor(Math.random() * namen.length)];
}

/**
 * Fills the company dropdown from YAML if it is still empty.
 *
 * @returns {void}
 */
function lieferantenbewertungUnternehmenBefuellen() {
  const select = document.getElementById("datenLieferantenbewertung");
  if (!select) return;
  if (Array.from(select.options).some((o) => o.value)) return;
  const daten =
    typeof yamlData !== "undefined" && Array.isArray(yamlData) ? yamlData : [];
  if (daten.length === 0) return;

  select.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "— Bitte Unternehmen auswählen —";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);

  [...daten]
    .sort((a, b) => {
      const brancheA = a.unternehmen?.branche || "";
      const brancheB = b.unternehmen?.branche || "";
      const vergleichBranche = brancheA.localeCompare(brancheB);
      if (vergleichBranche !== 0) return vergleichBranche;
      return (a.unternehmen?.name || "").localeCompare(
        b.unternehmen?.name || "",
      );
    })
    .forEach((firma) => {
      const u = firma.unternehmen;
      if (!u?.name) return;
      const option = document.createElement("option");
      option.value = u.name;
      option.textContent = `${u.branche ? `${u.branche} - ` : ""}${u.name} ${u.rechtsform || ""}`.trim();
      select.appendChild(option);
    });
}

/**
 * Reads the form values and renders the supplier rating into the preview.
 *
 * @returns {void}
 */
function lieferantenbewertungErstellen() {
  const container = document.getElementById("lieferantenbewertungContainer");
  if (!container) return;

  lieferantenbewertungUnternehmenBefuellen();

  const layoutFeld = document.getElementById(
    "svgDropdownLieferantenbewertung",
  );
  const layout = LIEFERANTENBEWERTUNG_LAYOUTS.includes(layoutFeld?.value)
    ? layoutFeld.value
    : "modern";

  const firmenFeld = document.getElementById("datenLieferantenbewertung");
  let unternehmen = firmenFeld?.value?.trim() || "";
  if (!unternehmen && firmenFeld) {
    const zufallsLieferant = lieferantenbewertungZufaelligerLieferant();
    const zufallsOption = zufallsLieferant
      ? Array.from(firmenFeld.options).find(
          (o) => o.value === zufallsLieferant,
        )
      : null;
    const erste =
      zufallsOption || Array.from(firmenFeld.options).find((o) => o.value);
    if (erste) {
      firmenFeld.value = erste.value;
      unternehmen = erste.value;
    }
  }

  const platz = Math.round(
    lieferantenbewertungBegrenze(
      lieferantenbewertungParseZahl(
        document.getElementById("lieferantenbewertungPlatzInput")?.value,
        31,
      ),
      1,
      LIEFERANTENBEWERTUNG_GESAMT_PLAETZE,
    ),
  );
  const anzahl = Math.round(
    lieferantenbewertungBegrenze(
      lieferantenbewertungParseZahl(
        document.getElementById("lieferantenbewertungAnzahlInput")?.value,
        1300,
      ),
      0,
      999999,
    ),
  );

  const kategorien = LIEFERANTENBEWERTUNG_KATEGORIEN.map((kat) => ({
    key: kat.key,
    label: kat.label,
    wert: Math.round(
      lieferantenbewertungBegrenze(
        lieferantenbewertungParseZahl(
          document.getElementById(kat.inputId)?.value,
          kat.defaultWert,
        ),
        0,
        5,
      ),
    ),
  }));
  const bewertung =
    kategorien.length > 0
      ? Math.round(
          (kategorien.reduce((summe, kat) => summe + kat.wert, 0) /
            kategorien.length) *
            100,
        ) / 100
      : 0;
  const bewertungFeld = document.getElementById(
    "lieferantenbewertungBewertungInput",
  );
  if (bewertungFeld) bewertungFeld.value = String(bewertung);

  const daten = {
    unternehmen,
    firmenAnzeige:
      lieferantenbewertungFirmenName(unternehmen) ||
      "Unternehmen auswählen",
    layout,
    platz,
    bewertung,
    anzahl,
    kategorien,
  };

  const svgMarkup = lieferantenbewertungBaueSvg(daten);
  const parsed =
    typeof safelyParseSVG === "function" ? safelyParseSVG(svgMarkup) : null;
  container.innerHTML = "";
  if (parsed && parsed.nodeType === 1) {
    container.appendChild(parsed);
  } else {
    container.innerHTML = svgMarkup;
  }
}

/**
 * Fills all numeric fields with random values and updates the preview.
 *
 * @returns {void}
 */
function lieferantenbewertungZufallswerte() {
  lieferantenbewertungUnternehmenBefuellen();
  /** Setzt den Wert eines Formularfelds, falls das Element existiert. */
  const setze = (id, wert) => {
    const el = document.getElementById(id);
    if (el) el.value = String(wert);
  };

  const firmenFeld = document.getElementById("datenLieferantenbewertung");
  const zufallsLieferant = lieferantenbewertungZufaelligerLieferant();
  if (
    firmenFeld &&
    zufallsLieferant &&
    Array.from(firmenFeld.options).some(
      (o) => o.value === zufallsLieferant,
    )
  ) {
    firmenFeld.value = zufallsLieferant;
  }

  const kategorien = LIEFERANTENBEWERTUNG_KATEGORIEN.map(
    () => Math.floor(Math.random() * 5) + 1,
  );
  LIEFERANTENBEWERTUNG_KATEGORIEN.forEach((kat, index) =>
    setze(kat.inputId, kategorien[index]),
  );
  const durchschnitt =
    Math.round(
      (kategorien.reduce((summe, wert) => summe + wert, 0) /
        kategorien.length) *
        100,
    ) / 100;
  setze("lieferantenbewertungBewertungInput", durchschnitt);
  const platz = Math.round(
    lieferantenbewertungBegrenze(
      ((5 - durchschnitt) / 5) * (LIEFERANTENBEWERTUNG_GESAMT_PLAETZE - 1) + 1,
      1,
      LIEFERANTENBEWERTUNG_GESAMT_PLAETZE,
    ),
  );
  setze("lieferantenbewertungPlatzInput", platz);
  setze(
    "lieferantenbewertungAnzahlInput",
    Math.round((Math.random() * 4900 + 100) / 10) * 10,
  );

  lieferantenbewertungErstellen();
}

// Initialisierung: Eingabefelder überwachen und Vorschau erzeugen
document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("lieferantenbewertungContainer")) return;

  [
    "svgDropdownLieferantenbewertung",
    "lieferantenbewertungPlatzInput",
    "lieferantenbewertungBewertungInput",
    "lieferantenbewertungAnzahlInput",
    ...LIEFERANTENBEWERTUNG_KATEGORIEN.map((k) => k.inputId),
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", lieferantenbewertungErstellen);
    el.addEventListener("change", lieferantenbewertungErstellen);
  });

  lieferantenbewertungErstellen();
});

// Nach dem Laden der YAML-Daten Ansicht aktualisieren
document.addEventListener("yamlDataLoaded", () => {
  if (document.getElementById("lieferantenbewertungContainer")) {
    lieferantenbewertungErstellen();
  }
});
