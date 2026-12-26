const copy = {
  title: "Veelgestelde vragen",
  lead: "Duidelijke antwoorden over gratis en permanente QR-codes, prijzen, privacy en wat er na het drukken gebeurt.",
  faqLink: "Veelgestelde vragen",
  helpLink: "Helpcentrum",
  allQuestions: "Lees alle vragen",
  moreHelp: "Nog hulp nodig?",
  guides: "Stap-voor-stapuitleg",
  promise: "Onze belofte",
  refund: "Terugbetalingsbeleid",
  privacy: "Privacybeleid",
  pricing: "Prijzen",
  support: "Neem contact op",
  "managedItems": [
    {
      "q": "Waarom staat er Link bij mijn betaling?",
      "a": "Kaartbetalingen op deze site lopen via Link, een dienst van Stripe die als verkoper optreedt. Link rekent de juiste belasting voor je land en mailt je het betaalbewijs en de factuur. Op je kaartafschrift staat LINK.COM*. Voor de code zelf, de support en onze levenslange belofte blijven wij verantwoordelijk."
    },
    {
      "q": "Kan ik vanuit elk land met een kaart betalen?",
      "a": "Vanuit bijna elk land. Stripe accepteert deze betalingen niet uit China, Cuba, Iran, Kosovo, Noord-Korea, Rusland, Syrië, Ascension en Tristan da Cunha. Bij het afrekenen zie je de prijs mogelijk in je eigen valuta."
    }
  ],
  groups: {
    promise: {
      title: "Codes en onze belofte",
      items: [
        {
          q: "Is de gratis QR-code echt gratis?",
          a: "Ja. Voor de statische generator heb je geen account nodig, en er is geen watermerk of downloadlimiet. De inhoud zit in de code zelf, niet in onze dienst.",
        },
        {
          q: "Wat betekent ‘voor altijd’?",
          a: "Een permanente code heeft geen vervaldatum en geen verlengingskosten. Hij blijft de laatste bestemming openen, ook als een abonnement eindigt of je hem archiveert. Alleen misbruik, een terugbetaling of een betwiste betaling kan hem stoppen.",
        },
        {
          q: "Waarom kan ik op die belofte vertrouwen?",
          a: "Codes met een link gebruiken ltqr.net op Cloudflare, los van de website en de database. De belofte staat in onze voorwaarden en we testen de regels voor het doorsturen bij elke wijziging. Gehoste inhoudspagina’s hebben onze website nog wel nodig om hun inhoud te tonen.",
        },
        {
          q: "Wat gebeurt er als Lifetime QR Code stopt?",
          a: "Ons gepubliceerde overdrachtsplan voorziet in een aankondiging van minstens 12 maanden vooraf, doorsturen gedurende die hele periode en overdracht van ltqr.net en de doorverwijzingen aan een partij die belooft ze werkend te houden. Neemt niemand het over, dan komen er vaste, vooruitbetaalde doorverwijzingen en statische gehoste pagina’s zolang het domein betaald is. Het domein tien jaar vooruitbetalen moet nog gebeuren.",
        },
        {
          q: "Wat is het verschil tussen statische en permanente codes?",
          a: "Een statische code bevat de inhoud zelf en is na het drukken niet te wijzigen. Een permanente code bevat onze korte link: je kunt wijzigen wat hij opent zonder de gedrukte afbeelding te vervangen.",
        },
        {
          q: "Kan ik een gedrukte statische code omzetten naar een code die ik kan wijzigen?",
          a: "Nee. In een statische code zit de bestemming of inhoud al vast. Maak een permanente code en druk de nieuwe afbeelding.",
        },
      ],
    },
    payments: {
      title: "Betalingen en abonnementen",
      items: [
        {
          q: "Wat kost een permanente code?",
          a: "Eén code kost eenmalig € 29, inclusief btw. Voor de code betaal je geen maandbedrag. Pakketten van 10 en 50 kosten € 199 en € 690, inclusief btw.",
        },
        {
          q: "Hoe werken pakketten?",
          a: "Een pakket voegt credits toe aan je account. Met één credit maak je één permanente code. Gebruik je credits los of in bulk; ze verlopen nooit.",
        },
        {
          q: "Heb ik een abonnement nodig?",
          a: "Nee. Je kunt permanente codes of pakketten kopen zonder abonnement. Business en Agency zijn optionele abonnementen met extra functies en credits voor permanente codes; bij Prijzen vind je de huidige functies en limieten.",
        },
        {
          q: "Wat als ik een abonnement Business of Agency opzeg?",
          a: "Je abonnement stopt na de betaalde periode. Alleen de extra functies stoppen; de codes die je hebt gemaakt blijven werken en je kunt ze blijven wijzigen. Ongebruikte credits blijven van jou.",
        },
        {
          q: "Kan ik mijn geld terugkrijgen?",
          a: "Stopt je code door een fout aan onze kant en kunnen we die niet binnen vijf werkdagen na je melding oplossen, dan betalen we het volledige bedrag terug. Een geleverde code betalen we niet terug als je je bedenkt; consumenten kunnen voor ongebruikte credits uit een pakket binnen 14 dagen gebruikmaken van hun herroepingsrecht. Voor abonnementen gelden aparte regels. In het terugbetalingsbeleid staan de details en je wettelijke rechten.",
        },
        {
          q: "Kan ik een btw-factuur krijgen?",
          a: "Ja. Vul bij het afrekenen zo nodig je bedrijfsnaam en btw-nummer in. Open na de betaling het accountmenu in Mijn codes en kies Betaalbewijzen om je betaalbewijs af te drukken of als PDF op te slaan.",
        },
      ],
    },
    usage: {
      title: "Je codes gebruiken",
      items: [
        {
          q: "Hoe wijzig ik een bestemming na het drukken?",
          a: "Log in met het e-mailadres waarmee je hebt gekocht. Open de code in Mijn codes en kies Wijzigen, vul een beveiligd HTTPS-adres in en sla op. Het duurt ongeveer een minuut voordat de wijziging overal is doorgevoerd; de gedrukte code blijft hetzelfde.",
        },
        {
          q: "Kan ik scans tellen?",
          a: "Bij permanente codes zie je het aantal scans per dag, land en apparaat, zonder telling van unieke bezoekers. Je vindt ze in Mijn codes. Je kunt het tellen per code uitzetten zonder de code te stoppen.",
        },
        {
          q: "Welke gegevens bewaren jullie over mensen die scannen?",
          a: "We bewaren opgetelde dagtotalen per land en per apparaat of besturingssysteem, geen afzonderlijke IP-adressen of trackingcookies. Bots en linkvoorbeelden tellen niet mee. Zie het privacybeleid.",
        },
        {
          q: "Kan ik mijn codes en links exporteren?",
          a: "Ja. In Mijn codes kun je via Alles downloaden in het accountmenu een CSV of JSON downloaden; in JSON staan ook de bestellingen. In het dashboard is ook een ZIP met de afbeeldingen van je codes en een spreadsheet met links beschikbaar.",
        },
        {
          q: "Wat gebeurt er als ik een code archiveer?",
          a: "Archiveren verbergt hem alleen uit de lijst met actieve codes. Hij blijft werken. Gearchiveerde codes vind je in Mijn codes en je kunt ze terugzetten naar actief.",
        },
        {
          q: "Hoe meld ik een schadelijke QR-code?",
          a: "Kies onderaan de site Een QR-code melden en vul de korte link in. Een mens controleert elke melding binnen 24 uur; een code die gevaarlijk blijkt, wordt gepauzeerd.",
        },
      ],
    },
  },
};
export default copy;
