const nl = {
  bulk: {
    "balanceShort": {
      "one": "Je hebt {count} credit. Eén code kost er één.",
      "other": "Je hebt {count} credits. Eén code kost er één."
    },
    "addTitle": "Voeg je lijst toe",
    "addText": "Een CSV-bestand uit Excel of Google Sheets, tot 1000 links.",
    "dropHere": "Zet het bestand hier neer",
    "chooseFile": "Bestand kiezen",
    "pasteLinks": "Of plak links",
    "pasteTitle": "Links plakken",
    "pasteText": "Eén per regel. Een naam voor de link is optioneel.",
    "next": "Volgende",
    "checking": "Je lijst wordt gecontroleerd…",
    "checkTitle": {
      "one": "{count} code te maken",
      "other": "{count} codes te maken"
    },
    "checkText": "Kijk de lijst door. We hebben geen fouten in de links gevonden.",
    "more": "en nog {count}",
    "make": {
      "one": "{count} code maken",
      "other": "{count} codes maken"
    },
    "takes": {
      "one": "Kost {count} van je {balance} credits. Je kunt elke link later wijzigen.",
      "other": "Kost {count} van je {balance} credits. Je kunt elke link later wijzigen."
    },
    "fixTitle": "De lijst moet worden aangepast",
    "otherList": "Andere lijst kiezen",
    "ready": {
      "one": "{count} code is klaar",
      "other": "{count} codes zijn klaar"
    },
    "readyText": "Eén ZIP-bestand met alle afbeeldingen voor druk, een spreadsheet en een PDF-rapport voor je klant.",
    "downloadAll": "Alles downloaden",
    "addNames": "Namen in het rapport zetten",
    "onlyReport": "Alleen het rapport",
    "lost": "De verbinding is verbroken en de codes zijn misschien al klaar. Laad de pagina opnieuw en kijk onder ‘Eerdere lijsten’ voordat je het nog eens probeert.",
    "optional": "(optioneel)",
    "done": "Klaar"
  },
  download: {
    reportTitle: "Namen op het rapport",
    reportHelp: "Optioneel. Ze staan op de eerste pagina van de PDF en worden niet opgeslagen.",
    project: "Project",
    customer: "Klant",
    earlier: "Eerdere lijsten",
  },
  report: {
    title: "QR-coderapport",
    project: "Project",
    customer: "Klant",
    codes: "Codes in dit rapport",
    working: "Werkende codes op {date}",
    made: "Codes gemaakt op",
    shortLinks: "Adres van de korte links",
    damage: "Bestand tegen beschadiging",
    damageValue: "Foutcorrectieniveau Q: een code blijft leesbaar, ook als tot ongeveer 25% van de gegevens beschadigd is",
    files: "Bestanden",
    filesValue: "SVG om op elk formaat te printen, PNG van minstens 100 mm bij 300 dpi, CSV-lijst van alle codes",
    service: "QR-codedienst",
    serviceValue: "{brand}, {company}, Ierland. Bedrijfsnummer {cro}, btw-nummer {vat}",
    promiseTitle: "Zo werken deze codes",
    promise: [
      "Elke code opent een korte link die naar het adres in de lijst leidt. Dat adres kan later worden gewijzigd zonder de code opnieuw te printen.",
      "De codes hebben geen vervaldatum en geen jaarlijkse kosten. Ze blijven werken, ook als het account waarmee ze zijn gemaakt niet meer voor een abonnement betaalt.",
      "Een code stopt alleen als hij wordt gebruikt voor fraude of misbruik, als de betaling ervan wordt terugbetaald of als de betaling ervan wordt betwist.",
    ],
    listTitle: "Alle codes",
    stopped: "Gestopt",
    missingCharacters: "Sommige tekens kunnen niet in dit rapport worden weergegeven en verschijnen als ‘?’. In de CSV-lijst staan de volledige namen.",
    page: "Pagina {page} van {total}",
  },
};
export default nl;
