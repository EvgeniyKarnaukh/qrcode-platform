const it = {
  website: {
    label: "Il tuo sito web",
    hint: "Solo il dominio. Il link si aprirà su questo sito.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Numero del prodotto (GTIN)",
    hint: "Le 8, 12, 13 o 14 cifre sotto il codice a barre",
    placeholder: "9520123456788",
  },
  more: "Lotto, numero di serie, data di scadenza (facoltativo)",
  moreHint: "In questo caso ogni lotto o articolo ha bisogno di un codice proprio. Lascia vuoto per usare un solo codice per tutto il prodotto.",
  batch: { label: "Numero di lotto", placeholder: "ABC123" },
  serial: { label: "Numero di serie", placeholder: "00042" },
  expiry: { label: "Data di scadenza" },
  issues: {
    "gtin-length": "Un numero di prodotto ha 8, 12, 13 o 14 cifre. Copialo da sotto il codice a barre.",
    "gtin-check-digit": "L’ultima cifra non corrisponde alle altre. Controlla se c’è un errore di battitura.",
    "gtin-restricted": "Questo numero è per uso interno di un negozio o di un’azienda, oppure per i buoni sconto. Usa il numero che GS1 ti ha assegnato per questo prodotto.",
    "website-not-domain": "Scrivi solo il dominio, senza una pagina dopo, per esempio yourbrand.com",
    "batch-invalid": "Fino a 20 caratteri: lettere senza accenti, cifre e segni comuni. Senza spazi.",
    "serial-invalid": "Fino a 20 caratteri: lettere senza accenti, cifre e segni comuni. Senza spazi.",
    "expiry-invalid": "Scegli una data valida.",
  },
  resultLabel: "Link contenuto nel codice",
  openLink: "Apri questo link per provarlo",
  serverNote: {
    title: "Prima di stampare: questo link deve aprirsi sul tuo sito",
    text: "Il tuo sito deve mostrare una pagina a questo indirizzo, oppure reindirizzare alla pagina del prodotto. Chiedi a chi gestisce il sito di configurarlo, poi prova il link.",
  },
};

export default it;
