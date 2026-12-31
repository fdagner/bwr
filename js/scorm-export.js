/**
 * @file Shared SCORM 1.2 export builder.
 *
 * Builds a self-contained SCORM 1.2 package (ZIP) from a list of normalized
 * business cases. The package contains a standalone practice player that
 * reports the achieved score to Moodle/ByCS via the SCORM 1.2 API.
 */
(function () {
  "use strict";

  // Hilfsfunktionen und Normalisierung der Aufgabendaten
  /** Maskiert Sonderzeichen für XML-Attribute und -Texte. */
  function xmlEscape(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  /** Rundet eine Zahl auf zwei Nachkommastellen. */
  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  /** Vereinheitlicht eine Liste von Buchungsposten (Konto, Betrag, Alternativen). */
  function normalisierePosten(liste) {
    if (!Array.isArray(liste)) return [];
    return liste
      .map(function (p) {
        const alternativ = Array.isArray(p && p.alternativ)
          ? p.alternativ
              .map(function (a) {
                return String(a || "").trim().toUpperCase();
              })
              .filter(Boolean)
          : [];
        const posten = {
          konto: String(p && p.konto ? p.konto : "")
            .trim()
            .toUpperCase(),
          betrag: round2(Number(p && p.betrag) || 0),
        };
        if (alternativ.length) posten.alternativ = alternativ;
        return posten;
      })
      .filter(function (p) {
        return p.konto.length > 0;
      });
  }

  // Normalisierung von Aufgabenteilen und Belegen
  /** Vereinheitlicht einen Aufgabenteil mit Typ, Lösung, Beleg und Rückmeldungen. */
  function normalisiereTeil(teil) {
    if (!teil) return null;
    if (teil.typ === "wert") {
      let art =
        teil.art === "prozent"
          ? "prozent"
          : teil.art === "menge"
            ? "menge"
            : "betrag";
      let ergebnis = {
        typ: "wert",
        titel: String(teil.titel || "Wert"),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        label: String(teil.label || "Wert"),
        id: String(teil.id || "wert"),
        art: art,
        wert: round2(Number(teil.wert) || 0),
        punkte: Math.max(1, Number(teil.punkte) || 1),
      };
      if (teil.einheit) ergebnis.einheit = String(teil.einheit);
      if (teil.ariaLabel) ergebnis.ariaLabel = String(teil.ariaLabel);
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "tabelle") {
      let zeilen = Array.isArray(teil.zeilen)
        ? teil.zeilen.map(function (z, ri) {
            return {
              label: String((z && z.label) || ""),
              trenn: !!(z && z.trenn),
              zellen: (Array.isArray(z && z.zellen) ? z.zellen : []).map(
                function (c, ci) {
                  let art =
                    c && c.art === "auswahl"
                      ? "auswahl"
                      : c && c.art === "text"
                        ? "text"
                        : c && c.art === "prozent"
                          ? "prozent"
                          : c && c.art === "menge"
                            ? "menge"
                            : c && c.art === "leer"
                              ? "leer"
                              : "betrag";
                  if (!c || art === "leer") return { art: "leer" };
                  if (c.verweis) {
                    return { art: art, verweis: String(c.verweis) };
                  }
                  if (art === "auswahl") {
                    let optionen = Array.isArray(c.optionen)
                      ? c.optionen
                          .map(function (o) {
                            return String(o).replace(/\s+/g, " ").trim();
                          })
                          .filter(Boolean)
                      : [];
                    let wert =
                      c.wert === null || c.wert === undefined
                        ? ""
                        : String(c.wert).trim();
                    let zelle = {
                      art: "auswahl",
                      wert: wert || optionen[0] || "",
                      optionen: optionen,
                      fest: !!c.fest,
                    };
                    if (!c.fest) {
                      zelle.id = String(c.id || `feld_${ri}_${ci}`);
                    }
                    return zelle;
                  }
                  if (art === "text") {
                    let wert =
                      c.wert === null || c.wert === undefined
                        ? ""
                        : String(c.wert).trim();
                    let akzeptiert = Array.isArray(c.akzeptiert)
                      ? c.akzeptiert
                          .map(function (a) {
                            return String(a).replace(/\s+/g, " ").trim();
                          })
                          .filter(Boolean)
                      : [];
                    if (wert) akzeptiert.unshift(wert);
                    akzeptiert = Array.from(new Set(akzeptiert));
                    let zelle = {
                      art: "text",
                      wert: akzeptiert[0] || wert,
                      fest: !!c.fest,
                    };
                    if (!c.fest) {
                      zelle.id = String(c.id || `feld_${ri}_${ci}`);
                      if (akzeptiert.length) zelle.akzeptiert = akzeptiert;
                    }
                    return zelle;
                  }
                  let zelle = {
                    art: art,
                    wert: round2(Number(c.wert) || 0),
                    fest: !!c.fest,
                  };
                  if (c.einheit) zelle.einheit = String(c.einheit);
                  if (!c.fest) {
                    zelle.id = String(c.id || `feld_${ri}_${ci}`);
                  }
                  return zelle;
                },
              ),
            };
          })
        : [];
      let schritte = Array.isArray(teil.schritte)
        ? teil.schritte
            .map(function (s) {
              return {
                felder: Array.isArray(s && s.felder)
                  ? s.felder.map(String)
                  : [],
              };
            })
            .filter(function (s) {
              return s.felder.length > 0;
            })
        : [];
      let optional = !!teil.optional;
      if (optional) schritte = [];
      let punkte = optional
        ? 0
        : Math.max(1, schritte.length || Number(teil.punkte) || 1);
      let ergebnis = {
        typ: "tabelle",
        titel:
          teil.titel === undefined || teil.titel === null
            ? "Tabelle"
            : String(teil.titel),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        labelSpalte: String(teil.labelSpalte || ""),
        spalten: Array.isArray(teil.spalten)
          ? teil.spalten.map(String)
          : [],
        zeilen: zeilen,
        schritte: schritte,
        punkte: punkte,
      };
      if (optional) ergebnis.optional = true;
      if (teil.zusammenfassen) ergebnis.zusammenfassen = true;
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "auswahl") {
      let optionen = Array.isArray(teil.optionen)
        ? teil.optionen.map(String).filter(function (o) {
            return o.trim().length > 0;
          })
        : [];
      let richtig = Number(teil.richtig);
      if (!Number.isFinite(richtig) || richtig < 0 || richtig >= optionen.length) {
        richtig = 0;
      }
      let ergebnis = {
        typ: "auswahl",
        titel: String(teil.titel || "Auswahl"),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        label: String(teil.label || "Auswahl"),
        id: String(teil.id || "auswahl"),
        optionen: optionen,
        richtig: Math.round(richtig),
        punkte: Math.max(1, Number(teil.punkte) || 1),
      };
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "luecke") {
      let luecken = Array.isArray(teil.luecken)
        ? teil.luecken
            .map(function (l, index) {
              if (!l || typeof l !== "object") return null;
              let optionen = Array.isArray(l.optionen)
                ? l.optionen.map(String).filter(function (o) {
                    return o.trim().length > 0;
                  })
                : [];
              if (!optionen.length) return null;
              let richtig = Array.isArray(l.richtig) ? l.richtig : [l.richtig];
              richtig = richtig
                .map(Number)
                .filter(function (n) {
                  return Number.isInteger(n) && n >= 0 && n < optionen.length;
                });
              richtig = Array.from(new Set(richtig)).sort(function (a, b) {
                return a - b;
              });
              return {
                id: String(l.id || "luecke_" + (index + 1)),
                label: String(l.label || "Lücke"),
                optionen: optionen,
                richtig: richtig,
                mehrfach: l.mehrfach !== false,
                punkte: Math.max(1, Number(l.punkte) || 1),
              };
            })
            .filter(Boolean)
        : [];
      let punkte = luecken.reduce(function (sum, l) {
        return sum + (Number(l.punkte) || 1);
      }, 0);
      let ergebnis = {
        typ: "luecke",
        titel: String(teil.titel || ""),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        luecken: luecken,
        punkte: Math.max(1, punkte || Number(teil.punkte) || 1),
      };
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "lueckentext") {
      let luecken = Array.isArray(teil.luecken)
        ? teil.luecken
            .map(function (l, index) {
              if (!l || typeof l !== "object") return null;
              let optionen = Array.isArray(l.optionen)
                ? l.optionen
                    .map(function (o) {
                      return String(o).replace(/\s+/g, " ").trim();
                    })
                    .filter(Boolean)
                : [];
              if (!optionen.length) return null;
              let richtig = String(
                l.richtig === null || l.richtig === undefined ? "" : l.richtig,
              );
              if (optionen.indexOf(richtig) === -1) richtig = optionen[0];
              return {
                id: String(l.id || "luecke_" + (index + 1)),
                optionen: optionen,
                richtig: richtig,
                punkte: Math.max(1, Number(l.punkte) || 1),
              };
            })
            .filter(Boolean)
        : [];
      let optional = !!teil.optional;
      let punkte = luecken.reduce(function (sum, l) {
        return sum + (Number(l.punkte) || 1);
      }, 0);
      let ergebnis = {
        typ: "lueckentext",
        titel: String(teil.titel || ""),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        luecken: luecken,
        punkte: optional
          ? 0
          : Math.max(1, punkte || Number(teil.punkte) || 1),
      };
      if (optional) ergebnis.optional = true;
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "tkonto") {
      let ergebnis = {
        typ: "tkonto",
        titel: String(teil.titel || ""),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        konto: String(teil.konto || "T-Konto"),
        eintrag: String(teil.eintrag || "AB"),
        seite: teil.seite === "haben" ? "haben" : "soll",
        betrag: round2(Number(teil.betrag) || 0),
        punkte: Math.max(1, Number(teil.punkte) || 1),
      };
      let beleg = normalisiereBeleg(teil.beleg);
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    let soll = normalisierePosten(teil.soll);
    let haben = normalisierePosten(teil.haben);
    let ergebnis = {
      typ: "buchungssatz",
      titel:
        teil.titel === undefined || teil.titel === null
          ? "Buchungssatz"
          : String(teil.titel),
      gruppe: String(teil.gruppe || ""),
      text: String(teil.text || ""),
      soll: soll,
      haben: haben,
      punkte: Math.max(
        1,
        Number(teil.punkte) || soll.length + haben.length || 1,
      ),
    };
    if (teil.zusammenfassen) ergebnis.zusammenfassen = true;
    let beleg = normalisiereBeleg(teil.beleg);
    if (beleg) ergebnis.beleg = beleg;
    return ergebnis;
  }

  /** Bereinigt HTML-Beleg-Markup um aktive oder eingebettete Elemente. */
  function bereinigeBelegMarkup(markup) {
    let text = String(markup || "")
      .replace(/^\s*<\?xml[\s\S]*?\?>/i, "")
      .trim();
    if (!text) return "";
    let doc;
    try {
      doc = new DOMParser().parseFromString(text, "text/html");
    } catch (e) {
      return "";
    }
    doc
      .querySelectorAll("script,iframe,object,embed,link,meta,base,form")
      .forEach(function (el) {
        el.remove();
      });
    doc.querySelectorAll("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes || []).forEach(function (attr) {
        let name = String(attr.name || "").toLowerCase();
        let val = String(attr.value || "")
          .trim()
          .toLowerCase();
        if (name.indexOf("on") === 0 || val.indexOf("javascript:") === 0) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return (doc.body && doc.body.innerHTML ? doc.body.innerHTML : "").trim();
  }

  /** Prüft und vereinheitlicht einen Beleg (SVG, PNG, HTML oder Text). */
  function normalisiereBeleg(beleg) {
    if (!beleg || typeof beleg !== "object") return null;
    let art =
      beleg.art === "png"
        ? "png"
        : beleg.art === "html"
          ? "html"
          : beleg.art === "text"
            ? "text"
            : "svg";
    let inhalt = String(beleg.inhalt || "").trim();
    if (!inhalt) return null;
    if (art === "png") {
      if (!/^data:image\//i.test(inhalt)) return null;
    } else if (art !== "text") {
      inhalt = bereinigeBelegMarkup(inhalt);
      if (!inhalt) return null;
    }
    let titel =
      beleg.titel === undefined || beleg.titel === null
        ? "Beleg"
        : String(beleg.titel).trim();
    return {
      titel: titel,
      art: art,
      inhalt: inhalt,
    };
  }

  // SVG-Belege für die Ausgabe als eigene Datei vorbereiten
  /**
   * Prepares a cloned SVG for file export like `prepareSvgForExport()`:
   * text is split into absolutely positioned `<text>` runs with fixed
   * `textLength`, so it stays aligned with substitute fonts.
   *
   * @param {SVGElement} live Rendered source SVG.
   * @param {SVGElement} clone Cloned SVG to mutate.
   * @returns {void}
   */
  function bereiteSvgFuerDateiVor(live, clone) {
    const NS = "http://www.w3.org/2000/svg";
    const EMOJI_CHAR = /[\u2600-\u27BF\uFE0F\u200D]/;
    const EMOJI_ALL = /[\u2600-\u27BF\uFE0F\u200D]/g;
    const vb = live.viewBox && live.viewBox.baseVal;
    if (vb && vb.width > 0) {
      clone.setAttribute("width", vb.width);
      clone.setAttribute("height", vb.height);
    }
    clone.removeAttribute("style");
    clone.setAttribute("xmlns", NS);
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");

    const liveTexts = live.querySelectorAll("text");
    const cloneTexts = clone.querySelectorAll("text");
    const usedIds = new Set();
    liveTexts.forEach(function (lt, i) {
      const ct = cloneTexts[i];
      if (!ct) return;
      if (!lt.textContent.trim()) {
        ct.remove();
        return;
      }
      const segs = [];
      let pos = 0;
      let lastSpace = true;
      lt.childNodes.forEach(function (node) {
        if (node.nodeType !== 1 && node.nodeType !== 3) return;
        let t = (node.textContent || "").replace(/\s+/g, " ");
        if (lastSpace && t.startsWith(" ")) t = t.slice(1);
        if (!t) return;
        segs.push({ t: t, start: pos, el: node.nodeType === 1 ? node : lt });
        pos += t.length;
        lastSpace = t.endsWith(" ");
      });
      let made = 0;
      segs.forEach(function (seg) {
        let k = 0;
        while (
          k < seg.t.length &&
          (/\s/.test(seg.t[k]) || EMOJI_CHAR.test(seg.t[k]))
        )
          k++;
        let last = seg.t.length - 1;
        while (
          last >= k &&
          (/\s/.test(seg.t[last]) || EMOJI_CHAR.test(seg.t[last]))
        )
          last--;
        if (last < k) return;
        const text = seg.t
          .slice(k, last + 1)
          .replace(EMOJI_ALL, "")
          .replace(/\s+/g, " ")
          .trim();
        if (!text) return;
        let p, pEnd;
        try {
          p = lt.getStartPositionOfChar(seg.start + k);
          pEnd = lt.getEndPositionOfChar(seg.start + last);
        } catch (e) {
          try {
            p = lt.getStartPositionOfChar(seg.start + k);
          } catch (e2) {
            return;
          }
        }
        const cs = getComputedStyle(seg.el);
        const n = document.createElementNS(NS, "text");
        n.setAttribute("x", p.x);
        n.setAttribute("y", p.y);
        n.setAttribute("font-family", cs.fontFamily);
        n.setAttribute("font-size", parseFloat(cs.fontSize));
        n.setAttribute("font-weight", cs.fontWeight);
        n.setAttribute("font-style", cs.fontStyle);
        n.setAttribute("fill", cs.fill);
        if (pEnd && isFinite(pEnd.x - p.x) && pEnd.x > p.x) {
          n.setAttribute(
            "textLength",
            Math.round((pEnd.x - p.x) * 100) / 100,
          );
          n.setAttribute("lengthAdjust", "spacingAndGlyphs");
        }
        if (lt.getAttribute("transform"))
          n.setAttribute("transform", lt.getAttribute("transform"));
        n.textContent = text;
        const src = seg.el;
        if (src.id && !usedIds.has(src.id)) {
          n.setAttribute("id", src.id);
          usedIds.add(src.id);
        }
        const cls = src.getAttribute("class");
        if (cls) n.setAttribute("class", cls);
        ct.parentNode.insertBefore(n, ct);
        made++;
      });
      if (made > 0) ct.remove();
    });
    clone
      .querySelectorAll("[text-anchor]")
      .forEach(function (el) {
        el.removeAttribute("text-anchor");
      });
    clone.querySelectorAll('[style*="filter"]').forEach(function (el) {
      el.remove();
    });
  }

  /**
   * Converts SVG markup into a standalone SVG file for the SCORM package.
   *
   * @param {string} markup SVG markup.
   * @returns {string} Complete SVG XML or empty string when invalid.
   */
  function svgAlsDateiInhalt(markup) {
    let text = String(markup || "")
      .replace(/^\s*<\?xml[\s\S]*?\?>/i, "")
      .trim();
    if (!text) return "";
    if (typeof window.bereiteSvgMarkupFuerExport === "function") {
      const vorbereitet = window.bereiteSvgMarkupFuerExport(text);
      if (vorbereitet && /<svg[\s>]/i.test(vorbereitet)) {
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + vorbereitet;
      }
    }
    let doc = null;
    let svg = null;
    try {
      doc = new DOMParser().parseFromString(text, "image/svg+xml");
      if (!doc.querySelector("parsererror")) svg = doc.querySelector("svg");
    } catch (e) {
      svg = null;
    }
    if (!svg) {
      try {
        const htmlDoc = new DOMParser().parseFromString(text, "text/html");
        svg = htmlDoc.querySelector("svg");
      } catch (e) {
        svg = null;
      }
    }
    if (!svg) return "";
    if (!svg.getAttribute("xmlns")) {
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    }
    if (!svg.getAttribute("xmlns:xlink")) {
      svg.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    }
    svg.removeAttribute("data-beleg-vektor");

    // In den DOM einhängen, damit Textpositionen wie beim normalen Export
    // gemessen werden können.
    const host = document.createElement("div");
    host.style.cssText =
      "position:absolute;left:-9999px;top:0;width:auto;height:auto;pointer-events:none;";
    document.body.appendChild(host);
    try {
      const live = document.importNode(svg, true);
      host.appendChild(live);
      const clone = live.cloneNode(true);
      bereiteSvgFuerDateiVor(live, clone);
      return (
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        new XMLSerializer().serializeToString(clone)
      );
    } catch (e) {
      try {
        return (
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          new XMLSerializer().serializeToString(svg)
        );
      } catch (e2) {
        return "";
      }
    } finally {
      host.remove();
    }
  }

  // Normalisierung von Geschäftsvorfällen
  /** Vereinheitlicht einen Geschäftsvorfall mit seinen Teilen und Belegen. */
  function normalisiereFall(fall) {
    let teile;
    if (fall && Array.isArray(fall.teile) && fall.teile.length) {
      teile = fall.teile.map(normalisiereTeil).filter(Boolean);
    } else {
      let soll = normalisierePosten(fall && fall.soll);
      let haben = normalisierePosten(fall && fall.haben);
      teile = [
        {
          typ: "buchungssatz",
          titel: "Buchungssatz",
          text: "",
          soll: soll,
          haben: haben,
          punkte: Math.max(1, soll.length + haben.length),
        },
      ];
    }
    let maxPunkte = teile.reduce(function (sum, t) {
      return sum + (Number(t.punkte) || 0);
    }, 0);
    let beleg = normalisiereBeleg(fall && fall.beleg);
    let ergebnis = {
      text: String((fall && fall.text) || ""),
      teile: teile,
      maxPunkte: Math.max(1, maxPunkte),
    };
    if (beleg) ergebnis.beleg = beleg;
    if (fall && fall.alleFelderPflicht) ergebnis.alleFelderPflicht = true;
    let loesungHtml = String((fall && fall.loesungHtml) || "").trim();
    if (loesungHtml) ergebnis.loesungHtml = loesungHtml;
    return ergebnis;
  }

  // -------------------------------------------------------------------------
  // Beleg-Zuordnung aus der Sammlung
  // -------------------------------------------------------------------------
  let scormBelegState = {
    faelle: [],
    ziele: [],
    zuordnungen: {},
    sammlung: { collections: [], items: [] },
    geladen: false,
    ladePromise: null,
    uiInitialisiert: false,
    hatBuchungssatz: false,
    picker: null,
    hinweis: "",
  };

  /** Ermittelt die Zuordnungsziele (Fälle bzw. Teilaufgaben) für die Beleg-Auswahl. */
  function ermittleBelegZiele(faelle) {
    let ziele = [];
    (Array.isArray(faelle) ? faelle : []).forEach(function (fall, index) {
      let teile = Array.isArray(fall && fall.teile) ? fall.teile : [];
      let gruppen = [];
      teile.forEach(function (teil) {
        let gruppe = String((teil && teil.gruppe) || "").trim();
        if (gruppe && gruppen.indexOf(gruppe) === -1) gruppen.push(gruppe);
      });
      if (gruppen.length < 2) {
        let text = String((fall && fall.text) || "");
        ziele.push({
          key: String(index),
          label: String(index + 1),
          gruppe: "",
          text: text,
        });
        return;
      }
      gruppen.forEach(function (gruppe, gruppenIndex) {
        let texte = [];
        let titel = [];
        teile.forEach(function (teil) {
          if (
            !teil ||
            String(teil.gruppe || "").trim() !== gruppe
          ) {
            return;
          }
          let t = String(teil.text || "").trim();
          if (t) texte.push(t);
          let tit = String(teil.titel || "").trim();
          if (tit && titel.indexOf(tit) === -1) titel.push(tit);
        });
        if (gruppenIndex === 0) {
          let fallText = String((fall && fall.text) || "").trim();
          if (fallText) texte.unshift(fallText);
        }
        let text = texte.join(" ");
        if (!text) text = titel.join(" · ");
        ziele.push({
          key: index + ":" + gruppe,
          label: String(index + 1) + gruppe.replace(/\)\s*$/, ""),
          gruppe: gruppe,
          text: text,
        });
      });
    });
    return ziele;
  }

  /** Fügt die CSS-Styles für die Beleg-Zuordnungs-UI einmalig in den Dokumentkopf ein. */
  function scormBelegStyle() {
    if (document.getElementById("scorm-beleg-style")) return;
    let style = document.createElement("style");
    style.id = "scorm-beleg-style";
    style.textContent = `
.scorm-beleg-zuordnung { margin: 0 18px 14px; padding-top: 12px; border-top: 1px solid #d7e6f2; }
.scorm-beleg-summary { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #2f6f96; font-size: 0.95rem; font-weight: 700; list-style: none; }
.scorm-beleg-summary::-webkit-details-marker { display: none; }
.scorm-beleg-summary::before { content: "▸"; font-size: 0.85em; transition: transform 0.15s ease; }
.scorm-beleg-zuordnung[open] .scorm-beleg-summary::before { transform: rotate(90deg); }
.scorm-beleg-summary-info { margin-left: auto; color: #555; font-size: 0.8rem; font-weight: 400; }
.scorm-beleg-inhalt { padding-top: 10px; }
.scorm-beleg-kopf { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.scorm-beleg-kopf p { margin: 0; color: #555; font-size: 0.84rem; line-height: 1.4; }
.scorm-beleg-btn { border: 1px solid #c3dff1; background: #fff; color: #2f6f96; border-radius: 6px; padding: 4px 9px; font-size: 0.82rem; line-height: 1.3; cursor: pointer; }
.scorm-beleg-btn:hover { background: #eef8fe; }
.scorm-beleg-btn--primary { background: #2f6f96; border-color: #2f6f96; color: #fff; }
.scorm-beleg-btn--primary:hover { background: #255a7a; }
.scorm-beleg-status { margin: 7px 0 0; color: #555; font-size: 0.8rem; line-height: 1.4; }
.scorm-beleg-empty { margin-top: 8px; padding: 8px 10px; border: 1px dashed #c3dff1; border-radius: 6px; background: #f7fbff; color: #555; font-size: 0.85rem; }
.scorm-beleg-table-wrap { margin-top: 8px; overflow-x: auto; }
.scorm-beleg-table { width: 100%; border-collapse: collapse; background: #fff; font-size: 0.84rem; }
.scorm-beleg-table th { text-align: left; padding: 5px 6px; background: #f2f8fd; color: #2f6f96; border-bottom: 1px solid #c3dff1; font-weight: 700; white-space: nowrap; }
.scorm-beleg-table td { padding: 5px 6px; border-bottom: 1px solid #e8f1f7; vertical-align: top; }
.scorm-beleg-text { color: #555; line-height: 1.35; max-width: 360px; overflow-wrap: anywhere; }
.scorm-beleg-anzeige { font-weight: 600; color: #2f6f96; }
.scorm-beleg-aktionen { display: flex; gap: 6px; flex-wrap: wrap; }
.scorm-beleg-select { width: 100%; max-width: 230px; padding: 4px 6px; border: 1px solid #c3dff1; border-radius: 6px; background: #fff; color: #222; font-size: 0.82rem; }
.scorm-beleg-modal { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(20, 40, 60, 0.45); }
.scorm-beleg-dialog { width: 100%; max-width: 720px; max-height: 84vh; display: flex; flex-direction: column; background: #fff; border: 1px solid #c3dff1; border-radius: 10px; box-shadow: 0 10px 32px rgba(0,0,0,0.25); overflow: hidden; }
.scorm-beleg-dialog-kopf { display: flex; justify-content: space-between; gap: 12px; padding: 12px 14px; border-bottom: 1px solid #d7e6f2; background: #f7fbff; }
.scorm-beleg-dialog-kopf strong { display: block; color: #2f6f96; font-size: 1rem; }
.scorm-beleg-dialog-kopf p { margin: 3px 0 0; color: #555; font-size: 0.82rem; line-height: 1.35; max-height: 3.6em; overflow: hidden; }
.scorm-beleg-schliessen { border: 0; background: transparent; color: #555; font-size: 1.4rem; line-height: 1; cursor: pointer; padding: 0 4px; }
.scorm-beleg-dialog-liste { overflow-y: auto; padding: 10px 14px; display: flex; flex-direction: column; gap: 8px; }
.scorm-beleg-gruppe { margin-top: 4px; color: #2f6f96; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; }
.scorm-beleg-option { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border: 1px solid #d7e6f2; border-radius: 7px; background: #fff; color: #222; text-align: left; cursor: pointer; }
.scorm-beleg-option:hover { background: #f0f8fd; border-color: #9fc8e0; }
.scorm-beleg-option.is-selected { border-color: #2f6f96; background: #eaf5fc; }
.scorm-beleg-option img { width: 46px; height: 46px; object-fit: contain; border: 1px solid #e6eef5; border-radius: 4px; background: #fff; flex: 0 0 auto; }
.scorm-beleg-option-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.scorm-beleg-option-text strong { font-size: 0.9rem; overflow-wrap: anywhere; }
.scorm-beleg-option-text span { font-size: 0.78rem; color: #666; }
.scorm-beleg-dialog-fuss { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 10px 14px; border-top: 1px solid #d7e6f2; background: #fafdff; }
.scorm-beleg-dialog-fuss-rechts { display: flex; gap: 8px; flex-wrap: wrap; }
.scorm-beleg-zuordnung [hidden] { display: none !important; }
`;
    document.head.appendChild(style);
  }

  /** Kürzt einen Text auf maximal 150 Zeichen für die Anzeige. */
  function scormFallTextKurz(text) {
    let s = String(text || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (s.length > 150) s = s.slice(0, 147) + "…";
    return s;
  }

  /** Sucht ein Sammlungselement anhand seiner ID. */
  function scormBelegItemFuerId(id) {
    let items = scormBelegState.sammlung.items || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  /** Wandelt ein Element der Belegsammlung in ein SCORM-Belegobjekt um. */
  function scormBelegAusSammlungItem(item) {
    if (!item) return null;
    let content = item.content ? String(item.content) : "";
    let art = "";
    let inhalt = "";
    if (item.svgContent && String(item.svgContent).trim()) {
      art = "svg";
      inhalt = String(item.svgContent);
    } else if (
      content &&
      /^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(content)
    ) {
      art = "svg";
      inhalt = content;
    } else if (item.htmlContent && String(item.htmlContent).trim()) {
      art = "html";
      inhalt = String(item.htmlContent);
    } else if (content && /<[a-z][\s\S]*>/i.test(content)) {
      art = /<svg[\s>]/i.test(content) ? "svg" : "html";
      inhalt = content;
    } else if (
      item.pngContent &&
      /^data:image\//i.test(String(item.pngContent))
    ) {
      art = "png";
      inhalt = String(item.pngContent);
    } else if (content && /^data:image\//i.test(content.trim())) {
      art = "png";
      inhalt = content.trim();
    } else if (content.trim()) {
      art = "text";
      inhalt = content;
    }
    if (!inhalt) return null;
    return normalisiereBeleg({
      titel: "Es liegt folgender Beleg vor.",
      art: art,
      inhalt: inhalt,
    });
  }

  // Dialog zur Auswahl von Belegen aus der Sammlung
  /** Schließt den offenen Beleg-Auswahldialog. */
  function scormBelegPickerSchliessen() {
    if (scormBelegState.picker) {
      scormBelegState.picker.remove();
      scormBelegState.picker = null;
    }
  }

  /** Rendert die Liste der Belege im Auswahldialog. */
  function scormBelegPickerInhalt() {
    let picker = scormBelegState.picker;
    if (!picker) return;
    let liste = picker.querySelector("[data-scorm-beleg-dialog-liste]");
    if (!liste) return;
    liste.innerHTML = "";
    if (!scormBelegState.geladen) {
      let p = document.createElement("div");
      p.className = "scorm-beleg-empty";
      p.textContent = "Sammlung wird geladen …";
      liste.appendChild(p);
      return;
    }
    let items = scormBelegState.sammlung.items || [];
    if (!items.length) {
      let p = document.createElement("div");
      p.className = "scorm-beleg-empty";
      p.textContent =
        "Noch keine Belege in der Sammlung. Erstellen Sie zuerst einen Beleg und speichern Sie ihn über „+ Sammlung“.";
      liste.appendChild(p);
      return;
    }
    let aktuellId = scormBelegState.zuordnungen[picker.dataset.targetKey];
    let proSammlung = {};
    items.forEach(function (item) {
      let cid = item.collectionId || "__ohne";
      if (!proSammlung[cid]) proSammlung[cid] = [];
      proSammlung[cid].push(item);
    });
    let sammlungen = (scormBelegState.sammlung.collections || []).slice();
    Object.keys(proSammlung).forEach(function (cid) {
      if (!sammlungen.some(function (c) { return c.id === cid; })) {
        sammlungen.push({ id: cid, name: "Sammlung" });
      }
    });
    sammlungen.forEach(function (col) {
      let eintraege = proSammlung[col.id];
      if (!eintraege || !eintraege.length) return;
      let gruppe = document.createElement("div");
      gruppe.className = "scorm-beleg-gruppe";
      gruppe.textContent = col.name || "Sammlung";
      liste.appendChild(gruppe);
      eintraege.forEach(function (item) {
        let btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "scorm-beleg-option" + (item.id === aktuellId ? " is-selected" : "");
        if (item.pngContent && /^data:image\//i.test(item.pngContent)) {
          let img = document.createElement("img");
          img.src = item.pngContent;
          img.alt = "";
          btn.appendChild(img);
        }
        let textWrap = document.createElement("span");
        textWrap.className = "scorm-beleg-option-text";
        let titel = document.createElement("strong");
        titel.textContent = item.title || "Beleg";
        let meta = document.createElement("span");
        meta.textContent =
          (item.belegType ? String(item.belegType) : "Beleg") +
          (item.id === aktuellId ? " · aktuell ausgewählt" : "");
        textWrap.appendChild(titel);
        textWrap.appendChild(meta);
        btn.appendChild(textWrap);
        btn.addEventListener("click", function () {
          let targetKey = picker.dataset.targetKey;
          if (targetKey) {
            scormBelegState.zuordnungen[targetKey] = item.id;
            scormBelegState.hinweis = "";
          }
          scormBelegTabelleRendern();
          scormBelegPickerSchliessen();
        });
        liste.appendChild(btn);
      });
    });
  }

  /** Öffnet den Auswahldialog für ein Zuordnungsziel und lädt die Sammlung. */
  function scormBelegPickerOeffnen(targetKey) {
    let ziel = (scormBelegState.ziele || []).find(function (z) {
      return z.key === targetKey;
    });
    if (!ziel) return;
    scormBelegPickerSchliessen();
    let overlay = document.createElement("div");
    overlay.className = "scorm-beleg-modal";
    overlay.dataset.targetKey = targetKey;
    overlay.innerHTML =
      '<div class="scorm-beleg-dialog" role="dialog" aria-modal="true" aria-labelledby="scorm-beleg-dialog-titel">' +
      '<div class="scorm-beleg-dialog-kopf"><div><strong id="scorm-beleg-dialog-titel"></strong><p data-scorm-beleg-dialog-text></p></div><button type="button" class="scorm-beleg-schliessen" data-scorm-beleg-schliessen aria-label="Schließen">×</button></div>' +
      '<div class="scorm-beleg-dialog-liste" data-scorm-beleg-dialog-liste></div>' +
      '<div class="scorm-beleg-dialog-fuss"><button type="button" class="scorm-beleg-btn" data-scorm-beleg-text>Text verwenden</button><div class="scorm-beleg-dialog-fuss-rechts"><button type="button" class="scorm-beleg-btn" data-scorm-beleg-aktualisieren>Sammlung aktualisieren</button><button type="button" class="scorm-beleg-btn" data-scorm-beleg-schliessen>Schließen</button></div></div>' +
      "</div>";
    overlay.querySelector("#scorm-beleg-dialog-titel").textContent =
      (ziel.gruppe
        ? "Beleg für Teilaufgabe "
        : "Beleg für Geschäftsvorfall ") +
      ziel.label +
      " wählen";
    overlay.querySelector("[data-scorm-beleg-dialog-text]").textContent =
      scormFallTextKurz(ziel.text) || "";
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) scormBelegPickerSchliessen();
    });
    Array.prototype.forEach.call(
      overlay.querySelectorAll("[data-scorm-beleg-schliessen]"),
      function (btn) {
        btn.addEventListener("click", scormBelegPickerSchliessen);
      },
    );
    overlay
      .querySelector("[data-scorm-beleg-text]")
      .addEventListener("click", function () {
        delete scormBelegState.zuordnungen[targetKey];
        scormBelegState.hinweis = "";
        scormBelegTabelleRendern();
        scormBelegPickerSchliessen();
      });
    let aktBtn = overlay.querySelector("[data-scorm-beleg-aktualisieren]");
    aktBtn.addEventListener("click", function () {
      let original = aktBtn.textContent;
      aktBtn.textContent = "Lädt …";
      ladeSammlung(true).then(function () {
        aktBtn.textContent = original;
        scormBelegPickerInhalt();
      });
    });
    document.body.appendChild(overlay);
    scormBelegState.picker = overlay;
    scormBelegPickerInhalt();
    if (!scormBelegState.geladen) {
      ladeSammlung(true).then(scormBelegPickerInhalt);
    }
  }

  /** Stellt die Tabelle der Belegzuordnungen samt Status dar. */
  function scormBelegTabelleRendern() {
    let body = document.querySelector("[data-scorm-beleg-body]");
    if (!body) return;
    body.innerHTML = "";
    let wrap = document.querySelector("[data-scorm-beleg-wrap]");
    let empty = document.querySelector("[data-scorm-beleg-empty]");
    let status = document.querySelector("[data-scorm-beleg-status]");
    let summaryInfo = document.querySelector("[data-scorm-beleg-summary-info]");
    let ziele = scormBelegState.ziele || [];
    if (summaryInfo) {
      let zugeordnet = Object.keys(scormBelegState.zuordnungen).length;
      summaryInfo.textContent = zugeordnet
        ? zugeordnet +
          (zugeordnet === 1 ? " Beleg zugeordnet" : " Belege zugeordnet")
        : "";
    }
    if (!ziele.length) {
      if (empty) {
        empty.hidden = false;
        empty.textContent = "Bitte zuerst neue Aufgaben generieren.";
      }
      if (wrap) wrap.hidden = true;
      if (status) status.textContent = "";
      return;
    }
    if (empty) empty.hidden = true;
    if (wrap) wrap.hidden = false;
    ziele.forEach(function (ziel) {
      let tr = document.createElement("tr");
      let tdNr = document.createElement("td");
      tdNr.textContent = ziel.label;
      let tdText = document.createElement("td");
      let spanText = document.createElement("div");
      spanText.className = "scorm-beleg-text";
      spanText.textContent = scormFallTextKurz(ziel.text) || "—";
      spanText.title = ziel.text || "";
      tdText.appendChild(spanText);
      let tdAnzeige = document.createElement("td");
      let item = scormBelegItemFuerId(scormBelegState.zuordnungen[ziel.key]);
      let spanAnzeige = document.createElement("span");
      spanAnzeige.className = item ? "scorm-beleg-anzeige" : "";
      spanAnzeige.textContent = item ? "Beleg: " + (item.title || "Beleg") : "Text";
      tdAnzeige.appendChild(spanAnzeige);
      let tdAktion = document.createElement("td");
      let select = document.createElement("select");
      select.className = "scorm-beleg-select";
      select.setAttribute(
        "aria-label",
        "Beleg aus Sammlung für " +
          (ziel.gruppe ? "Teilaufgabe " : "Geschäftsvorfall ") +
          ziel.label +
          " wählen",
      );
      let optText = document.createElement("option");
      optText.value = "";
      optText.textContent = "Text (Standard)";
      select.appendChild(optText);
      let items = scormBelegState.sammlung.items || [];
      let proSammlung = {};
      items.forEach(function (it) {
        let cid = it.collectionId || "__ohne";
        if (!proSammlung[cid]) proSammlung[cid] = [];
        proSammlung[cid].push(it);
      });
      let sammlungen = (scormBelegState.sammlung.collections || []).slice();
      Object.keys(proSammlung).forEach(function (cid) {
        if (!sammlungen.some(function (c) { return c.id === cid; })) {
          sammlungen.push({ id: cid, name: "Sammlung" });
        }
      });
      sammlungen.forEach(function (col) {
        let eintraege = proSammlung[col.id];
        if (!eintraege || !eintraege.length) return;
        let group = document.createElement("optgroup");
        group.label = col.name || "Sammlung";
        eintraege.forEach(function (it) {
          let opt = document.createElement("option");
          opt.value = it.id;
          opt.textContent = it.title || "Beleg";
          group.appendChild(opt);
        });
        select.appendChild(group);
      });
      select.value = scormBelegState.zuordnungen[ziel.key] || "";
      select.addEventListener("change", function () {
        if (select.value) {
          scormBelegState.zuordnungen[ziel.key] = select.value;
        } else {
          delete scormBelegState.zuordnungen[ziel.key];
        }
        scormBelegState.hinweis = "";
        scormBelegTabelleRendern();
      });
      tdAktion.appendChild(select);
      tr.appendChild(tdNr);
      tr.appendChild(tdText);
      tr.appendChild(tdAnzeige);
      tr.appendChild(tdAktion);
      body.appendChild(tr);
    });
    if (status) {
      let anzahl = (scormBelegState.sammlung.items || []).length;
      let text =
        (scormBelegState.geladen
          ? anzahl +
            (anzahl === 1
              ? " Beleg in der Sammlung"
              : " Belege in der Sammlung")
          : "Sammlung wird geladen …") +
        (scormBelegState.hinweis ? " · " + scormBelegState.hinweis : "");
      status.textContent = text;
    }
  }

  // Laden und Aktualisieren der Belegsammlung
  /** Lädt die Belegsammlung asynchron und aktualisiert die Zuordnungs-UI. */
  function ladeSammlung(force) {
    if (!window.Collection || typeof window.Collection.getAllItems !== "function") {
      scormBelegState.geladen = true;
      scormBelegTabelleRendern();
      return Promise.resolve(scormBelegState.sammlung);
    }
    if (!force && scormBelegState.geladen) {
      return Promise.resolve(scormBelegState.sammlung);
    }
    if (scormBelegState.ladePromise) return scormBelegState.ladePromise;
    let pCols =
      typeof window.Collection.getCollections === "function"
        ? window.Collection.getCollections().catch(function () {
            return [];
          })
        : Promise.resolve([]);
    let pItems = window.Collection.getAllItems().catch(function () {
      return [];
    });
    scormBelegState.ladePromise = Promise.all([pCols, pItems]).then(
      function (res) {
        let collections = Array.isArray(res[0]) ? res[0] : [];
        let items = Array.isArray(res[1]) ? res[1] : [];
        let colOrder = {};
        collections.forEach(function (c, i) {
          colOrder[c.id] = i;
        });
        items.sort(function (a, b) {
          let ca = colOrder.hasOwnProperty(a.collectionId)
            ? colOrder[a.collectionId]
            : 9999;
          let cb = colOrder.hasOwnProperty(b.collectionId)
            ? colOrder[b.collectionId]
            : 9999;
          if (ca !== cb) return ca - cb;
          if ((a.order || 0) !== (b.order || 0)) {
            return (a.order || 0) - (b.order || 0);
          }
          return String(a.title || "").localeCompare(
            String(b.title || ""),
            "de",
          );
        });
        scormBelegState.sammlung = { collections: collections, items: items };
        scormBelegState.geladen = true;
        let vorhanden = {};
        items.forEach(function (item) {
          vorhanden[item.id] = true;
        });
        let entfernt = false;
        Object.keys(scormBelegState.zuordnungen).forEach(function (idx) {
          if (!vorhanden[scormBelegState.zuordnungen[idx]]) {
            delete scormBelegState.zuordnungen[idx];
            entfernt = true;
          }
        });
        if (entfernt) {
          scormBelegState.hinweis =
            "Ein zugeordneter Beleg wurde in der Sammlung nicht mehr gefunden und durch den Text ersetzt.";
        } else {
          scormBelegState.hinweis = "";
        }
        scormBelegTabelleRendern();
        scormBelegPickerInhalt();
        return scormBelegState.sammlung;
      },
    );
    scormBelegState.ladePromise.then(function () {
      scormBelegState.ladePromise = null;
    });
    return scormBelegState.ladePromise;
  }

  // Aufbau der Beleg-Zuordnungs-Oberfläche
  /** Initialisiert die Beleg-Zuordnungs-UI mit Tabelle und Ereignisbehandlung. */
  function initialisiereBelegUI() {
    if (scormBelegState.uiInitialisiert) return;
    let box = document.querySelector(".export-aktivitaeten");
    if (!box) return;
    scormBelegState.uiInitialisiert = true;
    scormBelegStyle();
    let wrap = document.createElement("details");
    wrap.className = "scorm-beleg-zuordnung";
    wrap.hidden = true;
    wrap.innerHTML =
      '<summary class="scorm-beleg-summary"><span>Belege aus der Sammlung statt Text (nur für SCORM-Export)</span><span class="scorm-beleg-summary-info" data-scorm-beleg-summary-info></span></summary>' +
      '<div class="scorm-beleg-inhalt">' +
      '<div class="scorm-beleg-kopf"><div><p>Legen Sie fest, ob ein Geschäftsvorfall bzw. eine Teilaufgabe (z.&nbsp;B. 1a oder 1b) im SCORM-Paket mit seinem Text oder mit einem Beleg aus der Sammlung angezeigt wird. <strong>Diese Zuordnung gilt nur für den SCORM-Export</strong> und hat keinen Einfluss auf andere Exporte oder die Aufgabe selbst. Bei mehreren Teilaufgaben legen Sie den Beleg für jede Teilaufgabe passend fest. Die Lösung bleibt die des generierten Geschäftsvorfalls.</p></div><button type="button" class="scorm-beleg-btn" data-scorm-beleg-refresh>Sammlung aktualisieren</button></div>' +
      '<div class="scorm-beleg-status" data-scorm-beleg-status></div>' +
      '<div class="scorm-beleg-empty" data-scorm-beleg-empty>Bitte zuerst neue Aufgaben generieren.</div>' +
      '<div class="scorm-beleg-table-wrap" data-scorm-beleg-wrap hidden><table class="scorm-beleg-table"><thead><tr><th>Nr.</th><th>Geschäftsvorfall / Teilaufgabe</th><th>Anzeige im Paket</th><th>Beleg aus Sammlung auswählen</th></tr></thead><tbody data-scorm-beleg-body></tbody></table></div>' +
      "</div>";
    let anker = box.querySelector(".ki-hinweis");
    if (anker && anker.parentNode === box) {
      anker.insertAdjacentElement("afterend", wrap);
    } else {
      let aktionen = box.querySelector(".ki-actions");
      if (aktionen && aktionen.parentNode === box) {
        box.insertBefore(wrap, aktionen);
      } else {
        box.appendChild(wrap);
      }
    }
    wrap
      .querySelector("[data-scorm-beleg-refresh]")
      .addEventListener("click", function () {
        ladeSammlung(true);
      });
    document.addEventListener("collectionChanged", function () {
      if (scormBelegState.uiInitialisiert) ladeSammlung(true);
    });
    window.addEventListener("focus", function () {
      if (scormBelegState.uiInitialisiert) ladeSammlung(true);
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && scormBelegState.uiInitialisiert) {
        ladeSammlung(true);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && scormBelegState.picker) {
        scormBelegPickerSchliessen();
      }
    });
    scormBelegTabelleRendern();
    if (scormBelegState.hatBuchungssatz) ladeSammlung(true);
  }

  /** Übernimmt neue Geschäftsvorfälle in die Beleg-Zuordnungs-UI. */
  function setzeFaelle(faelle) {
    scormBelegPickerSchliessen();
    let liste = Array.isArray(faelle) ? faelle : [];
    scormBelegState.hatBuchungssatz = liste.some(function (fall) {
      if (!fall) return false;
      if (Array.isArray(fall.soll) || Array.isArray(fall.haben)) return true;
      let teile = Array.isArray(fall.teile) ? fall.teile : [];
      if (!teile.length) return true; // Standard ohne Teile = Buchungssatz
      return teile.some(function (teil) {
        return (
          teil &&
          (teil.typ === "buchungssatz" ||
            Array.isArray(teil.soll) ||
            Array.isArray(teil.haben))
        );
      });
    });
    scormBelegState.faelle = liste.map(
      function (fall) {
        return {
          text: String((fall && fall.text) || ""),
          teile: Array.isArray(fall && fall.teile)
            ? fall.teile.map(function (teil) {
                return {
                  titel: String((teil && teil.titel) || ""),
                  gruppe: String((teil && teil.gruppe) || ""),
                  text: String((teil && teil.text) || ""),
                };
              })
            : [],
        };
      },
    );
    scormBelegState.ziele = ermittleBelegZiele(scormBelegState.faelle);
    scormBelegState.zuordnungen = {};
    scormBelegState.hinweis = "";
    let wrap = document.querySelector(".scorm-beleg-zuordnung");
    if (wrap) wrap.hidden = !scormBelegState.hatBuchungssatz;
    scormBelegTabelleRendern();
    if (scormBelegState.uiInitialisiert && scormBelegState.hatBuchungssatz) {
      ladeSammlung(true);
    }
  }

  // Belegzuordnungen auf die Geschäftsvorfälle anwenden
  /** Ersetzt zugeordnete Texte durch die jeweils gewählten Belege aus der Sammlung. */
  function wendeBelegZuordnungenAn(faelle) {
    let liste = Array.isArray(faelle) ? faelle : [];
    let keys = Object.keys(scormBelegState.zuordnungen);
    if (
      !keys.length ||
      !window.Collection ||
      typeof window.Collection.getItem !== "function"
    ) {
      return Promise.resolve(liste);
    }
    let jobs = keys.map(function (key) {
      let teile = key.split(":");
      let idx = parseInt(teile[0], 10);
      let gruppe = teile.slice(1).join(":");
      if (!(idx >= 0 && idx < liste.length)) return Promise.resolve(null);
      return window.Collection.getItem(scormBelegState.zuordnungen[key])
        .then(function (item) {
          return { idx: idx, gruppe: gruppe, item: item };
        })
        .catch(function () {
          return null;
        });
    });
    return Promise.all(jobs).then(function (ergebnisse) {
      let kopie = liste.map(function (fall) {
        if (!fall || typeof fall !== "object") return fall;
        let f = Object.assign({}, fall);
        if (Array.isArray(fall.teile)) {
          f.teile = fall.teile.map(function (teil) {
            return teil && typeof teil === "object"
              ? Object.assign({}, teil)
              : teil;
          });
        }
        return f;
      });
      ergebnisse.forEach(function (res) {
        if (!res || !res.item) return;
        let beleg = scormBelegAusSammlungItem(res.item);
        if (!beleg) return;
        let fall = kopie[res.idx];
        if (!fall || typeof fall !== "object") return;
        if (!res.gruppe) {
          fall.text = "";
          fall.beleg = beleg;
          return;
        }
        let teile = Array.isArray(fall.teile) ? fall.teile : [];
        let ersteGruppe = "";
        teile.forEach(function (teil) {
          let g = String((teil && teil.gruppe) || "").trim();
          if (g && !ersteGruppe) ersteGruppe = g;
        });
        if (ersteGruppe === res.gruppe) fall.text = "";
        let erstesTeil = null;
        teile.forEach(function (teil) {
          if (!teil || typeof teil !== "object") return;
          if (String(teil.gruppe || "").trim() !== res.gruppe) return;
          teil.text = "";
          if (!erstesTeil) erstesTeil = teil;
        });
        if (erstesTeil) {
          erstesTeil.beleg = beleg;
        } else {
          fall.text = "";
          fall.beleg = beleg;
        }
      });
      return kopie;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialisiereBelegUI, {
      once: true,
    });
  } else {
    initialisiereBelegUI();
  }

  // -------------------------------------------------------------------------
  // ZIP-Erzeugung (Store-Verfahren, ohne externe Bibliothek)
  // -------------------------------------------------------------------------
  let CRC_TABLE = (function () {
    let table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  /** Berechnet die CRC32-Prüfsumme für eine Bytefolge. */
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  /** Schreibt eine 16-Bit-Zahl little-endian in ein Byte-Array. */
  function u16(arr, value) {
    arr.push(value & 0xff, (value >>> 8) & 0xff);
  }

  /** Schreibt eine 32-Bit-Zahl little-endian in ein Byte-Array. */
  function u32(arr, value) {
    arr.push(
      value & 0xff,
      (value >>> 8) & 0xff,
      (value >>> 16) & 0xff,
      (value >>> 24) & 0xff,
    );
  }

  /** Liefert DOS-Zeit- und -Datumsbits für den ZIP-Eintrag. */
  function dosZeit(date) {
    let d = date instanceof Date ? date : new Date();
    let time =
      (d.getHours() << 11) |
      (d.getMinutes() << 5) |
      Math.floor(d.getSeconds() / 2);
    let day =
      ((d.getFullYear() - 1980) << 9) |
      ((d.getMonth() + 1) << 5) |
      d.getDate();
    return { time: time & 0xffff, date: day & 0xffff };
  }

  /** Erstellt eine unkomprimierte ZIP-Datei aus Name-Inhalt-Paaren. */
  function erstelleZip(files) {
    let encoder = new TextEncoder();
    let now = dosZeit(new Date());
    let chunks = [];
    let centralChunks = [];
    let offset = 0;

    // Lokale Header und zentrale Verzeichniseinträge je Datei erzeugen
    files.forEach(function (file) {
      let nameBytes = encoder.encode(file.name);
      let dataBytes =
        typeof file.data === "string" ? encoder.encode(file.data) : file.data;
      let crc = crc32(dataBytes);

      let local = [];
      u32(local, 0x04034b50);
      u16(local, 20);
      u16(local, 0x0800);
      u16(local, 0);
      u16(local, now.time);
      u16(local, now.date);
      u32(local, crc);
      u32(local, dataBytes.length);
      u32(local, dataBytes.length);
      u16(local, nameBytes.length);
      u16(local, 0);
      let localHeader = new Uint8Array(local);

      chunks.push(localHeader, nameBytes, dataBytes);

      let central = [];
      u32(central, 0x02014b50);
      u16(central, 20);
      u16(central, 20);
      u16(central, 0x0800);
      u16(central, 0);
      u16(central, now.time);
      u16(central, now.date);
      u32(central, crc);
      u32(central, dataBytes.length);
      u32(central, dataBytes.length);
      u16(central, nameBytes.length);
      u16(central, 0);
      u16(central, 0);
      u16(central, 0);
      u16(central, 0);
      u32(central, 0);
      u32(central, offset);
      let centralHeader = new Uint8Array(central);
      centralChunks.push(centralHeader, nameBytes);

      offset += localHeader.length + nameBytes.length + dataBytes.length;
    });

    // Zentrales Verzeichnis und End-of-Central-Directory schreiben
    let centralSize = centralChunks.reduce(function (s, c) {
      return s + c.length;
    }, 0);
    let end = [];
    u32(end, 0x06054b50);
    u16(end, 0);
    u16(end, 0);
    u16(end, files.length);
    u16(end, files.length);
    u32(end, centralSize);
    u32(end, offset);
    u16(end, 0);
    let endBytes = new Uint8Array(end);

    return new Blob(chunks.concat(centralChunks, [endBytes]), {
      type: "application/zip",
    });
  }

  // -------------------------------------------------------------------------
  // Manifest und Paket
  // -------------------------------------------------------------------------
  /** Baut das SCORM-1.2-Manifest (imsmanifest.xml) für die angegebenen Dateien. */
  function baueManifest(titel, id, dateien) {
    let t = xmlEscape(titel);
    let liste =
      Array.isArray(dateien) && dateien.length
        ? dateien.map(function (name) {
            return String(name);
          })
        : ["index.html", "styles.css", "player.js", "data.js"];
    let dateiZeilen = liste
      .map(function (name) {
        return '      <file href="' + xmlEscape(name) + '"/>\n';
      })
      .join("");
    return (
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<manifest identifier="' +
      xmlEscape(id) +
      '" version="1.0" ' +
      'xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" ' +
      'xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" ' +
      'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ' +
      'xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd ' +
      "http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd " +
      'http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">\n' +
      "  <metadata>\n" +
      "    <schema>ADL SCORM</schema>\n" +
      "    <schemaversion>1.2</schemaversion>\n" +
      "  </metadata>\n" +
      '  <organizations default="org_meinbwr">\n' +
      '    <organization identifier="org_meinbwr">\n' +
      "      <title>" +
      t +
      "</title>\n" +
      '      <item identifier="item_1" identifierref="res_1">\n' +
      "        <title>" +
      t +
      "</title>\n" +
      "      </item>\n" +
      "    </organization>\n" +
      "  </organizations>\n" +
      "  <resources>\n" +
      '    <resource identifier="res_1" type="webcontent" adlcp:scormtype="sco" href="index.html">\n' +
      dateiZeilen +
      "    </resource>\n" +
      "  </resources>\n" +
      "</manifest>\n"
    );
  }

  /** Lädt eine Textdatei per fetch mit Cache-Umgehung. */
  function ladeText(pfad) {
    return fetch(pfad + (pfad.indexOf("?") === -1 ? "?v=" + Date.now() : ""))
      .then(function (r) {
        if (!r.ok) throw new Error("Datei nicht gefunden: " + pfad);
        return r.text();
      });
  }

  /** Erzeugt einen SCORM-ZIP-Dateinamen aus Präfix und Zeitstempel. */
  function erstelleDateiname(praefix) {
    let d = new Date();
    /** Formatiert eine Zahl zweistellig mit führender Null. */
    let p = function (n) {
      return String(n).padStart(2, "0");
    };
    let basis =
      String(praefix || "buchungssaetze")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "buchungssaetze";
    return (
      "scorm-" +
      basis +
      "-" +
      d.getFullYear() +
      p(d.getMonth() + 1) +
      p(d.getDate()) +
      "-" +
      p(d.getHours()) +
      p(d.getMinutes()) +
      ".zip"
    );
  }

  /** Normalisiert Fälle und Belege und erstellt das SCORM-Paket als Blob. */
  function erstellePaketBlob(opts) {
    opts = opts || {};
    let rohFaelle = Array.isArray(opts.faelle) ? opts.faelle : [];
    return wendeBelegZuordnungenAn(rohFaelle).then(function (faelleRoh) {
      let faelle = faelleRoh.map(normalisiereFall);
      if (faelle.length === 0) {
        throw new Error("Keine Geschäftsvorfälle vorhanden.");
      }

      // SVG-Belege als eigene Dateien ins ZIP legen statt sie inline in data.js
      // zu duplizieren. Der Player bindet sie dann per <img src="beleg.svg"> ein.
      let belegDateien = [];
      let belegSvgCache = new Map();
      let belegSvgNummer = 0;
      /** Speichert einen SVG-Beleg als eigene Datei im SCORM-Paket und liefert seinen Dateinamen. */
      let registriereBelegSvg = function (beleg) {
        if (
          !beleg ||
          beleg.art !== "svg" ||
          !String(beleg.inhalt || "").trim()
        ) {
          return;
        }
        const original = String(beleg.inhalt);
        let datei = belegSvgCache.get(original);
        if (!datei) {
          const inhalt = svgAlsDateiInhalt(original);
          if (!inhalt) return;
          belegSvgNummer += 1;
          datei =
            belegSvgNummer === 1
              ? "beleg.svg"
              : "beleg-" + belegSvgNummer + ".svg";
          belegSvgCache.set(original, datei);
          belegDateien.push({ name: datei, data: inhalt });
        }
        beleg.datei = datei;
        beleg.inhalt = "";
      };
      faelle.forEach(function (fall) {
        registriereBelegSvg(fall.beleg);
        if (Array.isArray(fall.teile)) {
          fall.teile.forEach(function (teil) {
            registriereBelegSvg(teil.beleg);
          });
        }
      });

      let titel = String(opts.titel || "Buchungssätze üben");
      let daten = {
        version: 1,
        titel: titel,
        maxVersuche: Math.max(1, Number(opts.maxVersuche) || 3),
        konten: Array.isArray(opts.konten)
          ? opts.konten
              .map(function (k) {
                let wert =
                  k && typeof k === "object"
                    ? k.abk || k.konto || k.value || ""
                    : k;
                return String(wert).trim().toUpperCase();
              })
              .filter(function (k) {
                return k.length > 0;
              })
          : [],
        faelle: faelle,
      };

      let basis = new URL("scorm-player/", document.baseURI).href;
      return Promise.all([
        ladeText(basis + "index.html"),
        ladeText(basis + "styles.css"),
        ladeText(basis + "player.js"),
      ]).then(function (templateTexte) {
        let dataJs =
          "window.SCORM_DATA = " +
          JSON.stringify(daten).replace(/</g, "\\u003c") +
          ";\n";
        let id =
          "meinbwr_scorm_" +
          Date.now().toString(36) +
          "_" +
          Math.random().toString(36).slice(2, 8);
        let dateiNamen = [
          "index.html",
          "styles.css",
          "player.js",
          "data.js",
          ...belegDateien.map(function (d) {
            return d.name;
          }),
        ];
        let manifest = baueManifest(titel, id, dateiNamen);
        let zipDateien = [
          { name: "imsmanifest.xml", data: manifest },
          { name: "index.html", data: templateTexte[0] },
          { name: "styles.css", data: templateTexte[1] },
          { name: "player.js", data: templateTexte[2] },
          { name: "data.js", data: dataJs },
          ...belegDateien,
        ];
        let blob = erstelleZip(zipDateien);
        return {
          blob: blob,
          dateiname: erstelleDateiname(opts.dateiPraefix),
          daten: daten,
        };
      });
    });
  }

  /** Erstellt ein vollständiges SCORM-ZIP mit Manifest und Dateien als Blob. */
  function erstelleScormPaketBlob(opts) {
    opts = opts || {};
    let titel = String(opts.titel || "SCORM-Paket");
    let id =
      String(opts.id || "").trim() ||
      "scorm_" +
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
    let dateien = (Array.isArray(opts.dateien) ? opts.dateien : [])
      .map(function (datei) {
        return {
          name: String((datei && datei.name) || "").trim(),
          data:
            datei && datei.data !== undefined && datei.data !== null
              ? String(datei.data)
              : "",
        };
      })
      .filter(function (datei) {
        return datei.name.length > 0;
      });
    if (
      !dateien.some(function (datei) {
        return datei.name === "index.html";
      })
    ) {
      throw new Error("SCORM-Paket benötigt eine index.html.");
    }
    let manifest = baueManifest(
      titel,
      id,
      dateien.map(function (datei) {
        return datei.name;
      }),
    );
    let blob = erstelleZip(
      [{ name: "imsmanifest.xml", data: manifest }].concat(dateien),
    );
    return {
      blob: blob,
      dateiname: String(
        opts.dateiname ||
          erstelleDateiname(opts.dateiPraefix || opts.titel || "paket"),
      ),
    };
  }

  /** Startet den Download eines Blobs über einen temporären Link. */
  function ladeHerunter(blob, dateiname) {
    let url = URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download = dateiname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 2000);
  }

  /** Zeigt einen Hinweis per Modal oder Fallback-Alert an. */
  function zeigeHinweis(text, titel) {
    if (typeof window.zeigeModal === "function") {
      window.zeigeModal(text, titel);
    } else {
      window.alert(text);
    }
  }

  // Öffentlicher Einstieg für den SCORM-Export
  /** Erstellt das SCORM-Paket, lädt es herunter und zeigt eine Bestätigung. */
  function exportiereScormPaket(opts) {
    return erstellePaketBlob(opts)
      .then(function (ergebnis) {
        ladeHerunter(ergebnis.blob, ergebnis.dateiname);
        zeigeHinweis(
          "Das SCORM-Paket wurde erstellt:\n" +
            ergebnis.dateiname +
            "\n\nLaden Sie die ZIP-Datei als Lernpaket in ByCS hoch.",
          "SCORM-Export",
        );
      })
      .catch(function (err) {
        console.error("SCORM-Export fehlgeschlagen:", err);
        zeigeHinweis(
          "Der SCORM-Export ist fehlgeschlagen:\n" +
            (err && err.message ? err.message : err),
          "SCORM-Export",
        );
      });
  }

  window.SCORMExport = {
    normalisiereFall: normalisiereFall,
    erstellePaketBlob: erstellePaketBlob,
    erstelleScormPaketBlob: erstelleScormPaketBlob,
    exportiereScormPaket: exportiereScormPaket,
    setzeFaelle: setzeFaelle,
  };
})();
