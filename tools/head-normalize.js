#!/usr/bin/env node
"use strict";
/**
 * @file Normalisiert die `<head>`-Bereiche aller meinbwr.de-Seiten auf den
 * gemeinsamen Standard und vereinheitlicht Asset-Versionen (`?v=`).
 *
 * Verwendung:
 *   node tools/head-normalize.js --dry-run   (Standard, schreibt nichts)
 *   node tools/head-normalize.js --check     (Exit-Code 1, wenn Änderungen nötig)
 *   node tools/head-normalize.js --write     (schreibt Änderungen)
 *   node tools/head-normalize.js --bump <asset>  (Version um 1 erhöhen)
 */

const fs = require("fs");
const path = require("path");
const std = require("./head-standard.js");

const args = process.argv.slice(2);
const mode = args.includes("--write")
  ? "write"
  : args.includes("--check")
    ? "check"
    : "dry-run";

/**
 * Baut ein Tag mit Attributen; lange Tags werden auf mehrere Zeilen umbrochen.
 *
 * @param {string} indent Einrückung.
 * @param {string} tag Tag-Name.
 * @param {Array<[string, string]>} attrs Attribute in Zielreihenfolge.
 * @param {boolean} selfClose Selbstschließendes Tag (`/>`).
 * @returns {string} Formatiertes Tag.
 */
function formatTag(indent, tag, attrs, selfClose) {
  const single =
    indent +
    "<" +
    tag +
    attrs.map(([n, v]) => ` ${n}="${v}"`).join("") +
    (selfClose ? " />" : ">");
  if (single.length <= 80) return single;
  return (
    indent +
    "<" +
    tag +
    "\n" +
    attrs.map(([n, v]) => `${indent}  ${n}="${v}"`).join("\n") +
    "\n" +
    indent +
    (selfClose ? "/>" : ">")
  );
}

/** Formatiert das `<title>`-Element. */
function formatTitle(indent, text) {
  const single = `${indent}<title>${text}</title>`;
  if (single.length <= 80) return single;
  return `${indent}<title>\n${indent}  ${text}\n${indent}</title>`;
}

/** Wendet die Zielversion aus `ASSET_VERSIONS` auf eine URL an. */
function applyVersion(url) {
  const pathPart = url.split("?")[0];
  if (Object.prototype.hasOwnProperty.call(std.ASSET_VERSIONS, pathPart)) {
    return `${pathPart}?v=${std.ASSET_VERSIONS[pathPart]}`;
  }
  return url;
}

/** Formatierung eines JSON-LD-Blocks. */
function formatLdJsonBlock(jsonText) {
  const lines = jsonText.split("\n");
  return (
    '    <script type="application/ld+json">\n' +
    lines.map((l) => "      " + l).join("\n") +
    "\n    </script>"
  );
}

/** Erzeugt ein neues JSON-LD-Objekt für Seiten ohne strukturierte Daten. */
function buildLdJson(file, titleText, description, canonical) {
  const decodedTitle = std.decodeEntities(titleText);
  const name =
    decodedTitle.split(/\s+[–|-]\s+/)[0].trim() || decodedTitle || file;
  const obj = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description: std.decodeEntities(description),
    url: canonical,
    inLanguage: std.DEFAULT_LANGUAGE,
    isPartOf: {
      "@type": "WebSite",
      name: std.SITE_NAME,
      url: std.BASE_URL,
    },
  };
  if (file !== "index.html") {
    obj.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Startseite",
          item: std.BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name,
          item: canonical,
        },
      ],
    };
  }
  return obj;
}

