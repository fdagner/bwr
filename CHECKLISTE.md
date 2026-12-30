# Test-Checkliste – meinBwR

Stand: 2026-12-29

**Spalten:** `Ich` = manuelle Prüfung durch dich, `OpenCode` = automatisierte Prüfung durch OpenCode.
Checkbox offen: `[ ]`, erledigt: `[x]`.
Hinweis: Die Exportlisten wurden aus den Seitenfunktionen zusammengestellt; einzelne Seiten können je nach Vorlage/Modul zusätzliche oder weniger Buttons anzeigen.

## Globale Funktionen (auf mehreren Seiten)

| Bereich      | Prüfpunkt                              | Erwartung                                                                    | Ich | OpenCode |
| ------------ | -------------------------------------- | ---------------------------------------------------------------------------- | --- | -------- |
| Navigation   | Menü / Unterseiten                     | Alle Menüpunkte öffnen die richtige Seite; mobile Navigation funktioniert.   | [x] | [ ]      |
| Unternehmen  | Modellunternehmen auswählen            | Auswahl wird übernommen; Name/Logo/Daten erscheinen auf den Seiten.          | [x] | [ ]      |
| Unternehmen  | Eigenes Unternehmen anlegen/bearbeiten | Anlegen, Logo, Speichern und Laden funktionieren.                            | [x] | [ ]      |
| Editor       | Formatierung                           | Fett/Kursiv, Schriftgröße, Listen, Ausrichtung und Tabelle funktionieren.    | [x] | [ ]      |
| Editor       | Beleg aus Sammlung einfügen            | Beleg wird an der Cursorposition eingefügt; Größe/Format stimmen.            | [x] | [ ]      |
| Editor       | Lösung aus-/einblenden                 | Lösungsteile werden ein-/ausgeblendet und bleiben bearbeitbar.               | [x] | [ ]      |
| Editor       | Drucken                                | Druckvorschau/Arbeitsblatt ist vollständig; Seitenumbrüche passen.           | [x] | [ ]      |
| Editor       | HTML-Datei speichern                   | HTML-Download funktioniert und öffnet sich korrekt.                          | [x] | [ ]      |
| Editor       | Quelltext kopieren                     | HTML-Quelltext landet vollständig in der Zwischenablage.                     | [x] | [ ]      |
| KI-Assistent | System-Prompt kopieren                 | Prompt wird vollständig in die Zwischenablage kopiert.                       | [x] | [ ]      |
| KI-Assistent | Vorschau                               | Vorschau öffnet/schließt und zeigt den vollständigen Prompt.                 | [x] | [ ]      |
| KI-Assistent | Externe Nutzung                        | Prompt lässt sich in einen KI-Chatbot einfügen und liefert passende Hilfe.   | [x] | [ ]      |
| Sammlung     | Speichern/Laden                        | Belege werden gespeichert, wieder geladen und aktualisiert.                  | [ ] | [ ]      |
| Sammlung     | Backup/Import                          | Backup exportieren und wieder importieren funktioniert.                      | [ ] | [ ]      |
| Exporte      | Dateinamen                             | Exportdateien haben sinnvolle Namen und keine kaputten Sonderzeichen.        | [ ] | [ ]      |
| Exporte      | Mobile Darstellung                     | Exportierte SVGs/HTML-Inhalte sind auf Android/Smartphone lesbar und bündig. | [ ] | [ ]      |

## Seiten

### belege.html – Belege erstellen: Rechnung, Kontoauszug, Quittung, Kassenbon &amp; mehr

