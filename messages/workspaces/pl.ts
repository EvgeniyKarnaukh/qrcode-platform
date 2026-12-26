const pl = {
  inviteScreen: {
    "title": "Dołącz do zespołu",
    "leadAdmin": "{inviter} zaprasza Cię do pracy nad swoimi kodami QR jako administrator.",
    "leadEditor": "{inviter} zaprasza Cię do edytowania swoich kodów QR.",
    "leadViewer": "{inviter} zaprasza Cię do przeglądania swoich kodów QR i skanów.",
    "join": "Dołącz",
    "joinAs": "Dołączasz jako {email}",
    "signIn": "Zaloguj się, aby dołączyć",
    "joined": "Jesteś w zespole."
  },
  transferScreen: {
    "title": "Ten kod może być Twój",
    "lead": "{sender} przekazuje Ci „{name}”. Ty decydujesz, co otwiera, a kod działa na zawsze.",
    "signIn": "Zaloguj się, aby przyjąć"
  },
  linkScreen: {
    "expired": "Ten link już nie działa"
  },

  roles: { owner: "Właściciel", admin: "Administrator", editor: "Edytor", viewer: "Obserwator" },
  errors: {
    signedOut: "Sesja wygasła. Zaloguj się ponownie.",
    notAllowed: "Twoja rola na tym koncie na to nie pozwala.",
    noTeamPlan: "Zespoły są częścią planów Business i Agency.",
    noClientPlan: "Przestrzenie klientów są częścią planu Agency.",
    seatsFull: "Wszystkie miejsca w twoim planie są zajęte. Najpierw usuń członka zespołu lub otwarte zaproszenie.",
    clientsFull: "Wszystkie przestrzenie klientów w twoim planie są zajęte. Najpierw zarchiwizuj klienta.",
    badEmail: "Wpisz prawidłowy adres e-mail.",
    badName: "Wpisz nazwę o długości od 1 do 80 znaków.",
    badRole: "Wybierz rolę.",
    selfInvite: "To twój własny adres e-mail.",
    alreadyMember: "Ta osoba jest już w zespole.",
    notFound: "Nie udało się tego znaleźć.",
    codeNotTransferable: "Przekazać można tylko działający kod z tego konta.",
    failed: "Coś poszło nie tak. Spróbuj ponownie.",
  },
  invite: {
    metaTitle: "Dołącz do zespołu | Lifetime QR Code",
    wrongEmail: "To zaproszenie jest dla {email}, ale zalogowano cię jako {current}. Wyloguj się i zaloguj adresem {email}.",
    invalid: "Ten link z zaproszeniem jest już nieważny. Poproś o nowy.",
    seatsFull: "Wszystkie miejsca w tym zespole są teraz zajęte. Poproś osobę zapraszającą o zwolnienie miejsca.",
  },
  transfer: {
    metaTitle: "Odbierz kod QR | Lifetime QR Code",
    note: "Wydrukowane kopie działają w trakcie przekazania i po nim. Dla osób skanujących nic się nie zmienia.",
    accept: "Przyjmij kod",
    accepted: "Kod jest teraz na twoim koncie.",
    wrongEmail: "Ten kod jest dla {email}, ale zalogowano cię jako {current}. Wyloguj się i zaloguj adresem {email}.",
    invalid: "Ten link do przekazania jest już nieważny. Poproś nadawcę o nowy.",
  },
  emails: {
    inviteSubject: "{inviter} zaprasza cię do zespołu w Lifetime QR Code",
    invitePreheader: "Przyjmij w ciągu 7 dni, aby pracować nad kodami QR zespołu.",
    inviteHeading: "Zaproszenie do zespołu",
    inviteIntro: "{inviter} zaprasza cię do pracy nad swoimi kodami QR w Lifetime QR Code. Rola: {role}.",
    inviteCta: "Przyjmij zaproszenie",
    inviteExpiry: "Link działa przez 7 dni. Aby zaakceptować, zaloguj się tym adresem e-mail ({email}).",
    transferSubject: "{sender} przekazuje ci kod QR",
    transferPreheader: "Przyjmij w ciągu 14 dni, a kod będzie twój na zawsze.",
    transferHeading: "Stały kod QR dla ciebie",
    transferIntro: "{sender} chce przekazać ci kod {shortLink}. Po przyjęciu trafi na twoje konto i będzie można zmieniać, dokąd prowadzi.",
    transferCta: "Przyjmij kod",
    transferExpiry: "Link działa przez 14 dni. Aby zaakceptować, zaloguj się tym adresem e-mail ({email}). Wydrukowane kopie działają dalej.",
    ignore: "Nie spodziewasz się tej wiadomości? Możesz ją zignorować.",
  },
};
export default pl;
