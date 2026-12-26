const tr = {
  inviteScreen: {
    "title": "Ekibe katılın",
    "leadAdmin": "{inviter} sizi QR kodları üzerinde yönetici olarak çalışmaya davet ediyor.",
    "leadEditor": "{inviter} sizi QR kodlarını düzenlemeye davet ediyor.",
    "leadViewer": "{inviter} sizi QR kodlarını ve taramalarını görüntülemeye davet ediyor.",
    "join": "Katıl",
    "joinAs": "{email} olarak katılıyorsunuz",
    "signIn": "Katılmak için giriş yap",
    "joined": "Ekiptesiniz."
  },
  transferScreen: {
    "title": "Bu kod sizin olabilir",
    "lead": "{sender} size “{name}” kodunu veriyor. Neyi açacağına siz karar verirsiniz ve kod ömür boyu çalışır.",
    "signIn": "Kabul etmek için giriş yap"
  },
  linkScreen: {
    "expired": "Bu bağlantı artık çalışmıyor"
  },

  roles: { owner: "Sahip", admin: "Yönetici", editor: "Düzenleyici", viewer: "Görüntüleyici" },
  errors: {
    signedOut: "Oturumunuz sona erdi. Tekrar giriş yapın.",
    notAllowed: "Bu hesaptaki rolünüz buna izin vermiyor.",
    noTeamPlan: "Ekipler Business ve Agency planlarına dahildir.",
    noClientPlan: "Müşteri çalışma alanları Agency planına dahildir.",
    seatsFull: "Planınızdaki tüm yerler dolu. Önce bir üyeyi veya açık bir daveti kaldırın.",
    clientsFull: "Planınızdaki tüm müşteri çalışma alanları kullanımda. Önce bir müşteriyi arşivleyin.",
    badEmail: "Geçerli bir e-posta adresi girin.",
    badName: "1 ile 80 karakter arasında bir ad girin.",
    badRole: "Bir rol seçin.",
    selfInvite: "Bu sizin kendi e-posta adresiniz.",
    alreadyMember: "Bu kişi zaten ekipte.",
    notFound: "Bunu bulamadık.",
    codeNotTransferable: "Yalnızca bu hesaptaki çalışan bir kod devredilebilir.",
    failed: "Bir sorun oluştu. Lütfen tekrar deneyin.",
  },
  invite: {
    metaTitle: "Bir ekibe katılın | Lifetime QR Code",
    wrongEmail: "Bu davet {email} için, ancak {current} olarak giriş yaptınız. Çıkış yapıp {email} adresiyle giriş yapın.",
    invalid: "Bu davet bağlantısı artık geçerli değil. Yeni bir tane isteyin.",
    seatsFull: "Bu ekipteki tüm yerler şu anda dolu. Sizi davet eden kişiden bir yer açmasını isteyin.",
  },
  transfer: {
    metaTitle: "Bir QR kod teslim alın | Lifetime QR Code",
    note: "Basılı kopyalar devir sırasında ve sonrasında çalışmaya devam eder. Tarayan kişiler için hiçbir şey değişmez.",
    accept: "Kodu kabul et",
    accepted: "Kod artık hesabınızda.",
    wrongEmail: "Bu kod {email} adresine sunuldu, ancak {current} olarak giriş yaptınız. Çıkış yapıp {email} adresiyle giriş yapın.",
    invalid: "Bu devir bağlantısı artık geçerli değil. Gönderenden yeni bir tane isteyin.",
  },
  emails: {
    inviteSubject: "{inviter} sizi Lifetime QR Code’daki ekibine davet etti",
    invitePreheader: "Ekibin QR kodları üzerinde çalışmak için 7 gün içinde kabul edin.",
    inviteHeading: "Bir ekibe davet edildiniz",
    inviteIntro: "{inviter}, Lifetime QR Code’da QR kodları üzerinde birlikte çalışmanız için sizi davet etti. Rol: {role}.",
    inviteCta: "Daveti kabul et",
    inviteExpiry: "Bağlantı 7 gün çalışır. Kabul etmek için bu e-posta adresiyle ({email}) giriş yapın.",
    transferSubject: "{sender} size bir QR kod veriyor",
    transferPreheader: "14 gün içinde kabul edin, kod ömür boyu sizin olsun.",
    transferHeading: "Sizin için kalıcı bir QR kod",
    transferIntro: "{sender} size {shortLink} kodunu vermek istiyor. Kabul ettiğinizde hesabınıza geçer ve nereye götürdüğünü değiştirebilirsiniz.",
    transferCta: "Kodu kabul et",
    transferExpiry: "Bağlantı 14 gün çalışır. Kabul etmek için bu e-posta adresiyle ({email}) giriş yapın. Basılı kopyalar çalışmaya devam eder.",
    ignore: "Bunu beklemiyor muydunuz? Bu e-postayı yok sayabilirsiniz.",
  },
};
export default tr;
