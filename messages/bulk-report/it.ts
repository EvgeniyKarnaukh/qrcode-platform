const it = {
  bulk: {
    "balanceShort": {
      "one": "Hai {count} credito. Un codice ne usa uno.",
      "other": "Hai {count} crediti. Un codice ne usa uno."
    },
    "addTitle": "Aggiungi il tuo elenco",
    "addText": "Un file CSV da Excel o Google Sheets, fino a 1000 link.",
    "dropHere": "Rilascia il file qui",
    "chooseFile": "Scegli un file",
    "pasteLinks": "O incolla i link",
    "pasteTitle": "Incolla i link",
    "pasteText": "Uno per riga. Il nome prima del link è facoltativo.",
    "next": "Avanti",
    "checking": "Controllo dell’elenco…",
    "checkTitle": {
      "one": "{count} codice da creare",
      "other": "{count} codici da creare"
    },
    "checkText": "Scorri l’elenco. Non abbiamo trovato errori nei link.",
    "more": "e altri {count}",
    "make": {
      "one": "Crea {count} codice",
      "other": "Crea {count} codici"
    },
    "takes": {
      "one": "Usa {count} dei tuoi {balance} crediti. Puoi cambiare ogni link in seguito.",
      "other": "Usa {count} dei tuoi {balance} crediti. Puoi cambiare ogni link in seguito."
    },
    "fixTitle": "L’elenco va corretto",
    "otherList": "Scegli un altro elenco",
    "ready": {
      "one": "{count} codice è pronto",
      "other": "{count} codici sono pronti"
    },
    "readyText": "Un file ZIP con tutte le immagini per la stampa, un foglio di calcolo e un report PDF per il tuo cliente.",
    "downloadAll": "Scarica tutto",
    "addNames": "Aggiungi nomi al report",
    "onlyReport": "Solo il report",
    "lost": "La connessione si è interrotta e i codici potrebbero essere già pronti. Ricarica la pagina e controlla in «Elenchi precedenti» prima di riprovare.",
    "optional": "(facoltativo)",
    "done": "Fatto"
  },
  download: {
    reportTitle: "Nomi nel report",
    reportHelp: "Facoltativo. Compaiono nella prima pagina del PDF e non vengono salvati.",
    project: "Progetto",
    customer: "Cliente",
    earlier: "Elenchi precedenti",
  },
  report: {
    title: "Report dei codici QR",
    project: "Progetto",
    customer: "Cliente",
    codes: "Codici in questo report",
    working: "Codici funzionanti al {date}",
    made: "Codici creati il",
    shortLinks: "Indirizzo dei link brevi",
    damage: "Resistenza ai danni",
    damageValue: "Livello di correzione d’errore Q: un codice resta leggibile anche se è danneggiato fino a circa il 25% dei suoi dati",
    files: "File",
    filesValue: "SVG per la stampa in qualsiasi dimensione, PNG di almeno 100 mm a 300 dpi, elenco CSV di tutti i codici",
    service: "Servizio di codici QR",
    serviceValue: "{brand}, {company}, Irlanda. Numero di registrazione della società {cro}, partita IVA {vat}",
    promiseTitle: "Come funzionano questi codici",
    promise: [
      "Ogni codice apre un link breve che porta all’indirizzo riportato nell’elenco. L’indirizzo può essere cambiato in seguito senza ristampare il codice.",
      "I codici non hanno scadenza né costi annuali. Continuano a funzionare anche se l’account che li ha creati smette di pagare un abbonamento.",
      "Un codice si ferma solo se viene usato per frodi o abusi, se il suo pagamento viene rimborsato o se il suo pagamento viene contestato.",
    ],
    listTitle: "Tutti i codici",
    stopped: "Fermato",
    missingCharacters: "Alcuni caratteri non possono essere mostrati in questo report e appaiono come “?”. L’elenco CSV riporta i nomi completi.",
    page: "Pagina {page} di {total}",
  },
};
export default it;
