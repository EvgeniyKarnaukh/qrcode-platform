const pl = {
  promiseTitle: "Twój kod QR nigdy nie przestanie działać. Nawet jeśli przestaniesz nam płacić.",
  promiseText:
    "Opłacony kod działa nadal, nawet jeśli przestaniesz nam płacić. Mogą go zatrzymać jedynie nadużycie, pełny zwrot pieniędzy lub spór dotyczący płatności, zgodnie z naszym regulaminem.",
  rulesTitle: "10 zasad, których się trzymamy",
  rulesLead:
    "Publikujemy własne zasady. Każda pokazuje, czy już została wdrożona i co jeszcze trzeba zrobić.",
  readAll: "Przeczytaj pełne zasady",
  seePrices: "Zobacz cennik: płacisz raz, od 29 €",
  status: { live: "Wdrożona", partly: "Częściowo wdrożona", "with-plans": "Od pierwszego dnia planów", building: "W przygotowaniu" },
  page: {
    metaTitle: "10 zasad uczciwych kodów QR | Lifetime QR Code",
    metaDescription:
      "Dziesięć publicznych zasad z ich statusem: opłacone kody bez opłat za odnowienie, brak ukrytych okresów próbnych, eksport danych i pomoc człowieka.",
    eyebrow: "Nasz kodeks postępowania, wersja 1.0",
    title: "10 zasad uczciwych kodów QR",
    lead: "Publikujemy własne zasady. Każda pokazuje, czy już została wdrożona i co jeszcze trzeba zrobić.",
    summary: "W pełni wdrożone dziś zasady: {live} z 10.",
    updated: "Ostatnia aktualizacja: {date}.",
    nowLabel: "Już wdrożona",
    nextLabel: "Jeszcze przed nami",
    whyTitle: "Dlaczego to publikujemy",
    whyText:
      "Wydrukowany kod może przetrwać abonament. Publikujemy sprawdzalne zasady dotyczące jego działania. Gdy wszystkie 10 zasad będzie wdrożonych, opublikujemy je jako otwarty standard, który może podpisać każda firma.",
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
      now: "Zapisane w naszym regulaminie i testowane przy każdej zmianie. Opłacony kod mogą zatrzymać jedynie nadużycie, pełny zwrot pieniędzy lub spór dotyczący płatności.",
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
      now: "W menu konta w sekcji Moje kody przycisk „Zarządzaj” obok planu otwiera stronę rozliczeń, gdzie anulujesz plan w dwóch kliknięciach. Bez telefonów, bez ofert na zatrzymanie, a kody działają dalej.",
      next: "",
    },
    yourCodes: {
      title: "Twoje kody należą do ciebie",
      text: "Używaj własnej domeny i eksportuj każdy kod i link jako CSV lub JSON.",
      now: "Eksportuj bezpłatnie kody i linki w CSV lub JSON z Moich kodów, a zamówienia w JSON. Business i Agency mogą używać własnej domeny; adres zależy od utrzymania połączenia, własności i poprawnej konfiguracji domeny. Koniec planu jej nie odłącza. Obietnica dotycząca opłaconych kodów obowiązuje dla ltqr.net.",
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
      now: "Kody QR mają margines i korekcję błędów: domyślnie M dla darmowych kodów, Q dla opłaconych i H z logo. Generator ostrzega o słabym kontraście i sprawdza stylizowane kody. Darmowe narzędzie tworzy kody GS1 Digital Link.",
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
