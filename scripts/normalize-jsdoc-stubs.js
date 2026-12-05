const fs = require('fs');
const path = require('path');

const jsDir = path.join(process.cwd(), 'js');
const files = fs
  .readdirSync(jsDir)
  .filter((f) => f.endsWith('.js'))
  .map((f) => path.join(jsDir, f));

const replacements = [
  {
    from: 'File-level description (auto-generated JSDoc stub).',
    to: 'File-level description.',
  },
  {
    from: '@param {*} ',
    to: '@param {any} ',
  },
];

let changedFiles = 0;

for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  let after = before;
  for (const r of replacements) {
    after = after.split(r.from).join(r.to);
  }
  // Robust JSDoc stub type normalization (handles CRLF + whitespace).
  after = after.replace(/@returns\s*\{\s*any\s*\}/g, '@returns {unknown}');
  after = after.replace(/@param\s*\{\s*\*\s*\}/g, '@param {any}');
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    changedFiles++;
  }
}

console.log(`normalize-jsdoc-stubs: changed ${changedFiles} files`);
