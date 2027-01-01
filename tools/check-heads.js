#!/usr/bin/env node
"use strict";
/**
 * @file Prüft alle meinbwr.de-Seiten gegen den einheitlichen `<head>`-Standard.
 *
 * Exit-Code 0 = alles in Ordnung, 1 = mindestens ein Verstoß.
 */

const fs = require("fs");
const path = require("path");
const std = require("./head-standard.js");
const { parseHead } = require("./head-normalize.js");

const REQUIRED_META = [
  "description",
  "viewport",
  "robots",
  "theme-color",
  "color-scheme",
  "og:title",
  "og:description",
  "og:type",
  "og:url",
  "og:image",
  "og:image:width",
  "og:image:height",
  "og:image:alt",
  "og:site_name",
  "og:locale",
  "twitter:card",
  "twitter:title",
  "twitter:description",
  "twitter:image",
  "twitter:image:alt",
];

function categoryOf(tag, attrs) {
  if (tag === "title") return 4;
  if (tag === "style") return 16;
  if (tag === "meta") {
    if (attrs.charset) return 0;
    const key = attrs["http-equiv"] || attrs.name || attrs.property || "";
    if (key.toLowerCase() === "content-security-policy") return 1;
    if (attrs.name === "viewport") return 2;
    if (attrs.name === "description") return 5;
    if (attrs.name === "robots") return 7;
    if (attrs.property && attrs.property.startsWith("og:")) return 9;
    if (attrs.name && attrs.name.startsWith("twitter:")) return 10;
    if (attrs.name === "theme-color") return 11;
    if (attrs.name === "color-scheme") return 12;
    return 99;
  }
  if (tag === "link") {
    const rel = attrs.rel || "";
    if (rel === "icon" || rel === "shortcut icon") return 3;
    if (rel === "canonical") return 6;
    if (rel === "alternate") return 8;
    if (rel === "stylesheet") return 14;
    return 99;
  }
  if (tag === "script") {
    if ((attrs.type || "").toLowerCase() === "application/ld+json") return 13;
    if (attrs.src) return 15;
    return 99;
  }
  return 99;
}

