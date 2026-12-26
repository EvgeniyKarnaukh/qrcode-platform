const de = {
  inviteScreen: {
    "title": "Dem Team beitreten",
    "leadAdmin": "{inviter} lädt Sie ein, als Admin an den QR-Codes des Kontos zu arbeiten.",
    "leadEditor": "{inviter} lädt Sie ein, die QR-Codes des Kontos zu bearbeiten.",
    "leadViewer": "{inviter} lädt Sie ein, die QR-Codes und Scans des Kontos anzusehen.",
    "join": "Beitreten",
    "joinAs": "Sie treten als {email} bei",
    "signIn": "Anmelden und beitreten",
    "joined": "Sie sind im Team."
  },
  transferScreen: {
    "title": "Dieser Code kann Ihnen gehören",
    "lead": "{sender} übergibt Ihnen „{name}“. Sie bestimmen, was er öffnet, und er funktioniert ein Leben lang.",
    "signIn": "Anmelden und annehmen"
  },
  linkScreen: {
    "expired": "Dieser Link funktioniert nicht mehr"
  },

  roles: { owner: "Kontoinhaber", admin: "Administrator", editor: "Bearbeiter", viewer: "Leseberechtigte Person" },
  errors: {
    signedOut: "Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an.",
    notAllowed: "Ihre Rolle in diesem Konto erlaubt diese Aktion nicht.",
    noTeamPlan: "Teams sind in den Tarifen Business und Agency enthalten.",
    noClientPlan: "Kundenbereiche sind im Agency-Tarif enthalten.",
    seatsFull: "Alle Plätze Ihres Tarifs sind belegt. Entfernen Sie zuerst ein Mitglied oder eine offene Einladung.",
    clientsFull: "Alle Kundenbereiche Ihres Tarifs sind belegt. Archivieren Sie zuerst einen Kunden.",
    badEmail: "Geben Sie eine gültige E-Mail-Adresse ein.",
    badName: "Geben Sie einen Namen mit 1 bis 80 Zeichen ein.",
    badRole: "Wählen Sie eine Rolle.",
    selfInvite: "Das ist Ihre eigene E-Mail-Adresse.",
    alreadyMember: "Diese Person ist bereits Mitglied des Teams.",
    notFound: "Der Eintrag wurde nicht gefunden.",
    codeNotTransferable: "Nur ein funktionierender Code dieses Kontos kann übertragen werden.",
    failed: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
  },
  invite: {
    metaTitle: "Einem Team beitreten | Lifetime QR Code",
    wrongEmail: "Diese Einladung gilt für {email}, Sie sind aber als {current} angemeldet. Melden Sie sich ab und mit {email} wieder an.",
    invalid: "Dieser Einladungslink ist nicht mehr gültig. Bitten Sie um eine neue Einladung.",
    seatsFull: "Alle Plätze dieses Teams sind derzeit belegt. Bitten Sie die Person, die Sie eingeladen hat, einen Platz freizugeben.",
  },
  transfer: {
    metaTitle: "QR-Code erhalten | Lifetime QR Code",
    note: "Gedruckte Exemplare funktionieren während und nach der Übertragung weiter. Für Personen, die den Code scannen, ändert sich nichts.",
    accept: "Code annehmen",
    accepted: "Der Code befindet sich jetzt in Ihrem Konto.",
    wrongEmail: "Dieser Code wird {email} angeboten, Sie sind aber als {current} angemeldet. Melden Sie sich ab und mit {email} wieder an.",
    invalid: "Dieser Übertragungslink ist nicht mehr gültig. Bitten Sie den Absender um einen neuen Link.",
  },
  emails: {
    inviteSubject: "{inviter} hat Sie in ein Team bei Lifetime QR Code eingeladen",
    invitePreheader: "Nehmen Sie die Einladung innerhalb von 7 Tagen an, um an den QR-Codes des Teams zu arbeiten.",
    inviteHeading: "Sie wurden in ein Team eingeladen",
    inviteIntro: "{inviter} hat Sie eingeladen, mit der Rolle {role} an den QR-Codes des Teams bei Lifetime QR Code zu arbeiten.",
    inviteCta: "Einladung annehmen",
    inviteExpiry: "Der Link ist 7 Tage gültig. Melden Sie sich mit dieser E-Mail-Adresse ({email}) an, um die Einladung anzunehmen.",
    transferSubject: "{sender} überträgt Ihnen einen QR-Code",
    transferPreheader: "Nehmen Sie den Code innerhalb von 14 Tagen an. Dann gehört er Ihnen ein Leben lang.",
    transferHeading: "Ein dauerhafter QR-Code für Sie",
    transferIntro: "{sender} möchte Ihnen den Code {shortLink} übertragen. Sobald Sie ihn annehmen, wird er in Ihr Konto verschoben. Sie können dann sein Ziel ändern.",
    transferCta: "Code annehmen",
    transferExpiry: "Der Link ist 14 Tage gültig. Melden Sie sich mit dieser E-Mail-Adresse ({email}) an, um den Code anzunehmen. Gedruckte Exemplare funktionieren weiter.",
    ignore: "Haben Sie diese Nachricht nicht erwartet? Sie können sie ignorieren.",
  },
};
export default de;