/** Zerlegt den `<head>`-Inhalt in strukturierte Bestandteile. */
function parseHead(head) {
  const result = {
    title: "",
    metas: [],
    links: [],
    scripts: [],
    styles: [],
  };
  const tokenRe =
    /<!--[\s\S]*?-->|<title\b[^>]*>[\s\S]*?<\/title>|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<meta\b[^>]*>|<link\b[^>]*>/gi;
  let m;
  while ((m = tokenRe.exec(head))) {
    const raw = m[0];
    if (raw.startsWith("<!--")) continue;
    const nameMatch = raw.match(/^<([a-zA-Z0-9-]+)/);
    const tag = nameMatch ? nameMatch[1].toLowerCase() : "";
    if (tag === "title") {
      const inner = raw.replace(/^<title\b[^>]*>/i, "").replace(/<\/title>$/i, "");
      result.title = inner.replace(/\s+/g, " ").trim();
    } else if (tag === "meta") {
      const attrs = std.parseAttributes(raw);
      result.metas.push(attrs);
    } else if (tag === "link") {
      const attrs = std.parseAttributes(raw);
      result.links.push(attrs);
    } else if (tag === "script") {
      const attrs = std.parseAttributes(raw);
      const inner = raw
        .replace(/^<script\b[^>]*>/i, "")
        .replace(/<\/script>$/i, "");
      result.scripts.push({ attrs, inner, raw });
    } else if (tag === "style") {
      result.styles.push(raw);
    }
  }
  return result;
}

