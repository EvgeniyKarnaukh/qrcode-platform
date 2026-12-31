const messages = {
  "title": "Connessioni",
  "intro": "Richieste e prenotazioni arrivano negli strumenti che usi già.",
  "calendar": "Calendario",
  "crm": "CRM",
  "on": "Attivo",
  "paused": "In pausa",
  "broken": "Da controllare",
  "inPlans": "Le connessioni fanno parte di Business e Agency.",
  "seePrices": "Vedi i prezzi",
  "book": {
    "other": "Un’altra pagina di prenotazione",
    "otherHint": "Incolla un link: Calendly, Booksy e altri",
    "label": "Prenota",
    "link": "Link di prenotazione",
    "where": "Si imposta in ogni pagina: apri la pagina e attiva il pulsante di prenotazione."
  },
  "hook": {
    "title": "Un altro CRM",
    "hint": "Tramite Zapier o Make",
    "address": "Indirizzo del webhook",
    "make1": "In Make crea uno scenario e aggiungi \"Webhooks\", \"Custom webhook\".",
    "zapier1": "In Zapier crea uno Zap che inizia con \"Webhooks by Zapier\", \"Catch Hook\".",
    "step2": "Copia l’indirizzo che ottieni e incollalo qui sopra.",
    "step3": "Invia una richiesta di prova, poi scegli il tuo CRM come passo successivo.",
    "cost": "Zapier richiede un piano a pagamento per questo. Make ne ha uno gratuito."
  },
  "test": {
    "button": "Invia una richiesta di prova",
    "ok": "È arrivata.",
    "failed": "Non è arrivata. Controlla l’indirizzo."
  },
  "secret": {
    "title": "Chiave di firma",
    "text": "Per sviluppatori: dimostra che la richiesta arriva da noi.",
    "show": "Mostra"
  },
  "error": {
    "address": "Incolla un indirizzo completo che inizi con https://",
    "blocked": "Non possiamo usare questo indirizzo."
  },
  "last": "Ultima richiesta: {time}",
  "save": "Salva",
  "disconnect": {
    "button": "Scollega",
    "title": "Scollegare {service}?",
    "text": "Le nuove richieste non arriveranno più lì. Continueranno ad arrivare qui e via email."
  },
  "mail": {
    "subject": "{service} non accetta le tue richieste",
    "text": "Nessuna richiesta è andata persa: le trovi tutte nel tuo account. Apri Connessioni e controlla questa.",
    "button": "Apri Connessioni"
  },
  "direct": {
    "connect": "Collega {service}",
    "continue": "Continua con {service}",
    "notNow": "Non ora",
    "willAsk": "{service} ti chiederà di accedere e di autorizzare.",
    "ask1": "Ogni richiesta diventa un contatto o un lead",
    "ask1Hint": "Con il messaggio come nota",
    "ask2": "Non eliminiamo né sovrascriviamo nulla",
    "ask2Hint": "Prima cerchiamo un contatto esistente via email",
    "ask3": "Puoi scollegare quando vuoi",
    "ask3Hint": "I contatti già creati restano in {service}",
    "connected": "Collegato",
    "auto": "Ogni nuova richiesta arriva da sola in {service}.",
    "toName": "Nome del contatto",
    "toNote": "Nota",
    "pageName": "Nome della pagina",
    "toSource": "Origine",
    "testMade": "Abbiamo aggiunto un contatto di prova \"{name}\". Puoi eliminarlo in {service}.",
    "handedOver": "Consegnata"
  },
  "reason": {
    "denied": "L’accesso non è stato autorizzato. Non è cambiato nulla.",
    "expired": "È passato troppo tempo. Collega di nuovo.",
    "signInAgain": "{service} non accetta più il nostro accesso. Collega di nuovo.",
    "noAnswer": "{service} non ha risposto. Riproveremo.",
    "rejected": "{service} non ha accettato questa richiesta. Controlla lì i campi obbligatori."
  },
  "salesforce": {
    "id": "ID organizzazione Salesforce",
    "step1": "In Salesforce apri Setup, Company Information, e copia l’Organization ID.",
    "step2": "Attiva Web-to-Lead e lascia disattivato il controllo reCAPTCHA.",
    "note": "In questo modo Salesforce accetta fino a 500 lead al giorno e non li conferma uno per uno.",
    "testSent": "Abbiamo inviato un lead di prova chiamato «{name}». Salesforce non lo conferma, quindi cercalo tra i tuoi lead.",
    "repeats": "Salesforce crea un nuovo lead per ogni richiesta. Le sue regole sui duplicati decidono cosa succede alle ripetizioni."
  }
};
export default messages;