| Funktion                                    | Erwartung                                                                                               | Ich | OpenCode |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                         | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                      | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                                                    | [ ] | [ ]      |
| Export: SVG                                 | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt.                    | [ ] | [ ]      |
| Export: SVG-Code                            | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt.                    | [ ] | [ ]      |
| Export: Zwischenablage                      | HTML-Quelltext wird in die Zwischenablage kopiert.                                                      | [ ] | [ ]      |
| Export: HTML-Datei                          | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.                                    | [ ] | [ ]      |
| Export: HTML-Code                           | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.                                    | [ ] | [ ]      |
| Export: Zwischenablage (Text)               | HTML-Quelltext wird in die Zwischenablage kopiert.                                                      | [ ] | [ ]      |
| Export: Zwischenablage (Grafik)             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                      | [ ] | [ ]      |
| Belege: Import                              | SVG-Import erkennt Beleg, Vorlage und Werte (Rabatt, Skonto, Eigentumsvorbehalt, Bezugskosten) korrekt. | [ ] | [ ]      |
| Belege: Rechnung/Angebot/Gutschrift         | Beleg erstellen, Vorlage wechseln, Beträge/Rabatt/Skonto/Eigentumsvorbehalt, Vorschau prüfen.           | [ ] | [ ]      |
| Belege: Kontoauszug                         | Kontoauszug erstellen und Vorschau prüfen.                                                              | [ ] | [ ]      |
| Belege: Quittung                            | Quittung erstellen und Vorschau prüfen.                                                                 | [ ] | [ ]      |
| Belege: Kassenbon                           | Kassenbon (klassisch/eBon/Taxi) erstellen und Vorschau prüfen.                                          | [ ] | [ ]      |
| Belege: Mail                                | Mail-Vorlage wählen, Felder füllen und Vorschau prüfen.                                                 | [ ] | [ ]      |
| Belege: Zeitungsartikel                     | Zeitungsartikel erstellen und Vorschau prüfen.                                                          | [ ] | [ ]      |
| Belege: Lohn-/Gehaltsabrechnung             | Lohnabrechnung/Ausbildungsvergütung erstellen und Vorschau prüfen.                                      | [ ] | [ ]      |
| Belege: Lohn-/Gehaltsjournal                | Lohnjournal erstellen und Vorschau prüfen.                                                              | [ ] | [ ]      |
| Belege: Lohnsteuertabelle                   | Lohnsteuertabelle erstellen und Vorschau prüfen.                                                        | [ ] | [ ]      |
| Belege: Lieferantenbewertung                | Lieferantenbewertung mit Layout/Platz/Sternen erstellen.                                                | [ ] | [ ]      |
| Belege: Bescheid                            | Bescheid (Grundsteuer, Abfall, Abwasser, Kfz) erstellen.                                                | [ ] | [ ]      |
| Belege: Mahnung                             | Mahnung erstellen und Vorschau prüfen.                                                                  | [ ] | [ ]      |
| Belege: Anlagenkarte                        | Anlagenkarte erstellen und Vorschau prüfen.                                                             | [ ] | [ ]      |
| Belege: Wertpapiere                         | Wertpapierabrechnung erstellen und Vorschau prüfen.                                                     | [ ] | [ ]      |
| Belege: Insolvenz                           | Insolvenzbekanntmachung erstellen und Vorschau prüfen.                                                  | [ ] | [ ]      |
| Export: Office / Zwischenablage (Grafik)    | Grafik wird für Word/OnlyOffice in die Zwischenablage kopiert.                                          | [ ] | [ ]      |
| Export: HTML-Datei / HTML-Code              | HTML-Datei bzw. HTML-Code wird korrekt erzeugt.                                                         | [ ] | [ ]      |
| Export: XRechnung                           | XRechnung-XML wird erzeugt und ist gültig.                                                              | [ ] | [ ]      |

### buchungssatz.html – Buchungssatz-Vorlage

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                               | [ ] | [ ]      |
| Export: Office                              | Inhalt wird für Word/OnlyOffice in die Zwischenablage kopiert.                     | [ ] | [ ]      |
| Export: HTML                                | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.               | [ ] | [ ]      |
| Export: Zwischenablage                      | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### ewb.html – Einzelwertberichtigung (EWB)

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### giftforstash.html – Stash-Pack-Generator

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Stash-Pack-Generator                        | Einstellungen und Generierung funktionieren.                                       | [ ] | [ ]      |

### hilfe.html – Hilfe

| Funktion                       | Erwartung                                                       | Ich | OpenCode |
| ------------------------------ | --------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole          | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole. | [ ] | [ ]      |
| Hilfe: Suche/Filter/Navigation | Hilfethemen lassen sich finden und aufklappen.                  | [ ] | [ ]      |
| Hilfe: Anleitungen/FAQ         | Links und Beispiele funktionieren.                              | [ ] | [ ]      |

### index.html – meinbwr.de

