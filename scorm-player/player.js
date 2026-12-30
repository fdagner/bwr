(function () {
  "use strict";

  let DATA = window.SCORM_DATA || {};
  let maxVersuche = Math.max(1, Number(DATA.maxVersuche) || 3);
  let MAX_ZEILEN = 10;

  function normalisiereKonto(konto) {
    return String(konto || "")
      .trim()
      .toUpperCase();
  }

  function normalisierePosten(liste) {
    if (!Array.isArray(liste)) return [];
    return liste
      .map(function (p) {
        const alternativ = Array.isArray(p && p.alternativ)
          ? p.alternativ.map(normalisiereKonto).filter(Boolean)
          : [];
        const posten = {
          konto: normalisiereKonto(p && p.konto),
          betrag: round2(Number(p && p.betrag) || 0),
        };
        if (alternativ.length) posten.alternativ = alternativ;
        return posten;
      })
      .filter(function (p) {
        return p.konto.length > 0;
      });
  }

  function teilMaxPunkte(teil) {
    if (!teil) return 1;
    if (teil.typ === "wert") {
      return Math.max(1, Number(teil.punkte) || 1);
    }
    if (teil.typ === "lueckentext") {
      if (teil.optional) return 0;
      let punkte = (Array.isArray(teil.luecken) ? teil.luecken : []).reduce(
        function (sum, l) {
          return sum + (Number(l && l.punkte) || 1);
        },
        0,
      );
      return Math.max(1, punkte || Number(teil.punkte) || 1);
    }
    if (teil.typ === "tabelle") {
      if (teil.optional) return 0;
      let anzahl =
        Array.isArray(teil.schritte) && teil.schritte.length
          ? teil.schritte.length
          : Number(teil.punkte) || 1;
      return Math.max(1, anzahl);
    }
    if (teil.typ === "luecke") {
      let punkte = (Array.isArray(teil.luecken) ? teil.luecken : []).reduce(
        function (sum, l) {
          return sum + (Number(l && l.punkte) || 1);
        },
        0,
      );
      return Math.max(1, punkte || Number(teil.punkte) || 1);
    }
    if (Number.isFinite(Number(teil.punkte)) && Number(teil.punkte) > 0) {
      return Number(teil.punkte);
    }
    let anzahl =
      (Array.isArray(teil.soll) ? teil.soll.length : 0) +
      (Array.isArray(teil.haben) ? teil.haben.length : 0);
    return Math.max(1, anzahl);
  }

  function normalisiereTeil(teil) {
    if (!teil) return null;
    let beleg = normalisiereBeleg(teil.beleg);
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
      if (beleg) ergebnis.beleg = beleg;
      return ergebnis;
    }
    if (teil.typ === "tabelle") {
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
        zeilen: Array.isArray(teil.zeilen)
          ? teil.zeilen.map(function (z) {
              return {
                label: String((z && z.label) || ""),
                trenn: !!(z && z.trenn),
                zellen: Array.isArray(z && z.zellen)
                  ? z.zellen.map(function (c) {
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
                          zelle.id = String(c.id || "");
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
                          zelle.id = String(c.id || "");
                          if (akzeptiert.length) {
                            zelle.akzeptiert = akzeptiert;
                          }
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
                        zelle.id = String(c.id || "");
                      }
                      return zelle;
                    })
                  : [],
              };
            })
          : [],
        schritte: Array.isArray(teil.schritte)
          ? teil.schritte.map(function (s) {
              return {
                felder: Array.isArray(s && s.felder)
                  ? s.felder.map(String)
                  : [],
              };
            })
          : [],
        punkte: teil.optional ? 0 : Number(teil.punkte) || 1,
      };
      if (teil.optional) ergebnis.optional = true;
      if (teil.zusammenfassen) ergebnis.zusammenfassen = true;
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
      let ergebnis = {
        typ: "luecke",
        titel: String(teil.titel || ""),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        luecken: luecken,
        punkte: luecken.reduce(function (sum, l) {
          return sum + (Number(l.punkte) || 1);
        }, 0),
      };
      if (!ergebnis.punkte) ergebnis.punkte = 1;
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
      punkte: Math.max(1, soll.length + haben.length),
    };
    if (teil.zusammenfassen) ergebnis.zusammenfassen = true;
    if (beleg) ergebnis.beleg = beleg;
    return ergebnis;
  }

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
    let datei = String(beleg.datei || "").trim();
    if (!inhalt && !datei) return null;
    if (inhalt) {
      if (art === "png") {
        if (!/^data:image\//i.test(inhalt)) return null;
      } else if (art !== "text") {
        inhalt = bereinigeBelegMarkup(inhalt);
        if (!inhalt) return null;
      }
    }
    let titel =
      beleg.titel === undefined || beleg.titel === null
        ? "Beleg"
        : String(beleg.titel).trim();
    let ergebnis = {
      titel: titel,
      art: art,
      inhalt: inhalt,
    };
    if (datei) ergebnis.datei = datei;
    return ergebnis;
  }

  function normalisiereFall(fall) {
    if (!fall) return { text: "", teile: [], maxPunkte: 1 };
    let teile = [];
    if (Array.isArray(fall.teile) && fall.teile.length) {
      teile = fall.teile.map(normalisiereTeil).filter(Boolean);
    } else {
      let soll = normalisierePosten(fall.soll);
      let haben = normalisierePosten(fall.haben);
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
    let summe = teile.reduce(function (s, t) {
      return s + teilMaxPunkte(t);
    }, 0);
    let beleg = normalisiereBeleg(fall.beleg);
    let ergebnis = {
      text: String(fall.text || ""),
      teile: teile,
      maxPunkte: Math.max(1, summe),
    };
    if (beleg) ergebnis.beleg = beleg;
    if (fall.alleFelderPflicht) ergebnis.alleFelderPflicht = true;
    let loesungHtml = String(fall.loesungHtml || "").trim();
    if (loesungHtml) ergebnis.loesungHtml = loesungHtml;
    return ergebnis;
  }

  let faelle = (Array.isArray(DATA.faelle) ? DATA.faelle : []).map(
    normalisiereFall,
  );
  let konten = Array.isArray(DATA.konten)
    ? DATA.konten.map(function (k) {
        return String(k).trim();
      })
    : [];

  function fallMaxPunkte(fall) {
    if (!fall) return 1;
    if (Number.isFinite(Number(fall.maxPunkte)) && Number(fall.maxPunkte) > 0) {
      return Number(fall.maxPunkte);
    }
    let summe = (fall.teile || []).reduce(function (s, t) {
      return s + teilMaxPunkte(t);
    }, 0);
    return Math.max(1, summe);
  }

  let gesamtMax = faelle.reduce(function (s, f) {
    return s + fallMaxPunkte(f);
  }, 0);

  let state = {
    idx: 0,
    versuch: 1,
    ergebnisse: [],
    antworten: [],
    inputs: null,
    fertig: false,
    modus: "spielen",
  };
  let gesperrt = false;

  // -------------------------------------------------------------------------
  // SCORM 1.2 API
  // -------------------------------------------------------------------------
  let scorm = (function () {
    let api = null;
    let verbunden = false;
    let beendet = false;

    function findAPI(win) {
      let tries = 0;
      try {
        while (
          win &&
          !win.API &&
          win.parent &&
          win.parent !== win &&
          tries <= 10
        ) {
          tries++;
          win = win.parent;
        }
      } catch (e) {
        return null;
      }
      return win && win.API ? win.API : null;
    }

    function init() {
      try {
        api = findAPI(window);
        if (!api && window.opener) api = findAPI(window.opener);
        if (!api) return false;
        api.LMSInitialize("");
        verbunden = true;
        return true;
      } catch (e) {
        api = null;
        verbunden = false;
        return false;
      }
    }

    function get(key) {
      if (!api) return "";
      try {
        return String(api.LMSGetValue(key) || "");
      } catch (e) {
        return "";
      }
    }

    function set(key, value) {
      if (!api || beendet) return;
      try {
        api.LMSSetValue(key, String(value));
      } catch (e) {
        /* ignorieren */
      }
    }

    function commit() {
      if (!api || beendet) return;
      try {
        api.LMSCommit("");
      } catch (e) {
        /* ignorieren */
      }
    }

    function finish() {
      if (!api || beendet) return;
      try {
        api.LMSCommit("");
        api.LMSFinish("");
      } catch (e) {
        /* ignorieren */
      }
      beendet = true;
    }

    return {
      init: init,
      get: get,
      set: set,
      commit: commit,
      finish: finish,
      isConnected: function () {
        return verbunden;
      },
      updateScore: function (raw, max) {
        if (!api) return;
        set("cmi.core.score.min", "0");
        set("cmi.core.score.max", String(max));
        set("cmi.core.score.raw", String(raw));
        commit();
      },
      markCompleted: function () {
        if (!api) return;
        set("cmi.core.lesson_status", "completed");
        commit();
      },
    };
  })();

  // -------------------------------------------------------------------------
  // Hilfsfunktionen
  // -------------------------------------------------------------------------
  function formatEuro(value) {
    let n = Number(value);
    if (!Number.isFinite(n)) return "";
    return (
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + " €"
    );
  }

  function formatProzent(value) {
    let n = Number(value);
    if (!Number.isFinite(n)) return "";
    return (
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) + " %"
    );
  }

  function formatMenge(value, einheit) {
    let n = Number(value);
    if (!Number.isFinite(n)) return "";
    return (
      n.toLocaleString("de-DE", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) +
      " " +
      (einheit || "Stück")
    );
  }

  function formatWert(wert, art, einheit) {
    if (art === "prozent") return formatProzent(wert);
    if (art === "menge") return formatMenge(wert, einheit);
    return formatEuro(wert);
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function parseBetrag(str) {
    if (str === null || str === undefined) return null;
    let t = String(str)
      .trim()
      .replace(/\s/g, "")
      .replace(/[€%]/g, "")
      .replace(/[A-Za-zÄÖÜäöüß²³]+/g, "")
      .replace(/−/g, "-");
    if (!t) return null;
    let negativ = false;
    if (t.charAt(0) === "-") {
      negativ = true;
      t = t.slice(1);
    }
    if (!t) return null;
    if (t.indexOf(",") !== -1) {
      t = t.replace(/\./g, "").replace(",", ".");
    } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
      t = t.replace(/\./g, "");
    }
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    let n = Number(t);
    if (!Number.isFinite(n)) return null;
    if (negativ) n = -n;
    return round2(n);
  }

  function getPunkte() {
    return state.ergebnisse.reduce(function (s, n) {
      return s + (Number(n) || 0);
    }, 0);
  }

  // -------------------------------------------------------------------------
  // Auswertung
  // -------------------------------------------------------------------------
  function buchungsKontoPasst(posten, konto) {
    if (normalisiereKonto(posten && posten.konto) === konto) return true;
    return (
      Array.isArray(posten && posten.alternativ) &&
      posten.alternativ.some(function (alt) {
        return normalisiereKonto(alt) === konto;
      })
    );
  }

  function bewerteSeite(expected, rows) {
    expected = Array.isArray(expected) ? expected : [];
    let used = expected.map(function () {
      return false;
    });
    let status = rows.map(function () {
      return { cls: "" };
    });
    let treffer = 0;
    let kontenTreffer = 0;
    let extra = 0;

    // Zuerst exakte Treffer (Konto und Betrag) zuordnen.
    rows.forEach(function (row, i) {
      let konto = row.konto;
      let betrag = parseBetrag(row.betragRoh);
      if (!konto && !row.betragRoh) return;
      if (!konto) {
        status[i].cls = "betrag-bad";
        return;
      }

      let exactIdx = -1;
      for (let j = 0; j < expected.length; j++) {
        if (used[j]) continue;
        let expBetrag = round2(expected[j].betrag);
        if (
          buchungsKontoPasst(expected[j], konto) &&
          betrag !== null &&
          Math.abs(expBetrag - betrag) < 0.005
        ) {
          exactIdx = j;
          break;
        }
      }

      if (exactIdx >= 0) {
        used[exactIdx] = true;
        treffer++;
        kontenTreffer++;
        status[i].cls = "ok";
      }
    });

    // Danach restliche Konten prüfen: passendes Konto mit falschem Betrag
    // oder überzähliges/nicht notwendiges Konto.
    rows.forEach(function (row, i) {
      if (status[i].cls) return;
      let konto = row.konto;
      if (!konto && !row.betragRoh) return;
      if (!konto) {
        status[i].cls = "betrag-bad";
        return;
      }

      let kontoIdx = -1;
      for (let j = 0; j < expected.length; j++) {
        if (used[j]) continue;
        if (buchungsKontoPasst(expected[j], konto)) {
          kontoIdx = j;
          break;
        }
      }

      if (kontoIdx >= 0) {
        used[kontoIdx] = true;
        kontenTreffer++;
        status[i].cls = "konto-ok";
      } else {
        extra++;
        status[i].cls = "konto-bad";
      }
    });

    return {
      treffer: treffer,
      status: status,
      extra: extra,
      kontenTreffer: kontenTreffer,
      kontoAnzahl: expected.length,
      fehlend: expected
        .filter(function (_, j) {
          return !used[j];
        })
        .map(function (p) {
          return normalisiereKonto(p.konto);
        }),
    };
  }

  function kontenStimmen(ergebnis) {
    return (
      ergebnis.extra === 0 && ergebnis.kontenTreffer === ergebnis.kontoAnzahl
    );
  }

  function zeilenAusEingabe(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map(function (r) {
      if (Array.isArray(r)) {
        return {
          konto: normalisiereKonto(r[0]),
          betragRoh: String(r[1] === null || r[1] === undefined ? "" : r[1]).trim(),
        };
      }
      return {
        konto: normalisiereKonto(r && r.konto),
        betragRoh: String(
          r && r.betragRoh !== undefined ? r.betragRoh : r && r.betrag,
        ).trim(),
      };
    });
  }

  function zaehleFalscheSeite(rows, seiteRes, gegenRes) {
    let fehlend = Array.isArray(gegenRes.fehlend)
      ? gegenRes.fehlend.slice()
      : [];
    let anzahl = 0;
    rows.forEach(function (row, i) {
      let st = seiteRes.status[i];
      if (!st || st.cls !== "konto-bad") return;
      let idx = fehlend.indexOf(row.konto);
      if (idx !== -1) {
        fehlend.splice(idx, 1);
        anzahl++;
      }
    });
    return anzahl;
  }

  function bewerteBuchungTeil(teil, eingabe) {
    let sollExp = Array.isArray(teil.soll) ? teil.soll : [];
    let habenExp = Array.isArray(teil.haben) ? teil.haben : [];
    let max = teilMaxPunkte(teil);
    let sollRows = zeilenAusEingabe(eingabe && eingabe.soll);
    let habenRows = zeilenAusEingabe(eingabe && eingabe.haben);
    let sollRes = bewerteSeite(sollExp, sollRows);
    let habenRes = bewerteSeite(habenExp, habenRows);

    let alleBetraegeLeer = sollRows
      .concat(habenRows)
      .every(function (r) {
        return !r.betragRoh;
      });

    // Ein Konto, das auf der anderen Seite fehlt und stattdessen auf dieser
    // Seite gebucht wurde, ist kein zusätzliches Konto: Der fehlende Eintrag
    // auf der richtigen Seite kostet bereits den Punkt.
    let falscheSeite =
      zaehleFalscheSeite(sollRows, sollRes, habenRes) +
      zaehleFalscheSeite(habenRows, habenRes, sollRes);
    let extraKonten = Math.max(
      0,
      sollRes.extra + habenRes.extra - falscheSeite
    );
    let kontenRichtig =
      alleBetraegeLeer &&
      kontenStimmen(sollRes) &&
      kontenStimmen(habenRes);
    let exakt = sollRes.treffer + habenRes.treffer;
    let punkteBasis = kontenRichtig ? Math.min(1, max) : exakt;
    // Jedes zu viel oder nicht notwendig gebuchte Konto kostet einen Punkt.
    let punkte = Math.max(0, punkteBasis - extraKonten);

    return {
      typ: "buchungssatz",
      punkte: punkte,
      maxPunkte: max,
      geloest: punkte >= max && !kontenRichtig,
      kontenNur: kontenRichtig,
      extraKonten: extraKonten,
      sollStatus: sollRes.status,
      habenStatus: habenRes.status,
    };
  }

  function bewerteTkontoTeil(teil, eingabe) {
    function leseSeite(seite) {
      let roh = eingabe ? eingabe[seite] : null;
      if (roh && typeof roh === "object") {
        return {
          eintrag: String(roh.eintrag || "").trim(),
          betrag: String(roh.betrag || "").trim(),
        };
      }
      return {
        eintrag: "",
        betrag: roh === null || roh === undefined ? "" : String(roh).trim(),
      };
    }
    function normalisiereEintrag(wert) {
      return String(wert || "")
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, "")
        .replace(/\./g, "")
        .toUpperCase();
    }
    let soll = leseSeite("soll");
    let haben = leseSeite("haben");
    let sollWert = parseBetrag(soll.betrag);
    let habenWert = parseBetrag(haben.betrag);
    let loesung = round2(Number(teil && teil.betrag) || 0);
    let richtigeSeite = teil && teil.seite === "haben" ? "haben" : "soll";
    let erwarteterEintrag = normalisiereEintrag((teil && teil.eintrag) || "AB");
    let sollLeer = !soll.eintrag && !soll.betrag;
    let habenLeer = !haben.eintrag && !haben.betrag;
    let sollOk =
      richtigeSeite === "soll" &&
      habenLeer &&
      normalisiereEintrag(soll.eintrag) === erwarteterEintrag &&
      sollWert !== null &&
      Math.abs(sollWert - loesung) <= 0.005;
    let habenOk =
      richtigeSeite === "haben" &&
      sollLeer &&
      normalisiereEintrag(haben.eintrag) === erwarteterEintrag &&
      habenWert !== null &&
      Math.abs(habenWert - loesung) <= 0.005;
    let richtig = sollOk || habenOk;
    let max = teilMaxPunkte(teil);
    let felderStatus = {};
    if (soll.eintrag) felderStatus.sollEintrag = sollOk ? "ok" : "bad";
    if (soll.betrag) felderStatus.sollBetrag = sollOk ? "ok" : "bad";
    if (haben.eintrag) felderStatus.habenEintrag = habenOk ? "ok" : "bad";
    if (haben.betrag) felderStatus.habenBetrag = habenOk ? "ok" : "bad";
    if (sollOk) {
      felderStatus.sollEintrag = "ok";
      felderStatus.sollBetrag = "ok";
    }
    if (habenOk) {
      felderStatus.habenEintrag = "ok";
      felderStatus.habenBetrag = "ok";
    }
    return {
      typ: "tkonto",
      punkte: richtig ? max : 0,
      maxPunkte: max,
      geloest: richtig,
      kontenNur: false,
      felderStatus: felderStatus,
    };
  }

  function bewerteTabelleTeil(teil, eingabe) {
    if (teil && teil.optional) {
      return {
        typ: "tabelle",
        punkte: 0,
        maxPunkte: 0,
        geloest: true,
        kontenNur: false,
        felderStatus: {},
      };
    }
    let felder = eingabe && eingabe.felder ? eingabe.felder : {};
    let zellMap = {};
    (teil.zeilen || []).forEach(function (z) {
      (z.zellen || []).forEach(function (c) {
        if (c.id && !c.fest && !c.verweis) zellMap[c.id] = c;
      });
    });
    let schritte = Array.isArray(teil.schritte) ? teil.schritte : [];
    let max = Math.max(1, schritte.length || teilMaxPunkte(teil));
    let felderStatus = {};
    let punkte = 0;

    schritte.forEach(function (schritt) {
      let ok = true;
      (schritt.felder || []).forEach(function (feldId) {
        let zelle = zellMap[feldId];
        let roh =
          felder[feldId] === null || felder[feldId] === undefined
            ? ""
            : String(felder[feldId]).trim();
        let richtig = false;
        if (zelle && (zelle.art === "text" || zelle.art === "auswahl")) {
          let normalize = function (wert) {
            return String(wert === null || wert === undefined ? "" : wert)
              .replace(/\u00a0/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .toLocaleLowerCase("de-DE");
          };
          let antworten = Array.isArray(zelle.akzeptiert)
            ? zelle.akzeptiert
            : [zelle.wert];
          let eingabe = normalize(roh);
          richtig =
            eingabe.length > 0 &&
            antworten.some(function (antwort) {
              return normalize(antwort) === eingabe;
            });
        } else {
          let wert = parseBetrag(roh);
          if (zelle && wert !== null) {
            let loesung = round2(Number(zelle.wert) || 0);
            let toleranz = zelle.art === "prozent" ? 0.01 : 0.005;
            richtig = Math.abs(wert - loesung) <= toleranz;
          }
        }
        felderStatus[feldId] = richtig ? "ok" : "bad";
        if (!richtig) ok = false;
      });
      if (ok) punkte++;
    });

    return {
      typ: "tabelle",
      punkte: punkte,
      maxPunkte: max,
      geloest: punkte === max,
      kontenNur: false,
      felderStatus: felderStatus,
    };
  }

  function bewerteWertTeil(teil, eingabe) {
    let feldId = String((teil && teil.id) || "wert");
    let roh =
      eingabe && eingabe.wert !== undefined && eingabe.wert !== null
        ? String(eingabe.wert).trim()
        : "";
    let wert = parseBetrag(roh);
    let loesung = round2(Number(teil && teil.wert) || 0);
    let richtig =
      wert !== null && Math.abs(wert - loesung) <= 0.005;
    let max = teilMaxPunkte(teil);
    let felderStatus = {};
    felderStatus[feldId] = richtig ? "ok" : "bad";
    return {
      typ: "wert",
      punkte: richtig ? max : 0,
      maxPunkte: max,
      geloest: richtig,
      kontenNur: false,
      felderStatus: felderStatus,
    };
  }

  function bewerteAuswahlTeil(teil, eingabe) {
    let roh =
      eingabe && eingabe.wert !== undefined && eingabe.wert !== null
        ? String(eingabe.wert).trim()
        : "";
    let richtig =
      roh !== "" && Number(roh) === Number(teil && teil.richtig);
    let max = teilMaxPunkte(teil);
    return {
      typ: "auswahl",
      punkte: richtig ? max : 0,
      maxPunkte: max,
      geloest: richtig,
      kontenNur: false,
      felderStatus: { auswahl: richtig ? "ok" : "bad" },
    };
  }

  function bewerteLueckeTeil(teil, eingabe) {
    let antworten =
      eingabe && eingabe.luecken && typeof eingabe.luecken === "object"
        ? eingabe.luecken
        : {};
    let luecken = Array.isArray(teil && teil.luecken) ? teil.luecken : [];
    let punkte = 0;
    let felderStatus = {};
    luecken.forEach(function (l) {
      let gewaehlt = Array.isArray(antworten[l.id])
        ? antworten[l.id]
            .map(Number)
            .filter(function (n) {
              return Number.isInteger(n) && n >= 0 && n < l.optionen.length;
            })
        : [];
      gewaehlt = Array.from(new Set(gewaehlt)).sort(function (a, b) {
        return a - b;
      });
      let loesung = (Array.isArray(l.richtig) ? l.richtig : [])
        .map(Number)
        .sort(function (a, b) {
          return a - b;
        });
      let richtig =
        gewaehlt.length === loesung.length &&
        gewaehlt.every(function (v, i) {
          return v === loesung[i];
        });
      felderStatus[l.id] = richtig ? "ok" : "bad";
      if (richtig) punkte += Number(l.punkte) || 1;
    });
    let max = teilMaxPunkte(teil);
    return {
      typ: "luecke",
      punkte: punkte,
      maxPunkte: max,
      geloest: punkte === max,
      kontenNur: false,
      felderStatus: felderStatus,
    };
  }

  function bewerteLueckentextTeil(teil, eingabe) {
    if (teil && teil.optional) {
      return {
        typ: "lueckentext",
        punkte: 0,
        maxPunkte: 0,
        geloest: true,
        kontenNur: false,
        felderStatus: {},
      };
    }
    let antworten =
      eingabe && eingabe.luecken && typeof eingabe.luecken === "object"
        ? eingabe.luecken
        : {};
    let luecken = Array.isArray(teil && teil.luecken) ? teil.luecken : [];
    let punkte = 0;
    let felderStatus = {};
    luecken.forEach(function (l) {
      let antwort = antworten[l.id] === undefined ? "" : String(antworten[l.id]);
      let normalize = function (wert) {
        return String(wert === null || wert === undefined ? "" : wert)
          .replace(/\u00a0/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .toLocaleLowerCase("de-DE");
      };
      let richtig =
        antwort.trim().length > 0 &&
        normalize(antwort) === normalize(l.richtig);
      felderStatus[l.id] = richtig ? "ok" : "bad";
      if (richtig) punkte += Number(l.punkte) || 1;
    });
    let max = teilMaxPunkte(teil);
    return {
      typ: "lueckentext",
      punkte: punkte,
      maxPunkte: max,
      geloest: punkte === max,
      kontenNur: false,
      felderStatus: felderStatus,
    };
  }

  function bewerteFall(fall, eingaben) {
    let teile = Array.isArray(fall && fall.teile) ? fall.teile : [];
    let eingabeTeile =
      eingaben && Array.isArray(eingaben.teile) ? eingaben.teile : [];
    let ergebnisse = teile.map(function (teil, i) {
      let eingabe = eingabeTeile[i] || null;
      if (teil.typ === "wert") {
        return bewerteWertTeil(teil, eingabe);
      }
      if (teil.typ === "tabelle") {
        return bewerteTabelleTeil(teil, eingabe);
      }
      if (teil.typ === "tkonto") {
        return bewerteTkontoTeil(teil, eingabe);
      }
      if (teil.typ === "auswahl") {
        return bewerteAuswahlTeil(teil, eingabe);
      }
      if (teil.typ === "luecke") {
        return bewerteLueckeTeil(teil, eingabe);
      }
      if (teil.typ === "lueckentext") {
        return bewerteLueckentextTeil(teil, eingabe);
      }
      return bewerteBuchungTeil(teil, eingabe);
    });
    let punkte = ergebnisse.reduce(function (s, r) {
      return s + r.punkte;
    }, 0);
    let maxPunkte = ergebnisse.reduce(function (s, r) {
      return s + r.maxPunkte;
    }, 0);
    let geloest =
      ergebnisse.length > 0 &&
      ergebnisse.every(function (r) {
        return r.geloest;
      });
    let kontenNur =
      ergebnisse.length > 0 &&
      ergebnisse.every(function (r) {
        return r.kontenNur === true;
      });
    let extraKonten = ergebnisse.reduce(function (s, r) {
      return s + (Number(r.extraKonten) || 0);
    }, 0);
    return {
      punkte: punkte,
      maxPunkte: maxPunkte,
      geloest: geloest,
      kontenNur: kontenNur,
      extraKonten: extraKonten,
      teile: ergebnisse,
    };
  }

  function abzugHinweis(anzahl) {
    if (!anzahl) return "";
    return (
      " (" +
      anzahl +
      (anzahl === 1 ? " Punkt" : " Punkte") +
      " Abzug für " +
      (anzahl === 1
        ? "ein zu viel oder nicht notwendiges Konto – es könnte auch auf der falschen Seite gebucht sein"
        : "zu viele oder nicht notwendige Konten – sie könnten auch auf der falschen Seite gebucht sein") +
      ")"
    );
  }

  // -------------------------------------------------------------------------
  // Eingabe / Darstellung
  // -------------------------------------------------------------------------
  function filtereWertfeld(input) {
    if (!input) return;
    let art = input.dataset.art || "betrag";
    if (art === "text") return;
    let regex =
      art === "prozent"
        ? /[^0-9A-Za-zÄÖÜäöüß.,\s%-]/g
        : art === "menge"
          ? /[^0-9., -]/g
          : /[^0-9., €-]/g;
    let original = String(input.value || "");
    let bereinigt = original.replace(regex, "");
    if (bereinigt === original) return;
    let pos = null;
    try {
      pos = input.selectionStart;
    } catch (e) {
      /* ignorieren */
    }
    input.value = bereinigt;
    if (typeof pos === "number") {
      let neuPos = original.slice(0, pos).replace(regex, "").length;
      try {
        input.setSelectionRange(neuPos, neuPos);
      } catch (e) {
        /* ignorieren */
      }
    }
  }

  function formatiereWertfeld(input) {
    if (!input) return;
    let art = input.dataset.art || "betrag";
    if (art === "text") return;
    let roh = String(input.value || "").trim();
    if (!roh) return;
    let n = parseBetrag(roh);
    if (n !== null) {
      input.value =
        art === "prozent"
          ? formatProzent(n)
          : art === "menge"
            ? formatMenge(n, input.dataset.einheit)
            : formatEuro(n);
    }
  }

  function formatiereAlleWerte() {
    document
      .querySelectorAll("#buchung-form .betrag-input, #buchung-form .wert-input")
      .forEach(formatiereWertfeld);
  }

  function aktualisiereSpiegel(input) {
    let block = input.closest(".tabelle-block");
    if (!block) return;
    let id = input.dataset.feldId;
    block
      .querySelectorAll('.tab-mirror[data-verweis="' + id + '"]')
      .forEach(function (el) {
        el.textContent = input.value;
      });
  }

  function zeilenGesamt() {
    return document.querySelectorAll("#teile-container .buchung-row").length;
  }

  function updateAddButtons() {
    let voll = zeilenGesamt() >= MAX_ZEILEN;
    document.querySelectorAll(".btn-add-row").forEach(function (btn) {
      btn.disabled = voll || gesperrt;
      btn.title = voll ? "Maximal " + MAX_ZEILEN + " Zeilen erreicht" : "";
    });
  }

  function updateRemoveButtons(block, side) {
    let container = block.querySelector("." + side + "-zeilen");
    if (!container) return;
    let rows = Array.prototype.slice.call(
      container.querySelectorAll(".buchung-row"),
    );
    rows.forEach(function (row, i) {
      let btn = row.querySelector(".remove-row-btn");
      if (btn) btn.hidden = rows.length <= 1;
      let select = row.querySelector("select");
      let input = row.querySelector("input");
      let nr = i + 1;
      if (select) {
        select.setAttribute(
          "aria-label",
          (side === "soll" ? "Sollkonto" : "Habenkonto") + " Zeile " + nr,
        );
      }
      if (input) {
        input.setAttribute(
          "aria-label",
          (side === "soll" ? "Sollbetrag" : "Habenbetrag") + " Zeile " + nr,
        );
      }
    });
  }

  function appendZeile(block, side, vorhandeneWerte) {
    let container = block.querySelector("." + side + "-zeilen");
    if (!container) return null;
    let row = document.createElement("div");
    row.className = "buchung-row";
    row.dataset.side = side;

    let select = document.createElement("select");
    let placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Konto wählen";
    select.appendChild(placeholder);
    konten.forEach(function (konto) {
      let opt = document.createElement("option");
      opt.value = konto;
      opt.textContent = konto;
      select.appendChild(opt);
    });

    let input = document.createElement("input");
    input.type = "text";
    input.inputMode = "decimal";
    input.className = "betrag-input";
    input.dataset.art = "betrag";
    input.placeholder = "Betrag in €";
    input.maxLength = 24;

    if (Array.isArray(vorhandeneWerte)) {
      select.value = normalisiereKonto(vorhandeneWerte[0]);
      if (select.value !== normalisiereKonto(vorhandeneWerte[0])) {
        select.value = "";
      }
      input.value = String(vorhandeneWerte[1] || "");
    }

    let removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-row-btn";
    removeBtn.title = "Zeile entfernen";
    removeBtn.setAttribute("aria-label", "Zeile entfernen");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", function () {
      let alle = container.querySelectorAll(".buchung-row");
      if (alle.length <= 1) return;
      row.remove();
      updateRemoveButtons(block, side);
      updateAddButtons();
    });

    function clearRowState() {
      row.classList.remove("ok", "konto-ok", "konto-bad", "betrag-bad");
    }
    select.addEventListener("change", clearRowState);
    input.addEventListener("input", function () {
      filtereWertfeld(input);
      clearRowState();
    });
    input.addEventListener("blur", function () {
      formatiereWertfeld(input);
    });

    row.appendChild(select);
    row.appendChild(input);
    row.appendChild(removeBtn);
    container.appendChild(row);
    updateRemoveButtons(block, side);
    return row;
  }

  function renderZeilenInBlock(block, side, existingRows) {
    let container = block.querySelector("." + side + "-zeilen");
    if (!container) return;
    container.innerHTML = "";
    let zeilen =
      Array.isArray(existingRows) && existingRows.length > 0
        ? existingRows.slice(0, MAX_ZEILEN)
        : [["", ""]];
    zeilen.forEach(function (werte) {
      appendZeile(block, side, werte);
    });
    updateRemoveButtons(block, side);
  }

  function createWertTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block wert-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (titelZeigen && teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let wrap = document.createElement("div");
    wrap.className = "wert-eingabe";
    let feldId = String(teil.id || "wert");
    let inputId = "wert-input-" + ti;
    let label = document.createElement("label");
    label.htmlFor = inputId;
    label.textContent = teil.label || "Wert";
    let art =
      teil.art === "prozent"
        ? "prozent"
        : teil.art === "menge"
          ? "menge"
          : "betrag";
    let input = document.createElement("input");
    input.type = "text";
    input.id = inputId;
    input.inputMode = "decimal";
    input.className = "wert-input";
    input.dataset.art = art;
    input.dataset.feldId = feldId;
    if (teil.einheit) input.dataset.einheit = teil.einheit;
    input.placeholder =
      art === "prozent"
        ? "Wert in %"
        : art === "menge"
          ? "Menge" + (teil.einheit ? " in " + teil.einheit : "")
          : "Betrag in €";
    input.maxLength = 18;
    input.setAttribute(
      "aria-label",
      teil.ariaLabel ||
        (teil.label || "Wert") +
          (art === "prozent"
            ? " in Prozent"
            : art === "menge"
              ? " als Menge" + (teil.einheit ? " in " + teil.einheit : "")
              : " in Euro"),
    );
    if (gespeichert && gespeichert.wert !== undefined) {
      input.value = String(gespeichert.wert || "");
    }
    input.addEventListener("input", function () {
      filtereWertfeld(input);
      input.classList.remove("ok", "bad");
    });
    input.addEventListener("blur", function () {
      formatiereWertfeld(input);
    });
    wrap.appendChild(label);
    wrap.appendChild(input);
    block.appendChild(wrap);
    return block;
  }

  function createTkontoTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block tkonto-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let wrap = document.createElement("div");
    wrap.className = "tkonto-eingabe";

    let titel = document.createElement("div");
    titel.className = "tkonto-titel";
    titel.textContent = teil.konto || "T-Konto";
    wrap.appendChild(titel);

    let spalten = document.createElement("div");
    spalten.className = "tkonto-spalten";

    function baueSeite(seite, label) {
      let spalte = document.createElement("div");
      spalte.className = "tkonto-seite tkonto-" + seite;
      let beschriftung = document.createElement("label");
      beschriftung.className = "tkonto-seite-label";
      beschriftung.textContent = label;

      let felder = document.createElement("div");
      felder.className = "tkonto-felder";

      let eintrag = document.createElement("input");
      eintrag.type = "text";
      eintrag.inputMode = "text";
      eintrag.className = "wert-input tkonto-eintrag";
      eintrag.dataset.art = "text";
      eintrag.dataset.seite = seite;
      eintrag.dataset.feld = "eintrag";
      eintrag.dataset.statusKey = seite + "Eintrag";
      eintrag.placeholder = "Eintrag";
      eintrag.maxLength = 24;
      eintrag.setAttribute(
        "aria-label",
        (teil.konto || "T-Konto") + " " + label + " Eintrag",
      );

      let betrag = document.createElement("input");
      betrag.type = "text";
      betrag.inputMode = "decimal";
      betrag.className = "wert-input tkonto-betrag";
      betrag.dataset.art = "betrag";
      betrag.dataset.seite = seite;
      betrag.dataset.feld = "betrag";
      betrag.dataset.statusKey = seite + "Betrag";
      betrag.placeholder = "Betrag in \u20ac";
      betrag.maxLength = 18;
      betrag.setAttribute(
        "aria-label",
        (teil.konto || "T-Konto") + " " + label + " Betrag in Euro",
      );

      let gespeicherteSeite = gespeichert ? gespeichert[seite] : null;
      if (gespeicherteSeite && typeof gespeicherteSeite === "object") {
        eintrag.value = String(gespeicherteSeite.eintrag || "");
        betrag.value = String(gespeicherteSeite.betrag || "");
      } else if (
        gespeicherteSeite !== undefined &&
        gespeicherteSeite !== null
      ) {
        betrag.value = String(gespeicherteSeite || "");
      }

      function leereStatus() {
        wrap
          .querySelectorAll(".tkonto-eintrag, .tkonto-betrag")
          .forEach(function (feld) {
            feld.classList.remove("ok", "bad");
          });
      }
      eintrag.addEventListener("input", leereStatus);
      betrag.addEventListener("input", function () {
        filtereWertfeld(betrag);
        leereStatus();
      });
      betrag.addEventListener("blur", function () {
        formatiereWertfeld(betrag);
      });

      felder.appendChild(eintrag);
      felder.appendChild(betrag);
      spalte.appendChild(beschriftung);
      spalte.appendChild(felder);
      return spalte;
    }

    spalten.appendChild(baueSeite("soll", "Soll"));
    spalten.appendChild(baueSeite("haben", "Haben"));
    wrap.appendChild(spalten);
    block.appendChild(wrap);
    return block;
  }

  function createBuchungTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block buchung-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (titelZeigen && teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let grid = document.createElement("div");
    grid.className = "buchung-grid";
    let seiten = [
      { side: "soll", titel: "Soll" },
      { side: "haben", titel: "Haben" },
    ];
    let sollSeite;
    seiten.forEach(function (info, index) {
      if (index === 1) {
        let an = document.createElement("div");
        an.className = "an";
        an.textContent = "an";
        grid.appendChild(an);
      }
      let seite = document.createElement("div");
      seite.className = "seite";
      let h3 = document.createElement("h3");
      h3.textContent = info.titel;
      seite.appendChild(h3);
      let zeilen = document.createElement("div");
      zeilen.className = info.side + "-zeilen";
      seite.appendChild(zeilen);
      let addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-add-row";
      addBtn.textContent = "+ Zeile hinzufügen";
      addBtn.dataset.side = info.side;
      addBtn.addEventListener("click", function () {
        if (gesperrt || zeilenGesamt() >= MAX_ZEILEN) return;
        let row = appendZeile(block, info.side, null);
        updateAddButtons();
        if (row) {
          let select = row.querySelector("select");
          if (select) {
            try {
              select.focus();
            } catch (e) {
              /* ignorieren */
            }
          }
        }
      });
      seite.appendChild(addBtn);
      grid.appendChild(seite);
      if (info.side === "soll") sollSeite = seite;
    });
    block.appendChild(grid);

    let rowsSoll =
      gespeichert && Array.isArray(gespeichert.soll)
        ? gespeichert.soll
        : null;
    let rowsHaben =
      gespeichert && Array.isArray(gespeichert.haben)
        ? gespeichert.haben
        : null;
    renderZeilenInBlock(block, "soll", rowsSoll);
    renderZeilenInBlock(block, "haben", rowsHaben);
    return block;
  }

  function createTabelleTeil(teil, ti, gespeichert, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block tabelle-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let wrap = document.createElement("div");
    wrap.className = "tabelle-wrap";
    let table = document.createElement("table");
    table.className = "aufgabe-tabelle";
    let maxCols = Array.isArray(teil.spalten) ? teil.spalten.length : 0;
    (teil.zeilen || []).forEach(function (z) {
      if (Array.isArray(z.zellen)) {
        maxCols = Math.max(maxCols, z.zellen.length);
      }
    });
    if (maxCols < 1) maxCols = 1;

    if (Array.isArray(teil.spalten) && teil.spalten.length) {
      let thead = document.createElement("thead");
      let tr = document.createElement("tr");
      let thLeer = document.createElement("th");
      thLeer.className = "tab-label";
      thLeer.textContent = teil.labelSpalte || "";
      tr.appendChild(thLeer);
      for (let c = 0; c < maxCols; c++) {
        let th = document.createElement("th");
        th.className = "tab-kopf";
        th.textContent = teil.spalten[c] || "";
        tr.appendChild(th);
      }
      thead.appendChild(tr);
      table.appendChild(thead);
    }

    let tbody = document.createElement("tbody");
    (teil.zeilen || []).forEach(function (zeile) {
      let tr = document.createElement("tr");
      if (zeile.trenn) tr.className = "tab-trenn";
      let th = document.createElement("th");
      th.className = "tab-label";
      th.scope = "row";
      th.textContent = zeile.label || "";
      tr.appendChild(th);

      let zellen = Array.isArray(zeile.zellen) ? zeile.zellen : [];
      for (let ci = 0; ci < maxCols; ci++) {
        let zelle = zellen[ci];
        let td = document.createElement("td");
        td.className = "tab-zelle";
        if (!zelle || zelle.art === "leer") {
          td.className += " tab-leer";
        } else if (zelle.verweis) {
          let span = document.createElement("span");
          span.className = "tab-wert tab-mirror";
          span.dataset.verweis = zelle.verweis;
          let vorhandenerWert =
            gespeichert &&
            gespeichert.felder &&
            gespeichert.felder[zelle.verweis] !== undefined
              ? gespeichert.felder[zelle.verweis]
              : "";
          span.textContent = String(vorhandenerWert || "");
          td.appendChild(span);
        } else if (zelle.fest) {
          td.className += " tab-fest";
          td.textContent =
            zelle.art === "text" || zelle.art === "auswahl"
              ? String(zelle.wert === null || zelle.wert === undefined ? "" : zelle.wert)
              : formatWert(zelle.wert, zelle.art);
        } else if (zelle.art === "auswahl") {
          let select = document.createElement("select");
          select.className = "tab-select";
          select.dataset.feldId = zelle.id;
          select.dataset.art = "auswahl";
          select.setAttribute(
            "aria-label",
            (zeile.label || "Wert") + " Auswahl",
          );
          let platzhalter = document.createElement("option");
          platzhalter.value = "";
          platzhalter.textContent = "– bitte wählen –";
          select.appendChild(platzhalter);
          (zelle.optionen || []).forEach(function (option) {
            let opt = document.createElement("option");
            opt.value = String(option);
            opt.textContent = String(option);
            select.appendChild(opt);
          });
          if (
            gespeichert &&
            gespeichert.felder &&
            gespeichert.felder[zelle.id] !== undefined
          ) {
            select.value = String(gespeichert.felder[zelle.id] || "");
          }
          select.addEventListener("change", function () {
            select.classList.remove("ok", "bad");
          });
          td.appendChild(select);
        } else {
          let istText = zelle.art === "text";
          let input = document.createElement("input");
          input.type = "text";
          input.inputMode = istText ? "text" : "decimal";
          input.className = "wert-input";
          input.dataset.art = zelle.art || "betrag";
          input.dataset.feldId = zelle.id;
          if (zelle.einheit) input.dataset.einheit = zelle.einheit;
          input.placeholder = istText
            ? "Antwort"
            : zelle.art === "prozent"
              ? "%"
              : zelle.art === "menge"
                ? "Menge"
                : "Betrag";
          input.maxLength = istText ? 80 : 18;
          input.setAttribute(
            "aria-label",
            (zeile.label || "Wert") +
              " " +
              (istText
                ? "Antwort"
                : zelle.art === "prozent"
                  ? "Prozent"
                  : zelle.art === "menge"
                    ? "Menge in " + (zelle.einheit || "Stück")
                    : "Betrag"),
          );
          if (
            gespeichert &&
            gespeichert.felder &&
            gespeichert.felder[zelle.id] !== undefined
          ) {
            input.value = String(gespeichert.felder[zelle.id] || "");
          }
          input.addEventListener("input", function () {
            if (!istText) filtereWertfeld(input);
            input.classList.remove("ok", "bad");
            if (!istText) aktualisiereSpiegel(input);
          });
          input.addEventListener("blur", function () {
            if (!istText) {
              formatiereWertfeld(input);
              aktualisiereSpiegel(input);
            }
          });
          td.appendChild(input);
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    block.appendChild(wrap);
    return block;
  }

  function createAuswahlTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block auswahl-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (titelZeigen && teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let wrap = document.createElement("div");
    wrap.className = "auswahl-eingabe";
    let label = document.createElement("label");
    label.htmlFor = "auswahl-select-" + ti;
    label.textContent = teil.label || "Auswahl";
    let select = document.createElement("select");
    select.id = "auswahl-select-" + ti;
    select.className = "auswahl-select";
    let platzhalter = document.createElement("option");
    platzhalter.value = "";
    platzhalter.textContent = "— bitte wählen —";
    select.appendChild(platzhalter);
    (teil.optionen || []).forEach(function (option, index) {
      let opt = document.createElement("option");
      opt.value = String(index);
      opt.textContent = option;
      select.appendChild(opt);
    });
    if (gespeichert && gespeichert.wert !== undefined) {
      select.value = String(gespeichert.wert || "");
    }
    select.addEventListener("change", function () {
      select.classList.remove("ok", "bad");
    });
    wrap.appendChild(label);
    wrap.appendChild(select);
    block.appendChild(wrap);
    return block;
  }

  function createLueckeTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix) {
    let block = document.createElement("div");
    block.className = "teil-block luecke-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }
    if (teil.text) {
      let text = document.createElement("p");
      text.className = "teil-text";
      text.textContent = teil.text;
      block.appendChild(text);
    }

    let gespeicherteLuecken =
      gespeichert &&
      gespeichert.luecken &&
      typeof gespeichert.luecken === "object"
        ? gespeichert.luecken
        : {};
    (teil.luecken || []).forEach(function (l, li) {
      let gap = document.createElement("div");
      gap.className = "luecke-gap";
      gap.dataset.lueckeId = l.id;
      let label = document.createElement("div");
      label.className = "luecke-gap-label";
      label.textContent = l.label || "Lücke";
      gap.appendChild(label);
      let optionen = document.createElement("div");
      optionen.className = "luecke-optionen";
      let gewaehlt = Array.isArray(gespeicherteLuecken[l.id])
        ? gespeicherteLuecken[l.id].map(String)
        : [];
      (l.optionen || []).forEach(function (option, oi) {
        let optionLabel = document.createElement("label");
        optionLabel.className = "luecke-option-label";
        let input = document.createElement("input");
        input.type = l.mehrfach ? "checkbox" : "radio";
        input.className = "luecke-option";
        input.dataset.lueckeId = l.id;
        input.dataset.optionIndex = String(oi);
        if (!l.mehrfach) input.name = "luecke-" + ti + "-" + li;
        if (gewaehlt.indexOf(String(oi)) !== -1) input.checked = true;
        input.addEventListener("change", function () {
          gap.classList.remove("ok", "bad");
          if (!l.mehrfach) return;
          let istKeines = /^keines davon$/i.test(option);
          if (istKeines && input.checked) {
            optionen
              .querySelectorAll("input.luecke-option")
              .forEach(function (other) {
                if (other !== input) other.checked = false;
              });
          } else if (input.checked) {
            optionen
              .querySelectorAll("input.luecke-option")
              .forEach(function (other) {
                if (
                  other !== input &&
                  /^keines davon$/i.test(
                    l.optionen[Number(other.dataset.optionIndex)] || "",
                  )
                ) {
                  other.checked = false;
                }
              });
          }
        });
        optionLabel.appendChild(input);
        optionLabel.appendChild(document.createTextNode(option));
        optionen.appendChild(optionLabel);
      });
      gap.appendChild(optionen);
      block.appendChild(gap);
    });
    return block;
  }

  function createLueckentextTeil(
    teil,
    ti,
    gespeichert,
    titelZeigen,
    gruppePrefix,
  ) {
    let block = document.createElement("div");
    block.className = "teil-block lueckentext-block";
    block.dataset.teilIndex = String(ti);

    let kopfText = "";
    if (gruppePrefix) kopfText += gruppePrefix + " ";
    if (titelZeigen && teil.titel) kopfText += teil.titel;
    if (kopfText.trim()) {
      let titel = document.createElement("div");
      titel.className = "teil-titel";
      titel.textContent = kopfText.trim();
      block.appendChild(titel);
    }
    if (teil.beleg) {
      let belegBlock = erstelleBelegBlock(teil.beleg, "teil-beleg");
      if (belegBlock) block.appendChild(belegBlock);
    }

    let gespeicherteLuecken =
      gespeichert &&
      gespeichert.luecken &&
      typeof gespeichert.luecken === "object"
        ? gespeichert.luecken
        : {};
    let luecken = Array.isArray(teil.luecken) ? teil.luecken : [];
    let satz = document.createElement("p");
    satz.className = "lueckentext-satz";
    let text = String(teil.text || "");
    let teile = text.split(/\{(\d+)\}/);
    teile.forEach(function (stueck, index) {
      if (index % 2 === 0) {
        if (stueck) satz.appendChild(document.createTextNode(stueck));
        return;
      }
      let li = Number(stueck);
      let l = luecken[li];
      if (!l) {
        satz.appendChild(document.createTextNode("{" + stueck + "}"));
        return;
      }
      let select = document.createElement("select");
      select.className = "lueckentext-select";
      select.dataset.lueckeId = l.id;
      select.setAttribute("aria-label", "Lücke " + (li + 1));
      let platzhalter = document.createElement("option");
      platzhalter.value = "";
      platzhalter.textContent = "– bitte wählen –";
      select.appendChild(platzhalter);
      (l.optionen || []).forEach(function (option) {
        let opt = document.createElement("option");
        opt.value = String(option);
        opt.textContent = String(option);
        select.appendChild(opt);
      });
      if (gespeicherteLuecken[l.id] !== undefined) {
        select.value = String(gespeicherteLuecken[l.id] || "");
      }
      select.addEventListener("change", function () {
        select.classList.remove("ok", "bad");
      });
      satz.appendChild(select);
    });
    block.appendChild(satz);
    return block;
  }

  function renderTeile(fall, vorhandene) {
    let container = document.getElementById("teile-container");
    if (!container) return;
    container.innerHTML = "";
    let vorhandeneTeile =
      vorhandene && Array.isArray(vorhandene.teile)
        ? vorhandene.teile
        : null;
    let titelZeigen = (fall.teile || []).length > 1;
    let letzteGruppe = "";
    (fall.teile || []).forEach(function (teil, ti) {
      let gruppePrefix = "";
      if (teil.gruppe && teil.gruppe !== letzteGruppe) {
        gruppePrefix = teil.gruppe;
        letzteGruppe = teil.gruppe;
      }
      let gespeichert = vorhandeneTeile ? vorhandeneTeile[ti] : null;
      let block =
        teil.typ === "tabelle"
          ? createTabelleTeil(teil, ti, gespeichert, gruppePrefix)
          : teil.typ === "auswahl"
            ? createAuswahlTeil(
                teil,
                ti,
                gespeichert,
                titelZeigen,
                gruppePrefix,
              )
            : teil.typ === "luecke"
              ? createLueckeTeil(
                  teil,
                  ti,
                  gespeichert,
                  titelZeigen,
                  gruppePrefix,
                )
              : teil.typ === "lueckentext"
                ? createLueckentextTeil(
                    teil,
                    ti,
                    gespeichert,
                    titelZeigen,
                    gruppePrefix,
                  )
                : teil.typ === "wert"
                  ? createWertTeil(teil, ti, gespeichert, titelZeigen, gruppePrefix)
                  : teil.typ === "tkonto"
                    ? createTkontoTeil(
                        teil,
                        ti,
                        gespeichert,
                        titelZeigen,
                        gruppePrefix,
                      )
                  : createBuchungTeil(
                      teil,
                      ti,
                      gespeichert,
                      titelZeigen,
                      gruppePrefix,
                    );
      if (teil.zusammenfassen) block.classList.add("zusammengefasst");
      container.appendChild(block);
    });
    updateAddButtons();
  }

  function liesEingaben() {
    let container = document.getElementById("teile-container");
    let teile = [];
    if (!container) return { teile: teile };
    container.querySelectorAll(".teil-block").forEach(function (block) {
      if (block.classList.contains("wert-block")) {
        let inp = block.querySelector("input.wert-input");
        teile.push({
          typ: "wert",
          wert: inp ? String(inp.value || "").trim() : "",
        });
      } else if (block.classList.contains("tabelle-block")) {
        let felder = {};
        block
          .querySelectorAll("input.wert-input, select.tab-select")
          .forEach(function (feld) {
            felder[feld.dataset.feldId] = String(feld.value || "").trim();
          });
        teile.push({ typ: "tabelle", felder: felder });
      } else if (block.classList.contains("tkonto-block")) {
        function leseSeite(seite) {
          let eintrag = block.querySelector(
            '.tkonto-eintrag[data-seite="' + seite + '"]',
          );
          let betrag = block.querySelector(
            '.tkonto-betrag[data-seite="' + seite + '"]',
          );
          return {
            eintrag: eintrag ? String(eintrag.value || "").trim() : "",
            betrag: betrag ? String(betrag.value || "").trim() : "",
          };
        }
        teile.push({
          typ: "tkonto",
          soll: leseSeite("soll"),
          haben: leseSeite("haben"),
        });
      } else if (block.classList.contains("auswahl-block")) {
        let select = block.querySelector("select.auswahl-select");
        teile.push({
          typ: "auswahl",
          wert: select ? String(select.value || "").trim() : "",
        });
      } else if (block.classList.contains("luecke-block")) {
        let luecken = {};
        block.querySelectorAll(".luecke-gap").forEach(function (gap) {
          let id = gap.dataset.lueckeId;
          let gewaehlt = [];
          gap
            .querySelectorAll("input.luecke-option:checked")
            .forEach(function (inp) {
              let nr = Number(inp.dataset.optionIndex);
              if (Number.isInteger(nr)) gewaehlt.push(nr);
            });
          gewaehlt = Array.from(new Set(gewaehlt)).sort(function (a, b) {
            return a - b;
          });
          luecken[id] = gewaehlt;
        });
        teile.push({ typ: "luecke", luecken: luecken });
      } else if (block.classList.contains("lueckentext-block")) {
        let luecken = {};
        block
          .querySelectorAll("select.lueckentext-select")
          .forEach(function (select) {
            luecken[select.dataset.lueckeId] = String(select.value || "").trim();
          });
        teile.push({ typ: "lueckentext", luecken: luecken });
      } else {
        function lese(side) {
          return Array.prototype.slice
            .call(block.querySelectorAll("." + side + "-zeilen .buchung-row"))
            .map(function (row) {
              return [
                normalisiereKonto(row.querySelector("select").value),
                String(row.querySelector("input").value || "").trim(),
              ];
            });
        }
        teile.push({
          typ: "buchungssatz",
          soll: lese("soll"),
          haben: lese("haben"),
        });
      }
    });
    return { teile: teile };
  }

  function komprimiereEingaben(eingaben) {
    let teile = Array.isArray(eingaben && eingaben.teile)
      ? eingaben.teile
      : [];
    return {
      teile: teile.map(function (t) {
        if (t.typ === "wert") {
          return { typ: "wert", wert: String(t.wert || "").trim() };
        }
        if (t.typ === "tabelle") {
          return { typ: "tabelle", felder: Object.assign({}, t.felder || {}) };
        }
        if (t.typ === "auswahl") {
          return { typ: "auswahl", wert: String(t.wert || "").trim() };
        }
        if (t.typ === "luecke") {
          let luecken = {};
          let quelle = t.luecken && typeof t.luecken === "object" ? t.luecken : {};
          Object.keys(quelle).forEach(function (id) {
            let werte = Array.isArray(quelle[id]) ? quelle[id] : [];
            luecken[id] = Array.from(
              new Set(
                werte
                  .map(Number)
                  .filter(function (n) {
                    return Number.isInteger(n);
                  }),
              ),
            ).sort(function (a, b) {
              return a - b;
            });
          });
          return { typ: "luecke", luecken: luecken };
        }
        function filtere(rows) {
          return (Array.isArray(rows) ? rows : [])
            .filter(function (r) {
              return r && (r[0] || r[1]);
            })
            .map(function (r) {
              return [r[0], r[1]];
            });
        }
        return {
          typ: "buchungssatz",
          soll: filtere(t.soll),
          haben: filtere(t.haben),
        };
      }),
    };
  }

  function normalisiereGespeicherteEingaben(fall, gespeichert) {
    if (!gespeichert) return null;
    if (Array.isArray(gespeichert.teile)) return gespeichert;
    if (Array.isArray(gespeichert.soll) || Array.isArray(gespeichert.haben)) {
      return {
        teile: [
          {
            typ: "buchungssatz",
            soll: Array.isArray(gespeichert.soll) ? gespeichert.soll : [],
            haben: Array.isArray(gespeichert.haben) ? gespeichert.haben : [],
          },
        ],
      };
    }
    return null;
  }

  function captureAktuelleEingaben() {
    if (state.fertig) return;
    let container = document.getElementById("teile-container");
    if (!container) return;
    formatiereAlleWerte();
    state.inputs = liesEingaben();
  }

  function setRowStatus(block, side, statuses) {
    let rows = Array.prototype.slice.call(
      block.querySelectorAll("." + side + "-zeilen .buchung-row"),
    );
    rows.forEach(function (row, i) {
      row.classList.remove("ok", "konto-ok", "konto-bad", "betrag-bad");
      let cls = statuses[i] && statuses[i].cls;
      if (cls) row.classList.add(cls);
    });
  }

  function applyStatuses(auswertung) {
    let blocks = document.querySelectorAll("#teile-container .teil-block");
    (auswertung.teile || []).forEach(function (res, ti) {
      let block = blocks[ti];
      if (!block) return;
      if (res.typ === "buchungssatz") {
        setRowStatus(block, "soll", res.sollStatus || []);
        setRowStatus(block, "haben", res.habenStatus || []);
      } else if (res.typ === "auswahl") {
        let select = block.querySelector("select.auswahl-select");
        if (select) {
          select.classList.remove("ok", "bad");
          select.classList.add(res.geloest ? "ok" : "bad");
        }
      } else if (res.typ === "luecke") {
        block.querySelectorAll(".luecke-gap").forEach(function (gap) {
          gap.classList.remove("ok", "bad");
          let st = res.felderStatus && res.felderStatus[gap.dataset.lueckeId];
          if (st) gap.classList.add(st);
        });
      } else if (res.typ === "lueckentext") {
        block
          .querySelectorAll("select.lueckentext-select")
          .forEach(function (select) {
            select.classList.remove("ok", "bad");
            let st =
              res.felderStatus && res.felderStatus[select.dataset.lueckeId];
            if (st) select.classList.add(st);
          });
      } else if (res.typ === "tkonto") {
        block
          .querySelectorAll(".tkonto-eintrag, .tkonto-betrag")
          .forEach(function (feld) {
            feld.classList.remove("ok", "bad");
            let st =
              res.felderStatus && res.felderStatus[feld.dataset.statusKey];
            if (st) feld.classList.add(st);
          });
      } else {
        block
          .querySelectorAll("input.wert-input, select.tab-select")
          .forEach(function (feld) {
            feld.classList.remove("ok", "bad");
            let st =
              res.felderStatus && res.felderStatus[feld.dataset.feldId];
            if (st) feld.classList.add(st);
          });
      }
    });
  }

  function updateVersuchHinweis() {
    let el = document.getElementById("versuch-hinweis");
    if (!el) return;
    let rest = maxVersuche - state.versuch;
    if (rest <= 0) {
      el.textContent =
        "Versuch " +
        state.versuch +
        " von " +
        maxVersuche +
        " – dieser letzte Versuch zählt.";
    } else {
      el.textContent =
        "Versuch " +
        state.versuch +
        " von " +
        maxVersuche +
        " – der letzte Versuch zählt.";
    }
  }

  function updateFortschritt() {
    let n = faelle.length;
    let el = document.getElementById("fortschritt-text");
    let bar = document.getElementById("fortschritt-bar");
    if (el) {
      el.textContent =
        "Aufgabe " +
        Math.min(state.idx + 1, Math.max(1, n)) +
        " von " +
        n +
        " · " +
        getPunkte() +
        " / " +
        gesamtMax +
        " Punkte";
    }
    if (bar) {
      let pct = n > 0 ? Math.round((state.ergebnisse.length / n) * 100) : 0;
      bar.style.width = Math.min(100, pct) + "%";
    }
  }

  function zeigeLoesung(fall) {
    let box = document.getElementById("loesung");
    if (!box) return;
    box.innerHTML = "";
    let title = document.createElement("strong");
    title.textContent = "Auflösung";
    box.appendChild(title);
    if (fall.loesungHtml) {
      let zusatz = document.createElement("div");
      zusatz.className = "fall-loesung-zusatz";
      zusatz.innerHTML = fall.loesungHtml;
      box.appendChild(zusatz);
    }
    let titelZeigen = (fall.teile || []).length > 1;
    let letzteGruppe = "";

    (fall.teile || []).forEach(function (teil) {
      let gruppePrefix = "";
      if (teil.gruppe && teil.gruppe !== letzteGruppe) {
        gruppePrefix = teil.gruppe;
        letzteGruppe = teil.gruppe;
      }
      let kopfText = "";
      if (
        (titelZeigen || teil.typ === "tabelle") &&
        teil.titel
      ) {
        if (gruppePrefix) kopfText += gruppePrefix + " ";
        kopfText += teil.titel;
      } else if (gruppePrefix) {
        kopfText = gruppePrefix;
      }
      if (kopfText.trim()) {
        let teilTitel = document.createElement("div");
        teilTitel.className = "loesung-teil-titel";
        teilTitel.textContent = kopfText.trim();
        box.appendChild(teilTitel);
      }
      if (teil.typ === "buchungssatz") {
        let soll = Array.isArray(teil.soll) ? teil.soll : [];
        let haben = Array.isArray(teil.haben) ? teil.haben : [];
        let zeilen = Math.max(soll.length, haben.length);
        let table = document.createElement("table");
        table.className = "loesung-tabelle";
        let tbody = document.createElement("tbody");
        for (let i = 0; i < zeilen; i++) {
          let tr = document.createElement("tr");
          let tdSollKonto = document.createElement("td");
          let tdSollBetrag = document.createElement("td");
          let tdAn = document.createElement("td");
          let tdHabenKonto = document.createElement("td");
          let tdHabenBetrag = document.createElement("td");
          tdSollBetrag.className = "betrag";
          tdHabenBetrag.className = "betrag";
          if (soll[i]) {
            tdSollKonto.textContent = normalisiereKonto(soll[i].konto);
            tdSollBetrag.textContent = formatEuro(soll[i].betrag);
          }
          if (haben[i]) {
            tdHabenKonto.textContent = normalisiereKonto(haben[i].konto);
            tdHabenBetrag.textContent = formatEuro(haben[i].betrag);
          }
          if (i === 0) tdAn.textContent = "an";
          tr.appendChild(tdSollKonto);
          tr.appendChild(tdSollBetrag);
          tr.appendChild(tdAn);
          tr.appendChild(tdHabenKonto);
          tr.appendChild(tdHabenBetrag);
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        box.appendChild(table);
      } else if (teil.typ === "tabelle") {
        let loesungsMap = {};
        (teil.zeilen || []).forEach(function (z) {
          (z.zellen || []).forEach(function (c) {
            if (c.id && !c.fest && !c.verweis) loesungsMap[c.id] = c.wert;
          });
        });
        let maxCols = Array.isArray(teil.spalten) ? teil.spalten.length : 0;
        (teil.zeilen || []).forEach(function (z) {
          if (Array.isArray(z.zellen)) {
            maxCols = Math.max(maxCols, z.zellen.length);
          }
        });
        if (maxCols < 1) maxCols = 1;
        let wrap = document.createElement("div");
        wrap.className = "tabelle-wrap";
        let table = document.createElement("table");
        table.className = "aufgabe-tabelle loesung-tabelle-tab";
        if (Array.isArray(teil.spalten) && teil.spalten.length) {
          let thead = document.createElement("thead");
          let trH = document.createElement("tr");
          let thLeer = document.createElement("th");
          thLeer.className = "tab-label";
          thLeer.textContent = teil.labelSpalte || "";
          trH.appendChild(thLeer);
          for (let c = 0; c < maxCols; c++) {
            let th = document.createElement("th");
            th.className = "tab-kopf";
            th.textContent = teil.spalten[c] || "";
            trH.appendChild(th);
          }
          thead.appendChild(trH);
          table.appendChild(thead);
        }
        let tbody = document.createElement("tbody");
        (teil.zeilen || []).forEach(function (zeile) {
          let tr = document.createElement("tr");
          if (zeile.trenn) tr.className = "tab-trenn";
          let th = document.createElement("th");
          th.className = "tab-label";
          th.scope = "row";
          th.textContent = zeile.label || "";
          tr.appendChild(th);
          let zellen = Array.isArray(zeile.zellen) ? zeile.zellen : [];
          for (let ci = 0; ci < maxCols; ci++) {
            let zelle = zellen[ci];
            let td = document.createElement("td");
            td.className = "tab-zelle";
            if (!zelle || zelle.art === "leer") {
              td.className += " tab-leer";
            } else {
              let wert;
              if (zelle.verweis) {
                wert = loesungsMap[zelle.verweis];
              } else {
                wert = zelle.wert;
              }
              td.textContent =
                zelle.art === "text" || zelle.art === "auswahl"
                  ? String(wert === null || wert === undefined ? "" : wert)
                  : formatWert(wert, zelle.art || "betrag", zelle.einheit);
              if (!zelle.fest && !zelle.verweis) {
                td.className += " tab-loesung";
              }
            }
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        box.appendChild(wrap);
      } else if (teil.typ === "auswahl") {
        let option =
          (teil.optionen || [])[Number(teil.richtig)] !== undefined
            ? teil.optionen[Number(teil.richtig)]
            : "";
        let wertBox = document.createElement("div");
        wertBox.className = "loesung-wert";
        wertBox.textContent = option;
        box.appendChild(wertBox);
      } else if (teil.typ === "luecke") {
        let wrap = document.createElement("div");
        wrap.className = "loesung-luecke";
        (teil.luecken || []).forEach(function (l) {
          let zeile = document.createElement("div");
          zeile.className = "loesung-luecke-zeile";
          let label = document.createElement("strong");
          label.textContent = (l.label || "Lücke") + ": ";
          let wert = document.createElement("span");
          let richtige = (Array.isArray(l.richtig) ? l.richtig : [])
            .map(function (i) {
              return l.optionen[Number(i)];
            })
            .filter(function (w) {
              return w !== undefined;
            });
          wert.textContent = richtige.join(", ") || "–";
          zeile.appendChild(label);
          zeile.appendChild(wert);
          wrap.appendChild(zeile);
        });
        box.appendChild(wrap);
      } else if (teil.typ === "lueckentext") {
        let luecken = Array.isArray(teil.luecken) ? teil.luecken : [];
        let wertBox = document.createElement("div");
        wertBox.className = "loesung-wert loesung-lueckentext";
        wertBox.textContent = String(teil.text || "").replace(
          /\{(\d+)\}/g,
          function (treffer, index) {
            let l = luecken[Number(index)];
            return l ? l.richtig : treffer;
          },
        );
        box.appendChild(wertBox);
      } else if (teil.typ === "tkonto") {
        let wertBox = document.createElement("div");
        wertBox.className = "loesung-wert loesung-tkonto";
        wertBox.textContent =
          (teil.konto || "T-Konto") +
          ": " +
          (teil.eintrag || "AB") +
          " " +
          formatEuro(teil.betrag) +
          " im " +
          (teil.seite === "haben" ? "Haben" : "Soll");
        box.appendChild(wertBox);
      } else if (teil.typ === "wert") {
        let wertBox = document.createElement("div");
        wertBox.className = "loesung-wert";
        wertBox.textContent = formatWert(
          teil.wert,
          teil.art || "betrag",
          teil.einheit,
        );
        box.appendChild(wertBox);
      }
    });
    box.hidden = false;
  }

  function showFeedback(text, type) {
    let box = document.getElementById("feedback");
    if (!box) return;
    box.className = "feedback " + (type || "");
    box.textContent = text;
    box.hidden = false;
  }

  function lockControls() {
    gesperrt = true;
    document
      .querySelectorAll(
        "#buchung-form select, #buchung-form input, #buchung-form .btn-add-row, #buchung-form .remove-row-btn",
      )
      .forEach(function (el) {
        if (el.type === "submit" || el.type === "button") {
          if (
            el.id !== "pruefen-btn" &&
            el.id !== "weiter-btn" &&
            el.id !== "zurueck-btn" &&
            el.id !== "uebersicht-btn"
          ) {
            el.disabled = true;
          }
        } else {
          el.disabled = true;
        }
      });
  }

  function zeigeReviewStatus(fall, vorhandene) {
    let auswertung = bewerteFall(fall, vorhandene || { teile: [] });
    applyStatuses(auswertung);
    let gespeichertePunkte = Number(state.ergebnisse[state.idx]) || 0;
    let max = fallMaxPunkte(fall);
    if (gespeichertePunkte === max) {
      showFeedback(
        "✓ Alles richtig! " +
          gespeichertePunkte +
          " von " +
          max +
          " Punkten.",
        "ok",
      );
    } else if (auswertung.kontenNur) {
      showFeedback(
        "🔶 Die Konten sind richtig, aber die Beträge fehlen noch. Dafür gibt es " +
          gespeichertePunkte +
          (gespeichertePunkte === 1 ? " Punkt." : " Punkte."),
        "warn",
      );
    } else {
      showFeedback(
        "❌ Noch nicht vollständig richtig: " +
          gespeichertePunkte +
          " von " +
          max +
          " Punkten." +
          abzugHinweis(auswertung.extraKonten),
        gespeichertePunkte > 0 ? "warn" : "fehler",
      );
    }
    zeigeLoesung(fall);
    lockControls();
    let hinweis = document.getElementById("versuch-hinweis");
    if (hinweis)
      hinweis.textContent = "Abgeschlossene Aufgabe – nur Ansicht.";
  }

  // -------------------------------------------------------------------------
  // Ablauf
  // -------------------------------------------------------------------------
  function fuelltBeleg(host, beleg) {
    if (beleg.titel) {
      let titel = document.createElement("div");
      titel.className = "fall-beleg-titel";
      titel.textContent = beleg.titel;
      host.appendChild(titel);
    }
    let rahmen = document.createElement("div");
    rahmen.className = "fall-beleg-rahmen";
    host.appendChild(rahmen);
    if (beleg.datei) {
      let img = document.createElement("img");
      img.src = beleg.datei;
      img.alt = "Beleg";
      img.style.width = "100%";
      img.style.maxWidth = "100%";
      img.style.height = "auto";
      img.style.display = "block";
      rahmen.appendChild(img);
      return;
    }
    if (beleg.art === "png") {
      let img = document.createElement("img");
      img.src = beleg.inhalt;
      img.alt = "Beleg";
      rahmen.appendChild(img);
      return;
    }
    if (beleg.art === "text") {
      let pre = document.createElement("pre");
      pre.className = "fall-beleg-text";
      pre.textContent = beleg.inhalt;
      rahmen.appendChild(pre);
      return;
    }
    let ziel = rahmen;
    if (rahmen.attachShadow) {
      ziel = rahmen.attachShadow({ mode: "open" });
    }
    let style = document.createElement("style");
    style.textContent =
      ":host{display:block;font-family:Arial,Helvetica,sans-serif;color:#222;line-height:1.35;}" +
      "*{box-sizing:border-box;}" +
      ".fall-beleg-inhalt{width:100%;max-width:100%;}" +
      ".fall-beleg-inhalt>*{width:100% !important;max-width:100% !important;}" +
      ".fall-beleg-inhalt>svg,.fall-beleg-inhalt>img{display:block;height:auto !important;}" +
      "svg{display:block;max-width:100%;height:auto;}" +
      "img{max-width:100%;height:auto;}" +
      "table{border-collapse:collapse;}" +
      "pre{white-space:pre-wrap;font-family:inherit;margin:0;}";
    ziel.appendChild(style);
    let inhalt = document.createElement("div");
    inhalt.className = "fall-beleg-inhalt";
    inhalt.innerHTML = beleg.inhalt;
    ziel.appendChild(inhalt);
  }

  function erstelleBelegBlock(beleg, zusatzKlasse) {
    if (!beleg || (!beleg.inhalt && !beleg.datei)) return null;
    let host = document.createElement("div");
    host.className = "fall-beleg" + (zusatzKlasse ? " " + zusatzKlasse : "");
    fuelltBeleg(host, beleg);
    return host;
  }

  function renderBeleg(beleg) {
    let host = document.getElementById("fall-beleg");
    if (!host) return;
    host.innerHTML = "";
    host.hidden = true;
    if (!beleg || (!beleg.inhalt && !beleg.datei)) return;
    host.hidden = false;
    fuelltBeleg(host, beleg);
  }

  function renderFall() {
    let fall = faelle[state.idx];
    if (!fall) {
      zeigeEnde();
      return;
    }
    let istReview = state.modus === "review";
    gesperrt = istReview;

    document.getElementById("aufgabe-ansicht").hidden = false;
    document.getElementById("ende-ansicht").hidden = true;

    let fallNr = document.getElementById("fall-nr");
    if (fallNr) {
      fallNr.textContent =
        "Aufgabe " + (state.idx + 1) + " von " + faelle.length;
    }
    let hatBeleg = !!(fall.beleg && (fall.beleg.inhalt || fall.beleg.datei));
    let fallText = document.getElementById("fall-text");
    if (fallText) {
      fallText.textContent = fall.text || "";
      fallText.hidden = !fall.text;
    }
    renderBeleg(hatBeleg ? fall.beleg : null);

    let kopf = document.querySelector(".buchung-titel");
    if (kopf) {
      kopf.textContent =
        fall.teile.length === 1 && fall.teile[0].typ === "buchungssatz"
          ? "Buchungssatz"
          : "Aufgabe";
    }

    let vorhandene;
    if (istReview) {
      vorhandene = normalisiereGespeicherteEingaben(
        fall,
        Array.isArray(state.antworten) ? state.antworten[state.idx] : null,
      );
    } else {
      vorhandene = normalisiereGespeicherteEingaben(fall, state.inputs);
    }
    renderTeile(fall, vorhandene);

    let feedback = document.getElementById("feedback");
    if (feedback) {
      feedback.hidden = true;
      feedback.textContent = "";
      feedback.className = "feedback";
    }
    let loesung = document.getElementById("loesung");
    if (loesung) {
      loesung.hidden = true;
      loesung.innerHTML = "";
    }

    let pruefenBtn = document.getElementById("pruefen-btn");
    let weiterBtn = document.getElementById("weiter-btn");
    let zurueckBtn = document.getElementById("zurueck-btn");
    let uebersichtBtn = document.getElementById("uebersicht-btn");
    if (pruefenBtn) {
      pruefenBtn.hidden = istReview;
      pruefenBtn.disabled = false;
      pruefenBtn.textContent = "Prüfen";
    }
    if (weiterBtn) {
      weiterBtn.hidden = !istReview;
      weiterBtn.disabled = istReview && state.idx >= faelle.length - 1;
      weiterBtn.textContent = istReview
        ? "Weiter →"
        : state.idx === faelle.length - 1
          ? "Ergebnis anzeigen"
          : "Weiter";
    }
    if (zurueckBtn) {
      zurueckBtn.hidden = !istReview;
      zurueckBtn.disabled = state.idx <= 0;
      zurueckBtn.textContent = "← Zurück";
    }
    if (uebersichtBtn) {
      uebersichtBtn.hidden = !istReview;
      uebersichtBtn.disabled = false;
      uebersichtBtn.textContent = "Zur Übersicht";
    }

    if (istReview) {
      zeigeReviewStatus(fall, vorhandene);
    } else {
      updateVersuchHinweis();
    }
    updateFortschritt();

    let ersteEingabe = document.querySelector(
      "#teile-container select, #teile-container input",
    );
    if (ersteEingabe && !istReview && !state.inputs) {
      try {
        ersteEingabe.focus();
      } catch (e) {
        /* ignorieren */
      }
    }
  }

  function pruefen() {
    if (gesperrt) return;
    let fall = faelle[state.idx];
    if (!fall) return;

    if (fall.alleFelderPflicht) {
      let felder = document.querySelectorAll(
        "#teile-container input, #teile-container select",
      );
      let leer = Array.prototype.some.call(felder, function (feld) {
        return String(feld.value || "").trim() === "";
      });
      if (leer) {
        showFeedback("Bitte zuerst alle Lücken ausfüllen.", "warn");
        return;
      }
    }

    formatiereAlleWerte();
    let eingaben = liesEingaben();
    let auswertung = bewerteFall(fall, eingaben);
    applyStatuses(auswertung);

    let versuch = state.versuch;
    let letzter = versuch >= maxVersuche;
    let geloest = auswertung.geloest;
    state.inputs = eingaben;

    if (geloest) {
      showFeedback(
        "✓ Alles richtig! " +
          auswertung.punkte +
          " von " +
          auswertung.maxPunkte +
          " Punkten.",
        "ok",
      );
    } else if (auswertung.kontenNur) {
      showFeedback(
        "🔶 Die Konten sind richtig, aber die Beträge fehlen noch. Dafür gibt es " +
          auswertung.punkte +
          (auswertung.punkte === 1 ? " Punkt." : " Punkte.") +
          (letzter ? " Das war der letzte Versuch." : ""),
        "warn",
      );
    } else {
      showFeedback(
        "❌ Noch nicht vollständig richtig: " +
          auswertung.punkte +
          " von " +
          auswertung.maxPunkte +
          " Punkten." +
          abzugHinweis(auswertung.extraKonten) +
          (letzter
            ? " Das war der letzte Versuch – dieser Stand zählt."
            : " Du hast noch " +
              (maxVersuche - versuch) +
              (maxVersuche - versuch === 1 ? " Versuch." : " Versuche.")),
        auswertung.punkte > 0 ? "warn" : "fehler",
      );
    }

    if (geloest || letzter) {
      state.ergebnisse[state.idx] = auswertung.punkte;
      state.antworten[state.idx] = komprimiereEingaben(eingaben);
      zeigeLoesung(fall);
      lockControls();
      let pruefenBtn = document.getElementById("pruefen-btn");
      if (pruefenBtn) {
        pruefenBtn.disabled = true;
        pruefenBtn.hidden = true;
      }
      let weiterBtn = document.getElementById("weiter-btn");
      if (weiterBtn) {
        weiterBtn.hidden = false;
        weiterBtn.textContent =
          state.idx === faelle.length - 1 ? "Ergebnis anzeigen" : "Weiter";
      }
      scorm.updateScore(getPunkte(), gesamtMax);
      updateFortschritt();
      saveState();
    } else {
      state.versuch++;
      updateVersuchHinweis();
      saveState();
    }
  }

  function naechsterFall() {
    if (!gesperrt) return;
    state.idx++;
    state.versuch = 1;
    state.inputs = null;
    gesperrt = false;

    if (state.idx >= faelle.length) {
      state.fertig = true;
      updateFortschritt();
      saveState();
      zeigeEnde();
      return;
    }
    renderFall();
    saveState();
  }

  function oeffneDurchblaettern(startIdx) {
    state.modus = "review";
    state.fertig = true;
    state.idx = Math.max(
      0,
      Math.min(faelle.length - 1, Number(startIdx) || 0),
    );
    gesperrt = false;
    renderFall();
    try {
      window.scrollTo(0, 0);
    } catch (e) {
      /* ignorieren */
    }
  }

  function vorherigerReviewFall() {
    if (state.modus !== "review" || state.idx <= 0) return;
    state.idx--;
    renderFall();
    try {
      window.scrollTo(0, 0);
    } catch (e) {
      /* ignorieren */
    }
  }

  function naechsterReviewFall() {
    if (state.modus !== "review" || state.idx >= faelle.length - 1) return;
    state.idx++;
    renderFall();
    try {
      window.scrollTo(0, 0);
    } catch (e) {
      /* ignorieren */
    }
  }

  function zeigeEnde() {
    state.fertig = true;
    state.modus = "spielen";
    document.getElementById("aufgabe-ansicht").hidden = true;
    document.getElementById("ende-ansicht").hidden = false;

    let punkte = getPunkte();
    let text = document.getElementById("ergebnis-text");
    if (text) {
      text.textContent =
        "Du hast " +
        punkte +
        " von " +
        gesamtMax +
        " Punkten erreicht (" +
        (gesamtMax > 0 ? Math.round((punkte / gesamtMax) * 100) : 0) +
        " %).";
    }

    let liste = document.getElementById("ergebnis-liste");
    if (liste) {
      liste.innerHTML = "";
      faelle.forEach(function (fall, i) {
        let max = fallMaxPunkte(fall);
        let p = Number(state.ergebnisse[i]) || 0;
        let row = document.createElement("div");
        row.className = "ergebnis-zeile";
        let link = document.createElement("a");
        link.href = "#";
        link.className = "ergebnis-link";
        link.textContent = "Aufgabe " + (i + 1);
        link.addEventListener("click", function (e) {
          e.preventDefault();
          oeffneDurchblaettern(i);
        });
        let wert = document.createElement("span");
        wert.textContent =
          p + " von " + max + " Punkten " + (p === max ? "✓" : "");
        row.appendChild(link);
        row.appendChild(wert);
        liste.appendChild(row);
      });
    }

    updateFortschritt();
    scorm.updateScore(punkte, gesamtMax);
    scorm.markCompleted();
    saveState(true);
    scorm.finish();
    updateScormStatus();
  }

  function saveState(commit) {
    if (commit === undefined) commit = true;
    let obj = {
      v: 1,
      i: state.idx,
      a: state.versuch,
      e: state.ergebnisse.map(function (n) {
        return Number(n) || 0;
      }),
      r: state.antworten || [],
      d: state.fertig ? 1 : 0,
      x: state.inputs || null,
    };
    try {
      scorm.set("cmi.suspend_data", JSON.stringify(obj));
      if (commit) scorm.commit();
    } catch (e) {
      /* ignorieren */
    }
  }

  function restoreState() {
    let raw = scorm.get("cmi.suspend_data");
    if (!raw) return false;
    try {
      let obj = JSON.parse(raw);
      if (!obj || obj.v !== 1) return false;
      if (!Number.isInteger(obj.i) || obj.i < 0 || obj.i > faelle.length) {
        return false;
      }
      state.idx = obj.i;
      state.versuch = Math.min(
        maxVersuche,
        Math.max(1, Number(obj.a) || 1),
      );
      state.ergebnisse = Array.isArray(obj.e)
        ? obj.e.map(function (n) {
            return Number(n) || 0;
          })
        : [];
      state.antworten = Array.isArray(obj.r) ? obj.r : [];
      state.fertig = !!obj.d || state.idx >= faelle.length;
      state.inputs = obj.x && typeof obj.x === "object" ? obj.x : null;
      return true;
    } catch (e) {
      return false;
    }
  }

  function updateScormStatus() {
    let el = document.getElementById("scorm-status");
    if (!el) return;
    el.textContent = scorm.isConnected()
      ? "SCORM 1.2 verbunden – die Punkte werden an die Lernplattform übergeben. Erstellt mit meinbwr.de!"
      : "Vorschaumodus – keine SCORM-Anbindung gefunden (Punkte werden nicht gespeichert). Erstellt mit meinbwr.de!";
  }

  function aktualisiereVollbildBtn() {
    let btn = document.getElementById("vollbild-btn");
    if (!btn) return;
    let aktiv = !!(
      document.fullscreenElement || document.webkitFullscreenElement
    );
    btn.textContent = aktiv ? "⛶ Vollbild beenden" : "⛶ Vollbild";
    btn.setAttribute("aria-pressed", aktiv ? "true" : "false");
  }

  function initVollbild() {
    let btn = document.getElementById("vollbild-btn");
    if (!btn) return;
    let root = document.documentElement;
    let anfordern = root.requestFullscreen || root.webkitRequestFullscreen;
    let beenden = document.exitFullscreen || document.webkitExitFullscreen;
    if (!anfordern) {
      btn.hidden = true;
      return;
    }
    function blockiert() {
      btn.textContent = "⛶ Vollbild blockiert";
      btn.title =
        "Vollbild wird von der Lernplattform blockiert – ggf. in ByCS die Anzeige „Neues Fenster“ wählen.";
    }
    btn.addEventListener("click", function () {
      let aktiv = !!(
        document.fullscreenElement || document.webkitFullscreenElement
      );
      if (aktiv) {
        if (beenden) {
          try {
            beenden.call(document);
          } catch (e) {
            /* ignorieren */
          }
        }
        return;
      }
      try {
        let result = anfordern.call(root);
        if (result && typeof result.catch === "function") {
          result.catch(blockiert);
        }
      } catch (e) {
        blockiert();
      }
    });
    document.addEventListener("fullscreenchange", aktualisiereVollbildBtn);
    document.addEventListener(
      "webkitfullscreenchange",
      aktualisiereVollbildBtn,
    );
    aktualisiereVollbildBtn();
  }

  // -------------------------------------------------------------------------
  // Initialisierung
  // -------------------------------------------------------------------------
  function init() {
    const paketTitel = DATA.titel || "Aufgabe";
    let titelEl = document.getElementById("titel");
    if (titelEl) titelEl.textContent = paketTitel;
    try {
      document.title = paketTitel;
    } catch (e) {}
    let unterEl = document.getElementById("untertitel");
    if (unterEl) {
      unterEl.textContent =
        faelle.length +
        (faelle.length === 1 ? " Aufgabe" : " Aufgaben") +
        " · max. " +
        maxVersuche +
        " Versuche pro Aufgabe";
    }

    let verbunden = scorm.init();
    if (verbunden) {
      let status = scorm.get("cmi.core.lesson_status");
      if (!status || status === "not attempted") {
        scorm.set("cmi.core.lesson_status", "incomplete");
      }
      scorm.set("cmi.core.score.min", "0");
      scorm.set("cmi.core.score.max", String(gesamtMax));
      if (!restoreState()) {
        scorm.set("cmi.core.score.raw", "0");
      }
      scorm.commit();
    }
    updateScormStatus();

    let form = document.getElementById("buchung-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        pruefen();
      });
    }
    initVollbild();

    let weiterBtn = document.getElementById("weiter-btn");
    if (weiterBtn) {
      weiterBtn.addEventListener("click", function () {
        if (state.modus === "review") {
          naechsterReviewFall();
        } else {
          naechsterFall();
        }
      });
    }
    let zurueckBtn = document.getElementById("zurueck-btn");
    if (zurueckBtn) {
      zurueckBtn.addEventListener("click", vorherigerReviewFall);
    }
    let uebersichtBtn = document.getElementById("uebersicht-btn");
    if (uebersichtBtn) {
      uebersichtBtn.addEventListener("click", zeigeEnde);
    }
    let durchblaetternBtn = document.getElementById("durchblaettern-btn");
    if (durchblaetternBtn) {
      durchblaetternBtn.addEventListener("click", function () {
        oeffneDurchblaettern(0);
      });
    }

    function handlePageExit() {
      if (state.fertig) return;
      captureAktuelleEingaben();
      saveState();
      scorm.finish();
    }
    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    const ladeAnsicht = document.getElementById("lade-ansicht");
    if (ladeAnsicht) ladeAnsicht.hidden = true;

    if (faelle.length === 0) {
      let app = document.getElementById("app");
      if (app) {
        app.innerHTML =
          '<div class="karte"><p>Keine Aufgaben im Paket vorhanden.</p></div>';
      }
      return;
    }

    if (state.fertig) {
      zeigeEnde();
    } else {
      renderFall();
      updateScormStatus();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
