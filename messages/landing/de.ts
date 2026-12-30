const de = {
  breadcrumbHome: "Startseite",
  stepsHeading: "So geht’s",
  faqHeading: "Fragen",
  typesHeading: "Alle kostenlosen QR-Code-Typen",
  usesHeading: "QR-Codes für Ihr Unternehmen",
  directoryIntro: "Jeder Typ ist kostenlos, ohne Anmeldung und ohne Wasserzeichen. Laden Sie PNG, SVG oder ein druckfertiges PDF herunter.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Website / URL",
      title: "QR-Code für einen Link erstellen, gratis, ohne Anmeldung",
      description:
        "Machen Sie aus jedem Link kostenlos einen QR-Code. Ohne Anmeldung, Wasserzeichen oder Ablaufdatum. Laden Sie PNG, SVG oder druckfertiges PDF herunter und testen Sie den Code vor dem Druck.",
      h1: "Kostenloser URL-QR-Code-Generator",
      intro: "Link einfügen und einen QR-Code erhalten, der ihn öffnet. Kostenlos, ohne Konto und ohne Ablaufdatum.",
      steps: [
        "Fügen Sie die vollständige Webadresse ein, die mit https:// beginnt.",
        "Scannen Sie die Vorschau mit der Handykamera und prüfen Sie, ob sich die richtige Seite öffnet.",
        "Laden Sie PNG für den Bildschirm, SVG für die Gestaltung oder PDF für den Druck herunter.",
      ],
      sections: [
        {
          heading: "Statisch oder dauerhaft: vor dem Druck entscheiden",
          paragraphs: [
            "Ein kostenloser URL-Code speichert den Link im Bild selbst. Er funktioniert für immer, auch ohne uns, kann aber nie auf eine andere Seite führen. Zieht die Seite um, ist der Code wertlos.",
            "Ein dauerhafter Code enthält stattdessen einen Kurzlink von uns. Sie können jederzeit ändern, wohin er führt, und sehen, wie oft er gescannt wird. In unseren AGB versprechen wir, dass er weiter funktioniert, auch wenn Sie nichts mehr bezahlen.",
          ],
        },
        {
          heading: "Kürzere Links ergeben bessere Codes",
          paragraphs: [
            "Jedes Zeichen bringt zusätzliche Quadrate. Ein langer Link mit Tracking-Parametern ergibt einen dichten Code, der sich aus der Entfernung schlechter scannen lässt. Entfernen Sie vor dem Druck alles Unnötige oder verwenden Sie einen dauerhaften Code: Sein Kurzlink hält das Bild einfach, egal wohin er führt.",
          ],
        },
      ],
      faq: [
        {
          q: "Läuft ein kostenloser URL-QR-Code ab?",
          a: "Nein. Der Link steht im Bild selbst. Auf unserer Seite gibt es nichts, was ablaufen oder abgeschaltet werden könnte.",
        },
        {
          q: "Kann ich den Link nach dem Druck ändern?",
          a: "Bei einem kostenlosen Code nicht. Wenn sich die Adresse ändern könnte, wählen Sie einen dauerhaften Code. Den können Sie jederzeit ändern.",
        },
        {
          q: "Erfassen Sie, wer meinen kostenlosen Code scannt?",
          a: "Nein. Ein kostenloser Code öffnet Ihren Link direkt, ohne Umweg über unsere Server.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "WLAN",
      title: "WLAN-QR-Code erstellen: Gäste verbinden sich per Scan",
      description:
        "Kostenloser WLAN-QR-Code: Gäste verbinden sich, ohne das Passwort einzutippen. Für iPhone und Android. Ohne Anmeldung, mit druckfertigem PDF.",
      h1: "Kostenloser WLAN-QR-Code-Generator",
      intro: "Gäste halten die Kamera auf den Code, tippen auf Verbinden und sind online. Kein Abtippen langer Passwörter.",
      steps: [
        "Geben Sie den Netzwerknamen genau so ein, wie er auf Ihrem Handy steht, mit Groß- und Kleinschreibung.",
        "Wählen Sie die Sicherheit (die meisten Router nutzen WPA2 oder WPA3) und geben Sie das Passwort ein.",
        "Scannen Sie die Vorschau, um sich zu verbinden, und drucken Sie den Code dann für Theke, Zimmer oder Kühlschranktür.",
      ],
      sections: [
        {
          heading: "Funktioniert mit iPhone und Android",
          paragraphs: [
            "Der Code nutzt das WLAN-Format, das die Kameras von iPhone (ab iOS 11) und Android direkt lesen. Eine App ist nicht nötig.",
            "Ihr Passwort steht nur im Bild. Wir bekommen es nie zu sehen, denn der Code entsteht in Ihrem Browser.",
          ],
        },
        {
          heading: "Passwort geändert?",
          paragraphs: [
            "Ein WLAN-Code enthält das Passwort selbst. Nach einer Änderung drucken Sie also einen neuen. Trennen Sie das Gäste-WLAN von dem Netz, das Ihre Kassen und Kameras nutzen.",
          ],
        },
      ],
      faq: [
        {
          q: "Ist es sicher, mein WLAN-Passwort in einen QR-Code zu packen?",
          a: "Wer ihn scannt, kann sich verbinden, genau wie jeder, der ein Passwort auf einer Karte liest. Für öffentlich ausgehängte Codes nutzen Sie am besten ein Gäste-WLAN.",
        },
        {
          q: "Warum bietet mein Handy keine Verbindung an?",
          a: "Prüfen Sie Netzwerknamen und Sicherheit. Beim Namen zählt die Groß- und Kleinschreibung, und ein WPA-Passwort hat mindestens 8 Zeichen.",
        },
        {
          q: "Funktioniert das auch mit versteckten Netzwerken?",
          a: "Ja. Setzen Sie das Häkchen bei „Verstecktes Netzwerk“, damit das Handy danach sucht.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Kontakt (vCard)",
      title: "vCard-QR-Code für Visitenkarten erstellen, kostenlos",
      description:
        "Erstellen Sie einen kostenlosen vCard-Code mit Ihren Kontaktdaten. Ein kompatibles Smartphone bietet an, sie zu speichern. Ohne Anmeldung; PDF zum Drucken.",
      h1: "Kostenloser vCard-QR-Code-Generator",
      intro: "Ein kompatibles Smartphone bietet nach dem Scan an, Ihre Kontaktdaten ohne erneutes Eintippen zu speichern.",
      steps: [
        "Füllen Sie die Angaben aus, die andere speichern sollen. Den Rest lassen Sie leer.",
        "Scannen Sie die Vorschau: Ihr Handy sollte anbieten, einen neuen Kontakt anzulegen.",
        "Laden Sie das Visitenkarten-PDF oder die SVG-Datei für Druckerei oder Gestaltung herunter.",
      ],
      sections: [
        {
          heading: "Weniger Felder, leichter zu scannen",
          paragraphs: [
            "Ein vCard-Code wächst mit jedem Feld. Name, Handynummer, E-Mail und Website passen mit 2 bis 3 cm gut auf eine Visitenkarte. Die Firma nehmen Sie nur auf, wenn man Sie damit leichter findet.",
          ],
        },
        {
          heading: "Ihre Daten bleiben bei Ihnen",
          paragraphs: [
            "Der Kontakt entsteht in Ihrem Browser und steht nur im Bild. Es wird nichts an uns übertragen, und der Code funktioniert auch dann noch, wenn es diese Website nicht mehr gibt.",
          ],
        },
      ],
      faq: [
        {
          q: "Welche Handys können einen vCard-QR-Code lesen?",
          a: "Die eingebaute Kamera auf dem iPhone und auf den meisten Android-Handys öffnet ihn als neuen Kontakt.",
        },
        {
          q: "Kann ich meine Nummer später ändern?",
          a: "Bei einer statischen vCard nicht, dann drucken Sie einen neuen Code. Wenn Sie öfter die Stelle wechseln, führen Sie einen dauerhaften Code lieber auf eine Profilseite im Internet.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "WhatsApp-QR-Code erstellen: mit einem Scan in den Chat",
      description:
        "Kostenloser WhatsApp-QR-Code, der einen Chat mit Ihrer Nummer und fertiger Nachricht öffnet. Für Läden, Restaurants und Dienstleister. Ohne Anmeldung und Wasserzeichen.",
      h1: "Kostenloser WhatsApp-QR-Code-Generator",
      intro: "Kunden scannen und landen im WhatsApp-Chat mit Ihnen. Die Nachricht ist schon getippt.",
      steps: [
        "Geben Sie Ihre WhatsApp-Nummer mit Ländervorwahl ein, zum Beispiel +49 1512 3456789.",
        "Ergänzen Sie eine fertige Nachricht, zum Beispiel: Hallo! Ich möchte gern einen Tisch reservieren.",
        "Scannen Sie zum Testen und drucken Sie den Code dann für Tür, Kassenbon oder Liefertüte.",
      ],
      sections: [
        {
          heading: "Mit einer vorausgefüllten Nachricht beginnen",
          paragraphs: [
            "Viele wissen nicht, was sie zuerst schreiben sollen. Eine kurze fertige Nachricht, etwa eine Reservierungsanfrage oder eine Frage zum Produkt, bringt das Gespräch in Gang. Vor dem Senden lässt sie sich noch ändern.",
          ],
        },
        {
          heading: "Funktioniert mit WhatsApp Business",
          paragraphs: [
            "Der Code nutzt den wa.me-Link von WhatsApp für private und Business-Konten. Testen Sie ihn auf einem Handy mit WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Warum heißt es, die Nummer sei nicht bei WhatsApp?",
          a: "Verwenden Sie die vollständige internationale Nummer ohne die führende Null, zum Beispiel +49 1512 statt 01512.",
        },
        {
          q: "Kann ich die Nummer später ändern?",
          a: "Ein kostenloser Code lässt sich nicht ändern. Wenn sich die Nummer ändern könnte, führen Sie einen dauerhaften Code auf den wa.me-Link und passen Sie ihn bei Bedarf an.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Text",
      title: "Text-QR-Code erstellen: funktioniert offline, kostenlos",
      description:
        "Kurzer Text im kostenlosen QR-Code: Anleitung, Türcode oder Seriennummer. Erscheint ohne Internet auf dem Handy. Ohne Anmeldung, als PNG, SVG und PDF.",
      h1: "Kostenloser Text-QR-Code-Generator",
      intro: "Eine kurze Anleitung, ein Code oder eine Notiz, die ohne Internet auf dem Handy erscheint.",
      steps: [
        "Tippen Sie den Text ein oder fügen Sie ihn ein. Kurz ist besser: Unter 300 Zeichen lässt er sich leicht scannen.",
        "Scannen Sie die Vorschau und sehen Sie genau das, was andere lesen werden.",
        "Laden Sie den Code herunter und drucken Sie ihn dort, wo die Information gebraucht wird.",
      ],
      sections: [
        {
          heading: "Wann reiner Text die richtige Wahl ist",
          paragraphs: [
            "Nutzen Sie Text an Orten ohne Empfang (Keller, Schiffe, abgelegene Standorte), für Seriennummern und Inventaretiketten oder für Anleitungen, die nie davon abhängen sollen, ob eine Website erreichbar ist.",
          ],
        },
        {
          heading: "Jede Sprache, jedes Alphabet",
          paragraphs: [
            "Der Text wird als UTF-8 gespeichert. Umlaute, Akzente, kyrillische, griechische und asiatische Schriften erscheinen auf modernen Handys genau wie eingegeben.",
          ],
        },
      ],
      faq: [
        {
          q: "Wie viel Text passt in einen QR-Code?",
          a: "Bei der Standard-Fehlerkorrektur M bis etwa 2.300 Byte (mit Logo weniger; ein Zeichen kann mehrere Byte belegen). Testen Sie Ihren Code. Für lange Texte besser eine Seite verlinken.",
        },
        {
          q: "Braucht das Handy Internet?",
          a: "Nein. Der Text steckt im Bild und erscheint sofort.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "E-Mail",
      title: "E-Mail-QR-Code mit Betreff und Nachricht erstellen",
      description:
        "Kostenloser QR-Code, der eine neue E-Mail mit Ihrer Adresse, Betreff und Nachricht öffnet. Für Feedback, Reservierungen und Support. Ohne Anmeldung.",
      h1: "Kostenloser E-Mail-QR-Code-Generator",
      intro: "Ein Scan öffnet eine neue E-Mail an Sie. Betreff und Nachricht sind schon ausgefüllt.",
      steps: [
        "Geben Sie die Adresse ein, an die die E-Mails gehen sollen.",
        "Ergänzen Sie einen Betreff zum Sortieren, zum Beispiel Feedback Tisch 12.",
        "Scannen Sie zum Test, ob sich Ihre Mail-App öffnet. Dann herunterladen und drucken.",
      ],
      sections: [
        {
          heading: "Am Betreff erkennen, woher die E-Mail kommt",
          paragraphs: [
            "Erstellen Sie für jeden Ort einen Code mit eigenem Betreff: Feedback Schaufenster, Feedback Kassenbon. So zeigt Ihr Postfach, welcher Platz am besten funktioniert, ganz ohne Tracking.",
          ],
        },
      ],
      faq: [
        {
          q: "Welche Mail-App öffnet sich?",
          a: "Die Standard-App des Handys: Mail auf dem iPhone, meist Gmail auf Android.",
        },
        {
          q: "Wird die E-Mail automatisch gesendet?",
          a: "Nein. Die Person sieht die ausgefüllte E-Mail und entscheidet selbst, ob sie sie sendet.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Anruf",
      title: "QR-Code für Telefonnummern: Anruf mit einem Scan",
      description:
        "Kostenloser QR-Code, der die Telefon-App mit Ihrer Nummer öffnet. Für Schilder, Fahrzeuge, Flyer und Ladentüren. Ohne Anmeldung und Wasserzeichen, als PDF.",
      h1: "Kostenloser QR-Code-Generator für Telefonnummern",
      intro: "Scannen, und das Handy ist bereit, Sie anzurufen. Kein Tippen, keine falschen Ziffern.",
      steps: [
        "Geben Sie die Nummer mit Ländervorwahl ein, damit sie auch für Gäste aus dem Ausland funktioniert.",
        "Scannen Sie die Vorschau: Die Telefon-App sollte sich mit Ihrer Nummer öffnen.",
        "Drucken Sie den Code auf Fahrzeug, Schild oder Flyer.",
      ],
      sections: [
        {
          heading: "Gut für Orte, an denen es alle eilig haben",
          paragraphs: [
            "Ein Telefon-Code fügt die eingegebene Nummer ein. Die Person entscheidet selbst, wann sie anruft; testen Sie die Nummer vor dem Druck.",
          ],
        },
      ],
      faq: [
        {
          q: "Wird sofort angerufen?",
          a: "Auf einem kompatiblen Handy öffnet sich die Telefon-App mit der Nummer; die Person entscheidet, ob sie anruft.",
        },
        {
          q: "Geht auch eine Festnetznummer?",
          a: "Ja. Jede wählbare Nummer funktioniert, Mobilfunk oder Festnetz.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "SMS-QR-Code erstellen: Nachricht mit einem Scan",
      description:
        "Kostenloser SMS-QR-Code, der eine Nachricht mit Ihrer Nummer und fertigem Text öffnet. Für Anmeldungen, Abstimmungen, Stichwörter und Support. Keine Anmeldung nötig.",
      h1: "Kostenloser SMS-QR-Code-Generator",
      intro: "Scannen, und eine SMS an Sie ist versandbereit. Der Text steht schon da.",
      steps: [
        "Geben Sie die Telefonnummer oder Kurzwahl ein, an die die Nachrichten gehen.",
        "Ergänzen Sie die Nachricht, zum Beispiel ein Stichwort wie DABEI.",
        "Testen Sie den Code mit Ihrem Handy und drucken Sie ihn dann.",
      ],
      sections: [
        {
          heading: "Stichwörter ohne Tippfehler",
          paragraphs: [
            "Ein Code kann das genaue Schlüsselwort vorausfüllen, sodass die Person es nicht eintippen muss.",
          ],
        },
      ],
      faq: [
        {
          q: "Wird die Nachricht automatisch gesendet?",
          a: "Nein. Die Nachrichten-App öffnet sich fertig ausgefüllt, und die Person tippt selbst auf Senden.",
        },
        {
          q: "Kostet das die Person etwas?",
          a: "Es gilt ihr normaler SMS-Tarif, genau wie beim Tippen von Hand.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Standort",
      title: "Standort-QR-Code erstellen: genauer Punkt auf der Karte",
      description:
        "Kostenloser Standort-QR-Code, der einen genauen Punkt auf der Karte öffnet. Für Eingänge, Parkplätze, Events und Lieferungen. Für iPhone und Android.",
      h1: "Kostenloser Standort-QR-Code-Generator",
      intro: "Führen Sie andere genau an die richtige Stelle: zum Eingang, zum Parkplatz, zum Treffpunkt.",
      steps: [
        "Halten Sie in Google Maps die genaue Stelle gedrückt und kopieren Sie die beiden angezeigten Zahlen.",
        "Fügen Sie sie in das erste Feld ein. Wir teilen sie für Sie auf.",
        "Scannen Sie die Vorschau, prüfen Sie den Punkt auf der Karte und drucken Sie den Code.",
      ],
      sections: [
        {
          heading: "Warum ein Kartenlink und nicht geo:",
          paragraphs: [
            "Der Generator nutzt einen Google-Maps-Weblink mit Ihren Koordinaten, der sich auf kompatiblen Geräten in der App oder im Browser öffnen lässt.",
          ],
        },
        {
          heading: "Wählen Sie einen Punkt auf der Karte",
          paragraphs: [
            "Mit Koordinaten wählen Sie eine Tür, Laderampe oder ein Tor. Die Genauigkeit hängt von den eingegebenen Koordinaten und der Karte ab; testen Sie die Markierung vor dem Druck.",
          ],
        },
      ],
      faq: [
        {
          q: "Welche Karten-App öffnet sich?",
          a: "Google Maps, falls installiert. Sonst zeigt der Browser die Karte.",
        },
        {
          q: "Kann ich den Punkt später verschieben?",
          a: "Bei einem kostenlosen Code nicht. Für Veranstaltungen, die jedes Jahr woanders stattfinden, nehmen Sie einen dauerhaften Code und aktualisieren den Link.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Dynamischer QR-Code",
      title: "Dynamischer QR-Code: nach dem Druck änderbar, einmal zahlen",
      description:
        "Dynamischer QR-Code, nach dem Druck änderbar, mit Scan-Statistik. Einmalig {price}, kein Abo. Funktioniert weiter, auch wenn Sie nichts mehr zahlen.",
      h1: "Dynamische QR-Codes, die immer funktionieren",
      intro: "Ändern Sie nach dem Druck, wohin der Code führt, und sehen Sie die Scans. Einmal zahlen. Probieren Sie gleich hier zuerst die kostenlose statische Version aus.",
      steps: [
        "Erstellen und testen Sie unten einen kostenlosen Code, um zu sehen, wie er aussieht.",
        "Wenn Sie drucken möchten, machen Sie ihn für einmalig {price} dauerhaft.",
        "Ändern Sie das Ziel im Dashboard, wann immer Sie wollen.",
      ],
      sections: [
        {
          heading: "Was passiert, wenn Zahlungen enden?",
          paragraphs: [
            "Prüfen Sie vor dem Druck eines Abo-Codes, was bei ausbleibenden Zahlungen passiert. Wird die Weiterleitung deaktiviert, müssen Sie eventuell verlängern oder neu drucken.",
            "Unsere dauerhaften Codes bezahlen Sie einmal. Archivieren oder ein beendeter Tarif stoppen niemals einen Code. Das steht in unseren AGB, und automatische Tests in unserer Software sichern diese Regel ab. Nur Missbrauch, eine vollständige Rückerstattung oder ein Zahlungsstreit können einen bezahlten Code stoppen.",
          ],
        },
        {
          heading: "Das bekommen Sie",
          paragraphs: [
            "Einen Kurzlink von uns im Bild, damit der Code einfach und leicht scanbar bleibt. Das Ziel ändern Sie jederzeit. Sie sehen die Scan-Zahlen. Für Agenturen und Produktreihen gibt es Pakete mit 10 und 50 Codes.",
          ],
        },
      ],
      faq: [
        {
          q: "Was passiert, wenn ich den Dienst nicht mehr nutze?",
          a: "Ihr Code leitet weiter auf den letzten Link, den Sie eingestellt haben. Genau darum geht es uns.",
        },
        {
          q: "Gibt es eine monatliche Gebühr?",
          a: "Nein. Eine Zahlung pro Code. Optionale Team-Tarife bringen zusätzliche Werkzeuge, und die Codes funktionieren auch nach dem Ende eines Tarifs weiter.",
        },
        {
          q: "Kann ich einen vorhandenen kostenlosen Code dynamisch machen?",
          a: "Nein. Ein kostenloser Code enthält den Link selbst. Ein dauerhafter Code ist ein neues Bild, das Sie einmal drucken.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Speisekarten",
      title: "QR-Code für die Speisekarte: ändern ohne Neudruck",
      description:
        "QR-Code für Ihre Speisekarte: kostenlos und statisch oder dauerhaft, damit Sie ihn jederzeit auf die neue Karte führen, ohne Tischkarten neu zu drucken.",
      h1: "QR-Code für Ihre Speisekarte",
      intro: "Bringen Sie den Link zu Ihrer Speisekarte auf jeden Tisch. Mit einem dauerhaften Code drucken Sie nie neu, wenn sich die Karte ändert.",
      steps: [
        "Fügen Sie den Link zu Ihrer Speisekarte oder zum PDF ein.",
        "Wählen Sie unter „Druckgröße“ die A5-Tischkarte und laden Sie das PDF herunter.",
        "Testen Sie den Code vom Platz aus: bei gedämpftem Licht, das Handy auf Armlänge.",
      ],
      sections: [
        {
          heading: "Speisekarten ändern sich. Tischkarten sollten es nicht müssen.",
          paragraphs: [
            "Ändert sich die Menüadresse, öffnet ein statischer Code weiterhin die alte Adresse. Mit einem dauerhaften Code ändern Sie das Ziel, ohne die Tischkarte auszutauschen.",
          ],
        },
        {
          heading: "Drucktipps für Tische",
          paragraphs: [
            "Der Code sollte mindestens 3 cm breit sein, dunkel auf hellem Hintergrund, mit deutlichem Rand. Laminierte Karten spiegeln: Testen Sie sie bei Ihrer Beleuchtung, bevor Sie eine größere Menge drucken.",
          ],
        },
      ],
      faq: [
        {
          q: "Kann ich auf eine Speisekarte als PDF verlinken?",
          a: "Ja. Laden Sie das PDF auf Ihre Website oder zu einem Dateidienst hoch und verwenden Sie den Link. Mit einem dauerhaften Code tauschen Sie den PDF-Link aus, wenn sich die Karte ändert.",
        },
        {
          q: "Wie groß sollte der Code auf dem Tisch sein?",
          a: "3 bis 5 cm reichen zum Scannen vom Platz aus. Auf unserer A5-Tischkarte ist er 8 cm groß.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Visitenkarten",
      title: "QR-Code für Visitenkarten: Kontakt per Scan speichern",
      description:
        "Ein QR-Code auf der Visitenkarte, und andere speichern Ihre Daten mit einem Scan. Kostenloser vCard-Code, druckfertiges PDF, ohne Anmeldung.",
      h1: "QR-Code für Ihre Visitenkarte",
      intro: "Ein kompatibles Smartphone bietet nach dem Scan an, Ihre Kontaktdaten ohne erneutes Eintippen zu speichern.",
      steps: [
        "Füllen Sie die Angaben aus, die gespeichert werden sollen.",
        "Wählen Sie unter „Druckgröße“ die Visitenkarte und laden Sie PDF oder SVG herunter.",
        "Senden Sie die SVG-Datei an Druckerei oder Gestaltung: Sie bleibt in jeder Größe scharf.",
      ],
      sections: [
        {
          heading: "Kontakt oder Link?",
          paragraphs: [
            "Ein Kontakt-Code speichert Ihre Daten direkt und funktioniert offline. Ein Link-Code zu einem Online-Profil kann mehr zeigen, und mit einem dauerhaften Code ändern Sie ihn auch noch nach dem Druck der Karten.",
          ],
        },
        {
          heading: "Größe auf der Karte",
          paragraphs: [
            "Unsere Visitenkartenvorlage verwendet einen 3,5 cm großen Code. Lesbarkeit hängt von Daten, Druck und Licht ab; testen Sie ein Muster in der vorgesehenen Größe.",
          ],
        },
      ],
      faq: [
        {
          q: "Funktioniert das auf dem iPhone?",
          a: "Ja. Die iPhone-Kamera liest Kontakt-Codes und bietet an, den Kontakt hinzuzufügen.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Google-Bewertungen",
      title: "QR-Code für Google-Bewertungen: Bewertungsformular öffnen",
      description:
        "Ein QR-Code, der Ihr Google-Bewertungsformular mit einem Scan öffnet. Für Kassenbon, Tisch und Theke. Kostenlos, ohne Anmeldung, mit druckfertigem PDF.",
      h1: "QR-Code für Google-Bewertungen",
      intro: "Zufriedene Kunden scannen und landen direkt im Bewertungsformular. Niemand muss Ihr Unternehmen erst suchen.",
      steps: [
        "Öffnen Sie im Google-Unternehmensprofil die Funktion zum Bitten um Rezensionen und kopieren Sie den Link.",
        "Fügen Sie ihn hier ein und scannen Sie die Vorschau, um zu prüfen, ob sich das Formular öffnet.",
        "Drucken Sie den Code für Kassenbons, Tischkarten oder die Theke.",
      ],
      sections: [
        {
          heading: "Im richtigen Moment fragen",
          paragraphs: [
            "Am besten fragen Sie direkt nach einem guten Erlebnis: an der Kasse, auf dem Bon, am Tisch mit der Rechnung. Ein Code dort spart jeden Schritt zwischen „Ich sollte eine Bewertung schreiben“ und dem Formular.",
          ],
        },
        {
          heading: "Fair bleiben",
          paragraphs: [
            "Google erlaubt weder Belohnungen für Bewertungen noch, nur zufriedene Kunden zu fragen. Fragen Sie alle, und lassen Sie den Code es einfach machen.",
          ],
        },
      ],
      faq: [
        {
          q: "Wo finde ich meinen Bewertungslink?",
          a: "In Ihrem Google-Unternehmensprofil: Öffnen Sie die Funktion, mit der Sie um Rezensionen bitten oder mehr Rezensionen erhalten, und kopieren Sie den angezeigten Link.",
        },
        {
          q: "Kann sich der Link ändern?",
          a: "Bewertungslinks von Google bleiben meist gleich. Falls Sie umziehen oder den Namen ändern könnten, aktualisieren Sie ihn mit einem dauerhaften Code ohne Neudruck.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Verpackungen und Etiketten",
      title: "QR-Code für Verpackungen und Etiketten, die lange halten",
      description:
        "QR-Codes für Verpackungen: Link nach dem Druck ändern, einmal zahlen. Codes werden nur bei Missbrauch, vollständiger Rückerstattung oder einem Zahlungsstreit deaktiviert. Pakete mit 10 oder 50 Codes.",
      h1: "QR-Codes für Verpackungen und Etiketten",
      intro: "Eine Verpackung kann jahrelang im Regal stehen. Der Code darauf muss genauso lange funktionieren.",
      steps: [
        "Überlegen Sie, wohin der Code führen soll: Anleitung, Rezepte, Garantie, Nachbestellung.",
        "Erstellen Sie einen dauerhaften Code, damit Sie diese Seite später ändern können.",
        "Laden Sie SVG oder PDF für die Verpackungsgestaltung herunter.",
      ],
      sections: [
        {
          heading: "Warum Verpackungen dauerhafte Codes brauchen",
          paragraphs: [
            "Ändert sich eine Webadresse, öffnet ein statischer Code weiterhin die alte Adresse. Mit einem dauerhaften Code ändern Sie das Ziel, ohne das Etikett zu ersetzen.",
            "Ein bezahlter Code funktioniert auch dann weiter, wenn Sie uns nichts mehr bezahlen. Nur Missbrauch, eine vollständige Rückerstattung oder ein Zahlungsstreit können ihn stoppen, wie in unseren Bedingungen erklärt.",
          ],
        },
        {
          heading: "Druckqualität",
          paragraphs: [
            "Verwenden Sie SVG oder das Vektor-PDF: So druckt die Druckerei in jeder Größe exakte Quadrate. Auf kleinen Etiketten sollte der Code mindestens 1,5 cm groß sein und einen freien Rand von 4 Quadraten haben.",
          ],
        },
      ],
      faq: [
        {
          q: "Wir haben viele Produkte. Gibt es einen Mengenpreis?",
          a: "Ja. Es gibt Pakete mit 10 und 50 dauerhaften Codes, die Sie gesammelt und per CSV-Import erstellen können.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "GS1 Digital Link erstellen, kostenlos und ohne Anmeldung",
      description:
        "QR-Code mit GS1 Digital Link für Ihr Produkt, kostenlos. GTIN und Website eingeben, Ziffern prüfen, als SVG, PNG oder PDF für die Verpackung laden.",
      h1: "Kostenloser QR-Code-Generator für GS1 Digital Link",
      intro: "Bringen Sie Ihre Produktnummer in einen QR-Code, den Smartphones als Webseite öffnen und dafür vorbereitete Kassen wie einen Strichcode lesen.",
      steps: [
        "Geben Sie die Nummer unter dem Strichcode Ihres Produkts (die GTIN) und Ihre Website ein.",
        "Öffnen Sie den Link und prüfen Sie, ob Ihre Website die richtige Seite zeigt.",
        "Laden Sie SVG oder PDF für die Verpackungsgestaltung herunter und testen Sie ein gedrucktes Muster.",
      ],
      sections: [
        {
          heading: "Ein Code für Kundschaft und Kasse",
          paragraphs: [
            "Ein GS1 Digital Link ist eine normale Webadresse, in der die Produktnummer nach einem festen Standard steht. Ein Smartphone öffnet die Seite. Eine dafür vorbereitete Kasse liest die Nummer.",
            "GS1 und seine Partner möchten, dass Geschäfte weltweit diese Codes bis Ende 2027 lesen können. Viele Kassen können das noch nicht. Lassen Sie deshalb den üblichen Strichcode auf der Verpackung, und fragen Sie die Händler, die Ihr Produkt verkaufen, bevor Sie ihn entfernen.",
          ],
        },
        {
          heading: "Ihre Domain, Ihr Link",
          paragraphs: [
            "Der Link nutzt Ihre eigene Website, der Code hängt also nicht von uns ab. Ihre Website bestimmt, was die Seite zeigt, und Sie können die Seite auch nach dem Druck ändern. Die Adresse selbst lässt sich nicht ändern. Behalten Sie deshalb die Domain.",
          ],
        },
      ],
      faq: [
        {
          q: "Woher bekomme ich eine GTIN?",
          a: "Von der GS1-Organisation in Ihrem Land. Wenn Ihr Produkt schon einen Strichcode hat, ist die GTIN die Nummer darunter. Wir vergeben und verkaufen keine Nummern.",
        },
        {
          q: "Was ist, wenn ich keine Website habe?",
          a: "Sie brauchen eine Domain, die den Link öffnet. Auch GS1 betreibt eine: id.gs1.org. Fragen Sie vor dem Druck bei Ihrer GS1-Organisation nach, ob Ihr Produkt dort geöffnet werden kann.",
        },
        {
          q: "Ist ein dauerhafter Code von Ihnen ein GS1 Digital Link?",
          a: "Derzeit nicht. Ein dauerhafter Code enthält unseren Kurzlink, aber nicht die Produktnummer. Ihre Kundschaft kann ihn scannen, eine Kasse kann das Produkt daraus aber nicht ablesen.",
        },
        {
          q: "Wie prüfen Sie den Link?",
          a: "Wir prüfen die letzte Ziffer der Nummer und bauen den Link nach dem GS1-Standard auf. In unseren Tests durchlaufen die Links das von GS1 veröffentlichte Open-Source-Prüfprogramm. Wir sind nicht mit GS1 verbunden.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Events und Plakate",
      title: "QR-Code für Veranstaltungen, Plakate und Flyer",
      description:
        "QR-Codes für Plakate, Flyer und Tickets. Führen Sie zu Karten, Programm oder Lageplan. Kostenlos, oder dauerhaft, damit das Plakat auch nächstes Jahr gilt.",
      h1: "QR-Codes für Veranstaltungen und Plakate",
      intro: "Führen Sie vom Plakat zu Tickets, Programm oder Lageplan, und immer auf die richtige Seite.",
      steps: [
        "Fügen Sie den Link zu den Tickets oder zur Veranstaltungsseite ein.",
        "Wählen Sie unter „Druckgröße“ das A4-Plakat und laden Sie das PDF herunter.",
        "Testen Sie den Code aus zwei Metern Entfernung, so wie andere das Plakat sehen.",
      ],
      sections: [
        {
          heading: "Die Größe richtet sich nach der Entfernung",
          paragraphs: [
            "Als Faustregel sollte der Code etwa ein Zehntel der Scan-Entfernung groß sein: 10 cm bei 1 Meter, 20 cm bei 2 Metern. Unser A4-Plakat nutzt 12 cm.",
          ],
        },
        {
          heading: "Wiederkehrende Veranstaltungen",
          paragraphs: [
            "Ein dauerhafter Code führt jetzt auf die Seite dieses Jahres und später auf die des nächsten. Banner, Roll-ups und Aufkleber funktionieren weiter.",
          ],
        },
      ],
      faq: [
        {
          q: "Kann ich auf einen Ticketshop verlinken?",
          a: "Ja. Jeder https-Link funktioniert: Eventbrite, Ticketmaster, Ihre eigene Website.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Immobilienschilder",
      title: "QR-Code für Immobilienschilder und Exposés",
      description:
        "Ein QR-Code auf dem Schild „Zu verkaufen“ oder „Zu vermieten“ öffnet das Exposé. Nach dem Verkauf führt er zum nächsten Objekt. Einmal zahlen, kein Abo.",
      h1: "QR-Codes für Makler-Schilder",
      intro: "Wer vorbeigeht, scannt das Schild und sieht sofort Exposé, Fotos und Preis.",
      steps: [
        "Fügen Sie den Link zum Exposé ein.",
        "Machen Sie den Code dauerhaft, damit Sie das Schild beim nächsten Objekt wieder verwenden können.",
        "Laden Sie PDF oder SVG für den Schilderhersteller herunter.",
      ],
      sections: [
        {
          heading: "Ein Schild, viele Objekte",
          paragraphs: [
            "Schilder kosten Geld und werden wiederverwendet. Mit dauerhaften Codes führt jedes Schild zum aktuellen Exposé, und Sie können dem Verkäufer zeigen, wie oft es gescannt wurde.",
          ],
        },
      ],
      faq: [
        {
          q: "Wie groß sollte der Code auf dem Schild sein?",
          a: "Mindestens 15 cm, damit er sich vom Gehweg aus scannen lässt. Mit SVG kann der Schilderhersteller ihn ohne Unschärfe vergrößern.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "Seite für einen QR-Code",
      "title": "QR-Code mit eigener Landingpage, ohne Website",
      "description": "QR-Code, der Ihre eigene Seite öffnet: Bild, Name, Anruf, Karte und Öffnungszeiten. Keine Website nötig. Einmalig {price}, jederzeit änderbar.",
      "h1": "Ein QR-Code mit eigener Seite",
      "intro": "Keine Website? Nach dem Scan sehen Menschen, wer Sie sind, ob Sie geöffnet haben und wie man Sie erreicht.",
      "steps": [
        "Wählen Sie Bild und Farbe oder laden Sie ein eigenes Foto hoch.",
        "Ergänzen Sie Name, kurzen Text, Kontaktbuttons und Öffnungszeiten.",
        "Laden Sie den Code herunter, drucken Sie ihn und ändern Sie die Seite, wann Sie möchten."
      ],
      "sections": [
        {
          "heading": "Gemacht für das Telefon in der Hand",
          "paragraphs": [
            "Die Seite zeigt sofort, ob Sie heute geöffnet haben. Ein Tipp ruft Sie an oder öffnet die Karte. Keine Werbung, keine Cookies, nichts zu installieren."
          ]
        },
        {
          "heading": "Eine Zahlung, und die Seite bleibt",
          "paragraphs": [
            "Die Seite gehört zu jedem dauerhaften Code für {price}. Dafür fällt keine Monatsgebühr an. Ändern Sie sie, so oft Sie möchten. Der gedruckte Code bleibt gleich."
          ]
        }
      ],
      "faq": [
        {
          "q": "Brauche ich eine Website?",
          "a": "Nein. Wir hosten die Seite. Wenn Sie später eine Website haben, stellen Sie denselben Code darauf um."
        },
        {
          "q": "Können mir Besucher über die Seite schreiben?",
          "a": "Buttons für Anruf und E-Mail gehören zu jeder Seite. Ein Kontaktformular gibt es mit den Tarifen Business und Agency."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "Kontaktformular",
      "title": "QR-Code, der ein Kontaktformular öffnet",
      "description": "QR-Code auf Wagen, Schild oder Flyer, und Anfragen kommen per E-Mail. Name, Kontakt und Nachricht in einem kurzen Formular. In Business und Agency.",
      "h1": "Ein Kontaktformular hinter Ihrem QR-Code",
      "intro": "Menschen scannen, schreiben, was sie brauchen, und Sie erhalten es sofort per E-Mail.",
      "steps": [
        "Erstellen Sie einen dauerhaften Code und wählen Sie „Eine Seite, die wir für Sie erstellen“.",
        "Schalten Sie mit Business oder Agency das Kontaktformular ein und wählen Sie die Fragen.",
        "Drucken Sie den Code und beantworten Sie Anfragen per E-Mail oder im Konto."
      ],
      "sections": [
        {
          "heading": "Bewusst kurz",
          "paragraphs": [
            "Name, Telefon oder E-Mail, Nachricht und auf Wunsch ein Wunschtermin. Jede Anfrage bleibt auch in Ihrem Konto, damit im vollen Postfach keine verloren geht."
          ]
        },
        {
          "heading": "Auf Wunsch in Ihr CRM",
          "paragraphs": [
            "Zapier oder Make geben jede Anfrage an Ihr CRM weiter. Die Verbindung richten Sie selbst in Ihrem Konto ein."
          ]
        }
      ],
      "faq": [
        {
          "q": "Was passiert, wenn ich den Tarif kündige?",
          "a": "Der Code öffnet weiter Ihre Seite. Nur das Formular wird ausgeblendet. Vorhandene Anfragen bleiben in Ihrem Konto."
        },
        {
          "q": "Wer kann die Anfragen sehen?",
          "a": "Sie und Teammitglieder mit Bearbeitungsrecht. Die Anfragen gehören Ihnen, wir übermitteln und speichern sie nur. Nach spätestens 24 Monaten löschen wir sie."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Termine",
      "title": "QR-Code für Termine und Buchungen",
      "description": "QR-Code für Tür, Karte oder Spiegel, der zu Ihrer Buchungsseite führt: Calendly, Booksy, Fresha und andere. Link später ändern, ohne neu zu drucken.",
      "h1": "QR-Codes für Termine",
      "intro": "Ihre Kunden scannen und buchen einen Termin, auch wenn Sie geschlossen haben oder gerade arbeiten.",
      "steps": [
        "Kopieren Sie den Link Ihrer Buchungsseite.",
        "Erstellen Sie einen dauerhaften Code, der sie öffnet, oder mit Business oder Agency eine Seite mit Buchungsbutton.",
        "Drucken Sie ihn für Tür, Theke und Karten und testen Sie ihn mit dem Telefon."
      ],
      "sections": [
        {
          "heading": "Buchungsdienst wechseln, Schild behalten",
          "paragraphs": [
            "Ein dauerhafter Code kann jederzeit auf eine neue Adresse zeigen. Wechseln Sie den Buchungsdienst, und jeder gedruckte Code zieht mit."
          ]
        },
        {
          "heading": "Wo er gut funktioniert",
          "paragraphs": [
            "An der Tür für alle, die vor verschlossener Tür stehen, am Spiegel oder an der Theke für den nächsten Besuch und auf Ihrer Karte."
          ]
        }
      ],
      "faq": [
        {
          "q": "Welche Buchungsdienste funktionieren?",
          "a": "Alle, die Ihnen einen öffentlichen https-Link geben, zum Beispiel Calendly, Booksy, Fresha oder eine Google-Buchungsseite."
        },
        {
          "q": "Ich habe keinen Buchungsdienst. Was kann ich tun?",
          "a": "Nutzen Sie eine Seite mit Anruf-Button oder in Business und Agency das Kontaktformular mit Wunschtermin. Den Termin bestätigen Sie dann selbst."
        }
      ]
    },
  },
};

export default de;
