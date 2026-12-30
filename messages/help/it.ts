const copy = {
  "ask": "Come possiamo aiutarti?",
  "search": "Cerca nell’aiuto",
  "searchExample": "Cerca, per esempio: stampa",
  "start": "Inizia da qui",
  "nothing": "Nessun risultato. Prova un’altra parola o scrivici.",
  "write": "Scrivici",
  "writeText": "Una persona risponde entro 2 giorni lavorativi",
  "next": "Leggi anche",
  "results": "Articoli trovati: {count}",
  title: "Centro assistenza",
  lead: "Trova istruzioni pratiche per creare, stampare e gestire i tuoi codici QR.",
  gettingStarted: "Per iniziare",
  design: "Design e stampa",
  organization: "Pacchetti e organizzazione",
  account: "Account e sicurezza",
  allGuides: "Tutte le guide",
  openTool: "Apri lo strumento",
  moreHelp: "Ti serve altro aiuto?",
  faq: "Domande frequenti",
  support: "Contatta l’assistenza",
  articles: {
    "make-page": {
      "title": "Creare una pagina per il tuo codice",
      "summary": "Mostra la tua attività dopo la scansione, senza un sito.",
      "steps": [
        "Quando crei un codice permanente, scegli \"Una pagina che creiamo per te\". Aggiungi nome, testo breve e immagine, poi paga o usa un credito.",
        "Apri il codice in I miei codici e scegli Modifica. Attiva ciò che ti serve, come pulsante principale, contatti e orari.",
        "Salva e scansiona il codice. Puoi cambiare la pagina quando vuoi, il codice stampato resta uguale."
      ]
    },
    "page-photo": {
      "title": "Usare la tua foto su una pagina",
      "summary": "Sostituisci il disegno con una foto del tuo locale o lavoro.",
      "steps": [
        "Apri la pagina nell’editor e scegli Immagine e colore, poi La tua foto.",
        "Scegli un JPG, PNG o WebP fino a 12 MB. Ritagliamo al centro, quindi tieni il soggetto in mezzo.",
        "Usa solo foto che puoi pubblicare. Luogo e ora salvati dal telefono nel file vengono rimossi prima dell’archiviazione."
      ]
    },
    "receive-requests": {
      "title": "Ricevere richieste da una pagina",
      "summary": "Attiva il modulo di contatto. Per Business e Agency.",
      "steps": [
        "Nell’editor attiva Modulo di contatto e scegli che cosa chiedere. Nome e telefono o email sono sempre richiesti.",
        "Controlla l’indirizzo in Invia le richieste a. Un indirizzo nuovo va prima confermato da chi lo riceve.",
        "Fai una prova dal telefono. Ogni richiesta arriva via email e resta in Richieste, dove puoi rispondere, segnarla come gestita o eliminarla."
      ]
    },
    "connect-crm": {
      "title": "Inviare le richieste al tuo CRM",
      "summary": "Inoltra ogni richiesta con Zapier o Make. Per Business e Agency.",
      "steps": [
        "Crea un webhook in Make o Zapier e copia l’indirizzo. Zapier richiede un piano a pagamento, Make ne ha uno gratuito.",
        "Nel tuo account apri Connessioni, Un altro CRM, incolla l’indirizzo e salva. Sul telefono trovi Connessioni nella pagina Richieste.",
        "Invia una richiesta di prova, poi scegli il tuo CRM come passo successivo in Make o Zapier."
      ]
    },
    "booking-link": {
      "title": "Aggiungere un pulsante di prenotazione",
      "summary": "Apre Calendly, Booksy o un’altra pagina di prenotazione. Per Business e Agency.",
      "steps": [
        "Copia il link pubblico della tua pagina di prenotazione dal servizio che usi.",
        "Nell’editor attiva Pulsante di prenotazione, incolla il link e scegli il testo.",
        "Salva, scansiona il codice e tocca il pulsante. Le prenotazioni si fanno e restano nel tuo servizio, non da noi."
      ]
    },
    "page-after-plan": {
      "title": "Che cosa succede a una pagina quando finisce un piano",
      "summary": "La pagina resta. Si nascondono solo il modulo e la prenotazione.",
      "steps": [
        "Il codice stampato continua ad aprire la pagina, con nome, testo, pulsanti di contatto e orari. Puoi ancora modificarli.",
        "Il modulo e il pulsante di prenotazione spariscono e non arrivano nuove richieste. Ciò che hai inserito non va perso.",
        "Le richieste passate restano nel tuo account. Puoi leggerle, scaricarle ed eliminarle. Riattiva il piano e torna tutto."
      ]
    },
    "create-free": {
      title: "Creare un codice QR gratuito",
      summary: "Crea un codice statico senza account e senza pagare.",
      steps: [
        "Apri il generatore gratuito e scegli che cosa deve aprire il codice.",
        "Compila i campi richiesti. L’anteprima si aggiorna mentre scrivi.",
        "Prova il codice con il telefono e scegli PNG, SVG, PDF o Stampa. Un codice statico non si può modificare dopo la stampa.",
      ],
    },
    "create-permanent": {
      title: "Creare un codice QR permanente",
      summary: "Paga una volta sola per un codice che puoi modificare dopo la stampa.",
      steps: [
        "Apri il modulo del codice permanente e scegli il tipo di contenuto. Per un sito web inserisci un link HTTPS sicuro.",
        "Aggiungi un nome facoltativo e scegli un design. Leggi e accetta i termini e il consenso alla consegna immediata.",
        "Paga in modo sicuro o usa un credito, se ne hai. Scarica il codice finito, poi accedi con l’email dell’acquisto per gestirlo.",
      ],
    },
    "sign-in": {
      title: "Accedere al tuo account",
      summary: "Usa un link via email valido una sola volta al posto della password.",
      steps: [
        "Apri Accedi e inserisci l’indirizzo email con cui hai comprato i codici.",
        "Scegli Inviami il link di accesso e apri l’email su questo dispositivo. Se non arriva, controlla lo spam.",
        "Apri il link una sola volta, entro un’ora. Se è scaduto o già usato, richiedine un altro.",
      ],
    },
    "edit-destination": {
      title: "Cambiare il link di un codice stampato",
      summary: "Aggiorna la destinazione senza sostituire il codice QR stampato.",
      steps: [
        "Accedi e trova il codice permanente del sito in I miei codici.",
        "Apri il codice. Scegli Modifica, inserisci il nuovo indirizzo HTTPS e salva.",
        "Attendi circa un minuto, poi scansiona il codice stampato per verificare la nuova destinazione.",
      ],
    },
    "edit-content": {
      title: "Cambiare il contenuto ospitato di un codice QR",
      summary: "Aggiorna i dati di un codice permanente con contatto, testo o altro contenuto ospitato.",
      steps: [
        "In I miei codici trova il codice permanente con contenuto ospitato.",
        "Apri il codice. Scegli Cambia contenuto e modifica i campi mostrati per quel tipo di codice.",
        "Salva e prova il codice originale. L’immagine resta la stessa; chiunque lo scansioni vede il contenuto aggiornato.",
      ],
    },
    "style-qr-code": {
      title: "Personalizzare un codice QR",
      summary: "Cambia colori, forme, logo e cornice senza toccare la destinazione.",
      steps: [
        "Nel generatore scegli uno stile pronto oppure apri Altre impostazioni per le singole opzioni.",
        "Tieni il codice scuro su sfondo chiaro. Aggiungi un logo o una cornice solo se l’anteprima resta leggibile.",
        "Per un codice permanente già esistente, aprilo in I miei codici, scegli Design, modifica e salva il design, poi scarica la nuova immagine.",
      ],
    },
    "download-qr-code": {
      title: "Scaricare le immagini di un codice QR",
      summary: "Scegli il formato di immagine o documento adatto al tuo uso.",
      steps: [
        "Compila il modulo del generatore oppure apri un codice acquistato in I miei codici.",
        "Scegli Scarica PNG per un’immagine o SVG per una grafica ridimensionabile.",
        "Per PDF e Stampa, apri PDF e stampa in un codice acquistato. Il PDF mantiene solo i colori; per forme, logo e cornice usa SVG o Stampa.",
      ],
    },
    "print-qr-code": {
      title: "Stampare un codice QR",
      summary: "Prepara un codice QR per un manifesto, un cartoncino da tavolo o un foglio di adesivi.",
      steps: [
        "Nel generatore gratuito, o dopo aver aperto un codice e PDF e stampa in I miei codici, scegli il formato di stampa (A4, A5, biglietto da visita o adesivi), poi PDF o Stampa.",
        "Per un tuo progetto di stampa, scarica l’SVG o il PNG e inseriscilo lì.",
        "Lascia il margine vuoto intorno al codice, stampa una prova nella dimensione prevista e scansionala prima di produrre le copie.",
      ],
    },
    "test-qr-code": {
      title: "Provare un codice QR",
      summary: "Verifica la leggibilità con un telefono vero prima di stampare.",
      steps: [
        "Completa il codice e guarda l’anteprima e gli avvisi su contrasto o leggibilità.",
        "Inquadra l’anteprima sullo schermo con la fotocamera del telefono e verifica il link o il contenuto.",
        "Stampa una prova nella dimensione prevista e controllala con la luce abituale. Se non si legge, ingrandisci il codice, usa colori più scuri o togli gli effetti decorativi.",
      ],
    },
    "buy-pack": {
      title: "Comprare un pacchetto di codici",
      summary: "Aggiungi al tuo account crediti per codici permanenti con un solo pagamento.",
      steps: [
        "Apri Pacchetti e scegli il pacchetto da 10 o da 50 codici.",
        "Leggi il prezzo e i termini, accetta il consenso alla consegna immediata e premi il pulsante di acquisto.",
        "Completa il pagamento. Accedi con l’email usata per pagare per vedere i crediti in I miei codici. Non scadono.",
      ],
    },
    "use-credits": {
      title: "Creare un codice con i crediti",
      summary: "Usa un credito invece di pagare un altro codice.",
      steps: [
        "Accedi con l’email a cui sono collegati i crediti disponibili.",
        "In I miei codici scegli Nuovo codice, poi Un codice, e compila i campi.",
        "Scegli Usa 1 credito al posto del pulsante di pagamento. Scarica il codice finito e gestiscilo in I miei codici.",
      ],
    },
    "bulk-csv": {
      title: "Creare codici in serie da un CSV",
      summary: "Crea più codici permanenti per siti web con i crediti dell’account.",
      steps: [
        "Accedi e scegli Nuovo codice, poi Molti codici insieme in I miei codici.",
        "Carica un CSV con una colonna url o link e una colonna name facoltativa, fino a 1000 righe, oppure incolla un link per riga. Ogni link deve essere HTTPS.",
        "Controlla l’elenco verificato, correggi le righe segnalate e crea i codici con un credito per riga. Scegli Scarica tutto per ottenere lo ZIP con le immagini SVG e PNG, il foglio dei link e un report PDF.",
      ],
    },
    "find-codes": {
      title: "Trovare un codice nel pannello",
      summary: "Cerca e filtra rapidamente i codici permanenti, anche quelli archiviati.",
      steps: [
        "Accedi e apri I miei codici. Sul telefono tocca l’icona di ricerca.",
        "Inserisci un nome, un codice breve o una destinazione nel campo di ricerca. I risultati si aggiornano mentre scrivi.",
        "Filtra per cartella, tag o stato; scegli Cancella per tornare all’elenco completo. Se serve, espandi Archiviati.",
      ],
    },
    "organize-codes": {
      title: "Organizzare i codici con cartelle e tag",
      summary: "Raggruppa i codici senza toccare i link stampati.",
      steps: [
        "Apri I miei codici, poi il pulsante rotondo dell’account e Cartelle e tag.",
        "Scegli una nuova cartella o un nuovo tag. Apri un’etichetta per rinominarla o eliminarla.",
        "Apri il codice, il menu con tre puntini e la voce cartella e tag. Seleziona al massimo una cartella e i tag desiderati, poi salva. Eliminare un’etichetta non elimina i codici.",
      ],
    },
    "archive-code": {
      title: "Archiviare o ripristinare un codice",
      summary: "Nascondi un codice dall’elenco degli attivi senza fermarlo.",
      steps: [
        "Apri il codice in I miei codici e scegli Archivia nel menu con tre puntini.",
        "Il codice continua a reindirizzare. Lo trovi nella sezione Archiviati o con il filtro di stato Archiviati.",
        "Scegli Riporta tra gli attivi dal menu con tre puntini per rimetterlo nell’elenco attivo.",
      ],
    },
    "export-data": {
      title: "Esportare i tuoi codici e dati",
      summary: "Conserva una tua copia di link brevi, destinazioni e ordini.",
      steps: [
        "Accedi e apri il menu rotondo dell’account in I miei codici, poi Scarica tutto.",
        "Scegli Codici, CSV per un foglio di calcolo o Codici e ordini, JSON per codici e ordini.",
        "Scegli il file ZIP con tutte le immagini se vuoi anche le immagini e il foglio dei link.",
      ],
    },
    receipts: {
      title: "Ottenere una ricevuta o una fattura con IVA",
      summary: "Trova e stampa la ricevuta di un acquisto.",
      steps: [
        "Al momento del pagamento aggiungi, se serve, azienda e partita IVA.",
        "Accedi con l’indirizzo usato per il pagamento e scegli le ricevute nel menu rotondo dell’account.",
        "Apri l’acquisto corrispondente e scegli Salva come PDF. Per un acquisto venduto da Link, apri la fattura di Link.",
      ],
    },
    "scan-statistics": {
      title: "Vedere o disattivare le statistiche di scansione",
      summary: "Guarda le scansioni giornaliere o disattiva il conteggio per un codice.",
      steps: [
        "In I miei codici apri un codice permanente e scegli le statistiche delle scansioni.",
        "Scegli il periodo e guarda i conteggi per giorno, Paese, dispositivo e sistema. I giorni sono in UTC.",
        "Apri il menu con tre puntini e scegli Non contare più le scansioni; conferma per smettere di contare le nuove scansioni senza fermare il codice. Scegli Conta di nuovo le scansioni per riprendere. Gestisci le email settimanali nello stesso menu.",
      ],
    },
    "manage-subscription": {
      title: "Gestire o disdire un abbonamento",
      summary: "Cambia il piano Business o Agency senza perdere i tuoi codici.",
      steps: [
        "Accedi e apri il menu rotondo dell’account in I miei codici per trovare il tuo piano.",
        "Scegli il tuo piano in questo menu per aprirlo. Lì puoi cambiare piano o carta, oppure disdire e confermare.",
        "Se disdici, gli strumenti del piano restano disponibili fino alla fine del periodo pagato. I tuoi codici e i crediti non usati restano tuoi.",
      ],
    },
    "report-abuse": {
      title: "Segnalare un codice QR non sicuro",
      summary: "Scrivici se uno dei nostri codici porta a contenuti dannosi.",
      steps: [
        "Apri Segnala un codice QR a piè di pagina. Inserisci il link breve stampato sotto il codice.",
        "Scegli il motivo e, se vuoi, descrivi che cosa è successo e lascia un’email per ricevere una risposta.",
        "Scegli Invia segnalazione. Una persona esamina le segnalazioni entro 24 ore. Se hai inserito le tue credenziali nel sito dannoso, cambia la password; se hai inserito dati di pagamento, contatta la tua banca.",
      ],
    },
  },
};
export default copy;
