const it = {
  promiseTitle: "Il tuo codice QR non smetterà mai di funzionare. Anche se smetti di pagarci.",
  promiseText:
    "Altri generatori disattivano i codici quando finisce l’abbonamento, dopo che il menu o la scatola sono già stati stampati. Noi no. Un codice pagato si ferma solo se viene usato per una frode oppure se il pagamento viene rimborsato o contestato.",
  rulesTitle: "10 regole che ci impegniamo a rispettare",
  rulesLead:
    "Non esiste uno standard comune per chi offre codici QR, quindi abbiamo scritto il nostro. Ogni regola dice con onestà se è già in vigore.",
  readAll: "Leggi tutte le regole",
  seePrices: "Vedi i prezzi: paghi una volta sola, da 29 €",
  status: { live: "In vigore", partly: "In vigore in parte", "with-plans": "Dal primo giorno dei piani", building: "In corso" },
  page: {
    metaTitle: "Le 10 regole per codici QR onesti | Lifetime QR Code",
    metaDescription:
      "Dieci regole pubbliche che seguiamo, ognuna con il suo stato reale: codici che non si spengono mai, nessuna prova nascosta, dati esportabili, assistenza umana.",
    eyebrow: "Il nostro codice di condotta, versione 1.0",
    title: "10 regole per codici QR onesti",
    lead: "Non esiste uno standard comune per chi offre codici QR. Così abbiamo scritto le nostre regole e le abbiamo rese pubbliche. Ogni regola dice con onestà se è già in vigore e che cosa manca ancora.",
    summary: "Oggi {live} regole su 10 sono pienamente in vigore.",
    updated: "Ultimo aggiornamento: {date}.",
    nowLabel: "Già in vigore",
    nextLabel: "Ancora da fare",
    whyTitle: "Perché le pubblichiamo",
    whyText:
      "Molti servizi di codici QR disattivano i codici quando finisce l’abbonamento, dopo che il menu o la scatola sono già stati stampati. Una regola che puoi verificare vale più di uno slogan. Quando tutte e 10 le regole saranno in vigore, le pubblicheremo come standard aperto che ogni azienda potrà firmare.",
    checkTitle: "Tienici d’occhio",
    checkText: "Se vedi che violiamo una regola, scrivici. Una persona legge ogni messaggio.",
    support: "Contatta l’assistenza",
    export: "Esporta i miei dati",
    navPricing: "Prezzi",
    navGenerator: "Generatore gratuito",
    navMyCodes: "I miei codici",
    continuity: {
      title: "Se un giorno chiudessimo: il nostro piano di passaggio",
      lead: "Vogliamo gestire questo servizio per decenni. Ma una promessa su codici stampati deve valere anche nel caso peggiore, quindi ecco che cosa faremo, in quest’ordine.",
      steps: [
        "Avvisiamo tutti i clienti via email e su questo sito almeno 12 mesi prima di fermarci. Per tutto quel periodo ogni codice pagato continua a reindirizzare al suo ultimo link.",
        "Puoi scaricare in qualsiasi momento tutti i codici e i relativi link in CSV o JSON, così hai sempre una copia completa.",
        "I link brevi funzionano su un dominio dedicato, ltqr.net, e sulla rete di Cloudflare, separati da questo sito e dal suo database. I codici con link continuano a reindirizzare anche quando questo sito non è raggiungibile; i codici che aprono una pagina ospitata (un biglietto da visita, i dati del Wi-Fi, un testo) hanno ancora bisogno di questo sito.",
        "Affidiamo il dominio dei link brevi e l’elenco dei reindirizzamenti a un’azienda o a un’organizzazione che si impegna per iscritto a mantenere funzionanti tutti i codici pagati, e la indichiamo nel nostro avviso.",
        "Se nessuno subentra, lasciamo ogni codice pagato con link su un reindirizzamento fisso e prepagato al suo ultimo link finché il dominio è pagato, e trasformiamo ogni pagina ospitata in una pagina statica servita allo stesso modo.",
      ],
      status: "Ancora da fare: pagare in anticipo per 10 anni il dominio dei link brevi. Aggiorneremo questa pagina quando sarà fatto.",
    },
  },
  rules: {
    neverOff: {
      title: "Un codice stampato non si spegne mai",
      text: "Anche se smetti di pagare. Dopo la fine di un piano, il codice continua ad aprire il tuo ultimo link.",
      now: "È scritto nelle nostre regole e verificato a ogni modifica. Solo una frode, un rimborso o una contestazione del pagamento ferma un codice pagato.",
      next: "",
    },
    noHiddenTrials: {
      title: "Nessuna prova nascosta",
      text: "Vedi il prezzo prima di creare un codice. Niente diventa un piano a pagamento senza il tuo sì.",
      now: "Ogni prezzo è mostrato prima che tu crei un codice, e un codice permanente si paga una volta sola.",
      next: "",
    },
    renewalReminder: {
      title: "Un promemoria prima di ogni rinnovo",
      text: "Un’email prima di ogni addebito, anche per le aziende.",
      now: "I piani Business e Agency sono già in vendita. Un’email di promemoria parte alcuni giorni prima di ogni rinnovo, mensile o annuale.",
      next: "",
    },
    easyCancel: {
      title: "Disdici in due clic",
      text: "Nessuna telefonata, nessuna sfilza di offerte per trattenerti.",
      now: "In I miei codici, \"Gestisci o disdici\" apre la pagina di fatturazione, dove disdici in due clic. Nessuna telefonata, nessuna offerta per trattenerti, e i tuoi codici continuano a funzionare.",
      next: "",
    },
    yourCodes: {
      title: "I tuoi codici appartengono a te",
      text: "Usa il tuo dominio ed esporta tutti i codici e i link in CSV o JSON.",
      now: "Scarica tutti i codici, i link e gli ordini in CSV o JSON da I miei codici, in qualsiasi momento, gratis. Con Business e Agency i tuoi codici possono avere anche il tuo dominio. Continua a funzionare dopo la fine del piano, finché mantieni il dominio e il suo record DNS. L’indirizzo ltqr.net di ogni codice funziona sempre.",
      next: "",
    },
    outliveUs: {
      title: "I codici sopravvivono all’azienda",
      text: "Domini dei link brevi pagati con anni di anticipo e un piano scritto per cedere i reindirizzamenti se un giorno chiudessimo.",
      now: "I link brevi funzionano su un dominio e una rete dedicati, separati da questo sito, e il nostro piano di passaggio scritto è pubblicato qui sotto.",
      next: "Pagare in anticipo per 10 anni il dominio dei link brevi.",
    },
    phishing: {
      title: "Protezione dal phishing",
      text: "Link controllati con gli elenchi di siti dannosi e una risposta a ogni segnalazione entro 24 ore.",
      now: "Ogni link aperto da un codice viene controllato con l’elenco di siti dannosi di Google quando lo imposti e poi ogni giorno. I codici dinamici aprono solo link https, ogni pagina ospitata ha un link per le segnalazioni e una persona controlla ogni segnalazione entro 24 ore.",
      next: "",
    },
    minimalData: {
      title: "Il minimo di dati sulle scansioni",
      text: "Registriamo solo ora, Paese e dispositivo di una scansione. Nessun indirizzo IP, nessun cookie per chi scansiona.",
      now: "Una scansione ci invia solo l’ora, il Paese e il tipo di browser. Nessun indirizzo IP, nessun cookie per chi scansiona. Puoi disattivare il conteggio delle scansioni per qualsiasi codice.",
      next: "",
    },
    correctCodes: {
      title: "Codici tecnicamente corretti",
      text: "Creati secondo lo standard ISO/IEC 18004 con una forte correzione d’errore e un controllo del contrasto prima del download.",
      now: "I codici seguono la norma ISO/IEC 18004 con livello di correzione d’errore Q e margine bianco completo. Il generatore avvisa se il contrasto è debole e controlla che un codice personalizzato resti leggibile. Uno strumento gratuito crea codici GS1 Digital Link per i prodotti.",
      next: "",
    },
    humanSupport: {
      title: "Assistenza da parte di una persona",
      text: "Una persona vera risponde entro 2 giorni lavorativi.",
      now: "Scrivi all’assistenza e una persona risponde entro 2 giorni lavorativi.",
      next: "",
    },
  },
};

export default it;
