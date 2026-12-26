const it = {
  packDone: {
    "title": {
      "one": "{count} codice è tuo",
      "other": "{count} codici sono tuoi"
    },
    "text": "Usali ora o più avanti. Non scadono mai.",
    "oneByOne": "Uno alla volta"
  },

  meta: {
    title: "Pacchetti di codici QR: 10 a {price10}, 50 a {price50} | {brand}",
    description:
      "Acquista codici QR dinamici permanenti in pacchetti e creali uno per uno, da un elenco o CSV. Un pagamento, senza abbonamento né rinnovo.",
    doneTitle: "Il tuo pacchetto di codici | {brand}",
    bulkTitle: "Crea codici in serie | {brand}",
  },
  nav: { oneCode: "Un codice", myCodes: "I miei codici", buyPack: "Compra un pacchetto" },

  packs: {
    title: "Più codici, prezzo più basso per codice",
    lead: "Un pacchetto aggiunge crediti al tuo account. Ogni credito crea un codice QR permanente, quando ti serve: uno alla volta, da un elenco incollato o da un file CSV. I crediti non scadono.",
    canceled: "Pagamento annullato, non è stato addebitato nulla.",
    balance: { one: "Ti resta {count} credito.", other: "Ti restano {count} crediti." },
    makeNow: "Crea subito i codici",
    save: "Risparmi il {percent}%",
    once: "una volta sola, IVA inclusa",
    perCode: "{perCode} per codice invece di {single}.",
    pack_10: { title: "10 codici permanenti", fit: "Tavoli, camere, un piccolo negozio o qualche annuncio." },
    pack_50: { title: "50 codici permanenti", fit: "Locali, agenzie immobiliari, prodotti, eventi." },
    buy: "Compra {count} codici",
    opening: "Apertura del pagamento sicuro…",
    consent: "Voglio creare subito i codici. Accetto che il mio diritto di recesso di 14 giorni termini per ogni codice quando lo creo.",
    accept: "Pagando accetti i {terms} e la {refund}.",
    terms: "Termini",
    refund: "politica di rimborso",
    errors: {
      "bad-sku": "Scegli un pacchetto.",
      consent: "Spunta la casella per confermare. Ci serve il tuo consenso per consegnare subito i codici.",
      "checkout-failed": "Non siamo riusciti ad aprire la pagina di pagamento. Riprova tra un minuto.",
    },
    promise: "Un codice pagato continua a funzionare anche se smetti di pagarci. Solo abuso, rimborso integrale o contestazione del pagamento possono fermarlo, come spiegato nelle nostre condizioni.",
    points: [
      "Cambia il link di qualsiasi codice dopo la stampa, tutte le volte che vuoi",
      "Crea tanti codici insieme e scaricali in un unico ZIP di file SVG pronti per la stampa",
      "Nessun abbonamento, nessun rinnovo, nessuna scadenza, né per i codici né per i crediti",
    ],
  },

  done: {
    confirming: "Conferma del pagamento…",
    processingTitle: "Pagamento in elaborazione",
    processingBody: "La tua banca sta ancora confermando il pagamento. I crediti compariranno sul tuo account appena il pagamento sarà confermato.",
    checkAgain: "Controlla di nuovo",
    notFoundTitle: "Non abbiamo trovato questo pagamento",
    notFoundBody: "Se hai pagato, i tuoi crediti sono al sicuro. Accedi con l’email usata per il pagamento per vederli.",
    signIn: "Accedi",
    balance: { one: "Ora hai {count} credito.", other: "Ora hai {count} crediti." },
    makeCodes: "Crea i miei codici",
    otherEmail: "I crediti sono su {email}. Accedi con quell’email per usarli. Inviamo un link valido una sola volta, senza password.",
    signInAndMake: "Accedi e crea i miei codici",
  },

  bulk: {
    title: "Crea codici in serie",
    loading: "Caricamento dei crediti…",
    noCredits: "Non hai più crediti. {link} per creare codici in serie.",
    buyLink: "Compra 10 o 50 codici",
    form: {
      listLabel: "Link, uno per riga",
      placeholder: "https://yourcafe.com/menu\nTavolo 2, https://yourcafe.com/table-2",
      making: "Creazione dei codici…",
      rowProblem: "Riga {line}: “{value}”. {problem}",
      rowProblemEmpty: "Riga {line}: {problem}",
      errors: {
        "signed-out": "La sessione è terminata. Accedi di nuovo.",
        "file-too-big": "Questo file è troppo grande. Carica al massimo 1000 righe.",
        failed: "Non siamo riusciti a creare i codici. Non è stato scalato alcun credito. Riprova.",
        empty: "Aggiungi almeno un link, uno per riga, o carica un file CSV.",
        "too-many-rows": "Sono più di 1000 codici. Dividi l’elenco e creali in più parti.",
        "no-link-column": "Non abbiamo trovato una colonna con i link. Chiamala url o link, oppure metti un link per riga.",
        "not-enough-credits": "Per questo elenco servono {needed} crediti e ne hai {balance}. Compra un pacchetto o accorcia l’elenco.",
        "invalid-rows": { one: "{count} riga è da correggere. Non è stato ancora creato alcun codice.", other: "{count} righe sono da correggere. Non è stato ancora creato alcun codice." },
      },
      destination: {
        empty: "Inserisci il link che questo codice deve aprire.",
        "too-long": "Questo link è troppo lungo. Usa un indirizzo più breve.",
        "control-characters": "Il link contiene caratteri nascosti. Incollalo di nuovo o scrivilo a mano.",
        "not-http": "Usa un indirizzo web che inizi con https://",
        "not-https": "Usa un indirizzo sicuro che inizi con https://. I codici permanenti aprono solo siti cifrati, per proteggere chi li scansiona.",
        credentials: "Rimuovi il nome e la @ prima dell’indirizzo. Link di questo tipo servono a imitare siti affidabili.",
        "incomplete-host": "Inserisci l’indirizzo completo, ad esempio https://yourcafe.com",
        invalid: "Non sembra un indirizzo web. Prova con https://yourcafe.com",
        unsafe: "Google segnala questa pagina come pericolosa (phishing o malware), quindi un codice non può aprirla.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Hai {count} credito dal tuo pacchetto.", other: "Hai {count} crediti dal tuo pacchetto." },
    makeCodes: "Crea codici",
    makeMany: "Crea in serie",
    downloadAll: "Scarica tutto in ZIP",
    packsLink: "Pacchetti da 10 e da 50",
    createMore: "Te ne servono di più? {link}",
    createMoreLink: "10 codici a {price10}, 50 a {price50}",
    useCredit: { one: "Usa 1 credito (te ne resta {count})", other: "Usa 1 credito (te ne restano {count})" },
    making: "Creazione del codice…",
    errors: {
      "signed-out": "La sessione è terminata. Accedi di nuovo per usare i tuoi crediti.",
      "no-credits": "Non hai più crediti. Paga questo codice o compra un pacchetto.",
      unsafe:
        "Google segnala questa pagina come pericolosa (phishing o malware), quindi un codice non può aprirla. Se il sito è tuo, verificalo in Google Search Console e poi riprova.",
      failed: "Non siamo riusciti a creare il codice. Non è stato scalato alcun credito. Riprova.",
    },
    packPaidTitle: "Il tuo pacchetto è pagato",
    packPaidBody: "{count} crediti per codici sono su {email}.",
  },
};
export default it;
