const de = {
  website: {
    label: "Ihre Website",
    hint: "Nur die Domain. Der Link führt dann auf diese Website.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Produktnummer (GTIN)",
    hint: "Die 8, 12, 13 oder 14 Ziffern unter dem Strichcode",
    placeholder: "9520123456788",
  },
  more: "Charge, Seriennummer, Ablaufdatum (optional)",
  moreHint: "Damit braucht jede Charge oder jedes Stück einen eigenen Code. Lassen Sie die Felder leer, wenn ein Code für das ganze Produkt gelten soll.",
  batch: { label: "Chargennummer", placeholder: "ABC123" },
  serial: { label: "Seriennummer", placeholder: "00042" },
  expiry: { label: "Ablaufdatum" },
  issues: {
    "gtin-length": "Eine Produktnummer hat 8, 12, 13 oder 14 Ziffern. Übernehmen Sie die Nummer, die unter dem Strichcode steht.",
    "gtin-check-digit": "Die letzte Ziffer passt nicht zu den anderen. Prüfen Sie die Nummer auf Tippfehler.",
    "gtin-restricted": "Diese Nummer ist nur für die Verwendung innerhalb eines Geschäfts oder Unternehmens oder für Gutscheine gedacht. Verwenden Sie die Nummer, die Sie von GS1 für dieses Produkt erhalten haben.",
    "website-not-domain": "Geben Sie nur die Domain ein, ohne eine Seite dahinter, zum Beispiel yourbrand.com",
    "batch-invalid": "Bis zu 20 Zeichen: Buchstaben ohne Umlaute und Akzente, Ziffern und gängige Zeichen. Keine Leerzeichen.",
    "serial-invalid": "Bis zu 20 Zeichen: Buchstaben ohne Umlaute und Akzente, Ziffern und gängige Zeichen. Keine Leerzeichen.",
    "expiry-invalid": "Wählen Sie ein gültiges Datum.",
  },
  resultLabel: "Link im Code",
  openLink: "Link zum Testen öffnen",
  serverNote: {
    title: "Vor dem Druck: Dieser Link muss auf Ihrer Website funktionieren",
    text: "Ihre Website muss unter dieser Adresse eine Seite anzeigen oder zur Produktseite weiterleiten. Bitten Sie die Person, die Ihre Website betreut, das einzurichten, und testen Sie dann den Link.",
  },
};

export default de;
