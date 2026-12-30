const pl = {
  breadcrumbHome: "Strona główna",
  stepsHeading: "Jak go utworzyć",
  faqHeading: "Pytania",
  typesHeading: "Wszystkie rodzaje darmowych kodów QR",
  usesHeading: "Kody QR dla twojej firmy",
  directoryIntro: "Każdy rodzaj jest darmowy, bez rejestracji i bez znaku wodnego. Pobierz PNG, SVG lub PDF gotowy do druku.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Strona / URL",
      title: "Kod QR do linku: darmowy generator bez rejestracji",
      description:
        "Zamień dowolny link w kod QR za darmo. Bez rejestracji, znaku wodnego i daty ważności. Pobierz PNG, SVG lub PDF do druku i przetestuj go wcześniej.",
      h1: "Darmowy generator kodów QR do linków",
      intro: "Wklej link i odbierz kod QR, który go otwiera. Za darmo, bez konta i bez daty ważności.",
      steps: [
        "Wklej pełny adres strony, zaczynający się od https://",
        "Zeskanuj podgląd aparatem telefonu i sprawdź, czy otwiera właściwą stronę.",
        "Pobierz PNG na ekrany, SVG dla grafika lub PDF do druku.",
      ],
      sections: [
        {
          heading: "Statyczny czy stały: wybierz przed drukiem",
          paragraphs: [
            "Darmowy kod z linkiem zapisuje adres w samym obrazie. Działa zawsze i bez nas, ale nigdy nie poprowadzi gdzie indziej. Jeśli strona się przeniesie, kod staje się bezużyteczny.",
            "Stały kod zawiera zamiast tego nasz krótki link. W każdej chwili możesz zmienić, dokąd prowadzi, i sprawdzić, jak często jest skanowany, a w regulaminie obiecujemy, że działa dalej, nawet jeśli przestaniesz płacić.",
          ],
        },
        {
          heading: "Krótsze linki to lepsze kody",
          paragraphs: [
            "Każdy znak dodaje kwadraty. Długi link z parametrami śledzenia daje gęsty kod, który trudniej zeskanować z daleka. Przed drukiem usuń to, co zbędne, albo użyj stałego kodu: dzięki krótkiemu linkowi obraz pozostaje prosty niezależnie od adresu docelowego.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy darmowy kod QR z linkiem wygasa?",
          a: "Nie. Link jest zapisany w samym obrazie, więc po naszej stronie nie ma nic, co mogłoby wygasnąć lub zostać wyłączone.",
        },
        {
          q: "Czy mogę zmienić link po wydruku?",
          a: "Nie w darmowym kodzie. Wybierz stały kod, jeśli adres może się zmienić: możesz go edytować w każdej chwili.",
        },
        {
          q: "Czy śledzicie osoby, które skanują mój darmowy kod?",
          a: "Nie. Darmowy kod otwiera link bezpośrednio, z pominięciem naszych serwerów.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Kod QR do Wi-Fi: goście łączą się jednym skanem",
      description:
        "Utwórz darmowy kod QR do Wi-Fi, a goście połączą się bez wpisywania hasła. Działa na iPhonie i Androidzie. Bez rejestracji, PDF gotowy do druku.",
      h1: "Darmowy generator kodów QR do Wi-Fi",
      intro: "Goście kierują aparat na kod, stukają Połącz i są online. Bez wpisywania długich haseł.",
      steps: [
        "Wpisz nazwę sieci dokładnie tak, jak widać ją w telefonie, z tymi samymi wielkimi literami.",
        "Wybierz rodzaj zabezpieczeń (większość routerów używa WPA2 lub WPA3) i wpisz hasło.",
        "Zeskanuj podgląd, aby się połączyć, a potem wydrukuj kod na ladę, do pokoju lub na lodówkę.",
      ],
      sections: [
        {
          heading: "Działa na iPhonie i Androidzie",
          paragraphs: [
            "Kod używa formatu Wi-Fi, który aparaty iPhone’a (iOS 11 i nowsze) i Androida odczytują bez dodatkowej aplikacji.",
            "Hasło jest zapisane tylko w obrazie. Nigdy go nie widzimy: kod powstaje w twojej przeglądarce.",
          ],
        },
        {
          heading: "Zmieniło się hasło?",
          paragraphs: [
            "Kod Wi-Fi zawiera samo hasło, więc po jego zmianie drukujesz nowy kod. Oddziel sieć dla gości od sieci, z której korzystają kasy i kamery.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy umieszczenie hasła do Wi-Fi w kodzie QR jest bezpieczne?",
          a: "Każdy, kto zeskanuje kod, może się połączyć, tak samo jak każdy, kto przeczyta hasło na kartce. Do kodów w miejscach publicznych użyj sieci dla gości.",
        },
        {
          q: "Dlaczego telefon nie proponuje połączenia?",
          a: "Sprawdź nazwę sieci i rodzaj zabezpieczeń. W nazwach wielkość liter ma znaczenie, a hasło WPA musi mieć co najmniej 8 znaków.",
        },
        {
          q: "Czy działa z ukrytymi sieciami?",
          a: "Tak. Zaznacz opcję Ukryta sieć, aby telefony wiedziały, że mają jej szukać.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Wizytówka (vCard)",
      title: "Kod QR vCard na wizytówkę: darmowy generator",
      description:
        "Utwórz darmowy kod vCard z danymi kontaktowymi. Zgodny telefon umożliwia ich zapisanie. Bez rejestracji; PDF do druku.",
      h1: "Darmowy generator kodów QR vCard",
      intro: "Zgodny telefon po zeskanowaniu umożliwia zapisanie danych kontaktowych bez przepisywania.",
      steps: [
        "Wpisz dane, które inni mają zapisać. Resztę pól zostaw pustą.",
        "Zeskanuj podgląd: telefon powinien zaproponować utworzenie nowego kontaktu.",
        "Pobierz PDF w formacie wizytówki lub SVG dla drukarni albo grafika.",
      ],
      sections: [
        {
          heading: "Mniej pól, łatwiejsze skanowanie",
          paragraphs: [
            "Kod vCard rośnie z każdym polem. Imię i nazwisko, komórka, e-mail i strona mieszczą się wygodnie na wizytówce przy 2–3 cm. Firmę dodaj tylko wtedy, gdy pomaga cię znaleźć.",
          ],
        },
        {
          heading: "Twoje dane pozostają twoje",
          paragraphs: [
            "Wizytówka powstaje w twojej przeglądarce i jest zapisana w obrazie. Nic nie trafia do nas, a kod działa dalej, nawet jeśli ta strona zniknie.",
          ],
        },
      ],
      faq: [
        {
          q: "Które telefony odczytują kod QR vCard?",
          a: "Wbudowany aparat w iPhonie i w większości telefonów z Androidem otwiera go jako nowy kontakt.",
        },
        {
          q: "Czy mogę później zmienić numer?",
          a: "Nie w statycznym kodzie vCard: trzeba wydrukować nowy. Jeśli często zmieniasz pracę, skieruj stały kod na profil w internecie.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "Kod QR do WhatsAppa: czat jednym skanem",
      description:
        "Darmowy kod QR, który otwiera czat w WhatsAppie z twoim numerem i gotową wiadomością. Dla sklepów, restauracji i usług. Bez rejestracji i znaku wodnego.",
      h1: "Darmowy generator kodów QR do WhatsAppa",
      intro: "Klienci skanują kod i trafiają do czatu z tobą w WhatsAppie, z już wpisaną wiadomością.",
      steps: [
        "Wpisz swój numer WhatsApp z numerem kierunkowym kraju, na przykład +48 512 345 678.",
        "Dodaj gotową wiadomość, na przykład: Dzień dobry! Chcę zarezerwować stolik.",
        "Zeskanuj kod na próbę, a potem wydrukuj go na drzwi, paragon lub torbę z dostawą.",
      ],
      sections: [
        {
          heading: "Zacznij od wstępnie wypełnionej wiadomości",
          paragraphs: [
            "Ludzie rzadko wiedzą, co napisać jako pierwsze. Krótka gotowa wiadomość, na przykład prośba o rezerwację lub pytanie o produkt, ułatwia rozpoczęcie rozmowy. Przed wysłaniem można ją jeszcze zmienić.",
          ],
        },
        {
          heading: "Działa z WhatsApp Business",
          paragraphs: [
            "Kod korzysta z linku wa.me WhatsApp dla kont osobistych i Business. Przetestuj go na telefonie z WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Dlaczego widzę komunikat, że numeru nie ma w WhatsAppie?",
          a: "Podaj pełny numer międzynarodowy, bez dodatkowych zer na początku, na przykład +48 512 zamiast 0048 512.",
        },
        {
          q: "Czy mogę później zmienić numer?",
          a: "Darmowego kodu nie można zmienić. Jeśli numer może się zmienić, użyj stałego kodu, który prowadzi do linku wa.me, i edytuj go w razie potrzeby.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Zwykły tekst",
      title: "Kod QR z tekstem: działa bez internetu, za darmo",
      description:
        "Zapisz zwykły tekst w darmowym kodzie QR: instrukcję, kod do drzwi, numer seryjny. Widoczny na telefonie bez internetu. Bez rejestracji, PNG, SVG i PDF.",
      h1: "Darmowy generator kodów QR z tekstem",
      intro: "Krótka instrukcja, kod lub notatka, która pojawia się na telefonie bez internetu.",
      steps: [
        "Wpisz lub wklej tekst. Im krócej, tym lepiej: do 300 znaków skanuje się łatwo.",
        "Zeskanuj podgląd, aby zobaczyć dokładnie to, co przeczytają inni.",
        "Pobierz kod i wydrukuj go tam, gdzie informacja jest potrzebna.",
      ],
      sections: [
        {
          heading: "Kiedy zwykły tekst to dobry wybór",
          paragraphs: [
            "Użyj tekstu w miejscach bez zasięgu (piwnice, statki, odległe obiekty), do numerów seryjnych i etykiet sprzętu albo do instrukcji, które nigdy nie powinny zależeć od działania strony internetowej.",
          ],
        },
        {
          heading: "Każdy język, każdy alfabet",
          paragraphs: [
            "Tekst jest zapisany w UTF-8, więc polskie znaki, cyrylica, greka i pisma azjatyckie wyglądają na nowoczesnych telefonach dokładnie tak, jak je wpisano.",
          ],
        },
      ],
      faq: [
        {
          q: "Ile tekstu mieści się w kodzie QR?",
          a: "Do około 2300 bajtów przy domyślnej korekcji M (mniej z logo; znak może zajmować kilka bajtów). Przetestuj kod. Długie treści lepiej umieścić na stronie i podać link.",
        },
        {
          q: "Czy telefon potrzebuje internetu?",
          a: "Nie. Tekst jest w obrazie i pojawia się od razu.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "E-mail",
      title: "Kod QR do e-maila z tematem i wiadomością",
      description:
        "Darmowy kod QR, który otwiera nowy e-mail z wpisanym adresem, tematem i wiadomością. Do opinii, rezerwacji i pomocy. Rejestracja nie jest potrzebna.",
      h1: "Darmowy generator kodów QR do e-maila",
      intro: "Jeden skan otwiera nowy e-mail do ciebie, z już wpisanym tematem i wiadomością.",
      steps: [
        "Wpisz adres, na który mają przychodzić wiadomości.",
        "Dodaj temat, aby móc je sortować, na przykład Opinia stolik 12.",
        "Zeskanuj kod i sprawdź, czy otwiera aplikację pocztową, a potem pobierz go i wydrukuj.",
      ],
      sections: [
        {
          heading: "Temat pokaże ci, skąd przyszła wiadomość",
          paragraphs: [
            "Utwórz osobny kod z innym tematem dla każdego miejsca: Opinia witryna, Opinia paragon. Skrzynka sama pokaże, które miejsce działa najlepiej, bez żadnego śledzenia.",
          ],
        },
      ],
      faq: [
        {
          q: "Która aplikacja pocztowa się otworzy?",
          a: "Domyślna aplikacja w telefonie: Mail na iPhonie, zwykle Gmail na Androidzie.",
        },
        {
          q: "Czy e-mail wysyła się automatycznie?",
          a: "Nie. Osoba widzi wypełniony e-mail i sama decyduje, czy go wysłać.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Telefon",
      title: "Kod QR z numerem telefonu: połączenie jednym skanem",
      description:
        "Darmowy kod QR, który otwiera telefon z twoim numerem gotowym do połączenia. Na szyldy, auta, ulotki i drzwi sklepu. Bez rejestracji, PDF do druku.",
      h1: "Darmowy generator kodów QR z numerem telefonu",
      intro: "Skan i telefon jest gotowy do połączenia z tobą. Bez wpisywania i bez pomyłek w cyfrach.",
      steps: [
        "Wpisz numer z numerem kierunkowym kraju, aby działał także dla gości z zagranicy.",
        "Zeskanuj podgląd: powinna otworzyć się aplikacja telefonu z twoim numerem.",
        "Wydrukuj kod na aucie, szyldzie lub ulotce.",
      ],
      sections: [
        {
          heading: "Dobry tam, gdzie ludzie się spieszą",
          paragraphs: [
            "Kod telefonu uzupełnia wpisany numer. Osoba decyduje, kiedy zadzwonić; sprawdź numer przed drukiem.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy dzwoni od razu?",
          a: "Na zgodnym telefonie otwiera się aplikacja z numerem; osoba decyduje, czy zadzwonić.",
        },
        {
          q: "Czy mogę podać numer stacjonarny?",
          a: "Tak. Działa każdy numer, na który można zadzwonić, komórkowy lub stacjonarny.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "Kod QR do SMS-a: wiadomość jednym skanem",
      description:
        "Darmowy kod QR, który otwiera SMS z twoim numerem i gotową treścią. Do zapisów, głosowań, haseł i pomocy. Rejestracja nie jest potrzebna.",
      h1: "Darmowy generator kodów QR do SMS-ów",
      intro: "Skan i SMS do ciebie jest gotowy do wysłania, z już wpisaną treścią.",
      steps: [
        "Wpisz numer telefonu lub krótki numer, który odbiera wiadomości.",
        "Dodaj treść, na przykład hasło takie jak START.",
        "Zeskanuj kod telefonem na próbę, a potem go wydrukuj.",
      ],
      sections: [
        {
          heading: "Hasła bez literówek",
          paragraphs: [
            "Kod może wstępnie wypełnić dokładne słowo kluczowe, aby nie trzeba go wpisywać.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy wiadomość wysyła się automatycznie?",
          a: "Nie. Otwiera się aplikacja wiadomości z wypełnioną treścią, a osoba sama naciska Wyślij.",
        },
        {
          q: "Czy to coś kosztuje?",
          a: "Obowiązuje zwykła stawka za SMS osoby wysyłającej, tak samo jak przy ręcznym wpisywaniu.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Lokalizacja",
      title: "Kod QR z lokalizacją: otwórz punkt na mapie",
      description:
        "Darmowy kod QR, który otwiera dokładny punkt na mapie ze współrzędnych. Do wejść, parkingów, wydarzeń i dostaw. Działa na iPhonie i Androidzie.",
      h1: "Darmowy generator kodów QR z lokalizacją",
      intro: "Skieruj ludzi w dokładne miejsce: do właściwego wejścia, na parking, do punktu spotkania.",
      steps: [
        "W Mapach Google przytrzymaj dokładne miejsce i skopiuj dwie wyświetlone liczby.",
        "Wklej je w pierwsze pole. Sami je rozdzielimy.",
        "Zeskanuj podgląd, sprawdź punkt, a potem wydrukuj kod.",
      ],
      sections: [
        {
          heading: "Dlaczego link do mapy, a nie geo:",
          paragraphs: [
            "Generator używa linku Google Maps z Twoimi współrzędnymi, który może otworzyć się w aplikacji lub przeglądarce na zgodnych urządzeniach.",
          ],
        },
        {
          heading: "Wybierz punkt na mapie",
          paragraphs: [
            "Współrzędne pozwalają wybrać drzwi, rampę lub bramę. Dokładność zależy od podanych współrzędnych i mapy; sprawdź pinezkę przed drukiem.",
          ],
        },
      ],
      faq: [
        {
          q: "Która aplikacja z mapą się otworzy?",
          a: "Mapy Google, jeśli są zainstalowane, a w przeciwnym razie mapę pokaże przeglądarka.",
        },
        {
          q: "Czy mogę później przesunąć punkt?",
          a: "Nie w darmowym kodzie. Dla wydarzeń, które co roku zmieniają miejsce, użyj stałego kodu i aktualizuj link.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Dynamiczny kod QR",
      title: "Dynamiczny kod QR: zmiana po wydruku, jedna opłata",
      description:
        "Dynamiczny kod QR, który możesz zmieniać po wydruku, ze statystykami skanów. {price} jednorazowo, bez abonamentu. Działa, nawet jeśli przestaniesz płacić.",
      h1: "Dynamiczne kody QR, które nigdy nie przestają działać",
      intro: "Zmień po wydruku, dokąd prowadzi kod, i sprawdzaj skany. Płacisz raz. Najpierw wypróbuj tutaj darmową wersję statyczną.",
      steps: [
        "Utwórz i przetestuj poniżej darmowy kod, aby zobaczyć, jak wygląda.",
        "Gdy przyjdzie czas na druk, zmień go na stały za {price}, jednorazowo.",
        "Zmieniaj adres docelowy w panelu, kiedy tylko potrzebujesz.",
      ],
      sections: [
        {
          heading: "Co się dzieje, gdy przestajesz płacić?",
          paragraphs: [
            "Przed wydrukowaniem kodu w abonamencie sprawdź, co się stanie po zaprzestaniu płatności. Gdy przekierowanie zostanie wyłączone, może być konieczne odnowienie lub ponowny druk.",
            "Za nasze stałe kody płacisz raz. Archiwizacja kodu lub zakończenie planu nigdy go nie zatrzymuje. Zapisaliśmy to w regulaminie, a reguły pilnują automatyczne testy w naszym kodzie. Opłacony kod mogą zatrzymać jedynie nadużycie, pełny zwrot pieniędzy lub spór dotyczący płatności.",
          ],
        },
        {
          heading: "Co dostajesz",
          paragraphs: [
            "Nasz krótki link w obrazie, dzięki czemu kod jest prosty i łatwo się skanuje. Zmianę adresu docelowego w każdej chwili. Liczbę skanów. Pakiety 10 i 50 kodów dla agencji i linii produktów.",
          ],
        },
      ],
      faq: [
        {
          q: "Co się stanie, gdy przestanę korzystać z usługi?",
          a: "Twój kod nadal przekierowuje na ostatni ustawiony link. Właśnie o to chodzi.",
        },
        {
          q: "Czy jest opłata miesięczna?",
          a: "Nie. Jedna płatność za kod. Opcjonalne plany dla zespołów dodają narzędzia, a kody działają dalej po zakończeniu planu.",
        },
        {
          q: "Czy mogę zamienić istniejący darmowy kod w dynamiczny?",
          a: "Nie. Darmowy kod zawiera sam link. Stały kod to nowy obraz, który drukujesz raz.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Menu restauracji",
      title: "Kod QR do menu restauracji: zmiany bez druku",
      description:
        "Utwórz kod QR do menu restauracji. Darmowy statyczny albo stały, który skierujesz na nowe menu w każdej chwili, bez drukowania nowych kart na stoły.",
      h1: "Kod QR do menu twojej restauracji",
      intro: "Umieść link do menu na każdym stoliku. Wybierz stały kod, a po zmianie menu nie trzeba nic drukować od nowa.",
      steps: [
        "Wklej link do strony z menu lub do pliku PDF.",
        "W polu Format druku wybierz Karta na stół A5 i pobierz PDF.",
        "Przetestuj z miejsca gościa: przy słabym świetle, z telefonem w wyciągniętej ręce.",
      ],
      sections: [
        {
          heading: "Menu się zmienia. Karty na stołach nie muszą.",
          paragraphs: [
            "Jeśli adres menu się zmieni, kod statyczny nadal otworzy stary adres. Kod stały pozwala zmienić cel bez wymiany karty na stole.",
          ],
        },
        {
          heading: "Wskazówki do druku na stoły",
          paragraphs: [
            "Kod powinien mieć co najmniej 3 cm szerokości, być ciemny na jasnym tle i mieć wyraźny margines. Laminowane karty odbijają światło: przetestuj je w swoim oświetleniu przed drukiem całego nakładu.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy mogę podać link do menu w PDF?",
          a: "Tak. Prześlij PDF na swoją stronę lub do serwisu z plikami i użyj jego linku. W stałym kodzie możesz podmienić link do PDF, gdy menu się zmieni.",
        },
        {
          q: "Jak duży powinien być kod na stole?",
          a: "Od 3 do 5 cm wystarczy, aby skanować z krzesła. Na naszej karcie na stół A5 ma 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Wizytówki",
      title: "Kod QR na wizytówkę: kontakt zapisany jednym skanem",
      description:
        "Dodaj kod QR do wizytówki, aby inni zapisywali twoje dane jednym skanem. Darmowy kod vCard, PDF wizytówki gotowy do druku, bez rejestracji.",
      h1: "Kod QR na twoją wizytówkę",
      intro: "Zgodny telefon po zeskanowaniu umożliwia zapisanie danych kontaktowych bez przepisywania.",
      steps: [
        "Wpisz dane, które mają zostać zapisane.",
        "W polu Format druku wybierz Wizytówka i pobierz PDF lub SVG.",
        "Wyślij SVG do drukarni lub grafika: pozostaje ostry w każdym rozmiarze.",
      ],
      sections: [
        {
          heading: "Dane kontaktowe czy link?",
          paragraphs: [
            "Kod kontaktowy zapisuje dane bezpośrednio i działa bez internetu. Kod z linkiem do profilu w internecie może pokazać więcej, a w stałym kodzie zaktualizujesz link po wydrukowaniu wizytówek.",
          ],
        },
        {
          heading: "Rozmiar na wizytówce",
          paragraphs: [
            "Nasz układ wizytówki wykorzystuje kod 3,5 cm. Czytelność zależy od danych, druku i oświetlenia; przetestuj próbkę w docelowym rozmiarze.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy zadziała na iPhonie?",
          a: "Tak. Aparat iPhone’a odczytuje kody kontaktowe i proponuje dodanie kontaktu.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Opinie Google",
      title: "Kod QR do opinii Google: otwórz formularz opinii",
      description:
        "Utwórz kod QR, który jednym skanem otwiera formularz opinii Google. Umieść go na paragonach, stolikach i ladzie. Za darmo, bez rejestracji, PDF do druku.",
      h1: "Kod QR do opinii Google",
      intro: "Zadowoleni klienci skanują kod i trafiają prosto do formularza opinii. Bez szukania twojej firmy.",
      steps: [
        "W Profilu Firmy w Google otwórz opcję proszenia o opinie i skopiuj link do opinii.",
        "Wklej go tutaj i zeskanuj podgląd, aby sprawdzić, czy otwiera się formularz opinii.",
        "Wydrukuj kod na paragonach, kartach na stoły lub na ladę.",
      ],
      sections: [
        {
          heading: "Proś w odpowiednim momencie",
          paragraphs: [
            "Najlepszy moment jest tuż po dobrym doświadczeniu: przy kasie, na paragonie, na stoliku z rachunkiem. Kod w tym miejscu usuwa każdy krok między „warto zostawić opinię” a formularzem opinii.",
          ],
        },
        {
          heading: "Graj uczciwie",
          paragraphs: [
            "Google nie pozwala oferować nagród za opinie ani prosić o nie tylko zadowolonych klientów. Proś wszystkich, a kod niech to ułatwi.",
          ],
        },
      ],
      faq: [
        {
          q: "Gdzie znajdę link do opinii?",
          a: "W Profilu Firmy w Google: wybierz opcję proszenia o opinie lub zdobywania większej liczby opinii i skopiuj wyświetlony link.",
        },
        {
          q: "Czy ten link się zmieni?",
          a: "Linki do opinii Google zwykle są stałe. Jeśli możesz zmienić adres lub nazwę firmy, stały kod pozwoli zaktualizować link bez ponownego druku.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Opakowania i etykiety",
      title: "Kod QR na opakowania i etykiety, które służą latami",
      description:
        "Kody QR na opakowania: zmień link po wydrukowaniu, zapłać raz. Kody są wyłączane tylko w razie nadużycia, pełnego zwrotu pieniędzy lub sporu dotyczącego płatności. Pakiety po 10 i 50.",
      h1: "Kody QR na opakowania i etykiety",
      intro: "Pudełko może stać na półce przez lata. Kod na nim musi działać równie długo.",
      steps: [
        "Zdecyduj, dokąd ma prowadzić kod: instrukcja, przepisy, gwarancja, ponowne zamówienie.",
        "Utwórz stały kod, aby móc później zmienić tę stronę.",
        "Pobierz SVG lub PDF dla projektanta opakowań.",
      ],
      sections: [
        {
          heading: "Dlaczego opakowania potrzebują stałych kodów",
          paragraphs: [
            "Jeśli adres strony się zmieni, kod statyczny nadal otworzy stary adres. Kod stały pozwala zmienić cel bez wymiany etykiety.",
            "Opłacony kod działa nadal, nawet jeśli przestaniesz nam płacić. Mogą go zatrzymać jedynie nadużycie, pełny zwrot pieniędzy lub spór dotyczący płatności, zgodnie z naszym regulaminem.",
          ],
        },
        {
          heading: "Jakość druku",
          paragraphs: [
            "Użyj SVG lub wektorowego PDF: drukarnia dostaje dokładne kwadraty w każdym rozmiarze. Na małych etykietach zachowaj co najmniej 1,5 cm i pusty margines 4 kwadratów wokół kodu.",
          ],
        },
      ],
      faq: [
        {
          q: "Mamy wiele produktów. Czy jest cena hurtowa?",
          a: "Tak. Pakiety 10 i 50 stałych kodów, ze zbiorczym tworzeniem i importem CSV.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "Generator GS1 Digital Link, za darmo i bez rejestracji",
      description:
        "Utwórz za darmo kod QR z GS1 Digital Link dla swojego produktu. Wpisz GTIN i adres strony, a potem pobierz SVG, PNG lub PDF na opakowanie.",
      h1: "Darmowy generator kodów QR GS1 Digital Link",
      intro: "Umieść numer produktu w kodzie QR, który telefony otwierają jako stronę internetową, a przystosowane kasy odczytują jak kod kreskowy.",
      steps: [
        "Wpisz numer spod kodu kreskowego produktu (GTIN) i adres swojej strony.",
        "Otwórz link i sprawdź, czy Twoja strona pokazuje właściwą treść.",
        "Pobierz SVG lub PDF dla projektanta opakowań i sprawdź wydrukowaną próbkę.",
      ],
      sections: [
        {
          heading: "Jeden kod dla klientów i dla kasy",
          paragraphs: [
            "GS1 Digital Link to zwykły adres internetowy, w którym numer produktu jest zapisany w ustalony, standardowy sposób. Telefon otwiera stronę. Przystosowana do tego kasa odczytuje numer.",
            "GS1 i partnerzy tej organizacji chcą, aby sklepy na całym świecie odczytywały te kody do końca 2027 roku. Wiele kas jeszcze tego nie potrafi, dlatego zostaw na opakowaniu zwykły kod kreskowy i zapytaj sklepy, w których sprzedajesz, zanim go usuniesz.",
          ],
        },
        {
          heading: "Twoja domena, Twój link",
          paragraphs: [
            "Link korzysta z Twojej strony, więc kod nie zależy od nas. To Twoja strona decyduje, co się wyświetla, i tę treść możesz zmienić także po wydruku. Samego adresu zmienić się nie da, dlatego zachowaj domenę.",
          ],
        },
      ],
      faq: [
        {
          q: "Skąd wziąć GTIN?",
          a: "Z organizacji GS1 w swoim kraju. Jeśli produkt ma już kod kreskowy, GTIN to numer pod nim. My nie nadajemy ani nie sprzedajemy numerów.",
        },
        {
          q: "Co, jeśli nie mam strony internetowej?",
          a: "Potrzebna jest domena, która otworzy link. GS1 też taką prowadzi: id.gs1.org. Przed drukiem zapytaj organizację GS1 w swoim kraju, czy Twój produkt może się tam otwierać.",
        },
        {
          q: "Czy Wasz stały kod to GS1 Digital Link?",
          a: "Obecnie nie. Stały kod zawiera nasz krótki link, bez numeru produktu. Klienci mogą go zeskanować, ale kasa nie odczyta z niego produktu.",
        },
        {
          q: "Jak sprawdzacie link?",
          a: "Sprawdzamy ostatnią cyfrę numeru i tworzymy link zgodnie ze standardem GS1. W naszych testach linki przechodzą przez walidator open source opublikowany przez GS1. Nie jesteśmy powiązani z GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Wydarzenia i plakaty",
      title: "Kod QR na wydarzenia, plakaty i ulotki",
      description:
        "Kody QR na plakaty, ulotki i bilety. Link do biletów, programu lub mapy obiektu. Za darmo albo na stałe, aby plakat był aktualny także za rok.",
      h1: "Kody QR na wydarzenia i plakaty",
      intro: "Połącz plakat z biletami, programem lub mapą obiektu i dbaj, aby zawsze prowadził na właściwą stronę.",
      steps: [
        "Wklej link do biletów lub strony wydarzenia.",
        "W polu Format druku wybierz Plakat A4 i pobierz PDF.",
        "Przetestuj z dwóch metrów, tak jak będą go widzieć ludzie.",
      ],
      sections: [
        {
          heading: "Rozmiar a odległość",
          paragraphs: [
            "Prosta zasada: kod powinien mieć około jednej dziesiątej odległości skanowania. 10 cm na 1 metr, 20 cm na 2 metry. Nasz format plakatu A4 używa 12 cm.",
          ],
        },
        {
          heading: "Wydarzenia cykliczne",
          paragraphs: [
            "Skieruj stały kod teraz na tegoroczną stronę, a później na przyszłoroczną. Banery, roll-upy i naklejki działają dalej.",
          ],
        },
      ],
      faq: [
        {
          q: "Czy mogę podać link do sklepu z biletami?",
          a: "Tak. Działa każdy link https: Eventbrite, Ticketmaster, twoja własna strona.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Tablice nieruchomości",
      title: "Kod QR na tablice i ogłoszenia nieruchomości",
      description:
        "Umieść na tablicach Na sprzedaż i Do wynajęcia kod QR, który otwiera ofertę. Po sprzedaży skieruj go na następną. Jedna płatność, bez abonamentu.",
      h1: "Kody QR na tablice nieruchomości",
      intro: "Przechodnie skanują tablicę i od razu widzą ofertę, zdjęcia i cenę.",
      steps: [
        "Wklej link do oferty.",
        "Wybierz stały kod, aby użyć tablicy ponownie przy następnej nieruchomości.",
        "Pobierz PDF lub SVG dla producenta tablic.",
      ],
      sections: [
        {
          heading: "Jedna tablica, wiele nieruchomości",
          paragraphs: [
            "Tablice kosztują i są używane wielokrotnie. Dzięki stałemu kodowi każdą tablicę skierujesz na aktualną ofertę i sprawdzisz, ile razy ją zeskanowano, aby pokazać to sprzedającemu.",
          ],
        },
      ],
      faq: [
        {
          q: "Jak duży powinien być kod na tablicy?",
          a: "Co najmniej 15 cm, aby skanować z chodnika. Użyj SVG, aby producent tablic mógł go powiększyć bez utraty ostrości.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Strona dla kodu QR",
      "title": "Kod QR z własną stroną, bez witryny",
      "description": "Kod QR, który otwiera Twoją stronę: obraz, nazwa, telefon, mapa i godziny otwarcia. Bez witryny. {price} jednorazowo, zmiany w każdej chwili.",
      "h1": "Kod QR z własną stroną",
      "intro": "Nie masz witryny? Po skanie widać, kim jesteś, czy jest otwarte i jak się skontaktować.",
      "steps": [
        "Wybierz obraz i kolor albo prześlij własne zdjęcie.",
        "Dodaj nazwę, krótki tekst, przyciski kontaktu i godziny otwarcia.",
        "Pobierz kod, wydrukuj go i zmieniaj stronę, kiedy chcesz."
      ],
      "sections": [
        {
          "heading": "Zrobiona pod telefon w dłoni",
          "paragraphs": [
            "Strona od razu pokazuje, czy dziś jest otwarte. Jedno dotknięcie dzwoni lub otwiera mapę. Bez reklam, bez plików cookie, bez instalowania."
          ]
        },
        {
          "heading": "Jedna płatność, a strona zostaje",
          "paragraphs": [
            "Strona jest w cenie każdego stałego kodu za {price}. Bez opłaty miesięcznej. Zmieniaj ją tak często, jak chcesz. Wydrukowany kod pozostaje ten sam."
          ]
        }
      ],
      "faq": [
        {
          "q": "Czy potrzebuję witryny?",
          "a": "Nie. Stronę hostujemy my. Jeśli później będziesz mieć witrynę, przełączysz na nią ten sam kod."
        },
        {
          "q": "Czy można napisać do mnie ze strony?",
          "a": "Przyciski telefonu i e-maila są na każdej stronie. Formularz kontaktowy jest w planach Business i Agency."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Formularz kontaktowy",
      "title": "Kod QR, który otwiera formularz kontaktowy",
      "description": "Umieść kod QR na aucie, szyldzie lub ulotce i odbieraj zgłoszenia e-mailem. Jeden krótki formularz. W planach Business i Agency.",
      "h1": "Formularz kontaktowy za Twoim kodem QR",
      "intro": "Ludzie skanują, piszą, czego potrzebują, a Ty od razu dostajesz to e-mailem.",
      "steps": [
        "Utwórz stały kod i wybierz „Strona, którą zrobimy dla Ciebie”.",
        "W planie Business lub Agency włącz formularz i wybierz pytania.",
        "Wydrukuj kod i odpowiadaj z poczty lub konta."
      ],
      "sections": [
        {
          "heading": "Krótki, i to celowo",
          "paragraphs": [
            "Imię i nazwisko, telefon lub e-mail, wiadomość i opcjonalnie preferowana data. Każde zgłoszenie zostaje też na koncie, więc nie zginie w pełnej skrzynce."
          ]
        },
        {
          "heading": "Do Twojego CRM, jeśli go używasz",
          "paragraphs": [
            "Zapier lub Make przekaże każde zgłoszenie do CRM, którego już używasz. Połączenie ustawiasz na swoim koncie."
          ]
        }
      ],
      "faq": [
        {
          "q": "Co się stanie, gdy anuluję plan?",
          "a": "Kod nadal otwiera Twoją stronę. Ukryty jest tylko formularz. Otrzymane zgłoszenia zostają na koncie."
        },
        {
          "q": "Kto widzi zgłoszenia?",
          "a": "Ty i osoby z zespołu z prawem edycji. Należą do Ciebie, my je tylko przekazujemy i przechowujemy. Usuwamy je najpóźniej po 24 miesiącach."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Umawianie wizyt",
      "title": "Kod QR do umawiania wizyt i rezerwacji",
      "description": "Kod QR na drzwi, wizytówkę lub lustro, który prowadzi do Twojej strony rezerwacji: Calendly, Booksy, Fresha i inne. Link zmienisz bez ponownego druku.",
      "h1": "Kody QR do umawiania wizyt",
      "intro": "Klienci skanują i umawiają termin, także gdy jest zamknięte lub masz pełne ręce pracy.",
      "steps": [
        "Skopiuj link do swojej strony rezerwacji.",
        "Utwórz stały kod, który ją otwiera, albo w planie Business lub Agency stronę z przyciskiem rezerwacji.",
        "Wydrukuj go na drzwi, ladę i wizytówki, a potem sprawdź telefonem."
      ],
      "sections": [
        {
          "heading": "Zmień usługę rezerwacji, zostaw szyld",
          "paragraphs": [
            "Stały kod w każdej chwili może prowadzić pod nowy adres. Zmieniasz usługę rezerwacji, a wszystkie wydrukowane kody idą za Tobą."
          ]
        },
        {
          "heading": "Gdzie się sprawdza",
          "paragraphs": [
            "Na drzwiach dla osób, które trafią na zamknięte, na lustrze lub ladzie przed kolejną wizytą i na wizytówce."
          ]
        }
      ],
      "faq": [
        {
          "q": "Jakie usługi rezerwacji działają?",
          "a": "Każda, która daje publiczny link https, na przykład Calendly, Booksy, Fresha lub strona rezerwacji Google."
        },
        {
          "q": "Nie mam usługi rezerwacji. Co mogę zrobić?",
          "a": "Użyj strony z przyciskiem telefonu albo, w Business i Agency, formularza z preferowaną datą. Termin potwierdzasz wtedy samodzielnie."
        }
      ]
    },
  },
};

export default pl;
