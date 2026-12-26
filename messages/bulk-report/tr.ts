const tr = {
  bulk: {
    "balanceShort": {
      "one": "{count} krediniz var. Bir kod bir kredi kullanır.",
      "other": "{count} krediniz var. Bir kod bir kredi kullanır."
    },
    "addTitle": "Listenizi ekleyin",
    "addText": "Excel veya Google E-Tablolar’dan bir CSV dosyası, en fazla 1000 bağlantı.",
    "dropHere": "Dosyayı buraya bırakın",
    "chooseFile": "Dosya seç",
    "pasteLinks": "Veya bağlantıları yapıştırın",
    "pasteTitle": "Bağlantıları yapıştırın",
    "pasteText": "Her satıra bir tane. Bağlantıdan önceki ad isteğe bağlıdır.",
    "next": "İleri",
    "checking": "Listeniz kontrol ediliyor…",
    "checkTitle": {
      "one": "{count} kod oluşturulacak",
      "other": "{count} kod oluşturulacak"
    },
    "checkText": "Listeye göz atın. Bağlantılarda hata bulmadık.",
    "more": "ve {count} tane daha",
    "make": {
      "one": "{count} kod oluştur",
      "other": "{count} kod oluştur"
    },
    "takes": {
      "one": "{balance} kredinizden {count} tanesini kullanır. Her bağlantıyı sonra değiştirebilirsiniz.",
      "other": "{balance} kredinizden {count} tanesini kullanır. Her bağlantıyı sonra değiştirebilirsiniz."
    },
    "fixTitle": "Listenin düzeltilmesi gerekiyor",
    "otherList": "Başka bir liste seç",
    "ready": {
      "one": "{count} kod hazır",
      "other": "{count} kod hazır"
    },
    "readyText": "Baskı için tüm görselleri, bir tabloyu ve müşteriniz için PDF raporunu içeren tek bir ZIP dosyası.",
    "downloadAll": "Tümünü indir",
    "addNames": "Rapora ad ekle",
    "onlyReport": "Yalnızca rapor",
    "lost": "Bağlantı kesildi ve kodlar hazır olabilir. Yeniden denemeden önce sayfayı yenileyin ve “Önceki listeler” bölümüne bakın.",
    "optional": "(isteğe bağlı)",
    "done": "Tamam"
  },
  download: {
    reportTitle: "Rapordaki adlar",
    reportHelp: "İsteğe bağlı. PDF’nin ilk sayfasında görünür ve kaydedilmez.",
    project: "Proje",
    customer: "Müşteri",
    earlier: "Önceki listeler",
  },
  report: {
    title: "QR kod raporu",
    project: "Proje",
    customer: "Müşteri",
    codes: "Bu rapordaki kodlar",
    working: "{date} itibarıyla çalışan kodlar",
    made: "Kodların oluşturulma tarihi",
    shortLinks: "Kısa bağlantı adresi",
    damage: "Hasara dayanıklılık",
    damageValue: "Q düzeyinde hata düzeltme: Verilerinin yaklaşık %25’ine kadarı hasar görse bile kod okunabilir",
    files: "Dosyalar",
    filesValue: "Her boyutta baskı için SVG, 300 dpi’de en az 100 mm PNG, tüm kodların CSV listesi",
    service: "QR kod hizmeti",
    serviceValue: "{brand}, {company}, İrlanda. Şirket numarası {cro}, KDV numarası {vat}",
    promiseTitle: "Bu kodlar nasıl çalışır",
    promise: [
      "Her kod, listedeki adrese götüren bir kısa bağlantı açar. Adres, kod yeniden basılmadan daha sonra değiştirilebilir.",
      "Kodların son kullanma tarihi ve yıllık ücreti yoktur. Kodları oluşturan hesap abonelik ödemeyi bıraksa bile çalışmaya devam ederler.",
      "Bir kod yalnızca dolandırıcılık veya kötüye kullanım için kullanılırsa, ödemesi iade edilirse ya da ödemesine itiraz edilirse durur.",
    ],
    listTitle: "Tüm kodlar",
    stopped: "Durduruldu",
    missingCharacters: "Bazı karakterler bu raporda gösterilemez ve “?” olarak görünür. Adların tamamı CSV listesindedir.",
    page: "Sayfa {page} / {total}",
  },
};
export default tr;
