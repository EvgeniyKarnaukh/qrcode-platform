const copy = {
  "ask": "Jak możemy pomóc?",
  "search": "Szukaj w pomocy",
  "searchExample": "Szukaj, na przykład: druk",
  "start": "Zacznij tutaj",
  "nothing": "Nic nie znaleziono. Spróbuj innego słowa lub napisz do nas.",
  "write": "Napisz do nas",
  "writeText": "Człowiek odpowiada w ciągu 2 dni roboczych",
  "next": "Czytaj dalej",
  "results": "Znalezione artykuły: {count}",
  title: "Centrum pomocy",
  lead: "Praktyczne instrukcje tworzenia, drukowania i zarządzania kodami QR.",
  gettingStarted: "Pierwsze kroki",
  design: "Wygląd i druk",
  organization: "Pakiety i porządek",
  account: "Konto i bezpieczeństwo",
  allGuides: "Wszystkie poradniki",
  openTool: "Otwórz narzędzie",
  moreHelp: "Potrzebujesz więcej pomocy?",
  faq: "Najczęstsze pytania",
  support: "Skontaktuj się z nami",
  articles: {
    "make-page": {
      "title": "Jak zrobić stronę dla kodu",
      "summary": "Pokaż swoją firmę po skanie, bez własnej witryny.",
      "steps": [
        "Tworząc stały kod, wybierz „Strona, którą zrobimy dla Ciebie”. Dodaj nazwę, krótki tekst i obraz, a potem zapłać lub użyj kredytu.",
        "Otwórz kod w Moje kody i wybierz Zmień. Włącz potrzebne części, na przykład główny przycisk, kontakt i godziny otwarcia.",
        "Zapisz i zeskanuj kod. Stronę możesz zmieniać w każdej chwili, a wydrukowany kod pozostaje ten sam."
      ]
    },
    "page-photo": {
      "title": "Własne zdjęcie na stronie",
      "summary": "Zamień rysunek na zdjęcie swojego miejsca lub pracy.",
      "steps": [
        "Otwórz stronę w edytorze i wybierz Obraz i kolor, a potem Własne zdjęcie.",
        "Wybierz plik JPG, PNG lub WebP do 12 MB. Przycinamy do środka, więc główny motyw powinien być w centrum.",
        "Używaj tylko zdjęć, które wolno Ci opublikować. Miejsce i czas zapisane w pliku przez telefon usuwamy przed zapisaniem."
      ]
    },
    "receive-requests": {
      "title": "Jak otrzymywać zgłoszenia ze strony",
      "summary": "Włącz formularz kontaktowy. Dla Business i Agency.",
      "steps": [
        "W edytorze włącz Formularz kontaktowy i wybierz pytania. Imię i nazwisko oraz telefon lub e-mail są zawsze w formularzu.",
        "Sprawdź adres w polu Wysyłaj zgłoszenia na. Nowy adres musi najpierw potwierdzić odbiorca.",
        "Wyślij test z telefonu. Każde zgłoszenie przychodzi e-mailem i zostaje w Zgłoszeniach, gdzie możesz odpowiedzieć, oznaczyć je jako załatwione lub usunąć."
      ]
    },
    "connect-crm": {
      "title": "Wysyłanie zgłoszeń do CRM",
      "summary": "Przekazuj każde zgłoszenie przez Zapier lub Make. Dla Business i Agency.",
      "steps": [
        "Utwórz webhook w Make lub Zapier i skopiuj jego adres. Zapier wymaga płatnego planu, Make ma darmowy.",
        "Na swoim koncie otwórz Połączenia, Inny CRM, wklej adres i zapisz. Na telefonie Połączenia są na stronie Zgłoszenia.",
        "Wyślij zgłoszenie testowe, a potem wybierz swój CRM jako następny krok w Make lub Zapier."
      ]
    },
    "booking-link": {
      "title": "Przycisk rezerwacji na stronie",
      "summary": "Otwiera Calendly, Booksy lub inną stronę rezerwacji. Dla Business i Agency.",
      "steps": [
        "Skopiuj publiczny link do strony rezerwacji z używanej usługi.",
        "W edytorze włącz Przycisk rezerwacji, wklej link i wpisz tekst przycisku.",
        "Zapisz, zeskanuj kod i dotknij przycisku. Rezerwacje powstają i zostają w Twojej usłudze, nie u nas."
      ]
    },
    "page-after-plan": {
      "title": "Co się dzieje ze stroną po zakończeniu planu",
      "summary": "Strona zostaje. Ukrywamy tylko formularz i rezerwację.",
      "steps": [
        "Wydrukowany kod nadal otwiera stronę z nazwą, tekstem, przyciskami kontaktu i godzinami otwarcia. Wciąż możesz je edytować.",
        "Formularz i przycisk rezerwacji znikają, a nowe zgłoszenia nie przychodzą. Wpisane ustawienia nie przepadają.",
        "Wcześniejsze zgłoszenia zostają na koncie. Możesz je czytać, pobierać i usuwać. Po powrocie do planu wszystko znów działa."
      ]
    },
    "create-free": {
      title: "Jak utworzyć darmowy kod QR",
      summary: "Utwórz statyczny kod bez konta i bez płacenia.",
      steps: [
        "Otwórz darmowy generator i wybierz, co ma otwierać kod.",
        "Wypełnij wskazane pola. Podgląd zmienia się podczas pisania.",
        "Przetestuj kod telefonem, a potem wybierz PNG, SVG, PDF lub Drukuj. Kodu statycznego nie można zmienić po wydruku.",
      ],
    },
    "create-permanent": {
      title: "Jak utworzyć stały kod QR",
      summary: "Zapłać raz za kod, który możesz zmieniać po wydruku.",
      steps: [
        "Otwórz formularz stałego kodu i wybierz rodzaj treści. Dla strony wpisz bezpieczny link HTTPS.",
        "Opcjonalnie dodaj nazwę i wybierz wygląd. Przeczytaj i zaakceptuj regulamin oraz zgodę na natychmiastowe dostarczenie.",
        "Zapłać bezpiecznie lub użyj dostępnego kredytu. Pobierz kod, a potem zaloguj się adresem e-mail użytym przy zakupie, aby nim zarządzać.",
      ],
    },
    "sign-in": {
      title: "Jak zalogować się na konto",
      summary: "Użyj jednorazowego linku z e-maila zamiast hasła.",
      steps: [
        "Otwórz stronę logowania i wpisz adres e-mail użyty przy zakupie kodów.",
        "Wybierz Wyślij mi link do logowania i otwórz wiadomość na tym urządzeniu. Jeśli nie dotarła, sprawdź spam.",
        "Otwórz link raz, w ciągu godziny. Jeśli wygasł lub został użyty, poproś o nowy.",
      ],
    },
    "edit-destination": {
      title: "Jak zmienić link wydrukowanego kodu",
      summary: "Zmień adres docelowy bez wymiany wydrukowanego kodu QR.",
      steps: [
        "Zaloguj się i znajdź stały kod do strony w sekcji Moje kody.",
        "Otwórz kod. Wybierz Edytuj, wpisz nowy adres HTTPS i zapisz.",
        "Odczekaj około minuty, a potem zeskanuj wydrukowany kod, aby sprawdzić nowy adres.",
      ],
    },
    "edit-content": {
      title: "Jak zmienić hostowaną treść kodu QR",
      summary: "Zaktualizuj dane stałego kodu z wizytówką, tekstem lub inną hostowaną treścią.",
      steps: [
        "W sekcji Moje kody znajdź stały kod z hostowaną treścią.",
        "Otwórz kod. Wybierz Zmień treść i popraw pola właściwe dla tego typu.",
        "Zapisz i przetestuj pierwotny kod. Jego obraz się nie zmienia, a osoby skanujące widzą nową treść.",
      ],
    },
    "style-qr-code": {
      title: "Jak zmienić wygląd kodu QR",
      summary: "Dopasuj kolory, kształty, logo i ramkę bez zmiany adresu docelowego.",
      steps: [
        "W generatorze wybierz gotowy styl lub otwórz Więcej ustawień, aby zmienić pojedyncze opcje.",
        "Zachowaj ciemny kod na jasnym tle. Dodaj logo lub ramkę tylko wtedy, gdy podgląd pozostaje czytelny.",
        "Otwórz istniejący stały kod w sekcji Moje kody, wybierz Wygląd, popraw wygląd, zapisz go i pobierz nowy obraz.",
      ],
    },
    "download-qr-code": {
      title: "Jak pobrać obrazy kodu QR",
      summary: "Wybierz format obrazu lub dokumentu odpowiedni do zastosowania.",
      steps: [
        "Wypełnij formularz generatora lub otwórz kupiony kod w sekcji Moje kody.",
        "Wybierz Pobierz PNG, jeśli potrzebujesz obrazu, lub SVG, jeśli potrzebujesz skalowalnej grafiki.",
        "Aby użyć PDF i Drukuj, otwórz PDF i druk przy kupionym kodzie. PDF zachowuje tylko kolory. Aby zachować kształty, logo i ramkę, użyj SVG lub Drukuj.",
      ],
    },
    "print-qr-code": {
      title: "Jak wydrukować kod QR",
      summary: "Przygotuj kod QR na plakat, kartę na stół lub arkusz naklejek.",
      steps: [
        "W darmowym generatorze lub po otwarciu kodu i sekcji PDF i druk w Moje kody wybierz format druku (A4, A5, wizytówka lub naklejki), a potem PDF lub Drukuj.",
        "Aby użyć własnego projektu, pobierz SVG lub PNG i umieść w nim kod.",
        "Zachowaj pusty margines wokół kodu, wydrukuj próbkę w docelowym rozmiarze i zeskanuj ją przed drukiem całego nakładu.",
      ],
    },
    "test-qr-code": {
      title: "Jak przetestować kod QR",
      summary: "Sprawdź czytelność prawdziwym telefonem przed drukiem.",
      steps: [
        "Dokończ kod i sprawdź podgląd oraz komunikaty o kontraście lub skanowaniu.",
        "Zeskanuj podgląd na ekranie aparatem telefonu i potwierdź link lub treść.",
        "Wydrukuj jedną próbkę w docelowym rozmiarze i przetestuj ją w zwykłym świetle. Jeśli się nie skanuje, powiększ kod, użyj ciemniejszych kolorów lub usuń ozdoby.",
      ],
    },
    "buy-pack": {
      title: "Jak kupić pakiet kodów",
      summary: "Dodaj do konta kredyty na stałe kody jedną płatnością.",
      steps: [
        "Otwórz Pakiety i wybierz pakiet 10 lub 50 kodów.",
        "Przeczytaj cenę i regulamin, zaakceptuj zgodę na natychmiastowe dostarczenie i wybierz przycisk zakupu.",
        "Dokończ płatność. Zaloguj się adresem e-mail podanym przy płatności, aby zobaczyć kredyty w sekcji Moje kody. Nie wygasają.",
      ],
    },
    "use-credits": {
      title: "Jak utworzyć kod za kredyty",
      summary: "Użyj jednego kredytu zamiast płacić za kolejny kod.",
      steps: [
        "Zaloguj się adresem e-mail, do którego przypisano kredyty.",
        "W Moje kody wybierz Nowy kod, następnie Jeden kod i wypełnij pola.",
        "Wybierz Użyj 1 kredytu zamiast przycisku płatności. Pobierz kod i zarządzaj nim w sekcji Moje kody.",
      ],
    },
    "bulk-csv": {
      title: "Jak utworzyć wiele kodów z pliku CSV",
      summary: "Utwórz wiele stałych kodów do stron za kredyty z konta.",
      steps: [
        "Zaloguj się i wybierz Nowy kod, a następnie Wiele kodów naraz w Moje kody.",
        "Prześlij plik CSV z kolumną url lub link i opcjonalną kolumną name, do 1000 wierszy, albo wklej po jednym linku w wierszu. Każdy link musi używać HTTPS.",
        "Sprawdź zweryfikowaną listę, popraw zgłoszone wiersze i utwórz kody, używając jednego kredytu na wiersz. Wybierz Pobierz wszystko, aby pobrać ZIP z obrazami SVG i PNG, arkuszem linków i raportem PDF.",
      ],
    },
    "find-codes": {
      title: "Jak znaleźć kod w panelu",
      summary: "Szybko wyszukuj i filtruj stałe kody, także zarchiwizowane.",
      steps: [
        "Zaloguj się i otwórz Moje kody. Na telefonie dotknij ikony wyszukiwania.",
        "Wpisz nazwę, krótki kod lub adres docelowy w polu wyszukiwania. Wyniki zmieniają się podczas pisania.",
        "Filtruj według folderu, tagu lub statusu. Wybierz Wyczyść, aby wrócić do pełnej listy. W razie potrzeby rozwiń sekcję Zarchiwizowane.",
      ],
    },
    "organize-codes": {
      title: "Jak porządkować kody w folderach i tagach",
      summary: "Grupuj kody bez wpływu na wydrukowane linki.",
      steps: [
        "Otwórz Moje kody, następnie okrągły przycisk konta oraz Foldery i tagi.",
        "Wybierz nowy folder lub tag. Otwórz etykietę, aby zmienić jej nazwę lub ją usunąć.",
        "Otwórz kod, menu z trzema kropkami i opcję folderu i tagów. Wybierz najwyżej jeden folder oraz dowolne tagi i zapisz. Usunięcie etykiety nie usuwa kodów.",
      ],
    },
    "archive-code": {
      title: "Jak zarchiwizować lub przywrócić kod",
      summary: "Ukryj kod na liście aktywnych bez zatrzymywania go.",
      steps: [
        "Otwórz kod w Moje kody i wybierz Archiwizuj z menu z trzema kropkami.",
        "Kod nadal przekierowuje. Znajdziesz go w części Zarchiwizowane lub z filtrem statusu Zarchiwizowane.",
        "Wybierz przywrócenie do aktywnych w menu z trzema kropkami.",
      ],
    },
    "export-data": {
      title: "Jak wyeksportować kody i dane",
      summary: "Zachowaj własną kopię krótkich linków, adresów docelowych i zamówień.",
      steps: [
        "Zaloguj się i otwórz okrągłe menu konta w Moje kody, a potem Pobierz wszystko.",
        "Wybierz Kody, CSV, aby dostać arkusz, lub Kody i zamówienia, JSON, aby dostać kody i zamówienia.",
        "Wybierz ZIP ze wszystkimi obrazami, jeśli chcesz także obrazy kodów i arkusz linków.",
      ],
    },
    receipts: {
      title: "Jak uzyskać potwierdzenie lub fakturę VAT",
      summary: "Znajdź i wydrukuj potwierdzenie zakupu.",
      steps: [
        "W razie potrzeby podaj przy płatności nazwę firmy i numer VAT.",
        "Zaloguj się adresem użytym przy płatności i wybierz potwierdzenia w okrągłym menu konta.",
        "Otwórz odpowiedni zakup i wybierz Zapisz jako PDF. Przy zakupie od Link otwórz fakturę Link.",
      ],
    },
    "scan-statistics": {
      title: "Jak sprawdzić lub wyłączyć statystyki skanów",
      summary: "Zobacz dzienną liczbę skanów lub wyłącz liczenie dla jednego kodu.",
      steps: [
        "W Moje kody otwórz stały kod i wybierz statystyki skanowania.",
        "Wybierz okres i sprawdź sumy według dnia, kraju, urządzenia i systemu. Dni są według UTC.",
        "Otwórz menu z trzema kropkami i wybierz Nie licz skanów; potwierdź, aby nie liczyć nowych skanów bez zatrzymywania kodu. Wybierz Licz skany ponownie, aby wznowić liczenie. W tym samym menu zarządzaj cotygodniowymi e-mailami.",
      ],
    },
    "manage-subscription": {
      title: "Jak zmienić lub anulować abonament",
      summary: "Zmień plan Business lub Agency bez utraty kodów.",
      steps: [
        "Zaloguj się i otwórz okrągłe menu konta w Moje kody, aby znaleźć swój plan.",
        "Wybierz swój plan w tym menu, aby go otworzyć. Tam zmienisz plan lub kartę albo anulujesz plan i potwierdzisz.",
        "Po anulowaniu narzędzia planu działają do końca opłaconego okresu. Istniejące kody i niewykorzystane kredyty pozostają twoje.",
      ],
    },
    "report-abuse": {
      title: "Jak zgłosić niebezpieczny kod QR",
      summary: "Napisz do nas, jeśli któryś z naszych kodów prowadzi do szkodliwych treści.",
      steps: [
        "Otwórz Zgłoś kod QR w stopce. Wpisz krótki link wydrukowany pod kodem.",
        "Wybierz powód i opcjonalnie opisz, co się stało. Dodaj adres e-mail, jeśli chcesz dostać odpowiedź.",
        "Wybierz Wyślij zgłoszenie. Człowiek sprawdza zgłoszenia w ciągu 24 godzin. Jeśli na szkodliwej stronie podano dane logowania, zmień hasło. Jeśli podano dane płatnicze, zadzwoń do banku.",
      ],
    },
  },
};
export default copy;
