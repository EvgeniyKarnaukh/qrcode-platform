const messages = {
  "visitor": {
    "service": "Co chcesz zarezerwować?",
    "minutes": {
      "one": "{count} minuta",
      "few": "{count} minuty",
      "many": "{count} minut",
      "other": "{count} minuty"
    },
    "day": "Wybierz dzień",
    "time": "Wybierz godzinę",
    "later": "Późniejsze dni",
    "earlier": "Wcześniejsze dni",
    "zone": "Godziny w strefie {zone}",
    "none": "Brak wolnych terminów w tych dniach.",
    "details": "Twoje dane",
    "name": "Imię i nazwisko",
    "email": "E-mail",
    "book": "Rezerwuj",
    "booking": "Rezerwowanie…",
    "changeTime": "Zmień godzinę",
    "taken": "Ten termin właśnie został zajęty. Wybierz inny.",
    "failed": "Rezerwacja się nie powiodła. Spróbuj ponownie.",
    "tooMany": "Na ten adres e-mail jest już kilka rezerwacji. Skontaktuj się z: {name}.",
    "notNow": "Rezerwacja online jest teraz niedostępna. Skontaktuj się bezpośrednio z: {name}.",
    "doneTitle": "Termin zarezerwowany",
    "doneText": "Szczegóły są w e-mailu. Możesz tam zmienić lub odwołać termin.",
    "addCalendar": "Dodaj do mojego kalendarza",
    "another": "Wybierz inny termin"
  },
  "manage": {
    "title": "Twoja rezerwacja",
    "cancel": "Odwołaj rezerwację",
    "ask": "Odwołać tę rezerwację?",
    "keep": "Zostaw",
    "cancelled": "Rezerwacja została odwołana.",
    "past": "Tej rezerwacji nie można już tutaj zmienić."
  },
  "mailVisitor": {
    "subject": "Rezerwacja, {name}: {when}",
    "manage": "Zmień lub odwołaj",
    "cancelSubject": "Odwołano: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nowa rezerwacja: {visitor}, {when}",
    "text": "Jest już w Twoim kalendarzu.",
    "cancelSubject": "Rezerwacja odwołana: {visitor}, {when}",
    "brokenSubject": "Twój kalendarz nie jest już połączony",
    "brokenText": "Nikt nie zarezerwuje terminu na Twojej stronie, dopóki nie połączysz go ponownie. Dotychczasowe rezerwacje zostają w kalendarzu."
  },
  "owner": {
    "ask1": "Widzimy, kiedy masz zajęty czas",
    "ask1Hint": "Tylko godziny, nigdy treść. Dzięki temu nikt nie zarezerwuje zajętego terminu",
    "ask2": "Dodajemy nowe rezerwacje",
    "ask2Hint": "I usuwamy je po odwołaniu",
    "ask3": "Możesz odłączyć w każdej chwili",
    "ask3Hint": "Dotychczasowe rezerwacje zostają w kalendarzu",
    "calendar": "Kalendarz",
    "hours": "Godziny pracy",
    "services": "Usługi",
    "addService": "Dodaj usługę",
    "serviceName": "Nazwa usługi",
    "duration": "Czas trwania w minutach",
    "price": "Cena, jeśli ma być widoczna",
    "break": "Przerwa między wizytami",
    "notice": "Rezerwacja z wyprzedzeniem co najmniej",
    "ahead": "Rezerwacja z wyprzedzeniem najwyżej",
    "next": "Najbliższa rezerwacja",
    "noNext": "Nie ma jeszcze rezerwacji.",
    "useCalendar": "Twój kalendarz",
    "useLink": "Link",
    "moved": "Jeśli przeniesiesz lub usuniesz rezerwację w kalendarzu, powiadom o tym gościa. My wtedy do niego nie piszemy.",
    "broken": "Kalendarz trzeba połączyć ponownie.",
    "missing": {
      "calendar": "Wybierz kalendarz.",
      "service": "Dodaj co najmniej jedną usługę.",
      "name": "Podaj nazwę każdej usługi.",
      "check": "Sprawdź strefę czasową, godziny pracy i liczby."
    }
  }
};
export default messages;
