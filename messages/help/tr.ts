const copy = {
  title: "Yardım merkezi",
  lead: "QR kodlarınızı oluşturmak, basmak ve yönetmek için pratik bilgiler.",
  gettingStarted: "Başlarken",
  design: "Tasarım ve baskı",
  organization: "Paketler ve düzenleme",
  account: "Hesap ve güvenlik",
  allGuides: "Tüm kılavuzlar",
  openTool: "Aracı aç",
  moreHelp: "Daha fazla yardım mı gerekiyor?",
  faq: "Sık sorulan sorular",
  support: "Desteğe ulaşın",
  articles: {
    "create-free": {
      title: "Ücretsiz QR kod oluşturma",
      summary: "Hesap açmadan ve ödeme yapmadan statik bir kod oluşturun.",
      steps: [
        "Ücretsiz oluşturucuyu açın ve kodun neyi açacağını seçin.",
        "İstenen alanları doldurun. Siz yazdıkça önizleme güncellenir.",
        "Kodu telefonunuzla test edin, ardından PNG, SVG, PDF veya Yazdır’ı seçin. Statik bir kod baskıdan sonra değiştirilemez.",
      ],
    },
    "create-permanent": {
      title: "Kalıcı QR kod oluşturma",
      summary: "Baskıdan sonra değiştirebileceğiniz bir kod için bir kez ödeyin.",
      steps: [
        "Kalıcı kod formunu açın ve içerik türünü seçin. Web sitesi için güvenli bir HTTPS bağlantısı girin.",
        "İsterseniz bir ad ekleyin ve tasarım seçin. Koşulları ve hemen teslim onayını okuyup kabul edin.",
        "Güvenle ödeyin veya varsa bir kredi kullanın. Kodu indirin, ardından yönetmek için satın alma e-postanızla giriş yapın.",
      ],
    },
    "sign-in": {
      title: "Hesabınıza giriş yapma",
      summary: "Şifre yerine tek kullanımlık e-posta bağlantısı kullanın.",
      steps: [
        "Giriş sayfasını açın ve kodlarınızı satın alırken kullandığınız e-posta adresini girin.",
        "Bana giriş bağlantısı gönder’i seçin ve e-postayı bu cihazda açın. Gelmezse spam klasörüne bakın.",
        "Bağlantıyı bir saat içinde, bir kez açın. Süresi dolduysa veya kullanıldıysa yeni bir tane isteyin.",
      ],
    },
    "edit-destination": {
      title: "Basılı bir kodun bağlantısını değiştirme",
      summary: "Basılı QR kodu değiştirmeden hedefi güncelleyin.",
      steps: [
        "Giriş yapın ve kalıcı web sitesi kodunu Kodlarım bölümünde bulun.",
        "Kodu açın. Bağlantıyı değiştir’i seçin, yeni HTTPS adresini girin ve Kaydet’i seçin.",
        "Yaklaşık bir dakika bekleyin, ardından yeni hedefi kontrol etmek için basılı kodu tarayın.",
      ],
    },
    "edit-content": {
      title: "Barındırılan QR kod içeriğini değiştirme",
      summary: "Kişi, metin veya bizde barındırılan başka içerik açan kalıcı bir kodun bilgilerini güncelleyin.",
      steps: [
        "Bizde barındırılan içeriği açan kalıcı kodu Kodlarım bölümünde bulun.",
        "Kodu açın. İçeriği değiştir’i seçin ve o türe ait alanları güncelleyin.",
        "Kaydedin ve asıl kodu test edin. Görseli aynı kalır, tarayanlar güncel içeriği görür.",
      ],
    },
    "style-qr-code": {
      title: "QR kodun görünümünü özelleştirme",
      summary: "Hedefi değiştirmeden renkleri, şekilleri, logoyu ve çerçeveyi ayarlayın.",
      steps: [
        "Oluşturucuda hazır bir stil seçin veya tek tek seçenekler için Diğer ayarlar’ı açın.",
        "Kodu açık zemin üzerinde koyu tutun. Logo veya çerçeveyi yalnızca önizleme okunaklı kalıyorsa ekleyin.",
        "Mevcut bir kalıcı kod için Kodlarım bölümünde kodu açın, Tasarım’ı seçin, ayarlayın, kaydedin ve yeni görseli indirin.",
      ],
    },
    "download-qr-code": {
      title: "QR kod görsellerini indirme",
      summary: "Kullanımınıza uygun görsel veya belge biçimini seçin.",
      steps: [
        "Oluşturucu formunu doldurun veya satın aldığınız bir kodu Kodlarım bölümünde açın.",
        "Görsel için PNG indir’i, ölçeklenebilir tasarım için SVG’yi seçin.",
        "PDF ve Yazdır için satın alınmış kodda PDF ve baskı’yı açın. PDF yalnızca renkleri korur. Şekiller, logo ve çerçeve için SVG veya Yazdır kullanın.",
      ],
    },
    "print-qr-code": {
      title: "QR kod basma",
      summary: "Afiş, masa kartı veya çıkartma sayfası için bir QR kod hazırlayın.",
      steps: [
        "Ücretsiz oluşturucuda veya Kodlarım bölümünde kodu ve PDF ve baskı’yı açtıktan sonra baskı boyutunu seçin (A4, A5, kartvizit veya çıkartma), ardından PDF veya Yazdır’ı seçin.",
        "Kendi baskı tasarımınız için SVG veya PNG dosyasını indirip oraya yerleştirin.",
        "Kodun çevresindeki boş kenarı koruyun, gerçek boyutta bir deneme basın ve toplu baskıdan önce tarayın.",
      ],
    },
    "test-qr-code": {
      title: "QR kodu test etme",
      summary: "Baskıdan önce okunabilirliği gerçek bir telefonla kontrol edin.",
      steps: [
        "Kodunuzu tamamlayın, önizlemeyi ve kontrast veya tarama uyarılarını inceleyin.",
        "Ekrandaki önizlemeyi telefon kamerasıyla tarayın ve bağlantıyı veya içeriği doğrulayın.",
        "Gerçek boyutta bir örnek basın ve normal ışıkta test edin. Taranmıyorsa kodu büyütün, daha koyu renkler kullanın veya süslemeleri kaldırın.",
      ],
    },
    "buy-pack": {
      title: "Kod paketi satın alma",
      summary: "Tek ödemeyle hesabınıza kalıcı kod kredisi ekleyin.",
      steps: [
        "Paketler sayfasını açın ve 10’lu veya 50’li paketi seçin.",
        "Fiyatı ve koşulları okuyun, hemen teslim onayını verin ve satın alma düğmesini seçin.",
        "Ödemeyi tamamlayın. Kodlarım bölümünde kredileri görmek için ödeme e-postasıyla giriş yapın. Kredilerin süresi dolmaz.",
      ],
    },
    "use-credits": {
      title: "Krediyle kod oluşturma",
      summary: "Bir kod daha satın almak yerine tek kredi kullanın.",
      steps: [
        "Kredilerin bulunduğu e-posta adresiyle giriş yapın.",
        "Kodlarım bölümünde Yeni kalıcı kod’u seçin ve alanları doldurun.",
        "Ödeme düğmesi yerine 1 kredi kullan’ı seçin. Kodu indirin ve Kodlarım bölümünde yönetin.",
      ],
    },
    "bulk-csv": {
      title: "CSV ile toplu kod oluşturma",
      summary: "Hesap kredileriyle birden çok kalıcı web sitesi kodu oluşturun.",
      steps: [
        "Giriş yapın ve Kodlarım bölümünde Toplu oluştur’u seçin.",
        "url veya link sütunu ve isteğe bağlı name sütunu olan, en fazla 1000 satırlık bir CSV yükleyin ya da her satıra bir bağlantı yapıştırın. Her bağlantı HTTPS olmalıdır. Yardım için Dosya biçimi bölümünü açın veya Örnek CSV dosyasını indirin.",
        "Satır başına bir krediniz olduğunu kontrol edin ve Kodları oluştur’u seçin. Bildirilen satırları düzeltip yeniden gönderin. SVG ve PNG görsellerini, bağlantı tablosunu ve PDF raporunu içeren ZIP’i indirin.",
      ],
    },
    "find-codes": {
      title: "Panelde kod bulma",
      summary: "Arşivdekiler dahil kalıcı kodları hızla arayın ve filtreleyin.",
      steps: [
        "Giriş yapın, Kodlarım’ı ve ardından Arama ve filtreler’i açın.",
        "Kod ara alanına bir ad, kısa kod veya hedef yazın. Siz yazdıkça sonuçlar güncellenir.",
        "Klasör, etiket veya duruma göre filtreleyin. Tam listeye dönmek için Temizle’yi seçin. Gerekirse Arşivde bölümünü genişletin.",
      ],
    },
    "organize-codes": {
      title: "Kodları klasör ve etiketlerle düzenleme",
      summary: "Basılı bağlantıları etkilemeden kodları gruplayın.",
      steps: [
        "Kodlarım’ı açın ve Klasör ve etiketleri yönet’i genişletin.",
        "Klasör veya etiket oluşturun. Mevcut olanları yönetmek için Yeniden adlandır veya Sil’i kullanın.",
        "Kodu açın, Klasör ve etiketler’i seçin, en fazla bir klasör ve istediğiniz kadar etiket işaretleyin, ardından Kaydet’i seçin. Klasör veya etiket silmek kodları silmez.",
      ],
    },
    "archive-code": {
      title: "Kodu arşivleme veya geri alma",
      summary: "Bir kodu durdurmadan etkin listeden gizleyin.",
      steps: [
        "Kodu Kodlarım bölümünde bulun, açın ve Arşivle’yi seçin.",
        "Kod yönlendirmeye devam eder. Onu Arşivde bölümünde veya Arşivde durum filtresiyle bulun.",
        "Etkin kod listesine döndürmek için Etkin kodlara geri al’ı seçin.",
      ],
    },
    "export-data": {
      title: "Kodlarınızı ve verilerinizi dışa aktarma",
      summary: "Kısa bağlantıların, hedeflerin ve siparişlerin kendi kopyanızı saklayın.",
      steps: [
        "Giriş yapın, Kodlarım’ı açın ve Verileriniz bölümünü genişletin.",
        "Tablo için Kodlar, CSV’yi, kodlar ve siparişler için Kodlar ve siparişler, JSON’u seçin.",
        "Kod görsellerini ve bağlantı tablosunu ZIP olarak istiyorsanız kodların üzerindeki Tümünü indir’i kullanın.",
      ],
    },
    receipts: {
      title: "Makbuz veya KDV faturası alma",
      summary: "Bir satın almanın makbuzunu bulun ve yazdırın.",
      steps: [
        "Gerekirse ödeme sırasında şirketinizi ve KDV numaranızı girin.",
        "Ödeme yaptığınız e-posta adresiyle giriş yapın ve Kodlarım bölümünde Makbuzlar’ı seçin.",
        "İlgili satın almada Aç’ı, ardından Yazdır veya PDF olarak kaydet’i seçin.",
      ],
    },
    "scan-statistics": {
      title: "Tarama istatistiklerini görme veya kapatma",
      summary: "Günlük tarama sayılarını görün veya bir kod için sayımı kapatın.",
      steps: [
        "Kodlarım bölümünde kalıcı bir kod bulun ve Taramalar’ı açın.",
        "Bir dönem seçin ve gün, ülke, cihaz ve sisteme göre toplamları inceleyin. Günler UTC’ye göredir.",
        "Kodu durdurmadan yeni taramaları saymayı bırakmak için Sayımı kapat’ı seçin. Sayımı aç ile devam ettirin. Haftalık e-postaları da aynı sayfadan yönetin.",
      ],
    },
    "manage-subscription": {
      title: "Aboneliği yönetme veya iptal etme",
      summary: "Kodlarınızı kaybetmeden Business veya Agency planınızı değiştirin.",
      steps: [
        "Giriş yapın ve Kodlarım bölümünde planınızı bulun.",
        "Faturalama portalını açmak için planınızın yanındaki Yönetin’i seçin. Değişikliği veya iptali orada inceleyip onaylayın.",
        "İptal ederseniz plan araçları ödenmiş dönemin sonuna kadar açık kalır. Mevcut kodlarınız ve kullanılmayan kredileriniz sizin kalır.",
      ],
    },
    "report-abuse": {
      title: "Güvenli olmayan bir QR kodu bildirme",
      summary: "Kodlarımızdan biri zararlı içeriğe götürüyorsa bize bildirin.",
      steps: [
        "Sayfanın altındaki QR kod bildir’i açın. Kodun altında yazan kısa bağlantıyı girin.",
        "Bir neden seçin ve isterseniz ne olduğunu anlatın. Yanıt istiyorsanız e-posta adresinizi ekleyin.",
        "Bildirimi gönder’i seçin. Bir insan bildirimleri 24 saat içinde inceler. Zararlı siteye giriş bilgisi girdiyseniz şifrenizi değiştirin. Ödeme bilgileri girdiyseniz bankanızı arayın.",
      ],
    },
  },
};
export default copy;
