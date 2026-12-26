const de = {
  bulk: {
    "balanceShort": {
      "one": "Sie haben {count} Guthaben. Ein Code verbraucht eines.",
      "other": "Sie haben {count} Guthaben. Ein Code verbraucht eines."
    },
    "addTitle": "Liste hinzufügen",
    "addText": "Eine CSV-Datei aus Excel oder Google Tabellen, bis zu 1.000 Links.",
    "dropHere": "Datei hier ablegen",
    "chooseFile": "Datei wählen",
    "pasteLinks": "Oder Links einfügen",
    "pasteTitle": "Links einfügen",
    "pasteText": "Einer pro Zeile. Ein Name vor dem Link ist optional.",
    "next": "Weiter",
    "checking": "Ihre Liste wird geprüft…",
    "checkTitle": {
      "one": "{count} Code wird erstellt",
      "other": "{count} Codes werden erstellt"
    },
    "checkText": "Sehen Sie die Liste durch. Wir haben keine Fehler in den Links gefunden.",
    "more": "und {count} weitere",
    "make": {
      "one": "{count} Code erstellen",
      "other": "{count} Codes erstellen"
    },
    "takes": {
      "one": "Verbraucht {count} von Ihren {balance} Guthaben. Sie können jeden Link später ändern.",
      "other": "Verbraucht {count} von Ihren {balance} Guthaben. Sie können jeden Link später ändern."
    },
    "fixTitle": "Die Liste braucht eine Korrektur",
    "otherList": "Andere Liste wählen",
    "ready": {
      "one": "{count} Code ist fertig",
      "other": "{count} Codes sind fertig"
    },
    "readyText": "Eine ZIP-Datei mit allen Bildern für den Druck, einer Tabelle und einem PDF-Bericht für Ihren Kunden.",
    "downloadAll": "Alles herunterladen",
    "addNames": "Namen in den Bericht eintragen",
    "onlyReport": "Nur den Bericht",
    "lost": "Die Verbindung wurde unterbrochen, und die Codes sind vielleicht schon fertig. Laden Sie die Seite neu und sehen Sie unter „Frühere Listen“ nach, bevor Sie es noch einmal versuchen.",
    "optional": "(optional)",
    "done": "Fertig"
  },
  download: {
    reportTitle: "Namen im Bericht",
    reportHelp: "Optional. Sie stehen auf der ersten Seite des PDF und werden nicht gespeichert.",
    project: "Projekt",
    customer: "Auftraggeber",
    earlier: "Frühere Listen",
  },
  report: {
    title: "QR-Code-Bericht",
    project: "Projekt",
    customer: "Auftraggeber",
    codes: "Codes in diesem Bericht",
    working: "Funktionierende Codes am {date}",
    made: "Codes erstellt am",
    shortLinks: "Adresse der Kurzlinks",
    damage: "Widerstandsfähigkeit bei Beschädigung",
    damageValue: "Fehlerkorrektur der Stufe Q: Ein Code bleibt lesbar, auch wenn bis zu etwa 25 % seiner Daten beschädigt sind",
    files: "Dateien",
    filesValue: "SVG für den Druck in jeder Größe, PNG mit mindestens 100 mm bei 300 dpi, CSV-Liste aller Codes",
    service: "QR-Code-Dienst",
    serviceValue: "{brand}, {company}, Irland. Handelsregisternummer {cro}, USt-IdNr. {vat}",
    promiseTitle: "So funktionieren diese Codes",
    promise: [
      "Jeder Code öffnet einen Kurzlink, der zu der Adresse in der Liste führt. Die Adresse lässt sich später ändern, ohne den Code neu zu drucken.",
      "Die Codes haben kein Ablaufdatum und keine Jahresgebühr. Sie funktionieren weiter, auch wenn für das Konto, in dem sie erstellt wurden, kein Abonnement mehr bezahlt wird.",
      "Ein Code wird nur dann abgeschaltet, wenn er für Betrug oder Missbrauch verwendet wird, wenn seine Zahlung erstattet wird oder wenn seine Zahlung angefochten wird.",
    ],
    listTitle: "Alle Codes",
    stopped: "Abgeschaltet",
    missingCharacters: "Einige Zeichen können in diesem Bericht nicht dargestellt werden und erscheinen als „?“. Die CSV-Liste enthält die vollständigen Namen.",
    page: "Seite {page} von {total}",
  },
};
export default de;
