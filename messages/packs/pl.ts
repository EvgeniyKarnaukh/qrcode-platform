const pl = {
  packDone: {
    "title": {
      "one": "{count} kod jest Twój",
      "few": "{count} kody są Twoje",
      "many": "{count} kodów jest Twoich",
      "other": "{count} kodu jest Twoje"
    },
    "text": "Użyj ich teraz lub później. Nigdy nie wygasają.",
    "oneByOne": "Pojedynczo"
  },

  meta: {
    title: "Pakiety kodów QR: 10 za {price10}, 50 za {price50} | {brand}",
    description:
      "Kup stałe dynamiczne kody QR w pakietach i twórz je pojedynczo, z listy lub CSV. Jedna płatność, bez abonamentu i odnowienia.",
    doneTitle: "Twój pakiet kodów | {brand}",
    bulkTitle: "Zbiorcze tworzenie kodów | {brand}",
  },
  nav: { oneCode: "Jeden kod", myCodes: "Moje kody", buyPack: "Kup pakiet" },

  packs: {
    title: "Więcej kodów, niższa cena za kod",
    lead: "Pakiet dodaje kredyty do twojego konta. Za każdy kredyt utworzysz jeden stały kod QR, kiedy go potrzebujesz: pojedynczo, z wklejonej listy lub z pliku CSV. Kredyty nie wygasają.",
    canceled: "Płatność została anulowana, nic nie pobrano.",
    balance: {
      one: "Pozostał ci {count} kredyt.",
      few: "Pozostały ci {count} kredyty.",
      many: "Pozostało ci {count} kredytów.",
      other: "Pozostało ci {count} kredytu.",
    },
    makeNow: "Utwórz kody teraz",
    save: "Oszczędzasz {percent}%",
    once: "jednorazowo, z VAT",
    perCode: "{perCode} za kod zamiast {single}.",
    pack_10: { title: "10 stałych kodów", fit: "Stoliki, pokoje, mały sklep lub kilka reklam." },
    pack_50: { title: "50 stałych kodów", fit: "Lokale, agenci nieruchomości, produkty, wydarzenia." },
    buy: "Kup {count} kodów",
    opening: "Otwieranie bezpiecznej płatności…",
    consent: "Chcę tworzyć kody od razu. Zgadzam się, że moje 14-dniowe prawo odstąpienia od umowy wygasa dla każdego kodu, gdy go utworzę.",
    accept: "Płacąc, akceptujesz {terms} oraz {refund}.",
    terms: "regulamin",
    refund: "zasady zwrotów",
    errors: {
      "bad-sku": "Wybierz pakiet.",
      consent: "Zaznacz pole, aby potwierdzić. Potrzebujemy twojej zgody, aby dostarczać kody od razu.",
      "checkout-failed": "Nie udało się otworzyć strony płatności. Spróbuj ponownie za minutę.",
    },
    promise: "Opłacony kod działa nadal, nawet jeśli przestaniesz nam płacić. Mogą go zatrzymać jedynie nadużycie, pełny zwrot pieniędzy lub spór dotyczący płatności, zgodnie z naszym regulaminem.",
    points: [
      "Zmieniaj link każdego kodu po wydruku tak często, jak chcesz",
      "Twórz wiele kodów naraz i pobieraj je w jednym pliku ZIP z SVG gotowymi do druku",
      "Bez abonamentu, bez odnawiania i bez daty ważności, zarówno kodów, jak i kredytów",
    ],
  },

  done: {
    confirming: "Potwierdzanie płatności…",
    processingTitle: "Płatność jest przetwarzana",
    processingBody: "Bank wciąż potwierdza płatność. Kredyty pojawią się na koncie, gdy zostanie zaksięgowana.",
    checkAgain: "Sprawdź ponownie",
    notFoundTitle: "Nie udało się znaleźć tej płatności",
    notFoundBody: "Jeśli płatność została wykonana, kredyty są bezpieczne. Zaloguj się adresem e-mail użytym przy płatności, aby je zobaczyć.",
    signIn: "Zaloguj się",
    balance: {
      one: "Masz teraz {count} kredyt.",
      few: "Masz teraz {count} kredyty.",
      many: "Masz teraz {count} kredytów.",
      other: "Masz teraz {count} kredytu.",
    },
    makeCodes: "Utwórz moje kody",
    otherEmail: "Kredyty są przypisane do adresu {email}. Zaloguj się tym adresem, aby ich użyć. Wyślemy jednorazowy link, hasło nie jest potrzebne.",
    signInAndMake: "Zaloguj się i utwórz moje kody",
  },

  bulk: {
    title: "Zbiorcze tworzenie kodów",
    loading: "Wczytywanie kredytów…",
    noCredits: "Nie masz już kredytów. {link}, aby tworzyć zbiorczo.",
    buyLink: "Kup 10 lub 50 kodów",
    form: {
      listLabel: "Linki, po jednym w wierszu",
      placeholder: "https://yourcafe.com/menu\nStolik 2, https://yourcafe.com/table-2",
      making: "Tworzenie kodów…",
      rowProblem: "Wiersz {line}: „{value}”. {problem}",
      rowProblemEmpty: "Wiersz {line}: {problem}",
      errors: {
        "signed-out": "Sesja wygasła. Zaloguj się ponownie.",
        "file-too-big": "Ten plik jest za duży. Prześlij do 1000 wierszy.",
        failed: "Nie udało się utworzyć kodów. Nie zużyto żadnych kredytów. Spróbuj ponownie.",
        empty: "Dodaj co najmniej jeden link, po jednym w wierszu, lub prześlij plik CSV.",
        "too-many-rows": "To więcej niż 1000 kodów. Podziel listę i utwórz je partiami.",
        "no-link-column": "Nie udało się znaleźć kolumny z linkami. Nazwij ją url lub link albo wpisz po jednym linku w wierszu.",
        "not-enough-credits": "Kredyty potrzebne na tę listę: {needed}, a masz: {balance}. Kup pakiet lub skróć listę.",
        "invalid-rows": {
          one: "{count} wiersz wymaga poprawki. Nie utworzono jeszcze żadnego kodu.",
          few: "{count} wiersze wymagają poprawki. Nie utworzono jeszcze żadnego kodu.",
          many: "{count} wierszy wymaga poprawki. Nie utworzono jeszcze żadnego kodu.",
          other: "{count} wiersza wymaga poprawki. Nie utworzono jeszcze żadnego kodu.",
        },
      },
      destination: {
        empty: "Wpisz link, który ma otwierać ten kod.",
        "too-long": "Ten link jest za długi. Użyj krótszego adresu.",
        "control-characters": "Link zawiera ukryte znaki. Wklej go ponownie lub wpisz ręcznie.",
        "not-http": "Użyj adresu strony, który zaczyna się od https://",
        "not-https": "Użyj bezpiecznego adresu, który zaczyna się od https://. Stałe kody otwierają tylko szyfrowane strony, aby chronić osoby skanujące.",
        credentials: "Usuń nazwę i znak @ przed adresem. Takie linki służą do podszywania się pod zaufane strony.",
        "incomplete-host": "Wpisz pełny adres, na przykład https://yourcafe.com",
        invalid: "To nie wygląda na adres strony. Spróbuj https://yourcafe.com",
        unsafe: "Google oznacza tę stronę jako niebezpieczną (phishing lub złośliwe oprogramowanie), więc kod nie może jej otwierać.",
      },
    },
  },

  credits: {
    dashboardNote: {
      one: "Masz {count} kredyt na kod ze swojego pakietu.",
      few: "Masz {count} kredyty na kody ze swojego pakietu.",
      many: "Masz {count} kredytów na kody ze swojego pakietu.",
      other: "Masz {count} kredytu na kody ze swojego pakietu.",
    },
    makeCodes: "Utwórz kody",
    makeMany: "Utwórz zbiorczo",
    downloadAll: "Pobierz wszystko jako ZIP",
    packsLink: "Pakiety 10 i 50 kodów",
    createMore: "Potrzebujesz więcej? {link}",
    createMoreLink: "10 kodów za {price10}, 50 za {price50}",
    useCredit: {
      one: "Użyj 1 kredytu (masz {count})",
      few: "Użyj 1 kredytu (masz {count})",
      many: "Użyj 1 kredytu (masz {count})",
      other: "Użyj 1 kredytu (masz {count})",
    },
    making: "Tworzenie kodu…",
    errors: {
      "signed-out": "Sesja wygasła. Zaloguj się ponownie, aby użyć kredytów.",
      "no-credits": "Nie masz już kredytów. Zapłać za ten kod lub kup pakiet.",
      unsafe:
        "Google oznacza tę stronę jako niebezpieczną (phishing lub złośliwe oprogramowanie), więc kod nie może jej otwierać. Jeśli to twoja strona, sprawdź ją w Google Search Console i spróbuj ponownie.",
      failed: "Nie udało się utworzyć kodu. Nie zużyto żadnego kredytu. Spróbuj ponownie.",
    },
    packPaidTitle: "Twój pakiet jest opłacony",
    packPaidBody: "Kredyty na kody na koncie {email}: {count}.",
  },
};
export default pl;
