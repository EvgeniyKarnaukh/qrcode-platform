const tr = {
  ownerPausedSubject: "{slug} QR kodunuz güvenlik incelemesi için duraklatıldı",
  ownerPausedBody:
    "Merhaba,\n\nKalıcı QR kodunuz {link} duraklatıldı. Neden: {reason}.\n\nDuraklatıldığı sürece kodu tarayanlar sayfanız yerine bir güvenlik uyarısı görür. Her duraklatmayı 24 saat içinde inceleriz. Bağlantı güvenliyse bu e-postayı yanıtlayıp bize bildirin. Sayfa ele geçirildiyse veya değiştirildiyse düzeltip yanıtlayın, kodu yeniden açarız.\n\nKodunuz, basılı çıkartmalarınız ve kısa bağlantınız sizin kalır. Hiçbir şey silinmedi.\n\n{brand}",
  ownerRestoredSubject: "{slug} QR kodunuz yeniden çalışıyor",
  ownerRestoredBody: "Merhaba,\n\nQR kodunuz {link} için güvenlik incelemesi tamamlandı. Sayfanızı yeniden açıyor.\n\n{brand}",
  reasonLinkCheck: "Google açtığı sayfayı güvensiz olarak işaretledi ({threats})",
  reasonReport: "biri kodu bildirdi ve açtığı sayfayı kontrol ediyoruz",
  reasonManual: "ekibimiz açtığı sayfayı kontrol ediyor",
  adminReportSubject: "[Kötüye kullanım bildirimi] {slug} · {category} · son yanıt: {due}",
  adminReportBody:
    "Yeni kötüye kullanım bildirimi.\n\nKod: {slug}\nAçtığı adres: {destination}\nKategori: {category}\nAyrıntılar: {details}\nBildiren: {reporter}\nOtomatik kontrol: {check}\nKodun şu anki durumu: {status}\n\nYönetim panelinde karar verin: {adminUrl}",
  adminPausedSubject: "[Otomatik duraklatma] {slug}, Google tarafından güvensiz olarak işaretlendi",
  adminPausedBody:
    "{slug} kodu otomatik olarak duraklatıldı.\n\nAçtığı adres: {destination}\nTehditler: {threats}\nSahip: {owner}\n\n24 saat içinde inceleyin: {adminUrl}",
  adminDigestSubject: "[Güvenlik] {open} açık bildirim, {overdue} tanesi 24 saati geçti",
  adminDigestBody:
    "Günlük güvenlik özeti.\n\nAçık bildirimler: {open}\nSöz verilen 24 saati geçenler: {overdue}\nBugün kontrol edilen bağlantılar: {checked}\nYeni işaretlenip duraklatılanlar: {paused}\nBaşarısız kontroller (yarın yeniden denenecek): {errors}\n\n{adminUrl}",
  none: "yok",
};
export default tr;
