"use strict";
/**
 * @file SCORM export for BwR-Kontle.
 *
 * Builds a SCORM 1.2 package from the standalone Kontle SCORM player in
 * `scorm-kontle/` and embeds the current account-number list from the page.
 */
(function () {
  "use strict";

  /** Lädt eine Datei als Text mit Cache-Revalidierung. */
  function ladeText(pfad) {
    return fetch(pfad, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) {
        throw new Error("Datei nicht gefunden: " + pfad);
      }
      return r.text();
    });
  }

  /** Startet den Download eines Blobs unter dem angegebenen Dateinamen. */
  function ladeHerunter(blob, dateiname) {
    if (typeof ladeDateiHerunter === "function") {
      ladeDateiHerunter(blob, dateiname);
      return;
    }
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

  /** Erstellt aus der aktuellen Kontenliste ein SCORM-Paket und lädt es herunter. */
  function exportiereKontleScorm() {
    if (
      !window.SCORMExport ||
      typeof window.SCORMExport.erstelleScormPaketBlob !== "function"
    ) {
      if (typeof zeigeModal === "function") {
        zeigeModal("SCORM-Export ist nicht geladen.");
      }
      return;
    }

    // Kontonummern aus der Seitenliste sammeln und bereinigen
    let konten = [];
    try {
      if (typeof wordList !== "undefined" && Array.isArray(wordList)) {
        let eindeutig = new Set();
        konten = wordList
          .map(function (k) {
            return String(k || "").trim();
          })
          .filter(function (k) {
            if (!/^[0-9]{4}$/.test(k) || eindeutig.has(k)) return false;
            eindeutig.add(k);
            return true;
          });
      }
    } catch (e) {
      konten = [];
    }
    if (!konten.length) {
      if (typeof zeigeModal === "function") {
        zeigeModal("Es wurden keine Kontonummern für das SCORM-Paket gefunden.");
      }
      return;
    }

    // Player-Dateien aus dem scorm-kontle-Ordner laden
    let basis = new URL("scorm-kontle/", document.baseURI).href;
    Promise.all([
      ladeText(basis + "index.html"),
      ladeText(basis + "styles.css"),
      ladeText(basis + "player.js"),
    ])
      // Paket mit eingebetteten Kontendaten bauen und herunterladen
      .then(function (texte) {
        let daten = {
          wordList: konten,
          runden: 3,
          versuche: 6,
        };
        let dataJs =
          "window.SCORM_DATA = " +
          JSON.stringify(daten).replace(/</g, "\\u003c") +
          ";\n";
        let paket = window.SCORMExport.erstelleScormPaketBlob({
          titel: "BwR-Kontle",
          id:
            "scorm_kontle_" +
            Date.now().toString(36) +
            Math.random().toString(36).slice(2, 8),
          dateiPraefix: "kontle",
          dateien: [
            { name: "index.html", data: texte[0] },
            { name: "styles.css", data: texte[1] },
            { name: "player.js", data: texte[2] },
            { name: "data.js", data: dataJs },
          ],
        });
        ladeHerunter(paket.blob, paket.dateiname);
        if (typeof zeigeModal === "function") {
          zeigeModal(
            "Das SCORM-Paket wurde erstellt:\n" +
              paket.dateiname +
              "\n\nLaden Sie die ZIP-Datei als Lernpaket in ByCS hoch.",
            "SCORM-Export",
          );
        }
      })
      // Fehler beim Export melden
      .catch(function (err) {
        console.error("SCORM-Export fehlgeschlagen:", err);
        if (typeof zeigeModal === "function") {
          zeigeModal(
            "Der SCORM-Export ist fehlgeschlagen:\n" +
              (err && err.message ? err.message : err),
            "SCORM-Export",
          );
        }
      });
  }

  window.exportiereKontleScorm = exportiereKontleScorm;
})();
