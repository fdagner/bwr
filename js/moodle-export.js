/**
 * @file Shared Moodle XML export helpers.
 *
 * Builds Moodle `qtype_accounting` questions from a list of prepared
 * “fragens” (questions) and provides the core helper functions used by the
 * per-receipt builders in `moodle-export-*.js`.
 */
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// https://github.com/lambda9-gmbh/moodle-qtype_accounting
//
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

// Source-derived values; review when the underlying legal basis changes.
const MOODLE_KONTENPLAN_ID = 2;
const MOODLE_KONTENPLAN_NAME = "Kontenplan BwR 8-10";
const MOODLE_KONTENPLAN = [
  "0500 GR",
  "0530 BVG",
  "0700 MA",
  "0840 FP",
  "0860 BM",
  "0870 BGA",
  "0890 GWG",
  "1500 WP",
  "2000 R",
  "2010 F",
  "2020 H",
  "2030 B",
  "2400 FO",
  "2470 ZWFO",
  "2600 VORST",
  "2800 BK",
  "2880 KA",
  "2900 ARA",
  "3000 EK",
  "3001 P",
  "3670 EWB",
  "3680 PWB",
  "3900 SORST",
  "4200 KBKV",
  "4250 LBKV",
  "4400 VE",
  "4800 UST",
  "4830 VFA",
  "4840 VSV",
  "4900 PRA",
  "5000 UEFE",
  "5001 EBFE",
  "5400 EMP",
  "5430 ASBE",
  "5490 PFE",
  "5495 EFO",
  "5650 EAWP",
  "5710 ZE",
  "5780 DDE",
  "6000 AWR",
  "6001 BZKR",
  "6002 NR",
  "6010 AWF",
  "6011 BZKF",
  "6012 NF",
  "6020 AWH",
  "6021 BZKH",
  "6022 NH",
  "6030 AWB",
  "6031 BZKB",
  "6032 NB",
  "6040 AWVM",
  "6140 AFR",
  "6160 FRI",
  "6200 LG",
  "6400 AGASV",
  "6520 ABSA",
  "6540 ABGWG",
  "6700 AWMP",
  "6710 LS",
  "6730 GEB",
  "6750 KGV",
  "6760 PROV",
  "6770 RBK",
  "6800 BMK",
  "6820 KOM",
  "6850 REK",
  "6870 WER",
  "6900 VBEI",
  "6950 ABFO",
  "6990 PFAW",
  "7000 GWST",
  "7020 GRST",
  "7030 KFZST",
  "7460 VAWP",
  "7510 ZAW",
];

let moodleFragen = [];

 /**
  * Resets the internal list of Moodle questions.
  *
  * @returns {void}
  */
function moodleReset() {
  moodleFragen = [];
}

// Source-derived values; review when the underlying legal basis changes.
 /**
  * Parses/normalises a monetary amount for Moodle XML.
  *
  * @param {string|number|null|undefined} str Input amount (may contain
  *   locale-specific separators and currency symbols).
  * @returns {number} Parsed numeric value (0 when invalid).
  */
function moodleBetrag(str) {
  const n = parseFloat(
    String(str ?? "")
      .replace(/[^\d,-]/g, "")
      .replace(",", "."),
  );
  return isNaN(n) ? 0 : n;
}

/**
  * Escapes text for XML.
  *
  * @param {string|number|null|undefined} s Text to escape for XML.
  * @returns {string} Escaped string.
  */
function moodleEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
  * Wraps text in a CDATA section for XML.
  *
  * @param {string|number|null|undefined} s Text to wrap in a CDATA section.
  * @returns {string} CDATA-wrapped XML content.
  */
function moodleCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

// ---------------------------------------------------------------------------
// Feedback-Tabellen (erscheinen in Moodle als allgemeines Feedback)
// ---------------------------------------------------------------------------
 /**
  * Builds an HTML table used as feedback for Moodle questions.
  *
  * @param {Array<Array<string|number|boolean|undefined|null>>} zeilen
  *   Rows as used by the local `tr` builder.
  * @returns {string} HTML table snippet.
  */
function moodleTabelle(zeilen) {
  const tr = ([a, b, c, top]) =>
    `<tr><td${top ? ' style="border-top:1px solid #ccc"' : ""}>${a}</td>` +
    `<td style="text-align:right;padding-left:16px${top ? ";border-top:1px solid #ccc" : ""}">${b}</td>` +
    `<td style="text-align:right;padding-left:8px">${c || ""}</td></tr>`;
  return `<table style="border-collapse:collapse;white-space:nowrap"><tbody>${zeilen.map(tr).join("")}</tbody></table>`;
}