function checkPage(file) {
  const p = path.join(std.ROOT, file);
  const html = fs.readFileSync(p, "utf8");
  const issues = [];

  if (html.charCodeAt(0) === 0xfeff) issues.push("UTF-8-BOM vorhanden");
  if (/\r/.test(html)) issues.push("CR-Zeilenenden vorhanden (LF erwartet)");

  const head = std.extractHead(html);
  if (head === null) {
    return ["kein <head> gefunden"];
  }

  if (!/^\s*<meta\s+charset="UTF-8"\s*\/?>/i.test(head)) {
    issues.push('erstes Head-Element ist nicht <meta charset="UTF-8" />');
  }

  // Verbotene Cache-Metas
  if (/http-equiv="(Cache-Control|Pragma|Expires)"/i.test(head)) {
    issues.push("verbotenes Cache-Meta (Cache-Control/Pragma/Expires)");
  }

  const titleCount = (head.match(/<title\b/gi) || []).length;
  if (titleCount !== 1) issues.push(`<title> ${titleCount}× gefunden (erwartet 1)`);

  const parsed = parseHead(head);
  const metaMap = {};
  const allMetaKeys = [];
  let cspContent = null;
  for (const attrs of parsed.metas) {
    if (attrs.charset) continue;
    const key = attrs.name || attrs.property || attrs["http-equiv"];
    if (!key) continue;
    allMetaKeys.push(key);
    if (metaMap[key] !== undefined) {
      issues.push(`Meta-Key doppelt: ${key}`);
    }
    metaMap[key] = attrs.content || "";
    if (key.toLowerCase() === "content-security-policy") {
      cspContent = attrs.content || "";
    }
  }

  if (cspContent !== std.expectedCsp(file)) {
    issues.push("CSP entspricht nicht dem Standard für diese Seite");
  }

  for (const key of REQUIRED_META) {
    if (metaMap[key] === undefined) {
      issues.push(`Pflicht-Meta fehlt: ${key}`);
    } else if (!String(metaMap[key]).trim()) {
      issues.push(`Pflicht-Meta leer: ${key}`);
    }
  }

  const canonical = std.expectedCanonical(file);
  const canonicalLinks = parsed.links.filter((l) => l.rel === "canonical");
  if (canonicalLinks.length !== 1) {
    issues.push(`canonical ${canonicalLinks.length}× gefunden (erwartet 1)`);
  } else if (canonicalLinks[0].href !== canonical) {
    issues.push(
      `canonical falsch: ${canonicalLinks[0].href} (erwartet ${canonical})`,
    );
  }

  if (metaMap["robots"] !== std.DEFAULT_ROBOTS) {
    issues.push(`robots falsch: ${metaMap["robots"]}`);
  }
  if (metaMap["og:site_name"] !== std.SITE_NAME) {
    issues.push(`og:site_name abweichend: ${metaMap["og:site_name"]}`);
  }
  if (metaMap["og:locale"] !== std.DEFAULT_OG_LOCALE) {
    issues.push(`og:locale abweichend: ${metaMap["og:locale"]}`);
  }
  if (metaMap["og:url"] !== canonical) {
    issues.push(`og:url != canonical: ${metaMap["og:url"]} vs ${canonical}`);
  }
  if (metaMap["og:type"] !== "website") {
    issues.push(`og:type abweichend: ${metaMap["og:type"]}`);
  }
  if (metaMap["twitter:card"] !== std.DEFAULT_TWITTER_CARD) {
    issues.push(`twitter:card abweichend: ${metaMap["twitter:card"]}`);
  }
  if (metaMap["theme-color"] !== std.DEFAULT_THEME_COLOR) {
    issues.push(`theme-color abweichend: ${metaMap["theme-color"]}`);
  }
  if (metaMap["color-scheme"] !== std.DEFAULT_COLOR_SCHEME) {
    issues.push(`color-scheme abweichend: ${metaMap["color-scheme"]}`);
  }

  if (!/^https:\/\//.test(metaMap["og:image"] || "")) {
    issues.push("og:image ist keine absolute https-URL");
  }
  if (!/^https:\/\//.test(metaMap["twitter:image"] || "")) {
    issues.push("twitter:image ist keine absolute https-URL");
  }

  // JSON-LD
  const ldBlocks = parsed.scripts.filter(
    ({ attrs }) =>
      !attrs.src &&
      (attrs.type || "").toLowerCase() === "application/ld+json",
  );
  if (ldBlocks.length !== 1) {
    issues.push(`JSON-LD ${ldBlocks.length}× gefunden (erwartet 1)`);
  } else {
    try {
      const obj = JSON.parse(ldBlocks[0].inner);
      if (obj.url !== canonical) {
        issues.push(`JSON-LD url != canonical: ${obj.url}`);
      }
      if (obj["@type"] !== "WebPage") {
        issues.push(`JSON-LD @type != WebPage: ${obj["@type"]}`);
      }
      if (obj.inLanguage !== std.DEFAULT_LANGUAGE) {
        issues.push(`JSON-LD inLanguage abweichend: ${obj.inLanguage}`);
      }
      if (obj.breadcrumb && Array.isArray(obj.breadcrumb.itemListElement)) {
        const seen = new Set();
        for (const item of obj.breadcrumb.itemListElement) {
          const key = `${item.name}|${item.item}`;
          if (seen.has(key)) {
            issues.push(`JSON-LD Breadcrumb doppelt: ${key}`);
          }
          seen.add(key);
        }
      }
    } catch (e) {
      issues.push(`JSON-LD ungültiges JSON: ${e.message}`);
    }
  }

  // Stylesheets und Skripte
  const stylesheets = parsed.links.filter((l) => l.rel === "stylesheet");
  const stylesheetBases = stylesheets.map((l) => (l.href || "").split("?")[0]);
  if (!stylesheetBases.includes("css/style.css")) {
    issues.push("css/style.css fehlt");
  } else if (stylesheetBases[0] !== "css/style.css") {
    issues.push("css/style.css ist nicht das erste Stylesheet");
  }
  const dupCss = stylesheetBases.filter((v, i, a) => a.indexOf(v) !== i);
  if (dupCss.length) issues.push(`Stylesheet doppelt: ${dupCss.join(", ")}`);

  const scriptSrcs = parsed.scripts
    .filter(({ attrs }) => attrs.src)
    .map(({ attrs }) => attrs.src.split("?")[0]);
  const dupScripts = scriptSrcs.filter((v, i, a) => a.indexOf(v) !== i);
  if (dupScripts.length) issues.push(`Script doppelt: ${dupScripts.join(", ")}`);

  // Reihenfolge der Sektionen im Head
  const tokenRe =
    /<title\b[^>]*>[\s\S]*?<\/title>|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<meta\b[^>]*>|<link\b[^>]*>/gi;
  let lastCat = -1;
  let m;
  while ((m = tokenRe.exec(head))) {
    const raw = m[0];
    const tag = (raw.match(/^<([a-zA-Z0-9-]+)/) || [])[1].toLowerCase();
    const attrs = std.parseAttributes(raw.replace(/^<[a-zA-Z0-9-]+/, ""));
    const cat = categoryOf(tag, attrs);
    if (cat === 99) {
      issues.push(`unerwartetes Head-Element: ${tag}`);
      continue;
    }
    if (cat < lastCat) {
      issues.push(`Head-Reihenfolge verletzt bei <${tag}>`);
    }
    lastCat = cat;
  }

  // Asset-Versionen im gesamten Dokument
  const seenVersioned = {};
  const versionRe =
    /(?:src|href)="([^"?]+\.(?:js|css))\?v=([^"]+)"/g;
  let vm;
  while ((vm = versionRe.exec(html))) {
    const asset = vm[1];
    const version = vm[2];
    seenVersioned[asset] = version;
    if (!Object.prototype.hasOwnProperty.call(std.ASSET_VERSIONS, asset)) {
      issues.push(`versioniertes Asset nicht in ASSET_VERSIONS: ${asset}`);
    } else if (String(std.ASSET_VERSIONS[asset]) !== version) {
      issues.push(
        `falsche Version für ${asset}: ?v=${version} (erwartet ?v=${std.ASSET_VERSIONS[asset]})`,
      );
    }
  }
  // Assets mit Zielversion müssen an versionierten Referenzen auch versioniert sein.
  for (const asset of Object.keys(std.ASSET_VERSIONS)) {
    const refRe = new RegExp(
      `(?:src|href)="${asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`,
      "g",
    );
    if (refRe.test(html) && !seenVersioned[asset]) {
      issues.push(`Asset ohne ?v= referenziert: ${asset}`);
    }
  }

  return issues;
}

function main() {
  const pages = std.listPages();
  let totalIssues = 0;
  for (const file of pages) {
    const issues = checkPage(file);
    if (issues.length) {
      totalIssues += issues.length;
      for (const issue of issues) console.log(`${file}: ${issue}`);
    }
  }
  if (totalIssues === 0) {
    console.log(`OK: ${pages.length} Seiten entsprechen dem Head-Standard.`);
  } else {
    console.log(
      `FEHLER: ${totalIssues} Verstöße auf ${pages.length} Seiten.`,
    );
    process.exit(1);
  }
}

if (require.main === module) main();
