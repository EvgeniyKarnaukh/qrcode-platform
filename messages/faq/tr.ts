const copy = {
  title: "Sık sorulan sorular",
  lead: "Ücretsiz ve kalıcı QR kodlar, fiyatlar, gizlilik ve baskıdan sonra olanlar hakkında net yanıtlar.",
  faqLink: "Sık sorulan sorular",
  helpLink: "Yardım merkezi",
  allQuestions: "Tüm soruları okuyun",
  moreHelp: "Hâlâ yardıma mı ihtiyacınız var?",
  guides: "Adım adım kılavuzlar",
  promise: "Sözümüz",
  refund: "İade politikası",
  privacy: "Gizlilik politikası",
  pricing: "Fiyatlar",
  support: "Desteğe ulaşın",
  "managedItems": [
    {
      "q": "Ödememde neden Link yazıyor?",
      "a": "Bu sitedeki kart ödemelerinde satıcı, bir Stripe hizmeti olan Link’tir. Link, ülkeniz için doğru vergiyi uygular, makbuzu ve faturayı e-postayla gönderir. Kart ekstrenizde LINK.COM* görünür. Kodun kendisinden, destekten ve ömür boyu sözümüzden yine biz sorumluyuz."
    },
    {
      "q": "Her ülkeden kartla ödeyebilir miyim?",
      "a": "Neredeyse her ülkeden. Stripe bu ödemeleri Çin, Küba, İran, Kosova, Kuzey Kore, Rusya, Suriye, Ascension Adası ve Tristan da Cunha’dan kabul etmez. Ödeme sırasında fiyatı kendi para biriminizde görebilirsiniz."
    }
  ],
  groups: {
    promise: {
      title: "Kodlar ve sözümüz",
      items: [
        {
          q: "Ücretsiz QR kod gerçekten ücretsiz mi?",
          a: "Evet. Statik kod oluşturucu için hesap gerekmez, filigran ve indirme sınırı yoktur. İçerik hizmetimizde değil, kodun kendisindedir.",
        },
        {
          q: "“Sonsuza kadar” ne demek?",
          a: "Kalıcı bir kodun son kullanma tarihi veya yenileme ücreti yoktur. Plan sona erdiğinde veya kodu arşivlediğinizde de son hedefini açmaya devam eder. Onu yalnızca kötüye kullanım, para iadesi veya ödeme itirazı durdurabilir.",
        },
        {
          q: "Bu söze neden güvenebilirim?",
          a: "Bağlantı kodları, web sitesinden ve veritabanından ayrı olarak Cloudflare üzerindeki ltqr.net adresini kullanır. Söz, koşullarımızda yazılıdır ve yönlendirme kurallarını her değişiklikte test ederiz. Bizde barındırılan içerik sayfalarının içeriğini göstermesi için ise web sitemiz hâlâ gereklidir.",
        },
        {
          q: "Lifetime QR Code kapanırsa ne olur?",
          a: "Yayınladığımız devir planı en az 12 ay önceden bildirim, bu süre boyunca yönlendirme ve ltqr.net ile yönlendirmelerin bunları sürdürmeyi taahhüt eden birine devrini öngörür. Kimse devralmazsa plan, alan adının ücreti ödendiği sürece sabit, önceden ödenmiş yönlendirmeler ve statik sayfalar öngörür. Alan adının ücretini on yıl önceden ödemek hâlâ yapılacaklar arasındadır.",
        },
        {
          q: "Statik ve kalıcı kodlar arasındaki fark nedir?",
          a: "Statik kod içeriğin kendisini taşır ve baskıdan sonra değiştirilemez. Kalıcı kod kısa bağlantımızı taşır, böylece basılı görseli değiştirmeden neyi açtığını değiştirebilirsiniz.",
        },
        {
          q: "Basılı bir statik kodu düzenlenebilir hale getirebilir miyim?",
          a: "Hayır. Statik kod hedefini veya içeriğini zaten taşır. Kalıcı bir kod oluşturup yeni görselini basın.",
        },
      ],
    },
    payments: {
      title: "Ödemeler ve planlar",
      items: [
        {
          q: "Kalıcı bir kod ne kadar?",
          a: "Bir kod, KDV dahil tek seferlik €29’dur. Kodun kendisi için aylık ücret yoktur. 10’lu ve 50’li paketler KDV dahil €199 ve €690’dır.",
        },
        {
          q: "Paketler nasıl çalışır?",
          a: "Paket, hesabınıza kredi ekler. Bir krediyle bir kalıcı kod oluşturursunuz. Kredileri tek tek veya toplu kullanın. Süreleri asla dolmaz.",
        },
        {
          q: "Abonelik gerekli mi?",
          a: "Hayır. Kalıcı kodları veya paketleri abonelik olmadan satın alabilirsiniz. Business ve Agency, araçlar ve kalıcı kod kredileri içeren isteğe bağlı planlardır. Güncel özellikler ve sınırlar için Fiyatlar sayfasına bakın.",
        },
        {
          q: "Business veya Agency planını iptal edersem ne olur?",
          a: "Planınız ödenmiş dönemin sonunda biter. Yalnızca plan araçları durur. Oluşturduğunuz kodlar çalışmaya devam eder ve değiştirilebilir. Kullanılmayan krediler sizin kalır.",
        },
        {
          q: "Para iadesi alabilir miyim?",
          a: "Kodunuz bizden kaynaklanan bir hata yüzünden çalışmayı bırakırsa ve bildiriminizden sonraki beş iş günü içinde düzeltemezsek ücretin tamamını iade ederiz. Teslim edilmiş bir kod, fikir değişikliği nedeniyle iade edilmez. Paketteki kullanılmamış krediler için tüketiciler 14 gün içinde cayma hakkını kullanabilir. Aboneliklerin ayrı koşulları vardır. Ayrıntılar ve yasal haklarınız için iade politikasına bakın.",
        },
        {
          q: "KDV faturası alabilir miyim?",
          a: "Evet. Gerekirse ödeme sırasında şirket adınızı ve KDV numaranızı girin. Ödemeden sonra Kodlarım bölümünde hesap menüsünü açıp Makbuzlar’ı seçerek makbuzunuzu yazdırın veya PDF olarak kaydedin.",
        },
      ],
    },
    usage: {
      title: "Kodlarınızı kullanma",
      items: [
        {
          q: "Baskıdan sonra hedefi nasıl değiştiririm?",
          a: "Satın alırken kullandığınız e-posta adresiyle giriş yapın. Kodlarım bölümünde kodu açın ve Düzenle’yi seçin, güvenli bir HTTPS adresi girin ve kaydedin. Değişikliğin her yere ulaşması yaklaşık bir dakika sürer, basılı kod aynı kalır.",
        },
        {
          q: "Taramaları sayabilir miyim?",
          a: "Kalıcı kodlar, tekil kişi sayımı olmadan gün, ülke ve cihaza göre tarama sayılarını gösterir. Bunları Kodlarım bölümünde bulursunuz. Kodu durdurmadan yalnızca o kod için sayımı kapatabilirsiniz.",
        },
        {
          q: "Tarayan kişiler hakkında hangi verileri saklıyorsunuz?",
          a: "Tek tek IP adreslerini veya izleme çerezlerini değil, ülke ile cihaz veya işletim sistemine göre günlük toplamları saklarız. Botlar ve bağlantı önizlemeleri sayılmaz. Gizlilik politikasına bakın.",
        },
        {
          q: "Kodlarımı ve bağlantılarımı dışa aktarabilir miyim?",
          a: "Evet. Kodlarım bölümünde hesap menüsündeki Her şeyi indir seçeneğinden CSV veya JSON indirebilirsiniz. JSON siparişleri de içerir. Panelde ayrıca kod görselleri ve bağlantı tablosu içeren bir ZIP de vardır.",
        },
        {
          q: "Bir kodu arşivlediğimde ne olur?",
          a: "Arşivlemek kodu yalnızca etkin listenizden gizler. Kod çalışmaya devam eder. Arşivlenen kodları Kodlarım bölümünde bulabilir ve etkin kodlara geri alabilirsiniz.",
        },
        {
          q: "Zararlı bir QR kodu nasıl bildiririm?",
          a: "Sayfanın altındaki QR kod bildir bağlantısını kullanın ve kısa bağlantıyı girin. Bir insan her bildirimi 24 saat içinde kontrol eder. Tehlikeli bulunan kod duraklatılır.",
        },
      ],
    },
  },
};
export default copy;
