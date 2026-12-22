const tr = {
  website: {
    label: "Web siteniz",
    hint: "Yalnızca alan adı. Bağlantı bu sitede açılır.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Ürün numarası (GTIN)",
    hint: "Barkodun altındaki 8, 12, 13 veya 14 rakam",
    placeholder: "9520123456788",
  },
  more: "Parti, seri numarası, son kullanma tarihi (isteğe bağlı)",
  moreHint: "Bu durumda her parti veya ürün için ayrı bir kod gerekir. Tüm ürün için tek kod kullanmak istiyorsanız boş bırakın.",
  batch: { label: "Parti veya lot numarası", placeholder: "ABC123" },
  serial: { label: "Seri numarası", placeholder: "00042" },
  expiry: { label: "Son kullanma tarihi" },
  issues: {
    "gtin-length": "Ürün numarası 8, 12, 13 veya 14 rakamdan oluşur. Barkodun altındaki numarayı girin.",
    "gtin-check-digit": "Son rakam diğerleriyle uyuşmuyor. Numarada yazım hatası olup olmadığını kontrol edin.",
    "gtin-restricted": "Bu numara mağaza veya şirket içi kullanım ya da kuponlar içindir. GS1’in bu ürün için size verdiği numarayı kullanın.",
    "website-not-domain": "Yalnızca alan adını yazın, sonrasına sayfa eklemeyin. Örneğin: yourbrand.com",
    "batch-invalid": "En fazla 20 karakter: Türkçe karakter ve aksan içermeyen harfler, rakamlar ve yaygın işaretler. Boşluk kullanmayın.",
    "serial-invalid": "En fazla 20 karakter: Türkçe karakter ve aksan içermeyen harfler, rakamlar ve yaygın işaretler. Boşluk kullanmayın.",
    "expiry-invalid": "Geçerli bir tarih seçin.",
  },
  resultLabel: "Koddaki bağlantı",
  openLink: "Test etmek için bu bağlantıyı açın",
  serverNote: {
    title: "Baskıdan önce: bu bağlantı web sitenizde açılmalı",
    text: "Web siteniz bu adreste bir sayfa göstermeli veya ürün sayfasına yönlendirmelidir. Sitenizi yöneten kişiden bunu ayarlamasını isteyin, ardından bağlantıyı test edin.",
  },
};

export default tr;
