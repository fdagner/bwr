const fs = require('fs');
const path = require('path');

const jsDir = path.join(process.cwd(), 'js');
const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).map(f => path.join(jsDir, f));

const from =
  'Statutory values are based on the original German source; please verify and update values/assumptions when needed.';
const to =
  'Values are based on the original source; please verify and update when statutory parameters change.';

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
