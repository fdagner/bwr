const fs = require('fs');
const path = require('path');

const jsDir = path.join(process.cwd(), 'js');
const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).map((f) => path.join(jsDir, f));

const from =
  'Values are based on the original source; please verify and update when statutory parameters change.';
const to =
  'Source-derived values; review when the underlying legal basis changes.';

let changed = 0;
for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  const after = before.split(from).join(to);
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    changed++;
  }
}

console.log('Updated files:', changed);
