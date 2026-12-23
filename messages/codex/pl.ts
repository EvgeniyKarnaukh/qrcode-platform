const pl = {
  promiseTitle: "Twój kod QR nigdy nie przestanie działać. Nawet jeśli przestaniesz nam płacić.",
  promiseText:
    "Inne generatory wyłączają kody, gdy kończy się abonament, a menu lub pudełko jest już wydrukowane. My tego nie robimy. Opłacony kod przestaje działać tylko wtedy, gdy służy do oszustwa albo gdy płatność została zwrócona lub zakwestionowana.",
  rulesTitle: "10 zasad, których się trzymamy",
  rulesLead:
    "Nie ma wspólnego standardu dla firm od kodów QR, więc napisaliśmy własny. Przy każdej zasadzie uczciwie pokazujemy, czy już obowiązuje.",
  readAll: "Przeczytaj pełne zasady",
  seePrices: "Zobacz cennik: płacisz raz, od 29 €",
  status: { live: "Obowiązuje", partly: "Obowiązuje częściowo", "with-plans": "Od pierwszego dnia planów", building: "W przygotowaniu" },
  page: {
    metaTitle: "10 zasad uczciwych kodów QR | Lifetime QR Code",
    metaDescription:
      "Dziesięć publicznych zasad, każda z uczciwym statusem: kody, które się nie wyłączają, bez ukrytych okresów próbnych, eksport danych, człowiek w pomocy.",
    eyebrow: "Nasz kodeks postępowania, wersja 1.0",
    title: "10 zasad uczciwych kodów QR",
    lead: "Nie ma wspólnego standardu dla firm od kodów QR. Dlatego napisaliśmy własne zasady i pokazujemy je publicznie. Każda uczciwie mówi, czy już obowiązuje i co jeszcze zostało do zrobienia.",
    summary: "W pełni obowiązujące dziś zasady: {live} z 10.",
    updated: "Ostatnia aktualizacja: {date}.",
    nowLabel: "Obowiązuje już teraz",
    nextLabel: "Jeszcze przed nami",
    whyTitle: "Dlaczego to publikujemy",
    whyText:
      "Wiele usług QR wyłącza kody, gdy kończy się abonament, a menu lub pudełko jest już wydrukowane. Zasada, którą można sprawdzić, jest warta więcej niż hasło. Gdy wszystkie 10 zasad będzie obowiązywać, opublikujemy je jako otwarty standard, który może podpisać każda firma.",
    checkTitle: "Trzymaj nas za słowo",
    checkText: "Jeśli widzisz, że łamiemy zasadę, napisz do nas. Każdą wiadomość czyta człowiek.",
    support: "Skontaktuj się z pomocą",
    export: "Eksportuj moje dane",
    navPricing: "Cennik",
    navGenerator: "Darmowy generator",
    navMyCodes: "Moje kody",
    continuity: {
      title: "Gdybyśmy kiedyś zakończyli działalność: nasz plan przekazania",
      lead: "Planujemy prowadzić tę usługę przez dziesięciolecia. Obietnica dotycząca wydrukowanych kodów musi jednak obejmować też najgorszy scenariusz, więc oto co zrobimy, w tej kolejności.",
      steps: [
        "Powiadomimy każdego klienta e-mailem i na tej stronie co najmniej 12 miesięcy przed zakończeniem. Przez cały ten czas każdy opłacony kod będzie przekierowywać na swój ostatni link.",
        "W każdej chwili możesz pobrać wszystkie kody i ich linki jako CSV lub JSON, więc zawsze masz pełny zapis.",
        "Krótkie linki działają na własnej domenie, ltqr.net, i w sieci Cloudflare, niezależnie od tej strony i jej bazy danych. Kody z linkiem przekierowują nawet wtedy, gdy ta strona nie działa. Kody, które otwierają hostowaną stronę (wizytówkę, dane Wi-Fi, tekst), nadal potrzebują tej strony.",
        "Przekażemy domenę krótkich linków i listę przekierowań firmie lub organizacji, która zobowiąże się na piśmie utrzymywać każdy opłacony kod, i podamy jej nazwę w powiadomieniu.",
        "Jeśli nikt ich nie przejmie, każdy opłacony kod z linkiem zostawimy na stałym, opłaconym z góry przekierowaniu na ostatni link tak długo, jak długo domena jest opłacona, a każdą hostowaną stronę zamienimy w stronę statyczną udostępnianą w ten sam sposób.",
      ],
      status: "Do zrobienia: opłacić domenę krótkich linków na 10 lat z góry. Zaktualizujemy tę stronę, gdy to zrobimy.",
    },
  },
  rules: {
    neverOff: {
      title: "Wydrukowany kod nigdy się nie wyłącza",
      text: "Nawet jeśli przestaniesz płacić. Po zakończeniu planu kod nadal otwiera twój ostatni link.",
      now: "Zapisane w naszych zasadach i testowane przy każdej zmianie. Opłacony kod zatrzymuje tylko oszustwo, zwrot pieniędzy lub obciążenie zwrotne.",
      next: "",
    },
    noHiddenTrials: {
      title: "Bez ukrytych okresów próbnych",
      text: "Widzisz cenę, zanim utworzysz kod. Nic nie zmienia się w płatny plan bez twojej zgody.",
      now: "Każda cena jest widoczna, zanim utworzysz kod, a za stały kod płacisz tylko raz.",
      next: "",
    },
    renewalReminder: {
      title: "Przypomnienie przed każdym odnowieniem",
      text: "E-mail przed każdym obciążeniem, także dla firm.",
      now: "Plany Business i Agency są już w sprzedaży. E-mail z przypomnieniem wysyłamy kilka dni przed każdym odnowieniem, miesięcznym i rocznym.",
      next: "",
    },
    easyCancel: {
      title: "Rezygnacja w dwóch kliknięciach",
      text: "Bez telefonów i bez serii ofert na zatrzymanie.",
      now: "W sekcji Moje kody przycisk „Zarządzaj lub anuluj” otwiera stronę rozliczeń, gdzie anulujesz plan w dwóch kliknięciach. Bez telefonów, bez ofert na zatrzymanie, a kody działają dalej.",
      next: "",
    },
    yourCodes: {
      title: "Twoje kody należą do ciebie",
      text: "Używaj własnej domeny i eksportuj każdy kod i link jako CSV lub JSON.",
      now: "Pobieraj wszystkie kody, linki i zamówienia jako CSV lub JSON z sekcji Moje kody, w każdej chwili i za darmo. W planach Business i Agency kody mogą też mieć twoją własną domenę. Działa ona także po zakończeniu planu, dopóki utrzymujesz domenę i jej rekord DNS. Adres ltqr.net każdego kodu działa zawsze.",
      next: "",
    },
    outliveUs: {
      title: "Kody przetrwają firmę",
      text: "Domeny krótkich linków opłacone na lata z góry i pisemny plan przekazania przekierowań, gdybyśmy kiedyś zakończyli działalność.",
      now: "Krótkie linki działają na własnej domenie i w osobnej sieci, niezależnie od tej strony, a pisemny plan przekazania publikujemy poniżej.",
      next: "Opłacenie domeny krótkich linków na 10 lat z góry.",
    },
    phishing: {
      title: "Ochrona przed phishingiem",
      text: "Linki sprawdzane z listami szkodliwych stron i odpowiedź na każde zgłoszenie w ciągu 24 godzin.",
      now: "Każdy link, który otwiera kod, sprawdzamy z listą szkodliwych stron Google przy ustawianiu i ponownie każdego dnia. Kody dynamiczne otwierają tylko linki https, każda hostowana strona ma link do zgłoszenia, a człowiek sprawdza każde zgłoszenie w ciągu 24 godzin.",
      next: "",
    },
    minimalData: {
      title: "Minimum danych o skanach",
      text: "Zapisujemy tylko czas, kraj i urządzenie skanu. Bez adresów IP i bez plików cookie u osób skanujących.",
      now: "Skan przesyła nam tylko czas, kraj i typ przeglądarki. Bez adresów IP i bez plików cookie u osób skanujących. Liczenie skanów możesz wyłączyć dla każdego kodu.",
      next: "",
    },
    correctCodes: {
      title: "Kody poprawne technicznie",
      text: "Zgodne z normą ISO/IEC 18004, z silną korekcją błędów i kontrolą kontrastu przed pobraniem.",
      now: "Kody są zgodne z ISO/IEC 18004, mają poziom korekcji błędów Q i pełny margines. Generator ostrzega przed słabym kontrastem i sprawdza, czy kod z własnym wyglądem nadal da się odczytać. Darmowe narzędzie tworzy kody GS1 Digital Link dla produktów.",
      next: "",
    },
    humanSupport: {
      title: "Pomoc od człowieka",
      text: "Prawdziwa osoba odpowiada w ciągu 2 dni roboczych.",
      now: "Napisz do pomocy, a człowiek odpowie w ciągu 2 dni roboczych.",
      next: "",
    },
  },
};

export default pl;
