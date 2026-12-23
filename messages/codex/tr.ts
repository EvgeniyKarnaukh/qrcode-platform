const tr = {
  promiseTitle: "QR kodunuz asla çalışmayı bırakmaz. Bize ödeme yapmayı bıraksanız bile.",
  promiseText:
    "Diğer oluşturucular, menü veya kutu çoktan basılmışken abonelik bitince kodları kapatır. Biz kapatmayız. Ücreti ödenmiş bir kod yalnızca dolandırıcılık için kullanılırsa ya da ödeme iade edilirse veya ödemeye itiraz edilirse durur.",
  rulesTitle: "Uymayı taahhüt ettiğimiz 10 kural",
  rulesLead:
    "QR kod şirketleri için ortak bir standart yok, bu yüzden kendi standardımızı yazdık. Her kural, yürürlükte olup olmadığını dürüstçe gösterir.",
  readAll: "Kuralların tamamını okuyun",
  seePrices: "Fiyatları görün: bir kez ödeyin, €29’dan başlar",
  status: { live: "Yürürlükte", partly: "Kısmen yürürlükte", "with-plans": "Planların ilk gününden itibaren", building: "Hazırlanıyor" },
  page: {
    metaTitle: "Dürüst QR kodlar için 10 kural | Lifetime QR Code",
    metaDescription:
      "Uyduğumuz, her birinin durumu dürüstçe belirtilen on açık kural: asla kapanmayan kodlar, gizli deneme süresi yok, dışa aktarılabilir veriler, destekte bir insan.",
    eyebrow: "Davranış kurallarımız, sürüm 1.0",
    title: "Dürüst QR kodlar için 10 kural",
    lead: "QR kod şirketleri için ortak bir standart yok. Bu yüzden kendi kurallarımızı yazdık ve herkese açtık. Her kural, yürürlükte olup olmadığını ve geriye ne kaldığını dürüstçe söyler.",
    summary: "Bugün 10 kuraldan tam olarak yürürlükte olanlar: {live}.",
    updated: "Son güncelleme: {date}.",
    nowLabel: "Şu anda yürürlükte",
    nextLabel: "Sırada olan",
    whyTitle: "Bunu neden yayınlıyoruz",
    whyText:
      "Birçok QR hizmeti, menü veya kutu çoktan basılmışken abonelik bitince kodları kapatır. Denetleyebileceğiniz bir kural, bir slogandan daha değerlidir. 10 kuralın tümü yürürlüğe girdiğinde bunları her şirketin imzalayabileceği açık bir standart olarak yayınlayacağız.",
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
      now: "Kurallarımızda yazılıdır ve her değişiklikte test edilir. Ücreti ödenmiş bir kodu yalnızca dolandırıcılık, para iadesi veya ters ibraz durdurur.",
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
      now: "Kodlarım bölümündeki “Yönet veya iptal et” düğmesi, planı iki tıkla iptal ettiğiniz faturalama sayfasını açar. Arama yok, vazgeçirme teklifi yok ve kodlarınız çalışmaya devam eder.",
      next: "",
    },
    yourCodes: {
      title: "Kodlarınız size aittir",
      text: "Kendi alan adınızı kullanın, her kodu ve bağlantıyı CSV veya JSON olarak dışa aktarın.",
      now: "Tüm kodları, bağlantıları ve siparişleri Kodlarım bölümünden istediğiniz zaman, ücretsiz olarak CSV veya JSON biçiminde indirin. Business ve Agency ile kodlarınız kendi alan adınızı da taşıyabilir. Alan adını ve DNS kaydını koruduğunuz sürece plan bittikten sonra da çalışır. Her kodun ltqr.net adresi her zaman çalışır.",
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
      now: "Kodlar Q düzeyinde hata düzeltme ve tam boş kenar alanıyla ISO/IEC 18004 standardına uyar. Oluşturucu zayıf kontrast konusunda uyarır ve özel tasarımlı kodun hâlâ okunduğunu kontrol eder. Ücretsiz bir araç, ürünler için GS1 Digital Link kodları oluşturur.",
      next: "",
    },
    humanSupport: {
      title: "Bir insandan destek",
      text: "Gerçek bir kişi 2 iş günü içinde yanıtlar.",
      now: "Desteğe yazın, bir insan 2 iş günü içinde yanıtlasın.",
      next: "",
    },
  },
};

export default tr;