| Funktion                                 | Erwartung                                                                            | Ich | OpenCode |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | --- | -------- |
| Seite laden / Konsole                    | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                      | [ ] | [ ]      |
| Export: HTML                             | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.                 | [ ] | [ ]      |
| Export: Zwischenablage                   | HTML-Quelltext wird in die Zwischenablage kopiert.                                   | [ ] | [ ]      |
| Export: SVG herunterladen                | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt. | [ ] | [ ]      |
| Startseite: Showroom                     | Karten/Filter/Lightbox funktionieren; Vorschau öffnet die richtige Seite.            | [ ] | [ ]      |
| Startseite: Modellunternehmen verwalten  | Unternehmen auswählen/speichern; Überblick und Logo werden angezeigt.                | [ ] | [ ]      |
| Startseite: Export Unternehmensüberblick | HTML/Office/Quelltext-Export funktioniert.                                           | [ ] | [ ]      |
| Startseite: Tipp des Tages / Neuigkeiten | Inhalte werden korrekt angezeigt.                                                    | [ ] | [ ]      |

### kariert.html – Kariertes-Blatt-Generator

| Funktion                                    | Erwartung                                                                            | Ich | OpenCode |
| ------------------------------------------- | ------------------------------------------------------------------------------------ | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                      | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.   | [ ] | [ ]      |
| Export: Office                              | Inhalt wird für Word/OnlyOffice in die Zwischenablage kopiert.                       | [ ] | [ ]      |
| Export: SVG                                 | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt. | [ ] | [ ]      |

### kontenplan.html – Kontenplan-Vorlage

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |

### kontle.html – BwR-Kontle

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Export: HTML-Datei                          | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.               | [ ] | [ ]      |
| Export: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                       | [ ] | [ ]      |

### lb10-1-begriffe-abgrenzen.html – Begriffe abgrenzen

| Funktion                                        | Erwartung                                                                                                                               | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                                         | [x] | [x]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                                                      | [x] | [x]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                                                | [x] | [x]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                                           | [x] | [x]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                                                      | [x] | [x]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                                            | [x] | [x]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                                               | [x] | [x]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird inkl. leerer Ankreuztabelle (aus dem Editor) als Antwortvorlage erzeugt und ist vollständig/gültig. | [x] | [x]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                                                    | [x] | [x]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt.                         | [x] | [x]      |

### lb10-1-rechnungsabgrenzung.html – Rechnungsabgrenzung und Rückstellungen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [x] | [x]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [x] | [x]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [x] | [x]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [x] | [x]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x] | [x]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [x] | [x]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [x] | [x]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [x] | [x]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [x] | [x]      |

### lb10-2-kennzahlen-zeitvergleich.html – Kennzahlen im Zeitvergleich

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb10-2-kennzahlen.html – Bilanzanalyse Klasse 10 mit Kennzahlen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb10-3-betriebsabrechnungsbogen.html – Betriebsabrechnungsbogen BAB

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb10-4-fremdbezug.html – Eigenfertigung oder Fremdbezug

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb10-4-gewinnschwelle.html – Gewinnschwelle (Break-Even-Point)

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp Kurzantwort (XML)       | XML-Datei für Kurzantwort wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb10-4-teilkostenrechnung.html – Teilkostenrechnung

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [x] | [x]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [x] | [x]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [x] | [x]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [x] | [x]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x] | [x]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [x] | [x]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [x] | [x]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [x] | [x]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [x] | [x]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [x] | [x]      |
| Bepunktung                                      | Bepunktung der Aufgaben entspricht den Vorgaben (Freitext/KI und SCORM).                                        | [ ] | [x]      |

### lb7-1-einkommensarten.html – Einkommensarten

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-1-haushaltsplan.html – Haushaltsplan

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-1-infografik.html – Infografik-Generator

| Funktion                                    | Erwartung                                                                            | Ich | OpenCode |
| ------------------------------------------- | ------------------------------------------------------------------------------------ | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                      | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.   | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                                 | [ ] | [ ]      |
| Export: SVG                                 | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt. | [ ] | [ ]      |

### lb7-1-konsumgewohnheiten.html – Konsumgewohnheiten

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-1-prozentdiagramm.html – Prozentrechnen

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp (Lückentext, XML)   | Moodle-XML-Datei wird erzeugt und ist vollständig/gültig.                                                       | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-1-prozentrechnen.html – Prozentrechnen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Kurzantwort (XML)       | XML-Datei für Kurzantwort wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-1-zahlungsarten.html – Zahlungsarten

| Funktion                                       | Erwartung                                                                                                       | Ich | OpenCode |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                          | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren    | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen               | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage            | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp (Multiple-Choice, XML) | Moodle-XML-Datei wird erzeugt und ist vollständig/gültig.                                                       | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt            | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-2-funktionsbereiche.html – Funktionsbereiche

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-2-leitbild.html – Unternehmensphilosophie

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-2-name.html – Name eines Unternehmens

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-2-unternehmensziele.html – Unternehmensziele Generator

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-3-bilanz-erstellen.html – Bilanz erstellen

