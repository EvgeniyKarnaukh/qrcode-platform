const messages = {
  "visitor": {
    "service": "Che cosa vuoi prenotare?",
    "minutes": {
      "one": "{count} minuto",
      "other": "{count} minuti"
    },
    "day": "Scegli un giorno",
    "time": "Scegli un orario",
    "later": "Giorni successivi",
    "earlier": "Giorni precedenti",
    "zone": "Orari di {zone}",
    "none": "Nessun orario libero in questi giorni.",
    "details": "I tuoi dati",
    "name": "Il tuo nome",
    "email": "Email",
    "book": "Prenota",
    "booking": "Prenotazione in corso…",
    "changeTime": "Cambia orario",
    "taken": "Qualcuno ha appena prenotato questo orario. Scegline un altro.",
    "failed": "La prenotazione non è riuscita. Riprova.",
    "tooMany": "Ci sono già diverse prenotazioni con questa email. Contatta {name}.",
    "notNow": "La prenotazione online non è disponibile al momento. Contatta direttamente {name}.",
    "doneTitle": "Prenotazione confermata",
    "doneText": "Ti abbiamo inviato i dettagli via email. Da lì puoi modificare o annullare.",
    "addCalendar": "Aggiungi al mio calendario",
    "another": "Scegli un altro orario"
  },
  "manage": {
    "title": "La tua prenotazione",
    "cancel": "Annulla la prenotazione",
    "ask": "Annullare questa prenotazione?",
    "keep": "Mantienila",
    "cancelled": "La tua prenotazione è annullata.",
    "past": "Questa prenotazione non si può più modificare qui."
  },
  "mailVisitor": {
    "subject": "La tua prenotazione da {name}: {when}",
    "manage": "Modifica o annulla",
    "cancelSubject": "Annullata: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nuova prenotazione: {visitor}, {when}",
    "text": "È già nel tuo calendario.",
    "cancelSubject": "Prenotazione annullata: {visitor}, {when}",
    "brokenSubject": "Il tuo calendario non è più collegato",
    "brokenText": "Nessuno può prenotare dalla tua pagina finché non lo colleghi di nuovo. Le prenotazioni esistenti restano nel calendario."
  },
  "owner": {
    "ask1": "Vediamo quando sei impegnato",
    "ask1Hint": "Solo gli orari, mai il contenuto. Così nessuno prenota un orario occupato",
    "ask2": "Aggiungiamo le nuove prenotazioni",
    "ask2Hint": "E le rimuoviamo se vengono annullate",
    "ask3": "Puoi scollegare quando vuoi",
    "ask3Hint": "Le prenotazioni già fatte restano nel calendario",
    "calendar": "Calendario",
    "hours": "Orario di lavoro",
    "services": "Servizi",
    "addService": "Aggiungi un servizio",
    "serviceName": "Nome del servizio",
    "duration": "Durata in minuti",
    "price": "Prezzo, se vuoi mostrarlo",
    "break": "Pausa tra gli appuntamenti",
    "notice": "Prenota con almeno questo anticipo",
    "ahead": "Prenota al massimo con questo anticipo",
    "next": "Prossima prenotazione",
    "noNext": "Ancora nessuna prenotazione.",
    "useCalendar": "Il tuo calendario",
    "useLink": "Un link",
    "moved": "Se sposti o elimini una prenotazione nel calendario, avvisa tu il visitatore. In quel caso noi non gli scriviamo.",
    "broken": "Il calendario va collegato di nuovo.",
    "missing": {
      "calendar": "Scelga un calendario.",
      "service": "Aggiunga almeno un servizio.",
      "name": "Dia un nome a ogni servizio.",
      "check": "Controlli il fuso orario, gli orari e i numeri."
    }
  }
};
export default messages;
