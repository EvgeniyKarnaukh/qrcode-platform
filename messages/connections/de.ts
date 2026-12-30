const messages = {
  "title": "Verbindungen",
  "intro": "Anfragen und Buchungen gehen an die Programme, die Sie schon nutzen.",
  "calendar": "Kalender",
  "crm": "CRM",
  "on": "Ein",
  "paused": "Pausiert",
  "broken": "Bitte prüfen",
  "inPlans": "Verbindungen gehören zu Business und Agency.",
  "seePrices": "Preise ansehen",
  "book": {
    "other": "Andere Buchungsseite",
    "otherHint": "Link einfügen: Calendly, Booksy und andere",
    "label": "Termin buchen",
    "link": "Buchungslink",
    "where": "Auf jeder Seite einstellbar: Seite öffnen und Buchungsbutton einschalten."
  },
  "hook": {
    "title": "Anderes CRM",
    "hint": "Über Zapier oder Make",
    "address": "Webhook-Adresse",
    "make1": "Erstellen Sie in Make ein Szenario und fügen Sie „Webhooks“, „Custom webhook“ hinzu.",
    "zapier1": "Erstellen Sie in Zapier einen Zap, der mit „Webhooks by Zapier“, „Catch Hook“ beginnt.",
    "step2": "Kopieren Sie die Adresse, die Sie dort erhalten, und fügen Sie sie oben ein.",
    "step3": "Senden Sie eine Testanfrage und wählen Sie dann Ihr CRM als nächsten Schritt.",
    "cost": "Zapier verlangt dafür einen kostenpflichtigen Tarif. Make bietet einen kostenlosen."
  },
  "test": {
    "button": "Testanfrage senden",
    "ok": "Angekommen.",
    "failed": "Nicht angekommen. Bitte prüfen Sie die Adresse."
  },
  "secret": {
    "title": "Signaturschlüssel",
    "text": "Für Entwickler: Damit lässt sich prüfen, dass eine Anfrage von uns stammt.",
    "show": "Anzeigen"
  },
  "error": {
    "address": "Bitte fügen Sie eine vollständige Adresse ein, die mit https:// beginnt.",
    "blocked": "Diese Adresse können wir nicht verwenden."
  },
  "last": "Letzte Anfrage: {time}",
  "save": "Speichern",
  "disconnect": {
    "button": "Trennen",
    "title": "{service} trennen?",
    "text": "Neue Anfragen gehen nicht mehr dorthin. Hier und per E-Mail kommen sie weiterhin an."
  },
  "mail": {
    "subject": "{service} nimmt Ihre Anfragen nicht an",
    "text": "Keine Anfrage ist verloren: Alle finden Sie in Ihrem Konto. Bitte öffnen Sie Verbindungen und prüfen Sie diese.",
    "button": "Verbindungen öffnen"
  },
  "direct": {
    "connect": "{service} verbinden",
    "continue": "Weiter mit {service}",
    "notNow": "Nicht jetzt",
    "willAsk": "{service} bittet Sie, sich anzumelden und dies zu erlauben.",
    "ask1": "Jede Anfrage wird ein Kontakt oder Lead",
    "ask1Hint": "Mit der Nachricht als Notiz",
    "ask2": "Wir löschen und überschreiben nichts",
    "ask2Hint": "Wir suchen zuerst per E-Mail nach einem vorhandenen Kontakt",
    "ask3": "Sie können jederzeit trennen",
    "ask3Hint": "Bereits angelegte Kontakte bleiben in {service}",
    "connected": "Verbunden",
    "auto": "Jede neue Anfrage geht automatisch an {service}.",
    "toName": "Name des Kontakts",
    "toNote": "Notiz",
    "pageName": "Name der Seite",
    "toSource": "Quelle",
    "testMade": "Wir haben einen Testkontakt „{name}“ angelegt. Sie können ihn in {service} löschen.",
    "handedOver": "Übergeben"
  },
  "reason": {
    "denied": "Der Zugriff wurde nicht erlaubt. Es hat sich nichts geändert.",
    "expired": "Das hat zu lange gedauert. Bitte verbinden Sie erneut.",
    "signInAgain": "{service} akzeptiert unseren Zugriff nicht mehr. Bitte verbinden Sie erneut.",
    "noAnswer": "{service} hat nicht geantwortet. Wir versuchen es erneut.",
    "rejected": "{service} hat diese Anfrage nicht angenommen. Bitte prüfen Sie dort die Pflichtfelder."
  },
  "salesforce": {
    "id": "Salesforce-Organisations-ID",
    "step1": "Öffnen Sie in Salesforce Setup, Company Information, und kopieren Sie die Organization ID.",
    "step2": "Schalten Sie Web-to-Lead ein und lassen Sie die reCAPTCHA-Prüfung aus.",
    "note": "Salesforce nimmt so bis zu 500 Leads pro Tag an und bestätigt sie nicht einzeln.",
    "testSent": "Wir haben einen Test-Lead „{name}“ gesendet. Salesforce bestätigt ihn nicht, sehen Sie also bei Ihren Leads nach.",
    "repeats": "Salesforce legt für jede Anfrage einen neuen Lead an. Was mit Wiederholungen geschieht, entscheiden die Duplikatregeln in Salesforce."
  }
};
export default messages;
