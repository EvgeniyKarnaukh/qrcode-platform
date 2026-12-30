const tr = {
  breadcrumbHome: "Ana sayfa",
  stepsHeading: "Nasıl oluşturulur",
  faqHeading: "Sorular",
  typesHeading: "Tüm ücretsiz QR kod türleri",
  usesHeading: "İşletmeniz için QR kodlar",
  directoryIntro: "Her tür ücretsizdir, üyelik ve filigran yoktur. PNG, SVG veya baskıya hazır PDF indirin.",
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Web sitesi / URL",
      title: "Bağlantı için QR kod oluşturucu, ücretsiz, üyeliksiz",
      description:
        "Herhangi bir bağlantıyı ücretsiz QR koda dönüştürün. Üyelik, filigran ve süre sınırı yok. PNG, SVG veya PDF indirin ve baskıdan önce test edin.",
      h1: "Ücretsiz URL QR kod oluşturucu",
      intro: "Bir bağlantı yapıştırın, onu açan bir QR kod alın. Ücretsiz, hesapsız ve süresi asla dolmaz.",
      steps: [
        "https:// ile başlayan tam web adresini yapıştırın.",
        "Doğru sayfayı açtığını kontrol etmek için önizlemeyi telefon kameranızla tarayın.",
        "Ekranlar için PNG, tasarımcılar için SVG, baskı için PDF indirin.",
      ],
      sections: [
        {
          heading: "Statik mi kalıcı mı: baskıdan önce seçin",
          paragraphs: [
            "Ücretsiz bir URL kodu bağlantıyı görselin içinde saklar. Biz olmadan da sonsuza kadar çalışır, ancak asla başka bir yere yönlendirilemez. Sayfa taşınırsa kod işe yaramaz hale gelir.",
            "Kalıcı kod bunun yerine bizim kısa bağlantımızı saklar. Nereye götürdüğünü istediğiniz zaman değiştirebilir, ne sıklıkta tarandığını görebilirsiniz ve koşullarımızda, ödeme yapmayı bıraksanız bile çalışmaya devam edeceğine söz veririz.",
          ],
        },
        {
          heading: "Kısa bağlantılar daha iyi kodlar verir",
          paragraphs: [
            "Her karakter yeni kareler ekler. İzleme parametreleri olan uzun bir bağlantı, uzaktan taranması daha zor, yoğun bir kod oluşturur. Baskıdan önce gereksizleri çıkarın veya kalıcı bir kod kullanın: kısa bağlantısı, hedef ne olursa olsun görseli sade tutar.",
          ],
        },
      ],
      faq: [
        {
          q: "Ücretsiz URL QR kodunun süresi dolar mı?",
          a: "Hayır. Bağlantı görselin kendisinde yazılıdır, bu yüzden bizim tarafımızda süresi dolabilecek veya kapatılabilecek bir şey yoktur.",
        },
        {
          q: "Baskıdan sonra bağlantıyı değiştirebilir miyim?",
          a: "Ücretsiz kodda hayır. Adres değişebilecekse kalıcı bir kod seçin: istediğiniz zaman değiştirebilirsiniz.",
        },
        {
          q: "Ücretsiz kodumu tarayan kişileri izliyor musunuz?",
          a: "Hayır. Ücretsiz kod bağlantınızı doğrudan, sunucularımızdan geçmeden açar.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Wi-Fi QR kod oluşturucu: tek taramayla bağlantı",
      description:
        "Misafirlerin şifre yazmadan ağınıza bağlanması için ücretsiz Wi-Fi QR kodu oluşturun. iPhone ve Android’de çalışır. Üyelik yok, baskıya hazır PDF.",
      h1: "Ücretsiz Wi-Fi QR kod oluşturucu",
      intro: "Misafirler kamerayı tutar, Bağlan’a dokunur ve çevrimiçi olur. Uzun şifreler yazmak yok.",
      steps: [
        "Ağ adını büyük harfler dahil telefonunuzda göründüğü gibi yazın.",
        "Güvenlik türünü seçin (çoğu yönlendirici WPA2 veya WPA3 kullanır) ve şifreyi yazın.",
        "Bağlanmak için önizlemeyi tarayın, ardından tezgâh, oda veya buzdolabı kapısı için basın.",
      ],
      sections: [
        {
          heading: "iPhone ve Android’de çalışır",
          paragraphs: [
            "Kod, iPhone (iOS 11 ve sonrası) ve Android kameralarının doğrudan okuduğu Wi-Fi biçimini kullanır. Uygulama gerekmez.",
            "Şifreniz yalnızca görselde saklanır. Biz asla görmeyiz: kod tarayıcınızda oluşturulur.",
          ],
        },
        {
          heading: "Şifrenizi mi değiştirdiniz?",
          paragraphs: [
            "Wi-Fi kodu şifrenin kendisini taşır, bu yüzden şifre değişince yeni bir kod basarsınız. Misafir ağını, kasalarınızın ve kameralarınızın kullandığı ağdan ayrı tutun.",
          ],
        },
      ],
      faq: [
        {
          q: "Wi-Fi şifremi QR koda koymak güvenli mi?",
          a: "Bir karttaki şifreyi okuyan herkes gibi, kodu tarayan herkes de bağlanabilir. Herkese açık yerlerdeki kodlar için misafir ağı kullanın.",
        },
        {
          q: "Telefonum neden bağlanmayı önermiyor?",
          a: "Ağ adını ve güvenlik türünü kontrol edin. Adlarda büyük ve küçük harf fark eder ve WPA şifresi en az 8 karakter olmalıdır.",
        },
        {
          q: "Gizli ağlarda çalışır mı?",
          a: "Evet. Telefonların ağı araması için Gizli ağ seçeneğini işaretleyin.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Kartvizit (vCard)",
      title: "Kartvizitler için vCard QR kod oluşturucu, ücretsiz",
      description:
        "İletişim bilgilerinizle ücretsiz bir vCard kodu oluşturun. Uyumlu telefon bunları kaydetmeyi önerir. Kayıt yok; baskı için PDF.",
      h1: "Ücretsiz vCard QR kod oluşturucu",
      intro: "Uyumlu bir telefon, taramadan sonra iletişim bilgilerinizi yeniden yazmadan kaydetmeyi önerir.",
      steps: [
        "Kaydedilmesini istediğiniz bilgileri doldurun. Kalanını boş bırakın.",
        "Önizlemeyi tarayın: telefonunuz yeni kişi oluşturmayı önermelidir.",
        "Matbaanız veya tasarımcınız için kartvizit PDF’ini veya SVG’yi indirin.",
      ],
      sections: [
        {
          heading: "Daha az alan, daha kolay tarama",
          paragraphs: [
            "vCard kodu her alanla büyür. Ad, cep telefonu, e-posta ve web sitesi 2 ila 3 cm boyutunda bir kartvizite rahatça sığar. Şirketi yalnızca sizi bulmayı kolaylaştırıyorsa ekleyin.",
          ],
        },
        {
          heading: "Bilgileriniz sizin kalır",
          paragraphs: [
            "Kart tarayıcınızda oluşturulur ve görselde saklanır. Bize hiçbir şey yüklenmez ve bu site yok olsa bile kod çalışmaya devam eder.",
          ],
        },
      ],
      faq: [
        {
          q: "Hangi telefonlar vCard QR kodunu okuyabilir?",
          a: "iPhone’daki ve çoğu Android telefondaki yerleşik kamera onu yeni kişi olarak açar.",
        },
        {
          q: "Numaramı daha sonra güncelleyebilir miyim?",
          a: "Statik vCard’da hayır: yeni bir kod basın. Sık iş değiştiriyorsanız kalıcı bir kodu çevrimiçi profil sayfanıza yönlendirin.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "WhatsApp QR kod oluşturucu: tek taramayla sohbet",
      description:
        "Numaranızla ve hazır bir mesajla sohbet açan ücretsiz WhatsApp QR kodu. Mağazalar, restoranlar ve hizmetler için. Üyelik yok, filigran yok.",
      h1: "Ücretsiz WhatsApp QR kod oluşturucu",
      intro: "Müşteriler tarar ve mesajı önceden yazılmış bir WhatsApp sohbetinde size ulaşır.",
      steps: [
        "WhatsApp numaranızı ülke koduyla girin, örneğin +90 532 123 45 67.",
        "Hazır bir mesaj ekleyin, örneğin: Merhaba! Bir masa ayırtmak istiyorum.",
        "Test etmek için tarayın, ardından kapıya, fişe veya teslimat paketine basın.",
      ],
      sections: [
        {
          heading: "Önceden doldurulmuş bir mesajla başlayın",
          paragraphs: [
            "İnsanlar ilk olarak ne yazacaklarını nadiren bilir. Rezervasyon talebi veya ürün sorusu gibi kısa, hazır bir mesaj konuşmayı başlatır. Göndermeden önce yine de değiştirebilirler.",
          ],
        },
        {
          heading: "WhatsApp Business ile çalışır",
          paragraphs: [
            "Kod kişisel ve Business hesapları için WhatsApp wa.me bağlantısını kullanır. WhatsApp yüklü bir telefonda test edin.",
          ],
        },
      ],
      faq: [
        {
          q: "Neden numaranın WhatsApp’ta olmadığını söylüyor?",
          a: "Yerel yazımdaki baştaki sıfır olmadan tam uluslararası numarayı kullanın, örneğin 0532 yerine +90 532.",
        },
        {
          q: "Numarayı daha sonra değiştirebilir miyim?",
          a: "Ücretsiz kod değişemez. Numara değişebilecekse wa.me bağlantısına götüren kalıcı bir kod kullanın ve gerektiğinde değiştirin.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Düz metin",
      title: "Metin QR kod oluşturucu: internetsiz çalışır, ücretsiz",
      description:
        "Düz metni ücretsiz bir QR koda koyun: talimat, kapı kodu, seri numarası. İnternetsiz telefonda görünür. Üyelik yok, PNG, SVG ve PDF.",
      h1: "Ücretsiz metin QR kod oluşturucu",
      intro: "İnternet gerekmeden telefonda görünen kısa bir talimat, kod veya not.",
      steps: [
        "Metni yazın veya yapıştırın. Kısa olması daha iyidir: 300 karakterin altı kolay taranır.",
        "İnsanların tam olarak ne okuyacağını görmek için önizlemeyi tarayın.",
        "İndirin ve bilginin gerektiği yere basın.",
      ],
      sections: [
        {
          heading: "Düz metin ne zaman doğru seçimdir",
          paragraphs: [
            "Metni çekim olmayan yerlerde (bodrumlar, gemiler, uzak alanlar), seri numaraları ve demirbaş etiketleri için veya bir web sitesinin açık kalmasına asla bağlı olmaması gereken talimatlar için kullanın.",
          ],
        },
        {
          heading: "Her dil, her alfabe",
          paragraphs: [
            "Metin UTF-8 olarak saklanır, bu yüzden Türkçe karakterler, Kiril, Yunan ve Asya yazıları modern telefonlarda tam yazıldığı gibi görünür.",
          ],
        },
      ],
      faq: [
        {
          q: "Bir QR koda ne kadar metin sığar?",
          a: "Varsayılan M hata düzeltmesiyle yaklaşık 2300 bayta kadar (logoyla daha az; bir karakter birkaç bayt olabilir). Kodunuzu test edin. Uzun içerik için bir sayfaya bağlantı verin.",
        },
        {
          q: "Telefonun internete ihtiyacı var mı?",
          a: "Hayır. Metin görselin içindedir ve hemen görünür.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "E-posta",
      title: "Konu ve mesaj içeren e-posta QR kod oluşturucu",
      description:
        "Adresiniz, konu ve mesajı doldurulmuş yeni bir e-posta açan ücretsiz QR kod. Geri bildirim, rezervasyon ve destek için. Üyelik gerekmez.",
      h1: "Ücretsiz e-posta QR kod oluşturucu",
      intro: "Tek tarama, konusu ve mesajı önceden doldurulmuş yeni bir e-postayı size açar.",
      steps: [
        "E-postaları alacak adresi girin.",
        "Ayırt edebilmek için bir konu ekleyin, örneğin Geri bildirim masa 12.",
        "E-posta uygulamanızı açtığını test etmek için tarayın, ardından indirip basın.",
      ],
      sections: [
        {
          heading: "Nereden geldiğini konudan anlayın",
          paragraphs: [
            "Her yer için farklı konulu bir kod oluşturun: Geri bildirim vitrin, Geri bildirim fiş. Böylece gelen kutunuz, hiçbir izleme olmadan hangi noktanın en iyi çalıştığını gösterir.",
          ],
        },
      ],
      faq: [
        {
          q: "Hangi e-posta uygulaması açılır?",
          a: "Telefondaki varsayılan e-posta uygulaması: iPhone’da Mail, Android’de genellikle Gmail.",
        },
        {
          q: "E-posta otomatik olarak gönderilir mi?",
          a: "Hayır. Kişi doldurulmuş e-postayı görür ve gönderip göndermeyeceğine kendisi karar verir.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Telefon araması",
      title: "Telefon numarası QR kodu: tek taramayla arama",
      description:
        "Telefon numaranızla arama ekranını açan ücretsiz QR kod. Tabelalar, araçlar, el ilanları ve mağaza kapıları için. Üyelik yok, filigran yok, PDF.",
      h1: "Ücretsiz telefon numarası QR kod oluşturucu",
      intro: "Tarayın, telefon sizi aramaya hazır olsun. Yazmak yok, yanlış rakam yok.",
      steps: [
        "Yurt dışından gelenler için de çalışması için numarayı ülke koduyla girin.",
        "Önizlemeyi tarayın: arama ekranı numaranızla açılmalıdır.",
        "Araca, tabelaya veya el ilanına basın.",
      ],
      sections: [
        {
          heading: "İnsanların acelesi olan yerler için iyidir",
          paragraphs: [
            "Telefon kodu girdiğiniz numarayı doldurur. Kişi ne zaman arayacağına karar verir; baskıdan önce numarayı test edin.",
          ],
        },
      ],
      faq: [
        {
          q: "Hemen arama yapar mı?",
          a: "Uyumlu telefonda numara arama ekranında açılır; kişi arayıp aramayacağını seçer.",
        },
        {
          q: "Sabit hat numarası kullanabilir miyim?",
          a: "Evet. Cep veya sabit, arayabildiğiniz her numara çalışır.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "SMS QR kod oluşturucu: tek taramayla mesaj",
      description:
        "Numaranız ve metniniz doldurulmuş bir mesaj açan ücretsiz SMS QR kodu. Kayıt, oylama, anahtar kelime ve destek için. Üyelik gerekmez.",
      h1: "Ücretsiz SMS QR kod oluşturucu",
      intro: "Tarayın, metni önceden yazılmış SMS size gönderilmeye hazır olsun.",
      steps: [
        "Mesajları alacak telefon numarasını veya kısa numarayı girin.",
        "Mesajı ekleyin, örneğin KATIL gibi bir anahtar kelime.",
        "Telefonunuzda test etmek için tarayın, ardından basın.",
      ],
      sections: [
        {
          heading: "Yazım hatasız anahtar kelimeler",
          paragraphs: [
            "Kod tam anahtar kelimeyi önceden doldurarak kişinin yazmasına gerek bırakmaz.",
          ],
        },
      ],
      faq: [
        {
          q: "Mesaj otomatik olarak gönderilir mi?",
          a: "Hayır. Mesaj uygulaması her şey doldurulmuş olarak açılır ve kişi Gönder’e kendisi basar.",
        },
        {
          q: "Kişiye bir maliyeti var mı?",
          a: "Elle yazmakla aynı şekilde, kişinin normal SMS tarifesi uygulanır.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Konum",
      title: "Konum QR kod oluşturucu: haritada nokta açın",
      description:
        "Koordinatlardan haritada tam noktayı açan ücretsiz konum QR kodu. Girişler, otoparklar, etkinlikler ve teslimatlar için. iPhone ve Android’de çalışır.",
      h1: "Ücretsiz konum QR kod oluşturucu",
      intro: "İnsanları tam noktaya yönlendirin: doğru girişe, otoparka, buluşma yerine.",
      steps: [
        "Google Haritalar’da tam noktaya basılı tutun ve gösterilen iki sayıyı kopyalayın.",
        "Bunları ilk alana yapıştırın. Biz sizin için ayırırız.",
        "Noktayı kontrol etmek için önizlemeyi tarayın, ardından basın.",
      ],
      sections: [
        {
          heading: "Neden geo: değil de harita bağlantısı",
          paragraphs: [
            "Oluşturucu, uyumlu cihazlarda uygulamada veya tarayıcıda açılabilen, koordinatlarınızı içeren bir Google Maps bağlantısı kullanır.",
          ],
        },
        {
          heading: "Haritada bir nokta seçin",
          paragraphs: [
            "Koordinatlar bir kapı, yükleme alanı veya giriş seçmenizi sağlar. Doğruluk girdiğiniz koordinatlara ve haritaya bağlıdır; baskıdan önce işareti test edin.",
          ],
        },
      ],
      faq: [
        {
          q: "Hangi harita uygulaması açılır?",
          a: "Yüklüyse Google Haritalar, değilse haritayı tarayıcı gösterir.",
        },
        {
          q: "Noktayı daha sonra taşıyabilir miyim?",
          a: "Ücretsiz kodda hayır. Her yıl yeri değişen etkinlikler için kalıcı bir kod kullanın ve bağlantıyı güncelleyin.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Dinamik QR kod",
      title: "Dinamik QR kod: baskıdan sonra değiştirin, bir kez ödeyin",
      description:
        "Baskıdan sonra değiştirebileceğiniz, istatistikli dinamik QR kod. Tek seferlik {price}, abonelik yok, ödemeyi bıraksanız bile çalışır.",
      h1: "Asla çalışmayı bırakmayan dinamik QR kodlar",
      intro: "Baskıdan sonra kodun nereye gittiğini değiştirin ve taramaları görün. Bir kez ödeyin. Önce ücretsiz statik sürümü hemen burada deneyin.",
      steps: [
        "Nasıl göründüğünü görmek için aşağıda ücretsiz bir kod oluşturup test edin.",
        "Baskıya hazır olduğunuzda tek seferlik {price} ödeyerek kalıcı yapın.",
        "Gerektiğinde hedefi panelinizden değiştirin.",
      ],
      sections: [
        {
          heading: "Ödemeler durduğunda ne olur?",
          paragraphs: [
            "Abonelikli bir kodu basmadan önce ödemeler durursa ne olacağını kontrol edin. Yönlendirme devre dışı kalırsa yenilemeniz veya yeniden basmanız gerekebilir.",
            "Kalıcı kodlarımız tek seferlik ödemedir. Bir kodu arşivlemek veya planı bitirmek onu asla durdurmaz. Bunu koşullarımıza yazdık ve kural, kodumuzdaki otomatik testlerle korunur. Ödenmiş bir kodu yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı durdurabilir.",
          ],
        },
        {
          heading: "Neler alırsınız",
          paragraphs: [
            "Görselin içinde kısa bağlantımız, böylece kod sade kalır ve kolay taranır. Hedefi istediğiniz zaman değiştirin. Tarama sayılarını görün. Ajanslar ve ürün serileri için 10’lu ve 50’li paketler.",
          ],
        },
      ],
      faq: [
        {
          q: "Hizmeti kullanmayı bırakırsam ne olur?",
          a: "Kodunuz ayarladığınız son bağlantıya yönlendirmeye devam eder. Zaten bütün mesele bu.",
        },
        {
          q: "Aylık ücret var mı?",
          a: "Hayır. Kod başına tek ödeme. İsteğe bağlı ekip planları araçlar ekler ve plan sona erse de kodlar çalışmaya devam eder.",
        },
        {
          q: "Mevcut ücretsiz bir kodu dinamik hale getirebilir miyim?",
          a: "Hayır. Ücretsiz kod bağlantının kendisini taşır. Kalıcı kod, bir kez bastığınız yeni bir görseldir.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Restoran menüleri",
      title: "Restoran menüsü için QR kod: yeniden basmadan güncelleyin",
      description:
        "Restoran menünüz için QR kod oluşturun. Ücretsiz statik sürüm veya masa kartlarını yeniden basmadan yeni menüye yönlendirebileceğiniz kalıcı kod.",
      h1: "Restoran menünüz için QR kod",
      intro: "Menü bağlantınızı her masaya koyun. Kalıcı yapın, menü değiştiğinde asla yeniden basmayın.",
      steps: [
        "Menü sayfanızın veya PDF’in bağlantısını yapıştırın.",
        "Baskı boyutu alanında A5 masa kartı’nı seçin ve PDF’i indirin.",
        "Sandalyeden test edin: loş ışıkta, telefon kol mesafesinde.",
      ],
      sections: [
        {
          heading: "Menüler değişir. Masa kartları değişmemeli.",
          paragraphs: [
            "Menü adresi değişirse statik kod eski adresi açmaya devam eder. Kalıcı kodla masa kartını değiştirmeden hedefi güncelleyebilirsiniz.",
          ],
        },
        {
          heading: "Masalar için baskı ipuçları",
          paragraphs: [
            "Kodu en az 3 cm genişliğinde, açık zemin üzerinde koyu ve çevresinde belirgin bir boşlukla tutun. Lamine kartlar ışığı yansıtır: toplu baskıdan önce kendi ışığınızda test edin.",
          ],
        },
      ],
      faq: [
        {
          q: "PDF menüye bağlantı verebilir miyim?",
          a: "Evet. PDF’i web sitenize veya bir dosya barındırma hizmetine yükleyin ve bağlantısını kullanın. Kalıcı kodda menü değiştiğinde PDF bağlantısını değiştirebilirsiniz.",
        },
        {
          q: "Masadaki kod ne kadar büyük olmalı?",
          a: "Oturulan yerden taramak için 3 ila 5 cm yeterlidir. A5 masa kartımızda 8 cm’dir.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Kartvizitler",
      title: "Kartvizit için QR kod: tek taramayla kişi kaydı",
      description:
        "Bilgilerinizin tek taramayla kaydedilmesi için kartvizitinize QR kod ekleyin. Ücretsiz vCard kodu, baskıya hazır kartvizit PDF’i, üyelik yok.",
      h1: "Kartvizitiniz için QR kod",
      intro: "Uyumlu bir telefon, taramadan sonra iletişim bilgilerinizi yeniden yazmadan kaydetmeyi önerir.",
      steps: [
        "Kaydedilmesini istediğiniz bilgileri doldurun.",
        "Baskı boyutu alanında Kartvizit’i seçin ve PDF veya SVG indirin.",
        "SVG’yi matbaanıza veya tasarımcınıza gönderin: her boyutta net kalır.",
      ],
      sections: [
        {
          heading: "Kişi kartı mı bağlantı mı?",
          paragraphs: [
            "Kişi kodu bilgilerinizi doğrudan kaydeder ve internetsiz çalışır. Çevrimiçi profile giden bir bağlantı kodu daha fazlasını gösterebilir ve kalıcı kodla kartlar basıldıktan sonra bile güncelleyebilirsiniz.",
          ],
        },
        {
          heading: "Karttaki boyut",
          paragraphs: [
            "Kartvizit düzenimiz 3,5 cm'lik bir kod kullanır. Okunabilirlik veriye, baskıya ve ışığa bağlıdır; hedef boyutta bir örneği test edin.",
          ],
        },
      ],
      faq: [
        {
          q: "iPhone’da çalışır mı?",
          a: "Evet. iPhone kamerası kişi kodlarını okur ve kişiyi eklemeyi önerir.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Google yorumları",
      title: "Google yorumları için QR kodu: yorum formunu açın",
      description:
        "Google yorum formunuzu tek taramayla açan bir QR kod oluşturun. Fişlere, masalara ve tezgâha koyun. Ücretsiz, üyelik yok, baskıya hazır PDF.",
      h1: "Google yorumları için QR kod",
      intro: "Memnun müşteriler tarar ve doğrudan yorum formunuza ulaşır. İşletmenizi aramak yok.",
      steps: [
        "Google İşletme Profili’nde yorum isteme seçeneğini açın ve yorum bağlantısını kopyalayın.",
        "Buraya yapıştırın ve yorum formunun açıldığını kontrol etmek için önizlemeyi tarayın.",
        "Fişlere, masa kartlarına veya tezgâh için basın.",
      ],
      sections: [
        {
          heading: "Doğru anda isteyin",
          paragraphs: [
            "En iyi an, iyi bir deneyimin hemen sonrasıdır: kasada, fişte, hesapla birlikte masada. Oradaki bir kod, “yorum bırakmalıyım” düşüncesi ile yorum formu arasındaki tüm adımları kaldırır.",
          ],
        },
        {
          heading: "Dürüst olun",
          paragraphs: [
            "Google, yorum karşılığında ödül sunmaya veya yalnızca memnun müşterilerden yorum istemeye izin vermez. Herkesten isteyin, kod bunu kolaylaştırsın.",
          ],
        },
      ],
      faq: [
        {
          q: "Yorum bağlantımı nerede bulurum?",
          a: "Google İşletme Profili’nizde: yorum isteme veya daha fazla yorum alma seçeneğini açın ve gösterilen bağlantıyı kopyalayın.",
        },
        {
          q: "Bağlantı değişir mi?",
          a: "Google yorum bağlantıları genellikle sabittir. İşletmeyi taşıma veya adını değiştirme ihtimaliniz varsa kalıcı kod, yeniden basmadan güncellemenizi sağlar.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Ambalaj ve etiketler",
      title: "Yıllarca dayanan ambalaj ve etiketler için QR kod",
      description:
        "Ambalajlar için QR kodları: baskıdan sonra bağlantıyı değiştirin, bir kez ödeyin. Kodlar yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı nedeniyle durdurulur. 10 ve 50'li paketler.",
      h1: "Ambalaj ve etiketler için QR kodlar",
      intro: "Bir kutu rafta yıllarca durabilir. Üzerindeki kodun da o kadar uzun çalışması gerekir.",
      steps: [
        "Kodun nereye götüreceğine karar verin: talimatlar, tarifler, garanti, yeniden sipariş.",
        "O sayfayı daha sonra değiştirebilmek için kalıcı bir kod oluşturun.",
        "Ambalaj tasarımcınız için SVG veya PDF indirin.",
      ],
      sections: [
        {
          heading: "Ambalajın neden kalıcı koda ihtiyacı var",
          paragraphs: [
            "Web adresi değişirse statik kod eski adresi açmaya devam eder. Kalıcı kodla etiketi değiştirmeden hedefi güncelleyebilirsiniz.",
            "Ödenmiş bir kod, bize ödeme yapmayı bıraksanız bile çalışmaya devam eder. Koşullarımızda açıklandığı gibi yalnızca kötüye kullanım, tam para iadesi veya ödeme itirazı kodu durdurabilir.",
          ],
        },
        {
          heading: "Baskı kalitesi",
          paragraphs: [
            "SVG veya vektör PDF kullanın: matbaalar her boyutta kesin kareler elde eder. Küçük etiketlerde en az 1,5 cm boyut ve kodun çevresinde 4 kare genişliğinde boş kenar bırakın.",
          ],
        },
      ],
      faq: [
        {
          q: "Çok ürünümüz var. Toplu fiyat var mı?",
          a: "Evet. Toplu oluşturma ve CSV içe aktarma ile 10’lu ve 50’li kalıcı kod paketleri.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "GS1 Digital Link oluşturucu, ücretsiz ve üyeliksiz",
      description:
        "Ürününüz için ücretsiz GS1 Digital Link QR kodu oluşturun. GTIN’i ve web sitenizi girin, ambalaj için SVG, PNG veya PDF indirin.",
      h1: "Ücretsiz GS1 Digital Link QR kod oluşturucu",
      intro: "Ürün numaranızı, telefonların web sayfası olarak açtığı ve buna hazır kasaların barkod gibi okuduğu bir QR koda yerleştirin.",
      steps: [
        "Ürününüzün barkodunun altındaki numarayı (GTIN) ve web sitenizi yazın.",
        "Bağlantıyı açıp web sitenizin doğru sayfayı gösterdiğini kontrol edin.",
        "Ambalaj tasarımcınız için SVG veya PDF indirin ve basılı bir örneği test edin.",
      ],
      sections: [
        {
          heading: "Müşteriler ve kasalar için tek kod",
          paragraphs: [
            "GS1 Digital Link, ürün numarasının standart bir biçimde yazıldığı normal bir web adresidir. Telefon sayfayı açar. Buna hazır bir kasa ise numarayı okur.",
            "GS1 ve iş ortakları, dünya genelindeki mağazaların bu kodları 2027 sonuna kadar okuyabilmesini istiyor. Birçok kasa bunu henüz yapamıyor. Bu yüzden ambalajda alışılmış barkodu bırakın ve kaldırmadan önce satış yaptığınız mağazalara sorun.",
          ],
        },
        {
          heading: "Sizin alan adınız, sizin bağlantınız",
          paragraphs: [
            "Bağlantı kendi web sitenizi kullanır, yani kod bize bağlı değildir. Sayfada ne gösterileceğine siteniz karar verir ve bu sayfayı baskıdan sonra da değiştirebilirsiniz. Adresin kendisi değiştirilemez, bu yüzden alan adını elinizde tutun.",
          ],
        },
      ],
      faq: [
        {
          q: "GTIN’i nereden alabilirim?",
          a: "Ülkenizdeki GS1 kuruluşundan. Ürününüzün zaten bir barkodu varsa GTIN, barkodun altındaki numaradır. Biz numara vermiyor ve satmıyoruz.",
        },
        {
          q: "Web sitem yoksa ne yapmalıyım?",
          a: "Bağlantıyı açacak bir alan adına ihtiyacınız var. GS1’in de böyle bir adresi var: id.gs1.org. Baskıdan önce ülkenizdeki GS1 kuruluşuna ürününüzün orada açılıp açılamayacağını sorun.",
        },
        {
          q: "Sizden alınan kalıcı kod bir GS1 Digital Link midir?",
          a: "Şu anda değil. Kalıcı kod, ürün numarasını değil, kısa bağlantımızı içerir. Müşteriler kodu tarayabilir ama kasa ürünü bu koddan okuyamaz.",
        },
        {
          q: "Bağlantıyı nasıl kontrol ediyorsunuz?",
          a: "Numaranın son rakamını kontrol eder ve bağlantıyı GS1 standardına göre oluştururuz. Testlerimizde bağlantılar, GS1’in yayımladığı açık kaynaklı doğrulayıcıdan geçirilir. GS1 ile bir bağımız yoktur.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Etkinlikler ve afişler",
      title: "Etkinlikler, afişler ve el ilanları için QR kod",
      description:
        "Etkinlik afişleri, el ilanları ve biletler için QR kodlar. Biletlere, programa veya mekân haritasına bağlayın. Ücretsiz ya da gelecek yıl da geçerli kalıcı.",
      h1: "Etkinlikler ve afişler için QR kodlar",
      intro: "Afişi biletlere, programa veya mekân haritasına bağlayın ve hep doğru sayfaya yönlendirin.",
      steps: [
        "Biletlerin veya etkinlik sayfasının bağlantısını yapıştırın.",
        "Baskı boyutu alanında A4 afiş’i seçin ve PDF’i indirin.",
        "İnsanların afişi göreceği gibi, iki metre uzaktan test edin.",
      ],
      sections: [
        {
          heading: "Mesafeye göre boyut",
          paragraphs: [
            "Pratik bir kural: kod, tarama mesafesinin yaklaşık onda biri olmalıdır. 1 metre için 10 cm, 2 metre için 20 cm. A4 afiş düzenimiz 12 cm kullanır.",
          ],
        },
        {
          heading: "Tekrarlanan etkinlikler",
          paragraphs: [
            "Kalıcı bir kodu şimdi bu yılın sayfasına, daha sonra gelecek yılınkine yönlendirin. Pankartlar, roll-up’lar ve çıkartmalar çalışmaya devam eder.",
          ],
        },
      ],
      faq: [
        {
          q: "Bilet satış sayfasına bağlantı verebilir miyim?",
          a: "Evet. Her https bağlantısı çalışır: Eventbrite, Ticketmaster, kendi siteniz.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Emlak tabelaları",
      title: "Emlak tabelaları ve ilanları için QR kod",
      description:
        "Satılık ve Kiralık tabelalarına ilanı açan bir QR kod koyun. Bu mülk satılınca bir sonrakine yönlendirin. Tek ödeme, abonelik yok.",
      h1: "Emlak tabelaları için QR kodlar",
      intro: "Geçenler tabelayı tarar ve ilanı, fotoğrafları ve fiyatı anında görür.",
      steps: [
        "İlanın bağlantısını yapıştırın.",
        "Tabelanın bir sonraki mülkte yeniden kullanılabilmesi için kodu kalıcı yapın.",
        "Tabelacı için PDF veya SVG indirin.",
      ],
      sections: [
        {
          heading: "Tek tabela, birçok mülk",
          paragraphs: [
            "Tabelalar para tutar ve yeniden kullanılır. Kalıcı kodla her tabelayı güncel ilanına yönlendirir ve satıcıya göstermek için kaç kez tarandığını görürsünüz.",
          ],
        },
      ],
      faq: [
        {
          q: "Tabeladaki kod ne kadar büyük olmalı?",
          a: "Kaldırımdan taramak için en az 15 cm. Tabelacının bulanıklaşma olmadan büyütebilmesi için SVG kullanın.",
        },
      ],
    },
    "qr-code-landing-page": {
      "kind": "page",
      "group": "use",
      "nav": "QR kod sayfası",
      "title": "Kendi sayfası olan QR kod, web sitesi gerekmez",
      "description": "Kendi sayfanızı açan QR kod: resim, ad, arama, harita ve çalışma saatleri. Web sitesi gerekmez. Tek seferlik {price}, istediğiniz zaman düzenleyin.",
      "h1": "Kendi sayfası olan bir QR kod",
      "intro": "Web siteniz yok mu? Kodu tarayanlar kim olduğunuzu, açık olup olmadığınızı ve size nasıl ulaşacağını görür.",
      "steps": [
        "Bir resim ve renk seçin ya da kendi fotoğrafınızı yükleyin.",
        "Adınızı, kısa bir metin, iletişim düğmeleri ve çalışma saatlerini ekleyin.",
        "Kodu indirin, basın ve sayfayı istediğiniz zaman değiştirin."
      ],
      "sections": [
        {
          "heading": "Eldeki telefon için yapıldı",
          "paragraphs": [
            "Sayfa bugün açık olup olmadığınızı hemen gösterir. Tek dokunuşla arama yapılır veya harita açılır. Reklam yok, çerez yok, kurulacak bir şey yok."
          ]
        },
        {
          "heading": "Tek ödeme, sayfa kalır",
          "paragraphs": [
            "Sayfa, {price} tutarındaki her kalıcı koda dahildir. Aylık ücreti yoktur. İstediğiniz kadar düzenleyin. Basılı kod aynı kalır."
          ]
        }
      ],
      "faq": [
        {
          "q": "Web sitesine ihtiyacım var mı?",
          "a": "Hayır. Sayfayı biz barındırırız. Daha sonra web siteniz olursa aynı kodu ona yönlendirebilirsiniz."
        },
        {
          "q": "Sayfadan bana mesaj gönderilebilir mi?",
          "a": "Arama ve e-posta düğmeleri her sayfada vardır. İletişim formu Business ve Agency planlarıyla gelir."
        }
      ]
    },
    "qr-code-contact-form": {
      "kind": "page",
      "group": "use",
      "nav": "İletişim formu",
      "title": "İletişim formu açan QR kod",
      "description": "Aracınıza, tabelanıza veya el ilanınıza QR kod koyun, talepler e-postanıza gelsin. Tek kısa form. Business ve Agency planlarına dahildir.",
      "h1": "QR kodunuzun arkasında bir iletişim formu",
      "intro": "İnsanlar tarar, neye ihtiyaç duyduğunu yazar ve size hemen e-posta gelir.",
      "steps": [
        "Kalıcı bir kod oluşturun ve \"Sizin için hazırladığımız bir sayfa\" seçeneğini seçin.",
        "Business veya Agency ile iletişim formunu açın ve ne sorulacağını seçin.",
        "Kodu basın ve talepleri e-postanızdan veya hesabınızdan yanıtlayın."
      ],
      "sections": [
        {
          "heading": "Bilerek kısa",
          "paragraphs": [
            "Ad, telefon veya e-posta, mesaj ve isterseniz tercih edilen tarih. Her talep hesabınızda da saklanır, dolu bir posta kutusunda kaybolmaz."
          ]
        },
        {
          "heading": "Kullanıyorsanız CRM’inize",
          "paragraphs": [
            "Zapier veya Make her talebi kullandığınız CRM’e iletebilir. Bağlantıyı hesabınızdan kendiniz kurarsınız."
          ]
        }
      ],
      "faq": [
        {
          "q": "Planı iptal edersem ne olur?",
          "a": "Kod sayfanızı açmaya devam eder. Yalnızca form gizlenir. Aldığınız talepler hesabınızda kalır."
        },
        {
          "q": "Talepleri kim görebilir?",
          "a": "Siz ve ekibinizde düzenleme yetkisi olanlar. Talepler sizindir, biz yalnızca iletir ve saklarız. En geç 24 ay sonra sileriz."
        }
      ]
    },
    "qr-code-for-appointments": {
      "kind": "page",
      "group": "use",
      "nav": "Randevular",
      "title": "Randevu ve rezervasyon için QR kod",
      "description": "Kapınız, kartınız veya aynanız için randevu sayfanıza götüren QR kod: Calendly, Booksy, Fresha ve diğerleri. Bağlantıyı yeniden basmadan değiştirin.",
      "h1": "Randevular için QR kodlar",
      "intro": "Müşterileriniz kapalı veya meşgul olduğunuzda bile tarayıp randevu alır.",
      "steps": [
        "Randevu sayfanızın bağlantısını kopyalayın.",
        "Onu açan kalıcı bir kod ya da Business veya Agency ile randevu düğmeli bir sayfa oluşturun.",
        "Kapı, tezgâh ve kartlarınız için basın ve telefonunuzla deneyin."
      ],
      "sections": [
        {
          "heading": "Randevu hizmetini değiştirin, tabela kalsın",
          "paragraphs": [
            "Kalıcı kod istediğiniz zaman yeni bir adrese yönlendirilebilir. Randevu hizmetinizi değiştirin, basılı tüm kodlar sizi izler."
          ]
        },
        {
          "heading": "Nerede işe yarar",
          "paragraphs": [
            "Kapalıyken gelenler için kapıda, bir sonraki ziyaret için aynada veya tezgâhta ve dağıttığınız kartta."
          ]
        }
      ],
      "faq": [
        {
          "q": "Hangi randevu hizmetleri çalışır?",
          "a": "Herkese açık https bağlantısı veren her hizmet, örneğin Calendly, Booksy, Fresha veya Google randevu sayfası."
        },
        {
          "q": "Randevu hizmetim yok. Ne yapabilirim?",
          "a": "Arama düğmeli bir sayfa ya da Business ve Agency planlarında tercih edilen tarihli formu kullanın. Saati siz onaylarsınız."
        }
      ]
    },
  },
};

export default tr;
