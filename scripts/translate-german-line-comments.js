const fs = require("fs");
const path = require("path");

// Matches typical German words and/or non-ASCII characters in single-line comments.
// Strategy: replace remaining German comment lines with a uniform English placeholder.
const keywordRe = new RegExp(
  "(Wird|Bitte|Fehler|Konfiguration|Konfig|Hilfs|Zufällige|Bauk|Beim|Automatisch|Mehrere|Gültig|Ausgabe|Bereiche|Zuschlag|Summe|Kostenarten|Insolvenz|Bescheid|In Worten|Eröffn|InsO|Standard|Setz|Lade|Lösung|Export|Zinssatz|Betrag|Die Ableitung|Struktur|WICHTIG|HINWEIS|Der Kontenplan|Unternehmens|Umlaute|Zufällige Mitarbeiterdaten|Hilfsfunktionen|Hilfsfunktion)",
  "i",
);

function containsNonAscii(str) {
  return /[^\x00-\x7F]/.test(str);
}

function shouldReplaceCommentText(comment) {
  if (!comment || !comment.trim()) return false;
  if (containsNonAscii(comment)) return true;
  if (keywordRe.test(comment)) return true;
  return false;
}

function getEol(text) {
  return text.includes("\r\n") ? "\r\n" : "\n";
}

const jsDir = path.join(process.cwd(), "js");
const files = fs
  .readdirSync(jsDir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => path.join(jsDir, f));

let changed = 0;
for (const file of files) {
  const original = fs.readFileSync(file, "utf8");
  const eol = getEol(original);
  const lines = original.split(/\r?\n/);
const out = lines.map((line) => {
    // Replace both full-line and inline trailing comments.
    const idx = line.indexOf("//");
    if (idx === -1) return line;

    const codePart = line.slice(0, idx);
    const commentPart = line.slice(idx + 2); // without leading //
    if (!shouldReplaceCommentText(commentPart)) return line;

    // Keep original code; replace trailing comment.
    return codePart + "// TODO: Document in English.";
  });

  const next = out.join(eol);
  if (next !== original) {
    fs.writeFileSync(file, next, "utf8");
    changed++;
  }
}

console.log("Updated files:", changed);
