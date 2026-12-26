const nl = {
  packDone: {
    "title": {
      "one": "{count} code is van jou",
      "other": "{count} codes zijn van jou"
    },
    "text": "Gebruik ze nu of later. Ze verlopen nooit.",
    "oneByOne": "Eén voor één"
  },

  meta: {
    title: "Pakketten QR-codes: 10 voor {price10}, 50 voor {price50} | {brand}",
    description:
      "Koop permanente dynamische QR-codes in pakketten en maak ze één voor één, vanuit een lijst of CSV. Eén betaling, geen abonnement of verlenging.",
    doneTitle: "Je pakket codes | {brand}",
    bulkTitle: "Codes in bulk maken | {brand}",
  },
  nav: { oneCode: "Eén code", myCodes: "Mijn codes", buyPack: "Pakket kopen" },

  packs: {
    title: "Meer codes, lagere prijs per code",
    lead: "Een pakket voegt credits toe aan je account. Met elke credit maak je één permanente QR-code, wanneer je hem nodig hebt: één voor één, vanuit een geplakte lijst of een CSV-bestand. Credits verlopen niet.",
    canceled: "De betaling is geannuleerd, er is niets afgeschreven.",
    balance: { one: "Je hebt nog {count} credit.", other: "Je hebt nog {count} credits." },
    makeNow: "Nu codes maken",
    save: "Bespaar {percent}%",
    once: "eenmalig, inclusief btw",
    perCode: "{perCode} per code in plaats van {single}.",
    pack_10: { title: "10 permanente codes", fit: "Tafels, kamers, een kleine winkel of een paar advertenties." },
    pack_50: { title: "50 permanente codes", fit: "Locaties, makelaars, producten, evenementen." },
    buy: "{count} codes kopen",
    opening: "Beveiligde betaling wordt geopend…",
    consent: "Ik wil direct codes maken. Ik ga ermee akkoord dat mijn herroepingsrecht van 14 dagen voor elke code vervalt zodra ik hem maak.",
    accept: "Door te betalen ga je akkoord met de {terms} en het {refund}.",
    terms: "voorwaarden",
    refund: "terugbetalingsbeleid",
    errors: {
      "bad-sku": "Kies een pakket.",
      consent: "Vink het vakje aan om te bevestigen. We hebben je akkoord nodig om codes direct te leveren.",
      "checkout-failed": "We konden de betaalpagina niet openen. Probeer het over een minuut opnieuw.",
    },
    promise: "Een betaalde code blijft werken, ook als je ons niets meer betaalt. Alleen misbruik, volledige terugbetaling of een betwiste betaling kunnen hem stoppen, zoals onze voorwaarden uitleggen.",
    points: [
      "Wijzig na het drukken de link van elke code, zo vaak je wilt",
      "Maak veel codes tegelijk en download ze in één ZIP met drukklare SVG-bestanden",
      "Geen abonnement, geen verlenging, geen vervaldatum, niet voor de codes en niet voor de credits",
    ],
  },

  done: {
    confirming: "Je betaling wordt bevestigd…",
    processingTitle: "De betaling wordt verwerkt",
    processingBody: "Je bank is de betaling nog aan het bevestigen. De credits verschijnen op je account zodra de betaling binnen is.",
    checkAgain: "Opnieuw controleren",
    notFoundTitle: "We konden deze betaling niet vinden",
    notFoundBody: "Als je hebt betaald, zijn je credits veilig. Log in met het e-mailadres waarmee je hebt betaald om ze te zien.",
    signIn: "Inloggen",
    balance: { one: "Je hebt nu {count} credit.", other: "Je hebt nu {count} credits." },
    makeCodes: "Mijn codes maken",
    otherEmail: "De credits staan op {email}. Log in met dat e-mailadres om ze te gebruiken. We sturen een eenmalige link, een wachtwoord is niet nodig.",
    signInAndMake: "Inloggen en mijn codes maken",
  },

  bulk: {
    title: "Codes in bulk maken",
    loading: "Je credits worden geladen…",
    noCredits: "Je hebt geen credits meer. {link} om codes in bulk te maken.",
    buyLink: "Koop 10 of 50 codes",
    form: {
      listLabel: "Links, één per regel",
      placeholder: "https://yourcafe.com/menu\nTafel 2, https://yourcafe.com/table-2",
      making: "Je codes worden gemaakt…",
      rowProblem: "Regel {line}: “{value}”. {problem}",
      rowProblemEmpty: "Regel {line}: {problem}",
      errors: {
        "signed-out": "Je sessie is verlopen. Log opnieuw in.",
        "file-too-big": "Dit bestand is te groot. Upload maximaal 1000 rijen.",
        failed: "We konden de codes niet maken. Er zijn geen credits gebruikt. Probeer het opnieuw.",
        empty: "Voeg minstens één link toe, één per regel, of upload een CSV-bestand.",
        "too-many-rows": "Dat zijn meer dan 1000 codes. Splits de lijst en maak ze in delen.",
        "no-link-column": "We konden geen kolom met links vinden. Noem hem url of link, of zet één link per regel.",
        "not-enough-credits": "Voor deze lijst zijn {needed} credits nodig en je hebt er {balance}. Koop een pakket of maak de lijst korter.",
        "invalid-rows": { one: "{count} rij moet worden verbeterd. Er is nog geen code gemaakt.", other: "{count} rijen moeten worden verbeterd. Er is nog geen code gemaakt." },
      },
      destination: {
        empty: "Vul de link in die deze code moet openen.",
        "too-long": "Deze link is te lang. Gebruik een korter adres.",
        "control-characters": "De link bevat verborgen tekens. Plak hem opnieuw of typ hem.",
        "not-http": "Gebruik een webadres dat begint met https://",
        "not-https": "Gebruik een beveiligd adres dat begint met https://. Permanente codes openen alleen versleutelde sites, om de mensen die ze scannen te beschermen.",
        credentials: "Verwijder de naam en de @ voor het adres. Zulke links worden gebruikt om betrouwbare sites na te maken.",
        "incomplete-host": "Vul het volledige adres in, bijvoorbeeld https://yourcafe.com",
        invalid: "Dit lijkt geen webadres. Probeer https://yourcafe.com",
        unsafe: "Google markeert deze pagina als gevaarlijk (phishing of malware), dus een code kan hem niet openen.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Je hebt {count} codecredit uit je pakket.", other: "Je hebt {count} codecredits uit je pakket." },
    makeCodes: "Codes maken",
    makeMany: "In bulk maken",
    downloadAll: "Alles downloaden als ZIP",
    packsLink: "Pakketten van 10 en 50",
    createMore: "Meer nodig? {link}",
    createMoreLink: "10 codes voor {price10}, 50 voor {price50}",
    useCredit: { one: "1 credit gebruiken (nog {count})", other: "1 credit gebruiken (nog {count})" },
    making: "Je code wordt gemaakt…",
    errors: {
      "signed-out": "Je sessie is verlopen. Log opnieuw in om je credits te gebruiken.",
      "no-credits": "Je hebt geen credits meer. Betaal voor deze code of koop een pakket.",
      unsafe:
        "Google markeert deze pagina als gevaarlijk (phishing of malware), dus een code kan hem niet openen. Is het je eigen site, controleer hem dan in Google Search Console en probeer het opnieuw.",
      failed: "We konden de code niet maken. Er is geen credit gebruikt. Probeer het opnieuw.",
    },
    packPaidTitle: "Je pakket is betaald",
    packPaidBody: "Er staan {count} codecredits op {email}.",
  },
};
export default nl;
