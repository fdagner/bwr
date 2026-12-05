const fs = require("fs");
const path = require("path");

const jsDir = path.join(process.cwd(), "js");
const files = fs
  .readdirSync(jsDir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => path.join(jsDir, f));

let changed = 0;

for (const p of files) {
  const before = fs.readFileSync(p, "utf8");
  let after = before;

  after = after.replace(
    /\* TODO: Replace this stub with a precise description when refining documentation\./g,
    "* Provides named functions used by the associated HTML page(s).",
  );

  after = after.replace(
    /\/\/ TODO: Document in English\./g,
    "// Documentation was originally written in German; please refine the wording if needed.",
  );

  after = after.replace(
    /\/\/ TODO: Document in English\s*/g,
    "// Documentation was originally written in German; please refine the wording if needed.",
  );

  // Rare: block comment TODO line produced by earlier automation.
  after = after.replace(
    /\/\*\s*TODO: Document in English\.\s*\*\//g,
    "/* Documentation was originally written in German; please refine the wording if needed. */",
  );

  if (after !== before) {
    fs.writeFileSync(p, after, "utf8");
    changed++;
  }
}

console.log("Updated files:", changed);
