const tr = {
  packDone: {
    "title": {
      "one": "{count} kod sizin",
      "other": "{count} kod sizin"
    },
    "text": "Şimdi veya daha sonra kullanın. Süreleri hiç dolmaz.",
    "oneByOne": "Tek tek"
  },

  meta: {
    title: "QR kod paketleri: 10 adet {price10}, 50 adet {price50} | {brand}",
    description:
      "Kalıcı dinamik QR kodlarını paket halinde alın; tek tek, listeden veya CSV'den oluşturun. Tek ödeme, abonelik veya yenileme yok.",
    doneTitle: "Kod paketiniz | {brand}",
    bulkTitle: "Toplu kod oluşturma | {brand}",
  },
  nav: { oneCode: "Tek kod", myCodes: "Kodlarım", buyPack: "Paket al" },

  packs: {
    title: "Daha çok kod, kod başına daha düşük fiyat",
    lead: "Paket, hesabınıza kredi ekler. Her krediyle, ihtiyacınız olduğunda bir kalıcı QR kod oluşturursunuz: tek tek, yapıştırılan bir listeden veya CSV dosyasından. Kredilerin süresi dolmaz.",
    canceled: "Ödeme iptal edildi, hiçbir tahsilat yapılmadı.",
    balance: { one: "{count} krediniz kaldı.", other: "{count} krediniz kaldı." },
    makeNow: "Kodları şimdi oluştur",
    save: "%{percent} tasarruf",
    once: "tek seferlik, KDV dahil",
    perCode: "{single} yerine kod başına {perCode}.",
    pack_10: { title: "10 kalıcı kod", fit: "Masalar, odalar, küçük bir mağaza veya birkaç reklam." },
    pack_50: { title: "50 kalıcı kod", fit: "Mekânlar, emlakçılar, ürünler, etkinlikler." },
    buy: "{count} kod satın al",
    opening: "Güvenli ödeme açılıyor…",
    consent: "Hemen kod oluşturmak istiyorum. 14 günlük cayma hakkımın, her kod için onu oluşturduğum anda sona ermesini kabul ediyorum.",
    accept: "Ödeme yaparak {terms} ve {refund} metinlerini kabul edersiniz.",
    terms: "Koşullar",
    refund: "iade politikası",
    errors: {
      "bad-sku": "Bir paket seçin.",
      consent: "Onaylamak için kutuyu işaretleyin. Kodları hemen teslim etmek için onayınız gerekir.",
      "checkout-failed": "Ödeme sayfasını açamadık. Lütfen bir dakika sonra tekrar deneyin.",
    },
    promise: "Ödenmiş bir kod, bize ödeme yapmayı bıraksanız bile çalışmaya devam eder. Koşullarımızda açıklandığı gibi yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı kodu durdurabilir.",
    points: [
      "Baskıdan sonra her kodun bağlantısını istediğiniz sıklıkta değiştirin",
      "Birçok kodu aynı anda oluşturun ve baskıya hazır SVG dosyalarıyla tek ZIP olarak indirin",
      "Kodlar için de krediler için de abonelik, yenileme veya son kullanma tarihi yok",
    ],
  },

  done: {
    confirming: "Ödemeniz onaylanıyor…",
    processingTitle: "Ödeme işleniyor",
    processingBody: "Bankanız ödemeyi hâlâ onaylıyor. Tamamlandığında krediler hesabınızda görünür.",
    checkAgain: "Tekrar kontrol et",
    notFoundTitle: "Bu ödemeyi bulamadık",
    notFoundBody: "Ödeme yaptıysanız kredileriniz güvende. Görmek için ödeme yaptığınız e-posta adresiyle giriş yapın.",
    signIn: "Giriş yap",
    balance: { one: "Şu anda {count} krediniz var.", other: "Şu anda {count} krediniz var." },
    makeCodes: "Kodlarımı oluştur",
    otherEmail: "Krediler {email} hesabında. Kullanmak için o e-posta adresiyle giriş yapın. Tek kullanımlık bir bağlantı göndeririz, şifre gerekmez.",
    signInAndMake: "Giriş yap ve kodlarımı oluştur",
  },

  bulk: {
    title: "Toplu kod oluşturma",
    loading: "Kredileriniz yükleniyor…",
    noCredits: "Krediniz kalmadı. Toplu oluşturmak için {link}.",
    buyLink: "10 veya 50 kod satın alın",
    form: {
      listLabel: "Bağlantılar, her satırda bir tane",
      placeholder: "https://yourcafe.com/menu\nMasa 2, https://yourcafe.com/table-2",
      making: "Kodlarınız oluşturuluyor…",
      rowProblem: "{line}. satır: “{value}”. {problem}",
      rowProblemEmpty: "{line}. satır: {problem}",
      errors: {
        "signed-out": "Oturumunuz sona erdi. Tekrar giriş yapın.",
        "file-too-big": "Bu dosya çok büyük. En fazla 1000 satır yükleyin.",
        failed: "Kodları oluşturamadık. Kredi kullanılmadı. Lütfen tekrar deneyin.",
        empty: "Her satırda bir tane olacak şekilde en az bir bağlantı ekleyin veya CSV dosyası yükleyin.",
        "too-many-rows": "Bu 1000 koddan fazla. Listeyi bölün ve parçalar halinde oluşturun.",
        "no-link-column": "Bağlantı sütununu bulamadık. Adını url veya link yapın ya da her satıra bir bağlantı koyun.",
        "not-enough-credits": "Bu liste için {needed} kredi gerekiyor, sizde {balance} var. Paket satın alın veya listeyi kısaltın.",
        "invalid-rows": {
          one: "{count} satır düzeltilmeli. Henüz hiçbir kod oluşturulmadı.",
          other: "{count} satır düzeltilmeli. Henüz hiçbir kod oluşturulmadı.",
        },
      },
      destination: {
        empty: "Bu kodun açacağı bağlantıyı girin.",
        "too-long": "Bu bağlantı çok uzun. Daha kısa bir adres kullanın.",
        "control-characters": "Bağlantı gizli karakterler içeriyor. Yeniden yapıştırın veya elle yazın.",
        "not-http": "https:// ile başlayan bir web adresi kullanın",
        "not-https": "https:// ile başlayan güvenli bir adres kullanın. Kalıcı kodlar, tarayan kişileri korumak için yalnızca şifreli siteleri açar.",
        credentials: "Adresten önceki adı ve @ işaretini kaldırın. Bu tür bağlantılar güvenilir siteleri taklit etmek için kullanılır.",
        "incomplete-host": "Tam adresi girin, örneğin https://yourcafe.com",
        invalid: "Bu bir web adresine benzemiyor. https://yourcafe.com gibi deneyin",
        unsafe: "Google bu sayfayı tehlikeli olarak listeliyor (kimlik avı veya kötü amaçlı yazılım), bu yüzden bir kod onu açamaz.",
      },
    },
  },

  credits: {
    dashboardNote: { one: "Paketinizden {count} kod krediniz var.", other: "Paketinizden {count} kod krediniz var." },
    makeCodes: "Kod oluştur",
    makeMany: "Toplu oluştur",
    downloadAll: "Tümünü ZIP olarak indir",
    packsLink: "10’lu ve 50’li paketler",
    createMore: "Daha fazlası mı gerekiyor? {link}",
    createMoreLink: "10 kod {price10}, 50 kod {price50}",
    useCredit: { one: "1 kredi kullan ({count} kaldı)", other: "1 kredi kullan ({count} kaldı)" },
    making: "Kodunuz oluşturuluyor…",
    errors: {
      "signed-out": "Oturumunuz sona erdi. Kredilerinizi kullanmak için tekrar giriş yapın.",
      "no-credits": "Krediniz kalmadı. Bu kod için ödeme yapın veya paket satın alın.",
      unsafe:
        "Google bu sayfayı tehlikeli olarak listeliyor (kimlik avı veya kötü amaçlı yazılım), bu yüzden bir kod onu açamaz. Site sizinse Google Search Console’da kontrol edin ve tekrar deneyin.",
      failed: "Kodu oluşturamadık. Kredi kullanılmadı. Lütfen tekrar deneyin.",
    },
    packPaidTitle: "Paketinizin ödemesi alındı",
    packPaidBody: "{email} hesabında {count} kod kredisi var.",
  },
};
export default tr;
