const es = {
  inviteScreen: {
    "title": "Únase al equipo",
    "leadAdmin": "{inviter} le invita a trabajar con sus códigos QR como administrador.",
    "leadEditor": "{inviter} le invita a editar sus códigos QR.",
    "leadViewer": "{inviter} le invita a ver sus códigos QR y sus escaneos.",
    "join": "Unirse",
    "joinAs": "Se une como {email}",
    "signIn": "Entrar para unirse",
    "joined": "Ya forma parte del equipo."
  },
  transferScreen: {
    "title": "Este código puede ser suyo",
    "lead": "{sender} le entrega «{name}». Usted decide qué abre, y funciona de por vida.",
    "signIn": "Entrar para aceptar"
  },
  linkScreen: {
    "expired": "Este enlace ya no funciona"
  },

  roles: { owner: "Titular", admin: "Administrador", editor: "Editor", viewer: "Lector" },
  errors: {
    signedOut: "Su sesión ha caducado. Inicie sesión de nuevo.",
    notAllowed: "Su rol en esta cuenta no permite realizar esta acción.",
    noTeamPlan: "Los equipos están incluidos en los planes Business y Agency.",
    noClientPlan: "Los espacios de clientes están incluidos en el plan Agency.",
    seatsFull: "Todas las plazas de su plan están ocupadas. Retire primero a un miembro o una invitación pendiente.",
    clientsFull: "Todos los espacios de clientes de su plan están ocupados. Archive primero un cliente.",
    badEmail: "Introduzca una dirección de correo electrónico válida.",
    badName: "Introduzca un nombre de entre 1 y 80 caracteres.",
    badRole: "Seleccione un rol.",
    selfInvite: "Esa es su propia dirección de correo electrónico.",
    alreadyMember: "Esta persona ya forma parte del equipo.",
    notFound: "No hemos encontrado ese elemento.",
    codeNotTransferable: "Solo se puede transferir un código de esta cuenta que siga funcionando.",
    failed: "Se ha producido un error. Inténtelo de nuevo.",
  },
  invite: {
    metaTitle: "Unirse a un equipo | Lifetime QR Code",
    wrongEmail: "Esta invitación está destinada a {email}, pero ha iniciado sesión como {current}. Cierre sesión y vuelva a iniciarla con {email}.",
    invalid: "Este enlace de invitación ya no es válido. Solicite una nueva invitación.",
    seatsFull: "Todas las plazas de este equipo están ocupadas en este momento. Pida a la persona que le invitó que libere una plaza.",
  },
  transfer: {
    metaTitle: "Recibir un código QR | Lifetime QR Code",
    note: "Las copias impresas siguen funcionando durante y después de la transferencia. Nada cambia para quienes escanean el código.",
    accept: "Aceptar el código",
    accepted: "El código ya está en su cuenta.",
    wrongEmail: "Este código se ofrece a {email}, pero ha iniciado sesión como {current}. Cierre sesión y vuelva a iniciarla con {email}.",
    invalid: "Este enlace de transferencia ya no es válido. Solicite uno nuevo al remitente.",
  },
  emails: {
    inviteSubject: "{inviter} le ha invitado a su equipo en Lifetime QR Code",
    invitePreheader: "Acepte la invitación en un plazo de 7 días para trabajar en los códigos QR del equipo.",
    inviteHeading: "Le han invitado a un equipo",
    inviteIntro: "{inviter} le ha invitado a trabajar en los códigos QR del equipo en Lifetime QR Code con el rol de {role}.",
    inviteCta: "Aceptar invitación",
    inviteExpiry: "El enlace es válido durante 7 días. Inicie sesión con esta dirección de correo electrónico ({email}) para aceptar.",
    transferSubject: "{sender} le cede un código QR",
    transferPreheader: "Acepte el código en un plazo de 14 días y será suyo de por vida.",
    transferHeading: "Un código QR permanente para usted",
    transferIntro: "{sender} desea cederle el código {shortLink}. Cuando lo acepte, se transferirá a su cuenta y podrá cambiar su destino.",
    transferCta: "Aceptar el código",
    transferExpiry: "El enlace es válido durante 14 días. Inicie sesión con esta dirección de correo electrónico ({email}) para aceptar. Las copias impresas siguen funcionando.",
    ignore: "¿No esperaba este mensaje? Puede ignorarlo.",
  },
};
export default es;
