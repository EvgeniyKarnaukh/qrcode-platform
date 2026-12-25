const copy = {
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
        "Otwórz kod. Wybierz Zmień link, wpisz nowy adres HTTPS i wybierz Zapisz.",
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
        "W sekcji Moje kody wybierz Nowy stały kod i wypełnij pola.",
        "Wybierz Użyj 1 kredytu zamiast przycisku płatności. Pobierz kod i zarządzaj nim w sekcji Moje kody.",
      ],
    },
    "bulk-csv": {
      title: "Jak utworzyć wiele kodów z pliku CSV",
      summary: "Utwórz wiele stałych kodów do stron za kredyty z konta.",
      steps: [
        "Zaloguj się i wybierz Utwórz zbiorczo w sekcji Moje kody.",
        "Prześlij plik CSV z kolumną url lub link i opcjonalną kolumną name, do 1000 wierszy, albo wklej po jednym linku w wierszu. Każdy link musi używać HTTPS. Otwórz Format pliku, aby zobaczyć instrukcje, lub pobierz Przykładowy CSV.",
        "Sprawdź, czy masz po jednym kredycie na wiersz, i wybierz Utwórz kody. Popraw zgłoszone wiersze i wyślij ponownie. Pobierz ZIP z obrazami SVG i PNG, arkuszem linków i raportem PDF.",
      ],
    },
    "find-codes": {
      title: "Jak znaleźć kod w panelu",
      summary: "Szybko wyszukuj i filtruj stałe kody, także zarchiwizowane.",
      steps: [
        "Zaloguj się, otwórz Moje kody, a potem Wyszukiwanie i filtry.",
        "W polu Szukaj kodów wpisz nazwę, krótki kod lub adres docelowy. Wyniki zmieniają się podczas pisania.",
        "Filtruj według folderu, tagu lub statusu. Wybierz Wyczyść, aby wrócić do pełnej listy. W razie potrzeby rozwiń sekcję Zarchiwizowane.",
      ],
    },
    "organize-codes": {
      title: "Jak porządkować kody w folderach i tagach",
      summary: "Grupuj kody bez wpływu na wydrukowane linki.",
      steps: [
        "Otwórz Moje kody i rozwiń Zarządzaj folderami i tagami.",
        "Utwórz folder lub tag. Istniejące etykiety zmienisz opcjami Zmień nazwę lub Usuń.",
        "Otwórz kod, wybierz Folder i tagi, zaznacz najwyżej jeden folder i dowolną liczbę tagów, a potem wybierz Zapisz. Usunięcie etykiety nie usuwa kodów.",
      ],
    },
    "archive-code": {
      title: "Jak zarchiwizować lub przywrócić kod",
      summary: "Ukryj kod na liście aktywnych bez zatrzymywania go.",
      steps: [
        "Znajdź i otwórz kod w sekcji Moje kody, a potem wybierz Archiwizuj.",
        "Kod nadal przekierowuje. Znajdziesz go w części Zarchiwizowane lub z filtrem statusu Zarchiwizowane.",
        "Wybierz Przywróć do aktywnych, aby wrócił na listę aktywnych kodów.",
      ],
    },
    "export-data": {
      title: "Jak wyeksportować kody i dane",
      summary: "Zachowaj własną kopię krótkich linków, adresów docelowych i zamówień.",
      steps: [
        "Zaloguj się, otwórz Moje kody i rozwiń Twoje dane.",
        "Wybierz Kody, CSV, aby dostać arkusz, lub Kody i zamówienia, JSON, aby dostać kody i zamówienia.",
        "Użyj Pobierz wszystko nad kodami, jeśli chcesz też mieć obrazy kodów i arkusz linków w ZIP.",
      ],
    },
    receipts: {
      title: "Jak uzyskać potwierdzenie lub fakturę VAT",
      summary: "Znajdź i wydrukuj potwierdzenie zakupu.",
      steps: [
        "W razie potrzeby podaj przy płatności nazwę firmy i numer VAT.",
        "Zaloguj się adresem e-mail użytym przy płatności i wybierz Potwierdzenia zakupu w sekcji Moje kody.",
        "Wybierz Otwórz przy właściwym zakupie, a potem Drukuj lub zapisz jako PDF.",
      ],
    },
    "scan-statistics": {
      title: "Jak sprawdzić lub wyłączyć statystyki skanów",
      summary: "Zobacz dzienną liczbę skanów lub wyłącz liczenie dla jednego kodu.",
      steps: [
        "W sekcji Moje kody znajdź stały kod i otwórz Skany.",
        "Wybierz okres i sprawdź sumy według dnia, kraju, urządzenia i systemu. Dni są według UTC.",
        "Wybierz Wyłącz liczenie, aby przestać liczyć nowe skany bez zatrzymywania kodu. Wznowisz je opcją Włącz liczenie. Na tej samej stronie ustawisz cotygodniowe e-maile.",
      ],
    },
    "manage-subscription": {
      title: "Jak zmienić lub anulować abonament",
      summary: "Zmień plan Business lub Agency bez utraty kodów.",
      steps: [
        "Zaloguj się i znajdź swój plan w sekcji Moje kody.",
        "Wybierz Zarządzaj obok planu, aby otworzyć portal rozliczeń. Sprawdź i potwierdź tam zmianę lub anulowanie.",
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