| Funktion                                      | Erwartung                                                                                                       | Ich | OpenCode |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                         | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren   | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                               | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen              | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage           | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML) | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt           | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-3-bilanz7.html – Eröffnungsbilanz Klasse 7

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-3-buchungsatz.html – Buchungssätze

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Drucken                             | Druckdialog öffnet; Arbeitsblatt-Layout ist vollständig und ohne abgeschnittene Inhalte.                        | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-3-inventar.html – Inventar

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### lb7-4-buchungslesen-werkstoffe.html – Buchungslesen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-4-einkauf.html – Einkauf

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-4-verkauf.html – Verkauf

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-4-vordruck.html – Vordruck Ausgangsrechnung

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Lückentext (cloze, XML)      | Moodle-XML-Datei wird erzeugt und ist vollständig/gültig.                                                       | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-5-eigenkapitalvergleich.html – Eigenkapitalvergleich

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb7-5-inventurdifferenzen.html – Inventurdifferenzen

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### lb8-1-abschlussbuchungssaetze.html – Abschlussbuchungssätze

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-anfangsbestand.html – Bestandskonten eröffnen

| Funktion                                      | Erwartung                                                                                                       | Ich | OpenCode |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                         | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren   | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                               | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen              | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage           | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                     | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML) | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt           | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-bestand.html – Bestandsveränderungen Werkstoffe

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                                                            | [ ] | [ ]      |
| Export: Office / Zwischenablage             | Inhalt wird für Word/OnlyOffice in die Zwischenablage kopiert.                                                  | [ ] | [ ]      |
| Export: HTML-Datei                          | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.                                            | [ ] | [ ]      |
| Export: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Drucken                             | Druckdialog öffnet; Arbeitsblatt-Layout ist vollständig und ohne abgeschnittene Inhalte.                        | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-bestandskonten.html – Abschluss Bestandskonten & SBK

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Drucken: T-Konten-Blatt                     | Druckdialog öffnet; T-Konten-Blatt ist vollständig.                                                             | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-einkauf.html – Einkauf Buchungssätze

| Funktion                                      | Erwartung                                                                                                       | Ich | OpenCode |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                         | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren   | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                               | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen              | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage           | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                     | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML) | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt           | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-erfolgskonten.html – Abschluss Erfolgskonten & GuV

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Drucken: T-Konten-Blatt                     | Druckdialog öffnet; T-Konten-Blatt ist vollständig.                                                             | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-guv.html – GuV-Abschluss

| Funktion                                      | Erwartung                                                                                                       | Ich | OpenCode |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                         | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren   | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                               | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen              | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage           | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML) | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt           | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-kontenplan.html – Kontenplan

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [ ] | [ ]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-laufende-buchung.html – Laufende Buchungen mit Kontonummern

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-1-rechnung-auswerten.html – Rechnung auswerten - Aufgaben mit Beleg

| Funktion                                        | Erwartung                                                                                                       | Ich                   | OpenCode              |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [x]                   | [x]                   |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [x]                   | [x]                   |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [x]                   | [x]                   |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [x]                   | [x]                   |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x]                   | [x]                   |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [x]                   | [x]                   |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [x]                   | [x]                   |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [x]                   | [x]                   |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [x]                   | [x]                   |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [x]                   | [x]                   |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [x] (nicht vorhanden) | [x] (nicht vorhanden) |

### lb8-2-angebotsvergleich.html – Angebotsvergleich

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [x] | [x]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [x] | [x]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [x] | [x]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [x] | [x]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x] | [x]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [x] | [x]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [x] | [x]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [x] | [x]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [x] | [x]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [x] | [x]      |

### lb8-2-bestellmenge.html – Optimale Bestellmenge BwR

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Kurzantwort (XML)       | XML-Datei für Kurzantwort wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-3-buchungmarketing.html – Marketing Buchungen

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-3-portfolioanalyse.html – Portfolioanalyse BCG-Matrix

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [x] | [x]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [x] | [x]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [x] | [x]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [x] | [x]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x] | [x]      |
| Export: PNG                                     | PNG wird heruntergeladen und ist vollständig/scharf.                                                            | [x] | [x]      |
| Export: SVG                                     | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt.                            | [x] | [x]      |
| Export: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [x] | [x]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [x] | [x]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [x] | [x]      |
| Export: Moodle-Fragetyp Freitext (essay, XML)   | XML-Datei für Freitext (essay) wird erzeugt und ist vollständig/gültig.                                         | [x] | [x]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [x] | [x]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [x] | [x]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [x] | [x]      |

