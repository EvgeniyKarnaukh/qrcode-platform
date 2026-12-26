const nl = {
  inviteScreen: {
    "title": "Kom bij het team",
    "leadAdmin": "{inviter} nodigt je uit om als beheerder aan hun QR-codes te werken.",
    "leadEditor": "{inviter} nodigt je uit om hun QR-codes te bewerken.",
    "leadViewer": "{inviter} nodigt je uit om hun QR-codes en scans te bekijken.",
    "join": "Deelnemen",
    "joinAs": "Je doet mee als {email}",
    "signIn": "Inloggen en deelnemen",
    "joined": "Je zit in het team."
  },
  transferScreen: {
    "title": "Deze code kan van jou zijn",
    "lead": "{sender} geeft je ‘{name}’. Jij bepaalt wat hij opent, en hij werkt voor altijd.",
    "signIn": "Inloggen en accepteren"
  },
  linkScreen: {
    "expired": "Deze link werkt niet meer"
  },

  roles: { owner: "Eigenaar", admin: "Beheerder", editor: "Bewerker", viewer: "Lezer" },
  errors: {
    signedOut: "Je sessie is verlopen. Log opnieuw in.",
    notAllowed: "Met jouw rol in dit account mag dit niet.",
    noTeamPlan: "Teams horen bij de abonnementen Business en Agency.",
    noClientPlan: "Klantomgevingen horen bij het abonnement Agency.",
    seatsFull: "Alle plaatsen van je abonnement zijn bezet. Verwijder eerst een teamlid of een openstaande uitnodiging.",
    clientsFull: "Alle klantomgevingen van je abonnement zijn in gebruik. Archiveer eerst een klant.",
    badEmail: "Vul een geldig e-mailadres in.",
    badName: "Vul een naam van 1 tot 80 tekens in.",
    badRole: "Kies een rol.",
    selfInvite: "Dat is je eigen e-mailadres.",
    alreadyMember: "Deze persoon zit al in het team.",
    notFound: "We konden dat niet vinden.",
    codeNotTransferable: "Alleen een werkende code van dit account kan worden overgedragen.",
    failed: "Er ging iets mis. Probeer het opnieuw.",
  },
  invite: {
    metaTitle: "Deelnemen aan een team | Lifetime QR Code",
    wrongEmail: "Deze uitnodiging is voor {email}, maar je bent ingelogd als {current}. Log uit en log in met {email}.",
    invalid: "Deze uitnodigingslink is niet meer geldig. Vraag een nieuwe aan.",
    seatsFull: "Alle plaatsen in dit team zijn nu bezet. Vraag de persoon die je uitnodigde om er een vrij te maken.",
  },
  transfer: {
    metaTitle: "Een QR-code ontvangen | Lifetime QR Code",
    note: "Gedrukte exemplaren blijven werken tijdens en na de overdracht. Voor mensen die scannen verandert er niets.",
    accept: "Code accepteren",
    accepted: "De code staat nu in je account.",
    wrongEmail: "Deze code wordt aangeboden aan {email}, maar je bent ingelogd als {current}. Log uit en log in met {email}.",
    invalid: "Deze overdrachtslink is niet meer geldig. Vraag de afzender om een nieuwe.",
  },
  emails: {
    inviteSubject: "{inviter} nodigt je uit voor een team op Lifetime QR Code",
    invitePreheader: "Accepteer binnen 7 dagen om aan de QR-codes van het team te werken.",
    inviteHeading: "Je bent uitgenodigd voor een team",
    inviteIntro: "{inviter} nodigt je uit om op Lifetime QR Code als {role} mee te werken aan de QR-codes van het team.",
    inviteCta: "Uitnodiging accepteren",
    inviteExpiry: "De link werkt 7 dagen. Log in met dit e-mailadres ({email}) om te accepteren.",
    transferSubject: "{sender} draagt een QR-code aan je over",
    transferPreheader: "Accepteer binnen 14 dagen en de code is voor altijd van jou.",
    transferHeading: "Een permanente QR-code voor jou",
    transferIntro: "{sender} wil je de code {shortLink} geven. Zodra je accepteert, gaat hij naar jouw account en kun je wijzigen waar hij naartoe leidt.",
    transferCta: "Code accepteren",
    transferExpiry: "De link werkt 14 dagen. Log in met dit e-mailadres ({email}) om te accepteren. Gedrukte exemplaren blijven werken.",
    ignore: "Verwachtte je dit niet? Dan kun je deze e-mail negeren.",
  },
};
export default nl;
