const nl = {
  website: {
    label: "Je website",
    hint: "Alleen het domein. De link opent op deze site.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Productnummer (GTIN)",
    hint: "De 8, 12, 13 of 14 cijfers onder de streepjescode",
    placeholder: "9520123456788",
  },
  more: "Batch, serienummer, houdbaarheidsdatum (optioneel)",
  moreHint: "Elke batch of elk artikel heeft dan een eigen code nodig. Laat dit leeg om één code voor het hele product te gebruiken.",
  batch: { label: "Batch- of lotnummer", placeholder: "ABC123" },
  serial: { label: "Serienummer", placeholder: "00042" },
  expiry: { label: "Houdbaarheidsdatum" },
  issues: {
    "gtin-length": "Een productnummer heeft 8, 12, 13 of 14 cijfers. Neem het over van onder de streepjescode.",
    "gtin-check-digit": "Het laatste cijfer past niet bij de andere. Controleer het nummer op een typefout.",
    "gtin-restricted": "Dit nummer is voor gebruik binnen een winkel of bedrijf, of voor kortingsbonnen. Gebruik het nummer dat je van GS1 voor dit product hebt gekregen.",
    "website-not-domain": "Vul alleen het domein in, zonder pagina erachter, zoals yourbrand.com",
    "batch-invalid": "Maximaal 20 tekens: letters zonder accenten, cijfers en gangbare tekens. Geen spaties.",
    "serial-invalid": "Maximaal 20 tekens: letters zonder accenten, cijfers en gangbare tekens. Geen spaties.",
    "expiry-invalid": "Kies een geldige datum.",
  },
  resultLabel: "Link in de code",
  openLink: "Open deze link om hem te testen",
  serverNote: {
    title: "Voordat je print: deze link moet op je website openen",
    text: "Je website moet op dit adres een pagina tonen, of doorsturen naar de productpagina. Vraag degene die je site beheert om dit in te stellen en test daarna de link.",
  },
};

export default nl;
