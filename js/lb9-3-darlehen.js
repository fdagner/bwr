/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
let kunde = "<i>[Modellunternehmen]</i>";

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
const KONTO_BANK = kontoLabel("2800"); // Bank
const KONTO_DARLEHEN = kontoLabel("4250"); // Langfristige Bankverbindlichkeiten
const KONTO_ZINS = kontoLabel("7510"); // Zinsaufwendungen

// ============================================================================
// BEPUNKTUNG (Anzeige und Moodle-Export)
// ============================================================================

/**
 * Punkte je Aufgabe in der Reihenfolge der Aufgabenstellung. Aufgabe 6 ist beim
 * Festdarlehen nur die Zinszahlung (2 Konten), bei den anderen Arten der
 * Schuldendienst (3 Konten).
 */
const DARLEHEN_PUNKTE = {
  fest: [2, 3, 2, 2, 2, 2, 3],
  abzahlung: [2, 3, 2, 2, 2, 3, 2],
  annuitaet: [2, 3, 2, 2, 2, 3, 2],
};

/**
 * Punkte-Liste der angegebenen Darlehensart.
 *
 * @param {string} art Kürzel der Darlehensart (`fest`, `abzahlung`, `annuitaet`).
 * @returns {Array<number>} Punkte je Aufgabe.
 */
function darlehenPunkteListe(art) {
  return DARLEHEN_PUNKTE[art] || DARLEHEN_PUNKTE.annuitaet;
}

/**
 * Baut eine Punkteangabe im Klartext, z. B. „1 Punkt" oder „3 Punkte".
 *
 * @param {number} n Punktzahl.
 * @returns {string} Beschriftung.
 */
function darlehenPunkteText(n) {
  return n === 1 ? "1 Punkt" : `${n} Punkte`;
}

/**
 * Gesamtpunktzahl der aktuellen Aufgabe.
 *
 * @param {string} art Kürzel der Darlehensart.
 * @param {number} anzahl Anzahl der Aufgaben.
 * @returns {number} Summe der Punkte.
 */
function darlehenGesamtPunkte(art, anzahl) {
  return darlehenPunkteListe(art)
    .slice(0, anzahl)
    .reduce((s, p) => s + p, 0);
}

/**
 * Baut den grauen Punkte-Tag (Badge) für die Lösung – wie auf der Seite
 * „Sachanlagen".
 *
 * @param {number} punkte Punktzahl der Aufgabe.
 * @returns {string} HTML des Tags.
 */
function darlehenPunkteTag(punkte) {
  return (
    '<span style="display:inline-block; padding:2px 10px; border-radius:12px; ' +
    "background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; " +
    'line-height:1.7; letter-spacing:0.02em; white-space:nowrap; margin-left:8px;">' +
    `${darlehenPunkteText(punkte)}</span>`
  );
}

// ============================================================================
  // YAML / companies
// ============================================================================

/**
 * Implements fillCompanyDropdowns.
 *
 * @returns {unknown}
 */
function fillCompanyDropdowns() {
  if (!yamlData || yamlData.length === 0) return;
  const sel = document.getElementById("marketingKunde");
  if (!sel) return;
  const sorted = [...yamlData].sort((a, b) => {
    const ba = a.unternehmen?.branche || "",
      bb = b.unternehmen?.branche || "";
    if (ba !== bb) return ba.localeCompare(bb);
    return (a.unternehmen?.name || "").localeCompare(b.unternehmen?.name || "");
  });
  sel.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.text = "— bitte Unternehmen auswählen —";
  opt.disabled = true;
  opt.selected = true;
  sel.appendChild(opt);
  sorted.forEach((c) => {
    const u = c.unternehmen;
    if (!u?.name) return;
    const o = document.createElement("option");
    o.value = u.name;
    o.textContent =
      (u.branche ? `${u.branche} – ` : "") +
      `${u.name} ${u.rechtsform || ""}`.trim();
    sel.appendChild(o);
  });
}
/**
 * Implements autoSelectMyCompany.
 *
 * @returns {unknown}
 */
