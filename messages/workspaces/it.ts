const it = {
  inviteScreen: {
    "title": "Entra nel team",
    "leadAdmin": "{inviter} ti invita a lavorare sui suoi codici QR come amministratore.",
    "leadEditor": "{inviter} ti invita a modificare i suoi codici QR.",
    "leadViewer": "{inviter} ti invita a vedere i suoi codici QR e le scansioni.",
    "join": "Entra",
    "joinAs": "Entri come {email}",
    "signIn": "Accedi per entrare",
    "joined": "Fai parte del team."
  },
  transferScreen: {
    "title": "Questo codice può essere tuo",
    "lead": "{sender} ti cede «{name}». Decidi tu che cosa apre, e funziona per sempre.",
    "signIn": "Accedi per accettare"
  },
  linkScreen: {
    "expired": "Questo link non funziona più"
  },

  roles: { owner: "Titolare", admin: "Amministratore", editor: "Editor", viewer: "Lettore" },
  errors: {
    signedOut: "La sessione è terminata. Accedi di nuovo.",
    notAllowed: "Il tuo ruolo in questo account non lo consente.",
    noTeamPlan: "I team fanno parte dei piani Business e Agency.",
    noClientPlan: "Gli spazi cliente fanno parte del piano Agency.",
    seatsFull: "Tutti i posti del tuo piano sono occupati. Rimuovi prima un membro o un invito in sospeso.",
    clientsFull: "Tutti gli spazi cliente del tuo piano sono in uso. Archivia prima un cliente.",
    badEmail: "Inserisci un indirizzo email valido.",
    badName: "Inserisci un nome da 1 a 80 caratteri.",
    badRole: "Scegli un ruolo.",
    selfInvite: "Questo è il tuo indirizzo email.",
    alreadyMember: "Questa persona fa già parte del team.",
    notFound: "Non abbiamo trovato questo elemento.",
    codeNotTransferable: "Si può trasferire solo un codice funzionante di questo account.",
    failed: "Qualcosa non ha funzionato. Riprova.",
  },
  invite: {
    metaTitle: "Entra in un team | Lifetime QR Code",
    wrongEmail: "Questo invito è per {email}, ma hai effettuato l’accesso come {current}. Esci e accedi con {email}.",
    invalid: "Questo link di invito non è più valido. Chiedine uno nuovo.",
    seatsFull: "Al momento tutti i posti di questo team sono occupati. Chiedi a chi ti ha invitato di liberarne uno.",
  },
  transfer: {
    metaTitle: "Ricevi un codice QR | Lifetime QR Code",
    note: "Le copie stampate continuano a funzionare durante e dopo il trasferimento. Per chi le scansiona non cambia nulla.",
    accept: "Accetta il codice",
    accepted: "Il codice è ora nel tuo account.",
    wrongEmail: "Questo codice è offerto a {email}, ma hai effettuato l’accesso come {current}. Esci e accedi con {email}.",
    invalid: "Questo link di trasferimento non è più valido. Chiedine uno nuovo a chi te l’ha inviato.",
  },
  emails: {
    inviteSubject: "{inviter} ti invita nel suo team su Lifetime QR Code",
    invitePreheader: "Accetta entro 7 giorni per lavorare sui suoi codici QR.",
    inviteHeading: "Hai ricevuto un invito a un team",
    inviteIntro: "{inviter} ti invita a lavorare sui propri codici QR su Lifetime QR Code con il ruolo di {role}.",
    inviteCta: "Accetta l’invito",
    inviteExpiry: "Il link funziona per 7 giorni. Per accettare, accedi con questo indirizzo email ({email}).",
    transferSubject: "{sender} ti sta cedendo un codice QR",
    transferPreheader: "Accetta entro 14 giorni e il codice è tuo per sempre.",
    transferHeading: "Un codice QR permanente per te",
    transferIntro: "{sender} vuole cederti il codice {shortLink}. Una volta accettato, passa al tuo account e puoi cambiare la destinazione.",
    transferCta: "Accetta il codice",
    transferExpiry: "Il link funziona per 14 giorni. Per accettare, accedi con questo indirizzo email ({email}). Le copie stampate continuano a funzionare.",
    ignore: "Non te l’aspettavi? Puoi ignorare questa email.",
  },
};
export default it;