// ---------------------------------------------------------------------------
// XML erzeugen
// ---------------------------------------------------------------------------
 /**
  * Computes the total Moodle points from debit/credit markers.
  *
  * @param {Array<{d?:any, c?:any}>} zeilen Entry rows containing optional
  *   debit/credit markers.
  * @returns {number} Total points computed from debit/credit markers.
  */
function moodlePunkte(zeilen) {
  // Source-derived values; review when the underlying legal basis changes.
  return zeilen.reduce((s, z) => s + (z.d ? 1 : 0) + (z.c ? 1 : 0), 0);
}

/**
  * Builds a complete Moodle XML document from prepared questions.
  *
  * @param {Array<{name:string, zeilen:Array<any>, text:string, feedback?:string}>} fragen
  *   Questions to export.
  * @param {string} praefix Category/name prefix.
  * @returns {string} Complete Moodle XML document as a string.
  */
function baueMoodleXml(fragen, praefix) {
  const kontenplanXml =
    `    <chartofaccounts>\n      <chartname>${moodleEsc(MOODLE_KONTENPLAN_NAME)}</chartname>\n` +
    MOODLE_KONTENPLAN.map(
      (k, i) =>
        `      <account>\n        <accountname>${moodleEsc(k)}</accountname>\n        <sortorder>${i}</sortorder>\n      </account>\n`,
    ).join("") +
    `    </chartofaccounts>\n`;

  const kategorie = praefix.replace(/[\/\\]/g, "-");
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n`;

  // Source-derived values; review when the underlying legal basis changes.
  xml +=
    `  <question type="category">\n    <category>\n      <text>${moodleEsc("$course$/top/" + kategorie)}</text>\n    </category>\n` +
    `    <info format="moodle_auto_format">\n      <text></text>\n    </info>\n    <idnumber></idnumber>\n  </question>\n\n`;

  fragen.forEach((f) => {
    const punkte = moodlePunkte(f.zeilen);
    xml += `  <question type="accounting">\n`;
    xml += `    <name>\n      <text>${moodleEsc(`${praefix}_${f.name} (${punkte}P)`)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${moodleCdata(f.text)}</text>\n    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text>${moodleCdata(f.feedback || "")}</text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${punkte.toFixed(7)}</defaultgrade>\n`;
    xml += `    <penalty>0</penalty>\n    <hidden>0</hidden>\n    <idnumber></idnumber>\n`;
    xml += `    <chartofaccountsid>${MOODLE_KONTENPLAN_ID}</chartofaccountsid>\n`;
    xml += `    <accountsindropdown>0</accountsindropdown>\n    <numberformat>de</numberformat>\n`;
    xml += `    <extraentrydeduction>0.0000000</extraentrydeduction>\n    <allornothinggrading>0</allornothinggrading>\n`;
    xml += `    <allowmultipleentries>1</allowmultipleentries>\n    <maxentries>${Math.max(5, f.zeilen.length + 1)}</maxentries>\n`;
    xml += `    <gradingmode>points</gradingmode>\n    <currency></currency>\n    <entries>\n`;
    f.zeilen.forEach((z, i) => {
      xml +=
        `      <entry>\n        <sortorder>${i}</sortorder>\n` +
        `        <debitaccount>${moodleEsc(z.d)}</debitaccount>\n        <debitamount>${(z.d ? z.da : 0).toFixed(2)}</debitamount>\n` +
        `        <creditaccount>${moodleEsc(z.c)}</creditaccount>\n        <creditamount>${(z.c ? z.ca : 0).toFixed(2)}</creditamount>\n` +
        `        <weight_debitaccount>1</weight_debitaccount>\n        <weight_debitamount>1</weight_debitamount>\n` +
        `        <weight_creditaccount>1</weight_creditaccount>\n        <weight_creditamount>1</weight_creditamount>\n` +
        `        <explanation></explanation>\n      </entry>\n`;
    });
    xml += `    </entries>\n${kontenplanXml}  </question>\n\n`;
  });

  return xml + `</quiz>\n`;
}

// ---------------------------------------------------------------------------
// Button-Handler
// ---------------------------------------------------------------------------
/**
  * Exports the currently prepared Moodle questions as an XML download.
  *
  * @returns {void}
  */
function exportiereMoodle() {
  if (!moodleFragen.length) {
    zeigeModal(
      "Keine exportierbaren Fragen vorhanden. Bitte zuerst Aufgaben erstellen (die Differenzkalkulation enthält keinen Buchungssatz und kann nicht exportiert werden).",
    );
    return;
  }
  const praefix = (
    document.getElementById("moodlePraefix")?.value || "BwR 8 Einkauf"
  ).trim();
  const xml = baueMoodleXml(moodleFragen, praefix);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-${praefix
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(
      /^-|-$/g,
      "",
    )}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
