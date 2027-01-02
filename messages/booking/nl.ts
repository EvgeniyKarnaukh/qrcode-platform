const messages = {
  "visitor": {
    "service": "Wat wil je boeken?",
    "minutes": {
      "one": "{count} minuut",
      "other": "{count} minuten"
    },
    "day": "Kies een dag",
    "time": "Kies een tijd",
    "later": "Latere dagen",
    "earlier": "Eerdere dagen",
    "zone": "Tijden in {zone}",
    "none": "Geen vrije tijden op deze dagen.",
    "details": "Je gegevens",
    "name": "Je naam",
    "email": "E-mail",
    "book": "Boeken",
    "booking": "Boeken…",
    "changeTime": "Tijd wijzigen",
    "taken": "Iemand heeft deze tijd net geboekt. Kies een andere.",
    "failed": "De boeking is niet gelukt. Probeer het opnieuw.",
    "tooMany": "Er zijn al meerdere boekingen met dit e-mailadres. Neem contact op met {name}.",
    "notNow": "Online boeken kan nu even niet. Neem rechtstreeks contact op met {name}.",
    "doneTitle": "Je afspraak staat vast",
    "doneText": "We hebben de details gemaild. Daar kun je wijzigen of annuleren.",
    "addCalendar": "Toevoegen aan mijn agenda",
    "another": "Andere tijd kiezen"
  },
  "manage": {
    "title": "Je afspraak",
    "cancel": "Afspraak annuleren",
    "ask": "Deze afspraak annuleren?",
    "keep": "Behouden",
    "cancelled": "Je afspraak is geannuleerd.",
    "past": "Deze afspraak kun je hier niet meer wijzigen."
  },
  "mailVisitor": {
    "subject": "Je afspraak bij {name}: {when}",
    "manage": "Wijzigen of annuleren",
    "cancelSubject": "Geannuleerd: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nieuwe afspraak: {visitor}, {when}",
    "text": "De afspraak staat al in je agenda.",
    "cancelSubject": "Afspraak geannuleerd: {visitor}, {when}",
    "brokenSubject": "Je agenda is niet meer gekoppeld",
    "brokenText": "Niemand kan op je pagina boeken tot je hem opnieuw koppelt. Bestaande afspraken blijven in je agenda."
  },
  "owner": {
    "ask1": "We zien wanneer je bezet bent",
    "ask1Hint": "Alleen de tijden, nooit de inhoud. Zo boekt niemand een bezette tijd",
    "ask2": "We voegen nieuwe afspraken toe",
    "ask2Hint": "En verwijderen ze als ze worden geannuleerd",
    "ask3": "Je kunt altijd ontkoppelen",
    "ask3Hint": "Gemaakte afspraken blijven in je agenda",
    "calendar": "Agenda",
    "hours": "Werktijden",
    "services": "Diensten",
    "addService": "Dienst toevoegen",
    "serviceName": "Naam van de dienst",
    "duration": "Duur in minuten",
    "price": "Prijs, als je die wilt tonen",
    "break": "Pauze tussen afspraken",
    "notice": "Minstens zo lang van tevoren boeken",
    "ahead": "Hoogstens zo ver vooruit boeken",
    "next": "Volgende afspraak",
    "noNext": "Nog geen afspraken.",
    "useCalendar": "Je agenda",
    "useLink": "Een link",
    "moved": "Verplaats of verwijder je een afspraak in je agenda, laat het de bezoeker dan zelf weten. Wij sturen dan geen bericht.",
    "broken": "Je agenda moet opnieuw worden gekoppeld.",
    "missing": {
      "calendar": "Kies een agenda.",
      "service": "Voeg minstens één dienst toe.",
      "name": "Geef elke dienst een naam.",
      "check": "Controleer de tijdzone, de werktijden en de getallen."
    }
  }
};
export default messages;
