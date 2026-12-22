const it = {
  metaTitle: "Segnala un codice QR | Lifetime QR Code",
  metaDescription:
    "Hai scansionato un codice QR che porta a una pagina falsa o pericolosa? Scrivici. Controlliamo ogni segnalazione entro 24 ore.",
  title: "Segnala un codice QR",
  lead: "Un nostro codice ha aperto una falsa pagina di accesso, una truffa o un download inatteso? Scrivici. Una persona controlla ogni segnalazione entro 24 ore e, se la pagina è pericolosa, mettiamo subito in pausa il codice.",
  safetyTip: "Se hai inserito una password o un numero di carta in quella pagina, cambia la password e chiama subito la tua banca.",
  form: {
    codeLabel: "Link stampato sotto il codice",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "È stampato sotto il codice QR. Lo vedi anche inquadrando il codice con la fotocamera.",
    categoryLabel: "Qual è il problema",
    categories: {
      phishing: "Falsa pagina di accesso o di pagamento (phishing)",
      malware: "Scarica qualcosa di dannoso",
      scam: "Truffa o frode",
      illegal: "Contenuto illegale",
      other: "Altro",
    },
    detailsLabel: "Cosa è successo (facoltativo)",
    detailsPlaceholder: "Dove hai trovato il codice e che cosa chiedeva la pagina.",
    emailLabel: "La tua email (facoltativa)",
    emailHelp: "Solo se vuoi sapere che cosa abbiamo deciso. Non la usiamo per altro.",
    submit: "Invia segnalazione",
    sending: "Invio…",
    doneTitle: "Grazie. Abbiamo ricevuto la tua segnalazione.",
    doneText: "Una persona la controllerà entro 24 ore.",
    donePaused: "Google conferma che la pagina è pericolosa, quindi abbiamo già messo in pausa questo codice.",
    another: "Segnala un altro codice",
    errors: {
      "code-missing": "Inserisci il link stampato sotto il codice.",
      "code-invalid": "Non sembra uno dei nostri link. Un nostro link è fatto così: ltqr.net/AB3DEF7.",
      category: "Scegli qual è il problema.",
      "details-too-long": "Resta sotto i 2.000 caratteri.",
      "email-invalid": "Controlla l’indirizzo email o lascia il campo vuoto.",
      "unknown-code":
        "Non abbiamo trovato questo codice. Controlla le lettere sotto il codice. I codici di altri servizi vanno segnalati a quel servizio.",
      "rate-limited": "Troppe segnalazioni dalla tua rete nell’ultima ora. Riprova più tardi.",
      server: "Qualcosa non ha funzionato da parte nostra. Riprova tra un minuto.",
    },
  },
  footerLink: "Segnala un codice QR",
};
export default it;
