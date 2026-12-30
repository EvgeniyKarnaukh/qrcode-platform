const messages = {
  "title": "Conexiones",
  "intro": "Las solicitudes y reservas llegan a las herramientas que ya usa.",
  "calendar": "Calendario",
  "crm": "CRM",
  "on": "Activado",
  "paused": "En pausa",
  "broken": "Requiere atención",
  "inPlans": "Las conexiones forman parte de Business y Agency.",
  "seePrices": "Ver precios",
  "book": {
    "other": "Otra página de reservas",
    "otherHint": "Pegue un enlace: Calendly, Booksy y otros",
    "label": "Reservar hora",
    "link": "Enlace de reserva",
    "where": "Se configura en cada página: abra la página y active el botón de reserva."
  },
  "hook": {
    "title": "Cualquier otro CRM",
    "hint": "A través de Zapier o Make",
    "address": "Dirección del webhook",
    "make1": "En Make, cree un escenario y añada «Webhooks», «Custom webhook».",
    "zapier1": "En Zapier, cree un Zap que empiece por «Webhooks by Zapier», «Catch Hook».",
    "step2": "Copie la dirección que aparece allí y péguela arriba.",
    "step3": "Envíe una solicitud de prueba y elija su CRM como siguiente paso.",
    "cost": "Zapier requiere un plan de pago para esto. Make tiene uno gratuito."
  },
  "test": {
    "button": "Enviar solicitud de prueba",
    "ok": "Ha llegado.",
    "failed": "No ha llegado. Revise la dirección."
  },
  "secret": {
    "title": "Clave de firma",
    "text": "Para desarrolladores: demuestra que la solicitud viene de nosotros.",
    "show": "Mostrar"
  },
  "error": {
    "address": "Pegue una dirección completa que empiece por https://",
    "blocked": "No podemos usar esta dirección."
  },
  "last": "Última solicitud: {time}",
  "save": "Guardar",
  "disconnect": {
    "button": "Desconectar",
    "title": "¿Desconectar {service}?",
    "text": "Las nuevas solicitudes ya no llegarán allí. Seguirán llegando aquí y por correo."
  },
  "mail": {
    "subject": "{service} no acepta sus solicitudes",
    "text": "No se ha perdido ninguna solicitud: están todas en su cuenta. Abra Conexiones y revise esta.",
    "button": "Abrir Conexiones"
  },
  "direct": {
    "connect": "Conectar {service}",
    "continue": "Continuar con {service}",
    "notNow": "Ahora no",
    "willAsk": "{service} le pedirá que inicie sesión y lo permita.",
    "ask1": "Cada solicitud se convierte en un contacto o cliente potencial",
    "ask1Hint": "Con el mensaje como nota",
    "ask2": "Nunca borramos ni sobrescribimos nada",
    "ask2Hint": "Primero buscamos un contacto existente por correo",
    "ask3": "Puede desconectar cuando quiera",
    "ask3Hint": "Los contactos ya creados se quedan en {service}",
    "connected": "Conectado",
    "auto": "Cada solicitud nueva llega sola a {service}.",
    "toName": "Nombre del contacto",
    "toNote": "Nota",
    "pageName": "Nombre de la página",
    "toSource": "Origen",
    "testMade": "Hemos añadido un contacto de prueba «{name}». Puede borrarlo en {service}.",
    "handedOver": "Entregada"
  },
  "reason": {
    "denied": "No se permitió el acceso. No ha cambiado nada.",
    "expired": "Ha tardado demasiado. Conéctese de nuevo.",
    "signInAgain": "{service} ya no acepta nuestro acceso. Conecte de nuevo.",
    "noAnswer": "{service} no respondió. Lo intentaremos de nuevo.",
    "rejected": "{service} no aceptó esta solicitud. Revise allí los campos obligatorios."
  },
  "salesforce": {
    "id": "ID de organización de Salesforce",
    "step1": "En Salesforce, abra Setup, Company Information, y copie el Organization ID.",
    "step2": "Active Web-to-Lead y deje desactivada la verificación reCAPTCHA.",
    "note": "Salesforce acepta así hasta 500 clientes potenciales al día y no confirma cada uno.",
    "testSent": "Enviamos un cliente potencial de prueba llamado «{name}». Salesforce no lo confirma, así que búsquelo entre sus clientes potenciales.",
    "repeats": "Salesforce crea un cliente potencial nuevo por cada solicitud. Sus propias reglas de duplicados deciden qué pasa con las repeticiones."
  }
};
export default messages;
