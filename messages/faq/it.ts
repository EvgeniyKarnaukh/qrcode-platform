const copy = {
  title: "Domande frequenti",
  lead: "Risposte chiare su codici QR gratuiti e permanenti, prezzi, privacy e su ciò che succede dopo la stampa.",
  faqLink: "Domande frequenti",
  helpLink: "Centro assistenza",
  allQuestions: "Leggi tutte le domande",
  moreHelp: "Hai ancora bisogno di aiuto?",
  guides: "Guide passo passo",
  promise: "La nostra promessa",
  refund: "Politica di rimborso",
  privacy: "Informativa sulla privacy",
  pricing: "Prezzi",
  support: "Contatta l’assistenza",
  "managedItems": [
    {
      "q": "Perché nel mio pagamento compare Link?",
      "a": "I pagamenti con carta su questo sito passano da Link, un servizio di Stripe che fa da venditore. Link applica l’imposta giusta per il tuo paese e ti invia ricevuta e fattura via email. Sull’estratto conto della carta compare LINK.COM*. Del codice, dell’assistenza e della nostra promessa a vita continuiamo a occuparci noi."
    },
    {
      "q": "Posso pagare con carta da qualsiasi paese?",
      "a": "Da quasi tutti. Stripe non accetta questi pagamenti da Cina, Cuba, Iran, Kosovo, Corea del Nord, Russia, Siria, Isola di Ascensione e Tristan da Cunha. Al pagamento potresti vedere il prezzo nella tua valuta."
    }
  ],
  groups: {
    promise: {
      title: "I codici e la nostra promessa",
      items: [
        {
          q: "Il codice QR gratuito è davvero gratuito?",
          a: "Sì. Il generatore statico non richiede un account e non ha filigrana né limiti di download. Il contenuto è salvato nel codice stesso, non nel nostro servizio.",
        },
        {
          q: "Che cosa significa «per sempre»?",
          a: "Un codice permanente non ha scadenza né costi di rinnovo. Continua ad aprire la sua ultima destinazione anche se un abbonamento finisce o se lo archivi. Solo un abuso, un rimborso o una contestazione del pagamento possono fermarlo.",
        },
        {
          q: "Perché posso fidarmi di questa promessa?",
          a: "I codici con link usano ltqr.net su Cloudflare, separato dal sito e dal database. Pubblichiamo la promessa nei nostri termini e verifichiamo le regole di reindirizzamento a ogni modifica. Le pagine di contenuto ospitate hanno comunque bisogno del nostro sito per mostrare il contenuto.",
        },
        {
          q: "Che cosa succede se Lifetime QR Code chiude?",
          a: "Il nostro piano di passaggio pubblicato prevede almeno 12 mesi di preavviso, reindirizzamenti attivi per tutto quel periodo e la cessione di ltqr.net e dei reindirizzamenti a un soggetto che si impegna a mantenerli in funzione. Se nessuno subentra, il piano prevede reindirizzamenti fissi prepagati e pagine ospitate statiche finché il dominio è pagato. Il pagamento anticipato del dominio per dieci anni è ancora da fare.",
        },
        {
          q: "Qual è la differenza tra codici statici e permanenti?",
          a: "Un codice statico contiene direttamente il contenuto e non si può cambiare dopo la stampa. Un codice permanente contiene il nostro link breve: puoi cambiare ciò che apre senza sostituire l’immagine stampata.",
        },
        {
          q: "Posso trasformare un codice statico già stampato in uno modificabile?",
          a: "No. Un codice statico contiene già la sua destinazione o il suo contenuto. Crea un codice permanente e stampa la nuova immagine.",
        },
      ],
    },
    payments: {
      title: "Pagamenti e piani",
      items: [
        {
          q: "Quanto costa un codice permanente?",
          a: "Un codice costa 29 € una volta sola, IVA inclusa. Il codice non ha costi mensili. I pacchetti da 10 e da 50 costano rispettivamente 199 € e 690 €, IVA inclusa.",
        },
        {
          q: "Come funzionano i pacchetti?",
          a: "Un pacchetto aggiunge crediti al tuo account. Un credito crea un codice permanente. Usa i crediti uno alla volta o in serie: non scadono mai.",
        },
        {
          q: "Mi serve un abbonamento?",
          a: "No. Puoi comprare codici permanenti o pacchetti senza un piano. Business e Agency sono abbonamenti facoltativi con strumenti in più e crediti per codici permanenti inclusi; in Prezzi trovi funzioni e limiti attuali.",
        },
        {
          q: "Che cosa succede se disdico un piano Business o Agency?",
          a: "Il piano termina alla fine del periodo pagato. Si fermano solo gli strumenti del piano; i codici che hai creato continuano a funzionare e restano modificabili. I crediti non usati restano tuoi.",
        },
        {
          q: "Posso ottenere un rimborso?",
          a: "Se un guasto dalla nostra parte ferma il tuo codice e non riusciamo a risolverlo entro cinque giorni lavorativi dalla tua segnalazione, rimborsiamo l’intero importo. Un codice già consegnato non viene rimborsato per un ripensamento; i consumatori possono esercitare il recesso per i crediti non usati di un pacchetto entro 14 giorni. Per gli abbonamenti valgono regole a parte. Consulta la politica di rimborso per i dettagli e i tuoi diritti di legge.",
        },
        {
          q: "Posso avere una fattura con IVA?",
          a: "Sì. Se serve, inserisci il nome dell’azienda e la partita IVA al momento del pagamento. Dopo il pagamento apri il menu dell’account in I miei codici e scegli Ricevute per stampare la ricevuta o salvarla in PDF.",
        },
      ],
    },
    usage: {
      title: "Usare i tuoi codici",
      items: [
        {
          q: "Come cambio la destinazione dopo la stampa?",
          a: "Accedi con l’email usata per l’acquisto. In I miei codici apri il codice e scegli Modifica, inserisci un indirizzo HTTPS sicuro e salva. L’aggiornamento raggiunge la rete in circa un minuto; il codice stampato resta lo stesso.",
        },
        {
          q: "Posso contare le scansioni?",
          a: "I codici permanenti mostrano il numero di scansioni per giorno, Paese e dispositivo, senza contare i visitatori unici. Le trovi in I miei codici. Puoi disattivare il conteggio per ogni codice senza fermare il codice.",
        },
        {
          q: "Quali dati conservate su chi scansiona?",
          a: "Conserviamo conteggi giornalieri aggregati per Paese e per dispositivo o sistema operativo, non singoli indirizzi IP né cookie di tracciamento. Bot e anteprime dei link sono esclusi. Consulta l’informativa sulla privacy.",
        },
        {
          q: "Posso esportare i miei codici e link?",
          a: "Sì. In I miei codici, la voce Scarica tutto nel menu dell’account offre l’esportazione in CSV e JSON; il JSON include anche gli ordini. Dal pannello puoi scaricare anche uno ZIP con le immagini dei codici e un foglio di calcolo con i link.",
        },
        {
          q: "Che cosa succede se archivio un codice?",
          a: "L’archiviazione lo nasconde soltanto dall’elenco dei codici attivi. Il codice continua a funzionare. Trovi i codici archiviati in I miei codici e puoi riportarli tra gli attivi.",
        },
        {
          q: "Come segnalo un codice QR dannoso?",
          a: "Usa Segnala un codice QR a piè di pagina e inserisci il link breve. Una persona controlla ogni segnalazione entro 24 ore; un codice che risulta pericoloso viene messo in pausa.",
        },
      ],
    },
  },
};
export default copy;
