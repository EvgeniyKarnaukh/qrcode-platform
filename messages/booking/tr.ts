const messages = {
  "visitor": {
    "service": "Ne için randevu almak istiyorsunuz?",
    "minutes": {
      "one": "{count} dakika",
      "other": "{count} dakika"
    },
    "day": "Bir gün seçin",
    "time": "Bir saat seçin",
    "later": "Sonraki günler",
    "earlier": "Önceki günler",
    "zone": "Saat dilimi: {zone}",
    "none": "Bu günlerde boş saat yok.",
    "details": "Bilgileriniz",
    "name": "Adınız",
    "email": "E-posta",
    "book": "Randevu al",
    "booking": "Randevu alınıyor…",
    "changeTime": "Saati değiştir",
    "taken": "Bu saat az önce alındı. Lütfen başka bir saat seçin.",
    "failed": "Randevu alınamadı. Lütfen tekrar deneyin.",
    "tooMany": "Bu e-posta adresiyle zaten birkaç randevu var. Lütfen iletişime geçin: {name}.",
    "notNow": "Çevrimiçi randevu şu anda kullanılamıyor. Lütfen doğrudan iletişime geçin: {name}.",
    "doneTitle": "Randevunuz alındı",
    "doneText": "Ayrıntıları e-postanıza gönderdik. Oradan değiştirebilir veya iptal edebilirsiniz.",
    "addCalendar": "Takvimime ekle",
    "another": "Başka bir saat seç"
  },
  "manage": {
    "title": "Randevunuz",
    "cancel": "Randevuyu iptal et",
    "ask": "Bu randevu iptal edilsin mi?",
    "keep": "Kalsın",
    "cancelled": "Randevunuz iptal edildi.",
    "past": "Bu randevu artık buradan değiştirilemez."
  },
  "mailVisitor": {
    "subject": "{name} randevunuz: {when}",
    "manage": "Değiştir veya iptal et",
    "cancelSubject": "İptal edildi: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Yeni randevu: {visitor}, {when}",
    "text": "Takviminize eklendi.",
    "cancelSubject": "Randevu iptal edildi: {visitor}, {when}",
    "brokenSubject": "Takviminizin bağlantısı kesildi",
    "brokenText": "Yeniden bağlayana kadar sayfanızdan kimse randevu alamaz. Mevcut randevular takviminizde kalır."
  },
  "owner": {
    "ask1": "Ne zaman meşgul olduğunuzu görürüz",
    "ask1Hint": "Yalnızca saatleri, içeriği asla. Böylece dolu bir saate randevu alınmaz",
    "ask2": "Yeni randevuları ekleriz",
    "ask2Hint": "İptal edilirse kaldırırız",
    "ask3": "İstediğiniz zaman bağlantıyı kesebilirsiniz",
    "ask3Hint": "Alınmış randevular takviminizde kalır",
    "calendar": "Takvim",
    "hours": "Çalışma saatleri",
    "services": "Hizmetler",
    "addService": "Hizmet ekle",
    "serviceName": "Hizmetin adı",
    "duration": "Dakika olarak süre",
    "price": "Göstermek isterseniz fiyat",
    "break": "Randevular arası mola",
    "notice": "En az bu kadar önce randevu alınmalı",
    "ahead": "En fazla bu kadar ileriye randevu alınabilir",
    "next": "Sonraki randevu",
    "noNext": "Henüz randevu yok.",
    "useCalendar": "Takviminiz",
    "useLink": "Bir bağlantı",
    "moved": "Takviminizde bir randevuyu taşır veya silerseniz lütfen ziyaretçiye kendiniz haber verin. Bu durumda biz yazmayız.",
    "broken": "Takviminizin yeniden bağlanması gerekiyor.",
    "missing": {
      "calendar": "Bir takvim seçin.",
      "service": "En az bir hizmet ekleyin.",
      "name": "Her hizmete bir ad verin.",
      "check": "Saat dilimini, çalışma saatlerini ve sayıları kontrol edin."
    }
  }
};
export default messages;