### lb8-3-preisdifferenzierung.html – Preisdifferenzierung

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-3-preisstrategien.html – Preisstrategien

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-3-produktlebenszyklus.html – Produktlebenszyklus

| Funktion                                    | Erwartung                                                                            | Ich | OpenCode |
| ------------------------------------------- | ------------------------------------------------------------------------------------ | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                      | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.   | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.             | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                        | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                   | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                                 | [ ] | [ ]      |
| Export: SVG                                 | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt. | [ ] | [ ]      |
| Export: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                   | [ ] | [ ]      |

### lb8-3-vertriebswege.html – Vertriebswege

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-3-zielkonflikte.html – Marketingziele Zielbeziehungen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-4-ausgangsfrachten.html – Ausgangsfrachten Geschäftsfälle

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-4-verkauf.html – Verkauf

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-5-entgeltformen.html – Entgeltformen

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-5-lebenslauf.html – Lebenslauf

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### lb8-5-personalzusatzkosten.html – Personalzusatzkosten

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-6-buchungenstaat.html – Staat & Steuern Buchungssätze

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb8-6-gewerbesteuer.html – Gewerbesteuer berechnen

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-1-aufbauorganisation.html – Aufbauorganisation

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-1-fuehrung.html – Führungstechniken

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-1-fuehrungsstil.html – Führungsstile

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)     | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-1-organigramm.html – Organigramm Generator

| Funktion                                    | Erwartung                                                                            | Ich | OpenCode |
| ------------------------------------------- | ------------------------------------------------------------------------------------ | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                      | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.   | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.             | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                        | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                   | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                                 | [ ] | [ ]      |
| Export: SVG                                 | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt. | [ ] | [ ]      |
| Export: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                   | [ ] | [ ]      |

### lb9-2-abschreibungen.html – Lineare Abschreibung

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-2-abschreibungskreislauf.html – Abschreibungskreislauf

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-2-investitionsrechnung.html – Investitionsrechnung

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-2-sachanlagen.html – Kauf hochwertiger Sachanlagen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-2-weiterebuchungen.html – Reparaturen, Miete, Versicherungen: Buchungssätze

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-3-buchungenkreditbereich.html – Kreditaufnahme und Bankspesen: Buchungssätze

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-3-darlehen.html – Darlehen

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-3-kreditvergleich.html – Kreditvergleich

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-3-lieferantenkredit.html – Lieferantenkredit

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: PNG (Zeitstrahl)                        | PNG wird heruntergeladen und ist vollständig/scharf.                                                            | [ ] | [ ]      |
| Export: SVG (Zeitstrahl)                        | SVG wird heruntergeladen, vollständig und auf Desktop/Smartphone bündig dargestellt.                            | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-4-aktienkurs.html – Aktienkurs-Generator mit Diagramm &amp; fertiger Aufgabe

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-4-buchungenkapitalanlage.html – Zinserträge, Vermietung, Verpachtung: Buchungssätze

| Funktion                                    | Erwartung                                                                                                       | Ich | OpenCode |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                   | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt         | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-4-magischesdreieck.html – Magisches Dreieck der Geldanlage

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Zuordnung (XML)         | XML-Datei für Zuordnung wird erzeugt und ist vollständig/gültig.                                                | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### lb9-4-zinsformel.html – Zinsformel-Generator

| Funktion                                        | Erwartung                                                                                                       | Ich | OpenCode |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                           | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                                                 | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren     | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen.                              | [ ] | [ ]      |
| Editor: Drucken                                 | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.                                        | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen                | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                                                   | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage             | HTML-Quelltext wird in die Zwischenablage kopiert.                                                              | [ ] | [ ]      |
| Export: SCORM-Paket (ZIP)                       | ZIP-Paket wird erzeugt und enthält ein gültiges SCORM-Paket.                                                    | [ ] | [ ]      |
| Export: Moodle-Fragetyp KI-Freitext (XML)       | XML-Datei für KI-Freitext wird erzeugt und ist vollständig/gültig.                                              | [ ] | [ ]      |
| Export: Moodle-Fragetyp Lückentext (cloze, XML) | XML-Datei für Lückentext (cloze) wird erzeugt und ist vollständig/gültig.                                       | [ ] | [ ]      |
| Export: KI-Feedback (Aufgabe) / Prompt kopieren | Prompt und Bepunktungsschema werden korrekt kopiert.                                                            | [ ] | [ ]      |
| KI-Assistent/Chatbot: System-Prompt             | Prompt wird korrekt in die Zwischenablage kopiert; Vorschau öffnet/schließt und zeigt den vollständigen Prompt. | [ ] | [ ]      |

