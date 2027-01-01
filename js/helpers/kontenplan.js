"use strict";
/**
 * @file Data source for the chart-of-accounts widget (kontoAuswahlYAML).
 *
 * IMPORTANT: the chart of accounts is no longer maintained here but centrally
 * in js/helpers/utils.js (constant KONTENPLAN, with long names). This file only derives
 * the YAML string that buchungssatz.js, t-konto.js and vorkontierung.js read
 * via `jsyaml.load()`.
 *
 * The derivation happens lazily on first access, so the load order of
 * kontenplan.js and utils.js does not matter and pages that never use the data
 * do not raise an error.
 *
 * Depends on: KONTENPLAN from js/helpers/utils.js (optional), jsyaml (in the consumers)
 * Used by: buchungssatz.js, t-konto.js, vorkontierung.js
 */
// ============================================================================
// CHART-OF-ACCOUNTS WIDGET DATA SOURCE (kontoAuswahlYAML)
// --------------------------------------------------------------------------
// Structure (compatible with the former hand-maintained version):
//   konten:
//     - value_number: "0500"
//       value_account: "GR"
//       label: "0500 GR"
// ============================================================================

let _kontoAuswahlYAMLCache = null;

/**
 * Build (and cache) the `kontoAuswahlYAML` string from `KONTENPLAN`.
 *
 * Warns on the console when utils.js was not loaded, in which case the widget
 * stays empty.
 *
 * @returns {string} YAML document with one `konten` list entry per account.
 */
function baueKontoAuswahlYAML() {
  if (_kontoAuswahlYAMLCache !== null) return _kontoAuswahlYAMLCache;

  const konten = (typeof KONTENPLAN !== "undefined" && KONTENPLAN) || [];
  if (konten.length === 0 && typeof console !== "undefined") {
    console.warn(
      "kontoAuswahlYAML: KONTENPLAN (js/helpers/utils.js) nicht gefunden – Kontenplan-Widget leer (kontenplan.js nach utils.js laden).",
    );
  }

  const eintraege = konten
    // One YAML list entry (value_number, value_account, label) per account.
    .map(
      (k) =>
        '  - value_number: "' +
        k.nr +
        '"\n' +
        '    value_account: "' +
        k.abk +
        '"\n' +
        '    label: "' +
        k.nr +
        " " +
        k.abk +
        '"',
    )
    .join("\n");

  _kontoAuswahlYAMLCache = "konten:\n" + eintraege + "\n";
  return _kontoAuswahlYAMLCache;
}

// Globale Getter-Eigenschaft bereitstellen, damit bestehende Zugriffe unverändert funktionieren.
// Expose it globally under the previous name (getter instead of const) so that
// accesses like const parsedData = jsyaml.load(kontoAuswahlYAML);
// keep working unchanged.
Object.defineProperty(window, "kontoAuswahlYAML", {
  get: baueKontoAuswahlYAML,
});