/** Baut den neuen `<head>`-Inhalt für eine Seite. */
function normalizeHead(file, html) {
  const head = std.extractHead(html);
  if (head === null) throw new Error("kein <head> gefunden");
  const parsed = parseHead(head);

  const metaMap = {};
  let cspContent = null;
  for (const attrs of parsed.metas) {
    if (attrs.charset) continue;
    const key = attrs.name || attrs.property || attrs["http-equiv"];
    if (!key) continue;
    if (key.toLowerCase() === "content-security-policy") {
      cspContent = attrs.content || null;
      continue;
    }
    if (metaMap[key] === undefined) metaMap[key] = attrs.content || "";
  }

  const titleText = parsed.title || file.replace(/\.html$/, "");
  const description =
    metaMap.description || std.DESCRIPTION_FALLBACKS[file] || "";
  const canonical = std.expectedCanonical(file);
  const csp = cspContent || std.expectedCsp(file);

  const faviconLinks = [];
  const stylesheetLinks = [];
  const alternateLinks = [];
  let canonicalHref = canonical;

  for (const attrs of parsed.links) {
    const rel = attrs.rel || "";
    if (rel === "icon" || rel === "shortcut icon") {
      continue; // werden fest formatiert
    }
    if (rel === "canonical") {
      canonicalHref = canonical;
      continue;
    }
    if (rel === "stylesheet") {
      stylesheetLinks.push(attrs);
      continue;
    }
    if (rel === "alternate") {
      alternateLinks.push(attrs);
      continue;
    }
    alternateLinks.push(attrs); // unbekannte Links erhalten
  }

  // Stylesheets: style.css zuerst, danach alle weiteren in bestehender Reihenfolge.
  stylesheetLinks.sort((a, b) => {
    const aIsMain = (a.href || "").split("?")[0] === "css/style.css";
    const bIsMain = (b.href || "").split("?")[0] === "css/style.css";
    if (aIsMain && !bIsMain) return -1;
    if (!aIsMain && bIsMain) return 1;
    return 0;
  });
  const styleHrefs = new Set();
  const finalStylesheets = [];
  for (const attrs of stylesheetLinks) {
    const href = attrs.href || "";
    if (styleHrefs.has(href.split("?")[0])) continue;
    styleHrefs.add(href.split("?")[0]);
    finalStylesheets.push(attrs);
  }
  if (!styleHrefs.has("css/style.css")) {
    finalStylesheets.unshift({ rel: "stylesheet", href: "css/style.css" });
  }

  // JSON-LD-Blöcke separat behandeln (Reihenfolge: nur ein Block vorgesehen).
  const ldScripts = parsed.scripts.filter(
    ({ attrs }) =>
      !attrs.src &&
      (attrs.type || "").toLowerCase() === "application/ld+json",
  );
  const srcScripts = parsed.scripts.filter(({ attrs }) => attrs.src);

  const lines = [];
  const add = (line) => lines.push(line);

  add('    <meta charset="UTF-8" />');
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["http-equiv", "Content-Security-Policy"],
        ["content", csp],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "viewport"],
        ["content", metaMap.viewport || "width=device-width, initial-scale=1.0"],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "link",
      [
        ["rel", "icon"],
        ["type", "image/x-icon"],
        ["href", "favicon.ico"],
        ["sizes", "any"],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "link",
      [
        ["rel", "shortcut icon"],
        ["type", "image/x-icon"],
        ["href", "favicon.ico"],
      ],
      true,
    ),
  );
  add("");
  add(formatTitle("    ", titleText));
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "description"],
        ["content", description],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "link",
      [
        ["rel", "canonical"],
        ["href", canonicalHref],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "robots"],
        ["content", std.DEFAULT_ROBOTS],
      ],
      true,
    ),
  );
  for (const attrs of alternateLinks) {
    const ordered = [];
    if (attrs.rel) ordered.push(["rel", attrs.rel]);
    if (attrs.type) ordered.push(["type", attrs.type]);
    if (attrs.title) ordered.push(["title", attrs.title]);
    if (attrs.href) ordered.push(["href", applyVersion(attrs.href)]);
    add(formatTag("    ", "link", ordered, true));
  }

  add("");
  add("    <!-- Open Graph -->");
  const ogTitle = metaMap["og:title"] || titleText;
  const ogDescription = metaMap["og:description"] || description;
  const ogUrl = canonical;
  const ogImage = metaMap["og:image"] || std.DEFAULT_OG_IMAGE;
  const ogImageAlt = metaMap["og:image:alt"] || std.DEFAULT_OG_IMAGE_ALT;
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:title"],
        ["content", ogTitle],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:description"],
        ["content", ogDescription],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:type"],
        ["content", "website"],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:url"],
        ["content", ogUrl],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:image"],
        ["content", ogImage],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:image:width"],
        ["content", std.OG_IMAGE_WIDTH],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:image:height"],
        ["content", std.OG_IMAGE_HEIGHT],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:image:alt"],
        ["content", ogImageAlt],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:site_name"],
        ["content", std.SITE_NAME],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["property", "og:locale"],
        ["content", std.DEFAULT_OG_LOCALE],
      ],
      true,
    ),
  );

  add("");
  add("    <!-- Twitter Card -->");
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "twitter:card"],
        ["content", std.DEFAULT_TWITTER_CARD],
      ],
      true,
    ),
  );
  const twitterTitle = metaMap["twitter:title"] || ogTitle;
  const twitterDescription =
    metaMap["twitter:description"] || ogDescription;
  const twitterImage = metaMap["twitter:image"] || ogImage;
  const twitterImageAlt =
    metaMap["twitter:image:alt"] || ogImageAlt;
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "twitter:title"],
        ["content", twitterTitle],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "twitter:description"],
        ["content", twitterDescription],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "twitter:image"],
        ["content", twitterImage],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "twitter:image:alt"],
        ["content", twitterImageAlt],
      ],
      true,
    ),
  );

  add("");
  add("    <!-- Theme -->");
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "theme-color"],
        ["content", metaMap["theme-color"] || std.DEFAULT_THEME_COLOR],
      ],
      true,
    ),
  );
  add(
    formatTag(
      "    ",
      "meta",
      [
        ["name", "color-scheme"],
        ["content", metaMap["color-scheme"] || std.DEFAULT_COLOR_SCHEME],
      ],
      true,
    ),
  );

  add("");
  add("    <!-- Strukturierte Daten -->");
  if (ldScripts.length > 0) {
    const rawBlock = ldScripts[0];
    let outputRaw = null;
    if (file === "index.html") {
      try {
        const obj = JSON.parse(rawBlock.inner);
        if (obj && obj.breadcrumb && Array.isArray(obj.breadcrumb.itemListElement)) {
          obj.breadcrumb.itemListElement = [
            {
              "@type": "ListItem",
              position: 1,
              name: "Startseite",
              item: std.BASE_URL,
            },
          ];
        }
        outputRaw = formatLdJsonBlock(JSON.stringify(obj, null, 2));
      } catch (e) {
        console.warn("JSON-LD in index.html nicht parsebar:", e.message);
      }
    }
    if (outputRaw === null) {
      const rawNorm = rawBlock.raw.replace(/\r\n?/g, "\n");
      outputRaw = "    " + rawNorm.replace(/^<script/, "<script");
    }
    add(outputRaw);
  } else {
    const obj = buildLdJson(file, titleText, description, canonical);
    add(formatLdJsonBlock(JSON.stringify(obj, null, 2)));
  }

  add("");
  add("    <!-- Stylesheets -->");
  for (const attrs of finalStylesheets) {
    const ordered = [["rel", "stylesheet"]];
    ordered.push(["href", applyVersion(attrs.href || "")]);
    if (attrs.media) ordered.push(["media", attrs.media]);
    add(formatTag("    ", "link", ordered, true));
  }

  if (srcScripts.length > 0) {
    add("");
    add("    <!-- Skripte -->");
    for (const { attrs } of srcScripts) {
      add(`    <script src="${applyVersion(attrs.src)}"></script>`);
    }
  }

  if (parsed.styles.length > 0) {
    add("");
    for (const raw of parsed.styles) {
      const rawNorm = raw.replace(/\r\n?/g, "\n");
      add("    " + rawNorm);
    }
  }

  return lines.join("\n");
}

