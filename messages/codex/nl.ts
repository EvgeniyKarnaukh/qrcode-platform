const nl = {
  promiseTitle: "Je QR-code stopt nooit met werken. Ook niet als je ons niet meer betaalt.",
  promiseText:
    "Andere generatoren zetten codes uit als een abonnement stopt, terwijl het menu of de doos al gedrukt is. Wij niet. Een betaalde code stopt alleen als hij voor fraude wordt gebruikt, of als de betaling wordt terugbetaald of betwist.",
  rulesTitle: "10 regels waar we ons aan houden",
  rulesLead:
    "Er bestaat geen gezamenlijke norm voor QR-codebedrijven, dus schreven we onze eigen. Bij elke regel staat eerlijk of hij al geldt.",
  readAll: "Lees alle regels",
  seePrices: "Bekijk de prijzen: eenmalig betalen, vanaf € 29",
  status: { live: "Geldt nu", partly: "Geldt deels", "with-plans": "Vanaf dag één van de abonnementen", building: "In de maak" },
  page: {
    metaTitle: "De 10 regels voor eerlijke QR-codes | Lifetime QR Code",
    metaDescription:
      "Tien openbare regels die we volgen, elk met een eerlijke status: codes die nooit uitgaan, geen verborgen proefperiodes, exporteerbare gegevens, een mens bij support.",
    eyebrow: "Onze gedragscode, versie 1.0",
    title: "10 regels voor eerlijke QR-codes",
    lead: "Er bestaat geen gezamenlijke norm voor QR-codebedrijven. Daarom schreven we onze eigen regels en maakten we ze openbaar. Bij elke regel staat eerlijk of hij al geldt en wat er nog moet komen.",
    summary: "{live} van de 10 regels gelden vandaag volledig.",
    updated: "Laatst bijgewerkt op {date}.",
    nowLabel: "Geldt nu",
    nextLabel: "Moet nog komen",
    whyTitle: "Waarom we dit publiceren",
    whyText:
      "Veel QR-diensten zetten codes uit als een abonnement stopt, terwijl het menu of de doos al gedrukt is. Een regel die je kunt controleren is meer waard dan een slogan. Als alle 10 regels gelden, publiceren we ze als open norm die elk bedrijf kan ondertekenen.",
    checkTitle: "Houd ons eraan",
    checkText: "Zie je dat we een regel breken, schrijf ons dan. Een mens leest elk bericht.",
    support: "Neem contact op",
    export: "Mijn gegevens exporteren",
    navPricing: "Prijzen",
    navGenerator: "Gratis generator",
    navMyCodes: "Mijn codes",
    continuity: {
      title: "Als we ooit stoppen: ons overdrachtsplan",
      lead: "We willen deze dienst tientallen jaren draaien. Maar een belofte over gedrukte codes moet ook het slechtste geval dekken. Daarom staat hier wat we dan doen, in deze volgorde.",
      steps: [
        "We laten het elke klant minstens 12 maanden van tevoren weten, per e-mail en op deze site. Al die tijd blijft elke betaalde code doorsturen naar de laatste link.",
        "Je kunt op elk moment al je codes en links downloaden als CSV of JSON, dus je hebt altijd een compleet overzicht.",
        "Korte links draaien op een eigen domein, ltqr.net, en op het netwerk van Cloudflare, los van deze website en de database. Codes met een link blijven doorsturen, ook als deze site niet bereikbaar is; codes die een gehoste pagina openen (een contactkaart, wifi-gegevens, een tekst) hebben deze site nog wel nodig.",
        "We dragen het domein van de korte links en de lijst met doorverwijzingen over aan een bedrijf of organisatie die schriftelijk belooft elke betaalde code werkend te houden, en noemen die partij in onze aankondiging.",
        "Neemt niemand het over, dan laten we elke betaalde code met een link staan op een vaste, vooruitbetaalde doorverwijzing naar de laatste link zolang het domein betaald is, en maken we van elke gehoste pagina een statische pagina die op dezelfde manier wordt aangeboden.",
      ],
      status: "Nog te doen: het domein van de korte links 10 jaar vooruitbetalen. We werken deze pagina bij zodra dat is gebeurd.",
    },
  },
  rules: {
    neverOff: {
      title: "Een gedrukte code gaat nooit uit",
      text: "Ook niet als je stopt met betalen. Na het einde van een abonnement blijft de code je laatste link openen.",
      now: "Vastgelegd in onze regels en getest bij elke wijziging. Alleen fraude, een terugbetaling of een betwiste betaling stopt een betaalde code.",
      next: "",
    },
    noHiddenTrials: {
      title: "Geen verborgen proefperiodes",
      text: "Je ziet de prijs voordat je een code maakt. Niets wordt een betaald abonnement zonder jouw ja.",
      now: "Elke prijs staat er voordat je een code maakt, en een permanente code is een eenmalige betaling.",
      next: "",
    },
    renewalReminder: {
      title: "Een herinnering vóór elke verlenging",
      text: "Een e-mail vóór elke afschrijving, ook voor bedrijven.",
      now: "Business en Agency zijn nu te koop. Een paar dagen voor elke verlenging, per maand of per jaar, sturen we een herinnering per e-mail.",
      next: "",
    },
    easyCancel: {
      title: "Opzeggen in twee klikken",
      text: "Geen telefoontjes, geen reeks aanbiedingen om je te houden.",
      now: "In Mijn codes opent \"Beheren of opzeggen\" de facturatiepagina, waar je in twee klikken opzegt. Geen telefoontjes, geen aanbiedingen om je te houden, en je codes blijven werken.",
      next: "",
    },
    yourCodes: {
      title: "Je codes zijn van jou",
      text: "Gebruik je eigen domein en exporteer elke code en link als CSV of JSON.",
      now: "Download al je codes, links en bestellingen als CSV of JSON vanuit Mijn codes, op elk moment, gratis. Met Business en Agency kunnen je codes ook je eigen domein dragen. Dat blijft werken na het einde van het abonnement, zolang je het domein en het DNS-record houdt. Het ltqr.net-adres van elke code werkt altijd.",
      next: "",
    },
    outliveUs: {
      title: "Codes overleven het bedrijf",
      text: "Domeinen voor korte links die jaren vooruit zijn betaald, en een geschreven plan om doorverwijzingen over te dragen als we ooit stoppen.",
      now: "Korte links draaien op een eigen domein en netwerk, los van deze website, en ons geschreven overdrachtsplan staat hieronder.",
      next: "Het domein van de korte links 10 jaar vooruitbetalen.",
    },
    phishing: {
      title: "Bescherming tegen phishing",
      text: "Links worden vergeleken met lijsten van schadelijke sites, en elke melding krijgt binnen 24 uur een antwoord.",
      now: "Elke link die een code opent, vergelijken we met de lijst van schadelijke sites van Google zodra hij wordt ingesteld en daarna elke dag opnieuw. Dynamische codes openen alleen https-links, op elke gehoste pagina staat een meldlink en een mens controleert elke melding binnen 24 uur.",
      next: "",
    },
    minimalData: {
      title: "Zo min mogelijk gegevens over scans",
      text: "We leggen alleen de tijd, het land en het apparaat van een scan vast. Geen IP-adressen, geen cookies bij mensen die scannen.",
      now: "Een scan stuurt ons alleen de tijd, het land en het type browser. Geen IP-adressen, geen cookies bij mensen die scannen. Je kunt het tellen van scans voor elke code uitzetten.",
      next: "",
    },
    correctCodes: {
      title: "Technisch correcte codes",
      text: "Gemaakt volgens de norm ISO/IEC 18004 met sterke foutcorrectie, en een contrastcontrole voordat je downloadt.",
      now: "Codes volgen ISO/IEC 18004 met foutcorrectieniveau Q en een volledige witte rand. De generator waarschuwt bij zwak contrast en controleert of een code met een eigen stijl nog leesbaar is. Een gratis tool maakt codes met GS1 Digital Link voor producten.",
      next: "",
    },
    humanSupport: {
      title: "Ondersteuning door een mens",
      text: "Een echt mens antwoordt binnen 2 werkdagen.",
      now: "Schrijf naar de ondersteuning en een mens antwoordt binnen 2 werkdagen.",
      next: "",
    },
  },
};

export default nl;
