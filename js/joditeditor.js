/**
 * @file Initialisiert und synchronisiert den Jodit-HTML-Editor f?r Aufgaben- und L?sungscontainer auf den BwR-Seiten.
 */
// js/joditeditor.js
// Source-derived values; review when the underlying legal basis changes.
// SVG-Container (Beleg-Vorschauen) werden uebersprungen.
// Source-derived values; review when the underlying legal basis changes.

(function () {
  "use strict";

  const managed = new Set();
  const versteckteLoesungen = new WeakMap();

  /**
   * Implements escapeHtml.
   *
   * @param {any} s
   * @returns {unknown}
   */
  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /**
   * Implements isJodit.
   *
   * @param {any} el
   * @returns {unknown}
   */
  function isJodit(el) {
    return !!(
      el &&
      el._jodit &&
      el._jodit.editor &&
      el._jodit.editor.isConnected
    );
  }

  // JODIT-CUSTOM: Kleinere h2-Schrift im Editor (nicht entfernen bei Updates)
  /**
   * Ergänzt bei Überschriften im Editor eine kleinere Schriftgröße inline,
   * damit Aufgabe und Lösung nicht wie Seitentitel (28px) wirken und die
   * Darstellung auch bei Export/Kopie erhalten bleibt.
   *
   * @param {any} html
   * @returns {string}
   */
  function normalisiereUeberschriften(html) {
    if (!html || html.indexOf("<h2") === -1) return html || "";
    return String(html).replace(/<h2\b([^>]*)>/gi, function (treffer, attribute) {
      if (/\bfont-size\s*:/i.test(attribute)) return treffer;
      const styleMatch = /\bstyle\s*=\s*("([^"]*)"|'([^']*)')/i.exec(attribute);
      if (styleMatch) {
        const wert =
          styleMatch[2] !== undefined ? styleMatch[2] : styleMatch[3];
        const bereinigt = wert.trim().replace(/;\s*$/, "");
        const neuerWert =
          (bereinigt ? bereinigt + "; " : "") + "font-size: 20px;";
        const neuesAttr =
          attribute.slice(0, styleMatch.index) +
          'style="' +
          neuerWert +
          '"' +
          attribute.slice(styleMatch.index + styleMatch[0].length);
        return "<h2" + neuesAttr + ">";
      }
      return "<h2" + attribute + ' style="font-size: 20px;">';
    });
  }

  // JODIT-CUSTOM: Erste Aufgabenüberschrift entfernen (nicht entfernen bei Updates)
  /**
   * Entfernt die erste Aufgabenüberschrift (h2) aus dem Editorinhalt, sofern
   * eine Lösungsüberschrift vorhanden ist. Lösungsüberschriften sowie
   * Sonderdokumente ohne Lösung (z. B. Lebenslauf) bleiben unangetastet.
   *
   * @param {any} html
   * @returns {string}
   */
  function entferneErsteAufgabenUeberschrift(html) {
    if (!html) return html || "";
    const text = String(html);
    const loesungTreffer =
      /<h2\b[^>]*\bclass\s*=\s*["'][^"']*\bloesung\b[^"']*["'][^>]*>/i.exec(text);
    if (!loesungTreffer) return text;
    const ersteH2 = /<h2\b([^>]*)>([\s\S]*?)<\/h2>/i.exec(text);
    if (!ersteH2) return text;
    if (ersteH2.index > loesungTreffer.index) return text;
    if (/\bclass\s*=\s*["'][^"']*\bloesung\b/i.test(ersteH2[1] || "")) {
      return text;
    }
    const ueberschriftText = ersteH2[2].replace(/<[^>]*>/g, "").trim();
    if (/^(muster)?l(ö|oe)sung/i.test(ueberschriftText)) return text;
    // Teilaufgaben-Überschriften wie "Aufgabe A – ..." / "Aufgabe 1A – ..."
    // sind Gliederungselemente und müssen erhalten bleiben.
    if (/^Aufgabe\s+(?:\d+)?[A-Z]\b/i.test(ueberschriftText)) return text;
    return text.slice(0, ersteH2.index) + text.slice(ersteH2.index + ersteH2[0].length);
  }

  /**
   * Implements mitSeitenumbruch.
   *
   * @param {any} html
   * @returns {unknown}
   */
  // JODIT-CUSTOM: Kleinere h2-Schrift im Editor (nicht entfernen bei Updates)
  function mitSeitenumbruch(html) {
    if (!html) return html;
    html = entferneErsteAufgabenUeberschrift(html);
    if (html.indexOf('class="seitenumbruch"') === -1) {
      html = html.replace(
        /<h2\b([^>]*\bclass="[^"]*\bloesung\b[^"]*"[^>]*)>/gi,
        '<div class="seitenumbruch"></div><h2$1>',
      );
    }
    return normalisiereUeberschriften(html);
  }

  // JODIT-CUSTOM: Lösung aus-/einblenden (nicht entfernen bei Updates)
  /**
   * Toggles the visibility of solution sections (`h2.loesung`) in an editor.
   *
   * When hiding, the solution heading and all following elements up to the
   * next `h2` are removed from the editor DOM and stored. This makes all
   * export paths (HTML, clipboard, print) omit the solution automatically.
   * Showing restores the stored nodes at their original position.
   *
   * @param {any} ed Jodit editor instance.
   * @returns {boolean} `true` when solutions are now hidden, `false` otherwise.
   */
  function toggleLoesung(ed) {
    const root = ed && ed.editor;
    if (!root) return false;

    const gespeichert = versteckteLoesungen.get(ed);
    if (gespeichert) {
      // Restore in reverse order so following solution sections are back in
      // the DOM before earlier sections are inserted before them.
      for (let i = gespeichert.length - 1; i >= 0; i--) {
        const eintrag = gespeichert[i];
        const ziel =
          eintrag.before && eintrag.before.parentNode ? eintrag.before : null;
        eintrag.nodes.forEach(function (node) {
          if (ziel) ziel.parentNode.insertBefore(node, ziel);
          else root.appendChild(node);
        });
      }
      versteckteLoesungen.delete(ed);
      try {
        ed.synchronizeValues();
      } catch (e) {}
      try {
        ed.e.fire("change");
      } catch (e) {}
      return false;
    }

    const h2s = Array.from(root.querySelectorAll("h2.loesung"));
    if (!h2s.length) {
      zeigeModal("In diesem Editor wurde keine Lösung gefunden.");
      return false;
    }

    const eintraege = [];
    h2s.forEach(function (h2) {
      if (!h2.parentNode) return;
      let start = h2;
      const prev = h2.previousElementSibling;
      // Also hide the page-break marker inserted before each solution.
      if (prev && prev.classList && prev.classList.contains("seitenumbruch")) {
        start = prev;
      }
      // The next h2 after the solution (or null) stays in the DOM and is used
      // as the restore anchor. Start at the solution heading, not at the
      // optional page-break marker before it.
      let before = h2.nextSibling;
      while (before && !(before.nodeType === 1 && before.tagName === "H2")) {
        before = before.nextSibling;
      }
      const nodes = [];
      let node = start;
      while (node && node !== before) {
        const next = node.nextSibling;
        nodes.push(node);
        node.remove();
        node = next;
      }
      eintraege.push({ before: before, nodes: nodes });
    });

    if (!eintraege.length) {
      zeigeModal("In diesem Editor wurde keine Lösung gefunden.");
      return false;
    }

    versteckteLoesungen.set(ed, eintraege);
    try {
      ed.synchronizeValues();
    } catch (e) {}
    try {
      ed.e.fire("change");
    } catch (e) {}
    return true;
  }

  /**
   * Updates the toolbar button state/tooltip for the solution toggle.
   *
   * @param {any} ed Jodit editor instance.
   * @param {boolean} hidden Whether the solution is currently hidden.
   * @returns {void}
   */
  function updateLoesungButton(ed, hidden) {
    const button =
      ed && ed.container
        ? ed.container.querySelector(
            '.jodit-toolbar-button[data-ref="Lösung aus-/einblenden"]',
          )
        : null;
    const component = button && button.component;
    if (!component || typeof component.setState !== "function") return;
    try {
      component.setState({
        tooltip: hidden
          ? "Lösung einblenden (aktuell ausgeblendet)"
          : "Lösung ausblenden (für Export ohne Lösung)",
      });
    } catch (e) {}
  }

  /**
   * Clears the hidden-solution state for an editor, e.g. before new content
   * is loaded into it.
   *
   * @param {any} ed Jodit editor instance.
   * @returns {void}
   */
  function clearLoesungState(ed) {
    if (!ed) return;
    versteckteLoesungen.delete(ed);
    updateLoesungButton(ed, false);
  }

  /**
   * Implements normHtml.
   *
   * @param {any} s
   * @returns {unknown}
   */
  function normHtml(s) {
    const d = document.createElement("div");
    d.innerHTML = s || "";
    return d.innerHTML;
  }

  /**
   * Implements destroyJodit.
   *
   * @param {any} el
   * @returns {unknown}
   */
  function destroyJodit(el) {
    const j = el._jodit;
    el._jodit = null;
    if (!j) return;
    try {
      j.destruct();
    } catch (e) {}
    try {
      if (j.container && j.container.parentNode)
        j.container.parentNode.removeChild(j.container);
    } catch (e) {}
    el.style.display = "";
  }

  /**
   * Implements belegAlsPng.
   *
   * @param {any} content
   * @returns {unknown}
   */
  async function belegAlsPng(content) {
    if (!content) return null;
    const trimmed = content.trim();
    if (trimmed.startsWith("<svg")) {
      const root = new DOMParser().parseFromString(
        trimmed,
        "image/svg+xml",
      ).documentElement;
      const g = svgGroesse(root);
      return svgZuPng(root, g.w, g.h);
    }
    if (!content.startsWith("data:image/") && !content.startsWith("blob:")) {
      if (trimmed.startsWith("<") && typeof window.html2canvas === "function") {
        const holder = document.createElement("div");
        holder.style.cssText =
          "position:fixed;left:-9999px;top:0;background:#fff;display:inline-block;";
        holder.innerHTML = content;
        document.body.appendChild(holder);
        try {
          const target = holder.firstElementChild || holder;
          const canvas = await window.html2canvas(target, {
            scale: 2,
            backgroundColor: "#ffffff",
          });
          return canvas.toDataURL("image/png");
        } finally {
          holder.remove();
        }
      }
      return null;
    }
    const blob = await (await fetch(content)).blob();
    if (blob.type === "image/svg+xml" || content.startsWith("data:image/svg")) {
      const root = new DOMParser().parseFromString(
        await blob.text(),
        "image/svg+xml",
      ).documentElement;
      const g = svgGroesse(root);
      return svgZuPng(root, g.w, g.h);
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise(function (resolve, reject) {
        const i = new Image();
        i.onload = function () {
          resolve(i);
        };
        i.onerror = reject;
        i.src = url;
      });
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0);
      return c.toDataURL("image/png");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Implements einfuegenAusSammlungJodit.
   *
   * @param {any} editor
   * @returns {unknown}
   */
  async function einfuegenAusSammlungJodit(editor, auswahlOptionen) {
    const auswahl =
      auswahlOptionen && typeof auswahlOptionen.onSelect === "function"
        ? auswahlOptionen
        : null;
    if (!window.Collection) {
      zeigeModal("Sammlung nicht verfügbar.");
      return;
    }
    const filter =
      auswahl && typeof auswahl.filter === "function" ? auswahl.filter : null;
    async function ladeEintraege(collectionId) {
      const eintraege = await Collection.getItems(collectionId);
      return filter ? (eintraege || []).filter(filter) : eintraege || [];
    }
    let cols = [];
    let aktiveId = null;
    let items = [];
    try {
      await Collection.ensureDefaultCollection();
      cols = await Collection.getCollections();
      if (!cols || cols.length === 0) {
        zeigeModal("Es existiert keine Sammlung.");
        return;
      }
      aktiveId = Collection.getActiveCollectionId();
      if (!cols.some((c) => c.id === aktiveId)) aktiveId = cols[0].id;
      items = await ladeEintraege(aktiveId);
    } catch (e) {
      console.error(e);
      zeigeModal("Fehler beim Laden der Sammlung.");
      return;
    }

    let savedRange = null;
    if (editor) {
      try {
        editor.selection.save();
      } catch (e) {}
      try {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0)
          savedRange = sel.getRangeAt(0).cloneRange();
      } catch (e) {}
    }

    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9999;";
    const box = document.createElement("div");
    box.style.cssText =
      "background:#fff;border-radius:10px;padding:18px;max-width:520px;width:92%;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 8px 24px rgba(0,0,0,.25);";
    const optionen = cols
      .map(
        (c) =>
          '<option value="' +
          escapeHtml(c.id) +
          '"' +
          (c.id === aktiveId ? " selected" : "") +
          ">" +
          escapeHtml(c.name || "Unbenannt") +
          "</option>",
      )
      .join("");
    const titelText =
      (auswahl && auswahl.titel) || "Beleg aus Sammlung einfügen";
    const formatOptionen = auswahl
      ? ""
      : '<label style="display:block;margin-bottom:6px;font-weight:600;">Format</label>' +
        '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
        '<button type="button" id="pickFormatPng" style="flex:1;padding:6px;border:1px solid #2c5f2d;border-radius:4px;background:#2c5f2d;color:#fff;cursor:pointer;">PNG</button>' +
        '<button type="button" id="pickFormatSvg" style="flex:1;padding:6px;border:1px solid #ccc;border-radius:4px;background:#f5f5f5;color:#222;cursor:pointer;">SVG (vektor)</button>' +
        "</div>" +
        '<label style="display:block;margin-bottom:6px;font-weight:600;">Größe</label>' +
        '<select id="pickSize" style="width:100%;padding:6px;margin-bottom:10px;border:1px solid #ccc;border-radius:4px;">' +
        '<option value="200">200 px</option>' +
        '<option value="300">300 px</option>' +
        '<option value="400">400 px</option>' +
        '<option value="500">500 px</option>' +
        '<option value="600" selected>600 px</option>' +
        '<option value="700">700 px</option>' +
        '<option value="800">800 px</option>' +
        "</select>";
    box.innerHTML =
      '<h3 style="margin:0 0 12px;">' +
      escapeHtml(titelText) +
      "</h3>" +
      '<label style="display:block;margin-bottom:6px;font-weight:600;">Sammlung</label>' +
      '<select id="pickCollection" style="width:100%;padding:6px;margin-bottom:10px;border:1px solid #ccc;border-radius:4px;">' +
      optionen +
      "</select>" +
      formatOptionen +
      '<div id="pickList" style="display:grid;gap:8px;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:4px;"></div>';
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    const list = box.querySelector("#pickList");

    // Format-Umschalter: PNG (Rasterbild, robust für Moodle/Word) oder
    // SVG (Vektorgrafik, bleibt beim Drucken scharf).
    let format = "png";

    /**
     * Markiert den aktiven Format-Button.
     *
     * @param {string} neu "png" oder "svg"
     * @returns {void}
     */
    function setzeFormat(neu) {
      format = neu === "svg" ? "svg" : "png";
      [
        ["png", box.querySelector("#pickFormatPng")],
        ["svg", box.querySelector("#pickFormatSvg")],
      ].forEach(function (paar) {
        const btn = paar[1];
        if (!btn) return;
        const aktiv = paar[0] === format;
        btn.style.background = aktiv ? "#2c5f2d" : "#f5f5f5";
        btn.style.color = aktiv ? "#fff" : "#222";
        btn.style.borderColor = aktiv ? "#2c5f2d" : "#ccc";
      });
    }
    const btnFormatPng = box.querySelector("#pickFormatPng");
    if (btnFormatPng) {
      btnFormatPng.addEventListener("click", function () {
        setzeFormat("png");
      });
    }
    const btnFormatSvg = box.querySelector("#pickFormatSvg");
    if (btnFormatSvg) {
      btnFormatSvg.addEventListener("click", function () {
        setzeFormat("svg");
      });
    }

    /**
     * Implements zeichEintraefe.
     *
     * @param {any} eintragListe
     * @returns {unknown}
     */
    function zeichEintraefe(eintragListe) {
      list.innerHTML = "";
      if (!eintragListe || eintragListe.length === 0) {
        const leerText =
          (auswahl && auswahl.leerText) ||
          "Diese Sammlung ist leer – bitte eine andere Sammlung wählen oder Belege über „+ Sammlung“ hinzufügen.";
        list.innerHTML =
          '<p style="margin:4px 0;color:#666;font-style:italic;">' +
          escapeHtml(leerText) +
          "</p>";
        return;
      }
      eintragListe.forEach(function (it) {
        const row = document.createElement("div");
        row.style.cssText =
          "display:flex;gap:8px;align-items:center;padding:6px;border:1px solid #ddd;border-radius:6px;cursor:pointer;";
        const thumb = document.createElement("div");
        thumb.style.cssText =
          "width:60px;height:40px;overflow:hidden;background:#f7f7f7;border-radius:4px;flex-shrink:0;";
        thumb.innerHTML = it.thumbnail || it.content || "";
        const info = document.createElement("div");
        info.style.flex = "1";
        const meta =
          auswahl && typeof auswahl.meta === "function"
            ? auswahl.meta(it)
            : it.type || "Beleg";
        info.innerHTML =
          '<strong style="font-size:.9rem;">' +
          escapeHtml(it.title) +
          '</strong><br><span style="font-size:.75rem;color:#555;">' +
          escapeHtml(meta) +
          "</span>";
        row.appendChild(thumb);
        row.appendChild(info);
        row.addEventListener("click", async function () {
          if (auswahl) {
            overlay.remove();
            try {
              await auswahl.onSelect(it);
            } catch (e) {
              console.error(e);
            }
            return;
          }
          const size = document.getElementById("pickSize")
            ? document.getElementById("pickSize").value
            : "600";
          const pct = size + "px";
          const breite = size + "px";
          const content = it.content || "";
          let png =
            it.pngContent && it.pngContent.startsWith("data:image/png")
              ? it.pngContent
              : null;
          if (!png) {
            try {
              png = await belegAlsPng(content);
            } catch (e) {
              console.warn("Beleg konnte nicht als PNG erzeugt werden", e);
            }
          }
          try {
            editor.focus();
          } catch (e) {}
          // Source-derived values; review when the underlying legal basis changes.
          // 1) zuletzt getrackte Auswahl im Editor,
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          let gesetzt = false;
          if (editor._letzteAuswahl) {
            try {
              editor.s.selectRange(editor._letzteAuswahl.cloneRange());
              gesetzt = true;
            } catch (e) {}
          }
          if (!gesetzt) {
            try {
              editor.selection.restore();
              gesetzt = true;
            } catch (e) {}
          }
          if (!gesetzt && savedRange) {
            try {
              if (editor.container.contains(savedRange.commonAncestorContainer)) {
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(savedRange);
              } else {
                savedRange = null;
              }
            } catch (e) {}
          }
          let html = content;
          // SVG-Wunsch: gespeichertes SVG-Markup als SVG-Bild einsetzen
          // (scharf, skalierbar). Fällt auf PNG zurück, wenn der Eintrag
          // kein SVG enthält (z. B. E-Mail-/Zeitungs-Belege).
          const svgQuelle =
            it.svgContent && String(it.svgContent).includes("<svg")
              ? String(it.svgContent)
              : String(content).trim().startsWith("<svg")
                ? String(content)
                : null;
          const svgHtml =
            format === "svg" && svgQuelle
              ? svgAlsBildHtml(svgQuelle, size)
              : null;
          if (svgHtml) {
            html = svgHtml;
          } else if (png) {
            html =
              '<img src="' +
              png +
              '" style="max-width:100%;width:' +
              breite +
              ';height:auto;display:block;margin:10px auto;border-radius:4px;" />';
          } else if (content.startsWith("data:image/")) {
            html =
              '<img src="' +
              content +
              '" style="max-width:100%;width:' +
              breite +
              ';height:auto;display:block;margin:10px auto;border-radius:4px;" />';
          } else if (content.trim().startsWith("<svg")) {
            //_feat Beleg bleibt portabel: Inline-SVG vorab zu einer base64-Daten-URL
            // (PNG) wandeln, damit kopierter Quelltext (z. B. Moodle-Textfeld)
            // Source-derived values; review when the underlying legal basis changes.
            // Source-derived values; review when the underlying legal basis changes.
            try {
              const root = new DOMParser().parseFromString(
                content,
                "image/svg+xml",
              ).documentElement;
              const g = svgGroesse(root);
              const pngAusSvg = await svgZuPng(root, g.w, g.h);
              html =
                '<img src="' +
                pngAusSvg +
                '" style="max-width:100%;width:' +
                breite +
                ';height:auto;display:block;margin:10px auto;border-radius:4px;" />';
            } catch (e) {
              console.warn("SVG konnte nicht zu base64 konvertiert werden", e);
              html =
                '<div style="margin:10px 0;">' +
                content.replace(
                  /<svg/g,
                  '<svg style="max-width:' +
                    pct +
                    ";width:" +
                    pct +
                    ';height:auto;"',
                ) +
                "</div>";
            }
          } else {
            html =
              '<div style="margin:10px 0;">' +
              content.replace(
                /<svg/g,
                '<svg style="max-width:' +
                  pct +
                  ";width:" +
                  pct +
                  ';height:auto;"',
              ) +
              "</div>";
          }
          try {
            if (
              editor.selection &&
              typeof editor.selection.insertHTML === "function"
            )
              editor.selection.insertHTML(html);
            else if (editor.s && typeof editor.s.insertHTML === "function")
              editor.s.insertHTML(html);
            else if (typeof editor.insertHTML === "function")
              editor.insertHTML(html);
            else editor.value = (editor.value || "") + html;
          } catch (e) {
            console.warn("insertHTML failed", e);
            editor.value = (editor.value || "") + html;
          }

          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          editorZuBase64(editor).catch(function (e) {
            console.warn("Base64-Bereinigung nach Einfügen fehlgeschlagen", e);
          });
          overlay.remove();
        });
        list.appendChild(row);
      });
    }

    zeichEintraefe(items);

    // Source-derived values; review when the underlying legal basis changes.
    box
      .querySelector("#pickCollection")
      .addEventListener("change", async function () {
        try {
          const seineItems = await ladeEintraege(this.value);
          zeichEintraefe(seineItems);
        } catch (e) {
          console.error(e);
          list.innerHTML =
            '<p style="margin:4px 0;color:#c0392b;">Einträge konnten nicht geladen werden.</p>';
        }
      });

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Abbrechen";
    cancel.style.cssText =
      "margin-top:12px;padding:6px 12px;border:1px solid #ccc;border-radius:4px;background:#f5f5f5;cursor:pointer;flex-shrink:0;";
    cancel.onclick = function () {
      overlay.remove();
    };
    box.appendChild(cancel);
  }

  /**
   * Implements blobZuDataUrl.
   *
   * @param {any} blob
   * @returns {unknown}
   */
  function blobZuDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        resolve(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Implements svgGroesse.
   *
   * @param {any} svg
   * @returns {unknown}
   */
  function svgGroesse(svg) {
    const attr = function (n) {
      const raw = svg.getAttribute(n) || "";
      if (raw.includes("%")) return 0;
      const v = parseFloat(raw);
      return v > 0 ? v : 0;
    };
    let w = attr("width"),
      h = attr("height");
    const vb = (svg.getAttribute("viewBox") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if ((!w || !h) && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      if (!w && !h) {
        w = vb[2];
        h = vb[3];
      } else if (!w) w = (h * vb[2]) / vb[3];
      else h = (w * vb[3]) / vb[2];
    }
    return { w: Math.round(w) || 300, h: Math.round(h) || 150 };
  }

  /**
   * Delegates SVG finalisation to the shared export helper in utils.js.
   *
   * @param {string} markup SVG markup.
   * @returns {string} Final SVG markup.
   */
  function bereiteSvgMarkupFuerEinfuegenVor(markup) {
    return typeof window.bereiteSvgMarkupFuerExport === "function"
      ? window.bereiteSvgMarkupFuerExport(markup)
      : String(markup || "");
  }

  /**
   * Wandelt gespeichertes SVG-Markup in ein einsatzfertiges Inline-SVG.
   *
   * Warum Inline-SVG und kein `<img src="data:image/svg+xml…">`:
   * Jodit ersetzt Data-URIs beim Einfügen sofort durch `blob:`-URLs; unsere
   * Bereinigungsroutine (`editorZuBase64`) rastert solche Bilder danach zu
   * PNG. Ein Inline-SVG bleibt dagegen vektoriell, und beim Kopieren für
   * Word/Moodle wandelt `bereiteHtmlZumKopieren()` es automatisch in ein PNG.
   *
   * Das Attribut `data-beleg-vektor` markiert das SVG, damit die
   * Auto-Konvertierung es in Ruhe lässt.
   *
   * Der responsive Inline-Style der Vorlagen
   * (`width:100%;max-width:720px;height:auto`) wird entfernt und die Höhe
   * aus der `viewBox` berechnet, damit das Seitenverhältnis stimmt.
   *
   * @param {string} markup SVG-Markup aus der Sammlung.
   * @param {string|number} breite Zielbreite in px.
   * @returns {string|null} Fertiges SVG-Markup oder `null`.
   */
  function svgAlsBildHtml(markup, breite) {
    markup = bereiteSvgMarkupFuerEinfuegenVor(markup);
    const halter = document.createElement("div");
    halter.innerHTML = String(markup || "");
    const svg = halter.querySelector("svg");
    if (!svg) return null;
    svg.removeAttribute("style");
    const zielBreite = Math.round(parseFloat(breite) || 600);
    const vb = (svg.getAttribute("viewBox") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    let vw = vb.length === 4 && vb[2] > 0 ? vb[2] : 0;
    let vh = vb.length === 4 && vb[3] > 0 ? vb[3] : 0;
    if (!vw || !vh) {
      const groesse = svgGroesse(svg);
      vw = groesse.w;
      vh = groesse.h;
    }
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", zielBreite);
    if (vw && vh) {
      svg.setAttribute("height", Math.round((zielBreite * vh) / vw));
    }
    svg.setAttribute("data-beleg-vektor", "1");
    svg.setAttribute(
      "style",
      "max-width:100%;height:auto;display:block;margin:10px auto;",
    );
    return svg.outerHTML;
  }

  /**
   * Implements svgZuPng.
   *
   * @param {any} svg
   * @param {any} w
   * @param {any} h
   * @returns {unknown}
   */
  function svgZuPng(svg, w, h) {
    return new Promise(function (resolve, reject) {
      const clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", w);
      clone.setAttribute("height", h);
      const xml = new XMLSerializer().serializeToString(clone);
      const img = new Image();
      img.onload = function () {
        const s = 2;
        const c = document.createElement("canvas");
        c.width = w * s;
        c.height = h * s;
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
  }

  /**
   * Implements svgImgZuPng.
   *
   * @param {any} img
   * @returns {unknown}
   */
  async function svgImgZuPng(img) {
    const src = img.getAttribute("src") || "";
    const blob = await (await fetch(src)).blob();
    const doc = new DOMParser().parseFromString(
      await blob.text(),
      "image/svg+xml",
    );
    const root = doc.documentElement;
    const g = svgGroesse(root);
    img.setAttribute("src", await svgZuPng(root, g.w, g.h));
    if (!img.getAttribute("width")) img.setAttribute("width", g.w);
    if (!img.getAttribute("height")) img.setAttribute("height", g.h);
  }

  /**
   * Implements bildFuerWordVorbereiten.
   *
   * @param {any} img
   * @returns {unknown}
   */
  async function bildFuerWordVorbereiten(img) {
    const src = img.getAttribute("src") || "";
    if (!src) return;
    if (src.startsWith("data:") && !src.startsWith("data:image/svg")) return;
    const blob = await (await fetch(src)).blob();
    if (blob.type === "image/svg+xml" || src.startsWith("data:image/svg")) {
      await svgImgZuPng(img);
    } else {
      img.setAttribute("src", await blobZuDataUrl(blob));
    }
  }

  /**
   * Implements svgElementZuBild.
   *
   * @param {any} svg
   * @returns {unknown}
   */
  async function svgElementZuBild(svg) {
    const g = svgGroesse(svg);
    // Anzeigegröße aus dem Inline-Style berücksichtigen, damit
    // width/height-Attribute des <img> zum sichtbaren Seitenverhältnis
    // passen (LibreOffice wertet sonst CSS-Breite + altes Höhen-Attribut aus).
    const style = svg.getAttribute("style") || "";
    const styleWert = function (prop) {
      const m = new RegExp(
        "(?:^|;)\\s*" + prop + "\\s*:\\s*([0-9.]+)px",
        "i",
      ).exec(style);
      return m ? parseFloat(m[1]) : 0;
    };
    let anzeigeW = g.w;
    let anzeigeH = g.h;
    const cssW = styleWert("width");
    const cssH = styleWert("height");
    if (cssW > 0 && g.w > 0 && g.h > 0) {
      anzeigeW = Math.round(cssW);
      anzeigeH = Math.round((anzeigeW * g.h) / g.w);
    } else if (cssH > 0 && g.w > 0 && g.h > 0) {
      anzeigeH = Math.round(cssH);
      anzeigeW = Math.round((anzeigeH * g.w) / g.h);
    }
    const png = await svgZuPng(svg, g.w, g.h);
    const img = document.createElement("img");
    img.setAttribute("src", png);
    img.setAttribute("width", anzeigeW);
    img.setAttribute("height", anzeigeH);
    if (style) img.setAttribute("style", style);
    svg.replaceWith(img);
  }

  /**
   * Replaces `rgb(r, g, b)` in inline styles with `#RRGGBB`.
   *
   * Word importiert Hex-Farben zuverlässiger als die rgb()-Schreibweise;
   * die Browser-Serialisierung würde sonst wieder rgb() erzeugen.
   *
   * @param {any} root
   * @returns {void}
   */
  function farbenAlsHex(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll("[style]").forEach(function (el) {
      const stil = el.getAttribute("style");
      if (!stil || stil.indexOf("rgb") === -1) return;
      const hex = function (n) {
        const v = Math.max(0, Math.min(255, Number(n) || 0));
        return ("0" + v.toString(16)).slice(-2);
      };
      el.setAttribute(
        "style",
        stil.replace(
          /rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/gi,
          function (treffer, r, g, b) {
            return "#" + hex(r) + hex(g) + hex(b);
          },
        ),
      );
    });
  }

  /**
   * Implements bereiteHtmlZumKopieren.
   *
   * @param {any} ed
   * @returns {unknown}
   */
  async function bereiteHtmlZumKopieren(ed) {
    const wrap = document.createElement("div");
    wrap.innerHTML = ed.value;
    const svgs = Array.from(wrap.querySelectorAll("svg")).filter(function (s) {
      return !s.parentElement.closest("svg");
    });
    const imgs = Array.from(wrap.querySelectorAll("img"));
    await Promise.all([
      ...svgs.map(function (s) {
        return svgElementZuBild(s).catch(function (e) {
          console.warn("SVG konnte nicht umgewandelt werden", e);
        });
      }),
      ...imgs.map(function (i) {
        return bildFuerWordVorbereiten(i).catch(function (e) {
          console.warn("Bild konnte nicht eingebettet werden", e);
        });
      }),
    ]);
    farbenAlsHex(wrap);
    return wrap.innerHTML;
  }

  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // Source-derived values; review when the underlying legal basis changes.
  // "value" sonst NICHT aktualisiert und ein veralteter Quelltext stehen bleibt).
  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements editorZuBase64.
   *
   * @param {any} ed
   * @returns {unknown}
   */
  async function editorZuBase64(ed) {
    const root = ed && ed.editor ? ed.editor : null;
    if (!root || !root.querySelectorAll) return;
    const svgs = Array.from(root.querySelectorAll("svg")).filter(function (s) {
      if (s.hasAttribute("data-beleg-vektor")) return false; // bewusst vektoriell
      return !s.parentElement.closest("svg");
    });
    const imgs = Array.from(root.querySelectorAll("img")).filter(function (i) {
      const src = i.getAttribute("src") || "";
      return !src.startsWith("data:");
    });
    await Promise.all([
      ...svgs.map(function (s) {
        return svgElementZuBild(s).catch(function (e) {
          console.warn("SVG konnte nicht konvertiert werden", e);
        });
      }),
      ...imgs.map(function (i) {
        return bildFuerWordVorbereiten(i).catch(function (e) {
          console.warn("Bild konnte nicht konvertiert werden", e);
        });
      }),
    ]);
    // Jodits internen Wert + Quelltextansicht (ACE) nachziehen, sonst laggt
    // dort der alte(bzw. blob-chen) Inhalt.
    try {
      if (typeof ed.synchronizeValues === "function") ed.synchronizeValues();
    } catch (e) {
      /* Jodit-Anno-Kopplung ohne synchronizeValues */
    }
  }

  /**
   * Copies prepared HTML natively via a selection so Word/LibreOffice receive
   * the CF_HTML clipboard format.
   *
   * The `copy` event is filled with the prepared HTML explicitly. Otherwise
   * Chromium serialises the hidden container with computed page styles (page
   * background, page font, rgb() colors); Word then pastes an unwanted page
   * background and may drop the intended text color.
   *
   * @param {any} html
   * @returns {unknown}
   */
  function kopiereUeberAuswahl(html) {
    const tmp = document.createElement("div");
    tmp.style.cssText = "position:fixed;left:-9999px;top:0;";
    tmp.innerHTML = html;
    document.body.appendChild(tmp);
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(tmp);
    sel.removeAllRanges();
    sel.addRange(range);
    let gesetzt = false;
    const setzen = function (e) {
      try {
        if (!e.clipboardData) return;
        e.clipboardData.setData("text/html", html);
        e.clipboardData.setData(
          "text/plain",
          tmp.innerText || tmp.textContent || "",
        );
        e.preventDefault();
        gesetzt = true;
      } catch (err) {}
    };
    document.addEventListener("copy", setzen, true);
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    document.removeEventListener("copy", setzen, true);
    sel.removeAllRanges();
    tmp.remove();
    return ok || gesetzt;
  }

  /**
   * Implements kopiereFormatierung.
   *
   * @param {any} ed
   * @returns {unknown}
   */
  function kopiereFormatierung(ed) {
    const msg = function (text) {
      try {
        // Source-derived values; review when the underlying legal basis changes.
        let toast = document.getElementById("jodit-toast");
        if (!toast) {
          toast = document.createElement("div");
          toast.id = "jodit-toast";
          toast.style.cssText =
            "position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:99999;background:#2c3e50;color:#fff;padding:10px 18px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.3);font-size:14px;opacity:0;transition:opacity .2s;";
          document.body.appendChild(toast);
        }
        toast.textContent = text;
        toast.style.opacity = "1";
        clearTimeout(toast._t);
        toast._t = setTimeout(function () {
          toast.style.opacity = "0";
        }, 2500);
      } catch (e) {
        try {
          ed.message.success(text);
        } catch (e2) {
          zeigeModal(text);
        }
      }
    };
    const erfolg = "Formatierter Text wurde in die Zwischenablage kopiert.";
    bereiteHtmlZumKopieren(ed).then(function (html) {
      // Word (Windows) liest das CF_HTML-Format. Die Async-Clipboard-API
      // verpackt HTML zusätzlich in <html>/<body>; dabei gehen in Word
      // Schriftfarben verloren. Der native Kopierweg über eine Auswahl
      // liefert Word-kompatibles HTML (LibreOffice funktioniert weiterhin).
      if (kopiereUeberAuswahl(html)) {
        msg(erfolg);
        return;
      }
      if (navigator.clipboard && window.ClipboardItem) {
        const item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([ed.editor.innerText], {
            type: "text/plain",
          }),
        });
        navigator.clipboard.write([item]).then(
          function () {
            msg(erfolg);
          },
          function (e) {
            console.warn("Clipboard API fehlgeschlagen", e);
            msg("Kopieren fehlgeschlagen.");
          },
        );
        return;
      }
      msg("Kopieren fehlgeschlagen.");
    });
  }

  /**
   * Implements ausrichten.
   *
   * @param {any} ed
   * @param {any} modus
   * @returns {unknown}
   */
  function ausrichten(ed, modus) {
    const cur = ed.selection.current();
    let target = cur && cur.nodeType === 1 ? cur : cur && cur.parentElement;
    const img =
      target &&
      (target.tagName === "IMG"
        ? target
        : (target.closest && target.closest("img")) ||
          (target.querySelector &&
          target.querySelectorAll("img").length === 1 &&
          !target.textContent.trim()
            ? target.querySelector("img")
            : null));
    if (img) {
      img.style.display = "block";
      img.style.marginTop = img.style.marginTop || "10px";
      img.style.marginBottom = img.style.marginBottom || "10px";
      img.style.marginLeft = modus === "left" ? "0" : "auto";
      img.style.marginRight = "auto";
      return;
    }
    ed.execCommand(modus === "left" ? "justifyLeft" : "justifyCenter");
  }

  /**
   * Applies an inline text/background color to the current selection.
   *
   * Only the selected text nodes are wrapped in `<span style="…">`; block
   * elements are never cloned or split. Jodit's own `commitStyle` path clones
   * styled block containers (for example `<div><p>…</p></div>`), which pulls
   * the text apart.
   *
   * @param {any} ed Jodit editor instance.
   * @param {string} farbe CSS color value.
   * @param {string} eigenschaft CSS property (`color` or `backgroundColor`).
   * @returns {boolean} `true` when the selection was changed.
   */
  function farbeInlineAnwenden(ed, farbe, eigenschaft) {
    const root = ed && ed.editor;
    if (!root || !farbe || farbe === "transparent") return false;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return false;
    const range = sel.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer)) return false;

    const spanErzeugen = function () {
      const span = document.createElement("span");
      span.style[eigenschaft] = farbe;
      return span;
    };

    // Cursor ohne Auswahl: leeres farbiges Span als Startpunkt einfügen.
    if (range.collapsed) {
      const span = spanErzeugen();
      span.appendChild(document.createTextNode("\uFEFF"));
      range.insertNode(span);
      const neu = document.createRange();
      neu.setStart(span.firstChild, span.firstChild.length);
      neu.collapse(true);
      sel.removeAllRanges();
      sel.addRange(neu);
      return true;
    }

    const teile = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.nodeValue) continue;
      if (!range.intersectsNode(node)) continue;
      let start = 0;
      let end = node.nodeValue.length;
      if (node === range.startContainer) start = range.startOffset;
      if (node === range.endContainer) end = range.endOffset;
      if (end <= start) continue;
      teile.push({ node: node, start: start, end: end });
    }
    if (!teile.length) return false;

    const spans = [];
    teile.forEach(function (teil) {
      const span = spanErzeugen();
      let node = teil.node;
      if (teil.end < node.nodeValue.length) node.splitText(teil.end);
      if (teil.start > 0) node = node.splitText(teil.start);
      node.parentNode.insertBefore(span, node);
      span.appendChild(node);
      spans.push(span);
    });

    // Auswahl über die neuen Spans wiederherstellen.
    const erstes = spans[0];
    const letztes = spans[spans.length - 1];
    const neu = document.createRange();
    if (erstes.firstChild) neu.setStart(erstes.firstChild, 0);
    else neu.setStartBefore(erstes);
    if (letztes.lastChild) {
      neu.setEnd(letztes.lastChild, letztes.lastChild.nodeValue.length);
    } else {
      neu.setEndAfter(letztes);
    }
    sel.removeAllRanges();
    sel.addRange(neu);
    return true;
  }

  /**
   * Kopiert den HTML-Quelltext des Editors in die Zwischenablage
   * (Toolbar-Button „Quelltext kopieren“).
   *
   * @param {any} ed Jodit-Instanz.
   * @returns {void}
   */
  function quelltextInZwischenablage(ed) {
    const html = (ed && ed.value) || "";
    const fertig = function () {
      if (typeof zeigeModal === "function")
        zeigeModal("Quelltext in die Zwischenablage kopiert.");
    };
    const fehler = function () {
      if (typeof zeigeModal === "function")
        zeigeModal(
          "Kopieren nicht möglich – bitte den Quelltext-Editor verwenden.",
        );
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(html).then(fertig).catch(fehler);
      return;
    }
    // Fallback ohne Clipboard-API (z. B. bei file://).
    try {
      const ta = document.createElement("textarea");
      ta.value = html;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      fertig();
    } catch (e) {
      fehler();
    }
  }

  /**
   * Ermöglicht das Skalieren von Belegen (Bild/SVG) im Editor per Maus.
   *
   * @param {any} editor Jodit-Instanz.
   * @returns {void}
   */
  function installBelegResize(editor) {
    if (!editor || !editor.editor || !editor.container) return;
    const root = editor.editor;
    const grob =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    const SIZE = grob ? 28 : 18;
    const ICON = grob ? 16 : 12;
    const handles = [];
    ["nw", "ne", "se", "sw"].forEach(function (corner) {
      const handle = document.createElement("div");
      handle.className = "beleg-resize-handle";
      handle.dataset.corner = corner;
      handle.title = "Ziehen, um die Größe des Belegs zu ändern";
      handle.setAttribute("aria-label", "Größe des Belegs ändern");
      handle.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        ICON +
        '" height="' +
        ICON +
        '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="21 15 21 21 15 21"></polyline><polyline points="3 9 3 3 9 3"></polyline><line x1="21" y1="21" x2="14" y2="14"></line><line x1="3" y1="3" x2="10" y2="10"></line></svg>';
      handle.style.cssText =
        "position:fixed;width:" +
        SIZE +
        "px;height:" +
        SIZE +
        "px;box-sizing:border-box;display:none;align-items:center;justify-content:center;background:#2c5f2d;color:#fff;border:2px solid #fff;border-radius:5px;box-shadow:0 1px 5px rgba(0,0,0,.35);cursor:" +
        (corner === "nw" || corner === "se" ? "nwse-resize" : "nesw-resize") +
        ";z-index:100000;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;";
      editor.container.appendChild(handle);
      handles.push(handle);
    });

    let activeTarget = null;
    let dragging = false;

    function findTarget(node) {
      if (!node || !root.contains(node)) return null;
      const el = node.nodeType === 1 ? node : node.parentElement;
      if (!el || typeof el.closest !== "function") return null;
      const media = el.closest("img, svg");
      if (media && root.contains(media)) {
        if (
          media.tagName.toLowerCase() === "svg" &&
          media.parentElement &&
          media.parentElement.closest("svg")
        ) {
          return null;
        }
        return media;
      }
      const wrap = el.closest(".beleg-vorschau");
      if (wrap && root.contains(wrap)) {
        return wrap.querySelector(":scope > svg, :scope > img");
      }
      return null;
    }

    function isHandleTarget(target) {
      return handles.some(function (handle) {
        return target === handle || handle.contains(target);
      });
    }

    function positionHandles(target) {
      if (!target || !target.isConnected) return;
      const rect = target.getBoundingClientRect();
      const positionen = {
        nw: [rect.left, rect.top],
        ne: [rect.right - SIZE, rect.top],
        se: [rect.right - SIZE, rect.bottom - SIZE],
        sw: [rect.left, rect.bottom - SIZE],
      };
      handles.forEach(function (handle) {
        const pos = positionen[handle.dataset.corner];
        handle.style.left = Math.max(0, Math.round(pos[0])) + "px";
        handle.style.top = Math.max(0, Math.round(pos[1])) + "px";
        handle.style.display = "flex";
      });
    }

    function hideHandles() {
      if (dragging) return;
      handles.forEach(function (handle) {
        handle.style.display = "none";
      });
    }

    function zeigeFuerZiel(target) {
      if (!target || !target.isConnected) return;
      activeTarget = target;
      positionHandles(target);
    }

    function syncEditor() {
      try {
        if (typeof editor.synchronizeValues === "function") {
          editor.synchronizeValues();
        }
      } catch (err) {}
      try {
        if (editor.e && typeof editor.e.fire === "function") {
          editor.e.fire("change");
        }
      } catch (err) {}
    }

    function clientXAus(ev) {
      if (ev.touches && ev.touches.length) return ev.touches[0].clientX;
      if (ev.changedTouches && ev.changedTouches.length) {
        return ev.changedTouches[0].clientX;
      }
      return ev.clientX;
    }

    function starteZiehen(handle, startEvent) {
      if (!activeTarget || !activeTarget.isConnected) return;
      if (startEvent.button !== undefined && startEvent.button !== 0) return;
      startEvent.preventDefault();
      startEvent.stopPropagation();
      dragging = true;
      const target = activeTarget;
      const startX = clientXAus(startEvent);
      const startWidth = target.getBoundingClientRect().width;
      const direction =
        handle.dataset.corner === "nw" || handle.dataset.corner === "sw"
          ? -1
          : 1;
      document.body.style.userSelect = "none";
      document.body.style.webkitUserSelect = "none";
      function onMove(ev) {
        ev.preventDefault();
        const dx = clientXAus(ev) - startX;
        const newWidth = Math.max(
          80,
          Math.round(startWidth + direction * dx),
        );
        target.style.width = newWidth + "px";
        target.style.height = "auto";
        positionHandles(target);
      }
      function onUp() {
        dragging = false;
        document.body.style.userSelect = "";
        document.body.style.webkitUserSelect = "";
        if (window.PointerEvent) {
          document.removeEventListener("pointermove", onMove, true);
          document.removeEventListener("pointerup", onUp, true);
          document.removeEventListener("pointercancel", onUp, true);
        } else {
          document.removeEventListener("mousemove", onMove, true);
          document.removeEventListener("mouseup", onUp, true);
          document.removeEventListener("touchmove", onMove, true);
          document.removeEventListener("touchend", onUp, true);
          document.removeEventListener("touchcancel", onUp, true);
        }
        syncEditor();
        if (activeTarget && activeTarget.isConnected) {
          positionHandles(activeTarget);
        }
      }
      if (window.PointerEvent) {
        document.addEventListener("pointermove", onMove, true);
        document.addEventListener("pointerup", onUp, true);
        document.addEventListener("pointercancel", onUp, true);
      } else {
        document.addEventListener("mousemove", onMove, true);
        document.addEventListener("mouseup", onUp, true);
        document.addEventListener("touchmove", onMove, { capture: true, passive: false });
        document.addEventListener("touchend", onUp, true);
        document.addEventListener("touchcancel", onUp, true);
      }
    }

    handles.forEach(function (handle) {
      if (window.PointerEvent) {
        handle.addEventListener("pointerdown", function (e) {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          starteZiehen(handle, e);
        });
      } else {
        handle.addEventListener("mousedown", function (e) {
          starteZiehen(handle, e);
        });
        handle.addEventListener(
          "touchstart",
          function (e) {
            starteZiehen(handle, e);
          },
          { passive: false },
        );
      }
    });

    function onDocMove(e) {
      if (dragging) return;
      if (e.pointerType === "touch") return;
      if (!handles[0] || !handles[0].isConnected) return;
      if (isHandleTarget(e.target)) {
        if (activeTarget && activeTarget.isConnected) {
          positionHandles(activeTarget);
          return;
        }
      }
      const target = findTarget(e.target);
      if (target) zeigeFuerZiel(target);
      else hideHandles();
    }

    function onDocDown(e) {
      if (dragging) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (isHandleTarget(e.target)) return;
      if (!handles[0] || !handles[0].isConnected) return;
      const target = findTarget(e.target);
      if (target) zeigeFuerZiel(target);
      else hideHandles();
    }

    function onDocTouchStart(e) {
      if (dragging) return;
      if (e.target && isHandleTarget(e.target)) return;
      if (!handles[0] || !handles[0].isConnected) return;
      const target = findTarget(e.target);
      if (target) zeigeFuerZiel(target);
      else hideHandles();
    }

    function onViewportChange() {
      if (dragging) return;
      if (
        activeTarget &&
        activeTarget.isConnected &&
        handles[0] &&
        handles[0].style.display !== "none"
      ) {
        positionHandles(activeTarget);
      }
    }

    if (window.PointerEvent) {
      document.addEventListener("pointermove", onDocMove, true);
      document.addEventListener("pointerdown", onDocDown, true);
    } else {
      document.addEventListener("mousemove", onDocMove, true);
      document.addEventListener("mousedown", onDocDown, true);
      document.addEventListener("touchstart", onDocTouchStart, {
        capture: true,
        passive: true,
      });
    }
    document.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
  }

  /**
   * Implements initJodit.
   *
   * @param {any} el
   * @returns {unknown}
   */
  function initJodit(el) {
    if (!el) return null;
    //~Jodit Guard: img/svg-Kindelemente = generierte Belege -> nicht als Editor
    // Source-derived values; review when the underlying legal basis changes.
    // z. B. lb8-2-bestellmenge, wo der Container die gerenderte Aufgabe
    // Source-derived values; review when the underlying legal basis changes.
    // JODIT-CUSTOM: Belege-Guard (nicht entfernen bei Updates)
    const hatBelege =
      el.querySelector && (el.querySelector("svg") || el.querySelector("img"));
    if (hatBelege && el.getAttribute("data-jodit-init") !== "1") return null;
    if (el.closest && el.closest(".jodit-workplace, .jodit-wysiwyg"))
      return null;
    if (isJodit(el)) return el._jodit;
    // Re-entrancy guard
    if (el._joditInitializing) return null;
    el._joditInitializing = true;
    // Stale cleanup (ohne destruct, um Duplikation zu vermeiden)
    // JODIT-CUSTOM: Stale-Cleanup ohne destruct (nicht entfernen bei Updates)
    if (el._jodit) {
      el._jodit = null;
      if (el.classList)
        el.classList.remove(
          "jodit-container",
          "jodit-container_editor",
          "jodit",
        );
      el.removeAttribute("contenteditable");
      // Entferne Jodit-DOM manuell
      const jw = el.querySelector && el.querySelector(".jodit-workplace");
      if (jw) jw.remove();
      const jt = el.querySelector && el.querySelector(".jodit-toolbar");
      if (jt) jt.remove();
      el.innerHTML = "";
    }
    const existing = el.innerHTML;
    el.removeAttribute("contenteditable");
    el.innerHTML = "";
    let editor = null;
    try {
      editor = Jodit.make(el, {
        height: "auto",
        minHeight: 120, // Source-derived values; review when the underlying legal basis changes.
        toolbar: true,
        toolbarAdaptive: false,
        // JODIT-CUSTOM: Schriftfarbe als erster Tab im Farb-Popup (statt Hintergrund)
        colorPickerDefaultTab: "color",
        // Kein externes CDN (cdnjs.cloudflare.com) - Ace und Beautify werden
        // Source-derived values; review when the underlying legal basis changes.
        // theme-idle_fingers, worker-html, ext-searchbox) an dieselbe Basis-URL an.
        // JODIT-CUSTOM: Cloudflare/CDN-Vermeidung (nicht entfernen bei Updates)
        // Source-derived values; review when the underlying legal basis changes.
        // von cdnjs.cloudflare.com (Datenabfluss!).
        sourceEditorCDNUrlsJS: ["js/libraries/ace.js"],
        beautifyHTMLCDNUrlsJS: [
          "js/libraries/beautify.min.js",
          "js/libraries/beautify-html.min.js",
        ],
        buttons: [
          "bold",
          "italic",
          "underline",
          "|",
          "fontsize",
          "brush",
          "paragraph",
          "|",
          "ul",
          "ol",
          "|",
          "beleg",
          "|",
          "alignLeft",
          "alignCenter",
          "|",
          "copyformat",
          "|",
          "loesungToggle",
          "drucken",
          "exportHTML",
          "quelltextKopieren",
          "source",
          "|",
          "undo",
          "redo",
        ],
        controls: {
          // JODIT-CUSTOM: Quelltext-Button im Hover als "Quelltext" beschriften
          source: {
            tooltip: "Quelltext",
          },
          // JODIT-CUSTOM: Lösung aus-/einblenden (nicht entfernen bei Updates)
          loesungToggle: {
            name: "Lösung aus-/einblenden",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
            tooltip:
              "Lösung ausblenden/einblenden – für Export ohne Lösung",
            exec: function (ed) {
              const ausgeblendet = toggleLoesung(ed);
              updateLoesungButton(ed, ausgeblendet);
            },
          },
          beleg: {
            name: "Beleg einfügen",
            icon: "📄",
            tooltip: "Beleg aus Sammlung einfügen",
            exec: function (ed) {
              einfuegenAusSammlungJodit(ed);
            },
          },
          drucken: {
            name: "Drucken",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"></path><rect x="2" y="9" width="20" height="8" rx="2" fill="currentColor"></rect><rect x="6" y="14" width="12" height="8" fill="#fff"></rect></svg>',
            tooltip: "Drucken",
            exec: function () {
              window.print();
            },
          },
          exportHTML: {
            name: "Als HTML speichern",            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
            tooltip: "Inhalt als HTML-Datei herunterladen",
            exec: function (ed) {
              try {
                // Source-derived values; review when the underlying legal basis changes.
                bereiteHtmlZumKopieren(ed).then(function (html) {
                  const blob = new Blob([html], {
                    type: "text/html;charset=utf-8",
                  });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = "page.html";
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(a.href);
                });
              } catch (e) {
                console.warn("HTML-Export fehlgeschlagen", e);
              }
            },
          },
          quelltextKopieren: {
            name: "Quelltext kopieren",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
            tooltip:
              "HTML-Quelltext in die Zwischenablage kopieren (z. B. für ByCS)",
            exec: function (ed) {
              quelltextInZwischenablage(ed);
            },
          },
          alignLeft: {
            name: "Linksbündig",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="17" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="17" y1="18" x2="3" y2="18"></line></svg>',
            tooltip: "Linksbündig ausrichten (Bild oder Absatz)",
            exec: function (ed) {
              ausrichten(ed, "left");
            },
          },
          alignCenter: {
            name: "Zentriert",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="10" x2="6" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="18" y1="18" x2="6" y2="18"></line></svg>',
            tooltip: "Zentriert ausrichten (Bild oder Absatz)",
            exec: function (ed) {
              ausrichten(ed, "center");
            },
          },
          copyformat: {
            name: "Formatierung kopieren",
            icon: '<svg xmlns="http://www.w3.org/2000/svg" height="18" width="18" viewBox="0 0 384 512"><path d="M48 448V64c0-8.8 7.2-16 16-16H224v80c0 17.7 14.3 32 32 32h80V448c0 8.8-7.2 16-16 16H64c-8.8 0-16-7.2-16-16zM64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V154.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0H64zm55 241.1c-3.8-12.7-17.2-19.9-29.9-16.1s-19.9 17.2-16.1 29.9l48 160c3 10.2 12.4 17.1 23 17.1s19.9-7 23-17.1l25-83.4 25 83.4c3 10.2 12.4 17.1 23 17.1s19.9-7 23-17.1l48-160c3.8-12.7-3.4-26.1-16.1-29.9s-26.1 3.4-29.9 16.1l-25 83.4-25-83.4c-3-10.2-12.4-17.1-23-17.1s-19.9 7-23 17.1l-25 83.4-25-83.4z"></path></svg>',
            tooltip: "Formatierten Text in die Zwischenablage kopieren",
            exec: function (ed) {
              kopiereFormatierung(ed);
            },
          },
        },
      });
      // Jodits inline min-width:200px entfernen, damit CSS (330px / 0 mobil) greift
      if (editor && editor.container) {
        editor.container.style.removeProperty("min-width");
      }
      installBelegResize(editor);
      // JODIT-CUSTOM: Text-/Hintergrundfarbe nur auf die Auswahl anwenden
      // (nicht entfernen bei Updates). Jodits eingebaute Farbbefehle nutzen
      // commitStyle, das bei verschachtelten, gestylten Blöcken (z. B.
      // <div><p>…</p></div>) das umgebende <div> klont und den Text auseinander
      // zieht. Deshalb die Befehle ersetzen und nur Textknoten umschließen.
      try {
        if (editor.commands && typeof editor.commands.delete === "function") {
          editor.commands.delete("forecolor");
          editor.commands.delete("background");
        }
        editor.registerCommand("forecolor", function (command, second, value) {
          farbeInlineAnwenden(editor, value, "color");
          return false;
        });
        editor.registerCommand("background", function (command, second, value) {
          farbeInlineAnwenden(editor, value, "backgroundColor");
          return false;
        });
      } catch (e) {
        console.warn("Farbbefehle konnten nicht ersetzt werden", e);
      }
      // Source-derived values; review when the underlying legal basis changes.
      // braucht sie, weil der Auswahl-Dialog den Fokus wegnimmt und Jodits
      // Source-derived values; review when the underlying legal basis changes.
      try {
        editor._letzteAuswahl = null;
        editor.e.on("selectionchange", function () {
          try {
            const rg = editor.s.range;
            if (rg && editor.container.contains(rg.commonAncestorContainer)) {
              editor._letzteAuswahl = rg.cloneRange();
            }
          } catch (ev) {}
        });
      } catch (ev) {}
    } catch (e) {
      console.error("Jodit.make failed", e);
      el._joditInitializing = false;
      el.innerHTML = existing;
      return null;
    }
    el._joditInitializing = false;
    if (existing && existing.trim() && existing.trim() !== "<br>") {
      try {
        editor.value = mitSeitenumbruch(existing);
      } catch (e) {
        console.warn("setValue failed", e);
      }
    }

    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // Trigger: Jodit 'change' UND MutationObserver am Editor-DOM (programmatische
    // Source-derived values; review when the underlying legal basis changes.
    // Source-derived values; review when the underlying legal basis changes.
    // weiteres Event, findet aber nichts mehr zu bereinigen.
    try {
      let konvertiereLaeuft = false;
      let konvertTimer = null;
      const brauchtBereinigung = function (v) {
        // Bewusst eingefuegte Vektor-Belege nicht als "zu bereinigen" werten.
        v = String(v || "").replace(
          /<svg[^>]*data-beleg-vektor[^>]*>[\s\S]*?<\/svg>/gi,
          "",
        );
        return (
          v.indexOf("blob:") > -1 ||
          v.indexOf("<svg") > -1 ||
          /<img[^>]+src=["'](?!data:)/i.test(v)
        );
      };
      const versucheKonvertierung = function () {
        if (konvertiereLaeuft) return;
        const domWert = editor.editor ? editor.editor.innerHTML : "";
        if (!brauchtBereinigung(editor.value) && !brauchtBereinigung(domWert))
          return;
        konvertiereLaeuft = true;
        editorZuBase64(editor).then(
          function () {
            konvertiereLaeuft = false;
          },
          function () {
            konvertiereLaeuft = false;
          },
        );
      };
      const losBereinigen = function () {
        clearTimeout(konvertTimer);
        konvertTimer = setTimeout(versucheKonvertierung, 600);
      };
      editor.events.on("change", losBereinigen);
      if (editor.editor && window.MutationObserver) {
        const mo = new MutationObserver(losBereinigen);
        mo.observe(editor.editor, {
          childList: true,
          subtree: true,
          attributes: true,
        });
        if (window.__joditBase64Observer) window.__joditBase64Observer.push(mo);
        else window.__joditBase64Observer = [mo];
      }
      // Source-derived values; review when the underlying legal basis changes.
      setTimeout(versucheKonvertierung, 400);
    } catch (e) {
      console.warn("Auto-Base64-Konvertierung nicht registriert", e);
    }

    el._jodit = editor;
    el._joditSrc = el.innerHTML;
    el._joditInitializing = false;
    managed.add(el);
    return editor;
  }

  window.JoditEditor = {
    init: initJodit,
    ensure: function (el) {
      if (!el) return null;
      if (isJodit(el)) return el._jodit;
      return initJodit(el);
    },
    setContent: function (el, html) {
      if (!el) return;
      let ed = isJodit(el) ? el._jodit : initJodit(el);
      if (ed) {
        clearLoesungState(ed);
        try {
          ed.value = mitSeitenumbruch(html || "");
        } catch (e) {
          console.warn("setContent failed", e);
          el.innerHTML = normalisiereUeberschriften(html || "");
        }
      } else {
        el.innerHTML = normalisiereUeberschriften(html || "");
      }
    },
    getHTML: function (el) {
      if (isJodit(el)) return el._jodit.value;
      return el ? el.innerHTML : "";
    },
    waehleBelegAusSammlung: function (optionen) {
      return einfuegenAusSammlungJodit(null, optionen);
    },
  };

  // MutationObserver: verwaltete Container nach innerHTML-Aenderungen neu initialisieren.
  // Jodit schreibt seinen Inhalt selbst in den Container zurueck; das ist durch isJodit() abgedeckt (kein Loop).
  let _joditTimer = null;
  const _joditObs = new MutationObserver(function () {
    clearTimeout(_joditTimer);
    _joditTimer = setTimeout(function () {
      managed.forEach(function (el) {
        if (!el.isConnected) {
          managed.delete(el);
          return;
        }
        if (!isJodit(el)) {
          initJodit(el);
          return;
        }
        if (el.innerHTML === el._joditSrc) return;
        const html = el.innerHTML;
        if (normHtml(html) !== normHtml(el._jodit.value)) {
          clearLoesungState(el._jodit);
          try {
            el._jodit.value = mitSeitenumbruch(html);
          } catch (e) {
            console.warn("Jodit value update failed", e);
          }
        }
        el._joditSrc = el.innerHTML;
      });
      document
        .querySelectorAll('[contenteditable="true"]')
        .forEach(function (el) {
          if (managed.has(el)) return;
          if (el.closest(".jodit-container, .jodit-wysiwyg")) return;
          // Source-derived values; review when the underlying legal basis changes.
          // Source-derived values; review when the underlying legal basis changes.
          if (
            el.hasAttribute("data-jodit-skip") ||
            el.closest('[data-jodit-skip="1"]')
          )
            return;
          // Source-derived values; review when the underlying legal basis changes.
          // Bilder (PNG-Daten-URLs) sind erzeugte Belege, keine Editier-Umgebung
          if (
            el.querySelector &&
            (el.querySelector("svg") || el.querySelector("img"))
          )
            return;
          //_doc Auch auf Diagramm-/Aufgabenblatt-Seiten (ApexCharts) kein Jodit:
          // Source-derived values; review when the underlying legal basis changes.
          if (window.ApexCharts) return;
          initJodit(el);
        });
    }, 300);
  });

  /**
   * Implements druckKopienAnlegen.
   *
   * @returns {unknown}
   */
  function druckKopienAnlegen() {
    if (document.querySelector(".druck-bereich")) return;
    managed.forEach(function (el) {
      if (!isJodit(el)) return;
      const d = document.createElement("div");
      d.className = "druck-bereich";
      d.innerHTML = el._jodit.value
        .replace(/<div class="seitenumbruch"[^>]*><\/div>/g, "")
        .replace(/<div class="seitenumbruch"[^>]*>[\s\S]*?<\/div>/g, "");
      document.body.appendChild(d);
    });
  }

  /**
   * Implements druckKopienEntfernen.
   *
   * @returns {unknown}
   */
  function druckKopienEntfernen() {
    document.querySelectorAll(".druck-bereich").forEach(function (d) {
      d.remove();
    });
  }

  window.addEventListener("beforeprint", druckKopienAnlegen);
  window.addEventListener("afterprint", druckKopienEntfernen);

  // JODIT-CUSTOM: window.print-Guard (nicht entfernen bei Updates)
  // In eingebetteten Webviews kann window.print schreibgeschützt sein
  // (z. B. OpenCode-In-App-Browser). Dann darf das Skript nicht abbrechen,
  // sonst wird die Editor-Initialisierung (initAll) nie erreicht.
  try {
    const nativePrint = window.print.bind(window);
    window.print = function () {
      druckKopienAnlegen();
      try {
        nativePrint();
      } finally {
        druckKopienEntfernen();
      }
    };
  } catch (e) {
    /* window.print nicht überschreibbar – beforeprint/afterprint übernehmen das */
  }

  // Source-derived values; review when the underlying legal basis changes.
  /**
   * Implements initAll.
   *
   * @returns {unknown}
   */
  function initAll() {
    document
      .querySelectorAll('[contenteditable="true"]')
      .forEach(function (el) {
        if (
          el.querySelector &&
          (el.querySelector("svg") || el.querySelector("img"))
        )
          return;
        //_doc Auf Diagramm-/Aufgabenblatt-Seiten (ApexCharts) ist der contenteditable
        // Source-derived values; review when the underlying legal basis changes.
        // Text-Editor. Jodit dort zu initialiseren fress.mit den Generator-Flows,
        // weil die Seite direkt innerHTML schreibt und Jodit zwischenspeichert.
        if (window.ApexCharts) return;
        initJodit(el);
      });
    _joditObs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
