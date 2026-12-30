const messages = {
  "title": "Bağlantılar",
  "intro": "Talepler ve randevular zaten kullandığınız araçlara gider.",
  "calendar": "Takvim",
  "crm": "CRM",
  "on": "Açık",
  "paused": "Duraklatıldı",
  "broken": "Kontrol edin",
  "inPlans": "Bağlantılar Business ve Agency planlarına dahildir.",
  "seePrices": "Fiyatları gör",
  "book": {
    "other": "Başka bir randevu sayfası",
    "otherHint": "Bağlantı yapıştırın: Calendly, Booksy ve diğerleri",
    "label": "Randevu al",
    "link": "Randevu bağlantısı",
    "where": "Her sayfada ayarlanır: sayfayı açın ve randevu düğmesini etkinleştirin."
  },
  "hook": {
    "title": "Başka bir CRM",
    "hint": "Zapier veya Make üzerinden",
    "address": "Webhook adresi",
    "make1": "Make içinde bir senaryo oluşturun ve \"Webhooks\", \"Custom webhook\" ekleyin.",
    "zapier1": "Zapier içinde \"Webhooks by Zapier\", \"Catch Hook\" ile başlayan bir Zap oluşturun.",
    "step2": "Orada verilen adresi kopyalayıp yukarıya yapıştırın.",
    "step3": "Bir test talebi gönderin, ardından sonraki adım olarak CRM’inizi seçin.",
    "cost": "Zapier bunun için ücretli plan ister. Make’in ücretsiz planı vardır."
  },
  "test": {
    "button": "Test talebi gönder",
    "ok": "Ulaştı.",
    "failed": "Ulaşmadı. Lütfen adresi kontrol edin."
  },
  "secret": {
    "title": "İmza anahtarı",
    "text": "Geliştiriciler için: talebin bizden geldiğini kanıtlar.",
    "show": "Göster"
  },
  "error": {
    "address": "Lütfen https:// ile başlayan tam bir adres yapıştırın.",
    "blocked": "Bu adresi kullanamıyoruz."
  },
  "last": "Son talep: {time}",
  "save": "Kaydet",
  "disconnect": {
    "button": "Bağlantıyı kes",
    "title": "{service} bağlantısı kesilsin mi?",
    "text": "Yeni talepler artık oraya gitmez. Buraya ve e-postayla gelmeye devam eder."
  },
  "mail": {
    "subject": "{service} taleplerinizi kabul etmiyor",
    "text": "Hiçbir talep kaybolmadı: hepsi hesabınızda. Lütfen Bağlantılar bölümünü açıp bunu kontrol edin.",
    "button": "Bağlantıları aç"
  },
  "direct": {
    "connect": "{service} bağla",
    "continue": "{service} ile devam et",
    "notNow": "Şimdi değil",
    "willAsk": "{service} giriş yapmanızı ve izin vermenizi isteyecek.",
    "ask1": "Her talep bir kişi veya potansiyel müşteri olur",
    "ask1Hint": "Mesaj not olarak eklenir",
    "ask2": "Hiçbir şeyi silmez veya üzerine yazmayız",
    "ask2Hint": "Önce e-postaya göre mevcut kişiyi ararız",
    "ask3": "İstediğiniz zaman bağlantıyı kesebilirsiniz",
    "ask3Hint": "Oluşturulmuş kişiler {service} içinde kalır",
    "connected": "Bağlandı",
    "auto": "Her yeni talep kendiliğinden {service} hesabına gider.",
    "toName": "Kişi adı",
    "toNote": "Not",
    "pageName": "Sayfa adı",
    "toSource": "Kaynak",
    "testMade": "\"{name}\" adlı bir test kişisi ekledik. {service} içinden silebilirsiniz.",
    "handedOver": "İletildi"
  },
  "reason": {
    "denied": "Erişime izin verilmedi. Hiçbir şey değişmedi.",
    "expired": "Bu çok uzun sürdü. Lütfen yeniden bağlanın.",
    "signInAgain": "{service} erişimimizi artık kabul etmiyor. Lütfen yeniden bağlanın.",
    "noAnswer": "{service} yanıt vermedi. Tekrar deneyeceğiz.",
    "rejected": "{service} bu talebi kabul etmedi. Oradaki zorunlu alanları kontrol edin."
  },
  "salesforce": {
    "id": "Salesforce kuruluş kimliği",
    "step1": "Salesforce içinde Setup, Company Information bölümünü açıp Organization ID değerini kopyalayın.",
    "step2": "Web-to-Lead özelliğini açın ve reCAPTCHA denetimini kapalı bırakın.",
    "note": "Salesforce bu yolla günde 500 adede kadar potansiyel müşteri kabul eder ve her birini ayrıca onaylamaz.",
    "testSent": "\"{name}\" adlı bir test potansiyel müşterisi gönderdik. Salesforce bunu onaylamaz, bu yüzden potansiyel müşterilerinizin arasında arayın.",
    "repeats": "Salesforce her talep için yeni bir potansiyel müşteri kaydı oluşturur. Tekrarlara ne olacağına kendi yinelenen kayıt kuralları karar verir."
  }
};
export default messages;
