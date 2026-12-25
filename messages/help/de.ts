const copy = {
  title: "Hilfe-Center",
  lead: "Praktische Anleitungen zum Erstellen, Drucken und Verwalten Ihrer QR-Codes.",
  gettingStarted: "Erste Schritte",
  design: "Gestaltung und Druck",
  organization: "Pakete und Organisation",
  account: "Konto und Sicherheit",
  allGuides: "Alle Anleitungen",
  openTool: "Funktion öffnen",
  moreHelp: "Benötigen Sie weitere Hilfe?",
  faq: "Häufig gestellte Fragen",
  support: "Support kontaktieren",
  articles: {
    "create-free": {
      title: "Kostenlosen QR-Code erstellen",
      summary: "Erstellen Sie einen statischen Code ohne Konto und ohne Zahlung.",
      steps: [
        "Öffnen Sie den kostenlosen Generator und wählen Sie, was der Code öffnen soll.",
        "Füllen Sie die abgefragten Felder aus. Die Vorschau aktualisiert sich beim Tippen.",
        "Testen Sie den Code mit Ihrem Handy und wählen Sie dann PNG, SVG, PDF oder „Drucken“. Ein statischer Code lässt sich nach dem Druck nicht mehr ändern.",
      ],
    },
    "create-permanent": {
      title: "Dauerhaften QR-Code erstellen",
      summary: "Zahlen Sie einmal für einen Code, den Sie nach dem Druck ändern können.",
      steps: [
        "Öffnen Sie das Formular für dauerhafte Codes und wählen Sie den Inhaltstyp. Geben Sie für eine Website einen sicheren HTTPS-Link ein.",
        "Vergeben Sie auf Wunsch einen Namen und wählen Sie ein Design. Lesen und akzeptieren Sie die AGB und stimmen Sie der sofortigen Lieferung zu.",
        "Bezahlen Sie sicher oder lösen Sie vorhandenes Guthaben ein. Laden Sie den Code herunter und melden Sie sich mit der E-Mail-Adresse vom Kauf an, um ihn zu verwalten.",
      ],
    },
    "sign-in": {
      title: "Bei Ihrem Konto anmelden",
      summary: "Nutzen Sie einen einmaligen E-Mail-Link statt eines Passworts.",
      steps: [
        "Öffnen Sie die Anmeldeseite und geben Sie die E-Mail-Adresse ein, mit der Sie Ihre Codes gekauft haben.",
        "Wählen Sie „Anmeldelink senden“ und öffnen Sie die E-Mail auf diesem Gerät. Kommt sie nicht an, sehen Sie im Spam-Ordner nach.",
        "Öffnen Sie den Link einmal innerhalb einer Stunde. Ist er abgelaufen oder schon benutzt, fordern Sie einen neuen an.",
      ],
    },
    "edit-destination": {
      title: "Link eines gedruckten Codes ändern",
      summary: "Ändern Sie das Ziel, ohne den gedruckten QR-Code auszutauschen.",
      steps: [
        "Melden Sie sich an und suchen Sie den dauerhaften Website-Code unter „Meine Codes“.",
        "Öffnen Sie den Code. Wählen Sie „Link ändern“, geben Sie die neue HTTPS-Adresse ein und wählen Sie „Speichern“.",
        "Warten Sie etwa eine Minute und scannen Sie dann den gedruckten Code, um das neue Ziel zu prüfen.",
      ],
    },
    "edit-content": {
      title: "Gehostete QR-Code-Inhalte ändern",
      summary: "Aktualisieren Sie die Angaben eines dauerhaften Codes, der einen Kontakt, einen Text oder andere gehostete Inhalte öffnet.",
      steps: [
        "Suchen Sie unter „Meine Codes“ den dauerhaften Code, der gehostete Inhalte öffnet.",
        "Öffnen Sie den Code. Wählen Sie „Inhalt ändern“ und aktualisieren Sie die Felder für diesen Typ.",
        "Speichern Sie und testen Sie den ursprünglichen Code. Das Bild bleibt gleich, und wer scannt, sieht den aktualisierten Inhalt.",
      ],
    },
    "style-qr-code": {
      title: "QR-Code gestalten",
      summary: "Passen Sie Farben, Formen, Logo und Rahmen an, ohne das Ziel zu ändern.",
      steps: [
        "Wählen Sie im Generator einen fertigen Stil oder öffnen Sie „Weitere Einstellungen“ für einzelne Optionen.",
        "Halten Sie den Code dunkel auf hellem Hintergrund. Fügen Sie Logo oder Rahmen nur hinzu, wenn die Vorschau lesbar bleibt.",
        "Öffnen Sie einen bestehenden dauerhaften Code unter „Meine Codes“, wählen Sie „Design“, passen Sie das Design an, speichern Sie es und laden Sie das neue Bild herunter.",
      ],
    },
    "download-qr-code": {
      title: "QR-Code-Bilder herunterladen",
      summary: "Wählen Sie das passende Bild- oder Dokumentformat.",
      steps: [
        "Füllen Sie das Generatorformular aus oder öffnen Sie einen gekauften Code unter „Meine Codes“.",
        "Wählen Sie „PNG herunterladen“ für ein Bild oder SVG für eine frei skalierbare Grafik.",
        "Öffnen Sie bei einem gekauften Code „PDF und Druck“ für PDF und „Drucken“. Das PDF übernimmt nur die Farben. Für Formen, Logo und Rahmen nutzen Sie SVG oder „Drucken“.",
      ],
    },
    "print-qr-code": {
      title: "QR-Code drucken",
      summary: "Bereiten Sie einen Code für ein Plakat, eine Tischkarte oder einen Aufkleberbogen vor.",
      steps: [
        "Wählen Sie im kostenlosen Generator oder nach dem Öffnen eines Codes und „PDF und Druck“ unter „Meine Codes“ die Druckgröße (A4, A5, Visitenkarte oder Aufkleber) und dann PDF oder „Drucken“.",
        "Für eine eigene Druckvorlage laden Sie den Code als SVG oder PNG herunter und setzen ihn dort ein.",
        "Lassen Sie den freien Rand um den Code stehen, drucken Sie ein Muster in Originalgröße und scannen Sie es vor der Auflage.",
      ],
    },
    "test-qr-code": {
      title: "QR-Code testen",
      summary: "Prüfen Sie die Lesbarkeit vor dem Druck mit einem echten Handy.",
      steps: [
        "Stellen Sie den Code fertig und achten Sie auf die Vorschau und auf Hinweise zu Kontrast und Scanbarkeit.",
        "Scannen Sie die Vorschau am Bildschirm mit der Handykamera und prüfen Sie den Link oder Inhalt.",
        "Drucken Sie ein Muster in Originalgröße und testen Sie es bei normalem Licht. Lässt es sich nicht scannen, machen Sie den Code größer, nehmen Sie dunklere Farben oder verzichten Sie auf Verzierungen.",
      ],
    },
    "buy-pack": {
      title: "Code-Paket kaufen",
      summary: "Laden Sie Ihr Konto mit einer Zahlung mit Guthaben für dauerhafte Codes auf.",
      steps: [
        "Öffnen Sie die Seite mit den Paketen und wählen Sie 10 oder 50 Codes.",
        "Lesen Sie Preis und AGB, stimmen Sie der sofortigen Lieferung zu und wählen Sie die Kaufschaltfläche.",
        "Schließen Sie die Zahlung ab. Melden Sie sich mit der E-Mail-Adresse vom Kauf an, um das Guthaben unter „Meine Codes“ zu sehen. Guthaben verfällt nicht.",
      ],
    },
    "use-credits": {
      title: "Code mit Guthaben erstellen",
      summary: "Lösen Sie ein Guthaben ein, statt einen weiteren Code zu bezahlen.",
      steps: [
        "Melden Sie sich mit der E-Mail-Adresse an, zu der das Guthaben gehört.",
        "Wählen Sie unter „Meine Codes“ die Schaltfläche „Neuer dauerhafter Code“ und füllen Sie die Felder aus.",
        "Wählen Sie „1 Guthaben einlösen“ statt der Zahlung. Laden Sie den Code herunter und verwalten Sie ihn unter „Meine Codes“.",
      ],
    },
    "bulk-csv": {
      title: "Viele Codes aus einer CSV-Datei erstellen",
      summary: "Erstellen Sie mehrere dauerhafte Website-Codes mit Ihrem Guthaben.",
      steps: [
        "Melden Sie sich an und wählen Sie unter „Meine Codes“ die Schaltfläche „Viele erstellen“.",
        "Laden Sie eine CSV-Datei mit höchstens 1.000 Zeilen hoch, mit einer Spalte url oder link und optional name, oder fügen Sie einen Link pro Zeile ein. Jeder Link muss mit HTTPS beginnen. Öffnen Sie Dateiformat für Hinweise oder laden Sie das CSV-Beispiel herunter.",
        "Prüfen Sie, ob Sie ein Guthaben pro Zeile haben, und wählen Sie „Codes erstellen“. Korrigieren Sie gemeldete Zeilen und senden Sie erneut ab. Laden Sie das ZIP mit SVG- und PNG-Bildern, der Link-Tabelle und einem PDF-Bericht herunter.",
      ],
    },
    "find-codes": {
      title: "Codes im Dashboard finden",
      summary: "Suchen und filtern Sie dauerhafte Codes, auch archivierte.",
      steps: [
        "Melden Sie sich an, öffnen Sie „Meine Codes“ und dann „Suche und Filter“.",
        "Geben Sie unter „Codes suchen“ einen Namen, einen Kurzcode oder ein Ziel ein. Die Ergebnisse aktualisieren sich beim Tippen.",
        "Filtern Sie nach Ordner, Tag oder Status. Mit „Zurücksetzen“ sehen Sie wieder alle Codes. Klappen Sie bei Bedarf den Bereich „Archiviert“ auf.",
      ],
    },
    "organize-codes": {
      title: "Codes mit Ordnern und Tags organisieren",
      summary: "Gruppieren Sie Codes, ohne gedruckte Links zu verändern.",
      steps: [
        "Öffnen Sie „Meine Codes“ und klappen Sie „Ordner und Tags verwalten“ auf.",
        "Erstellen Sie einen Ordner oder Tag. Vorhandene ändern Sie mit „Umbenennen“ oder „Löschen“.",
        "Öffnen Sie den Code, wählen Sie „Ordner und Tags“, dann höchstens einen Ordner und beliebig viele Tags und zuletzt „Speichern“. Wenn Sie einen Ordner oder Tag löschen, bleiben die Codes erhalten.",
      ],
    },
    "archive-code": {
      title: "Code archivieren oder zurückholen",
      summary: "Blenden Sie einen Code aus der aktiven Liste aus, ohne ihn zu stoppen.",
      steps: [
        "Suchen und öffnen Sie den Code unter „Meine Codes“ und wählen Sie „Archivieren“.",
        "Der Code leitet weiterhin weiter. Sie finden ihn im Bereich „Archiviert“ oder über den Statusfilter „Archiviert“.",
        "Mit „Wieder aktivieren“ kehrt er in die Liste der aktiven Codes zurück.",
      ],
    },
    "export-data": {
      title: "Codes und Daten exportieren",
      summary: "Sichern Sie Kurzlinks, Ziele und Bestellungen als eigene Kopie.",
      steps: [
        "Melden Sie sich an, öffnen Sie „Meine Codes“ und klappen Sie „Ihre Daten“ auf.",
        "Wählen Sie „Codes, CSV“ für eine Tabelle oder „Codes und Bestellungen, JSON“ für Codes und Bestellungen.",
        "Wenn Sie auch die Code-Bilder und die Link-Tabelle als ZIP möchten, wählen Sie „Alle herunterladen“ oberhalb der Codes.",
      ],
    },
    receipts: {
      title: "Beleg oder Rechnung mit MwSt. erhalten",
      summary: "Finden und drucken Sie den Beleg für einen Kauf.",
      steps: [
        "Geben Sie beim Bezahlen bei Bedarf Ihre Firma und Ihre USt-IdNr. an.",
        "Melden Sie sich mit der E-Mail-Adresse vom Kauf an und wählen Sie unter „Meine Codes“ den Punkt „Belege“.",
        "Wählen Sie beim passenden Kauf „Öffnen“ und dann „Drucken oder als PDF speichern“.",
      ],
    },
    "scan-statistics": {
      title: "Scan-Statistik ansehen oder abschalten",
      summary: "Sehen Sie tägliche Scan-Zahlen oder schalten Sie die Zählung für einen Code aus.",
      steps: [
        "Suchen Sie unter „Meine Codes“ einen dauerhaften Code und öffnen Sie „Scans“.",
        "Wählen Sie einen Zeitraum und sehen Sie sich die Summen nach Tag, Land, Gerät und System an. Die Tage richten sich nach UTC.",
        "Mit „Zählung ausschalten“ werden neue Scans nicht mehr gezählt, der Code funktioniert weiter. Mit „Zählung einschalten“ geht es weiter. Auf derselben Seite verwalten Sie auch die wöchentlichen E-Mails.",
      ],
    },
    "manage-subscription": {
      title: "Abonnement verwalten oder kündigen",
      summary: "Ändern Sie Business oder Agency, ohne Ihre Codes zu verlieren.",
      steps: [
        "Melden Sie sich an und suchen Sie Ihren Tarif unter „Meine Codes“.",
        "Wählen Sie „Verwalten“ neben Ihrem Tarif, um das Abrechnungsportal zu öffnen. Prüfen und bestätigen Sie dort die Änderung oder Kündigung.",
        "Nach einer Kündigung bleiben die Werkzeuge des Tarifs bis zum Ende des bezahlten Zeitraums verfügbar. Ihre Codes und Ihr ungenutztes Guthaben behalten Sie.",
      ],
    },
    "report-abuse": {
      title: "Unsicheren QR-Code melden",
      summary: "Sagen Sie uns Bescheid, wenn einer unserer Codes auf schädliche Inhalte führt.",
      steps: [
        "Öffnen Sie „QR-Code melden“ in der Fußzeile. Geben Sie den Kurzlink ein, der unter dem Code steht.",
        "Wählen Sie einen Grund und beschreiben Sie auf Wunsch, was passiert ist. Geben Sie eine E-Mail-Adresse an, wenn Sie eine Antwort möchten.",
        "Wählen Sie „Meldung senden“. Ein Mensch prüft jede Meldung innerhalb von 24 Stunden. Haben Sie auf der schädlichen Seite Anmeldedaten eingegeben, ändern Sie Ihr Passwort. Bei Kartendaten rufen Sie Ihre Bank an.",
      ],
    },
  },
};
export default copy;
