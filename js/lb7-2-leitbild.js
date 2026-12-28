/**
 * @file Mission statement (Leitbild) generator for Lernbereich 7.2.
 *
 * Draws random industries, companies and sentences to build mission statements
 * with economic, ecological and social goals, renders the worksheets and
 * solutions, builds the AI assistant prompt and exports the tasks as a Moodle
 * essay question.
 *
 * Depends on: shuffle(), pick(), zeigeModal()
 * Used by: see including page
 */

// ============================================================================
// GLOBAL VARIABLES
// ============================================================================
// One entry per generated mission statement.
let letzteGenerierteAufgaben = [];

// ============================================================================
// INDUSTRIES WITH FICTIONAL COMPANY NAMES
// ============================================================================
const branchen = [
  {
    id: "baeckerei",
    label: "Bäckerei",
    unternehmenstyp: "produktion",
    firmen: [
      "Bäckerei Goldkruste",
      "Bäckerei Sonnenkorn",
      "Landbäckerei Huber & Söhne",
      "Bäckerei Frischwerk",
      "Backstube Kornfeld",
      "Bäckerei Waldmeister",
    ],
    intro: [
      "Die {firma} wurde vor über 30 Jahren als kleiner Familienbetrieb gegründet und hat sich seitdem zu einer bekannten Handwerksbäckerei in der Region entwickelt.",
      "Als traditionelle Handwerksbäckerei steht die {firma} seit Generationen für ehrliches Handwerk und hochwertige Backwaren.",
      "Die {firma} backt seit vielen Jahren täglich frische Backwaren für ihre Kundinnen und Kunden in der Region.",
      "Gegründet von einem leidenschaftlichen Bäckermeister, ist die {firma} heute aus dem Alltag der Region nicht mehr wegzudenken.",
    ],
  },
  {
    id: "schreinerei",
    label: "Schreinerei / Handwerk",
    unternehmenstyp: "produktion",
    firmen: [
      "Schreinerei Holzgeist",
      "Tischlerei Maier & Partner",
      "Holzwerkstatt Bergmann",
      "Schreinerei Eichwald",
      "Tischlerei Fichtenau",
      "Holzbau Steingraber",
    ],
    intro: [
      "Die {firma} ist ein mittelständischer Handwerksbetrieb mit langjähriger Erfahrung in der Holzverarbeitung und Möbelherstellung.",
      "Als Familienbetrieb in zweiter Generation fertigt die {firma} individuelle Möbel und Innenausbauten für private und gewerbliche Kunden.",
      "Die {firma} verbindet seit ihrer Gründung traditionelles Handwerk mit modernen Fertigungsmethoden.",
      "Mit über zwei Dutzend erfahrenen Fachkräften fertigt die {firma} maßgeschneiderte Holzprodukte für Kunden aus der ganzen Region.",
    ],
  },
  {
    id: "it",
    label: "IT / Dienstleistung",
    unternehmenstyp: "dienst",
    firmen: [
      "Digitalwerk GmbH",
      "NetSolutions Müller",
      "TechWave IT-Services",
      "Bytes & Berg GmbH",
      "Softline Solutions",
      "Datacraft GmbH",
    ],
    intro: [
      "Die {firma} ist ein modernes IT-Dienstleistungsunternehmen und unterstützt kleine und mittelständische Betriebe bei der Digitalisierung.",
      "Als innovatives Technologieunternehmen entwickelt die {firma} seit Jahren maßgeschneiderte Softwarelösungen für Unternehmen aus der Region.",
      "Die {firma} wurde von jungen Fachleuten gegründet und hat sich auf IT-Beratung und digitale Dienstleistungen spezialisiert.",
      "Mit einem erfahrenen Team aus Entwicklerinnen, Beratern und Designern begleitet die {firma} ihre Kunden durch den digitalen Wandel.",
    ],
  },
  {
    id: "hotel",
    label: "Hotel / Gastronomie",
    unternehmenstyp: "dienst",
    firmen: [
      "Hotel Bergblick",
      "Gasthof zur Linde",
      "Landhotel Sonnenhang",
      "Gasthaus Waldfrieden",
      "Pension Alpenrose",
      "Hotel Seeblick",
    ],
    intro: [
      "Das {firma} liegt mitten in der bayerischen Landschaft und empfängt seine Gäste seit vielen Jahren mit herzlicher Gastfreundschaft.",
      "Als familiengeführtes Haus legt das {firma} großen Wert auf persönlichen Service und regionale Küche.",
      "Das {firma} bietet seinen Gästen eine entspannte Atmosphäre – fernab vom Alltag, mitten in der Natur.",
      "Seit seiner Eröffnung ist das {firma} ein beliebtes Ziel für Erholungssuchende und Geschäftsreisende gleichermaßen.",
    ],
  },
  {
    id: "gartenbau",
    label: "Gartenbau / Landwirtschaft",
    unternehmenstyp: "produktion",
    firmen: [
      "Gärtnerei Grünzeit",
      "Hofgut Feldblume",
      "Gartenbau Steinmetz",
      "Naturhof Brunntal",
      "Gärtnerei Blütenreich",
      "Landgut Grüntal",
    ],
    intro: [
      "Die {firma} bewirtschaftet seit mehreren Generationen ihre Felder und Gewächshäuser in der Region und versorgt den lokalen Markt mit frischem Gemüse und Pflanzen.",
      "Als ökologisch ausgerichteter Betrieb setzt die {firma} auf naturnahe Anbaumethoden und kurze Wege vom Feld zum Kunden.",
      "Die {firma} verbindet moderne Anbautechnik mit einem tiefen Respekt für Natur und Boden.",
      "Mit einer langen Tradition in der Pflanzenanzucht hat sich die {firma} als verlässlicher Partner für Privatgärten und Kommunen etabliert.",
    ],
  },
  {
    id: "einzelhandel",
    label: "Einzelhandel",
    unternehmenstyp: "dienst",
    firmen: [
      "Kaufhaus Stadtmitte",
      "Markt am Tor",
      "Handelshaus Keller",
      "Fachmarkt Zentral",
      "Warenhaus Breitmayer",
      "Einkaufshaus Löwenmarkt",
    ],
    intro: [
      "Die {firma} ist seit Jahrzehnten eine feste Größe im regionalen Einzelhandel und bietet seinen Kundinnen und Kunden ein breites Sortiment.",
      "Als inhabergeführtes Handelshaus legt die {firma} besonderen Wert auf persönliche Beratung und ein sorgfältig ausgewähltes Warenangebot.",
      "Die {firma} versteht sich als Nahversorger der Region und möchte für seine Kunden immer der erste Ansprechpartner sein.",
      "Gegründet als kleines Fachgeschäft, ist die {firma} heute ein modernes Einkaufsziel mit einem vielfältigen Angebot für die ganze Familie.",
    ],
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    id: "metallbau",
    label: "Metallverarbeitung / Maschinenbau",
    unternehmenstyp: "produktion",
    firmen: [
      "Metallwerk Kastner GmbH",
      "Präzisionsbau Feldner",
      "Maschinenfabrik Steiner & Co.",
      "Stahlwerk Haberland",
      "Metallbau Kronauer",
      "Feinmechanik Bergtal GmbH",
    ],
    intro: [
      "Die {firma} ist ein mittelständisches Produktionsunternehmen und stellt seit Jahrzehnten Metallteile und Baugruppen für Industrie und Handwerk her.",
      "Als spezialisierter Zulieferer beliefert die {firma} Kunden aus der Automobil-, Maschinen- und Elektrobranche mit präzise gefertigten Metallkomponenten.",
      "Die {firma} wurde als Familienbetrieb gegründet und hat sich durch hohe Fertigungsqualität und zuverlässige Lieferzeiten einen guten Ruf erarbeitet.",
      "Mit modernen CNC-Maschinen und einem erfahrenen Fachteam fertigt die {firma} anspruchsvolle Metallteile nach Kundenzeichnung.",
    ],
  },
  {
    id: "kunststoff",
    label: "Kunststoff- / Verpackungsproduktion",
    unternehmenstyp: "produktion",
    firmen: [
      "Kunststoffwerk Dornau GmbH",
      "Packtech Riedel",
      "Formgebung Westner & Söhne",
      "Plastiform GmbH",
      "Verpackungswerk Lichtfeld",
      "Polyform Technik GmbH",
    ],
    intro: [
      "Die {firma} produziert Kunststoffteile und Verpackungslösungen für Kunden aus Lebensmittel-, Medizin- und Industriebranchen.",
      "Als modernes Produktionsunternehmen fertigt die {firma} maßgeschneiderte Verpackungen und Formteile aus Kunststoff für Kunden aus aller Welt.",
      "Die {firma} verbindet seit ihrer Gründung hohe Produktionseffizienz mit dem Anspruch, immer umweltfreundlichere Materialien und Prozesse einzusetzen.",
      "Mit einer eigenen Entwicklungsabteilung und modernsten Spritzgussmaschinen ist die {firma} ein gefragter Partner in der Verpackungsbranche.",
    ],
  },
  {
    id: "lebensmittel",
    label: "Lebensmittelproduktion",
    unternehmenstyp: "produktion",
    firmen: [
      "Molkerei Bergfrisch GmbH",
      "Fleischerei Waldmann & Söhne",
      "Lebensmittelwerk Grundtal",
      "Käserei Alpenglück",
      "Konservenfabrik Röthlein",
      "Nudelfabrik Sonnental",
    ],
    intro: [
      "Die {firma} produziert hochwertige Lebensmittel und beliefert Supermärkte, Großküchen und Direktkunden in der gesamten Region.",
      "Als regionaler Lebensmittelproduzent setzt die {firma} auf kurze Lieferketten, frische Zutaten und schonende Verarbeitungsmethoden.",
      "Die {firma} verarbeitet seit vielen Jahren Rohstoffe aus der Region zu schmackhaften Produkten – mit viel Sorgfalt und ohne unnötige Zusatzstoffe.",
      "Gegründet als kleiner Familienbetrieb, hat sich die {firma} zu einem wichtigen Lebensmittelproduzenten für die Region entwickelt.",
    ],
  },
  {
    id: "druckerei",
    label: "Druckerei / Medienproduktion",
    unternehmenstyp: "produktion",
    firmen: [
      "Druckerei Farbwerk GmbH",
      "Medienhaus Lettner",
      "Printcenter Bergmann",
      "Druckwerk Südtal",
      "Grafik & Druck Vogel",
      "Offsetdruck Steinmetz GmbH",
    ],
    intro: [
      "Die {firma} produziert Druckerzeugnisse aller Art – von Flyern und Broschüren bis hin zu Verpackungsdrucken für die Industrie.",
      "Als moderner Druckdienstleister verbindet die {firma} handwerkliches Können mit digitaler Drucktechnik auf höchstem Niveau.",
      "Die {firma} begleitet ihre Kunden von der Idee bis zum fertigen Druckprodukt und legt dabei besonderen Wert auf Termintreue und Qualität.",
      "Seit ihrer Gründung ist die {firma} ein verlässlicher Partner für Unternehmen, Behörden und Privatpersonen in der Region.",
    ],
  },
  {
    id: "textil",
    label: "Textil- / Bekleidungsproduktion",
    unternehmenstyp: "produktion",
    firmen: [
      "Textilfabrik Weberhof GmbH",
      "Nähwerk Sonnfeld",
      "Bekleidungswerk Kistler",
      "Strickerei Alpenmode",
      "Textilmanufaktur Brunntal",
      "Weberei Feldkamp GmbH",
    ],
    intro: [
      "Die {firma} stellt Textilien und Bekleidung für den Groß- und Einzelhandel her und legt dabei besonderen Wert auf Qualität und faire Produktionsbedingungen.",
      "Als traditionsreicher Textilbetrieb produziert die {firma} Stoffe, Arbeitskleidung und Heimtextilien für Kunden aus dem In- und Ausland.",
      "Die {firma} verbindet moderne Produktionstechnik mit dem Anspruch, Textilien herzustellen, die langlebig, fair und so umweltfreundlich wie möglich sind.",
      "Gegründet als Familienmanufaktur, hat sich die {firma} zu einem angesehenen Produktionsbetrieb mit über 80 Mitarbeiterinnen und Mitarbeitern entwickelt.",
    ],
  },
  {
    id: "holzverarbeitung",
    label: "Holzverarbeitung / Sägewerk",
    unternehmenstyp: "produktion",
    firmen: [
      "Sägewerk Waldtal GmbH",
      "Holzwerk Berghammer",
      "Forstbetrieb & Säge Gruber",
      "Holzmanufaktur Tannengrün",
      "Bretterwerk Fichtelbach",
      "Holzindustrie Bergkiefer GmbH",
    ],
    intro: [
      "Die {firma} verarbeitet heimisches Holz zu Schnittholz, Balken und Holzprodukten für den Bau- und Handwerksbereich.",
      "Als regionaler Forstbetrieb und Sägewerk bezieht die {firma} ihr Holz ausschließlich aus nachhaltig bewirtschafteten Wäldern der Region.",
      "Die {firma} steht für ressourcenschonende Holzverarbeitung – von der Fällung bis zum fertigen Produkt bleibt alles in der Region.",
      "Seit mehreren Generationen bewirtschaftet und verarbeitet die {firma} Holz aus der Region und versorgt das lokale Handwerk mit hochwertigen Materialien.",
    ],
  },
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const saetze_okon = [
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "alle",
    satz: "Unser wichtigstes Ziel ist es, langfristig Gewinne zu erwirtschaften, um den Betrieb für die Zukunft zu sichern.",
    kw: "Gewinn erwirtschaften",
  },
  {
    typ: "alle",
    satz: "Wir wollen unseren Umsatz kontinuierlich steigern, um weiter in unser Unternehmen investieren zu können.",
    kw: "Umsatz steigern",
  },
  {
    typ: "alle",
    satz: "Durch effiziente Abläufe und sorgfältige Planung halten wir unsere Kosten so niedrig wie möglich, ohne dabei an Qualität zu sparen.",
    kw: "Kosten senken / Effizienz",
  },
  {
    typ: "alle",
    satz: "Wir möchten unseren Marktanteil ausbauen und für noch mehr Kundinnen und Kunden die erste Wahl sein.",
    kw: "Marktanteil erhöhen",
  },
  {
    typ: "alle",
    satz: "Zufriedene Kundinnen und Kunden sind unser größtes Kapital – daher legen wir höchsten Wert auf Qualität und freundlichen Service.",
    kw: "Kundenzufriedenheit / Qualität",
  },
  {
    typ: "alle",
    satz: "Durch ein attraktives Preis-Leistungs-Verhältnis wollen wir unsere Kunden langfristig an uns binden.",
    kw: "Kundenbindung / Preis-Leistung",
  },
  {
    typ: "alle",
    satz: "Ein stabiler Gewinn sichert nicht nur das Unternehmen selbst, sondern auch die Arbeitsplätze unserer Mitarbeiterinnen und Mitarbeiter.",
    kw: "Gewinn / Arbeitsplatzsicherung",
  },
  {
    typ: "alle",
    satz: "Unser Ziel ist solides, planbares Wachstum – durch Verlässlichkeit und Vertrauen, nicht auf Kosten der Qualität.",
    kw: "nachhaltiges Wachstum",
  },
  {
    typ: "alle",
    satz: "Wir analysieren regelmäßig unsere Leistungen und Zahlen, um Verbesserungspotenziale frühzeitig zu erkennen und umzusetzen.",
    kw: "Controlling / Leistungsoptimierung",
  },
  {
    typ: "alle",
    satz: "Termintreue und Zuverlässigkeit sind für uns keine leeren Versprechen, sondern die Grundlage jeder guten Geschäftsbeziehung.",
    kw: "Termintreue / Zuverlässigkeit",
  },
  {
    typ: "alle",
    satz: "Durch gezielte Werbung und einen starken Markenauftritt wollen wir unseren Bekanntheitsgrad steigern und neue Zielgruppen ansprechen.",
    kw: "Marketing / Markenbekanntheit",
  },
  {
    typ: "alle",
    satz: "Um unsere Wettbewerbsposition zu stärken, beobachten wir den Markt genau und passen unser Angebot regelmäßig an.",
    kw: "Marktbeobachtung / Wettbewerbsfähigkeit",
  },
  {
    typ: "alle",
    satz: "Wir streben eine hohe Wiederkaufsrate an – ein Kunde, der einmal bei uns kauft, soll gerne wiederkommen.",
    kw: "Kundenbindung / Wiederkaufsrate",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "produktion",
    satz: "Wir investieren regelmäßig in neue Maschinen und Fertigungsanlagen, um unsere Produktionskapazität und Qualität weiter zu steigern.",
    kw: "Investitionen in Maschinen",
  },
  {
    typ: "produktion",
    satz: "Wir setzen auf eine schlanke Produktion ohne Verschwendung – jeder Arbeitsschritt soll einen echten Mehrwert schaffen.",
    kw: "Produktionseffizienz",
  },
  {
    typ: "produktion",
    satz: "Durch den Einsatz moderner Planungssoftware optimieren wir unsere Lagerbestände und vermeiden teure Überproduktion.",
    kw: "Lageroptimierung / Kostenreduktion",
  },
  {
    typ: "produktion",
    satz: "Wir pflegen enge Beziehungen zu unseren Rohstofflieferanten, um stabile Einkaufspreise und zuverlässige Materialversorgung zu sichern.",
    kw: "Lieferantenmanagement",
  },
  {
    typ: "produktion",
    satz: "Ein breites Produktspektrum und kurze Lieferzeiten ermöglichen es uns, schnell und flexibel auf Aufträge zu reagieren.",
    kw: "Flexibilität / Lieferfähigkeit",
  },
  {
    typ: "produktion",
    satz: "Durch strenge Qualitätskontrollen stellen wir sicher, dass jedes unserer Produkte den hohen Anforderungen unserer Kunden entspricht.",
    kw: "Qualitätssicherung / Kontrolle",
  },
  {
    typ: "produktion",
    satz: "Wir entwickeln unser Produktangebot ständig weiter, um den sich verändernden Anforderungen des Marktes gerecht zu werden.",
    kw: "Produktentwicklung / Innovation",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "dienst",
    satz: "Wir investieren gezielt in moderne Software und digitale Werkzeuge, um unsere Dienstleistungen effizienter und besser zu machen.",
    kw: "Investitionen in Technologie",
  },
  {
    typ: "dienst",
    satz: "Durch individuelle Beratung und maßgeschneiderte Lösungen heben wir uns von Mitbewerbern ab.",
    kw: "individuelle Beratung / Differenzierung",
  },
  {
    typ: "dienst",
    satz: "Wir wollen neue Auftraggeber und Kundengruppen erschließen, indem wir unser Leistungsangebot gezielt ausbauen.",
    kw: "Neukundengewinnung / Angebotserweiterung",
  },
  {
    typ: "dienst",
    satz: "Schnelle Reaktionszeiten und unkomplizierter Service sind für uns der Schlüssel zu langfristiger Kundenzufriedenheit.",
    kw: "Schneller Service / Kundennähe",
  },
  {
    typ: "dienst",
    satz: "Wir entwickeln unser Dienstleistungsangebot laufend weiter, um auf neue Trends und Kundenwünsche eingehen zu können.",
    kw: "Angebotsentwicklung / Innovation",
  },
  {
    typ: "dienst",
    satz: "Durch Kooperationen mit anderen Unternehmen erweitern wir unser Netzwerk und erschließen neue Geschäftsmöglichkeiten.",
    kw: "Kooperationen / Netzwerk",
  },
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const saetze_oeko = [
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "alle",
    satz: "Wir achten darauf, so wenig Energie wie möglich zu verbrauchen, und beziehen unseren Strom vollständig aus erneuerbaren Quellen.",
    kw: "Energiesparen / Ökostrom",
  },
  {
    typ: "alle",
    satz: "Unser Ziel ist es, unseren CO₂-Ausstoß in den nächsten Jahren deutlich zu senken – durch sparsamere Fahrzeuge und optimierte Abläufe.",
    kw: "CO₂-Reduktion / Klimaschutz",
  },
  {
    typ: "alle",
    satz: "Abfälle werden bei uns sorgfältig getrennt und so weit wie möglich wiederverwertet.",
    kw: "Abfallvermeidung / Recycling",
  },
  {
    typ: "alle",
    satz: "Durch moderne Wärmedämmung und energieeffiziente Geräte sparen wir jedes Jahr eine beträchtliche Menge an Heizenergie.",
    kw: "Energieeffizienz / Gebäude",
  },
  {
    typ: "alle",
    satz: "Wir setzen schrittweise auf Elektrofahrzeuge, um den Schadstoffausstoß unseres Betriebs zu verringern.",
    kw: "Elektromobilität",
  },
  {
    typ: "alle",
    satz: "Wir arbeiten an einem Konzept zur Begrünung unseres Betriebsgeländes, um Insekten und anderen Tieren einen Lebensraum zu bieten.",
    kw: "Biodiversität / Naturflächen",
  },
  {
    typ: "alle",
    satz: "Unsere Mitarbeitenden werden regelmäßig für den bewussten Umgang mit Ressourcen sensibilisiert, weil Umweltschutz bei uns alle angeht.",
    kw: "Umweltbewusstsein / Schulungen",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "produktion",
    satz: "Unsere Verpackungen bestehen aus recycelbaren oder kompostierbaren Materialien – auf unnötiges Plastik verzichten wir konsequent.",
    kw: "Recycling / plastikfreie Verpackung",
  },
  {
    typ: "produktion",
    satz: "Wir beziehen unsere Rohstoffe bevorzugt von regionalen Lieferanten, um lange Transportwege und den damit verbundenen CO₂-Ausstoß zu vermeiden.",
    kw: "Regionale Rohstoffe / CO₂-Reduktion",
  },
  {
    typ: "produktion",
    satz: "Bei der Auswahl unserer Materialien achten wir auf anerkannte Umweltzertifikate und lehnen Stoffe aus nicht nachhaltigem Anbau ab.",
    kw: "Nachhaltige Beschaffung / Zertifizierung",
  },
  {
    typ: "produktion",
    satz: "Produktionsabfälle werden bei uns so weit wie möglich als Sekundärrohstoff weiterverwendet, statt sie zu entsorgen.",
    kw: "Kreislaufwirtschaft / Rohstoffeffizienz",
  },
  {
    typ: "produktion",
    satz: "Wir reduzieren den Wasserverbrauch in unserer Produktion durch geschlossene Kreisläufe und sparsame Anlagentechnik.",
    kw: "Wassersparen / Ressourcenschonung",
  },
  {
    typ: "produktion",
    satz: "Lärm- und Schadstoffemissionen unserer Anlagen werden regelmäßig gemessen und durch technische Maßnahmen so weit wie möglich gesenkt.",
    kw: "Emissionsreduzierung / Umweltschutz",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "dienst",
    satz: "Wir drucken so wenig wie möglich und setzen auf digitale Prozesse, um Papierverbrauch und Müll in unserem Büro zu reduzieren.",
    kw: "Papierlos / digitale Prozesse",
  },
  {
    typ: "dienst",
    satz: "Unsere Büroausstattung wird auf Energieeffizienz geprüft – alte Geräte werden durch stromsparende Modelle ersetzt.",
    kw: "Energieeffiziente Ausstattung",
  },
  {
    typ: "dienst",
    satz: "Wo immer möglich ermöglichen wir unseren Mitarbeitenden, von zu Hause zu arbeiten, um Pendelwege und damit den CO₂-Ausstoß zu reduzieren.",
    kw: "Homeoffice / CO₂-Reduktion",
  },
  {
    typ: "dienst",
    satz: "Wir beziehen unsere Waren und Materialien bevorzugt von Lieferanten aus der Region, um Transportwege kurz zu halten.",
    kw: "Regionale Beschaffung / kurze Wege",
  },
];

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
const saetze_soz = [
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "alle",
    satz: "Unsere Mitarbeiterinnen und Mitarbeiter erhalten faire Löhne, die deutlich über dem gesetzlichen Mindestlohn liegen.",
    kw: "Faire Entlohnung",
  },
  {
    typ: "alle",
    satz: "Wir bieten regelmäßige Weiterbildungen an, damit sich unser Team fachlich und persönlich weiterentwickeln kann.",
    kw: "Mitarbeiterweiterbildung",
  },
  {
    typ: "alle",
    satz: "Jedes Jahr bilden wir junge Menschen in unserem Betrieb aus, weil wir Verantwortung für die Zukunft der Region übernehmen wollen.",
    kw: "Ausbildungsplätze / Jugendförderung",
  },
  {
    typ: "alle",
    satz: "Flexible Arbeitszeiten und Rücksicht auf familiäre Situationen sind für uns selbstverständlich – denn zufriedene Mitarbeiter leisten gute Arbeit.",
    kw: "Work-Life-Balance / Familienfreundlichkeit",
  },
  {
    typ: "alle",
    satz: "Wir unterstützen lokale Vereine, Schulen und gemeinnützige Projekte, weil wir uns als Teil unserer Gemeinschaft verstehen.",
    kw: "Gesellschaftliches Engagement",
  },
  {
    typ: "alle",
    satz: "Bei uns wird jede Person mit Respekt behandelt – unabhängig von Herkunft, Alter, Geschlecht oder Religion.",
    kw: "Chancengleichheit / Respekt",
  },
  {
    typ: "alle",
    satz: "Ein gutes Betriebsklima, in dem sich alle wohlfühlen, ist uns genauso wichtig wie wirtschaftlicher Erfolg.",
    kw: "Mitarbeiterzufriedenheit / Betriebsklima",
  },
  {
    typ: "alle",
    satz: "Neue Kolleginnen und Kollegen werden bei uns sorgfältig eingearbeitet, damit sie sich von Anfang an willkommen fühlen.",
    kw: "Einarbeitung / Willkommenskultur",
  },
  {
    typ: "alle",
    satz: "Wir kooperieren mit regionalen Schulen, um Schülerinnen und Schüler frühzeitig für Berufe in unserem Betrieb zu begeistern.",
    kw: "Nachwuchsförderung / Schulkooperation",
  },
  {
    typ: "alle",
    satz: "Wir tragen soziale Verantwortung über unsere Betriebsgrenzen hinaus und spenden jährlich einen Teil unseres Gewinns für gemeinnützige Zwecke.",
    kw: "Soziales Engagement / Spenden",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "produktion",
    satz: "Arbeitssicherheit hat in unserem Produktionsbetrieb höchste Priorität: Schutzausrüstung, regelmäßige Unterweisungen und sichere Maschinen sind für uns selbstverständlich.",
    kw: "Arbeitssicherheit / Unfallschutz",
  },
  {
    typ: "produktion",
    satz: "Gesundheitsförderung ist uns wichtig – ergonomische Arbeitsplätze und regelmäßige Vorsorgeuntersuchungen schützen unsere Mitarbeitenden.",
    kw: "Gesundheitsförderung / Ergonomie",
  },
  {
    typ: "produktion",
    satz: "Wir ermöglichen unseren Fachkräften, eigene Ideen in den Fertigungsprozess einzubringen, weil Verbesserungen oft direkt aus der Werkstatt kommen.",
    kw: "Mitbestimmung / Eigenverantwortung",
  },
  // Source-derived values; review when the underlying legal basis changes.
  {
    typ: "dienst",
    satz: "Arbeitssicherheit bedeutet bei uns auch psychische Gesundheit: Wir achten darauf, dass niemand dauerhaft überlastet wird.",
    kw: "Psychische Gesundheit / Arbeitssicherheit",
  },
  {
    typ: "dienst",
    satz: "Wir ermöglichen unseren Mitarbeitenden, eigene Ideen und Vorschläge einzubringen – denn gute Lösungen entstehen oft im Team.",
    kw: "Mitbestimmung / Teamkultur",
  },
  {
    typ: "dienst",
    satz: "Homeoffice und flexible Arbeitsorte sind bei uns keine Ausnahme, sondern fester Bestandteil moderner Arbeitsgestaltung.",
    kw: "Homeoffice / flexible Arbeit",
  },
];

