const pl = {
  metaTitle: "Zgłoś kod QR | Lifetime QR Code",
  metaDescription:
    "Zeskanowany kod QR prowadzi do fałszywej lub niebezpiecznej strony? Daj nam znać. Sprawdzamy każde zgłoszenie w ciągu 24 godzin.",
  title: "Zgłoś kod QR",
  lead: "Czy nasz kod otworzył fałszywe logowanie, oszustwo lub niespodziewane pobieranie? Daj nam znać. Człowiek sprawdza każde zgłoszenie w ciągu 24 godzin, a jeśli strona jest niebezpieczna, od razu wstrzymujemy kod.",
  safetyTip: "Jeśli na tej stronie podano hasło lub numer karty, zmień teraz hasło i zadzwoń do banku.",
  form: {
    codeLabel: "Link wydrukowany pod kodem",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "Znajdziesz go pod kodem QR. Zobaczysz go też po zeskanowaniu kodu aparatem.",
    categoryLabel: "Co jest nie tak",
    categories: {
      phishing: "Fałszywa strona logowania lub płatności (phishing)",
      malware: "Pobiera coś szkodliwego",
      scam: "Oszustwo lub wyłudzenie",
      illegal: "Nielegalne treści",
      other: "Coś innego",
    },
    detailsLabel: "Co się stało (opcjonalnie)",
    detailsPlaceholder: "Gdzie jest ten kod i o co prosiła strona.",
    emailLabel: "Twój e-mail (opcjonalnie)",
    emailHelp: "Tylko jeśli chcesz poznać naszą decyzję. Nie użyjemy go do niczego innego.",
    submit: "Wyślij zgłoszenie",
    sending: "Wysyłanie…",
    doneTitle: "Dziękujemy. Mamy twoje zgłoszenie.",
    doneText: "Człowiek sprawdzi je w ciągu 24 godzin.",
    donePaused: "Google potwierdza, że strona jest niebezpieczna, więc ten kod jest już wstrzymany.",
    another: "Zgłoś kolejny kod",
    errors: {
      "code-missing": "Wpisz link wydrukowany pod kodem.",
      "code-invalid": "To nie wygląda na nasz link. Nasze linki wyglądają jak ltqr.net/AB3DEF7.",
      category: "Wybierz, co jest nie tak.",
      "details-too-long": "Zmieść opis w 2000 znaków.",
      "email-invalid": "Sprawdź adres e-mail lub zostaw to pole puste.",
      "unknown-code":
        "Nie udało się znaleźć tego kodu. Sprawdź litery pod kodem. Kody z innych usług zgłasza się w tych usługach.",
      "rate-limited": "Zbyt wiele zgłoszeń z twojej sieci w ciągu ostatniej godziny. Spróbuj ponownie później.",
      server: "Coś poszło nie tak po naszej stronie. Spróbuj ponownie za minutę.",
    },
  },
  footerLink: "Zgłoś kod QR",
};
export default pl;