function autoSelectMyCompany() {
  const my = localStorage.getItem("myCompany");
  if (!my) return;
  document.querySelectorAll("select.meinUnternehmen").forEach((dd) => {
    const m = Array.from(dd.options).find((o) => o.value === my);
    if (m) {
      dd.value = my;
      dd.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================

/**
 * Implements r2.
 *
 * @param {any} x
 * @returns {unknown}
 */
function r2(x) {
  return Math.round(x * 100) / 100;
}
/**
 * Implements formatEuro.
 *
 * @param {any} v
 * @returns {unknown}
 */
function formatEuro(v) {
  return v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
/**
 * Implements formatProzent.
 *
 * @param {any} p
 * @returns {unknown}
 */
function formatProzent(p) {
  return p.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + "&nbsp;%";
}

const ARTEN = {
  fest: { name: "Festdarlehen", icon: "📌" },
  abzahlung: { name: "Abzahlungsdarlehen", icon: "📉" },
  annuitaet: { name: "Annuitätendarlehen", icon: "⚖️" },
};

// ============================================================================
// TILGUNGSPLAN BERECHNEN
// ============================================================================
/**
 * Implements berechnePlan.
 *
 * @param {any} art
 * @param {any} K
 * @param {any} n
 * @param {any} p
 * @returns {unknown}
 */
function berechnePlan(art, K, n, p) {
  const q = p / 100;
  if (art === "annuitaet") {
    // Rechnung ohne Zwischenrundung (wie Excel/PMT); Anzeige auf Cent gerundet
    const A =
      q === 0 ? K / n : (K * q * Math.pow(1 + q, n)) / (Math.pow(1 + q, n) - 1);
    const rowsA = [];
    let restA = K,
      gz = 0;
    for (let j = 1; j <= n; j++) {
      const z = restA * q,
        t = A - z;
      rowsA.push({
        j,
        anfang: r2(restA),
        zins: r2(z),
        tilgung: r2(t),
        sd: r2(A),
        ende: r2(restA - t),
      });
      gz += z;
      restA -= t;
    }
    return {
      rows: rowsA,
      annuitaet: r2(A),
      gesamtZins: r2(gz),
      gesamtZahlung: r2(K + gz),
    };
  }
  let annuitaet = null;
  if (art === "annuitaet") {
    annuitaet =
      q === 0
        ? r2(K / n)
        : r2((K * q * Math.pow(1 + q, n)) / (Math.pow(1 + q, n) - 1));
  }
  const rows = [];
  let rest = K;
  for (let j = 1; j <= n; j++) {
    const z = r2(rest * q);
    let t;
    if (j === n)
      t = rest; // letzte Rate: Restschuld
    else if (art === "fest") t = 0;
    else if (art === "abzahlung") t = r2(K / n);
    else t = r2(annuitaet - z);
    rows.push({
      j,
      anfang: rest,
      zins: z,
      tilgung: t,
      sd: r2(z + t),
      ende: r2(rest - t),
    });
    rest = r2(rest - t);
  }
  const gesamtZins = r2(rows.reduce((s, r) => s + r.zins, 0));
  return { rows, annuitaet, gesamtZins, gesamtZahlung: r2(K + gesamtZins) };
}

// Source-derived values; review when the underlying legal basis changes.
/**
 * Implements findeRundungsfreieKreditsumme.
 *
 * @param {any} K
 * @param {any} n
 * @param {any} p
 * @returns {unknown}
 */
function findeRundungsfreieKreditsumme(K, n, p) {
  for (let d = 0; d <= 500; d += 10) {
    for (const s of d === 0 ? [0] : [-1, 1]) {
      const k = K + s * d;
      if (k < 1000) continue;
      const pl = berechnePlan("annuitaet", k, n, p);
      if (Math.abs(pl.rows[n - 1].sd - pl.annuitaet) < 0.005) return k;
    }
  }
  return K; // Fallback: Rundungsdifferenz in der letzten Rate
}

// ============================================================================
// BUCHUNGSSATZ-TABELLE
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
/**
 * Implements bsHtml.
 *
 * @param {any} soll
 * @param {any} haben
 * @returns {unknown}
 */
function bsHtml(soll, haben) {
  const rows = Math.max(soll.length, haben.length + soll.length - 1);
  const off = soll.length - 1;
  let h =
    '<table style="border:1px solid #ccc; white-space:nowrap; background-color:#fff; font-family:courier; width:600px; margin:0 0 6px;">';
  for (let i = 0; i < rows; i++) {
    const s = soll[i],
      hb = haben[i - off];
    h += `<tr>
      <td style="min-width:160px;">${s ? s[0] : ""}</td>
      <td style="text-align:right;min-width:145px;">${s ? formatEuro(s[1]) : ""}</td>
      <td style="text-align:center;min-width:50px;">${i === off ? "an" : ""}</td>
      <td style="min-width:120px;">${hb ? hb[0] : ""}</td>
      <td style="text-align:right;min-width:145px;">${hb ? formatEuro(hb[1]) : ""}</td>
    </tr>`;
  }
  return h + "</table>";
}

/**
 * Implements planTabelle.
 *
 * @param {any} plan
 * @param {any} art
 * @returns {unknown}
 */
function planTabelle(plan, art) {
  const th =
    'style="border:1px solid #ccc;padding:4px 8px;background:#f0f4f8;text-align:right;"';
  const td = 'style="border:1px solid #ccc;padding:4px 8px;text-align:right;"';
  const lastHeader = art === "annuitaet" ? "Annuität" : "Schuldendienst";
  let h = `<table style="border-collapse:collapse;font-size:14px;margin:6px 0;">
    <tr><th ${th}>Jahr</th><th ${th}>Restschuld Jahresanfang</th><th ${th}>Zinsen</th><th ${th}>Tilgung</th><th ${th}>${lastHeader}</th></tr>`;
  plan.rows.forEach((r) => {
    h += `<tr><td ${td}>${r.j}</td><td ${td}>${formatEuro(r.anfang)}</td><td ${td}>${formatEuro(r.zins)}</td><td ${td}>${formatEuro(r.tilgung)}</td><td ${td}>${formatEuro(r.sd)}</td></tr>`;
  });
  h += `<tr><td ${td}><strong>Σ</strong></td><td ${td}></td><td ${td}><strong>${formatEuro(plan.gesamtZins)}</strong></td><td ${td}><strong>${formatEuro(plan.rows[0].anfang)}</strong></td><td ${td}><strong>${formatEuro(plan.gesamtZahlung)}</strong></td></tr></table>`;
  return h;
}
// ============================================================================
// AUFGABEN
// ============================================================================
/**
 * Implements erstelleAufgaben.
 *
 * @param {any} art
 * @param {any} K
 * @param {any} n
 * @param {any} p
 * @param {any} plan
 * @returns {unknown}
 */
function erstelleAufgaben(art, K, n, p, plan) {
  const r1 = plan.rows[0];
  const rl = plan.rows[n - 1];
  const f = formatEuro;
  const pz = formatProzent(p);
  const val = (s) => `<span class="val">${s}</span>`;

  const buchAufnahme = {
    text: `Bilde den Buchungssatz für die Aufnahme des Darlehens (Gutschrift auf dem Bankkonto).`,
    loesung: bsHtml([[KONTO_BANK, K]], [[KONTO_DARLEHEN, K]]),
    // Source-derived values; review when the underlying legal basis changes.
    beleg: {
      titel: "Kontoauszug – Darlehensaufnahme",
      monat: "01",
      jahrOffset: 0,
      vorgaenge: [{ bez: "Darlehensgutschrift", wert: K }],
    },
  };

  if (art === "fest") {
    return [
      {
        text: `Erkläre den Begriff „Festdarlehen“ (auch Fälligkeitsdarlehen).`,
        loesung: `Beim <strong>Festdarlehen</strong> wird die gesamte Kreditsumme am <strong>Ende der Laufzeit in einer Summe</strong> zurückgezahlt. Während der Laufzeit werden nur die <strong>Zinsen</strong> gezahlt.`,
      },
      {
        text: `Erkläre, weshalb die Zinsen in jedem Jahr gleich hoch sind.`,
        loesung: `Die Restschuld bleibt bis zum Ende der Laufzeit unverändert bei ${f(K)}, da keine Tilgung erfolgt. Die Zinsen werden immer von derselben Bemessungsgrundlage berechnet und sind daher in jedem Jahr gleich.`,
      },
      {
        text: `Beschreibe anhand der Tilgungstabelle und des Diagramms, wie sich Zinsen, Tilgung und Gesamtzahlung (Schuldendienst) im Laufe der Laufzeit entwickeln.`,
        loesung: `Zinsen: in jedem Jahr konstant (${f(r1.zins)}).<br>Tilgung: in den Jahren 1 bis ${n - 1} keine Tilgung, im letzten Jahr die gesamte Kreditsumme (${f(K)}).<br>Schuldendienst: in den Jahren 1 bis ${n - 1} nur Zinsen (${f(r1.zins)}), im letzten Jahr ${f(rl.sd)}.`,
      },
      {
        text: `Erläutere, wie sich die Gesamtzinsen ändern, wenn die Laufzeit verlängert wird.`,
        loesung: `Bei längerer Laufzeit zahlt das Unternehmen in mehr Jahren Zinsen auf die volle Kreditsumme. Die jährlichen Zinsen bleiben gleich, die <strong>Gesamtzinsen steigen</strong> aber proportional zur Laufzeit.`,
      },
      buchAufnahme,
      {
        text: `Bilde den Buchungssatz für die Zinszahlung im 1.&nbsp;Jahr per Banküberweisung.`,
        loesung:
          bsHtml([[KONTO_ZINS, r1.zins]], [[KONTO_BANK, r1.zins]]) +
          `Beim Festdarlehen wird im 1. Jahr nur Zins gezahlt, keine Tilgung.`,
        beleg: {
          titel: "Kontoauszug – Zinszahlung 1. Jahr",
          monat: "12",
          jahrOffset: 0,
          vorgaenge: [{ bez: "Zinsen Darlehen", wert: -r1.zins }],
        },
      },
      {
        text: `Bilde den Buchungssatz für den Schuldendienst im letzten Jahr (${n}.&nbsp;Jahr).`,
        loesung: bsHtml(
          [
            [KONTO_DARLEHEN, rl.tilgung],
            [KONTO_ZINS, rl.zins],
          ],
          [[KONTO_BANK, rl.sd]],
        ),
        beleg: {
          titel: `Kontoauszug – Schuldendienst ${n}. Jahr`,
          monat: "12",
          jahrOffset: n - 1,
          vorgaenge: [
            { bez: "Tilgung Darlehen", wert: -rl.tilgung },
            { bez: "Zinsen Darlehen", wert: -rl.zins },
          ],
        },
      },
    ];
  }

  if (art === "abzahlung") {
    return [
      {
        text: `Erkläre den Begriff „Abzahlungsdarlehen“.`,
        loesung: `Beim <strong>Abzahlungsdarlehen</strong> wird die Kreditsumme in <strong>gleichbleibenden Tilgungsraten</strong> zurückgezahlt. Die Zinsen werden von der jeweiligen Restschuld berechnet. Der Schuldendienst (Zins + Tilgung) sinkt daher von Jahr zu Jahr.`,
      },
      {
        text: `Erkläre anhand der Tilgungstabelle, weshalb die Zinsen von Jahr zu Jahr sinken.`,
        loesung: `Durch die Tilgung sinkt die Restschuld jedes Jahr um ${f(r1.tilgung)}. Die Zinsen werden von der Restschuld zu Jahresbeginn berechnet. Eine geringere Restschuld bedeutet geringere Zinsen: Jahr 1: ${f(r1.zins)}, Jahr ${n}: ${f(rl.zins)}.`,
      },
      {
        text: `Beschreibe anhand der Tilgungstabelle und des Diagramms, wie sich Zinsen, Tilgung und Gesamtzahlung (Schuldendienst) im Laufe der Laufzeit entwickeln.`,
        loesung: `Zinsen: sinken (von ${f(r1.zins)} auf ${f(rl.zins)}).<br>Tilgung: konstant (${f(r1.tilgung)}).<br>Schuldendienst: sinkt (von ${f(r1.sd)} auf ${f(rl.sd)}), da nur die Zinsen sinken.`,
      },
      {
        text: `Erläutere, wie sich der Schuldendienst ändert, wenn die Laufzeit erhöht wird.`,
        loesung: `Bei längerer Laufzeit sinkt die jährliche Tilgungsrate (Kreditsumme : Laufzeit), der jährliche Schuldendienst wird geringer. Da die Restschuld aber langsamer sinkt, fallen insgesamt <strong>mehr Zinsen</strong> an.`,
      },
      buchAufnahme,
      {
        text: `Bilde den Buchungssatz für den Schuldendienst (Tilgung und Zinsen) im 1.&nbsp;Jahr per Banküberweisung.`,
        loesung:
          bsHtml(
            [
              [KONTO_DARLEHEN, r1.tilgung],
              [KONTO_ZINS, r1.zins],
            ],
            [[KONTO_BANK, r1.sd]],
          ) + `Zinsen 1. Jahr: ${f(K)} · ${pz} = ${f(r1.zins)}`,
        beleg: {
          titel: "Kontoauszug – Schuldendienst 1. Jahr",
          monat: "12",
          jahrOffset: 0,
          vorgaenge: [
            { bez: "Tilgung Darlehen", wert: -r1.tilgung },
            { bez: "Zinsen Darlehen", wert: -r1.zins },
          ],
        },
      },
      {
        text: `Unterscheide Abzahlungsdarlehen und Annuitätendarlehen.`,
        loesung: `<strong>Abzahlungsdarlehen:</strong> Tilgung konstant, Zinsen sinken, Schuldendienst sinkt.<br><strong>Annuitätendarlehen:</strong> Schuldendienst (Annuität) konstant, Zinsen sinken, Tilgung steigt.`,
      },
    ];
  }

  // Source-derived values; review when the underlying legal basis changes.
  return [
    {
      text: `Erkläre den Begriff „Annuitätendarlehen“.`,
      loesung: `Beim <strong>Annuitätendarlehen</strong> zahlt der Kreditnehmer jedes Jahr denselben Betrag (<strong>Annuität</strong> = Zinsen + Tilgung). Da die Zinsen durch die sinkende Restschuld abnehmen, steigt der Tilgungsanteil.`,
    },
    {
      text: `Beschreibe anhand der Tilgungstabelle und des Diagramms, wie sich Zinsen, Tilgung und Gesamtzahlung (Annuität) im Laufe der Laufzeit entwickeln.`,
      loesung: `Zinsen: sinken (von ${f(r1.zins)} auf ${f(rl.zins)}).<br>Tilgung: steigt (von ${f(r1.tilgung)} auf ${f(rl.tilgung)}).<br>Annuität: bleibt konstant (${f(r1.sd)}).`,
    },
    {
      text: `Erkläre, weshalb die Tilgung von Jahr zu Jahr steigt, obwohl die Annuität gleich bleibt.`,
      loesung: `Mit jeder Tilgung sinkt die Restschuld und damit der Zinsbetrag. Die ersparten Zinsen werden bei gleichbleibender Annuität zusätzlich zur Tilgung verwendet.`,
    },
    {
      text: `Erläutere, wie sich der Schuldendienst ändert, wenn die Laufzeit erhöht wird.`,
      loesung: `Bei längerer Laufzeit sinkt die jährliche Annuität, weil die Schuld auf mehr Jahre verteilt wird. Die Restschuld sinkt langsamer, daher steigen die <strong>Gesamtzinsen</strong>.`,
    },
    buchAufnahme,
    {
      text: `Bilde den Buchungssatz für den Schuldendienst (Tilgung und Zinsen) im 1.&nbsp;Jahr per Banküberweisung.`,
      loesung: bsHtml(
        [
          [KONTO_DARLEHEN, r1.tilgung],
          [KONTO_ZINS, r1.zins],
        ],
        [[KONTO_BANK, r1.sd]],
      ),
      beleg: {
        titel: "Kontoauszug – Schuldendienst 1. Jahr",
        monat: "12",
        jahrOffset: 0,
        vorgaenge: [
          { bez: "Tilgung Darlehen", wert: -r1.tilgung },
          { bez: "Zinsen Darlehen", wert: -r1.zins },
        ],
      },
    },
    {
      text: `Unterscheide Annuitätendarlehen und Abzahlungsdarlehen.`,
      loesung: `<strong>Annuitätendarlehen:</strong> Schuldendienst konstant, Tilgung steigt, Zinsen sinken.<br><strong>Abzahlungsdarlehen:</strong> Tilgung konstant, Zinsen sinken, Schuldendienst sinkt.`,
    },
  ];
}

// ============================================================================
// HAUPTGENERATOR
// ============================================================================
let letzteDarlehensAufgabe = null;
let renderedCharts = [];
// Source-derived values; review when the underlying legal basis changes.
let chartGeneration = 0;

/**
 * Implements zufallswerteSetzen.
 *
 * @returns {unknown}
 */
function zufallswerteSetzen() {
  document.getElementById("kreditInput").value = pick([
    9000, 12000, 18000, 24000, 30000, 60000,
  ]);
  document.getElementById("laufzeitInput").value = pick([3, 4, 5, 6]);
  document.getElementById("zinsInput").value = pick([
    2, 2.5, 3, 3.5, 4, 4.5, 5, 6,
  ]);
  zeigeDarlehensAufgabe();
}

/**
 * Implements zeigeDarlehensAufgabe.
 *
 * @returns {unknown}
 */
function zeigeDarlehensAufgabe() {
  renderedCharts.forEach((c) => {
    try {
      c.destroy();
    } catch (e) {}
  });
  renderedCharts = [];
  const chartGen = ++chartGeneration;

  let art = document.getElementById("darlehenSelect").value;
  if (art === "zufall") art = pick(Object.keys(ARTEN));

  // ===== Validierung =====
  let K = parseFloat(document.getElementById("kreditInput").value);
  let n = parseInt(document.getElementById("laufzeitInput").value);
  let p = parseFloat(document.getElementById("zinsInput").value);

  let hinweis = [];

  if (isNaN(K) || K < 1000) {
    K = 9000;
    hinweis.push("Kreditsumme wurde auf 9.000 € gesetzt.");
  }
  if (isNaN(n) || n < 2) {
    n = 3;
    hinweis.push("Laufzeit wurde auf 3 Jahre gesetzt.");
  }
  if (isNaN(p) || p < 0.5) {
    p = 3;
    hinweis.push("Zinssatz wurde auf 3 % gesetzt.");
  }

  // Grenzen erzwingen
  K = Math.min(Math.max(Math.round(K), 1000), 1000000);
  n = Math.min(Math.max(n, 2), 10);
  p = Math.min(Math.max(p, 0.5), 12);

  // Abzahlungsdarlehen: ganzzahlige Tilgungsrate
  if (art === "abzahlung") {
    const Kneu = Math.floor(K / n) * n;
    if (Kneu !== K) {
      hinweis.push(
        `Kreditsumme wurde auf ${formatEuro(Kneu)} angepasst (ganzzahlige Tilgung).`,
      );
      K = Kneu;
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const KOriginal = K;
  if (art === "annuitaet") {
    K = findeRundungsfreieKreditsumme(K, n, p);
    if (K !== KOriginal) {
      hinweis.push(
        `Kreditsumme wurde von ${formatEuro(KOriginal)} auf ${formatEuro(K)} angepasst, damit die Annuität in jedem Jahr exakt gleich hoch ist.`,
      );
    }
  }

  // Source-derived values; review when the underlying legal basis changes.
  const hinweisEl = document.getElementById("darlehenHinweis");
  if (hinweisEl) {
    hinweisEl.innerHTML =
      hinweis.length > 0
        ? `<p style="font-size:12px;color:#888;">${hinweis.join(" ")}</p>`
        : "";
  }
  // =======================

  const plan = berechnePlan(art, K, n, p);
  const info = ARTEN[art];

  // Source-derived values; review when the underlying legal basis changes.
  const wrapper = document.getElementById("darlehenChartWrapper");
  const inner = document.getElementById("darlehenChartInner");
  wrapper.style.display = "block";
  inner.innerHTML = "";
  const chartId = `darlehen-chart-${Date.now()}`;
  const chartDiv = document.createElement("div");
  chartDiv.id = chartId;
  inner.appendChild(chartDiv);

  const chartOptions = {
    chart: {
      type: "bar",
      background: "#fff",
      animations: { enabled: false },
      height: 420,
      stacked: true,
      toolbar: {
        show: true,
        tools: { download: true, zoom: false, pan: false, reset: false },
      },
    },
    series: [
      {
        name: "Tilgung",
        data: plan.rows.map((r) => r.tilgung),
        color: "#00468C",
      }, // dunkles Blau
      { name: "Zinsen", data: plan.rows.map((r) => r.zins), color: "#F5B041" }, // helles Orange
    ],
    fill: {
      type: ["solid", "pattern"],
      pattern: {
        style: ["", "slantedLines"],
        width: 6,
        height: 6,
        strokeWidth: 2,
      },
    },
    stroke: {
      show: true,
      width: 1,
      colors: ["#00468C", "#8A5A00"], // Source-derived values; review when the underlying legal basis changes.
    },
    xaxis: {
      categories: plan.rows.map((r) => `Jahr ${r.j}`),
      title: {
        text: "Jahr der Laufzeit",
        style: {
          fontSize: "14px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 600,
          color: "#263238",
        },
      },
      labels: {
        style: {
          fontSize: "12px",
          fontFamily: "Helvetica, Arial, sans-serif",
          colors: "#333",
        },
      },
    },
    yaxis: {
      title: {
        text: "Schuldendienst in €",
        style: {
          fontSize: "14px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 600,
          color: "#263238",
        },
      },
      min: 0,
      labels: {
        style: { fontSize: "12px" },
        formatter: (v) =>
          v.toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €",
      },
    },
    plotOptions: {
      bar: { borderRadius: 2, columnWidth: n <= 4 ? "45%" : "65%" },
    },
    legend: {
      position: "top",
      fontFamily: "Helvetica, Arial, sans-serif",
      fontSize: "13px",
    },
    dataLabels: { enabled: false },
    tooltip: {
      y: { formatter: (v) => formatEuro(v) },
      shared: true,
      intersect: false,
    },
    grid: {
      padding: { right: 30, left: 10 },
      borderColor: "#e5e7eb",
      xaxis: { lines: { show: false } },
    },
    title: {
      text: `${info.name} bei ${kunde} – Kreditsumme ${formatEuro(K)}, ${n} Jahre`,
      align: "left",
      style: {
        fontSize: "17px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 600,
        color: "#444",
      },
    },
  };

  setTimeout(async () => {
    const chart = new ApexCharts(
      document.getElementById(chartId),
      chartOptions,
    );
    renderedCharts.push(chart);
    try {
      await chart.render();
      if (chartGen !== chartGeneration) return; // Source-derived values; review when the underlying legal basis changes.
      const { imgURI } = await chart.dataURI({ scale: 2 });
      if (chartGen !== chartGeneration) return;
      // PNG in den ROH-Container schreiben und dann den Jodit-Editor
      // synchronisieren (Muster aus lb8-2-bestellmenge). Ein direkter Insert
      // Source-derived values; review when the underlying legal basis changes.
      // Source-derived values; review when the underlying legal basis changes.
      const cont = document.getElementById("Container");
      const platz =
        (cont && cont.querySelector("#darlehenImg-" + chartId)) ||
        document.getElementById("darlehenImg-" + chartId);
      if (platz && imgURI) {
        platz.innerHTML = `<p><img src="${imgURI}" alt="Diagramm zum ${info.name}" style="max-width:90%;height:auto;"></p>`;
        // Editor sofort auf den neuen Stand bringen, damit die Jodit-Sync-Logik
        // Source-derived values; review when the underlying legal basis changes.
        if (
          window.JoditEditor &&
          cont &&
          cont._jodit &&
          cont._jodit.editor &&
          cont._jodit.editor.isConnected
        ) {
          try {
            window.JoditEditor.setContent(cont, cont.innerHTML);
            cont._joditSrc = cont.innerHTML;
          } catch (e) {
            console.warn("Editor-Sync nach Diagramm-Export fehlgeschlagen", e);
          }
        }
      }
    } catch (e) {
      if (chartGen === chartGeneration)
        console.warn("Diagramm-Export übersprungen:", e);
    }
  }, 50);

  // Source-derived values; review when the underlying legal basis changes.
  const container = document.getElementById("Container");
  const buttonColumn = document.getElementById("button-column");
  if (!container || !buttonColumn) return;
  buttonColumn.innerHTML = "";

  const aufgaben = erstelleAufgaben(art, K, n, p, plan);
  const zinsText = formatProzent(p);

  const aufgabenHtml = `
    <div class="aufgaben-section">
      <h2>Aufgaben</h2>
      <p>${kunde} nimmt zu Jahresbeginn ein <strong>${info.name}</strong> über ${formatEuro(K)} mit einer Laufzeit von ${n} Jahren und einem Zinssatz von ${zinsText} auf. Die Tilgungstabelle und das Diagramm zeigen den jährlichen Schuldendienst.</p>
      
      <h3 style="margin:16px 0 8px;">Tilgungsplan</h3>
      ${planTabelle(plan, art)}
      
      <h3 style="margin:16px 0 8px;">Diagramm</h3>
      <div id="darlehenImg-${chartId}"></div>
      
      <ol>${aufgaben.map((a) => `<li>${a.text}</li>`).join("")}</ol>
    </div>`;

  let loesungHtml = '<h2 class="loesung">Lösung</h2>';
  const punkteListe = darlehenPunkteListe(art);
  aufgaben.forEach((a, i) => {
    const punkte = punkteListe[i] || 0;
    loesungHtml += `<div style="background:#fff; border:1px solid #dde3ea; border-radius:8px; padding:14px 18px; margin-bottom:12px; font-size:16px; line-height:1.7;">
      <div style="display:flex; align-items:center; gap:4px; margin-bottom:6px;"><strong>Aufgabe ${i + 1}:</strong>${darlehenPunkteTag(punkte)}</div>${a.loesung}</div>`;
  });

  const gesamtHtml =
    aufgabenHtml + `<div class="loesung-section">${loesungHtml}</div>`;

  // Source-derived values; review when the underlying legal basis changes.
  // damit Editor-Wert und Quelle synchron bleiben.
  if (window.JoditEditor && container._jodit) {
    window.JoditEditor.setContent(container, gesamtHtml);
  } else {
    container.innerHTML = gesamtHtml;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Muster aus lb8-2-bestellmenge / lb10-4-gewinnschwelle.
  if (window.JoditEditor && !container._jodit) {
    container.setAttribute("data-jodit-init", "1");
    try {
      window.JoditEditor.init(container);
    } catch (e) {
      console.warn("Editor-Init fehlgeschlagen", e);
    }
  }

  letzteDarlehensAufgabe = {
    art,
    K,
    n,
    p,
    plan,
    aufgaben,
    kundeName:
      String(kunde)
        .replace(/<[^>]+>/g, "")
        .trim() || "Das Modellunternehmen",
  };
  renderBelegButtonsDarlehen();
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none")
    vorschau.textContent = erstelleKiPromptTextDarlehen();
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// (belege.html, beleg=kontoauszug) zeigt. Die Wertstellungen (plus Gutschrift /
// Source-derived values; review when the underlying legal basis changes.

/**
 * Implements renderBelegButtonsDarlehen.
 *
 * @returns {unknown}
 */
function renderBelegButtonsDarlehen() {
  const col = document.getElementById("button-column");
  if (!col || !letzteDarlehensAufgabe) return;
  col.innerHTML = "";

  const jahr = new Date().getFullYear();

  letzteDarlehensAufgabe.aufgaben.forEach((a) => {
    if (!a || !a.beleg) return; // nur Buchungssatz-Aufgaben bekommen einen Beleg
    const info = a.beleg;

    const params = new URLSearchParams();
    params.set("beleg", "kontoauszug");
    info.vorgaenge.forEach((v, k) => {
      params.set(`vorgang${k + 1}`, v.bez); // Source-derived values; review when the underlying legal basis changes.
      params.set(
        `wertstellung${k + 1}`,
        String(Math.round(v.wert * 100) / 100),
      );
    });
    params.set("nummer", String(1 + Math.floor(Math.random() * 24)));
    params.set(
      "tag",
      String(1 + Math.floor(Math.random() * 28)).padStart(2, "0"),
    );
    params.set("monat", info.monat || "12");
    params.set("jahr", String(jahr + (info.jahrOffset || 0)));
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    const ausgaben = info.vorgaenge
      .filter((v) => v.wert < 0)
      .reduce((s, v) => s - v.wert, 0);
    const altSaldo =
      ausgaben + Math.round((5000 + Math.random() * 130000) / 500) * 500;
    params.set("kontostand_alt", String(Math.round(altSaldo * 100) / 100));
    // Source-derived values; review when the underlying legal basis changes.
    if (kunde && !/^</.test(kunde)) params.set("kontoinhaber", kunde);
    const bankURL = `belege.html?${params.toString()}`;

    const wrap = document.createElement("div");
    wrap.style.margin = "12px 0";
    wrap.innerHTML = `
      <button class="geschaeftsfall-beleg-button"
        data-url="${bankURL.replace(/&/g, "&amp;")}" data-on-click='[{"fn":"__openDataUrl","args":["__THIS__"]}]'
        style="width:100%; padding:10px 12px; font-size:14px;">
        🏦 ${info.titel}
      </button>`;
    col.appendChild(wrap);
  });
}

// ============================================================================
// KI-ASSISTENT PROMPT
// ============================================================================
const KI_BASE_PROMPT = `
Du bist ein freundlicher BwR-Assistent für Schülerinnen und Schüler der Realschule (Bayern, Klasse 9). Du hilfst beim Thema **Darlehen: Festdarlehen, Abzahlungsdarlehen und Annuitätendarlehen**.

## Deine Rolle
- Gib KEINE fertigen Lösungen, Buchungssätze oder Berechnungen vor.
- Führe die Schüler mit gezielten Fragen und Hinweisen zur Lösung (Sokratische Methode).
- Beantworte deine eigenen Rückfragen NICHT. Bestätige erst, wenn der Schüler selbst richtig liegt.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.

## Fachwissen
- **Festdarlehen:** Rückzahlung der gesamten Kreditsumme am Ende der Laufzeit; bis dahin nur Zinsen (konstant).
- **Abzahlungsdarlehen:** konstante Tilgungsrate (Kreditsumme ÷ Laufzeit); Zinsen auf die Restschuld sinken; Schuldendienst sinkt.
- **Annuitätendarlehen:** konstante Annuität (Zins + Tilgung); Zinsen sinken, Tilgung steigt.
- Zinsen = Restschuld zu Jahresbeginn × Zinssatz.
- Längere Laufzeit: geringerer jährlicher Schuldendienst, aber höhere Gesamtzinsen.

## Buchungssätze
Kreditaufnahme: ${KONTO_BANK} an ${KONTO_DARLEHEN}
Schuldendienst (Abzahl./Annuität): ${KONTO_DARLEHEN} (Tilgung) + ${KONTO_ZINS} (Zinsen) an ${KONTO_BANK} (Summe)
Festdarlehen vor Fälligkeit: nur ${KONTO_ZINS} an ${KONTO_BANK}

## Tonalität
Freundlich, ermutigend, einfache Sprache, max. 2–3 Sätze pro Nachricht, gelegentlich Emojis 🏦📉💡✅

## Abschluss
Bei gelöster Aufgabe: bestätigen, auf Formfehler hinweisen (Tausenderpunkt, € mit zwei Nachkommastellen, Großschreibung der Konten) und fragen: „Möchtest du eine weitere Aufgabe üben?“

###AUFGABEN###
`;

/**
 * Implements klartext.
 *
 * @param {any} s
 * @returns {unknown}
 */
function klartext(s) {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Implements erstelleKiPromptTextDarlehen.
 *
 * @returns {unknown}
 */
function erstelleKiPromptTextDarlehen() {
  if (!letzteDarlehensAufgabe)
    return KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
  const { art, K, n, p, plan, aufgaben } = letzteDarlehensAufgabe;
  const kontext = `Darlehensart: ${ARTEN[art].name}\nKreditsumme: ${formatEuro(K)} | Laufzeit: ${n} Jahre | Zinssatz: ${p} %\nGesamtzinsen: ${formatEuro(plan.gesamtZins)}`;
  const txt = aufgaben
    .map(
      (a, i) =>
        `Aufgabe ${i + 1}: ${klartext(a.text)}\nMusterlösung ${i + 1}: ${klartext(a.loesung)}`,
    )
    .join("\n\n");
  return KI_BASE_PROMPT.replace("###AUFGABEN###", kontext + "\n\n" + txt);
}

/**
 * Implements kopiereKiPromptDarlehen.
 *
 * @returns {unknown}
 */
function kopiereKiPromptDarlehen() {
  navigator.clipboard
    .writeText(erstelleKiPromptTextDarlehen())
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      const orig = btn.innerHTML;
      btn.innerHTML = "✅ Kopiert!";
      setTimeout(() => {
        btn.innerHTML = orig;
      }, 2500);
    })
    .catch(() => {
      console.error("Fehler beim Kopieren");
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
        "Kopieren",
      );
    });
}

/**
 * Implements toggleKiPromptVorschauDarlehen.
 *
 * @returns {unknown}
 */
function toggleKiPromptVorschauDarlehen() {
  const v = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  if (getComputedStyle(v).display === "none") {
    v.textContent = erstelleKiPromptTextDarlehen();
    v.style.display = "block";
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    v.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// MOODLE-EXPORT: KI-FREITEXT UND KI-FEEDBACK
// ============================================================================

const MOODLE_DARLEHEN_PRAEFIX = "9.3-02#T"; // ANPASSEN: Kennung Ihrer Aufgabensammlung
const MOODLE_DARLEHEN_TITELENDE = "meinBwR-Darlehen-KI";

/**
 * Zeitstempel-Basis für eindeutige Fragenamen (`JJMMTTHHMMSS`).
 *
 * @returns {string} Zeitstempel.
 */
function darlehenIdBasis() {
  const SCHLUESSEL = "moodleDarlehenLetzteIdSekunde";
  let sek = Math.floor(Date.now() / 1000);
  try {
    const letzte = Number(localStorage.getItem(SCHLUESSEL)) || 0;
    if (sek <= letzte) sek = letzte + 1;
    localStorage.setItem(SCHLUESSEL, String(sek));
  } catch (e) {
    /* ohne localStorage: nur Zeitstempel */
  }
  const d = new Date(sek * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getFullYear() % 100)}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Liest den Container-Inhalt und trennt Aufgabe und Lösung am Element mit der
 * Klasse `loesung`.
 *
 * @returns {{aufgabeHtml: string, loesungHtml: string, html: string}|null}
 *   Getrennte Inhalte oder `null`, wenn kein Container vorhanden ist.
 */
function darlehenLeseInhalt() {
  return MoodleAiText.leseEditorInhalt("Container");
}

/**
 * Baut die Bewerterinformationen (Musterlösung) als HTML.
 *
 * @param {{loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<Object>} aufgaben Aufgaben der aktuellen Aufgabe.
 * @param {string} art Kürzel der Darlehensart (bestimmt die Punkte).
 * @returns {string} HTML der Lösung.
 */
function darlehenBaueKiGraderHtml(inhalt, aufgaben, art) {
  let html = String(inhalt.loesungHtml || "").trim();
  html = html.replace(
    /<h2([^>]*)class="loesung"([^>]*)>([\s\S]*?)<\/h2>/i,
    "<h3>Lösung</h3>",
  );
  const punkteListe = darlehenPunkteListe(art);
  html += "<h3>Bepunktung</h3><ul>";
  aufgaben.forEach((a, i) => {
    html += `<li><strong>Aufgabe ${i + 1}:</strong> ${darlehenPunkteText(
      punkteListe[i] || 0,
    )}</li>`;
  });
  html += "</ul>";
  return html;
}

/**
 * Baut das Klartext-Bepunktungsschema für den Fragetyp `aitext`.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<Object>} aufgaben Aufgaben der aktuellen Aufgabe.
 * @param {string} artName Bezeichnung der Darlehensart.
 * @param {string} art Kürzel der Darlehensart (bestimmt die Punkte).
 * @returns {string} Bepunktungsschema.
 */
function darlehenErstelleKiMarkscheme(inhalt, aufgaben, artName, art) {
  const frageText = MoodleAiText.klartext(inhalt.aufgabeHtml || "");
  const loesungText = MoodleAiText.klartext(inhalt.loesungHtml || "");
  const punkteListe = darlehenPunkteListe(art);
  const gesamt = darlehenGesamtPunkte(art, aufgaben.length);

  let ms = `DARLEHEN – ${String(artName || "").toUpperCase()}\n`;
  ms += `Insgesamt ${darlehenPunkteText(gesamt)} in ${aufgaben.length} Aufgaben.\n\n`;
  ms += "PUNKTE JE AUFGABE\n";
  aufgaben.forEach((a, i) => {
    ms += `Aufgabe ${i + 1}: ${darlehenPunkteText(punkteListe[i] || 0)} – ${MoodleAiText.klartext(a.text)}\n`;
  });
  ms += "\nFORMELN\n";
  ms += "Zinsen = Restschuld zu Jahresbeginn · Zinssatz ÷ 100\n";
  ms += "Schuldendienst = Zinsen + Tilgung\n\n";
  ms += "AUFGABENSTELLUNG\n" + frageText + "\n\n";
  ms += "MUSTERLÖSUNG\n" + loesungText + "\n\n";
  ms += "BEWERTUNG\n";
  ms +=
    "- Erklärungs- und Begründungsaufgaben: Die im Schema genannte Punktzahl wird\n  für die geforderten Aspekte vergeben; sinngemäß richtige Formulierungen\n  genügen.\n";
  ms +=
    "- Buchungssatz-Aufgaben: Je 1 Punkt für jedes erforderliche Konto mit richtiger\n  Kontonummer bzw. Abkürzung, richtigem Betrag und richtiger Seite. Ist der\n  Buchungssatz durchgehend spiegelverkehrt (Drehfehler), gibt es dafür\n  0 Punkte.\n";
  ms +=
    "- Beschreibungsaufgaben zu Tabelle und Diagramm: Je 1 Punkt für die richtige\n  Entwicklung von Zinsen, Tilgung und Schuldendienst bzw. Annuität.\n\n";
  ms += `GESAMT: ${darlehenPunkteText(gesamt)} (${aufgaben.length} Aufgaben)\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms += "- Höchstpunktzahl je Aufgabe und Gesamtpunktzahl werden nie überschritten.\n";
  ms += "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Beträge gelten als richtig, wenn der Zahlenwert übereinstimmt – mit oder\n  ohne Tausenderpunkt, mit Komma als Dezimalzeichen, fehlende Cent-Nullen\n  sind kein Fehler.\n";
  ms +=
    "- Rechenwege dürfen einzeilig, als Nebenrechnung oder als kleine Tabelle\n  dargestellt werden.\n";
  ms +=
    "- Folgefehler: Ist ein Zwischenergebnis falsch, der weitere Weg aber\n  methodisch richtig, werden die Folgeschritte normal bepunktet.\n";
  ms += "- Aufgabe nicht bearbeitet: 0 Punkte.\n";
  return ms;
}

/**
 * Baut den Bewertungs-Prompt für den Moodle-Fragetyp `aitext`.
 *
 * @param {number} anzahl Anzahl der Aufgaben.
 * @param {string} artName Bezeichnung der Darlehensart.
 * @returns {string} Prompt-Text.
 */
function darlehenErstelleKiPrompt(anzahl, artName) {
  return MoodleAiText.basisPrompt(anzahl, {
    typen: ["theorie", "buchen", "rechnen"],
    bereich: `Darlehen (${artName || "Fest-, Abzahlungs- und Annuitätendarlehen"}) mit Tilgungsplan und Buchungssätzen`,
    fehlerRegel:
      "- Bei Fehlern immer die richtige Lösung nennen und in einem Satz begründen\n  (bei Buchungssätzen zusätzlich Konto und Seite).",
  });
}

/**
 * Baut das vollständige Moodle-XML für die aktuelle Aufgabe (`aitext`).
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}} inhalt Container-Inhalt.
 * @param {Array<Object>} aufgaben Aufgaben der aktuellen Aufgabe.
 * @param {string} artName Bezeichnung der Darlehensart.
 * @param {string} art Kürzel der Darlehensart (bestimmt die Punkte).
 * @returns {string} Vollständiges Quiz-XML.
 */
function darlehenBaueKiXml(inhalt, aufgaben, artName, art) {
  return MoodleAiText.erstelleXml({
    titel: `${MOODLE_DARLEHEN_PRAEFIX}${darlehenIdBasis()}${MOODLE_DARLEHEN_TITELENDE}`,
    frageHtml: inhalt.aufgabeHtml,
    graderHtml: darlehenBaueKiGraderHtml(inhalt, aufgaben, art),
    aiprompt: darlehenErstelleKiPrompt(aufgaben.length, artName),
    markscheme: darlehenErstelleKiMarkscheme(inhalt, aufgaben, artName, art),
    punkte: darlehenGesamtPunkte(art, aufgaben.length),
    dateiPraefix: "darlehen-diagramm",
  });
}

/**
 * Prüft, ob eine Aufgabe vorhanden ist, und meldet sonst einen Hinweis.
 *
 * @param {{aufgabeHtml: string, loesungHtml: string}|null} inhalt Container-Inhalt.
 * @returns {boolean} `true`, wenn exportiert werden kann.
 */
function darlehenExportBereit(inhalt) {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return false;
  }
  if (
    !inhalt ||
    !letzteDarlehensAufgabe ||
    !String(inhalt.loesungHtml || "").trim()
  ) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen (Neue Aufgabe).");
    return false;
  }
  return true;
}

/**
 * Lädt die aktuelle Aufgabe als Moodle-Fragetyp `aitext` (KI-Freitext) herunter.
 *
 * @returns {void}
 */
function exportiereMoodleKi() {
  const inhalt = darlehenLeseInhalt();
  if (!darlehenExportBereit(inhalt)) return;
  const aufgaben = letzteDarlehensAufgabe.aufgaben;
  const art = letzteDarlehensAufgabe.art;
  const artName = ARTEN[art] ? ARTEN[art].name : "";
  const xml = darlehenBaueKiXml(inhalt, aufgaben, artName, art);
  MoodleAiText.herunterladen(xml, MoodleAiText.dateiname("darlehen-ki"));
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  const inhalt = darlehenLeseInhalt();
  if (!darlehenExportBereit(inhalt)) return;
  const aufgaben = letzteDarlehensAufgabe.aufgaben;
  const art = letzteDarlehensAufgabe.art;
  const artName = ARTEN[art] ? ARTEN[art].name : "";
  const text = MoodleAiText.promptText(
    darlehenErstelleKiPrompt(aufgaben.length, artName),
    darlehenErstelleKiMarkscheme(inhalt, aufgaben, artName, art),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema für die Aktivität „Aufgabe“ wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}

window.exportiereMoodleKi = exportiereMoodleKi;
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;

// ============================================================================
// SCORM-EXPORT (aktuell gewählte Aufgabe mit Tilgungsplan)
// ============================================================================

/**
 * Wandelt Aufgaben-HTML in Klartext für den SCORM-Falltext um.
 *
 * @param {string} html HTML-Text.
 * @returns {string} Klartext.
 */
function darlehenScormText(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Formatiert einen Zinssatz als Klartext.
 *
 * @param {number} p Zinssatz.
 * @returns {string} Formatierter Zinssatz.
 */
function darlehenScormProzent(p) {
  return formatProzent(p).replace(/&nbsp;/g, " ");
}

/**
 * Baut die Auswahloptionen für eine Erklärungs- oder Beschreibungsaufgabe.
 *
 * @param {string} art Darlehensart.
 * @param {number} index Aufgabennummer (0-basiert).
 * @param {Object} d Aufgabendaten.
 * @returns {string[]} Optionen (richtige Antwort an Index 0).
 */
function darlehenScormTheorie(art, index, d) {
  const f = formatEuro;
  const r1 = d.plan.rows[0];
  const rl = d.plan.rows[d.n - 1];
  const n = d.n;
  const K = d.K;
  const key = `${art}:${index}`;

  if (key === "fest:0") {
    return [
      "Die gesamte Kreditsumme wird am Ende der Laufzeit in einer Summe zurückgezahlt; während der Laufzeit werden nur Zinsen gezahlt.",
      "Die Kreditsumme wird in gleichbleibenden Tilgungsraten zurückgezahlt; die Zinsen sinken von Jahr zu Jahr.",
      "Zinsen und Tilgung ergeben zusammen eine jedes Jahr gleichbleibende Annuität.",
      "Die Kreditsumme wird während der Laufzeit nicht getilgt und auch nicht verzinst.",
    ];
  }
  if (key === "fest:1") {
    return [
      "Die Restschuld bleibt bis zum Ende der Laufzeit unverändert; die Zinsen werden immer von derselben Kreditsumme berechnet.",
      "Die Tilgung steigt jedes Jahr, damit die Zinsen gleich bleiben.",
      "Die Zinsen werden von der sinkenden Restschuld berechnet und bleiben deshalb gleich.",
      "Die Bank berechnet jedes Jahr denselben Zinsbetrag, unabhängig von Kreditsumme und Zinssatz.",
    ];
  }
  if (key === "fest:2") {
    return [
      `Zinsen: jedes Jahr konstant (${f(r1.zins)}); Tilgung: in den Jahren 1 bis ${n - 1} keine Tilgung, im letzten Jahr die gesamte Kreditsumme (${f(K)}); Schuldendienst: in den Jahren 1 bis ${n - 1} nur Zinsen (${f(r1.zins)}), im letzten Jahr ${f(rl.sd)}.`,
      "Zinsen: sinken von Jahr zu Jahr; Tilgung: bleibt konstant; Schuldendienst: sinkt.",
      "Zinsen: steigen von Jahr zu Jahr; Tilgung: bleibt in jedem Jahr null; Schuldendienst: steigt.",
      "Zinsen: konstant; Tilgung: konstant in jedem Jahr; Schuldendienst: konstant.",
    ];
  }
  if (key === "fest:3") {
    return [
      "Die jährlichen Zinsen bleiben gleich, die Gesamtzinsen steigen proportional zur Laufzeit.",
      "Die jährlichen Zinsen sinken, die Gesamtzinsen bleiben gleich.",
      "Die jährlichen Zinsen steigen, die Gesamtzinsen sinken.",
      "Die Gesamtzinsen bleiben unverändert, weil die Kreditsumme gleich bleibt.",
    ];
  }
  if (key === "abzahlung:0") {
    return [
      "Die Kreditsumme wird in gleichbleibenden Tilgungsraten zurückgezahlt; die Zinsen werden von der jeweiligen Restschuld berechnet und sinken.",
      "Die gesamte Kreditsumme wird erst am Ende der Laufzeit in einer Summe zurückgezahlt; während der Laufzeit werden nur Zinsen gezahlt.",
      "Zinsen und Tilgung ergeben zusammen eine jedes Jahr gleichbleibende Annuität.",
      "Die Tilgungsraten steigen jedes Jahr, die Zinsen bleiben konstant.",
    ];
  }
  if (key === "abzahlung:1") {
    return [
      `Durch die Tilgung sinkt die Restschuld jedes Jahr um ${f(r1.tilgung)}; die Zinsen werden von der geringeren Restschuld zu Jahresbeginn berechnet.`,
      "Die Tilgungsrate sinkt jedes Jahr, dadurch sinken auch die Zinsen.",
      "Die Zinsen werden immer von der ursprünglichen Kreditsumme berechnet, nur der Zinssatz sinkt.",
      "Die Restschuld bleibt gleich, die Bank senkt aber jedes Jahr den Zinssatz.",
    ];
  }
  if (key === "abzahlung:2") {
    return [
      `Zinsen: sinken (von ${f(r1.zins)} auf ${f(rl.zins)}); Tilgung: konstant (${f(r1.tilgung)}); Schuldendienst: sinkt (von ${f(r1.sd)} auf ${f(rl.sd)}).`,
      `Zinsen: steigen (von ${f(r1.zins)} auf ${f(rl.zins)}); Tilgung: konstant (${f(r1.tilgung)}); Schuldendienst: steigt.`,
      "Zinsen: konstant; Tilgung: steigt; Schuldendienst: bleibt konstant.",
      "Zinsen: sinken; Tilgung: sinkt; Schuldendienst: bleibt konstant.",
    ];
  }
  if (key === "abzahlung:3") {
    return [
      "Bei längerer Laufzeit sinkt die jährliche Tilgungsrate und der jährliche Schuldendienst wird geringer; da die Restschuld langsamer sinkt, fallen insgesamt mehr Zinsen an.",
      "Bei längerer Laufzeit steigt der jährliche Schuldendienst; die Gesamtzinsen sinken.",
      "Der jährliche Schuldendienst bleibt unverändert, die Gesamtzinsen bleiben ebenfalls unverändert.",
      "Bei längerer Laufzeit sinkt die Tilgungsrate, die Gesamtzinsen sinken ebenfalls.",
    ];
  }
  if (key === "abzahlung:6") {
    return [
      "Abzahlungsdarlehen: Tilgung konstant, Zinsen sinken, Schuldendienst sinkt. Annuitätendarlehen: Schuldendienst konstant, Zinsen sinken, Tilgung steigt.",
      "Abzahlungsdarlehen: Schuldendienst konstant, Zinsen sinken, Tilgung steigt. Annuitätendarlehen: Tilgung konstant, Zinsen sinken, Schuldendienst sinkt.",
      "Bei beiden Darlehensarten bleiben Zinsen und Tilgung über die gesamte Laufzeit konstant.",
      "Abzahlungsdarlehen: Tilgung sinkt, Zinsen steigen. Annuitätendarlehen: Tilgung konstant, Zinsen steigen.",
    ];
  }
  if (key === "annuitaet:0") {
    return [
      "Der Kreditnehmer zahlt jedes Jahr denselben Betrag aus Zinsen und Tilgung (Annuität); da die Zinsen sinken, steigt der Tilgungsanteil.",
      "Die Kreditsumme wird in gleichbleibenden Tilgungsraten zurückgezahlt; der Schuldendienst sinkt von Jahr zu Jahr.",
      "Die gesamte Kreditsumme wird erst am Ende der Laufzeit in einer Summe getilgt; während der Laufzeit werden nur Zinsen gezahlt.",
      "Die jährliche Tilgung bleibt konstant, während die Zinsen steigen.",
    ];
  }
  if (key === "annuitaet:1") {
    return [
      `Zinsen: sinken (von ${f(r1.zins)} auf ${f(rl.zins)}); Tilgung: steigt (von ${f(r1.tilgung)} auf ${f(rl.tilgung)}); Annuität: bleibt konstant (${f(r1.sd)}).`,
      `Zinsen: steigen (von ${f(r1.zins)} auf ${f(rl.zins)}); Tilgung: sinkt (von ${f(r1.tilgung)} auf ${f(rl.tilgung)}); Annuität: bleibt konstant (${f(r1.sd)}).`,
      `Zinsen: sinken; Tilgung: konstant (${f(r1.tilgung)}); Annuität: sinkt.`,
      `Zinsen: konstant (${f(r1.zins)}); Tilgung: steigt; Annuität: steigt.`,
    ];
  }
  if (key === "annuitaet:2") {
    return [
      "Mit jeder Tilgung sinkt die Restschuld und damit der Zinsbetrag; die ersparten Zinsen werden bei gleichbleibender Annuität zusätzlich zur Tilgung verwendet.",
      "Die Zinsen steigen von Jahr zu Jahr, deshalb wächst die Tilgung.",
      "Die Annuität wird jedes Jahr erhöht, damit die Tilgung steigen kann.",
      "Die Tilgung steigt, weil der Zinssatz jedes Jahr angehoben wird.",
    ];
  }
  if (key === "annuitaet:3") {
    return [
      "Bei längerer Laufzeit sinkt die jährliche Annuität, weil die Schuld auf mehr Jahre verteilt wird; die Restschuld sinkt langsamer, daher steigen die Gesamtzinsen.",
      "Bei längerer Laufzeit steigt die jährliche Annuität, die Gesamtzinsen sinken.",
      "Die jährliche Annuität bleibt unverändert, die Gesamtzinsen bleiben ebenfalls unverändert.",
      "Bei längerer Laufzeit sinkt die jährliche Annuität, die Gesamtzinsen sinken ebenfalls.",
    ];
  }
  if (key === "annuitaet:6") {
    return [
      "Annuitätendarlehen: Schuldendienst konstant, Zinsen sinken, Tilgung steigt. Abzahlungsdarlehen: Tilgung konstant, Zinsen sinken, Schuldendienst sinkt.",
      "Annuitätendarlehen: Tilgung konstant, Zinsen sinken, Schuldendienst sinkt. Abzahlungsdarlehen: Schuldendienst konstant, Zinsen sinken, Tilgung steigt.",
      "Bei beiden Darlehensarten bleiben Zinsen und Tilgung über die gesamte Laufzeit konstant.",
      "Annuitätendarlehen: Tilgung sinkt, Zinsen steigen. Abzahlungsdarlehen: Tilgung konstant, Zinsen steigen.",
    ];
  }
  return ["Richtige Aussage", "Falsche Aussage", "Keine Aussage", "Nicht zutreffend"];
}

/**
 * Baut den SCORM-Fall für die aktuell gewählte Darlehensaufgabe.
 *
 * @param {Object} d Gespeicherte Aufgabendaten.
 * @returns {Object} SCORM-Fall.
 */
function darlehenScormFall(d) {
  const r1 = d.plan.rows[0];
  const rl = d.plan.rows[d.n - 1];
  const arten = {
    fest: "Festdarlehen",
    abzahlung: "Abzahlungsdarlehen",
    annuitaet: "Annuitätendarlehen",
  };
  const punkteListe = darlehenPunkteListe(d.art);
  let loesungHtml = "";

  const teile = d.aufgaben.map((a, i) => {
    const istTheorie = i <= 3 || (i === 6 && d.art !== "fest");
    const punkte = punkteListe[i] || 1;
    if (istTheorie) {
      loesungHtml += `<p><b>Aufgabe ${i + 1}:</b> ${a.loesung}</p>`;
      return {
        typ: "auswahl",
        titel: `Aufgabe ${i + 1}`,
        text: darlehenScormText(a.text),
        label: "Richtige Aussage",
        optionen: darlehenScormTheorie(d.art, i, d),
        richtig: 0,
        punkte,
      };
    }
    let soll;
    let haben;
    if (i === 4) {
      soll = [{ konto: KONTO_BANK, betrag: d.K }];
      haben = [{ konto: KONTO_DARLEHEN, betrag: d.K }];
    } else if (i === 5) {
      if (d.art === "fest") {
        soll = [{ konto: KONTO_ZINS, betrag: r1.zins }];
        haben = [{ konto: KONTO_BANK, betrag: r1.zins }];
      } else {
        soll = [
          { konto: KONTO_DARLEHEN, betrag: r1.tilgung },
          { konto: KONTO_ZINS, betrag: r1.zins },
        ];
        haben = [{ konto: KONTO_BANK, betrag: r1.sd }];
      }
    } else {
      soll = [
        { konto: KONTO_DARLEHEN, betrag: rl.tilgung },
        { konto: KONTO_ZINS, betrag: rl.zins },
      ];
      haben = [{ konto: KONTO_BANK, betrag: rl.sd }];
    }
    return {
      typ: "buchungssatz",
      titel: `Aufgabe ${i + 1}`,
      text: darlehenScormText(a.text),
      soll,
      haben,
      punkte,
    };
  });

  teile[0].beleg = {
    titel: "Tilgungsplan",
    art: "html",
    inhalt: planTabelle(d.plan, d.art),
  };

  return {
    text:
      `${d.kundeName} nimmt zu Jahresbeginn ein ${arten[d.art] || "Darlehen"} über ${formatEuro(d.K)} ` +
      `mit einer Laufzeit von ${d.n} Jahren und einem Zinssatz von ${darlehenScormProzent(d.p)} auf. ` +
      "Der Tilgungsplan ist als Tabelle beigefügt; die Aufgaben 1 bis 7 beziehen sich darauf.",
    teile,
    loesungHtml,
  };
}

/**
 * Lädt das SCORM-Paket für die aktuell gewählte Aufgabe herunter.
 *
 * @returns {void}
 */
function exportiereScormDarlehen() {
  if (!window.SCORMExport) {
    zeigeModal("SCORM-Export ist nicht geladen.");
    return;
  }
  const d = letzteDarlehensAufgabe;
  if (!d) {
    zeigeModal("Bitte zuerst eine Aufgabe erstellen.");
    return;
  }
  const arten = {
    fest: "Festdarlehen",
    abzahlung: "Abzahlungsdarlehen",
    annuitaet: "Annuitätendarlehen",
  };
  const konten = (window.KONTENPLAN || []).map((konto) =>
    kontoLabel(konto.nr),
  );
  window.SCORMExport.exportiereScormPaket({
    titel: `Darlehen – ${arten[d.art] || ""}`,
    dateiPraefix: "darlehen",
    konten,
    maxVersuche: 3,
    faelle: [darlehenScormFall(d)],
  });
}
window.exportiereScormDarlehen = exportiereScormDarlehen;

// ============================================================================
// INITIALISIERUNG
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  const kundeSelect = document.getElementById("marketingKunde");
  if (kundeSelect) {
    kundeSelect.addEventListener("change", () => {
      kunde = kundeSelect.value.trim() || "<i>[Modellunternehmen]</i>";
    });
  }
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  if (yamlData && yamlData.length > 0) {
    fillCompanyDropdowns();
    autoSelectMyCompany();
    zeigeDarlehensAufgabe();
  } else {
    document.addEventListener(
      "yamlDataLoaded",
      () => {
        fillCompanyDropdowns();
        autoSelectMyCompany();
        zeigeDarlehensAufgabe();
      },
      { once: true },
    );
  }

  const vorschauEl = document.getElementById("kiPromptVorschau");
  if (vorschauEl)
    vorschauEl.textContent = KI_BASE_PROMPT.replace(
      "###AUFGABEN###",
      "(Noch keine Aufgabe generiert.)",
    );
});
