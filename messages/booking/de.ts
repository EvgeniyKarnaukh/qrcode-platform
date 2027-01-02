const messages = {
  "visitor": {
    "service": "Was möchten Sie buchen?",
    "minutes": {
      "one": "{count} Minute",
      "other": "{count} Minuten"
    },
    "day": "Tag wählen",
    "time": "Uhrzeit wählen",
    "later": "Spätere Tage",
    "earlier": "Frühere Tage",
    "zone": "Uhrzeiten in {zone}",
    "none": "Keine freien Zeiten an diesen Tagen.",
    "details": "Ihre Angaben",
    "name": "Ihr Name",
    "email": "E-Mail",
    "book": "Buchen",
    "booking": "Wird gebucht…",
    "changeTime": "Zeit ändern",
    "taken": "Diese Zeit wurde gerade gebucht. Bitte wählen Sie eine andere.",
    "failed": "Die Buchung hat nicht geklappt. Bitte versuchen Sie es erneut.",
    "tooMany": "Mit dieser E-Mail-Adresse gibt es schon mehrere Buchungen. Bitte wenden Sie sich an {name}.",
    "notNow": "Die Online-Buchung ist gerade nicht verfügbar. Bitte wenden Sie sich direkt an {name}.",
    "doneTitle": "Ihr Termin ist gebucht",
    "doneText": "Die Einzelheiten haben wir Ihnen per E-Mail geschickt. Dort können Sie ändern oder absagen.",
    "addCalendar": "Zu meinem Kalender hinzufügen",
    "another": "Andere Zeit wählen"
  },
  "manage": {
    "title": "Ihre Buchung",
    "cancel": "Buchung absagen",
    "ask": "Diese Buchung absagen?",
    "keep": "Behalten",
    "cancelled": "Ihre Buchung ist abgesagt.",
    "past": "Diese Buchung kann hier nicht mehr geändert werden."
  },
  "mailVisitor": {
    "subject": "Ihre Buchung bei {name}: {when}",
    "manage": "Ändern oder absagen",
    "cancelSubject": "Abgesagt: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Neue Buchung: {visitor}, {when}",
    "text": "Sie steht bereits in Ihrem Kalender.",
    "cancelSubject": "Buchung abgesagt: {visitor}, {when}",
    "brokenSubject": "Ihr Kalender ist nicht mehr verbunden",
    "brokenText": "Auf Ihrer Seite kann niemand buchen, bis Sie ihn erneut verbinden. Bestehende Buchungen bleiben in Ihrem Kalender."
  },
  "owner": {
    "ask1": "Wir sehen, wann Sie belegt sind",
    "ask1Hint": "Nur die Zeiten, nie den Inhalt. So bucht niemand eine belegte Zeit",
    "ask2": "Wir tragen neue Buchungen ein",
    "ask2Hint": "Und entfernen sie, wenn sie abgesagt werden",
    "ask3": "Sie können jederzeit trennen",
    "ask3Hint": "Bestehende Buchungen bleiben in Ihrem Kalender",
    "calendar": "Kalender",
    "hours": "Arbeitszeiten",
    "services": "Leistungen",
    "addService": "Leistung hinzufügen",
    "serviceName": "Name der Leistung",
    "duration": "Dauer in Minuten",
    "price": "Preis, falls Sie ihn zeigen möchten",
    "break": "Pause zwischen Terminen",
    "notice": "Mindestens so lange im Voraus buchen",
    "ahead": "Höchstens so weit im Voraus buchen",
    "next": "Nächste Buchung",
    "noNext": "Noch keine Buchungen.",
    "useCalendar": "Ihr Kalender",
    "useLink": "Ein Link",
    "moved": "Wenn Sie eine Buchung in Ihrem Kalender verschieben oder löschen, informieren Sie den Besucher bitte selbst. Wir schreiben ihm dann nicht.",
    "broken": "Ihr Kalender muss erneut verbunden werden.",
    "missing": {
      "calendar": "Wählen Sie einen Kalender.",
      "service": "Fügen Sie mindestens eine Leistung hinzu.",
      "name": "Geben Sie jeder Leistung einen Namen.",
      "check": "Prüfen Sie Zeitzone, Arbeitszeiten und Zahlen."
    }
  }
};
export default messages;
