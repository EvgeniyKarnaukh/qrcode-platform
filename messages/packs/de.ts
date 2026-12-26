const de = {
  packDone: {
    "title": {
      "one": "{count} Code gehört Ihnen",
      "other": "{count} Codes gehören Ihnen"
    },
    "text": "Nutzen Sie sie jetzt oder später. Sie verfallen nie.",
    "oneByOne": "Einzeln erstellen"
  },

  meta: {
    title: "QR-Code-Pakete: 10 für {price10}, 50 für {price50} | {brand}",
    description:
      "Kaufen Sie dauerhafte dynamische QR-Codes im Paket und erstellen Sie sie einzeln, aus einer Liste oder CSV-Datei. Einmalige Zahlung, kein Abo oder Verlängerung.",
    doneTitle: "Ihr Code-Paket | {brand}",
    bulkTitle: "Viele Codes erstellen | {brand}",
  },
  nav: { oneCode: "Einzelner Code", myCodes: "Meine Codes", buyPack: "Paket kaufen" },

  packs: {
    title: "Mehr Codes, weniger pro Code",
    lead: "Mit einem Paket erhalten Sie Guthaben auf Ihrem Konto. Jedes Guthaben ergibt einen dauerhaften QR-Code, wann immer Sie ihn brauchen: einzeln, aus einer eingefügten Liste oder aus einer CSV-Datei. Guthaben verfällt nicht.",
    canceled: "Die Zahlung wurde abgebrochen, es wurde nichts abgebucht.",
    balance: { one: "Sie haben noch {count} Guthaben.", other: "Sie haben noch {count} Guthaben." },
    makeNow: "Jetzt Codes erstellen",
    save: "{percent} % sparen",
    once: "einmalig, inkl. MwSt.",
    perCode: "{perCode} pro Code statt {single}.",
    pack_10: { title: "10 dauerhafte Codes", fit: "Für Tische, Zimmer, einen kleinen Laden oder ein paar Anzeigen." },
    pack_50: { title: "50 dauerhafte Codes", fit: "Für Veranstaltungsorte, Immobilienmakler, Produkte und Veranstaltungen." },
    buy: "{count} Codes kaufen",
    opening: "Sichere Zahlung wird geöffnet…",
    consent: "Ich möchte sofort Codes erstellen. Ich bin einverstanden, dass mein 14-tägiges Widerrufsrecht für jeden Code endet, sobald ich ihn erstelle.",
    accept: "Mit der Zahlung akzeptieren Sie die {terms} und die {refund}.",
    terms: "AGB",
    refund: "Rückerstattungsrichtlinie",
    errors: {
      "bad-sku": "Wählen Sie ein Paket.",
      consent: "Bitte setzen Sie das Häkchen. Wir brauchen Ihre Zustimmung, um Codes sofort zu liefern.",
      "checkout-failed": "Die Zahlungsseite ließ sich nicht öffnen. Bitte versuchen Sie es in einer Minute noch einmal.",
    },
    promise: "Ein bezahlter Code funktioniert auch dann weiter, wenn Sie uns nichts mehr bezahlen. Nur Missbrauch, eine vollständige Rückerstattung oder ein Zahlungsstreit können ihn stoppen, wie in unseren Bedingungen erklärt.",
    points: [
      "Ändern Sie den Link jedes Codes nach dem Druck, so oft Sie möchten",
      "Erstellen Sie viele Codes auf einmal und laden Sie alle druckfertigen SVG-Dateien als ein ZIP herunter",
      "Kein Abo, keine Verlängerung, kein Ablaufdatum, weder für Codes noch für Guthaben",
    ],
  },

  done: {
    confirming: "Ihre Zahlung wird bestätigt…",
    processingTitle: "Zahlung wird verarbeitet",
    processingBody: "Ihre Bank bestätigt die Zahlung noch. Sobald sie eingegangen ist, erscheint das Guthaben auf Ihrem Konto.",
    checkAgain: "Erneut prüfen",
    notFoundTitle: "Wir konnten diese Zahlung nicht finden",
    notFoundBody: "Wenn Sie bezahlt haben, ist Ihr Guthaben sicher. Melden Sie sich mit der E-Mail-Adresse an, mit der Sie bezahlt haben, um es zu sehen.",
    signIn: "Anmelden",
    balance: { one: "Sie haben jetzt {count} Guthaben.", other: "Sie haben jetzt {count} Guthaben." },
    makeCodes: "Meine Codes erstellen",
    otherEmail: "Das Guthaben gehört zu {email}. Melden Sie sich mit dieser Adresse an, um es zu nutzen. Wir senden Ihnen einen einmaligen Link, ein Passwort ist nicht nötig.",
    signInAndMake: "Anmelden und Codes erstellen",
  },

  bulk: {
    title: "Viele Codes erstellen",
    loading: "Ihr Guthaben wird geladen…",
    noCredits: "Sie haben kein Guthaben mehr. {link}, um viele Codes auf einmal zu erstellen.",
    buyLink: "Kaufen Sie 10 oder 50 Codes",
    form: {
      listLabel: "Links, einer pro Zeile",
      placeholder: "https://yourcafe.com/menu\nTisch 2, https://yourcafe.com/table-2",
      making: "Ihre Codes werden erstellt…",
      rowProblem: "Zeile {line}: „{value}“. {problem}",
      rowProblemEmpty: "Zeile {line}: {problem}",
      errors: {
        "signed-out": "Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an.",
        "file-too-big": "Diese Datei ist zu groß. Laden Sie höchstens 1.000 Zeilen hoch.",
        failed: "Die Codes konnten nicht erstellt werden. Es wurde kein Guthaben abgezogen. Bitte versuchen Sie es noch einmal.",
        empty: "Geben Sie mindestens einen Link ein, einen pro Zeile, oder laden Sie eine CSV-Datei hoch.",
        "too-many-rows": "Das sind mehr als 1.000 Codes. Teilen Sie die Liste auf und erstellen Sie die Codes nacheinander.",
        "no-link-column": "Wir haben keine Spalte mit Links gefunden. Nennen Sie sie url oder link, oder schreiben Sie einen Link pro Zeile.",
        "not-enough-credits": "Für diese Liste brauchen Sie {needed} Guthaben, Sie haben {balance}. Kaufen Sie ein Paket oder kürzen Sie die Liste.",
        "invalid-rows": {
          one: "{count} Zeile muss korrigiert werden. Es wurde noch kein Code erstellt.",
          other: "{count} Zeilen müssen korrigiert werden. Es wurde noch kein Code erstellt.",
        },
      },
      destination: {
        empty: "Geben Sie den Link ein, den dieser Code öffnen soll.",
        "too-long": "Dieser Link ist zu lang. Verwenden Sie eine kürzere Adresse.",
        "control-characters": "Der Link enthält unsichtbare Zeichen. Fügen Sie ihn neu ein oder tippen Sie ihn ab.",
        "not-http": "Verwenden Sie eine Webadresse, die mit https:// beginnt",
        "not-https": "Verwenden Sie eine sichere Adresse, die mit https:// beginnt. Dauerhafte Codes öffnen nur verschlüsselte Websites, um alle zu schützen, die sie scannen.",
        credentials: "Entfernen Sie den Namen und das @ vor der Adresse. Mit solchen Links werden vertrauenswürdige Websites vorgetäuscht.",
        "incomplete-host": "Geben Sie die vollständige Adresse ein, zum Beispiel https://yourcafe.com",
        invalid: "Das sieht nicht nach einer Webadresse aus. Beispiel: https://yourcafe.com",
        unsafe: "Google stuft diese Seite als gefährlich ein (Phishing oder Schadsoftware). Deshalb kann ein Code sie nicht öffnen.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Sie haben {count} Code-Guthaben aus Ihrem Paket.", other: "Sie haben {count} Code-Guthaben aus Ihrem Paket." },
    makeCodes: "Codes erstellen",
    makeMany: "Viele erstellen",
    downloadAll: "Alle als ZIP herunterladen",
    packsLink: "Pakete mit 10 und 50 Codes",
    createMore: "Brauchen Sie mehr? {link}",
    createMoreLink: "10 Codes für {price10}, 50 für {price50}",
    useCredit: { one: "1 Guthaben einlösen (noch {count})", other: "1 Guthaben einlösen (noch {count})" },
    making: "Ihr Code wird erstellt…",
    errors: {
      "signed-out": "Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an, um Ihr Guthaben zu nutzen.",
      "no-credits": "Sie haben kein Guthaben mehr. Bezahlen Sie diesen Code oder kaufen Sie ein Paket.",
      unsafe:
        "Google stuft diese Seite als gefährlich ein (Phishing oder Schadsoftware). Deshalb kann ein Code sie nicht öffnen. Wenn es Ihre Website ist, prüfen Sie sie in der Google Search Console und versuchen Sie es dann noch einmal.",
      failed: "Der Code konnte nicht erstellt werden. Es wurde kein Guthaben abgezogen. Bitte versuchen Sie es noch einmal.",
    },
    packPaidTitle: "Ihr Paket ist bezahlt",
    packPaidBody: "{count} Code-Guthaben wurden {email} gutgeschrieben.",
  },
};
export default de;
