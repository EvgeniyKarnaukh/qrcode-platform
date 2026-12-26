const tr = {
  promiseTitle: "QR kodunuz asla çalışmayı bırakmaz. Bize ödeme yapmayı bıraksanız bile.",
  promiseText:
    "Ödenmiş bir kod, bize ödeme yapmayı bıraksanız bile çalışmaya devam eder. Koşullarımızda açıklandığı gibi yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı kodu durdurabilir.",
  rulesTitle: "Uymayı taahhüt ettiğimiz 10 kural",
  rulesLead:
    "Kendi kurallarımızı yayımlıyoruz. Her kural uygulanıp uygulanmadığını ve nelerin henüz yapılacağını gösterir.",
  readAll: "Kuralların tamamını okuyun",
  seePrices: "Fiyatları görün: bir kez ödeyin, €29’dan başlar",
  status: { live: "Uygulanıyor", partly: "Kısmen uygulanıyor", "with-plans": "Planların ilk gününden itibaren", building: "Hazırlanıyor" },
  page: {
    metaTitle: "Dürüst QR kodlar için 10 kural | Lifetime QR Code",
    metaDescription:
      "Her biri durumuyla birlikte on açık kural: yenileme ücreti olmayan ödenmiş kodlar, gizli deneme yok, veri dışa aktarma ve insan desteği.",
    eyebrow: "Davranış kurallarımız, sürüm 1.0",
    title: "Dürüst QR kodlar için 10 kural",
    lead: "Kendi kurallarımızı yayımlıyoruz. Her kural uygulanıp uygulanmadığını ve nelerin henüz yapılacağını gösterir.",
    summary: "Bugün 10 kuraldan tam olarak uygulananlar: {live}.",
    updated: "Son güncelleme: {date}.",
    nowLabel: "Şu anda uygulanıyor",
    nextLabel: "Sırada olan",
    whyTitle: "Bunu neden yayınlıyoruz",
    whyText:
      "Basılı kod abonelikten daha uzun süre kullanılabilir. Buna ilişkin doğrulanabilir kurallar yayımlıyoruz. 10 kuralın tamamı uygulandığında, onları her şirketin imzalayabileceği açık standart olarak yayımlayacağız.",
    checkTitle: "Bizi denetleyin",
    checkText: "Bir kuralı çiğnediğimizi görürseniz bize yazın. Her mesajı bir insan okur.",
    support: "Desteğe ulaşın",
    export: "Verilerimi dışa aktar",
    navPricing: "Fiyatlar",
    navGenerator: "Ücretsiz oluşturucu",
    navMyCodes: "Kodlarım",
    continuity: {
      title: "Bir gün kapanırsak: devir planımız",
      lead: "Bu hizmeti onlarca yıl sürdürmeyi planlıyoruz. Ancak basılı kodlarla ilgili bir söz en kötü durumu da kapsamalıdır. Bu yüzden yapacaklarımız, sırasıyla şunlardır.",
      steps: [
        "Durmadan en az 12 ay önce her müşteriye e-postayla ve bu sitede haber veririz. Bu sürenin tamamında ücreti ödenmiş her kod son bağlantısına yönlendirmeye devam eder.",
        "Tüm kodları ve bağlantılarını istediğiniz zaman CSV veya JSON olarak indirebilirsiniz, böylece elinizde her zaman tam bir kayıt olur.",
        "Kısa bağlantılar kendi alan adı ltqr.net üzerinde ve Cloudflare ağında, bu web sitesinden ve veritabanından ayrı çalışır. Bağlantı kodları bu site çalışmadığında bile yönlendirmeye devam eder. Bizde barındırılan bir sayfa açan kodlar (kartvizit, Wi-Fi bilgileri, metin) ise hâlâ bu siteye ihtiyaç duyar.",
        "Kısa bağlantı alan adını ve yönlendirme listesini, ücreti ödenmiş her kodu çalışır tutmayı yazılı olarak taahhüt eden bir şirkete veya kuruluşa devrederiz ve adını duyurumuzda belirtiriz.",
        "Kimse devralmazsa ücreti ödenmiş her bağlantı kodunu, alan adının ücreti ödendiği sürece son bağlantısına giden sabit ve önceden ödenmiş bir yönlendirmede bırakırız. Bizde barındırılan her sayfayı da aynı şekilde sunulan statik bir sayfaya dönüştürürüz.",
      ],
      status: "Yapılacak: kısa bağlantı alan adının ücretini 10 yıl önceden ödemek. Tamamlandığında bu sayfayı güncelleyeceğiz.",
    },
  },
  rules: {
    neverOff: {
      title: "Basılı bir kod asla kapanmaz",
      text: "Ödeme yapmayı bıraksanız bile. Plan bittikten sonra kod son bağlantınızı açmaya devam eder.",
      now: "Koşullarımızda yazılıdır ve her değişiklikte test edilir. Ödenmiş bir kodu yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı durdurabilir.",
      next: "",
    },
    noHiddenTrials: {
      title: "Gizli deneme süresi yok",
      text: "Kod oluşturmadan önce fiyatı görürsünüz. Onayınız olmadan hiçbir şey ücretli plana dönüşmez.",
      now: "Her fiyat, siz kod oluşturmadan önce gösterilir ve kalıcı kod için tek sefer ödersiniz.",
      next: "",
    },
    renewalReminder: {
      title: "Her yenilemeden önce hatırlatma",
      text: "Her tahsilattan önce bir e-posta, şirketler için de.",
      now: "Business ve Agency satışta. Aylık ve yıllık her yenileme tahsilatından birkaç gün önce hatırlatma e-postası gönderilir.",
      next: "",
    },
    easyCancel: {
      title: "İki tıkla iptal",
      text: "Telefon görüşmesi yok, vazgeçirmek için art arda teklif yok.",
      now: "Kodlarım bölümündeki hesap menüsünde planınızın yanındaki “Yönetin” düğmesi, planı iki tıkla iptal ettiğiniz faturalama sayfasını açar. Arama yok, vazgeçirme teklifi yok ve kodlarınız çalışmaya devam eder.",
      next: "",
    },
    yourCodes: {
      title: "Kodlarınız size aittir",
      text: "Kendi alan adınızı kullanın, her kodu ve bağlantıyı CSV veya JSON olarak dışa aktarın.",
      now: "Kodları ve bağlantıları Kodlarım'dan CSV veya JSON, siparişleri JSON olarak ücretsiz dışa aktarın. Business ve Agency kendi alan adlarını kullanabilir; adres, alan adının bağlı, size ait ve doğru yapılandırılmış kalmasına bağlıdır. Planın sona ermesi bağlantıyı kesmez. Ödenmiş kod vaadi ltqr.net için geçerlidir.",
      next: "",
    },
    outliveUs: {
      title: "Kodlar şirketten uzun yaşar",
      text: "Ücreti yıllar öncesinden ödenen kısa bağlantı alan adları ve bir gün kapanırsak yönlendirmeleri devretmek için yazılı bir plan.",
      now: "Kısa bağlantılar kendi alan adında ve bu web sitesinden ayrı bir ağda çalışır. Yazılı devir planımız aşağıda yayındadır.",
      next: "Kısa bağlantı alan adının ücretini 10 yıl önceden ödeme.",
    },
    phishing: {
      title: "Kimlik avına karşı koruma",
      text: "Zararlı site listelerine göre kontrol edilen bağlantılar ve her bildirime 24 saat içinde yanıt.",
      now: "Bir kodun açtığı her bağlantı, ayarlandığında ve ardından her gün Google’ın zararlı site listesine göre kontrol edilir. Dinamik kodlar yalnızca https bağlantıları açar, bizde barındırılan her sayfada bir bildirim bağlantısı vardır ve bir insan her bildirimi 24 saat içinde kontrol eder.",
      next: "",
    },
    minimalData: {
      title: "Taramalar hakkında en az veri",
      text: "Bir taramanın yalnızca zamanını, ülkesini ve cihazını kaydederiz. Tarayan kişiler için IP adresi ve çerez yok.",
      now: "Bir tarama bize yalnızca zamanını, ülkesini ve tarayıcı türünü gönderir. Tarayan kişiler için IP adresi ve çerez yok. Tarama sayımını istediğiniz kod için kapatabilirsiniz.",
      next: "",
    },
    correctCodes: {
      title: "Teknik olarak doğru kodlar",
      text: "ISO/IEC 18004 standardına göre, güçlü hata düzeltme ve indirmeden önce kontrast kontrolüyle oluşturulur.",
      now: "QR kodları sessiz bölge ve hata düzeltmesi kullanır: varsayılan olarak ücretsiz kodlarda M, ödenmiş kodlarda Q, logoyla H. Oluşturucu düşük kontrastı bildirir ve tasarımlı kodları kontrol eder. Ücretsiz araç GS1 Digital Link kodları oluşturur.",
      next: "",
    },
    humanSupport: {
      title: "Bir insandan destek",
      text: "Gerçek bir kişi 2 iş günü içinde yanıtlar.",
      now: "Desteğe yazın, bir insan 2 iş günü içinde size yanıt verir.",
      next: "",
    },
  },
};

export default tr;
