const fs = require('fs');
const path = require('path');

const phrase = '// Source-derived values; review when the underlying legal basis changes.';

const jsDir = path.join(process.cwd(), 'js');
const files = fs
  .readdirSync(jsDir)
  .filter((f) => f.endsWith('.js'))
  .map((f) => path.join(jsDir, f));

let totalChanges = 0;
const changedFiles = [];

for (const file of files) {
  const before = fs.readFileSync(file, 'utf8');
  const lines = before.split(/\r?\n/);
  let changed = false;

  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === phrase && lines[i - 1] === phrase) {
      lines.splice(i, 1);
      i--;
      changed = true;
    }
  }

  if (changed) {
    const after = lines.join('\n');
    if (after !== before) {
      fs.writeFileSync(file, after, 'utf8');
      totalChanges++;
      changedFiles.push(file);
    }
  }
}

console.log(`Changed files: ${changedFiles.length}`);
for (const f of changedFiles) console.log(f);
