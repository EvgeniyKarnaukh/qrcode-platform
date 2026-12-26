const copy = {
  title: "Najczęstsze pytania",
  lead: "Proste odpowiedzi o darmowych i stałych kodach QR, cenach, prywatności i o tym, co dzieje się po wydruku.",
  faqLink: "Najczęstsze pytania",
  helpLink: "Centrum pomocy",
  allQuestions: "Przeczytaj wszystkie pytania",
  moreHelp: "Potrzebujesz jeszcze pomocy?",
  guides: "Poradniki krok po kroku",
  promise: "Nasza obietnica",
  refund: "Zasady zwrotów",
  privacy: "Polityka prywatności",
  pricing: "Cennik",
  support: "Skontaktuj się z nami",
  "managedItems": [
    {
      "q": "Dlaczego przy mojej płatności widnieje Link?",
      "a": "Płatności kartą na tej stronie obsługuje Link, usługa Stripe, która jest sprzedawcą. Link nalicza podatek właściwy dla twojego kraju i wysyła e-mailem potwierdzenie i fakturę. Na wyciągu z karty widać LINK.COM*. Za sam kod, pomoc i naszą dożywotnią obietnicę nadal odpowiadamy my."
    },
    {
      "q": "Czy mogę zapłacić kartą z każdego kraju?",
      "a": "Z prawie każdego. Stripe nie przyjmuje tych płatności z Chin, Kuby, Iranu, Kosowa, Korei Północnej, Rosji, Syrii, Wyspy Wniebowstąpienia ani Tristan da Cunha. Przy płatności cena może być pokazana w twojej walucie."
    }
  ],
  groups: {
    promise: {
      title: "Kody i nasza obietnica",
      items: [
        {
          q: "Czy darmowy kod QR jest naprawdę darmowy?",
          a: "Tak. Generator kodów statycznych nie wymaga konta, nie dodaje znaku wodnego i nie ma limitu pobrań. Treść jest zapisana w samym kodzie, a nie w naszej usłudze.",
        },
        {
          q: "Co znaczy „na zawsze”?",
          a: "Stały kod nie ma daty ważności ani opłaty za odnowienie. Otwiera ostatni adres docelowy także po zakończeniu planu i po archiwizacji. Zatrzymać go może tylko nadużycie, zwrot pieniędzy lub spór dotyczący płatności.",
        },
        {
          q: "Dlaczego mogę zaufać tej obietnicy?",
          a: "Kody z linkiem korzystają z ltqr.net w sieci Cloudflare, niezależnie od strony i bazy danych. Obietnica jest zapisana w regulaminie, a reguły przekierowań testujemy przy każdej zmianie. Hostowane strony z treścią nadal potrzebują naszej strony, aby pokazać swoją treść.",
        },
        {
          q: "Co się stanie, jeśli Lifetime QR Code zakończy działalność?",
          a: "Nasz opublikowany plan przekazania przewiduje powiadomienie z co najmniej 12-miesięcznym wyprzedzeniem, przekierowania przez cały ten czas oraz przekazanie ltqr.net i przekierowań podmiotowi, który zobowiąże się je utrzymać. Jeśli nikt ich nie przejmie, plan przewiduje stałe, opłacone z góry przekierowania i statyczne strony hostowane tak długo, jak długo domena jest opłacona. Opłacenie domeny na dziesięć lat z góry jest jeszcze do zrobienia.",
        },
        {
          q: "Czym różnią się kody statyczne i stałe?",
          a: "Kod statyczny zawiera samą treść i nie można go zmienić po wydruku. Stały kod zawiera nasz krótki link, więc możesz zmienić to, co otwiera, bez wymiany wydrukowanego obrazu.",
        },
        {
          q: "Czy mogę zamienić wydrukowany kod statyczny na edytowalny?",
          a: "Nie. Kod statyczny ma już zapisany adres lub treść. Utwórz stały kod i wydrukuj jego nowy obraz.",
        },
      ],
    },
    payments: {
      title: "Płatności i plany",
      items: [
        {
          q: "Ile kosztuje stały kod?",
          a: "Jeden kod kosztuje 29 € jednorazowo, z VAT. Za sam kod nie ma opłaty miesięcznej. Pakiety 10 i 50 kodów kosztują 199 € i 690 €, z VAT.",
        },
        {
          q: "Jak działają pakiety?",
          a: "Pakiet dodaje kredyty do twojego konta. Za jeden kredyt utworzysz jeden stały kod. Kredytów możesz używać pojedynczo lub zbiorczo. Nigdy nie wygasają.",
        },
        {
          q: "Czy potrzebuję abonamentu?",
          a: "Nie. Stałe kody lub pakiety możesz kupić bez abonamentu. Business i Agency to opcjonalne plany z dodatkowymi narzędziami i kredytami na stałe kody. Aktualne funkcje i limity znajdziesz w cenniku.",
        },
        {
          q: "Co się stanie, jeśli anuluję plan Business lub Agency?",
          a: "Plan zakończy się po opłaconym okresie. Kończą się tylko jego narzędzia. Utworzone kody działają dalej i nadal można je edytować. Niewykorzystane kredyty pozostają twoje.",
        },
        {
          q: "Czy mogę dostać zwrot pieniędzy?",
          a: "Jeśli kod przestanie działać z powodu błędu po naszej stronie i nie naprawimy go w ciągu pięciu dni roboczych od zgłoszenia, zwracamy całą kwotę. Dostarczony kod nie podlega zwrotowi z powodu zmiany zdania. W przypadku niewykorzystanych kredytów z pakietu konsumenci mogą skorzystać z prawa odstąpienia od umowy w ciągu 14 dni. Dla abonamentów obowiązują osobne zasady. Szczegóły i twoje prawa ustawowe opisują zasady zwrotów.",
        },
        {
          q: "Czy mogę dostać fakturę VAT?",
          a: "Tak. W razie potrzeby podaj przy płatności nazwę firmy i numer VAT. Po płatności otwórz menu konta w sekcji Moje kody i wybierz Potwierdzenia zakupu, aby wydrukować potwierdzenie lub zapisać je jako PDF.",
        },
      ],
    },
    usage: {
      title: "Korzystanie z kodów",
      items: [
        {
          q: "Jak zmienić adres docelowy po wydruku?",
          a: "Zaloguj się adresem e-mail użytym przy zakupie. W sekcji Moje kody otwórz kod i wybierz Zmień, wpisz bezpieczny adres HTTPS i zapisz. Zmiana dociera wszędzie w około minutę, a wydrukowany kod pozostaje ten sam.",
        },
        {
          q: "Czy mogę liczyć skany?",
          a: "Stałe kody pokazują liczbę skanów według dnia, kraju i urządzenia, bez liczenia unikalnych osób. Znajdziesz ją w sekcji Moje kody. Liczenie możesz wyłączyć dla pojedynczego kodu bez zatrzymywania go.",
        },
        {
          q: "Jakie dane o osobach skanujących przechowujecie?",
          a: "Przechowujemy zbiorcze dzienne sumy według kraju oraz urządzenia lub systemu operacyjnego, a nie adresy IP poszczególnych osób ani śledzące pliki cookie. Nie liczymy botów ani podglądów linków. Zobacz politykę prywatności.",
        },
        {
          q: "Czy mogę wyeksportować swoje kody i linki?",
          a: "Tak. W sekcji Moje kody, w menu konta wybierz Pobierz wszystko; tam, pobierzesz CSV lub JSON. JSON zawiera też zamówienia. W panelu dostępny jest również ZIP z obrazami kodów i arkuszem linków.",
        },
        {
          q: "Co się dzieje, gdy zarchiwizuję kod?",
          a: "Archiwizacja tylko ukrywa kod na liście aktywnych. Kod działa dalej. Zarchiwizowane kody znajdziesz w sekcji Moje kody i możesz przywrócić je do aktywnych.",
        },
        {
          q: "Jak zgłosić szkodliwy kod QR?",
          a: "Użyj opcji Zgłoś kod QR w stopce i wpisz krótki link. Człowiek sprawdza każde zgłoszenie w ciągu 24 godzin. Kod uznany za niebezpieczny zostaje wstrzymany.",
        },
      ],
    },
  },
};
export default copy;