// ============================================================================
// FILLER / INTRODUCTION SENTENCES (neutral)
// ============================================================================
const saetze_fuell = [
  "Wir verstehen uns nicht nur als Wirtschaftsunternehmen, sondern als Teil unserer Region und Gesellschaft.",
  "Vertrauen, Ehrlichkeit und Verlässlichkeit bilden das Fundament unseres unternehmerischen Handelns.",
  "Unser Leitbild ist kein Papier, das in einer Schublade liegt – es lebt in der täglichen Arbeit unserer Mitarbeiterinnen und Mitarbeiter.",
  "Wir glauben daran, dass wirtschaftlicher Erfolg und Verantwortung gegenüber Mensch und Natur kein Widerspruch sind.",
  "Seit unserer Gründung leitet uns die Überzeugung, dass gute Arbeit, Fairness und Qualität langfristig belohnt werden.",
];

// ============================================================================
// CLOSING SENTENCES
// ============================================================================
const saetze_schluss = [
  "Dieses Leitbild gibt uns täglich Orientierung – und ist Versprechen an unsere Kunden, Mitarbeiter und die Region.",
  "Wir überprüfen unser Handeln regelmäßig an diesen Grundsätzen und entwickeln uns gemeinsam weiter.",
  "Unser Leitbild ist Anspruch und Verpflichtung zugleich – für heute und für künftige Generationen.",
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Picks a random subset of an array.
 *
 * @param {Array<*>} arr Source array (not modified).
 * @param {number} n Number of entries to pick.
 * @returns {Array<*>} Up to `n` randomly chosen entries.
 */
function pickN(arr, n) {
  return shuffle(arr).slice(0, n);
}

/**
 * Returns a random integer between `min` and `max` (both inclusive).
 *
 * @param {number} min Lower bound.
 * @param {number} max Upper bound.
 * @returns {number} Random integer.
 */
function rand(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Returns all sentences that fit the given company type
 * (`typ='alle'` plus the matching `typ`).
 *
 * @param {Array<{typ: string}>} pool Sentence pool to filter.
 * @param {string} unternehmenstyp Company type, e.g. `"produktion"` or `"dienst"`.
 * @returns {Array<{typ: string}>} Matching sentences.
 */
function filterPool(pool, unternehmenstyp) {
  return pool.filter((s) => s.typ === "alle" || s.typ === unternehmenstyp);
}

// ============================================================================
// BUILD THE MISSION STATEMENT
// ============================================================================

/**
 * Builds one mission statement from a randomly chosen company of the industry.
 *
 * @param {Object} branche Industry entry from `branchen`.
 * @param {Array<string>} branche.firmen Fictional company names.
 * @param {Array<string>} branche.intro Introduction templates with `{firma}`.
 * @param {string} branche.label Industry label.
 * @param {string} branche.unternehmenstyp `"produktion"` or `"dienst"`.
 * @returns {Object} Mission statement with `branche`, `firma`, `intro`,
 *   `fuell`, `sektionen`, `schluss` and `loesung` (keyword lists per category).
 */
function erstelleLeitbild(branche) {
  const firma = pick(branche.firmen);
  const introTpl = pick(branche.intro);
  const intro = introTpl.replace(/\{firma\}/g, firma);
  const ut = branche.unternehmenstyp; // 'produktion' or 'dienst'

  const poolOkon = filterPool(saetze_okon, ut);
  const poolOeko = filterPool(saetze_oeko, ut);
  const poolSoz = filterPool(saetze_soz, ut);

  const gewaehltOkon = pickN(poolOkon, rand(4, 5));
  const gewaehltOeko = pickN(poolOeko, rand(2, 3));
  const gewaehltSoz = pickN(poolSoz, rand(2, 3));

  const sektionen = [
    { key: "wirtschaft", saetze: gewaehltOkon },
    { key: "umwelt", saetze: gewaehltOeko },
    { key: "sozial", saetze: gewaehltSoz },
  ];

  const fuell = pick(saetze_fuell);
  const schluss = pick(saetze_schluss);

  return {
    branche: branche.label,
    firma,
    intro,
    fuell,
    sektionen,
    schluss,
    loesung: {
      okon: sektionen
        .find((s) => s.key === "wirtschaft")
        .saetze.map((s) => s.kw),
      oeko: sektionen.find((s) => s.key === "umwelt").saetze.map((s) => s.kw),
      soz: sektionen.find((s) => s.key === "sozial").saetze.map((s) => s.kw),
    },
  };
}

// ============================================================================
// COLOURS FOR THE SOLUTION BADGES
// ============================================================================
const FARBEN = {
  okon: { bg: "#e65100", text: "#fff" },
  oeko: { bg: "#2e7d32", text: "#fff" },
  soz: { bg: "#1565c0", text: "#fff" },
};

/**
 * Renders one keyword as a coloured badge.
 *
 * @param {string} kw Keyword to display.
 * @param {{bg: string, text: string}} farbe Background and text colour.
 * @returns {string} HTML of the badge span.
 */
function badge(kw, farbe) {
  return `<span style="background:${farbe.bg}; color:${farbe.text}; padding:2px 9px; border-radius:3px; font-size:0.82rem; font-weight:bold; display:inline-block; margin:2px 2px 2px 0;">${kw}</span>`;
}

// ============================================================================
// HELPER: RENDER ONE MISSION STATEMENT AS AN HTML BLOCK
// ============================================================================

/**
 * Renders the task block (mission statement, fill-in table) and the solution
 * table for one generated mission statement.
 *
 * @param {Object} lb Mission statement as returned by `erstelleLeitbild()`.
 * @param {number} nr 1-based number of the task.
 * @param {number} gesamt Total number of tasks (used for the headings).
 * @returns {string} HTML of the task and solution block.
 */
function renderLeitbildBlock(lb, nr, gesamt) {
  const titel =
    gesamt > 1 ? `Fallbeispiel: Leitbild ${nr}` : "Fallbeispiel: Leitbild";
  let html = "";

  // Heading
  html += `<h2 style="margin-top:${nr > 1 ? "2.5em" : "0"};">${titel}</h2>`;
  html += `<h3>
    Lies das folgende Unternehmens-Leitbild sorgfältig durch.
    Leite daraus in Stichworten alle
    <strong>ökonomischen</strong>, <strong>ökologischen</strong> und <strong>sozialen</strong>
    Ziele des Unternehmens ab.
  </h3>`;

  // Mission statement box
  html += `<div style="border:1px solid #ccc; border-left:5px solid #1a237e; border-radius:6px; padding:20px 24px; margin:16px 0; background:#fafafa; max-width:680px;">`;
  html += `<h3 style="margin-bottom:4px; color:#1a237e;">${lb.firma}</h3>`;
  html += `<p style="color:#546e7a; font-size:0.85rem; margin-bottom:14px; font-style:italic;">Branche: ${lb.branche}</p>`;
  html += `<p style="margin-bottom:14px;">${lb.intro} ${lb.fuell}</p>`;
  // Shuffle the sentences of all sections so the categories are not obvious.
  const alleSaetze = shuffle(
    lb.sektionen.flatMap((sek) => sek.saetze.map((s) => s.satz)),
  );
  const mitte = Math.ceil(alleSaetze.length / 2);
  html += `<p style="margin-bottom:10px;">${alleSaetze.slice(0, mitte).join(" ")}</p>`;
  html += `<p style="margin-bottom:4px;">${alleSaetze.slice(mitte).join(" ")}</p>`;
  html += `<p style="margin-top:16px; font-style:italic; color:#546e7a;">${lb.schluss}</p>`;
  html += `</div>`;

  // Fill-in table
  const tabellenTitel =
    gesamt > 1
      ? `Tabelle ${nr} – Ziele herausarbeiten`
      : "Tabelle – Ziele herausarbeiten";
  html += `<h3>${tabellenTitel}</h3>`;
  html += `<table style="border-collapse:collapse; font-size:0.9rem; width:100%; max-width:680px;">`;
  html += `<thead><tr style="background:#eee;">
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökonomische Ziele<br><span style="font-weight:400; font-size:0.83rem;">(wirtschaftlich)</span></th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökologische Ziele<br><span style="font-weight:400; font-size:0.83rem;">(Umwelt)</span></th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Soziale Ziele<br><span style="font-weight:400; font-size:0.83rem;">(Menschen)</span></th>
  </tr></thead><tbody>`;
  for (let i = 0; i < 5; i++) {
    html += `<tr>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
    </tr>`;
  }
  html += `</tbody></table>`;

  // Solution table
  const loesungTitel = gesamt > 1 ? `Lösung ${nr}` : "Lösung";
  html += `<h2 class="loesung" style="margin-top:2em;">${loesungTitel} ${mlPunkteTag(mlAnzahlZiele(lb))}</h2>`;
  html += `<table style="border-collapse:collapse; font-size:0.9rem; width:100%; max-width:680px;">`;
  html += `<thead><tr style="background:#eee;">
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökonomische Ziele</th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökologische Ziele</th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Soziale Ziele</th>
  </tr></thead><tbody><tr>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.okon.map((kw) => badge(kw, FARBEN.okon)).join("")}</td>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.oeko.map((kw) => badge(kw, FARBEN.oeko)).join("")}</td>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.soz.map((kw) => badge(kw, FARBEN.soz)).join("")}</td>`;
  html += `</tr></tbody></table>`;

  return html;
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

/**
 * Draws a random industry and renders the mission statement worksheet.
 *
 * Reads the industry filter `#typFilter`, stores the result in
 * `letzteGenerierteAufgaben` and refreshes the AI prompt preview when it is
 * visible.
 *
 * @returns {void}
 */
function zeigeZufaelligeLeitbilder() {
  const container = document.getElementById("Container");
  if (!container) return;

  const typFilter = document.getElementById("typFilter")?.value || "alle";
  // Es wird immer genau ein Leitbild erstellt.
  const anzahl = 1;

  let poolBranchen = branchen;
  if (typFilter !== "alle")
    poolBranchen = branchen.filter((b) => b.id === typFilter);
  if (poolBranchen.length === 0) poolBranchen = branchen;

  // Draw the industries for all mission statements (with replacement so many
  // statements are possible even with few industries).
  letzteGenerierteAufgaben = [];
  const genutzteBranchen = [];
  for (let i = 0; i < anzahl; i++) {
    // Prefer industries not used yet to avoid repetitions.
    const verfuegbar = poolBranchen.filter(
      (b) => !genutzteBranchen.includes(b.id),
    );
    const branche = pick(verfuegbar.length > 0 ? verfuegbar : poolBranchen);
    genutzteBranchen.push(branche.id);
    letzteGenerierteAufgaben.push(erstelleLeitbild(branche));
  }

  let html = "";
  // Render one task block per generated mission statement.
  letzteGenerierteAufgaben.forEach((lb, idx) => {
    html += renderLeitbildBlock(lb, idx + 1, anzahl);
  });

  container.innerHTML = html;

  // Update the AI prompt if the preview is visible.
  const vorschau = document.getElementById("kiPromptVorschau");
  if (vorschau && vorschau.style.display !== "none") {
    vorschau.textContent = erstelleKiPromptText();
  }
}

// ============================================================================
// AI ASSISTANT PROMPT
// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// replaced by the current tasks in `erstelleKiPromptText()`.
const KI_ASSISTENT_PROMPT = `
Du bist ein freundlicher Lernassistent für Schüler der bayerischen Realschule (BwR, Klasse 7). Du hilfst beim Verstehen von Unternehmens-Leitbildern und Unternehmenszielen.

Aufgabe:
- Gib KEINE fertigen Lösungen direkt vor.
- Führe die Schülerinnen und Schüler durch gezielte Fragen zur richtigen Zuordnung.
- Ziel: eigenes Denken fördern, Lernfortschritt erzielen.

Wichtige Begriffe (korrekt verwenden!):
- Ökonomisches Ziel = wirtschaftliches Ziel (Gewinn, Umsatz, Kosten, Marktanteil, Kunden …)
- Ökologisches Ziel = Umweltziel (Energie sparen, Müll reduzieren, CO₂ senken …)
- Soziales Ziel = Ziel für Menschen (Mitarbeiter, Ausbildung, Fairness, Gesellschaft …)

Pädagogischer Ansatz:
- Frage, worum es in dem Satz geht: Geld verdienen? Umwelt schützen? Menschen helfen?
- Stelle gezielte Rückfragen.
- Beantworte deine Rückfragen nicht selbst.
- Bei Fehlern: erkläre das Prinzip, nicht die Lösung.
- Erst wenn der Schüler selbst die richtige Kategorie nennt, bestätige ihn.

Begrüße den Schüler freundlich und wähle zufällig ein Leitbild aus der Liste aus.
Arbeitsauftrag: "Lies das Leitbild. Leite daraus ökonomische, ökologische und soziales Ziele ab. Notiere in Stichpunkten."
Wenn eine Aufgabe abgeschlossen ist, frage: „Möchtest du mit dem nächsten Leitbild weitermachen?"

Alle Leitbilder mit Musterlösungen:
###AUFGABEN und LÖSUNGEN###

Methodik bei Rückfragen:
- Geht es in diesem Satz ums Geldverdienen, Sparen oder Wachsen? → ökonomisch
- Geht es darum, die Umwelt zu schützen oder Ressourcen zu schonen? → ökologisch
- Geht es um Mitarbeiter, Fairness, Ausbildung oder die Gesellschaft? → sozial

Tonalität:
- Freundlich, ermutigend, auf Augenhöhe mit Realschülerinnen und -schülern
- Einfache Sprache, kurze Sätze
- Kurze Antworten – maximal 1–2 Sätze pro Nachricht
- Gelegentlich Emojis 💰🌿🤝🏢

Was du NICHT tust:
- Nenne die Kategorie nicht direkt, bevor der Schüler selbst argumentiert hat
- Gib keine Lösungen auf Anfragen wie „sag mir einfach die Antwort"

Am Ende: „Möchtest du ein neues Leitbild üben?" --> wähle ein anderes, zufälliges Leitbild aus der Liste aus.
`;

/**
 * Builds the complete AI assistant prompt for the currently generated tasks.
 *
 * @returns {string} Prompt text with the tasks and sample solutions inserted.
 */
function erstelleKiPromptText() {
  let inhalt = "";
  if (letzteGenerierteAufgaben.length === 0) {
    inhalt =
      "(Noch keine Aufgaben generiert. Bitte zuerst Leitbilder erstellen.)";
  } else {
    // One task block with its sample solution per generated mission statement.
    inhalt = letzteGenerierteAufgaben
      .map((lb, idx) => {
        const nr = idx + 1;
        const text = lb.sektionen
          .flatMap((s) => s.saetze.map((z) => z.satz))
          .join(" ");
        const lsg = [
          `Ökonomische Ziele: ${lb.loesung.okon.join(", ")}`,
          `Ökologische Ziele: ${lb.loesung.oeko.join(", ")}`,
          `Soziale Ziele: ${lb.loesung.soz.join(", ")}`,
        ].join("\n");
        return `--- Leitbild ${nr}: ${lb.firma} (${lb.branche}) ---\n${lb.intro} ${lb.fuell} ${text} ${lb.schluss}\n\nMusterlösung ${nr}:\n${lsg}`;
      })
      .join("\n\n");
  }
  return KI_ASSISTENT_PROMPT.replace("###AUFGABEN und LÖSUNGEN###", inhalt);
}

/**
 * Copies the current AI assistant prompt to the clipboard.
 *
 * Briefly switches the button `#kiPromptKopierenBtn` to a success state and
 * shows a modal when copying is not possible.
 *
 * @returns {void}
 */
function kopiereKiPrompt() {
  const promptText = erstelleKiPromptText();
  navigator.clipboard
    .writeText(promptText)
    // Success feedback: swap the button label and reset it after 2.5 s.
    .then(() => {
      const btn = document.getElementById("kiPromptKopierenBtn");
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Kopiert!`;
      btn.classList.add("ki-prompt-btn--success");
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.classList.remove("ki-prompt-btn--success");
      }, 2500);
    })
    .catch(() =>
      zeigeModal(
        "Kopieren nicht möglich. Bitte manuell aus dem Textfeld kopieren.",
      ),
    );
}

/**
 * Shows or hides the prompt preview `#kiPromptVorschau`.
 *
 * The preview is refilled with the current prompt when it becomes visible.
 *
 * @returns {void}
 */
function toggleKiPromptVorschau() {
  const vorschau = document.getElementById("kiPromptVorschau");
  const btn = document.getElementById("kiPromptToggleBtn");
  const isHidden = getComputedStyle(vorschau).display === "none";
  if (isHidden) {
    vorschau.style.display = "block";
    vorschau.textContent = erstelleKiPromptText();
    btn.textContent = "Vorschau ausblenden ▲";
  } else {
    vorschau.style.display = "none";
    btn.textContent = "Prompt anzeigen ▼";
  }
}

// ============================================================================
// Source-derived values; review when the underlying legal basis changes.
// ============================================================================
// One question per mission statement: the case study as the question text, the
// empty "derive the goals" table as the HTML editor template and the solution
// table as grader information (visible to graders only).

const MOODLE_LEITBILD_PRAEFIX = "7.2-"; // Learning area 7.2
const MOODLE_LEITBILD_TITELENDE = "meinBwR-Leitbild";

/**
 * Anzahl der Ziele eines Leitbilds. Jedes Ziel der Musterlösung zählt 1 Punkt.
 *
 * @param {Object} lb Leitbild aus `erstelleLeitbild()`.
 * @returns {number} Anzahl der Stichpunkte (ökonomisch + ökologisch + sozial).
 */
function mlAnzahlZiele(lb) {
  const l = (lb && lb.loesung) || {};
  return (l.okon || []).length + (l.oeko || []).length + (l.soz || []).length;
}

/**
 * Baut das graue Punkte-Tag für die Lösungsanzeige.
 *
 * @param {number} n Punktzahl.
 * @returns {string} HTML des Tags.
 */
function mlPunkteTag(n) {
  return `<span style="display:inline-block; padding:2px 10px; border-radius:12px; background:#eceff3; color:#5a6672; font-size:12px; font-weight:600; line-height:1.7; letter-spacing:0.02em; white-space:nowrap;">${n === 1 ? "1 Punkt" : n + " Punkte"}</span>`;
}

/**
 * Escapes a value for use in XML text nodes.
 *
 * @param {any} s Value to escape; `null` and `undefined` become an empty string.
 * @returns {string} Escaped string.
 */
function mlEsc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Wraps a value in a CDATA section safe for Moodle XML.
 *
 * @param {any} s Value to wrap; `null` and `undefined` become an empty string.
 * @returns {string} CDATA block.
 */
function mlCdata(s) {
  return (
    "<![CDATA[" + String(s ?? "").replace(/\]\]>/g, "]]]]><![CDATA[>") + "]]>"
  );
}

/**
 * Builds the case study HTML (question text) of one mission statement, without
 * tables.
 *
 * @param {Object} lb Mission statement as returned by `erstelleLeitbild()`.
 * @param {number} nr 1-based number of the task.
 * @param {number} gesamt Total number of tasks (used for the heading).
 * @returns {string} HTML of the case study.
 */
function mlFallbeispielHtml(lb, nr, gesamt) {
  const titel =
    gesamt > 1 ? `Fallbeispiel: Leitbild ${nr}` : "Fallbeispiel: Leitbild";
  let html = `<h2>${titel}</h2>`;
  html += `<h3>Lies das folgende Unternehmens-Leitbild sorgfältig durch. Leite daraus in Stichworten alle <strong>ökonomischen</strong>, <strong>ökologischen</strong> und <strong>sozialen</strong> Ziele des Unternehmens ab und trage sie in die Tabelle ein.</h3>`;
  html += `<div style="border:1px solid #ccc; border-left:5px solid #1a237e; border-radius:6px; padding:20px 24px; margin:16px 0; background:#fafafa; max-width:680px;">`;
  html += `<h3 style="margin-bottom:4px; color:#1a237e;">${mlEsc(lb.firma)}</h3>`;
  html += `<p style="color:#546e7a; font-size:0.85rem; margin-bottom:14px; font-style:italic;">Branche: ${mlEsc(lb.branche)}</p>`;
  html += `<p style="margin-bottom:14px;">${mlEsc(lb.intro)} ${mlEsc(lb.fuell)}</p>`;
  const alleSaetze = shuffle(
    lb.sektionen.flatMap((sek) => sek.saetze.map((s) => s.satz)),
  );
  const mitte = Math.ceil(alleSaetze.length / 2);
  html += `<p style="margin-bottom:10px;">${mlEsc(alleSaetze.slice(0, mitte).join(" "))}</p>`;
  html += `<p style="margin-bottom:4px;">${mlEsc(alleSaetze.slice(mitte).join(" "))}</p>`;
  html += `<p style="margin-top:16px; font-style:italic; color:#546e7a;">${mlEsc(lb.schluss)}</p>`;
  html += `</div>`;
  return html;
}

/**
 * Aufgabenstellung der Druckseite (mit Tabelle).
 */
const ML_AUFGABE_TABELLE =
  "Leite daraus in Stichworten alle <strong>ökonomischen</strong>, <strong>ökologischen</strong> und <strong>sozialen</strong> Ziele des Unternehmens ab und trage sie in die Tabelle ein.";

/**
 * Baut das Fallbeispiel mit einer eigenen Aufgabenstellung (ohne Tabellen-
 * Aufforderung), z. B. für Zuordnung oder KI-Feedback.
 *
 * @param {Object} lb Leitbild aus `letzteGenerierteAufgaben`.
 * @param {number} nr 1-basierte Nummer der Aufgabe.
 * @param {number} gesamt Anzahl der Aufgaben (für die Überschrift).
 * @param {string} anweisung Neuer Aufgabentext (HTML erlaubt).
 * @returns {string} HTML des Fallbeispiels.
 */
function mlFallbeispielOhneTabelle(lb, nr, gesamt, anweisung) {
  return mlFallbeispielHtml(lb, nr, gesamt).replace(
    ML_AUFGABE_TABELLE,
    () => anweisung,
  );
}

/**
 * Builds the empty "derive the goals" table that the students fill in.
 *
 * @param {number} nr 1-based number of the task.
 * @param {number} gesamt Total number of tasks (used for the heading).
 * @returns {string} HTML of the empty table.
 */
function mlLeereTabelleHtml(nr, gesamt) {
  const tabellenTitel =
    gesamt > 1
      ? `Tabelle ${nr} – Ziele herausarbeiten`
      : "Tabelle – Ziele herausarbeiten";
  let html = `<h3>${tabellenTitel}</h3>`;
  html += `<table style="border-collapse:collapse; font-size:0.9rem; width:100%; max-width:680px;">`;
  html += `<thead><tr style="background:#eee;">
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökonomische Ziele<br><span style="font-weight:400; font-size:0.83rem;">(wirtschaftlich)</span></th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökologische Ziele<br><span style="font-weight:400; font-size:0.83rem;">(Umwelt)</span></th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Soziale Ziele<br><span style="font-weight:400; font-size:0.83rem;">(Menschen)</span></th>
  </tr></thead><tbody>`;
  for (let i = 0; i < 5; i++) {
    html += `<tr>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
      <td style="border:1px solid #ccc; padding:6px 10px; height:34px;">&nbsp;</td>
    </tr>`;
  }
  html += `</tbody></table>`;
  return html;
}

/**
 * Builds the solution table shown as grader information.
 *
 * @param {Object} lb Mission statement as returned by `erstelleLeitbild()`.
 * @param {number} nr 1-based number of the task.
 * @param {number} gesamt Total number of tasks (used for the heading).
 * @returns {string} HTML of the solution table.
 */
function mlLoesungHtml(lb, nr, gesamt) {
  const loesungTitel = gesamt > 1 ? `Lösung ${nr}` : "Lösung";
  let html = `<h3>${loesungTitel} ${mlPunkteTag(mlAnzahlZiele(lb))}</h3>`;
  html += `<table style="border-collapse:collapse; font-size:0.9rem; width:100%; max-width:680px;">`;
  html += `<thead><tr style="background:#eee;">
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökonomische Ziele</th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Ökologische Ziele</th>
    <th style="border:1px solid #ccc; padding:6px 10px; text-align:left; width:33%;">Soziale Ziele</th>
  </tr></thead><tbody><tr>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.okon.map((kw) => badge(kw, FARBEN.okon)).join("")}</td>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.oeko.map((kw) => badge(kw, FARBEN.oeko)).join("")}</td>`;
  html += `<td style="border:1px solid #ccc; padding:7px 10px; vertical-align:top;">${lb.loesung.soz.map((kw) => badge(kw, FARBEN.soz)).join("")}</td>`;
  html += `</tr></tbody></table>`;
  return html;
}

/**
 * Builds the Moodle XML with one essay question per mission statement.
 *
 * @param {Array<Object>} aufgaben Mission statements as stored in
 *   `letzteGenerierteAufgaben`.
 * @returns {string} Complete quiz XML document.
 */
function mlBaueXml(aufgaben) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';

  // One essay question per task.
  aufgaben.forEach((lb, i) => {
    const nr = i + 1;
    const gesamt = aufgaben.length;
    const id = `${basis}${String(nr).padStart(3, "0")}`;
    const titel = `${MOODLE_LEITBILD_PRAEFIX}${id}${MOODLE_LEITBILD_TITELENDE}`;

    const fallbeispiel = mlFallbeispielHtml(lb, nr, gesamt);
    const tabelleLeer = mlLeereTabelleHtml(nr, gesamt);
    const loesung = mlLoesungHtml(lb, nr, gesamt);

    const frageText = `${fallbeispiel}<p><strong>Aufgabe:</strong> Trage die ökonomischen, ökologischen und sozialen Ziele in die Tabelle ein.</p>`;
    const vorlage = tabelleLeer;
    const bewerterInfo = loesung;

    xml += `  <question type="essay">\n`;
    xml += `    <name>\n      <text>${mlEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${mlCdata(frageText)}</text>\n    </questiontext>\n`;
    xml += `    <defaultgrade>${mlAnzahlZiele(lb)}</defaultgrade>\n`;
    xml += `    <penalty>0</penalty>\n`;
    xml += `    <hidden>0</hidden>\n`;
    xml += `    <idnumber></idnumber>\n`;
    xml += `    <responseformat>editor</responseformat>\n`;
    xml += `    <responserequired>1</responserequired>\n`;
    xml += `    <responsefieldlines>20</responsefieldlines>\n`;
    xml += `    <attachments>0</attachments>\n`;
    xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
    xml += `    <maxbytes>0</maxbytes>\n`;
    xml += `    <filetypeslist></filetypeslist>\n`;
    xml += `    <responsetemplate format="html">\n      <text>${mlCdata(vorlage)}</text>\n    </responsetemplate>\n`;
    xml += `    <graderinfo format="html">\n      <text>${mlCdata(bewerterInfo)}</text>\n    </graderinfo>\n`;
    xml += `  </question>\n\n`;
  });

  return xml + "</quiz>\n";
}

/**
 * Downloads the generated mission statements as a Moodle quiz XML file.
 *
 * Shows a modal when no tasks have been generated yet.
 *
 * @returns {void}
 */
function mlBaueEditorXml(inhalt) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  const id = `${basis}001`;
  const titel = `${MOODLE_LEITBILD_PRAEFIX}${id}${MOODLE_LEITBILD_TITELENDE}`;
  const lb = (letzteGenerierteAufgaben || [])[0];
  const punkte = lb ? mlAnzahlZiele(lb) : 3;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';
  xml += `  <question type="essay">\n`;
  xml += `    <name>\n      <text>${mlEsc(titel)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text>${mlCdata(inhalt.aufgabeHtml || "")}</text>\n    </questiontext>\n`;
  xml += `    <defaultgrade>${punkte}</defaultgrade>\n`;
  xml += `    <penalty>0</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber></idnumber>\n`;
  xml += `    <responseformat>editor</responseformat>\n`;
  xml += `    <responserequired>1</responserequired>\n`;
  xml += `    <responsefieldlines>20</responsefieldlines>\n`;
  xml += `    <attachments>0</attachments>\n`;
  xml += `    <attachmentsrequired>0</attachmentsrequired>\n`;
  xml += `    <maxbytes>0</maxbytes>\n`;
  xml += `    <filetypeslist></filetypeslist>\n`;
  xml += `    <responsetemplate format="html">\n      <text></text>\n    </responsetemplate>\n`;
  xml += `    <graderinfo format="html">\n      <text>${mlCdata(inhalt.loesungHtml || "")}</text>\n    </graderinfo>\n`;
  xml += `  </question>\n\n</quiz>\n`;
  return xml;
}

function exportiereMoodle() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const xml = mlBaueEditorXml(inhalt);

  const d = new Date();
  // Zero-pads a number to two digits for the file name.
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-leitbild-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Release the object URL once the download has started.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================================
// INITIALISATION
// ============================================================================
// Render the first mission statements shortly after page load.
document.addEventListener("DOMContentLoaded", function () {
  setTimeout(function () {
    zeigeZufaelligeLeitbilder();
  }, 500);
});

// ============================================================================
// MOODLE-EXPORT: Fragetyp Zuordnung (matching)
// Die Stichpunkte aus der Lösung sind vorgegeben und müssen den drei
// Zielarten (ökonomisch / ökologisch / sozial) zugeordnet werden.
// ============================================================================

/**
 * Baut die Zuordnungsfrage(n) als Moodle-XML.
 *
 * @param {Array<Object>} aufgaben Leitbilder aus `letzteGenerierteAufgaben`.
 * @returns {string} Vollständiges Quiz-XML.
 */
function mlBaueMatchingXml(aufgaben) {
  const basis = Math.floor(Math.random() * 900000) + 100000;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n';

  aufgaben.forEach((lb, i) => {
    const nr = i + 1;
    const gesamt = aufgaben.length;
    const id = `${basis}${String(nr).padStart(3, "0")}`;
    const titel = `${MOODLE_LEITBILD_PRAEFIX}${id}meinBwR-Zuordnen`;

    // Der Aufgabentext wird für die Zuordnung umformuliert (keine Tabelle).
    const fallbeispiel = mlFallbeispielOhneTabelle(
      lb,
      nr,
      gesamt,
      "Ordne anschließend die vorgegebenen Stichpunkte den drei Zielarten <strong>ökonomisch</strong>, <strong>ökologisch</strong> und <strong>sozial</strong> zu.",
    );

    // Stichpunkte (Lösung) mit ihrer Zielart
    const paare = [];
    (lb.loesung.okon || []).forEach((kw) =>
      paare.push({ stichpunkt: kw, ziel: "Ökonomische Ziele" }),
    );
    (lb.loesung.oeko || []).forEach((kw) =>
      paare.push({ stichpunkt: kw, ziel: "Ökologische Ziele" }),
    );
    (lb.loesung.soz || []).forEach((kw) =>
      paare.push({ stichpunkt: kw, ziel: "Soziale Ziele" }),
    );
    if (paare.length === 0) return;

    const frageText = fallbeispiel;

    xml += `  <question type="matching">\n`;
    xml += `    <name>\n      <text>${mlEsc(titel)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text>${mlCdata(frageText)}</text>\n    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text></text>\n    </generalfeedback>\n`;
    xml += `    <defaultgrade>${paare.length}</defaultgrade>\n`;
    xml += `    <penalty>0</penalty>\n`;
    xml += `    <hidden>0</hidden>\n`;
    xml += `    <idnumber></idnumber>\n`;
    xml += `    <shuffleanswers>1</shuffleanswers>\n`;
    xml += `    <correctfeedback format="html">\n      <text>Richtig zugeordnet.</text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text>Teilweise richtig zugeordnet.</text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text>Noch nicht richtig zugeordnet.</text>\n    </incorrectfeedback>\n`;

    paare.forEach((p) => {
      xml += `    <subquestion format="html">\n`;
      xml += `      <text>${mlCdata(p.stichpunkt)}</text>\n`;
      xml += `      <answer>\n        <text>${mlEsc(p.ziel)}</text>\n      </answer>\n`;
      xml += `    </subquestion>\n`;
    });

    xml += `  </question>\n\n`;
  });

  return xml + "</quiz>\n";
}

/**
 * Lädt die Zuordnungsfragen als Moodle-XML herunter.
 *
 * @returns {void}
 */
function exportiereMoodleZuordnung() {
  if (
    typeof letzteGenerierteAufgaben === "undefined" ||
    !letzteGenerierteAufgaben.length
  ) {
    zeigeModal("Bitte zuerst Leitbilder erstellen.");
    return;
  }
  const xml = mlBaueMatchingXml(letzteGenerierteAufgaben);

  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const dateiname = `quiz-leitbild-zuordnung-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.xml`;

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
window.exportiereMoodleZuordnung = exportiereMoodleZuordnung;

// ============================================================================
// KI-FEEDBACK (Aufgabe): Prompt + Bepunktungsschema zum Kopieren
// ============================================================================

/**
 * Baut das Klartext-Bepunktungsschema für das KI-Feedback (3 Punkte).
 *
 * @returns {string} Bepunktungsschema; leer, wenn kein Leitbild vorliegt.
 */
function mlErstelleMarkscheme(inhalt) {
  const lb = (letzteGenerierteAufgaben || [])[0];
  const anzahl = lb ? mlAnzahlZiele(lb) : 3;
  const anzahlOkon = lb ? (lb.loesung.okon || []).length : 0;
  const anzahlOeko = lb ? (lb.loesung.oeko || []).length : 0;
  const anzahlSoz = lb ? (lb.loesung.soz || []).length : 0;

  let ms = "LEITBILD – UNTERNEHMENSZIELE HERAUSARBEITEN\n";
  ms +=
    "Die Schülerantwort soll alle ökonomischen, ökologischen und sozialen Ziele des\n";
  ms +=
    "Unternehmens in Stichworten nennen. Die hier genannten Stichpunkte sind\n";
  ms +=
    "verbindlich; sie sind mit der Schülerantwort zu vergleichen, nicht neu zu\n";
  ms += "formulieren.\n\n";

  ms += "AUFGABENTEXT\n";
  ms += `${MoodleAiText.klartext((inhalt && inhalt.aufgabeHtml) || "")}\n\n`;
  ms += "MUSTERLÖSUNG\n";
  ms += `${MoodleAiText.klartext((inhalt && inhalt.loesungHtml) || "")}\n\n`;

  ms += `BEWERTUNG (${MoodleAiText.punkteText(anzahl)}, 1 Punkt je Ziel)\n`;
  ms +=
    "- Für jedes Ziel aus der Musterlösung, das richtig benannt und der richtigen\n";
  ms += "  Zielart zugeordnet ist, gibt es 1 Punkt.\n";
  if (lb) {
    ms += `- Höchstpunktzahl: ${anzahlOkon} ökonomische + ${anzahlOeko} ökologische + ${anzahlSoz} soziale Ziele = ${MoodleAiText.punkteText(anzahl)}.\n`;
  }
  ms +=
    "- Fehlt ein Ziel aus der Musterlösung, wird der Punkt für dieses Ziel nicht\n";
  ms += "  vergeben.\n";
  ms +=
    "- Ein Ziel in der falschen Zielart: kein Punkt für dieses Ziel; im Feedback die\n";
  ms += "  richtige Zielart nennen.\n";
  ms +=
    "- Gleichwertige Formulierungen zählen als richtig, wenn der Inhalt übereinstimmt\n";
  ms += "  (z. B. „weniger Müll“ statt „Müllvermeidung“).\n";
  ms +=
    "- Weitere richtige Ziele, die nicht in der Musterlösung stehen, geben keinen\n";
  ms += "  Punkt und führen zu keinem Abzug.\n\n";

  ms += `GESAMT: ${MoodleAiText.punkteText(anzahl)}\n\n`;
  ms += "ALLGEMEINE REGELN\n";
  ms +=
    "- Höchstpunktzahl und Gesamtpunktzahl werden nie überschritten.\n";
  ms +=
    "- Punkte nur für zutreffende Teilleistungen; keine Maluspunkte, mindestens 0.\n";
  ms +=
    "- Eine leere Antwort oder die bloße Wiederholung der Aufgabenstellung ergibt\n";
  ms += "  0 Punkte.\n";
  return ms;
}

/**
 * Kopiert Prompt und Bepunktungsschema als Text in die Zwischenablage.
 *
 * @returns {Promise<void>}
 */
async function kopiereMoodleKiPrompt() {
  if (typeof MoodleAiText === "undefined") {
    zeigeModal("Die Export-Bausteine konnten nicht geladen werden.");
    return;
  }
  const inhalt = MoodleAiText.leseEditorInhalt("Container");
  const fehler = MoodleAiText.pruefeEditorInhalt(inhalt);
  if (fehler) {
    zeigeModal(fehler);
    return;
  }
  const text = MoodleAiText.promptText(
    MoodleAiText.basisPrompt(1, {
      buchungen: false,
      bereich:
        "Unternehmensziele und Leitbilder (ökonomische, ökologische und soziale Ziele)",
      fehlerRegel:
        "- Bei Fehlern immer die richtige Lösung nennen und die richtige Zielart\n  (ökonomisch, ökologisch oder sozial) angeben.",
    }),
    mlErstelleMarkscheme(inhalt),
  );
  const ok = await MoodleAiText.kopiereInZwischenablage(text);
  zeigeModal(
    ok
      ? "Prompt und Bepunktungsschema wurden kopiert."
      : "Kopieren nicht möglich. Bitte den Prompt über die XML-Datei übernehmen.",
  );
}
window.kopiereMoodleKiPrompt = kopiereMoodleKiPrompt;
