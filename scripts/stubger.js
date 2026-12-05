/* eslint-disable no-console */
/**
 * Adds uniform English JSDoc stubs for named function declarations.
 *
 * Usage:
 *   node scripts/stubger.js js/belege-zufall.js js/export-buttons.js
 */

const fs = require("fs");
const path = require("path");

const inputs = process.argv.slice(2);
if (inputs.length === 0) {
  console.error("Missing input files.");
  process.exit(1);
}

function getEol(text) {
  return text.includes("\r\n") ? "\r\n" : "\n";
}

function lastNonEmptyLineIndex(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (String(lines[i]).trim() !== "") return i;
  }
  return -1;
}

function parseParams(paramsRaw) {
  const raw = String(paramsRaw || "").trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

function paramName(p, idx) {
  const base = String(p || "").split("=")[0].trim();
  if (/^[A-Za-z0-9_]+$/.test(base)) return base;
  return "param" + (idx + 1);
}

const funcRe = /^(\s*)(async\s+)?function\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/;

for (const rel of inputs) {
  const file = path.normalize(rel);
  const original = fs.readFileSync(file, "utf8");
  const eol = getEol(original);
  const lines = original.split(/\r?\n/);
  const out = [];

  const firstFileHeaderIndex = lines.findIndex((l) => l.includes("@file"));
  const alreadyHasFileHeader = firstFileHeaderIndex !== -1 && firstFileHeaderIndex < 30;

  if (!alreadyHasFileHeader) {
    out.push("/**");
    out.push(" * @file File-level description (auto-generated JSDoc stub).");
    out.push(" *");
    out.push(" * TODO: Replace this stub with a precise description when refining documentation.");
    out.push(" */");
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = funcRe.exec(line);
    if (!m) {
      out.push(line);
      continue;
    }

    const indent = m[1] || "";
    const name = m[3];
    const paramsRaw = m[4];

    const prevIdx = lastNonEmptyLineIndex(out);
    const prevLine = prevIdx >= 0 ? String(out[prevIdx]).trim() : "";
    if (prevLine.endsWith("*/")) {
      out.push(line);
      continue;
    }

    const params = parseParams(paramsRaw);

    out.push(indent + "/**");
    out.push(indent + " * Implements " + name + ".");
    out.push(indent + " *");
    for (let pIdx = 0; pIdx < params.length; pIdx++) {
      out.push(indent + " * @param {*} " + paramName(params[pIdx], pIdx));
    }
    out.push(indent + " * @returns {any}");
    out.push(indent + " */");
    out.push(line);
  }

  fs.writeFileSync(file, out.join(eol), "utf8");
  console.log("Updated: " + rel);
}
