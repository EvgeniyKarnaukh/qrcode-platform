const messages = {
  "visitor": {
    "service": "¿Qué desea reservar?",
    "minutes": {
      "one": "{count} minuto",
      "other": "{count} minutos"
    },
    "day": "Elegir un día",
    "time": "Elegir una hora",
    "later": "Días posteriores",
    "earlier": "Días anteriores",
    "zone": "Horas de {zone}",
    "none": "No hay horas libres en estos días.",
    "details": "Sus datos",
    "name": "Su nombre",
    "email": "Correo electrónico",
    "book": "Reservar",
    "booking": "Reservando…",
    "changeTime": "Cambiar la hora",
    "taken": "Alguien acaba de reservar esta hora. Elija otra.",
    "failed": "No se ha hecho la reserva. Inténtelo de nuevo.",
    "tooMany": "Ya hay varias reservas con este correo. Póngase en contacto con {name}.",
    "notNow": "La reserva en línea no está disponible ahora. Póngase en contacto directamente con {name}.",
    "doneTitle": "Reserva confirmada",
    "doneText": "Le hemos enviado los detalles por correo. Desde ahí puede cambiar o cancelar.",
    "addCalendar": "Añadir a mi calendario",
    "another": "Elegir otra hora"
  },
  "manage": {
    "title": "Su reserva",
    "cancel": "Cancelar la reserva",
    "ask": "¿Cancelar esta reserva?",
    "keep": "Conservarla",
    "cancelled": "Su reserva está cancelada.",
    "past": "Esta reserva ya no se puede cambiar aquí."
  },
  "mailVisitor": {
    "subject": "Su reserva en {name}: {when}",
    "manage": "Cambiar o cancelar",
    "cancelSubject": "Cancelada: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nueva reserva: {visitor}, {when}",
    "text": "Ya está en su calendario.",
    "cancelSubject": "Reserva cancelada: {visitor}, {when}",
    "brokenSubject": "Su calendario ya no está conectado",
    "brokenText": "Nadie puede reservar en su página hasta que lo conecte de nuevo. Las reservas existentes siguen en su calendario."
  },
  "owner": {
    "ask1": "Vemos cuándo está ocupado",
    "ask1Hint": "Solo las horas, nunca su contenido. Así nadie reserva una hora ocupada",
    "ask2": "Añadimos las reservas nuevas",
    "ask2Hint": "Y las quitamos si se cancelan",
    "ask3": "Puede desconectar cuando quiera",
    "ask3Hint": "Las reservas hechas se quedan en su calendario",
    "calendar": "Calendario",
    "hours": "Horario de trabajo",
    "services": "Servicios",
    "addService": "Añadir un servicio",
    "serviceName": "Nombre del servicio",
    "duration": "Duración en minutos",
    "price": "Precio, si quiere mostrarlo",
    "break": "Pausa entre citas",
    "notice": "Reservar con al menos esta antelación",
    "ahead": "Reservar como máximo con",
    "next": "Próxima reserva",
    "noNext": "Aún no hay reservas.",
    "useCalendar": "Su calendario",
    "useLink": "Un enlace",
    "moved": "Si mueve o borra una reserva en su calendario, avise usted al visitante. En ese caso no le escribimos.",
    "broken": "Hay que conectar de nuevo su calendario.",
    "missing": {
      "calendar": "Elija un calendario.",
      "service": "Añada al menos un servicio.",
      "name": "Ponga un nombre a cada servicio.",
      "check": "Revise la zona horaria, el horario y los números."
    }
  }
};
export default messages;
