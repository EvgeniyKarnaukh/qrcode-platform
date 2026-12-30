const it = {
  breadcrumbHome: "Home",
  stepsHeading: "Come si fa",
  faqHeading: "Domande",
  typesHeading: "Tutti i tipi di codice QR gratuiti",
  usesHeading: "Codici QR per la tua attività",
  directoryIntro: "Ogni tipo è gratuito, senza registrazione e senza filigrana. Scarica PNG, SVG o un PDF pronto per la stampa.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Sito web / URL",
      title: "Generatore di codici QR per URL, gratis",
      description:
        "Trasforma gratis qualsiasi link in un codice QR. Senza registrazione, filigrana o scadenza. Scarica PNG, SVG o PDF e provalo prima di stampare.",
      h1: "Generatore gratuito di codici QR per URL",
      intro: "Incolla un link e ottieni un codice QR che lo apre. Gratis, senza account e senza scadenza.",
      steps: [
        "Incolla l’indirizzo web completo, a partire da https://",
        "Inquadra l’anteprima con la fotocamera del telefono e controlla che si apra la pagina giusta.",
        "Scarica PNG per gli schermi, SVG per i grafici o PDF per la stampa.",
      ],
      sections: [
        {
          heading: "Statico o permanente: scegli prima di stampare",
          paragraphs: [
            "Un codice URL gratuito salva il link dentro l’immagine. Funziona per sempre, anche senza di noi, ma non potrà mai portare altrove. Se la pagina si sposta, il codice non serve più.",
            "Un codice permanente contiene invece un nostro link breve. Puoi cambiarne la destinazione quando vuoi, vedere quante volte viene scansionato e nei nostri termini promettiamo che continua a funzionare anche se smetti di pagare.",
          ],
        },
        {
          heading: "Link più brevi, codici migliori",
          paragraphs: [
            "Ogni carattere aggiunge quadratini. Un link lungo con parametri di tracciamento crea un codice fitto, più difficile da leggere da lontano. Togli ciò che non serve prima di stampare, oppure usa un codice permanente: il suo link breve mantiene semplice l’immagine, qualunque sia la destinazione.",
          ],
        },
      ],
      faq: [
        {
          q: "Un codice QR gratuito per URL scade?",
          a: "No. Il link è scritto nell’immagine stessa, quindi da parte nostra non c’è nulla che possa scadere o essere disattivato.",
        },
        {
          q: "Posso cambiare il link dopo la stampa?",
          a: "Non con un codice gratuito. Se l’indirizzo potrebbe cambiare, scegli un codice permanente: puoi modificarlo in qualsiasi momento.",
        },
        {
          q: "Tracciate chi scansiona il mio codice gratuito?",
          a: "No. Un codice gratuito apre direttamente il tuo link, senza passare dai nostri server.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Codice QR per il Wi-Fi: ospiti connessi in un attimo",
      description:
        "Crea gratis un codice QR per il Wi-Fi: gli ospiti si connettono senza digitare la password. Per iPhone e Android. Senza registrazione, PDF per la stampa.",
      h1: "Generatore gratuito di codici QR per il Wi-Fi",
      intro: "Gli ospiti inquadrano il codice, toccano Connetti e sono online. Niente password lunghe da digitare.",
      steps: [
        "Scrivi il nome della rete esattamente come appare sul telefono, maiuscole comprese.",
        "Scegli il tipo di sicurezza (la maggior parte dei router usa WPA2 o WPA3) e inserisci la password.",
        "Scansiona l’anteprima per connetterti, poi stampala per il bancone, la camera o il frigorifero.",
      ],
      sections: [
        {
          heading: "Funziona su iPhone e Android",
          paragraphs: [
            "Il codice usa il formato Wi-Fi che le fotocamere di iPhone (da iOS 11) e Android leggono direttamente. Non serve alcuna app.",
            "La tua password è salvata solo nell’immagine. Noi non la vediamo mai: il codice viene creato nel tuo browser.",
          ],
        },
        {
          heading: "Hai cambiato password?",
          paragraphs: [
            "Un codice Wi-Fi contiene la password stessa, quindi se la cambi devi stamparne uno nuovo. Tieni la rete degli ospiti separata da quella di casse e telecamere.",
          ],
        },
      ],
      faq: [
        {
          q: "È sicuro mettere la password del Wi-Fi in un codice QR?",
          a: "Chiunque lo scansioni può connettersi, proprio come chi legge una password su un cartoncino. Per i codici esposti al pubblico usa una rete per gli ospiti.",
        },
        {
          q: "Perché il telefono non propone di connettersi?",
          a: "Controlla il nome della rete e il tipo di sicurezza. Maiuscole e minuscole contano e una password WPA deve avere almeno 8 caratteri.",
        },
        {
          q: "Funziona con le reti nascoste?",
          a: "Sì. Seleziona Rete nascosta, così i telefoni sanno di doverla cercare.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Contatto (vCard)",
      title: "Codice QR vCard per biglietti da visita, gratis",
      description:
        "Crea un codice vCard gratuito con i tuoi contatti. Un telefono compatibile propone di salvarli. Nessuna registrazione; PDF per la stampa.",
      h1: "Generatore gratuito di codici QR vCard",
      intro: "Un telefono compatibile propone di salvare i tuoi contatti dopo la scansione, senza riscriverli.",
      steps: [
        "Compila i dati che vuoi far salvare. Lascia vuoto il resto.",
        "Scansiona l’anteprima: il telefono dovrebbe proporre di creare un nuovo contatto.",
        "Scarica il PDF per biglietto da visita o l’SVG per la tipografia o il grafico.",
      ],
      sections: [
        {
          heading: "Meno campi, scansione più facile",
          paragraphs: [
            "Un codice vCard cresce con ogni campo. Nome, cellulare, email e sito web stanno comodamente su un biglietto da visita in 2 o 3 cm. Aggiungi l’azienda solo se aiuta le persone a trovarti.",
          ],
        },
        {
          heading: "I tuoi dati restano tuoi",
          paragraphs: [
            "Il biglietto viene creato nel tuo browser e salvato nell’immagine. Non ci viene inviato nulla e il codice continua a funzionare anche se questo sito scompare.",
          ],
        },
      ],
      faq: [
        {
          q: "Quali telefoni leggono un codice QR vCard?",
          a: "La fotocamera di iPhone e della maggior parte dei telefoni Android lo apre come nuovo contatto.",
        },
        {
          q: "Posso aggiornare il mio numero in seguito?",
          a: "Non in una vCard statica: devi stampare un nuovo codice. Se cambi spesso lavoro, collega invece un codice permanente a una pagina di profilo online.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "Codice QR WhatsApp: apri una chat con una scansione",
      description:
        "Codice QR WhatsApp gratuito che apre una chat con il tuo numero e un messaggio pronto. Per negozi, ristoranti e servizi. Senza registrazione né filigrana.",
      h1: "Generatore gratuito di codici QR per WhatsApp",
      intro: "I clienti scansionano e si ritrovano in una chat WhatsApp con te, con un messaggio già scritto.",
      steps: [
        "Inserisci il tuo numero WhatsApp con il prefisso internazionale, ad esempio +39 312 345 6789.",
        "Aggiungi un messaggio pronto, ad esempio: Ciao! Vorrei prenotare un tavolo.",
        "Scansiona per provarlo, poi stampalo sulla porta, sullo scontrino o sul sacchetto delle consegne.",
      ],
      sections: [
        {
          heading: "Inizia con un messaggio precompilato",
          paragraphs: [
            "Spesso non si sa come cominciare. Un breve messaggio pronto, come una richiesta di prenotazione o una domanda su un prodotto, avvia la conversazione. Chi scrive può comunque modificarlo prima di inviarlo.",
          ],
        },
        {
          heading: "Funziona con WhatsApp Business",
          paragraphs: [
            "Il codice usa il link wa.me di WhatsApp per account personali e Business. Provalo su un telefono con WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Perché dice che il numero non è su WhatsApp?",
          a: "Usa il numero internazionale completo, con il prefisso del Paese. Per un cellulare italiano, ad esempio, +39 312 e non solo 312.",
        },
        {
          q: "Posso cambiare il numero in seguito?",
          a: "Un codice gratuito non può cambiare. Se il numero potrebbe cambiare, usa un codice permanente che porta al link wa.me e modificalo quando serve.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Testo semplice",
      title: "Codice QR con testo: funziona offline, gratis",
      description:
        "Inserisci un testo in un codice QR gratuito: istruzioni, un codice porta, un numero di serie. Si legge senza internet. PNG, SVG e PDF.",
      h1: "Generatore gratuito di codici QR con testo",
      intro: "Brevi istruzioni, un codice o una nota che appare sul telefono senza bisogno di internet.",
      steps: [
        "Scrivi o incolla il testo. Meglio breve: sotto i 300 caratteri si legge facilmente.",
        "Scansiona l’anteprima per vedere esattamente ciò che leggeranno le persone.",
        "Scaricalo e stampalo dove serve l’informazione.",
      ],
      sections: [
        {
          heading: "Quando il testo semplice è la scelta giusta",
          paragraphs: [
            "Usa il testo nei luoghi senza segnale (seminterrati, navi, siti isolati), per numeri di serie ed etichette d’inventario, o per istruzioni che non devono mai dipendere da un sito web online.",
          ],
        },
        {
          heading: "Qualsiasi lingua, qualsiasi alfabeto",
          paragraphs: [
            "Il testo è salvato in UTF-8, quindi accenti, cirillico, greco e scritture asiatiche appaiono sui telefoni moderni esattamente come li hai scritti.",
          ],
        },
      ],
      faq: [
        {
          q: "Quanto testo entra in un codice QR?",
          a: "Fino a circa 2.300 byte con correzione M predefinita (meno con un logo; un carattere può occupare più byte). Prova il tuo codice. Per testi lunghi, usa un link a una pagina.",
        },
        {
          q: "Al telefono serve internet?",
          a: "No. Il testo è dentro l’immagine e appare subito.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "Email",
      title: "Codice QR per email con oggetto e messaggio",
      description:
        "Codice QR gratuito che apre una nuova email con indirizzo, oggetto e messaggio già compilati. Per opinioni, prenotazioni e assistenza. Senza registrazione.",
      h1: "Generatore gratuito di codici QR per email",
      intro: "Una scansione apre una nuova email indirizzata a te, con oggetto e messaggio già compilati.",
      steps: [
        "Inserisci l’indirizzo che deve ricevere le email.",
        "Aggiungi un oggetto per poterle ordinare, ad esempio Opinione tavolo 12.",
        "Scansiona per verificare che apra la tua app di posta, poi scarica e stampa.",
      ],
      sections: [
        {
          heading: "Usa l’oggetto per sapere da dove arriva",
          paragraphs: [
            "Crea un codice per ogni punto con un oggetto diverso: Opinione vetrina, Opinione scontrino. La tua casella di posta ti dirà quale punto funziona meglio, senza alcun tracciamento.",
          ],
        },
      ],
      faq: [
        {
          q: "Quale app di posta si apre?",
          a: "L’app di posta predefinita del telefono: Mail su iPhone, di solito Gmail su Android.",
        },
        {
          q: "L’email viene inviata automaticamente?",
          a: "No. La persona vede l’email già compilata e decide se inviarla.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Telefonata",
      title: "Codice QR per numero di telefono: chiama subito",
      description:
        "Codice QR gratuito che apre il tastierino con il tuo numero pronto da chiamare. Per insegne, furgoni, volantini e vetrine. Senza registrazione, PDF.",
      h1: "Generatore gratuito di codici QR per numeri di telefono",
      intro: "Si scansiona e il telefono è pronto a chiamarti. Niente da digitare, nessuna cifra sbagliata.",
      steps: [
        "Inserisci il numero con il prefisso internazionale, così funziona anche per chi viene dall’estero.",
        "Scansiona l’anteprima: dovrebbe aprirsi il tastierino con il tuo numero.",
        "Stampalo sul furgone, sull’insegna o sul volantino.",
      ],
      sections: [
        {
          heading: "Utile dove le persone vanno di fretta",
          paragraphs: [
            "Un codice telefonico precompila il numero inserito. La persona decide quando chiamare; verifica il numero prima della stampa.",
          ],
        },
      ],
      faq: [
        {
          q: "La chiamata parte subito?",
          a: "Su un telefono compatibile si apre il tastierino con il numero; la persona sceglie se chiamare.",
        },
        {
          q: "Posso usare un numero fisso?",
          a: "Sì. Va bene qualsiasi numero che si può comporre, cellulare o fisso.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "Generatore di codici QR per SMS, gratis",
      description:
        "Codice QR gratuito che apre un SMS con il tuo numero e il testo già scritto. Per iscrizioni, votazioni, parole chiave e assistenza. Senza registrazione.",
      h1: "Generatore gratuito di codici QR per SMS",
      intro: "Si scansiona e un SMS per te è pronto da inviare, con il testo già scritto.",
      steps: [
        "Inserisci il numero di telefono o il numero breve che riceve i messaggi.",
        "Aggiungi il messaggio, ad esempio una parola chiave come ISCRIVIMI.",
        "Scansiona per provarlo sul telefono, poi stampa.",
      ],
      sections: [
        {
          heading: "Parole chiave senza errori",
          paragraphs: [
            "Un codice può precompilare la parola chiave esatta, così la persona non deve digitarla.",
          ],
        },
      ],
      faq: [
        {
          q: "Il messaggio viene inviato automaticamente?",
          a: "No. Si apre l’app dei messaggi con tutto già compilato ed è la persona a premere Invia.",
        },
        {
          q: "Alla persona costa qualcosa?",
          a: "Si applica la sua normale tariffa per gli SMS, come se lo scrivesse a mano.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Posizione",
      title: "Codice QR per posizione: apri un punto sulla mappa",
      description:
        "Codice QR gratuito che apre un punto esatto sulla mappa a partire dalle coordinate. Per ingressi, parcheggi, eventi e consegne. Per iPhone e Android.",
      h1: "Generatore gratuito di codici QR per posizioni",
      intro: "Porta le persone nel punto esatto: l’ingresso giusto, il parcheggio, il luogo d’incontro.",
      steps: [
        "In Google Maps tieni premuto sul punto esatto e copia i due numeri mostrati.",
        "Incollali nel primo campo. Li separiamo noi.",
        "Scansiona l’anteprima per controllare il punto, poi stampa.",
      ],
      sections: [
        {
          heading: "Perché un link alla mappa e non geo:",
          paragraphs: [
            "Il generatore usa un link web di Google Maps con le tue coordinate, apribile nell'app o nel browser sui dispositivi compatibili.",
          ],
        },
        {
          heading: "Scegli un punto sulla mappa",
          paragraphs: [
            "Le coordinate permettono di scegliere una porta, una baia di carico o un cancello. La precisione dipende dalle coordinate inserite e dalla mappa; prova il segnaposto prima della stampa.",
          ],
        },
      ],
      faq: [
        {
          q: "Quale app di mappe si apre?",
          a: "Google Maps se è installata, altrimenti la mappa appare nel browser.",
        },
        {
          q: "Posso spostare il punto in seguito?",
          a: "Non con un codice gratuito. Per eventi che ogni anno cambiano luogo, usa un codice permanente e aggiorna il link.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Codice QR dinamico",
      title: "Codice QR dinamico: modifica dopo la stampa",
      description:
        "Un codice QR dinamico che modifichi dopo la stampa, con le scansioni. Un solo pagamento di {price}, nessun abbonamento: funziona anche se smetti di pagarci.",
      h1: "Codici QR dinamici che non smettono mai di funzionare",
      intro: "Cambia la destinazione del codice dopo la stampa e guarda le scansioni. Paghi una volta sola. Prima prova la versione statica gratuita, proprio qui.",
      steps: [
        "Crea e prova qui sotto un codice gratuito per vedere come appare.",
        "Quando è il momento di stampare, rendilo permanente a {price}, una volta sola.",
        "Cambia la destinazione dal tuo pannello ogni volta che serve.",
      ],
      sections: [
        {
          heading: "Cosa succede quando smetti di pagare?",
          paragraphs: [
            "Prima di stampare un codice in abbonamento, verifica cosa succede se interrompi i pagamenti. Se il reindirizzamento viene disattivato, potresti dover rinnovare o ristampare.",
            "I nostri codici permanenti si pagano una volta sola. Archiviare un codice o terminare un piano non lo ferma mai. Lo scriviamo nei nostri termini e la regola è garantita da test automatici nel nostro codice. Solo abuso, rimborso integrale o contestazione del pagamento possono fermare un codice pagato.",
          ],
        },
        {
          heading: "Che cosa ottieni",
          paragraphs: [
            "Un nostro link breve nell’immagine, così il codice resta semplice e facile da leggere. Modifichi la destinazione quando vuoi. Vedi il numero di scansioni. Pacchetti da 10 e da 50 per agenzie e linee di prodotti.",
          ],
        },
      ],
      faq: [
        {
          q: "Che cosa succede se smetto di usare il servizio?",
          a: "Il tuo codice continua a reindirizzare all’ultimo link che hai impostato. È proprio questo il punto.",
        },
        {
          q: "C’è un costo mensile?",
          a: "No. Un solo pagamento per codice. I piani facoltativi per i team aggiungono strumenti, e i codici continuano a funzionare se un piano finisce.",
        },
        {
          q: "Posso trasformare un codice gratuito esistente in uno dinamico?",
          a: "No. Un codice gratuito contiene il link stesso. Un codice permanente è una nuova immagine, da stampare una volta sola.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Menu di ristoranti",
      title: "Codice QR per menu: aggiorna senza ristampare",
      description:
        "Crea un codice QR per il menu del ristorante. Versione statica gratuita o permanente, da collegare a un nuovo menu quando vuoi senza ristampare.",
      h1: "Codice QR per il menu del tuo ristorante",
      intro: "Metti il link al menu su ogni tavolo. Rendilo permanente e non dovrai ristampare quando il menu cambia.",
      steps: [
        "Incolla il link alla pagina o al PDF del menu.",
        "In Formato di stampa scegli Cartoncino da tavolo A5 e scarica il PDF.",
        "Provalo da seduti: luce soffusa, telefono a un braccio di distanza.",
      ],
      sections: [
        {
          heading: "I menu cambiano. I cartoncini sui tavoli non dovrebbero.",
          paragraphs: [
            "Se cambia l'indirizzo del menu, un codice statico continua ad aprire quello vecchio. Con un codice permanente puoi aggiornare la destinazione senza sostituire il cartello.",
          ],
        },
        {
          heading: "Consigli di stampa per i tavoli",
          paragraphs: [
            "Tieni il codice largo almeno 3 cm, scuro su sfondo chiaro, con un margine vuoto intorno. I cartoncini plastificati riflettono la luce: provali con l’illuminazione del tuo locale prima di stamparne tanti.",
          ],
        },
      ],
      faq: [
        {
          q: "Posso collegare un menu in PDF?",
          a: "Sì. Carica il PDF sul tuo sito o su un servizio di file e usa il suo link. Con un codice permanente puoi sostituire il link al PDF quando il menu cambia.",
        },
        {
          q: "Quanto deve essere grande il codice su un tavolo?",
          a: "Da 3 a 5 cm bastano per scansionarlo da seduti. Sul nostro cartoncino da tavolo A5 è di 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Biglietti da visita",
      title: "Codice QR per biglietti da visita: salva il contatto",
      description:
        "Aggiungi un codice QR al biglietto da visita: una scansione salva i tuoi dati. Codice vCard gratuito, PDF pronto per la stampa, senza registrazione.",
      h1: "Codice QR per il tuo biglietto da visita",
      intro: "Un telefono compatibile propone di salvare i tuoi contatti dopo la scansione, senza riscriverli.",
      steps: [
        "Compila i dati che vuoi far salvare.",
        "In Formato di stampa scegli Biglietto da visita e scarica il PDF o l’SVG.",
        "Invia l’SVG alla tipografia o al grafico: resta nitido a qualsiasi dimensione.",
      ],
      sections: [
        {
          heading: "Contatto o link?",
          paragraphs: [
            "Un codice contatto salva direttamente i tuoi dati e funziona offline. Un codice con il link a un profilo online può mostrare di più e, se è permanente, puoi aggiornarlo anche dopo aver stampato i biglietti.",
          ],
        },
        {
          heading: "Dimensioni sul biglietto",
          paragraphs: [
            "Il nostro formato biglietto da visita usa un codice da 3,5 cm. La leggibilità dipende da dati, stampa e luce; prova un campione alla dimensione finale.",
          ],
        },
      ],
      faq: [
        {
          q: "Funziona su iPhone?",
          a: "Sì. La fotocamera di iPhone legge i codici contatto e propone di aggiungere il contatto.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Recensioni Google",
      title: "Codice QR per recensioni Google: apri il modulo delle recensioni",
      description:
        "Crea un codice QR che apre il modulo delle recensioni Google. Mettilo su scontrini, tavoli e bancone. Gratis, senza registrazione, PDF per la stampa.",
      h1: "Codice QR per le recensioni Google",
      intro: "I clienti soddisfatti scansionano e arrivano subito al modulo per la recensione. Senza dover cercare la tua attività.",
      steps: [
        "Nel Profilo dell’attività su Google apri Chiedi recensioni e copia il link.",
        "Incollalo qui e scansiona l’anteprima per controllare che si apra il modulo della recensione.",
        "Stampalo su scontrini, cartoncini da tavolo o sul bancone.",
      ],
      sections: [
        {
          heading: "Chiedi al momento giusto",
          paragraphs: [
            "Il momento migliore è subito dopo una buona esperienza: alla cassa, sullo scontrino, sul tavolo insieme al conto. Un codice lì elimina ogni passaggio tra «dovrei lasciare una recensione» e il modulo della recensione.",
          ],
        },
        {
          heading: "Gioca pulito",
          paragraphs: [
            "Google non permette di offrire premi in cambio di recensioni né di chiederle solo ai clienti soddisfatti. Chiedile a tutti e lascia che il codice renda tutto semplice.",
          ],
        },
      ],
      faq: [
        {
          q: "Dove trovo il link per le recensioni?",
          a: "Nel tuo Profilo dell’attività su Google: scegli Chiedi recensioni oppure Ricevi più recensioni e copia il link mostrato.",
        },
        {
          q: "Il link cambierà?",
          a: "I link alle recensioni Google sono di solito stabili. Se pensi di trasferire o rinominare l’attività, con un codice permanente puoi aggiornarlo senza ristampare.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Confezioni ed etichette",
      title: "Codice QR per confezioni ed etichette che durano",
      description:
        "Codici QR per imballaggi: modifica il link dopo la stampa, un solo pagamento. Si disattivano solo per abuso, rimborso integrale o contestazione del pagamento. Pacchetti da 10 e 50.",
      h1: "Codici QR per confezioni ed etichette",
      intro: "Una scatola può restare sullo scaffale per anni. Il codice stampato sopra deve funzionare altrettanto a lungo.",
      steps: [
        "Decidi dove deve portare il codice: istruzioni, ricette, garanzia, riordino.",
        "Crea un codice permanente, così potrai cambiare quella pagina in seguito.",
        "Scarica SVG o PDF per il grafico che cura la confezione.",
      ],
      sections: [
        {
          heading: "Perché le confezioni hanno bisogno di codici permanenti",
          paragraphs: [
            "Se cambia un indirizzo web, un codice statico continua ad aprire quello vecchio. Con un codice permanente puoi aggiornare la destinazione senza sostituire l'etichetta.",
            "Un codice pagato continua a funzionare anche se smetti di pagarci. Solo abuso, rimborso integrale o contestazione del pagamento possono fermarlo, come spiegato nelle nostre condizioni.",
          ],
        },
        {
          heading: "Qualità di stampa",
          paragraphs: [
            "Usa l’SVG o il PDF vettoriale: la tipografia ottiene quadratini esatti a qualsiasi dimensione. Sulle etichette piccole tieni almeno 1,5 cm e un margine vuoto di 4 quadratini intorno al codice.",
          ],
        },
      ],
      faq: [
        {
          q: "Abbiamo molti prodotti. C’è un prezzo per quantità?",
          a: "Sì. Pacchetti da 10 e da 50 codici permanenti, con creazione in serie e importazione da CSV.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "Generatore GS1 Digital Link, gratis e senza registrazione",
      description:
        "Crea gratis un codice QR con GS1 Digital Link per il tuo prodotto. Inserisci il GTIN e il tuo sito, poi scarica SVG, PNG o PDF per la confezione.",
      h1: "Generatore gratuito di codici QR GS1 Digital Link",
      intro: "Metti il numero del prodotto in un codice QR che i telefoni aprono come pagina web e che le casse predisposte leggono come un codice a barre.",
      steps: [
        "Scrivi il numero sotto il codice a barre del prodotto (il GTIN) e il tuo sito web.",
        "Apri il link per controllare che il tuo sito mostri la pagina giusta.",
        "Scarica SVG o PDF per il grafico che cura la confezione e prova un campione stampato.",
      ],
      sections: [
        {
          heading: "Un solo codice per i clienti e per la cassa",
          paragraphs: [
            "Un GS1 Digital Link è un normale indirizzo web che contiene il numero del prodotto, scritto secondo uno standard. Un telefono apre la pagina. Una cassa predisposta legge il numero.",
            "GS1 e i suoi partner vogliono che i negozi di tutto il mondo leggano questi codici entro la fine del 2027. Molte casse non ci riescono ancora, quindi lascia il solito codice a barre sulla confezione e chiedi ai negozi in cui vendi prima di toglierlo.",
          ],
        },
        {
          heading: "Il tuo dominio, il tuo link",
          paragraphs: [
            "Il link usa il tuo sito, quindi il codice non dipende da noi. È il tuo sito a decidere che cosa mostra la pagina, e puoi cambiarla anche dopo la stampa. L’indirizzo invece non può cambiare, quindi conserva il dominio.",
          ],
        },
      ],
      faq: [
        {
          q: "Dove si ottiene un GTIN?",
          a: "Dall’organizzazione GS1 del tuo paese. Se il prodotto ha già un codice a barre, il GTIN è il numero che si trova sotto. Noi non assegniamo e non vendiamo numeri.",
        },
        {
          q: "E se non ho un sito web?",
          a: "Serve un dominio che apra il link. Anche GS1 ne gestisce uno, id.gs1.org. Prima di stampare, chiedi all’organizzazione GS1 del tuo paese se il tuo prodotto può essere aperto lì.",
        },
        {
          q: "Un vostro codice permanente è un GS1 Digital Link?",
          a: "Oggi no. Un codice permanente contiene il nostro link breve, senza il numero del prodotto. I clienti possono scansionarlo, ma una cassa non può ricavarne il prodotto.",
        },
        {
          q: "Come controllate il link?",
          a: "Controlliamo l’ultima cifra del numero e costruiamo il link secondo lo standard GS1. Nei nostri test i link passano dal validatore open source pubblicato da GS1. Non siamo affiliati a GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Eventi e manifesti",
      title: "Codice QR per eventi, manifesti e volantini",
      description:
        "Codici QR per manifesti, volantini e biglietti di eventi. Collega biglietti, programma o mappa. Gratis, o permanente per riusare il manifesto l’anno dopo.",
      h1: "Codici QR per eventi e manifesti",
      intro: "Collega il manifesto ai biglietti, al programma o alla mappa della sede, e fai in modo che porti sempre alla pagina giusta.",
      steps: [
        "Incolla il link ai biglietti o alla pagina dell’evento.",
        "In Formato di stampa scegli Manifesto A4 e scarica il PDF.",
        "Provalo da due metri di distanza, come lo vedranno le persone.",
      ],
      sections: [
        {
          heading: "La dimensione dipende dalla distanza",
          paragraphs: [
            "Una regola pratica: il codice dovrebbe misurare circa un decimo della distanza di scansione. 10 cm per 1 metro, 20 cm per 2 metri. Il nostro manifesto A4 usa 12 cm.",
          ],
        },
        {
          heading: "Eventi che si ripetono",
          paragraphs: [
            "Collega ora un codice permanente alla pagina di quest’anno e, più avanti, a quella dell’anno prossimo. Striscioni, roll-up e adesivi continuano a funzionare.",
          ],
        },
      ],
      faq: [
        {
          q: "Posso collegare una biglietteria online?",
          a: "Sì. Va bene qualsiasi link https: Eventbrite, Ticketmaster, il tuo sito.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Cartelli immobiliari",
      title: "Codice QR per cartelli e annunci immobiliari",
      description:
        "Metti un codice QR sui cartelli Vendesi e Affittasi per aprire l’annuncio. Dopo la vendita, collegalo al prossimo immobile. Un pagamento, nessun abbonamento.",
      h1: "Codici QR per cartelli immobiliari",
      intro: "Chi passa scansiona il cartello e vede subito annuncio, foto e prezzo.",
      steps: [
        "Incolla il link all’annuncio.",
        "Rendilo permanente, così il cartello si può riutilizzare per il prossimo immobile.",
        "Scarica il PDF o l’SVG per chi realizza il cartello.",
      ],
      sections: [
        {
          heading: "Un cartello, tanti immobili",
          paragraphs: [
            "I cartelli costano e si riutilizzano. Con un codice permanente colleghi ogni cartello al suo annuncio attuale e vedi quante scansioni ha ricevuto, da mostrare al venditore.",
          ],
        },
      ],
      faq: [
        {
          q: "Quanto deve essere grande il codice su un cartello?",
          a: "Almeno 15 cm per scansionarlo dal marciapiede. Usa l’SVG, così chi realizza il cartello può ingrandirlo senza sfocature.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Pagina per codice QR",
      "title": "Codice QR con pagina propria, senza sito",
      "description": "Un codice QR che apre la tua pagina: immagine, nome, chiamata, mappa e orari. Nessun sito necessario. {price} una volta sola, modificabile sempre.",
      "h1": "Un codice QR con la sua pagina",
      "intro": "Niente sito? Con una scansione si vede chi sei, se sei aperto e come contattarti.",
      "steps": [
        "Scegli immagine e colore, oppure carica una tua foto.",
        "Aggiungi nome, testo breve, pulsanti di contatto e orari.",
        "Scarica il codice, stampalo e cambia la pagina quando vuoi."
      ],
      "sections": [
        {
          "heading": "Fatta per il telefono in mano",
          "paragraphs": [
            "La pagina mostra subito se oggi sei aperto. Un tocco per chiamare o aprire la mappa. Niente pubblicità, niente cookie, nulla da installare."
          ]
        },
        {
          "heading": "Un solo pagamento e la pagina resta",
          "paragraphs": [
            "La pagina è inclusa in ogni codice permanente da {price}. Nessun canone mensile. Modificala quanto vuoi: il codice stampato resta uguale."
          ]
        }
      ],
      "faq": [
        {
          "q": "Mi serve un sito web?",
          "a": "No. La pagina la ospitiamo noi. Se in futuro avrai un sito, potrai collegare lo stesso codice."
        },
        {
          "q": "Le persone possono scrivermi dalla pagina?",
          "a": "I pulsanti per chiamare e scrivere sono in ogni pagina. Il modulo di contatto è nei piani Business e Agency."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Modulo di contatto",
      "title": "Codice QR che apre un modulo di contatto",
      "description": "Metti un codice QR su furgone, insegna o volantino e ricevi richieste via email. Un modulo breve. Incluso nei piani Business e Agency.",
      "h1": "Un modulo di contatto dietro il tuo codice QR",
      "intro": "Le persone scansionano, scrivono che cosa serve e tu lo ricevi subito via email.",
      "steps": [
        "Crea un codice permanente e scegli \"Una pagina che creiamo per te\".",
        "Con Business o Agency attiva il modulo e scegli che cosa chiedere.",
        "Stampa il codice e rispondi dalla tua email o dal tuo account."
      ],
      "sections": [
        {
          "heading": "Breve di proposito",
          "paragraphs": [
            "Nome, telefono o email, messaggio e, se vuoi, data preferita. Ogni richiesta resta anche nel tuo account, così nessuna si perde in una casella piena."
          ]
        },
        {
          "heading": "Nel tuo CRM, se ne usi uno",
          "paragraphs": [
            "Zapier o Make possono inoltrare ogni richiesta al CRM che usi già. Lo colleghi tu dal tuo account."
          ]
        }
      ],
      "faq": [
        {
          "q": "Che cosa succede se disdico il piano?",
          "a": "Il codice apre ancora la tua pagina. Si nasconde solo il modulo. Le richieste ricevute restano nel tuo account."
        },
        {
          "q": "Chi può vedere le richieste?",
          "a": "Tu e le persone del tuo team che possono modificare. Sono tue: noi le trasmettiamo e le conserviamo soltanto. Le eliminiamo al più tardi dopo 24 mesi."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Appuntamenti",
      "title": "Codice QR per appuntamenti e prenotazioni",
      "description": "Un codice QR per porta, biglietto o specchio che porta alla tua pagina di prenotazione: Calendly, Booksy, Fresha e altre. Cambi il link senza ristampare.",
      "h1": "Codici QR per appuntamenti",
      "intro": "I tuoi clienti scansionano e prenotano, anche quando sei chiuso o impegnato.",
      "steps": [
        "Copia il link della tua pagina di prenotazione.",
        "Crea un codice permanente che la apre o, con Business o Agency, una pagina con il pulsante di prenotazione.",
        "Stampalo per porta, bancone e biglietti e provalo con il telefono."
      ],
      "sections": [
        {
          "heading": "Cambia servizio, tieni il cartello",
          "paragraphs": [
            "Un codice permanente può puntare a un nuovo indirizzo in qualsiasi momento. Cambi servizio di prenotazione e ogni codice stampato ti segue."
          ]
        },
        {
          "heading": "Dove funziona bene",
          "paragraphs": [
            "Sulla porta per chi passa quando è chiuso, sullo specchio o sul bancone per la prossima visita e sul tuo biglietto."
          ]
        }
      ],
      "faq": [
        {
          "q": "Quali servizi di prenotazione funzionano?",
          "a": "Tutti quelli che danno un link https pubblico, ad esempio Calendly, Booksy, Fresha o una pagina di prenotazione Google."
        },
        {
          "q": "Non ho un servizio di prenotazione. Che cosa posso fare?",
          "a": "Usa una pagina con il pulsante di chiamata o, in Business e Agency, il modulo con data preferita. Poi confermi tu l’orario."
        }
      ]
    },
  },
};

export default it;