/** Normalisiert eine komplette HTML-Datei und liefert den neuen Inhalt. */
function normalizeHtml(file, html) {
  let out = html.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const headRe = /([ \t]*)<head[^>]*>([\s\S]*?)<\/head>/i;
  const m = out.match(headRe);
  if (!m) throw new Error("kein <head> gefunden");
  const indent = m[1];
  const newInner = normalizeHead(file, out);
  const headOut = `${indent}<head>\n${newInner}\n${indent}</head>`;
  out = out.slice(0, m.index) + headOut + out.slice(m.index + m[0].length);

  // Asset-Versionen im gesamten Dokument vereinheitlichen und fehlende
  // Versionen bei bekannten Assets ergänzen.
  for (const [asset, version] of Object.entries(std.ASSET_VERSIONS)) {
    const esc = asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(
      `((?:src|href)="${esc})(?:\\?v=\\d+)?(")`,
      "g",
    );
    out = out.replace(re, `$1?v=${version}$2`);
  }
  return out;
}

function main() {
  if (args[0] === "--bump") {
    const asset = args[1];
    if (!asset || !Object.prototype.hasOwnProperty.call(std.ASSET_VERSIONS, asset)) {
      console.error("Unbekanntes Asset für --bump:", asset);
      process.exit(1);
    }
    const file = path.join(std.ROOT, "tools", "head-standard.js");
    const src = fs.readFileSync(file, "utf8");
    const oldV = std.ASSET_VERSIONS[asset];
    const re = new RegExp(`("${asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}":\\s*)${oldV}`);
    fs.writeFileSync(file, src.replace(re, `$1${oldV + 1}`), "utf8");
    console.log(`Version von ${asset} auf ${oldV + 1} erhöht.`);
    return;
  }

  const pages = std.listPages();
  let changed = 0;
  for (const file of pages) {
    const p = path.join(std.ROOT, file);
    const original = fs.readFileSync(p, "utf8");
    const next = normalizeHtml(file, original);
    if (next === original) continue;
    changed++;
    if (mode === "write") {
      fs.writeFileSync(p, next, "utf8");
      console.log("geschrieben:", file);
    } else {
      console.log("würde ändern:", file);
    }
  }
  console.log(
    `${mode}: ${changed} von ${pages.length} Seiten ${mode === "write" ? "geändert" : "zu ändern"}.`,
  );
  if (mode === "check" && changed > 0) process.exit(1);
}

if (require.main === module) main();

module.exports = { normalizeHtml, parseHead, normalizeHead };
