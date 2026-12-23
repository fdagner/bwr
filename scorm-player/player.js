(function () {
  "use strict";

  let DATA = window.SCORM_DATA || {};
  let faelle = Array.isArray(DATA.faelle) ? DATA.faelle : [];
  let konten = Array.isArray(DATA.konten) ? DATA.konten : [];
  let maxVersuche = Math.max(1, Number(DATA.maxVersuche) || 3);
  let MAX_ZEILEN = 10;

  function fallMaxPunkte(fall) {
    if (!fall) return 1;
    if (Number.isFinite(Number(fall.maxPunkte)) && Number(fall.maxPunkte) > 0) {
      return Number(fall.maxPunkte);
    }
    let anzahl =
      (Array.isArray(fall.soll) ? fall.soll.length : 0) +
      (Array.isArray(fall.haben) ? fall.haben.length : 0);
    return Math.max(1, anzahl);
  }

  let gesamtMax = faelle.reduce(function (s, f) {
    return s + fallMaxPunkte(f);
  }, 0);

  let state = {
    idx: 0,
    versuch: 1,
    ergebnisse: [],
    inputs: null,
    fertig: false,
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

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function parseBetrag(str) {
    if (str === null || str === undefined) return null;
    let t = String(str)
      .trim()
      .replace(/\s/g, "")
      .replace(/€/g, "");
    if (!t) return null;
    if (t.indexOf(",") !== -1) {
      t = t.replace(/\./g, "").replace(",", ".");
    } else if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(t)) {
      t = t.replace(/\./g, "");
    }
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    let n = Number(t);
    return Number.isFinite(n) ? round2(n) : null;
  }

  function normalisiereKonto(konto) {
    return String(konto || "")
      .trim()
      .toUpperCase();
  }

  function getPunkte() {
    return state.ergebnisse.reduce(function (s, n) {
      return s + (Number(n) || 0);
    }, 0);
  }

  // -------------------------------------------------------------------------
  // Auswertung
  // -------------------------------------------------------------------------
  function bewerteSeite(expected, rows) {
    expected = Array.isArray(expected) ? expected : [];
    let used = expected.map(function () {
      return false;
    });
    let status = rows.map(function () {
      return { cls: "" };
    });
    let treffer = 0;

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
        let expKonto = normalisiereKonto(expected[j].konto);
        let expBetrag = round2(expected[j].betrag);
        if (
          expKonto === konto &&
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
        status[i].cls = "ok";
        return;
      }

      let kontoPasst = expected.some(function (e) {
        return normalisiereKonto(e.konto) === konto;
      });
      status[i].cls = kontoPasst ? "konto-ok" : "konto-bad";
    });

    return { treffer: treffer, status: status };
  }

  function kontenStimmen(expected, rows) {
    expected = Array.isArray(expected) ? expected : [];
    let expectedKonten = expected.map(function (e) {
      return normalisiereKonto(e.konto);
    });
    let usedRows = rows.map(function () {
      return false;
    });

    for (let i = 0; i < expectedKonten.length; i++) {
      let idx = -1;
      for (let j = 0; j < rows.length; j++) {
        if (!usedRows[j] && rows[j].konto === expectedKonten[i]) {
          idx = j;
          break;
        }
      }
      if (idx < 0) return false;
      usedRows[idx] = true;
    }

    for (let k = 0; k < rows.length; k++) {
      if (!rows[k].konto) continue;
      if (expectedKonten.indexOf(rows[k].konto) === -1) return false;
    }
    return true;
  }

  function bewerteFall(fall, eingaben) {
    let sollExp = Array.isArray(fall.soll) ? fall.soll : [];
    let habenExp = Array.isArray(fall.haben) ? fall.haben : [];
    let max = fallMaxPunkte(fall);
    let sollRes = bewerteSeite(sollExp, eingaben.soll);
    let habenRes = bewerteSeite(habenExp, eingaben.haben);

    let alleBetraegeLeer = eingaben.soll
      .concat(eingaben.haben)
      .every(function (r) {
        return !r.betragRoh;
      });

    let kontenRichtig =
      alleBetraegeLeer &&
      kontenStimmen(sollExp, eingaben.soll) &&
      kontenStimmen(habenExp, eingaben.haben);

    let exakt = sollRes.treffer + habenRes.treffer;
    let punkte = kontenRichtig ? Math.min(1, max) : exakt;

    return {
      punkte: punkte,
      maxPunkte: max,
      geloest: exakt === max && !kontenRichtig,
      kontenNur: kontenRichtig,
      sollStatus: sollRes.status,
      habenStatus: habenRes.status,
    };
  }

  // -------------------------------------------------------------------------
  // Eingabe / Darstellung
  // -------------------------------------------------------------------------
  function leseSeite(side) {
    let rows = Array.prototype.slice.call(
      document.querySelectorAll("#" + side + "-zeilen .buchung-row"),
    );
    return rows.map(function (row) {
      return {
        konto: normalisiereKonto(row.querySelector("select").value),
        betragRoh: String(row.querySelector("input").value || "").trim(),
        row: row,
      };
    });
  }

  function liesEingaben() {
    return { soll: leseSeite("soll"), haben: leseSeite("haben") };
  }

  function serialisiereEingaben(eingaben) {
    function mapSide(rows) {
      return rows.map(function (r) {
        return [r.konto, r.betragRoh];
      });
    }
    return { soll: mapSide(eingaben.soll), haben: mapSide(eingaben.haben) };
  }

  function filtereBetragsfeld(input) {
    if (!input) return;
    let original = String(input.value || "");
    let bereinigt = original.replace(/[^0-9., €]/g, "");
    if (bereinigt === original) return;
    let pos = null;
    try {
      pos = input.selectionStart;
    } catch (e) {
      /* ignorieren */
    }
    input.value = bereinigt;
    if (typeof pos === "number") {
      let neuPos = original
        .slice(0, pos)
        .replace(/[^0-9., €]/g, "").length;
      try {
        input.setSelectionRange(neuPos, neuPos);
      } catch (e) {
        /* ignorieren */
      }
    }
  }

  function formatiereBetragsfeld(input) {
    if (!input) return;
    let roh = String(input.value || "").trim();
    if (!roh) return;
    let n = parseBetrag(roh);
    if (n !== null) input.value = formatEuro(n);
  }

  function formatiereAlleBetraege() {
    document
      .querySelectorAll("#buchung-form .betrag-input")
      .forEach(formatiereBetragsfeld);
  }

  function captureAktuelleEingaben() {
    if (state.fertig) return;
    if (!document.getElementById("soll-zeilen")) return;
    formatiereAlleBetraege();
    let eingaben = liesEingaben();
    state.inputs = serialisiereEingaben(eingaben);
  }

  function zeilenGesamt() {
    return document.querySelectorAll(
      "#soll-zeilen .buchung-row, #haben-zeilen .buchung-row",
    ).length;
  }

  function updateAddButtons() {
    let voll = zeilenGesamt() >= MAX_ZEILEN;
    document.querySelectorAll(".btn-add-row").forEach(function (btn) {
      btn.disabled = voll || gesperrt;
      btn.title = voll ? "Maximal " + MAX_ZEILEN + " Zeilen erreicht" : "";
    });
  }

  function updateRemoveButtons(side) {
    let container = document.getElementById(side + "-zeilen");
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

  function appendZeile(side, container, vorhandeneWerte) {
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
      updateRemoveButtons(side);
      updateAddButtons();
    });

    function clearRowState() {
      row.classList.remove("ok", "konto-ok", "konto-bad", "betrag-bad");
    }
    select.addEventListener("change", clearRowState);
    input.addEventListener("input", function () {
      filtereBetragsfeld(input);
      clearRowState();
    });
    input.addEventListener("blur", function () {
      formatiereBetragsfeld(input);
    });

    row.appendChild(select);
    row.appendChild(input);
    row.appendChild(removeBtn);
    container.appendChild(row);
    updateRemoveButtons(side);
    return row;
  }

  function renderZeilen(side, existingRows) {
    let container = document.getElementById(side + "-zeilen");
    if (!container) return;
    container.innerHTML = "";
    let zeilen =
      Array.isArray(existingRows) && existingRows.length > 0
        ? existingRows.slice(0, MAX_ZEILEN)
        : [["", ""]];
    zeilen.forEach(function (werte) {
      appendZeile(side, container, werte);
    });
    updateRemoveButtons(side);
  }

  function setRowStatus(side, statuses) {
    let rows = Array.prototype.slice.call(
      document.querySelectorAll("#" + side + "-zeilen .buchung-row"),
    );
    rows.forEach(function (row, i) {
      row.classList.remove("ok", "konto-ok", "konto-bad", "betrag-bad");
      let cls = statuses[i] && statuses[i].cls;
      if (cls) row.classList.add(cls);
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
        "Fall " +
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

    let soll = Array.isArray(fall.soll) ? fall.soll : [];
    let haben = Array.isArray(fall.haben) ? fall.haben : [];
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
    box.hidden = false;
  }

  function showFeedback(htmlOrText, type) {
    let box = document.getElementById("feedback");
    if (!box) return;
    box.className = "feedback " + (type || "");
    box.textContent = htmlOrText;
    box.hidden = false;
  }

  // -------------------------------------------------------------------------
  // Ablauf
  // -------------------------------------------------------------------------
  function renderFall() {
    let fall = faelle[state.idx];
    if (!fall) {
      zeigeEnde();
      return;
    }
    gesperrt = false;

    document.getElementById("aufgabe-ansicht").hidden = false;
    document.getElementById("ende-ansicht").hidden = true;

    let fallNr = document.getElementById("fall-nr");
    if (fallNr) {
      fallNr.textContent =
        "Fall " + (state.idx + 1) + " von " + faelle.length;
    }
    let fallText = document.getElementById("fall-text");
    if (fallText) fallText.textContent = fall.text || "";

    document.querySelectorAll(".btn-add-row").forEach(function (btn) {
      btn.disabled = false;
    });

    let vorhandene = state.inputs || null;
    renderZeilen(
      "soll",
      vorhandene && Array.isArray(vorhandene.soll) ? vorhandene.soll : null,
    );
    renderZeilen(
      "haben",
      vorhandene && Array.isArray(vorhandene.haben) ? vorhandene.haben : null,
    );
    updateAddButtons();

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
    if (pruefenBtn) {
      pruefenBtn.hidden = false;
      pruefenBtn.disabled = false;
      pruefenBtn.textContent = "Prüfen";
    }
    if (weiterBtn) {
      weiterBtn.hidden = true;
      weiterBtn.disabled = false;
      weiterBtn.textContent =
        state.idx === faelle.length - 1 ? "Ergebnis anzeigen" : "Weiter";
    }

    updateVersuchHinweis();
    updateFortschritt();

    let ersteSelect = document.querySelector(
      "#soll-zeilen select, #haben-zeilen select",
    );
    if (ersteSelect && !state.inputs) {
      try {
        ersteSelect.focus();
      } catch (e) {
        /* ignorieren */
      }
    }
  }

  function lockControls() {
    gesperrt = true;
    document
      .querySelectorAll(
        "#buchung-form select, #buchung-form input, #buchung-form .btn-add-row, #buchung-form .remove-row-btn",
      )
      .forEach(function (el) {
        el.disabled = true;
      });
  }

  function pruefen() {
    if (gesperrt) return;
    let fall = faelle[state.idx];
    if (!fall) return;

    formatiereAlleBetraege();
    let eingaben = liesEingaben();
    let auswertung = bewerteFall(fall, eingaben);

    setRowStatus("soll", auswertung.sollStatus);
    setRowStatus("haben", auswertung.habenStatus);

    let versuch = state.versuch;
    let letzter = versuch >= maxVersuche;
    let geloest = auswertung.geloest;
    state.inputs = serialisiereEingaben(eingaben);

    if (geloest) {
      showFeedback(
        "✅ Alles richtig! " +
          auswertung.punkte +
          " von " +
          auswertung.maxPunkte +
          " Punkten.",
        "ok",
      );
    } else if (auswertung.kontenNur) {
      showFeedback(
        "🔶 Die Konten sind richtig, aber die Beträge fehlen noch. Dafür gibt es 1 Punkt." +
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

  function zeigeEnde() {
    state.fertig = true;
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
        let label = document.createElement("span");
        label.textContent = "Fall " + (i + 1);
        let wert = document.createElement("span");
        wert.textContent =
          p + " von " + max + " Punkten " + (p === max ? "✅" : "");
        row.appendChild(label);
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
      ? "SCORM 1.2 verbunden – die Punkte werden an die Lernplattform übergeben."
      : "Vorschaumodus – keine SCORM-Anbindung gefunden (Punkte werden nicht gespeichert).";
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
    let titelEl = document.getElementById("titel");
    if (titelEl) titelEl.textContent = DATA.titel || "Buchungssätze üben";
    let unterEl = document.getElementById("untertitel");
    if (unterEl) {
      unterEl.textContent =
        faelle.length +
        (faelle.length === 1 ? " Geschäftsvorfall" : " Geschäftsvorfälle") +
        " · max. " +
        maxVersuche +
        " Versuche pro Fall";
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
      weiterBtn.addEventListener("click", naechsterFall);
    }
    document.querySelectorAll(".btn-add-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (gesperrt || zeilenGesamt() >= MAX_ZEILEN) return;
        let side = btn.getAttribute("data-side");
        let container = document.getElementById(side + "-zeilen");
        if (!container) return;
        let row = appendZeile(side, container, null);
        updateAddButtons();
        let select = row.querySelector("select");
        if (select) {
          try {
            select.focus();
          } catch (e) {
            /* ignorieren */
          }
        }
      });
    });

    function handlePageExit() {
      if (state.fertig) return;
      captureAktuelleEingaben();
      saveState();
      scorm.finish();
    }
    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    if (faelle.length === 0) {
      let app = document.getElementById("app");
      if (app) {
        app.innerHTML =
          '<div class="karte"><p>Keine Geschäftsvorfälle im Paket vorhanden.</p></div>';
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
