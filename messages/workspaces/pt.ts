const pt = {
  inviteScreen: {
    "title": "Junte-se à equipa",
    "leadAdmin": "{inviter} enviou-lhe um convite para trabalhar nos códigos QR desta conta como administrador.",
    "leadEditor": "{inviter} enviou-lhe um convite para editar os códigos QR desta conta.",
    "leadViewer": "{inviter} enviou-lhe um convite para ver os códigos QR e as leituras desta conta.",
    "join": "Juntar-me",
    "joinAs": "Junta-se como {email}",
    "signIn": "Entrar para se juntar",
    "joined": "Já faz parte da equipa."
  },
  transferScreen: {
    "title": "Este código pode ser seu",
    "lead": "{sender} está a dar-lhe «{name}». É você que decide o que abre, e funciona para sempre.",
    "signIn": "Entrar para aceitar"
  },
  linkScreen: {
    "expired": "Este link já não funciona"
  },

  roles: { owner: "Titular", admin: "Administrador", editor: "Editor", viewer: "Leitor" },
  errors: {
    signedOut: "A sua sessão terminou. Inicie sessão de novo.",
    notAllowed: "A sua função nesta conta não permite esta ação.",
    noTeamPlan: "As equipas fazem parte dos planos Business e Agency.",
    noClientPlan: "Os espaços de cliente fazem parte do plano Agency.",
    seatsFull: "Todos os lugares do seu plano estão ocupados. Remova primeiro um membro ou um convite pendente.",
    clientsFull: "Todos os espaços de cliente do seu plano estão em uso. Arquive primeiro um cliente.",
    badEmail: "Introduza um endereço de email válido.",
    badName: "Introduza um nome de 1 a 80 caracteres.",
    badRole: "Escolha uma função.",
    selfInvite: "Esse é o seu próprio endereço de email.",
    alreadyMember: "Esta pessoa já faz parte da equipa.",
    notFound: "Não encontrámos esse elemento.",
    codeNotTransferable: "Só é possível transferir um código desta conta que esteja a funcionar.",
    failed: "Algo correu mal. Tente de novo.",
  },
  invite: {
    metaTitle: "Entrar numa equipa | Lifetime QR Code",
    wrongEmail: "Este convite é para {email}, mas tem sessão iniciada como {current}. Termine a sessão e inicie com {email}.",
    invalid: "Este link de convite já não é válido. Peça um novo.",
    seatsFull: "De momento, todos os lugares desta equipa estão ocupados. Peça a quem enviou o convite que liberte um.",
  },
  transfer: {
    metaTitle: "Receber um código QR | Lifetime QR Code",
    note: "As cópias impressas continuam a funcionar durante e depois da transferência. Para quem as lê, nada muda.",
    accept: "Aceitar o código",
    accepted: "O código está agora na sua conta.",
    wrongEmail: "Este código foi oferecido a {email}, mas tem sessão iniciada como {current}. Termine a sessão e inicie com {email}.",
    invalid: "Este link de transferência já não é válido. Peça um novo a quem o enviou.",
  },
  emails: {
    inviteSubject: "Convite de {inviter} para uma equipa em Lifetime QR Code",
    invitePreheader: "Aceite no prazo de 7 dias para trabalhar nos códigos QR da equipa.",
    inviteHeading: "Recebeu um convite para uma equipa",
    inviteIntro: "Recebeu um convite de {inviter} para trabalhar nos códigos QR da equipa em Lifetime QR Code com a função {role}.",
    inviteCta: "Aceitar convite",
    inviteExpiry: "O link funciona durante 7 dias. Para aceitar, inicie sessão com este endereço de email ({email}).",
    transferSubject: "Tem um código QR para receber de {sender}",
    transferPreheader: "Aceite no prazo de 14 dias e o código é seu para sempre.",
    transferHeading: "Um código QR permanente para si",
    transferIntro: "{sender} quer ceder-lhe o código {shortLink}. Depois de aceitar, o código passa para a sua conta e pode alterar o destino.",
    transferCta: "Aceitar o código",
    transferExpiry: "O link funciona durante 14 dias. Para aceitar, inicie sessão com este endereço de email ({email}). As cópias impressas continuam a funcionar.",
    ignore: "Não estava à espera disto? Pode ignorar este email.",
  },
};
export default pt;
