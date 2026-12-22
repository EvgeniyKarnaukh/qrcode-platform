const de = {
  metaTitle: "QR-Code melden | Lifetime QR Code",
  metaDescription:
    "Hat ein gescannter QR-Code auf eine gefälschte oder gefährliche Seite geführt? Sagen Sie es uns. Wir prüfen jede Meldung innerhalb von 24 Stunden.",
  title: "QR-Code melden",
  lead: "Hat einer unserer Codes eine gefälschte Anmeldeseite, einen Betrug oder einen unerwarteten Download geöffnet? Sagen Sie es uns. Ein Mensch prüft jede Meldung innerhalb von 24 Stunden. Ist die Seite gefährlich, pausieren wir den Code sofort.",
  safetyTip: "Falls Sie auf der Seite ein Passwort oder eine Kartennummer eingegeben haben: Ändern Sie jetzt das Passwort und rufen Sie Ihre Bank an.",
  form: {
    codeLabel: "Link, der unter dem Code steht",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "Er ist unter dem QR-Code aufgedruckt. Beim Scannen zeigt ihn auch Ihre Kamera an.",
    categoryLabel: "Was stimmt nicht?",
    categories: {
      phishing: "Gefälschte Anmelde- oder Zahlungsseite (Phishing)",
      malware: "Lädt etwas Schädliches herunter",
      scam: "Betrug",
      illegal: "Illegale Inhalte",
      other: "Etwas anderes",
    },
    detailsLabel: "Was ist passiert? (optional)",
    detailsPlaceholder: "Wo Sie den Code gefunden haben und was die Seite von Ihnen wollte.",
    emailLabel: "Ihre E-Mail-Adresse (optional)",
    emailHelp: "Nur, wenn Sie erfahren möchten, wie wir entschieden haben. Wir verwenden sie für nichts anderes.",
    submit: "Meldung senden",
    sending: "Wird gesendet…",
    doneTitle: "Vielen Dank. Ihre Meldung ist angekommen.",
    doneText: "Ein Mensch prüft sie innerhalb von 24 Stunden.",
    donePaused: "Google bestätigt, dass die Seite gefährlich ist. Wir haben diesen Code deshalb bereits pausiert.",
    another: "Weiteren Code melden",
    errors: {
      "code-missing": "Geben Sie den Link ein, der unter dem Code steht.",
      "code-invalid": "Das sieht nicht nach einem unserer Links aus. Unsere Links sehen so aus: ltqr.net/AB3DEF7.",
      category: "Wählen Sie aus, was nicht stimmt.",
      "details-too-long": "Bitte bleiben Sie unter 2.000 Zeichen.",
      "email-invalid": "Prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.",
      "unknown-code":
        "Diesen Code haben wir nicht gefunden. Prüfen Sie die Buchstaben unter dem Code. Codes anderer Dienste melden Sie bitte beim jeweiligen Dienst.",
      "rate-limited": "Aus Ihrem Netzwerk kamen in der letzten Stunde zu viele Meldungen. Bitte versuchen Sie es später noch einmal.",
      server: "Auf unserer Seite ist etwas schiefgelaufen. Bitte versuchen Sie es in einer Minute noch einmal.",
    },
  },
  footerLink: "QR-Code melden",
};
export default de;
