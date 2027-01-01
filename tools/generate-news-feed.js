#!/usr/bin/env node
"use strict";
/**
 * Generates feed.xml (RSS 2.0) from data/news.md.
 *
 * Usage: node tools/generate-news-feed.js
 *
 * The Markdown structure follows js/pages/news.js: each section starts with
 * `## YYYY-MM-DD | <title>` and contains bullets in the form
 * `- [type] text`. One feed item is generated per date section.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const NEWS_FILE = path.join(ROOT, "data/news.md");
const FEED_FILE = path.join(ROOT, "feed.xml");
const BASE_URL = "https://www.meinbwr.de/";
const NEWS_URL = BASE_URL + "news.html";
const FEED_URL = BASE_URL + "feed.xml";
const TYP_LABEL = { neu: "Neu", update: "Update", info: "Info" };
const MONATE = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

function xmlEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function htmlEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function resolveUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return BASE_URL + url.replace(/^\.?\//, "");
}

function inlineMarkdown(text) {
  return htmlEsc(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, url) => {
      return `<a href="${resolveUrl(url)}">${label}</a>`;
    });
}

function stripMarkdown(text) {
  return String(text ?? "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function extractHeadline(text) {
  const strong = String(text ?? "").match(/^\*\*(.+?)\*\*/);
  const raw = strong ? strong[1] : String(text ?? "");
  const plain = stripMarkdown(raw);
  return plain.length > 90 ? plain.slice(0, 87).trimEnd() + "…" : plain;
}

function buildTitle(section) {
  const headlines = section.punkte.map((p) => extractHeadline(p.text));
  const joined = headlines.join(" · ");
  if (joined.length <= 100) return joined;
  return headlines[0] + " u. a.";
}

function buildSummary(section) {
  return section.punkte
    .map((p) => {
      const label = TYP_LABEL[p.typ] || "Info";
      return `[${label}] ${stripMarkdown(p.text)}`;
    })
    .join("\n\n");
}

function formatLongDate(iso) {
  const match = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return `${day}. ${MONATE[month - 1] || match[2]} ${year}`;
}

function toRfc822(iso) {
  const match = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  return new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12),
  ).toUTCString();
}

function parseNews(markdown) {
  return markdown
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .split(/^##\s+/m)
    .slice(1)
    .map((block) => {
      const lines = block.split("\n");
      const [datum, ...rest] = lines
        .shift()
        .split("|")
        .map((s) => s.trim());
      const titel = rest.join("|").trim();
      const punkte = lines
        .map((line) => line.match(/^\s*[-*]\s+\[(\w+)\]\s+(.+)$/))
        .filter(Boolean)
        .map((match) => ({
          typ: match[1].toLowerCase(),
          text: match[2].trim(),
        }));
      return { datum, titel, punkte };
    })
    .filter((n) => /^\d{4}-\d{2}-\d{2}$/.test(n.datum) && n.punkte.length);
}

function buildDescription(section) {
  const items = section.punkte
    .map((p) => {
      const label = TYP_LABEL[p.typ] || "Info";
      return `<li><strong>[${label}]</strong> ${inlineMarkdown(p.text)}</li>`;
    })
    .join("");
  return `<ul>${items}</ul>`;
}

function buildFeed(sections) {
  const items = sections
    .map((section) => {
      const link = `${NEWS_URL}#news-${section.datum}`;
      const title = buildTitle(section);
      const summary = buildSummary(section);
      const description = buildDescription(section).replace(
        /\]\]>/g,
        "]]]]><![CDATA[>",
      );
      return [
        "    <item>",
        `      <title>${xmlEsc(title)}</title>`,
        `      <link>${xmlEsc(link)}</link>`,
        `      <guid isPermaLink="true">${xmlEsc(link)}</guid>`,
        `      <pubDate>${toRfc822(section.datum)}</pubDate>`,
        `      <description>${xmlEsc(summary)}</description>`,
        `      <content:encoded><![CDATA[${description}]]></content:encoded>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const lastBuildDate = sections.length ? toRfc822(sections[0].datum) : "";

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    "  <channel>",
    "    <title>meinbwr.de – Neuigkeiten</title>",
    `    <link>${NEWS_URL}</link>`,
    `    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>`,
    "    <description>Alle Änderungen und neuen Funktionen auf meinbwr.de im Überblick – neue Aufgaben, Belege und Vorlagen für den BwR-Unterricht, neueste zuerst.</description>",
    "    <language>de</language>",
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    "    <generator>meinbwr.de</generator>",
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

function main() {
  const markdown = fs.readFileSync(NEWS_FILE, "utf8");
  const sections = parseNews(markdown);
  if (!sections.length) {
    throw new Error("Keine gültigen Einträge in data/news.md gefunden.");
  }
  const feed = buildFeed(sections);
  fs.writeFileSync(FEED_FILE, feed, "utf8");
  console.log(`feed.xml geschrieben (${sections.length} Einträge).`);
}

main();
