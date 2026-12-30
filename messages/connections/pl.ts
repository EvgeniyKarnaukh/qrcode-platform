const messages = {
  "title": "Połączenia",
  "intro": "Zgłoszenia i rezerwacje trafiają do narzędzi, których już używasz.",
  "calendar": "Kalendarz",
  "crm": "CRM",
  "on": "Włączone",
  "paused": "Wstrzymane",
  "broken": "Wymaga uwagi",
  "inPlans": "Połączenia są w planach Business i Agency.",
  "seePrices": "Zobacz ceny",
  "book": {
    "other": "Inna strona rezerwacji",
    "otherHint": "Wklej link: Calendly, Booksy i inne",
    "label": "Umów termin",
    "link": "Link do rezerwacji",
    "where": "Ustawisz to na każdej stronie: otwórz ją i włącz przycisk rezerwacji."
  },
  "hook": {
    "title": "Inny CRM",
    "hint": "Przez Zapier lub Make",
    "address": "Adres webhooka",
    "make1": "W Make utwórz scenariusz i dodaj „Webhooks”, „Custom webhook”.",
    "zapier1": "W Zapier utwórz Zap, który zaczyna się od „Webhooks by Zapier”, „Catch Hook”.",
    "step2": "Skopiuj otrzymany adres i wklej go powyżej.",
    "step3": "Wyślij zgłoszenie testowe, a potem wybierz swój CRM jako następny krok.",
    "cost": "Zapier wymaga do tego płatnego planu. Make ma darmowy."
  },
  "test": {
    "button": "Wyślij zgłoszenie testowe",
    "ok": "Dotarło.",
    "failed": "Nie dotarło. Sprawdź adres."
  },
  "secret": {
    "title": "Klucz podpisu",
    "text": "Dla programistów: potwierdza, że zgłoszenie pochodzi od nas.",
    "show": "Pokaż"
  },
  "error": {
    "address": "Wklej pełny adres, który zaczyna się od https://",
    "blocked": "Nie możemy użyć tego adresu."
  },
  "last": "Ostatnie zgłoszenie: {time}",
  "save": "Zapisz",
  "disconnect": {
    "button": "Odłącz",
    "title": "Odłączyć {service}?",
    "text": "Nowe zgłoszenia nie będą tam trafiać. Nadal przychodzą tutaj i e-mailem."
  },
  "mail": {
    "subject": "{service} nie przyjmuje zgłoszeń",
    "text": "Żadne zgłoszenie nie przepadło: wszystkie są na Twoim koncie. Otwórz Połączenia i sprawdź to połączenie.",
    "button": "Otwórz Połączenia"
  },
  "direct": {
    "connect": "Połącz z {service}",
    "continue": "Dalej z {service}",
    "notNow": "Nie teraz",
    "willAsk": "{service} poprosi o zalogowanie i zgodę.",
    "ask1": "Każde zgłoszenie staje się kontaktem lub leadem",
    "ask1Hint": "Z wiadomością jako notatką",
    "ask2": "Niczego nie usuwamy ani nie nadpisujemy",
    "ask2Hint": "Najpierw szukamy istniejącego kontaktu po adresie e-mail",
    "ask3": "Możesz odłączyć w każdej chwili",
    "ask3Hint": "Utworzone kontakty zostają w {service}",
    "connected": "Połączono",
    "auto": "Każde nowe zgłoszenie trafia automatycznie do {service}.",
    "toName": "Nazwa kontaktu",
    "toNote": "Notatka",
    "pageName": "Nazwa strony",
    "toSource": "Źródło",
    "testMade": "Dodaliśmy kontakt testowy „{name}”. Możesz go usunąć w {service}.",
    "handedOver": "Przekazano"
  },
  "reason": {
    "denied": "Nie udzielono dostępu. Nic się nie zmieniło.",
    "expired": "Trwało to zbyt długo. Połącz ponownie.",
    "signInAgain": "{service} nie przyjmuje już naszego dostępu. Połącz ponownie.",
    "noAnswer": "{service} nie odpowiada. Spróbujemy ponownie.",
    "rejected": "{service} nie przyjmuje tego zgłoszenia. Sprawdź tam pola wymagane."
  },
  "salesforce": {
    "id": "Identyfikator organizacji Salesforce",
    "step1": "W Salesforce otwórz Setup, Company Information i skopiuj Organization ID.",
    "step2": "Włącz Web-to-Lead i pozostaw weryfikację reCAPTCHA wyłączoną.",
    "note": "W ten sposób Salesforce przyjmuje do 500 leadów dziennie i nie potwierdza każdego z nich.",
    "testSent": "Wysłaliśmy testowy lead o nazwie „{name}”. Salesforce tego nie potwierdza, więc poszukaj go wśród swoich leadów.",
    "repeats": "Salesforce tworzy nowy lead dla każdego zgłoszenia. O powtórzeniach decydują jego własne reguły duplikatów."
  }
};
export default messages;