### news.html – Neuigkeiten

| Funktion              | Erwartung                                                       | Ich | OpenCode |
| --------------------- | --------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole. | [ ] | [ ]      |
| News: Anzeige         | Neuigkeiten und Datumsgruppierung werden korrekt angezeigt.     | [ ] | [ ]      |

### parameter-uebersicht.html – Parameter &amp; Kennzahlen

| Funktion                          | Erwartung                                                       | Ich | OpenCode |
| --------------------------------- | --------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole             | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole. | [ ] | [ ]      |
| Parameterübersicht: Anzeige/Suche | Werte und Gruppierungen werden korrekt angezeigt.               | [ ] | [ ]      |

### pwb.html – Pauschalwertberichtigung (PWB)

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### sammlung.html – Sammlung

| Funktion                         | Erwartung                                                        | Ich | OpenCode |
| -------------------------------- | ---------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole            | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.  | [ ] | [ ]      |
| Sammlung: Belege anzeigen/suchen | Gespeicherte Belege werden korrekt aufgelistet.                  | [ ] | [ ]      |
| Sammlung: Export/Import/Backup   | Export/Import der Sammlung funktioniert; Daten bleiben erhalten. | [ ] | [ ]      |
| Sammlung: Löschen                | Einzelne Einträge und Sammlung lassen sich löschen.              | [ ] | [ ]      |

### t-konto.html – T-Konto-Vorlage

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Editor: Drucken                             | Druckdialog öffnet; Arbeitsblatt ist vollständig und korrekt formatiert.           | [ ] | [ ]      |
| Editor: HTML-Datei herunterladen            | HTML-Datei wird heruntergeladen und zeigt den Inhalt korrekt.                      | [ ] | [ ]      |
| Editor: Quelltext in Zwischenablage         | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

### vollkostenrechnung.html – Vollkostenrechnung

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |

### vorkontierung.html – Vorkontierung

| Funktion                                    | Erwartung                                                                          | Ich | OpenCode |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | --- | -------- |
| Seite laden / Konsole                       | Seite lädt vollständig, keine JavaScript-Fehler in der Konsole.                    | [ ] | [ ]      |
| Aufgabe/Inhalt erstellen bzw. aktualisieren | Neue Zufallswerte/Aufgabe wird erzeugt; Werte, Aufgabe und Lösung passen zusammen. | [ ] | [ ]      |
| Export: PNG                                 | PNG wird heruntergeladen und ist vollständig/scharf.                               | [ ] | [ ]      |
| Export: Office                              | Inhalt wird für Word/OnlyOffice in die Zwischenablage kopiert.                     | [ ] | [ ]      |
| Export: HTML                                | HTML-Datei wird heruntergeladen und zeigt den Inhalt vollständig an.               | [ ] | [ ]      |
| Export: Zwischenablage                      | HTML-Quelltext wird in die Zwischenablage kopiert.                                 | [ ] | [ ]      |

## Abschluss / Gesamtprüfung

| Prüfpunkt                     | Erwartung                                                     | Ich | OpenCode |
| ----------------------------- | ------------------------------------------------------------- | --- | -------- |
| Alle Seiten durchgegangen     | Jede Seite aus dieser Checkliste wurde geprüft.               | [ ] | [ ]      |
| Gefundene Fehler dokumentiert | Fehler sind mit Seite, Funktion und Reproduktion notiert.     | [ ] | [ ]      |
| Behobene Fehler nachgetestet  | Nach Korrekturen erneut geprüft.                              | [ ] | [ ]      |
| Mobile Stichprobe             | Mindestens 5 verschiedene Seiten/Exporte auf Android geprüft. | [ ] | [ ]      |
| Keine offenen Konsolenfehler  | Keine kritischen Fehler auf den geprüften Seiten.             | [ ] | [ ]      |
