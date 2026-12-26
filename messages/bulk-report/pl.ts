const pl = {
  bulk: {
    "balanceShort": {
      "one": "Masz {count} kredyt. Jeden kod zużywa jeden.",
      "few": "Masz {count} kredyty. Jeden kod zużywa jeden.",
      "many": "Masz {count} kredytów. Jeden kod zużywa jeden.",
      "other": "Masz {count} kredytu. Jeden kod zużywa jeden."
    },
    "addTitle": "Dodaj listę",
    "addText": "Plik CSV z Excela lub Arkuszy Google, do 1000 linków.",
    "dropHere": "Upuść plik tutaj",
    "chooseFile": "Wybierz plik",
    "pasteLinks": "Lub wklej linki",
    "pasteTitle": "Wklej linki",
    "pasteText": "Jeden w wierszu. Nazwa przed linkiem jest opcjonalna.",
    "next": "Dalej",
    "checking": "Sprawdzamy listę…",
    "checkTitle": {
      "one": "{count} kod do utworzenia",
      "few": "{count} kody do utworzenia",
      "many": "{count} kodów do utworzenia",
      "other": "{count} kodu do utworzenia"
    },
    "checkText": "Przejrzyj listę. Nie znaleźliśmy błędów w linkach.",
    "more": "i jeszcze {count}",
    "make": {
      "one": "Utwórz {count} kod",
      "few": "Utwórz {count} kody",
      "many": "Utwórz {count} kodów",
      "other": "Utwórz {count} kodu"
    },
    "takes": {
      "one": "Zużyje {count} z Twoich {balance} kredytów. Każdy link możesz później zmienić.",
      "few": "Zużyje {count} z Twoich {balance} kredytów. Każdy link możesz później zmienić.",
      "many": "Zużyje {count} z Twoich {balance} kredytów. Każdy link możesz później zmienić.",
      "other": "Zużyje {count} z Twoich {balance} kredytów. Każdy link możesz później zmienić."
    },
    "fixTitle": "Lista wymaga poprawek",
    "otherList": "Wybierz inną listę",
    "ready": {
      "one": "{count} kod jest gotowy",
      "few": "{count} kody są gotowe",
      "many": "{count} kodów jest gotowych",
      "other": "{count} kodu jest gotowe"
    },
    "readyText": "Jeden plik ZIP ze wszystkimi obrazami do druku, arkuszem i raportem PDF dla klienta.",
    "downloadAll": "Pobierz wszystko",
    "addNames": "Dodaj nazwy do raportu",
    "onlyReport": "Tylko raport",
    "lost": "Połączenie zostało przerwane, a kody mogą być już gotowe. Odśwież stronę i sprawdź „Wcześniejsze listy”, zanim spróbujesz ponownie.",
    "optional": "(opcjonalnie)",
    "done": "Gotowe"
  },
  download: {
    reportTitle: "Nazwy w raporcie",
    reportHelp: "Opcjonalnie. Pojawią się na pierwszej stronie pliku PDF i nie są zapisywane.",
    project: "Projekt",
    customer: "Klient",
    earlier: "Wcześniejsze listy",
  },
  report: {
    title: "Raport kodów QR",
    project: "Projekt",
    customer: "Klient",
    codes: "Kody w tym raporcie",
    working: "Działające kody w dniu {date}",
    made: "Data utworzenia kodów",
    shortLinks: "Adres krótkich linków",
    damage: "Odporność na uszkodzenia",
    damageValue: "Poziom korekcji błędów Q: kod da się odczytać nawet wtedy, gdy uszkodzone jest do około 25% jego danych",
    files: "Pliki",
    filesValue: "SVG do druku w dowolnym rozmiarze, PNG o boku co najmniej 100 mm przy 300 dpi, lista wszystkich kodów w CSV",
    service: "Usługa kodów QR",
    serviceValue: "{brand}, {company}, Irlandia. Numer rejestrowy spółki {cro}, numer VAT {vat}",
    promiseTitle: "Jak działają te kody",
    promise: [
      "Każdy kod otwiera krótki link prowadzący do adresu podanego na liście. Ten adres można później zmienić bez ponownego drukowania kodu.",
      "Kody nie mają daty ważności ani opłaty rocznej. Działają dalej, nawet jeśli konto, na którym powstały, przestanie opłacać abonament.",
      "Kod przestaje działać tylko wtedy, gdy służy do oszustwa lub nadużycia, gdy płatność za niego została zwrócona albo gdy płatność za niego została zakwestionowana.",
    ],
    listTitle: "Wszystkie kody",
    stopped: "Zatrzymany",
    missingCharacters: "Niektórych znaków nie można pokazać w tym raporcie i widać zamiast nich „?”. Pełne nazwy są na liście CSV.",
    page: "Strona {page} z {total}",
  },
};
export default pl;
