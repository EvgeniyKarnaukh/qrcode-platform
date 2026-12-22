const pl = {
  website: {
    label: "Twoja strona internetowa",
    hint: "Tylko domena. Link otworzy się na tej stronie.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Numer produktu (GTIN)",
    hint: "8, 12, 13 lub 14 cyfr pod kodem kreskowym",
    placeholder: "9520123456788",
  },
  more: "Partia, numer seryjny, data ważności (opcjonalnie)",
  moreHint: "Wtedy każda partia lub sztuka potrzebuje osobnego kodu. Zostaw puste, aby używać jednego kodu dla całego produktu.",
  batch: { label: "Numer partii", placeholder: "ABC123" },
  serial: { label: "Numer seryjny", placeholder: "00042" },
  expiry: { label: "Data ważności" },
  issues: {
    "gtin-length": "Numer produktu ma 8, 12, 13 lub 14 cyfr. Przepisz go spod kodu kreskowego.",
    "gtin-check-digit": "Ostatnia cyfra nie pasuje do pozostałych. Sprawdź, czy w numerze nie ma literówki.",
    "gtin-restricted": "Ten numer służy do użytku wewnętrznego w sklepie lub firmie albo do kuponów. Użyj numeru nadanego temu produktowi przez GS1.",
    "website-not-domain": "Wpisz tylko domenę, bez strony po niej, na przykład yourbrand.com",
    "batch-invalid": "Maksymalnie 20 znaków: litery bez znaków diakrytycznych, cyfry i popularne symbole. Bez spacji.",
    "serial-invalid": "Maksymalnie 20 znaków: litery bez znaków diakrytycznych, cyfry i popularne symbole. Bez spacji.",
    "expiry-invalid": "Wybierz prawidłową datę.",
  },
  resultLabel: "Link w kodzie",
  openLink: "Otwórz ten link, aby go sprawdzić",
  serverNote: {
    title: "Zanim wydrukujesz: ten link musi otwierać się na Twojej stronie",
    text: "Twoja strona musi wyświetlać treść pod tym adresem albo przekierowywać na stronę produktu. Poproś osobę, która prowadzi stronę, o skonfigurowanie tego, a potem sprawdź link.",
  },
};

export default pl;
