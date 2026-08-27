/*
 * Startdaten (Seed) für die Mallorca-Lieblingsorte-App.
 * Quelle: eure gesammelte Liste (PDF "Mallorca").
 * Diese Einträge werden beim allerersten Start automatisch geladen.
 * Danach lebt alles in der App (lokal + optional Cloud-Sync).
 */
window.MALLORCA_SEED = [
  // ---------- Restaurants ----------
  {
    id: 'seed-maria-eugenia',
    name: 'Maria Eugenia',
    category: 'restaurant',
    area: 'Peguera',
    notes: 'Seezunge und Paella richtig gut. Terrasse drinnen nicht so schön. Besuch 4/2025.',
    favorite: true,
  },
  {
    id: 'seed-bugambilia',
    name: 'Bugambilia',
    category: 'restaurant',
    area: 'Richtung Palma',
    notes: 'Kuschelig zwischen den Häusern, ca. 1 km zu Fuß Richtung Palma. Karte: cartas.digital',
  },
  {
    id: 'seed-lindner',
    name: 'Restaurant im Lindner',
    category: 'restaurant',
    area: 'Portals Nous',
    notes: 'Nebenan: essen, trinken, Bar, Frühstück ca. 35 €. Vorher anmelden.',
  },
  {
    id: 'seed-taste-of-india',
    name: 'Taste of India',
    category: 'restaurant',
    area: 'Palmanova',
    notes: 'Leckeres Menü gegessen (2/2026).',
  },
  {
    id: 'seed-anchourage',
    name: 'Anchourage Restaurant',
    category: 'restaurant',
    area: 'Illetas',
    notes: 'Für Ses-Oliveres-Residents – Eintritt per QR-Legitimierung.',
  },
  {
    id: 'seed-maricel',
    name: 'Hotel Maricel (5 Sterne)',
    category: 'restaurant',
    area: 'Cala Major',
    notes: 'Tolle Terrasse mit Meerblick, für Tagesgäste offen.',
  },
  {
    id: 'seed-albatros',
    name: 'Frühstück im Hotel Albatros',
    category: 'restaurant',
    area: 'Illetas',
    notes: 'Schönes Frühstück (25 €) mit Meerblick, für Tagesgäste offen. Oma und Opa waren dort zu Gast.',
  },
  {
    id: 'seed-la-cova',
    name: 'La Cova',
    category: 'restaurant',
    area: 'Santanyí',
    notes: 'Kneipe/Restaurant, Inhaber Uwe Ochsenknecht. Livemusik jeden Mittwoch und Samstag. (Empfehlung „Wunderschön“)',
  },
  {
    id: 'seed-sal-de-coco',
    name: 'Restaurant Sal de Coco',
    category: 'restaurant',
    area: 'Colònia de Sant Jordi',
    notes: 'In der Nähe vom Strand Es Trenc.',
  },
  {
    id: 'seed-illeta',
    name: 'Restaurant Illeta',
    category: 'restaurant',
    area: 'Camp de Mar',
    notes: 'Auf einer kleinen Halbinsel gelegen.',
  },

  // ---------- Strände & Buchten ----------
  {
    id: 'seed-calo-des-moro',
    name: 'Caló des Moro',
    category: 'strand',
    area: 'bei Santanyí',
    notes: 'Die berühmte Instagram-Bucht. Früh da sein!',
    favorite: true,
  },
  {
    id: 'seed-es-trenc',
    name: 'Es Trenc',
    category: 'strand',
    area: 'Colònia de Sant Jordi',
    notes: 'Langer Naturstrand mit kristallklarem, karibisch anmutendem Wasser.',
  },

  // ---------- Ausflüge & Sehenswürdigkeiten ----------
  {
    id: 'seed-santuari-cura',
    name: 'Santuari de Cura',
    category: 'ausflug',
    area: 'Randa (zw. Llucmajor & Algaida)',
    notes: 'Kloster mit Restaurant und Hotel. Kostenlose Eintritte. Tolle Info-Seite: holamallorca.com',
  },
  {
    id: 'seed-puig-de-randa',
    name: 'Puig de Randa (Klosterhügel)',
    category: 'ausflug',
    area: 'Randa',
    notes: 'Toller Panoramablick. Restaurantbetrieb mit eingeschränkten Öffnungszeiten – im „Cellar de Randa“ essen und trinken.',
  },
  {
    id: 'seed-almudaina',
    name: 'Almudaina-Palast',
    category: 'ausflug',
    area: 'Palma',
    notes: 'Königspalast neben der Kathedrale La Seu. Freier Eintritt Mittwoch & Sonntag von 15–19 Uhr. patrimonionacional.es',
    favorite: true,
  },
  {
    id: 'seed-puig-santa-magdalena',
    name: 'Puig de Santa Magdalena',
    category: 'ausflug',
    area: 'Inca',
    notes: 'Toller Berg mit Aussicht und Restaurant innen und außen. Schöner Ausflug.',
  },
  {
    id: 'seed-jardins-marivent',
    name: 'Jardins de Marivent',
    category: 'ausflug',
    area: 'Cala Major / Palma',
    notes: 'Botanischer Garten mit permanenter Joan-Miró-Skulpturenausstellung. Kostenfreier Eintritt. Adresse: Av. Joan Miró 229.\nÖffnungszeiten: Winter (1. Okt–30. Apr) 9–16:30 Uhr, Sommer (1. Mai–30. Sep) 9–20 Uhr. Geschlossen in der Karwoche und vom 15. Juli bis 15. September.',
  },
  {
    id: 'seed-museu-sant-carles',
    name: 'Museu Històric de Sant Carles (Militärmuseum)',
    category: 'ausflug',
    area: 'Palma',
    notes: 'Toller Ausblick auf Palma, Kunst im Garten, kostenfreier Eintritt, Biergarten. Teilweise geöffnet.',
  },
  {
    id: 'seed-santa-clara',
    name: 'Convento de Santa Clara',
    category: 'ausflug',
    area: 'Palma (Altstadt)',
    notes: 'Kloster. Die Nonnen verkaufen Plätzchen/Kekse über eine „geheime Theke“ durch ein Holztor. clarisapalmamallorca',
  },
  {
    id: 'seed-terra-de-ion',
    name: 'Winzer Terra de Ion',
    category: 'ausflug',
    area: 'Port d’Andratx (über Calvià)',
    notes: 'Über Calvià nach Port Andratx fahren, Stop beim Winzer. Nette Location – waren Ostern da. terra-ion.com',
  },
  {
    id: 'seed-porto-colom-tauchen',
    name: 'Cova des Coloms / Tauchen',
    category: 'ausflug',
    area: 'Porto Colom',
    notes: 'Höhle, Tauchen gut. Deutsche Tauchschule Dirk Bornemann (seit 2001).',
  },
  {
    id: 'seed-sant-magi',
    name: 'Kirche Immaculada Concepció (Sant Magí)',
    category: 'ausflug',
    area: 'Palma (Santa Catalina)',
    notes: 'Parroquia de la Immaculada Concepció.',
  },
  {
    id: 'seed-radtour-cala-murada',
    name: 'Radtour Cala Murada – Santanyí',
    category: 'ausflug',
    area: 'Cala Murada / Santanyí',
    notes: 'Zwischen Cala Murada und Santanyí kann man gut Radfahren.',
  },

  // ---------- Shopping & Märkte ----------
  {
    id: 'seed-markt-santanyi',
    name: 'Wochenmarkt Santanyí',
    category: 'shopping',
    area: 'Santanyí',
    notes: 'Jeden Mittwoch und Samstag.',
  },
  {
    id: 'seed-mercadona',
    name: 'Supermarkt Mercadona',
    category: 'shopping',
    area: 'überall auf der Insel',
    notes: 'Neugestaltet, ähnlich wie Lidl und Aldi. Preise top.',
  },

  // ---------- Bars & Nightlife ----------
  {
    id: 'seed-anssia',
    name: 'Anssia Beachclub',
    category: 'bar',
    area: 'Portixol / Palma',
    notes: 'Beachclub. www.anssia.com',
  },
  {
    id: 'seed-sky-almudaina',
    name: 'Sky-Bar Hotel Almudaina',
    category: 'bar',
    area: 'Palma',
    notes: 'Sky-Area-Bar mit Blick über Palma. hotelalmudaina.com',
  },
  {
    id: 'seed-arlequin',
    name: 'Arlequin Bar',
    category: 'bar',
    area: 'Palma (Altstadt)',
    notes: 'Verrückte Bar in der Altstadt. arlequingroup.es',
  },
  {
    id: 'seed-sala-luna',
    name: 'Sala Luna',
    category: 'bar',
    area: 'Palma (Santa Catalina)',
    notes: 'Discothek, große Bar mit Musik. Plaça del Vapor.',
  },
  {
    id: 'seed-la-coderia',
    name: 'Weinbar La Coderia',
    category: 'bar',
    area: 'Palma (Altstadt)',
    notes: 'Vins i cafè – Weinbar in der Altstadt.',
  },

  // ---------- Tipps & Infos ----------
  {
    id: 'seed-marident',
    name: 'Marident Clínica (Zahnarzt)',
    category: 'tipp',
    area: 'Illetas',
    notes: 'Empfehlung Ursula Klein. Immer akut auf Rechnung schreiben lassen – dann zahlt die Krankenkasse.',
  },
  {
    id: 'seed-bookthiscook',
    name: 'bookthiscook.com',
    category: 'tipp',
    area: 'Showcooking zuhause',
    notes: 'Showcooking zuhause zu sehr fairen Preisen. Empfehlung Moni Obst.',
  },
  {
    id: 'seed-a11-bus',
    name: 'A11 Flughafenbus',
    category: 'tipp',
    area: 'Ses Oliveres',
    notes: 'Haltestelle direkt vor Ses Oliveres.',
  },
  {
    id: 'seed-buch-111-orte',
    name: 'Buch: 111 Orte auf Mallorca',
    category: 'tipp',
    area: 'Buchtipp',
    notes: 'Buch mit 111 besonderen Orten, die man gesehen haben muss.',
  },
  {
    id: 'seed-buch-soul-places',
    name: 'Buch: Soul Places Mallorca',
    category: 'tipp',
    area: 'Buchtipp',
    notes: 'Von Johanna – mit persönlichen Bemerkungen.',
  },
  {
    id: 'seed-idealproperty',
    name: 'idealpropertymallorca.com',
    category: 'tipp',
    area: 'Website',
    notes: 'Website mit Infos (u.a. kostenlose Eintritte).',
  },
  {
    id: 'seed-mallorca-ordner',
    name: 'Mallorca-Ordner (Kleiderschrank)',
    category: 'tipp',
    area: 'zuhause',
    notes: 'Ordner mit Infos, Tipps, Visitenkarten und Wanderungen liegt im Kleiderschrank. Aktuelle Restaurant-Visitenkarten in der roten Mappe.',
  },
];
