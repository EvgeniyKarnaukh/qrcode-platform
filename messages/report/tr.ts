const tr = {
  metaTitle: "QR kod bildir | Lifetime QR Code",
  metaDescription:
    "Taradığınız QR kod sahte veya tehlikeli bir sayfaya mı götürdü? Bize bildirin. Her bildirimi 24 saat içinde kontrol ederiz.",
  title: "QR kod bildirin",
  lead: "Bize ait bir kod sahte bir giriş sayfası, dolandırıcılık veya beklemediğiniz bir indirme mi açtı? Bize bildirin. Bir insan her bildirimi 24 saat içinde kontrol eder ve sayfa tehlikeliyse kodu hemen duraklatırız.",
  safetyTip: "O sayfaya şifre veya kart numarası girdiyseniz şifrenizi hemen değiştirin ve bankanızı arayın.",
  form: {
    codeLabel: "Kodun altında yazan bağlantı",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "QR kodun altında yazar. Kodu kameranızla taradığınızda da görünür.",
    categoryLabel: "Sorun nedir",
    categories: {
      phishing: "Sahte giriş veya ödeme sayfası (kimlik avı)",
      malware: "Zararlı bir şey indiriyor",
      scam: "Aldatma veya dolandırıcılık",
      illegal: "Yasa dışı içerik",
      other: "Başka bir şey",
    },
    detailsLabel: "Ne oldu (isteğe bağlı)",
    detailsPlaceholder: "Kodu nerede buldunuz ve sayfa ne istedi.",
    emailLabel: "E-posta adresiniz (isteğe bağlı)",
    emailHelp: "Yalnızca kararımızı öğrenmek isterseniz. Başka hiçbir şey için kullanmayız.",
    submit: "Bildirimi gönder",
    sending: "Gönderiliyor…",
    doneTitle: "Teşekkürler. Bildiriminizi aldık.",
    doneText: "Bir insan 24 saat içinde kontrol edecek.",
    donePaused: "Google sayfanın tehlikeli olduğunu doğruluyor, bu yüzden bu kodu şimdiden duraklattık.",
    another: "Başka bir kod bildir",
    errors: {
      "code-missing": "Kodun altında yazan bağlantıyı girin.",
      "code-invalid": "Bu, bizim bağlantılarımıza benzemiyor. Bağlantılarımız ltqr.net/AB3DEF7 gibi görünür.",
      category: "Sorunun ne olduğunu seçin.",
      "details-too-long": "Lütfen 2.000 karakterin altında tutun.",
      "email-invalid": "E-posta adresini kontrol edin veya boş bırakın.",
      "unknown-code":
        "Bu kodu bulamadık. Kodun altındaki harfleri kontrol edin. Başka hizmetlere ait kodlar o hizmete bildirilir.",
      "rate-limited": "Son bir saatte ağınızdan çok fazla bildirim geldi. Lütfen daha sonra tekrar deneyin.",
      server: "Bizim tarafımızda bir sorun oluştu. Lütfen bir dakika sonra tekrar deneyin.",
    },
  },
  footerLink: "QR kod bildir",
};
export default tr;
