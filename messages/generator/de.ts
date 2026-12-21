const de = {
  "defaultHeading": "Kostenloser QR-Code-Generator. Codes, die nie aufhören zu arbeiten.",
  "defaultIntro": "Machen Sie einen in Sekunden frei. Zahlen Sie einmal, um den Link später zu ändern und sehen Sie Scans. Kein Abonnement.",
  "kindLegend": "Was sollte es öffnen?",
  "kinds": {
    "website": "Webseite",
    "wifi": "Wi-Fi",
    "contact": "Kontaktkarte",
    "whatsapp": "WhatsApp",
    "text": "Text",
    "email": "E-Mail",
    "phone": "Telefonanruf",
    "sms": "SMS",
    "location": "Standort"
  },
  "paidTextHint": "Wird nach dem Scannen auf dem Smartphone angezeigt. Eine Internetverbindung ist erforderlich.",
  "fields": {
    "link": {
      "label": "Link",
      "placeholder": "https://yourcafe.com/menu"
    },
    "ssid": {
      "label": "Netzwerkname (SSID)",
      "placeholder": "Café Gast"
    },
    "security": {
      "label": "Sicherheit",
      "wpa": "WPA / WPA2 / WPA3 (meiste Netzwerke)",
      "wep": "WEP (alte Router)",
      "none": "Kein Passwort"
    },
    "wifiPassword": {
      "label": "Passwort"
    },
    "hidden": {
      "label": "Verstecktes Netzwerk"
    },
    "firstName": {
      "label": "Vornamen"
    },
    "lastName": {
      "label": "Nachname"
    },
    "contactPhone": {
      "label": "Telefon",
      "placeholder": "+353 87 123 4567"
    },
    "contactEmail": {
      "label": "E-Mail"
    },
    "company": {
      "label": "Unternehmen"
    },
    "contactWebsite": {
      "label": "Webseite"
    },
    "whatsappPhone": {
      "label": "WhatsApp Nummer",
      "hint": "Mit Ländercode",
      "placeholder": "+353 87 123 4567"
    },
    "whatsappMessage": {
      "label": "Nachricht (optional)",
      "hint": "Vorgefüllt, wenn der Chat geöffnet wird",
      "placeholder": "Hi! Hi! Ich würde gerne einen Tisch reservieren."
    },
    "text": {
      "label": "Text",
      "hint": "Auf dem Telefon so gezeigt, wie es ist. Funktioniert ohne Internet. Halten Sie es kurz für einen kleineren Code.",
      "placeholder": "Türcode 4512. Klingeln Sie zweimal."
    },
    "emailTo": {
      "label": "Senden an",
      "placeholder": "hello@yourcafe.com"
    },
    "emailSubject": {
      "label": "Thema (optional)",
      "placeholder": "Buchungsanfrage"
    },
    "emailBody": {
      "label": "Nachricht (optional)",
      "placeholder": "Hallo, ich würde gerne einen Tisch für zwei buchen."
    },
    "phone": {
      "label": "Telefonnummer",
      "hint": "Mit Ländercode funktioniert es also auch für Besucher",
      "placeholder": "+353 87 123 4567"
    },
    "smsPhone": {
      "label": "Telefonnummer",
      "placeholder": "+353 87 123 4567"
    },
    "smsMessage": {
      "label": "Nachricht (optional)",
      "hint": "Vorgefüllt. Die Person drückt immer noch auf Send.",
      "placeholder": "SCHLIEH DICH AN"
    },
    "latitude": {
      "label": "Latitude oder beides einfügen",
      "hint": "Drücken und halten Sie in Google Maps den Ort, dann kopieren Sie die Zahlen, wie 53.3498, -6.2603",
      "placeholder": "53.3498, -6.2603"
    },
    "longitude": {
      "label": "Längengrad",
      "placeholder": "-6.2603"
    }
  },
  "issues": {
    "url": {
      "too-long": "Dieser Link ist zu lang für einen QR Code. Verwenden Sie eine kürzere Adresse.",
      "control-characters": "Der Link hat versteckte Charaktere. Fügen Sie es wieder ein oder tippen Sie es.",
      "not-http": "Verwenden Sie eine Webadresse, die mit https:// beginnt",
      "not-https": "Verwenden Sie eine sichere Adresse, die mit https:// beginnt",
      "credentials": "Entfernen Sie den Namen und @ vor der Adresse. Links wie diese werden verwendet, um vertrauenswürdige Websites zu fälschen.",
      "incomplete-host": "Fügen Sie die vollständige Adresse hinzu, wie https://yourcafe.com",
      "invalid": "Das sieht nicht wie eine Webadresse aus. Versuchen Sie https://yourcafe.com"
    },
    "password-too-short": "WPA Passwörter sind mindestens 8 Zeichen.",
    "email-invalid": "Überprüfen Sie die E-Mail-Adresse, wie anna@yourcafe.com",
    "phone-invalid": "Verwenden Sie die vollständige Nummer mit Ländervorwahl, wie +353 87 123 4567",
    "latitude-invalid": "Latitude ist eine Zahl von -90 bis 90, wie 53.3498",
    "longitude-invalid": "Länge ist eine Zahl von -180 bis 180, wie -6.2603",
    "tooLong": "Zu viel Text für einen QR Code. Verkürze es."
  },
  "preview": {
    "ready": "Scannen Sie mit Ihrer Telefonkamera, um es zu testen",
    "example": "Beispielcode. Füllen Sie das Formular aus, um Ihr Formular zu erstellen.",
    "yourCode": "Ihr QR Code",
    "exampleCode": "Beispiel QR Code"
  },
  "download": {
    "png": "Download PNG",
    "svg": "SVG",
    "pdf": "PDF",
    "print": "Drucken",
    "printTitle": "QR Code",
    "layoutLabel": "Druckgröße",
    "layouts": {
      "a4": "A4 Poster, 12 cm Code",
      "a5": "A5 Tischkarte, 8 cm Code",
      "card": "Visitenkarte, 3,5 cm Code",
      "stickers": "A4 Aufkleberblatt, 12 Codes von 5 cm"
    },
    "formatsNote": "PDF und Drucken sind Vektor, scharf in jeder Größe.",
    "pdfPlainNote": "PDF behält nur Ihre Farben. Für Formen, Logo und Rahmen verwenden SVG oder Drucken."
  },
  "upsell": {
    "title": "Das drucken? Machen Sie ihn dauerhaft.",
    "text": "Ändern Sie den Link nach dem Drucken, sehen Sie Scans und halten Sie es für immer arbeit, auch wenn Sie aufhören, uns zu bezahlen.",
    "cta": "Machen Sie es dauerhaft, {price} einmal"
  }
};
export default de;
