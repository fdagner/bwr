/**
 * @file Shared SCORM 1.2 export builder.
 *
 * Builds a self-contained SCORM 1.2 package (ZIP) from a list of normalized
 * business cases. The package contains a standalone practice player that
 * reports the achieved score to Moodle/ByCS via the SCORM 1.2 API.
 */
(function () {
  "use strict";

  function xmlEscape(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function normalisierePosten(liste) {
    if (!Array.isArray(liste)) return [];
    return liste
      .map(function (p) {
        return {
          konto: String(p && p.konto ? p.konto : "")
            .trim()
            .toUpperCase(),
          betrag: round2(Number(p && p.betrag) || 0),
        };
      })
      .filter(function (p) {
        return p.konto.length > 0;
      });
  }

  function normalisiereTeil(teil) {
    if (!teil) return null;
    if (teil.typ === "tabelle") {
      let zeilen = Array.isArray(teil.zeilen)
        ? teil.zeilen.map(function (z, ri) {
            return {
              label: String((z && z.label) || ""),
              trenn: !!(z && z.trenn),
              zellen: (Array.isArray(z && z.zellen) ? z.zellen : []).map(
                function (c, ci) {
                  let art =
                    c && c.art === "prozent"
                      ? "prozent"
                      : c && c.art === "leer"
                        ? "leer"
                        : "betrag";
                  if (!c || art === "leer") return { art: "leer" };
                  if (c.verweis) {
                    return { art: art, verweis: String(c.verweis) };
                  }
                  let zelle = {
                    art: art,
                    wert: round2(Number(c.wert) || 0),
                    fest: !!c.fest,
                  };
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
      let punkte = Math.max(
        1,
        schritte.length || Number(teil.punkte) || 1,
      );
      return {
        typ: "tabelle",
        titel: String(teil.titel || "Tabelle"),
        gruppe: String(teil.gruppe || ""),
        text: String(teil.text || ""),
        spalten: Array.isArray(teil.spalten)
          ? teil.spalten.map(String)
          : [],
        zeilen: zeilen,
        schritte: schritte,
        punkte: punkte,
      };
    }
    let soll = normalisierePosten(teil.soll);
    let haben = normalisierePosten(teil.haben);
    return {
      typ: "buchungssatz",
      titel: String(teil.titel || "Buchungssatz"),
      gruppe: String(teil.gruppe || ""),
      text: String(teil.text || ""),
      soll: soll,
      haben: haben,
      punkte: Math.max(
        1,
        Number(teil.punkte) || soll.length + haben.length || 1,
      ),
    };
  }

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
    return {
      text: String((fall && fall.text) || ""),
      teile: teile,
      maxPunkte: Math.max(1, maxPunkte),
    };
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

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function u16(arr, value) {
    arr.push(value & 0xff, (value >>> 8) & 0xff);
  }

  function u32(arr, value) {
    arr.push(
      value & 0xff,
      (value >>> 8) & 0xff,
      (value >>> 16) & 0xff,
      (value >>> 24) & 0xff,
    );
  }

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

  function erstelleZip(files) {
    let encoder = new TextEncoder();
    let now = dosZeit(new Date());
    let chunks = [];
    let centralChunks = [];
    let offset = 0;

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
  function baueManifest(titel, id) {
    let t = xmlEscape(titel);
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
      '      <file href="index.html"/>\n' +
      '      <file href="styles.css"/>\n' +
      '      <file href="player.js"/>\n' +
      '      <file href="data.js"/>\n' +
      "    </resource>\n" +
      "  </resources>\n" +
      "</manifest>\n"
    );
  }

  function ladeText(pfad) {
    return fetch(pfad + (pfad.indexOf("?") === -1 ? "?v=" + Date.now() : ""))
      .then(function (r) {
        if (!r.ok) throw new Error("Datei nicht gefunden: " + pfad);
        return r.text();
      });
  }

  function erstelleDateiname(praefix) {
    let d = new Date();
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

  function erstellePaketBlob(opts) {
    opts = opts || {};
    let faelle = (Array.isArray(opts.faelle) ? opts.faelle : []).map(
      normalisiereFall,
    );
    if (faelle.length === 0) {
      return Promise.reject(new Error("Keine Geschäftsvorfälle vorhanden."));
    }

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
      let manifest = baueManifest(titel, id);
      let blob = erstelleZip([
        { name: "imsmanifest.xml", data: manifest },
        { name: "index.html", data: templateTexte[0] },
        { name: "styles.css", data: templateTexte[1] },
        { name: "player.js", data: templateTexte[2] },
        { name: "data.js", data: dataJs },
      ]);
      return {
        blob: blob,
        dateiname: erstelleDateiname(opts.dateiPraefix),
        daten: daten,
      };
    });
  }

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

  function zeigeHinweis(text, titel) {
    if (typeof window.zeigeModal === "function") {
      window.zeigeModal(text, titel);
    } else {
      window.alert(text);
    }
  }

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
    exportiereScormPaket: exportiereScormPaket,
  };
})();
