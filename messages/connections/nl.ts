const messages = {
  "title": "Koppelingen",
  "intro": "Aanvragen en boekingen gaan naar de programma’s die je al gebruikt.",
  "calendar": "Agenda",
  "crm": "CRM",
  "on": "Aan",
  "paused": "Gepauzeerd",
  "broken": "Even nakijken",
  "inPlans": "Koppelingen horen bij Business en Agency.",
  "seePrices": "Prijzen bekijken",
  "book": {
    "other": "Een andere boekingspagina",
    "otherHint": "Plak een link: Calendly, Booksy en andere",
    "label": "Afspraak maken",
    "link": "Boekingslink",
    "where": "Stel dit per pagina in: open de pagina en zet de boekingsknop aan."
  },
  "hook": {
    "title": "Een ander CRM",
    "hint": "Via Zapier of Make",
    "address": "Webhookadres",
    "make1": "Maak in Make een scenario en voeg ‘Webhooks’, ‘Custom webhook’ toe.",
    "zapier1": "Maak in Zapier een Zap die begint met ‘Webhooks by Zapier’, ‘Catch Hook’.",
    "step2": "Kopieer het adres dat je daar krijgt en plak het hierboven.",
    "step3": "Stuur een testaanvraag en kies daarna je CRM als volgende stap.",
    "cost": "Zapier vraagt hiervoor een betaald abonnement. Make heeft een gratis abonnement."
  },
  "test": {
    "button": "Testaanvraag sturen",
    "ok": "Aangekomen.",
    "failed": "Niet aangekomen. Controleer het adres."
  },
  "secret": {
    "title": "Ondertekeningssleutel",
    "text": "Voor ontwikkelaars: hiermee zie je dat een aanvraag van ons komt.",
    "show": "Tonen"
  },
  "error": {
    "address": "Plak een volledig adres dat begint met https://",
    "blocked": "We kunnen dit adres niet gebruiken."
  },
  "last": "Laatste aanvraag: {time}",
  "save": "Opslaan",
  "disconnect": {
    "button": "Ontkoppelen",
    "title": "{service} ontkoppelen?",
    "text": "Nieuwe aanvragen gaan daar niet meer heen. Ze komen nog wel hier en per e-mail binnen."
  },
  "mail": {
    "subject": "{service} neemt je aanvragen niet aan",
    "text": "Er is geen aanvraag verloren: je vindt ze allemaal in je account. Open Koppelingen en controleer deze.",
    "button": "Koppelingen openen"
  },
  "direct": {
    "connect": "{service} koppelen",
    "continue": "Doorgaan met {service}",
    "notNow": "Niet nu",
    "willAsk": "{service} vraagt je in te loggen en dit toe te staan.",
    "ask1": "Elke aanvraag wordt een contact of lead",
    "ask1Hint": "Met het bericht als notitie",
    "ask2": "We verwijderen of overschrijven niets",
    "ask2Hint": "We zoeken eerst op e-mail naar een bestaand contact",
    "ask3": "Je kunt altijd ontkoppelen",
    "ask3Hint": "Contacten die al zijn gemaakt, blijven in {service}",
    "connected": "Gekoppeld",
    "auto": "Elke nieuwe aanvraag gaat vanzelf naar {service}.",
    "toName": "Naam van het contact",
    "toNote": "Notitie",
    "pageName": "Naam van de pagina",
    "toSource": "Bron",
    "testMade": "We hebben een testcontact ‘{name}’ toegevoegd. Je kunt het in {service} verwijderen.",
    "handedOver": "Doorgegeven"
  },
  "reason": {
    "denied": "De toegang is niet toegestaan. Er is niets veranderd.",
    "expired": "Dit duurde te lang. Koppel opnieuw.",
    "signInAgain": "{service} accepteert onze toegang niet meer. Koppel opnieuw.",
    "noAnswer": "{service} gaf geen antwoord. We proberen het opnieuw.",
    "rejected": "{service} heeft deze aanvraag niet geaccepteerd. Controleer daar de verplichte velden."
  },
  "salesforce": {
    "id": "Salesforce-organisatie-ID",
    "step1": "Open in Salesforce Setup, Company Information, en kopieer de Organization ID.",
    "step2": "Zet Web-to-Lead aan en laat de reCAPTCHA-controle uit.",
    "note": "Salesforce neemt zo tot 500 leads per dag aan en bevestigt ze niet afzonderlijk.",
    "testSent": "We hebben een testlead met de naam ‘{name}’ verstuurd. Salesforce bevestigt dit niet, dus zoek hem tussen je leads.",
    "repeats": "Salesforce maakt voor elke aanvraag een nieuwe lead. De eigen duplicaatregels van Salesforce bepalen wat er met herhalingen gebeurt."
  }
};
export default messages;
