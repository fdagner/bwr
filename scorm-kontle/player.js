(function () {
  "use strict";

  let DATA = window.SCORM_DATA || {};
  let WORTLISTE = (Array.isArray(DATA.wordList) ? DATA.wordList : [])
    .map(function (wort) {
      return String(wort || "").trim();
    })
    .filter(function (wort) {
      return /^[0-9]{4}$/.test(wort);
    });
  let RUNDEN = Math.min(
    Math.max(1, Number(DATA.runden) || 3),
    Math.max(1, WORTLISTE.length),
  );
  let VERSUCHE = Math.max(1, Number(DATA.versuche) || 6);
  let WORTLAENGE = 4;
  let PUNKTE_PRO_RUNDE = VERSUCHE;
  let GESAMT_MAX = RUNDEN * PUNKTE_PRO_RUNDE;

  let GREEN = "#6aaa64";
  let YELLOW = "#c9b458";
  let GREY = "#d3d6da";
  let LIGHTGREY = "#d3d6da";

  let state = {
    v: 1,
    highscore: null,
    neuHighscore: false,
    runde: 0,
    gesamt: 0,
    secret: "",
    currentAttempt: "",
    history: [],
    roundDone: false,
    letztePunkte: 0,
    gameDone: false,
    rundenPunkte: [],
    verwendeteSecrets: [],
  };

  let isAnimating = false;
  let animTimer = null;
  let meldungTimer = null;
  let gridEl = null;
  let keyboardEl = null;
  let keyboardButtons = new Map();
  let keyboardAlleButtons = [];
  let pageExitDone = false;
  let vorname = "";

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
  // Spielzustand
  // -------------------------------------------------------------------------
  function waehleSecret(verwendet) {
    if (!WORTLISTE.length) return "";
    let verboten = Array.isArray(verwendet) ? verwendet : [];
    let kandidaten = WORTLISTE.filter(function (wort) {
      return verboten.indexOf(wort) === -1;
    });
    let pool = kandidaten.length ? kandidaten : WORTLISTE;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function starteNeuesSpiel(speichern) {
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    isAnimating = false;
    state.runde = 0;
    state.gesamt = 0;
    state.verwendeteSecrets = [];
    state.secret = waehleSecret(state.verwendeteSecrets);
    if (state.secret) state.verwendeteSecrets.push(state.secret);
    state.currentAttempt = "";
    state.history = [];
    state.roundDone = false;
    state.letztePunkte = 0;
    state.gameDone = false;
    state.rundenPunkte = [];
    state.neuHighscore = false;
    versteckeHinweis();
    renderAll();
    if (speichern) saveState();
  }

  function starteNaechsteRunde() {
    if (state.gameDone || !state.roundDone) return;
    state.runde++;
    state.secret = waehleSecret(state.verwendeteSecrets);
    if (state.secret) state.verwendeteSecrets.push(state.secret);
    state.currentAttempt = "";
    state.history = [];
    state.roundDone = false;
    state.letztePunkte = 0;
    isAnimating = false;
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    versteckeHinweis();
    renderAll();
    saveState();
  }

  function beendeSpiel() {
    if (state.gameDone) return;
    state.gameDone = true;
    let alterHighscore = state.highscore;
    let istNeuerHighscore =
      alterHighscore === null || state.gesamt > alterHighscore;
    state.highscore = istNeuerHighscore ? state.gesamt : alterHighscore;
    state.neuHighscore = istNeuerHighscore;
    saveState();
    scorm.updateScore(state.highscore, GESAMT_MAX);
    scorm.markCompleted();
    renderAll();
  }

  // -------------------------------------------------------------------------
  // Darstellung
  // -------------------------------------------------------------------------
  function setzeStatischeTexte() {
    let unter = document.getElementById("untertitel");
    if (unter) {
      unter.textContent =
        RUNDEN +
        (RUNDEN === 1 ? " Konto erraten" : " Konten erraten") +
        " · max. " +
        GESAMT_MAX +
        " Punkte";
    }
    let versuche = document.getElementById("hinweis-versuche");
    if (versuche) versuche.textContent = String(VERSUCHE);
  }

  function updateHud() {
    let rundeEl = document.getElementById("hud-runde");
    let punkteEl = document.getElementById("hud-punkte");
    let highscoreEl = document.getElementById("hud-highscore");
    if (rundeEl) {
      rundeEl.textContent =
        (state.gameDone ? RUNDEN : Math.min(RUNDEN, state.runde + 1)) +
        " / " +
        RUNDEN;
    }
    if (punkteEl) punkteEl.textContent = String(state.gesamt);
    if (highscoreEl) {
      highscoreEl.textContent =
        state.highscore === null ? "–" : String(state.highscore);
    }
  }

  function buildGrid() {
    if (!gridEl) return;
    gridEl.innerHTML = "";
    for (let r = 0; r < VERSUCHE; r++) {
      let row = document.createElement("div");
      row.className = "rows";
      for (let c = 0; c < WORTLAENGE; c++) {
        let cell = document.createElement("div");
        cell.className = "cell";
        let surface = document.createElement("div");
        surface.className = "surface";
        surface.style.transitionDelay = 300 * c + "ms";
        let front = document.createElement("div");
        front.className = "front";
        let back = document.createElement("div");
        back.className = "back";
        surface.appendChild(front);
        surface.appendChild(back);
        cell.appendChild(surface);
        row.appendChild(cell);
      }
      gridEl.appendChild(row);
    }
  }

  function erstelleKeyboardButton(text, key, extraClass) {
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "button" + (extraClass ? " " + extraClass : "");
    btn.textContent = text;
    btn.addEventListener("click", function () {
      handleKey(key);
    });
    keyboardAlleButtons.push(btn);
    if (/^[0-9]$/.test(key)) keyboardButtons.set(key, btn);
    return btn;
  }

  function buildKeyboard() {
    if (!keyboardEl) return;
    keyboardEl.innerHTML = "";
    keyboardButtons.clear();
    keyboardAlleButtons = [];
    let zeilen = [
      ["7", "8", "9"],
      ["4", "5", "6"],
      ["1", "2", "3"],
      ["0"],
    ];
    zeilen.forEach(function (tasten, index) {
      let row = document.createElement("div");
      row.className = "keys";
      if (index === zeilen.length - 1) {
        row.appendChild(erstelleKeyboardButton("Löschen", "Backspace", "wide"));
      }
      tasten.forEach(function (zahl) {
        row.appendChild(erstelleKeyboardButton(zahl, zahl));
      });
      if (index === zeilen.length - 1) {
        row.appendChild(erstelleKeyboardButton("Enter", "Enter", "wide"));
      }
      keyboardEl.appendChild(row);
    });
  }

  function bewerteFarben(attempt) {
    let farben = new Array(WORTLAENGE).fill(GREY);
    if (!attempt) return farben;
    let text = String(attempt);
    let counts = {};
    for (let i = 0; i < WORTLAENGE; i++) {
      let s = state.secret[i];
      if (s !== undefined) counts[s] = (counts[s] || 0) + 1;
    }
    for (let i = 0; i < WORTLAENGE; i++) {
      if (text[i] !== undefined && text[i] === state.secret[i]) {
        farben[i] = GREEN;
        counts[text[i]]--;
      }
    }
    for (let i = 0; i < WORTLAENGE; i++) {
      let ch = text[i];
      if (ch === undefined || farben[i] === GREEN) continue;
      if (counts[ch] > 0) {
        farben[i] = YELLOW;
        counts[ch]--;
      }
    }
    return farben;
  }

  function drawAttempt(rowEl, attempt, revealed) {
    let farben = bewerteFarben(attempt);
    for (let c = 0; c < WORTLAENGE; c++) {
      let cell = rowEl.children[c];
      if (!cell) continue;
      let surface = cell.firstChild;
      let front = surface.children[0];
      let back = surface.children[1];
      let ch = attempt ? attempt[c] : undefined;
      if (ch !== undefined) {
        front.textContent = ch;
        back.textContent = ch;
        front.style.backgroundColor = "#ffffff";
        front.style.borderColor = "#878a8c";
        back.style.backgroundColor = farben[c];
        back.style.borderColor = farben[c];
      } else {
        front.textContent = "";
        back.textContent = "";
        front.style.backgroundColor = "#ffffff";
        front.style.borderColor = "";
        back.style.backgroundColor = "#e8ecf1";
        back.style.borderColor = "#b0b8c4";
      }
      if (revealed || ch === undefined) {
        cell.style.animationName = "";
        cell.style.animationDuration = "";
        cell.style.animationTimingFunction = "";
      }
      if (revealed && ch !== undefined) {
        cell.classList.add("solved");
      } else {
        cell.classList.remove("solved");
      }
    }
  }

  function updateGrid() {
    if (!gridEl) return;
    for (let r = 0; r < VERSUCHE; r++) {
      let rowEl = gridEl.children[r];
      if (!rowEl) continue;
      if (r < state.history.length) {
        drawAttempt(rowEl, state.history[r], true);
      } else if (r === state.history.length) {
        drawAttempt(rowEl, state.currentAttempt, false);
      } else {
        drawAttempt(rowEl, "", false);
      }
    }
  }

  function updateKeyboard() {
    let beste = {};
    state.history.forEach(function (attempt) {
      let farben = bewerteFarben(attempt);
      for (let i = 0; i < attempt.length; i++) {
        let digit = attempt[i];
        let farbe = farben[i];
        let rang = farbe === GREEN ? 3 : farbe === YELLOW ? 2 : 1;
        if (!beste[digit] || rang > beste[digit].rang) {
          beste[digit] = { farbe: farbe, rang: rang };
        }
      }
    });
    keyboardButtons.forEach(function (btn, digit) {
      let eintrag = beste[digit];
      if (eintrag) {
        btn.style.backgroundColor = eintrag.farbe;
        btn.style.color = eintrag.farbe === GREY ? "#2c3e50" : "#ffffff";
      } else {
        btn.style.backgroundColor = "";
        btn.style.color = "";
      }
    });
  }

  function updateKeyboardButtons() {
    let gesperrt = isAnimating || state.roundDone || state.gameDone;
    keyboardAlleButtons.forEach(function (btn) {
      btn.disabled = gesperrt;
    });
  }

  function versteckeRundenErgebnis() {
    let box = document.getElementById("runden-ergebnis");
    if (!box) return;
    box.hidden = true;
    box.innerHTML = "";
  }

  function zeigeRundenErgebnis() {
    let box = document.getElementById("runden-ergebnis");
    if (!box) return;
    box.innerHTML = "";
    let p = document.createElement("p");
    let geloest =
      state.letztePunkte > 0 &&
      state.history.length > 0 &&
      state.history[state.history.length - 1] === state.secret;
    if (geloest) {
      let n = state.history.length;
      p.textContent =
        "✅ Konto " +
        state.secret +
        " in " +
        n +
        (n === 1 ? " Versuch" : " Versuchen") +
        " erraten:";
      let punkte = document.createElement("span");
      punkte.className = "ergebnis-punkte";
      punkte.textContent =
        " +" +
        state.letztePunkte +
        (state.letztePunkte === 1 ? " Punkt" : " Punkte");
      p.appendChild(punkte);
    } else {
      p.textContent =
        "❌ Leider nicht erraten. Das gesuchte Konto war " +
        state.secret +
        ". Dafür gibt es 0 Punkte.";
    }
    box.appendChild(p);
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary";
    let letzteRunde = state.runde >= RUNDEN - 1;
    btn.textContent = letzteRunde ? "Ergebnis anzeigen" : "Nächste Runde";
    btn.addEventListener("click", function () {
      if (letzteRunde) {
        beendeSpiel();
      } else {
        starteNaechsteRunde();
      }
    });
    box.appendChild(btn);
    box.hidden = false;
  }

  function renderEnde() {
    let spiel = document.getElementById("spiel-ansicht");
    let ende = document.getElementById("ende-ansicht");
    if (spiel) spiel.hidden = true;
    if (ende) ende.hidden = false;
    let text = document.getElementById("ergebnis-text");
    if (text) {
      text.textContent =
        "Du hast " +
        state.gesamt +
        " von " +
        GESAMT_MAX +
        " Punkten erreicht.";
    }
    let runden = document.getElementById("ergebnis-runden");
    if (runden) {
      runden.textContent = state.rundenPunkte.length
        ? "Punkte je Runde: " +
          state.rundenPunkte.join(" · ") +
          " = " +
          state.gesamt
        : "";
    }
    let highscore = document.getElementById("ergebnis-highscore");
    if (highscore) {
      if (state.highscore === null) {
        highscore.textContent = "";
      } else {
        highscore.textContent =
          (state.neuHighscore
            ? "🎉 Neuer persönlicher Highscore: "
            : "Dein Highscore: ") +
          state.highscore +
          " von " +
          GESAMT_MAX +
          " Punkten";
      }
    }
  }

  function renderAll() {
    updateHud();
    if (state.gameDone) {
      renderEnde();
      updateKeyboardButtons();
      return;
    }
    let spiel = document.getElementById("spiel-ansicht");
    let ende = document.getElementById("ende-ansicht");
    if (spiel) spiel.hidden = false;
    if (ende) ende.hidden = true;
    updateGrid();
    updateKeyboard();
    updateKeyboardButtons();
    if (state.roundDone && !isAnimating) {
      zeigeRundenErgebnis();
    } else {
      versteckeRundenErgebnis();
    }
  }

  function xmlEscape(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function ermittleVorname() {
    if (!scorm.isConnected()) return "";
    let name = String(scorm.get("cmi.core.student_name") || "").trim();
    if (!name) return "";
    if (name.indexOf(",") !== -1) {
      let teile = name.split(",");
      let rest = teile.slice(1).join(",").trim();
      return rest.split(/\s+/)[0] || "";
    }
    return name.split(/\s+/)[0] || "";
  }

  function erstelleHighscoreBadgeSvg(punkte, maxPunkte) {
    let punkteWert = Math.max(
      0,
      Math.min(Number(maxPunkte) || 0, Number(punkte) || 0),
    );
    let maxWert = Number(maxPunkte) || 0;
    let anzeigeName = String(vorname || "").trim();
    if (anzeigeName.length > 18) {
      anzeigeName = anzeigeName.slice(0, 17) + "…";
    }
    let nameGroesse =
      anzeigeName.length <= 10 ? 18 : anzeigeName.length <= 14 ? 16 : 13;
    let titel =
      "BwR-Kontle Highscore-Badge" +
      (anzeigeName ? " für " + anzeigeName : "") +
      ": " +
      punkteWert +
      " von " +
      maxWert +
      " Punkten";
    let zeilen = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400" role="img" aria-label="' +
        xmlEscape(titel) +
        '">',
      "  <title>" + xmlEscape(titel) + "</title>",
      "  <defs>",
      '    <linearGradient id="badge-gruen" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#3d7a3e"/>',
      '      <stop offset="100%" stop-color="#244b25"/>',
      "    </linearGradient>",
      '    <linearGradient id="badge-gold" x1="0" y1="0" x2="1" y2="1">',
      '      <stop offset="0%" stop-color="#f8e08e"/>',
      '      <stop offset="100%" stop-color="#dfa62f"/>',
      "    </linearGradient>",
      "  </defs>",
      '  <rect x="12" y="12" width="616" height="376" rx="28" fill="#ffffff" stroke="#2c5f2d" stroke-width="6"/>',
      '  <rect x="20" y="20" width="176" height="360" rx="21" fill="url(#badge-gruen)"/>',
      '  <circle cx="108" cy="150" r="64" fill="url(#badge-gold)" stroke="#ffffff" stroke-width="5"/>',
      '  <circle cx="108" cy="150" r="49" fill="#2c5f2d"/>',
      '  <polygon points="108,116 120,142 148,146 128,166 133,194 108,181 83,194 88,166 68,146 96,142" fill="#f8e08e"/>',
      '  <text x="108" y="262" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="27" font-weight="700" fill="#ffffff">BwR</text>',
      '  <text x="108" y="292" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="3" fill="#cfe6cf">KONTLE</text>',
    ];
    if (anzeigeName) {
      zeilen.push(
        '  <text x="108" y="324" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="700" letter-spacing="2" fill="#cfe6cf">FÜR</text>',
        '  <text x="108" y="348" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="' +
          nameGroesse +
          '" font-weight="700" fill="#ffffff">' +
          xmlEscape(anzeigeName) +
          "</text>",
      );
    }
    zeilen.push(
      '  <text x="230" y="84" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="700" fill="#2c5f2d">Highscore-Badge</text>',
      '  <text x="232" y="118" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing="2.5" fill="#708271">BWR-KONTLE</text>',
      '  <line x1="232" y1="140" x2="590" y2="140" stroke="#b9d8ba" stroke-width="2"/>',
      '  <text x="232" y="244" font-family="Arial, Helvetica, sans-serif" font-size="82" font-weight="700" fill="#2c5f2d">' +
        punkteWert +
        " / " +
        maxWert +
        "</text>",
      '  <text x="236" y="282" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#556356">Punkte</text>',
      '  <text x="236" y="328" font-family="Arial, Helvetica, sans-serif" font-size="17" fill="#465448">Dein persönlicher Highscore</text>',
      '  <text x="236" y="354" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#879487">' +
        RUNDEN +
        " Runden · schnell erraten = mehr Punkte</text>",
      '  <text x="606" y="368" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#9aa79b">meinbwr.de</text>',
      "</svg>",
    );
    return zeilen.join("\n");
  }

  function ladeHighscoreBadgeHerunter() {
    let punkte = state.highscore === null ? state.gesamt : state.highscore;
    let svg = erstelleHighscoreBadgeSvg(punkte, GESAMT_MAX);
    let blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    let url = URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download =
      "bwr-kontle-highscore-" + punkte + "-von-" + GESAMT_MAX + ".svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 2000);
  }

  function zeigeHinweis(text, typ) {
    let el = document.getElementById("hinweis");
    if (!el) return;
    el.textContent = text;
    el.className = "hinweis " + (typ || "info");
    el.hidden = false;
    if (meldungTimer) clearTimeout(meldungTimer);
    meldungTimer = setTimeout(function () {
      el.hidden = true;
      meldungTimer = null;
    }, 3200);
  }

  function versteckeHinweis() {
    let el = document.getElementById("hinweis");
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
    if (meldungTimer) {
      clearTimeout(meldungTimer);
      meldungTimer = null;
    }
  }

  function showConfetti() {
    const colors = [
      "#2c5f2d",
      "#f1c40f",
      "#e74c3c",
      "#3498db",
      "#9b59b6",
      "#1abc9c",
      "#e67e22",
    ];
    const container = document.createElement("div");
    container.style.cssText =
      "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:9999;";
    document.body.appendChild(container);
    const count = 120;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      const color = colors[Math.floor(Math.random() * colors.length)];
      const left = Math.random() * 100;
      const delay = Math.random() * 0.5;
      const duration = 2 + Math.random() * 2;
      const size = 6 + Math.random() * 8;
      const rotation = Math.random() * 360;
      piece.style.cssText = [
        "position:absolute",
        "top:-20px",
        "left:" + left + "%",
        "width:" + size + "px",
        "height:" + size * 0.6 + "px",
        "background:" + color,
        "border-radius:2px",
        "opacity:0.9",
        "transform:rotate(" + rotation + "deg)",
        "animation:kontle-confetti-fall " +
          duration +
          "s ease-in " +
          delay +
          "s forwards",
      ].join(";");
      container.appendChild(piece);
    }
    if (!document.getElementById("kontle-confetti-style")) {
      const style = document.createElement("style");
      style.id = "kontle-confetti-style";
      style.textContent = [
        "@keyframes kontle-confetti-fall {",
        "  0% { transform: translateY(0) rotate(0deg); opacity: 1; }",
        "  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }",
        "}",
      ].join("\n");
      document.head.appendChild(style);
    }
    setTimeout(function () {
      container.remove();
    }, 4500);
  }

  // -------------------------------------------------------------------------
  // Eingabe / Ablauf
  // -------------------------------------------------------------------------
  function pauseInput() {
    if (animTimer) clearTimeout(animTimer);
    isAnimating = true;
    animTimer = setTimeout(function () {
      isAnimating = false;
      animTimer = null;
      renderAll();
    }, 2000);
  }

  function handleKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") {
      e.preventDefault();
      handleKey("Enter");
    } else if (e.key === "Backspace") {
      e.preventDefault();
      handleKey("Backspace");
    } else if (/^[0-9]$/.test(e.key)) {
      handleKey(e.key);
    }
  }

  function handleKey(input) {
    if (state.gameDone || state.roundDone || isAnimating) return;
    let t = String(input).toLowerCase();
    if (t === "enter") {
      if (state.currentAttempt.length < WORTLAENGE) return;
      if (WORTLISTE.indexOf(state.currentAttempt) === -1) {
        zeigeHinweis(
          "Das Konto gibt es nicht in meinem Kontenplan 🙁",
          "warnung",
        );
        return;
      }
      let attempt = state.currentAttempt;
      state.history.push(attempt);
      state.currentAttempt = "";
      let geloest = attempt === state.secret;
      if (geloest) showConfetti();
      if (geloest) {
        state.roundDone = true;
        state.letztePunkte = Math.max(
          0,
          PUNKTE_PRO_RUNDE + 1 - state.history.length,
        );
        state.gesamt += state.letztePunkte;
        state.rundenPunkte.push(state.letztePunkte);
      } else if (state.history.length >= VERSUCHE) {
        state.roundDone = true;
        state.letztePunkte = 0;
        state.rundenPunkte.push(0);
      }
      pauseInput();
      renderAll();
      saveState();
    } else if (t === "backspace") {
      state.currentAttempt = state.currentAttempt.slice(
        0,
        state.currentAttempt.length - 1,
      );
      updateGrid();
    } else if (/^[0-9]$/.test(t) && state.currentAttempt.length < WORTLAENGE) {
      state.currentAttempt += t;
      let cell =
        gridEl &&
        gridEl.children[state.history.length] &&
        gridEl.children[state.history.length].children[
          state.currentAttempt.length - 1
        ];
      if (cell) {
        cell.style.animationName = "press";
        cell.style.animationDuration = "100ms";
        cell.style.animationTimingFunction = "ease-out";
      }
      updateGrid();
    }
  }

  // -------------------------------------------------------------------------
  // Speichern / Wiederherstellen
  // -------------------------------------------------------------------------
  function saveState() {
    let obj = {
      v: 1,
      highscore: state.highscore,
      neuHighscore: state.neuHighscore,
      runde: state.runde,
      gesamt: state.gesamt,
      secret: state.secret,
      currentAttempt: state.currentAttempt,
      history: state.history.slice(),
      roundDone: state.roundDone,
      letztePunkte: state.letztePunkte,
      gameDone: state.gameDone,
      rundenPunkte: state.rundenPunkte.slice(),
      verwendeteSecrets: state.verwendeteSecrets.slice(),
    };
    let json = JSON.stringify(obj);
    if (scorm.isConnected()) {
      scorm.set("cmi.suspend_data", json);
      scorm.commit();
    } else {
      try {
        localStorage.setItem("kontle-scorm-state", json);
      } catch (e) {
        /* ignorieren */
      }
    }
  }

  function restoreState() {
    let raw = "";
    if (scorm.isConnected()) {
      raw = scorm.get("cmi.suspend_data");
    } else {
      try {
        raw = localStorage.getItem("kontle-scorm-state") || "";
      } catch (e) {
        raw = "";
      }
    }
    if (!raw) return false;
    try {
      let obj = JSON.parse(raw);
      if (!obj || obj.v !== 1) return false;
      if (
        !Number.isInteger(obj.runde) ||
        obj.runde < 0 ||
        obj.runde >= RUNDEN
      ) {
        return false;
      }
      state.highscore =
        obj.highscore === null || obj.highscore === undefined
          ? null
          : Math.max(
              0,
              Math.min(GESAMT_MAX, Number(obj.highscore) || 0),
            );
      state.neuHighscore = !!obj.neuHighscore;
      state.runde = obj.runde;
      state.gesamt = Math.max(0, Number(obj.gesamt) || 0);
      state.secret = String(obj.secret || "");
      if (WORTLISTE.indexOf(state.secret) === -1) {
        let bereitsVerwendet = Array.isArray(obj.verwendeteSecrets)
          ? obj.verwendeteSecrets.map(String)
          : [];
        state.secret = waehleSecret(bereitsVerwendet);
      }
      if (Array.isArray(obj.verwendeteSecrets)) {
        state.verwendeteSecrets = obj.verwendeteSecrets
          .map(String)
          .filter(function (wort) {
            return WORTLISTE.indexOf(wort) !== -1;
          });
      } else {
        state.verwendeteSecrets = [];
      }
      if (
        state.secret &&
        state.verwendeteSecrets.indexOf(state.secret) === -1
      ) {
        state.verwendeteSecrets.push(state.secret);
      }
      state.currentAttempt = String(obj.currentAttempt || "").slice(
        0,
        WORTLAENGE,
      );
      state.history = Array.isArray(obj.history)
        ? obj.history.map(String).slice(0, VERSUCHE)
        : [];
      state.roundDone = !!obj.roundDone;
      state.letztePunkte = Number(obj.letztePunkte) || 0;
      state.gameDone = !!obj.gameDone;
      state.rundenPunkte = Array.isArray(obj.rundenPunkte)
        ? obj.rundenPunkte.map(function (n) {
            return Number(n) || 0;
          })
        : [];
      return true;
    } catch (e) {
      return false;
    }
  }

  function handlePageExit() {
    if (pageExitDone) return;
    pageExitDone = true;
    saveState();
    scorm.finish();
  }

  function updateScormStatus() {
    let el = document.getElementById("scorm-status");
    if (!el) return;
    el.textContent = scorm.isConnected()
      ? "SCORM 1.2 verbunden – Punkte und Highscore werden an die Lernplattform übergeben."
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
    gridEl = document.getElementById("grid");
    keyboardEl = document.getElementById("keyboard");
    setzeStatischeTexte();

    if (!WORTLISTE.length) {
      let app = document.getElementById("app");
      if (app) {
        app.innerHTML =
          '<div class="karte"><p>Keine Kontonummern im Paket vorhanden.</p></div>';
      }
      return;
    }

    let verbunden = scorm.init();
    if (verbunden) {
      let status = scorm.get("cmi.core.lesson_status");
      if (!status || status === "not attempted") {
        scorm.set("cmi.core.lesson_status", "incomplete");
      }
      vorname = ermittleVorname();
    }
    if (!restoreState()) {
      starteNeuesSpiel(false);
    }
    if (verbunden) {
      scorm.set("cmi.core.score.min", "0");
      scorm.set("cmi.core.score.max", String(GESAMT_MAX));
      scorm.set(
        "cmi.core.score.raw",
        String(state.highscore === null ? 0 : state.highscore),
      );
      scorm.commit();
    }

    buildGrid();
    buildKeyboard();
    renderAll();
    updateScormStatus();
    initVollbild();

    let nochmalBtn = document.getElementById("nochmal-btn");
    if (nochmalBtn) {
      nochmalBtn.addEventListener("click", function () {
        starteNeuesSpiel(true);
      });
    }
    let badgeBtn = document.getElementById("badge-btn");
    if (badgeBtn) {
      badgeBtn.addEventListener("click", ladeHighscoreBadgeHerunter);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
