const messages = {
  "purpose": {
    "tile": {
      "link": "Enlace",
      "form": "Formulario",
      "book": "Reserva",
      "news": "Novedades",
      "pay": "Pago"
    },
    "newsTitle": "Novedades o información",
    "hint": {
      "form": "Las personas dejan sus datos y usted recibe un correo.",
      "book": "Las personas eligen día y hora.",
      "news": "Una oferta, un evento o quién es usted y dónde encontrarle.",
      "pay": "Las personas pagan con el enlace de pago de usted."
    },
    "stillOpens": "Hasta que guarde, el código sigue abriendo «{name}».",
    "saveSwitch": "Guardar y cambiar",
    "switched": "Guardado. El código ya lo abre.",
    "undo": "Deshacer",
    "undone": "Se ha vuelto a la opción anterior.",
    "also": "También en la página",
    "heading": "Título",
    "shared": "Igual en todas las páginas de este código",
    "formExtra": "Para quien no encuentre una hora adecuada",
    "bookWhere": "¿Dónde se reserva?",
    "myCalendar": "Mi calendario",
    "myBookLink": "Mi enlace de reserva",
    "buttonOptional": "Botón (opcional)",
    "until": "Mostrar hasta (opcional)",
    "untilHint": "Después de ese día, el código vuelve a abrir su enlace. Déjelo vacío para mantener la página.",
    "untilNoLink": "Para usar una fecha de fin, guarde primero un enlace en «{name}».",
    "untilPast": "Elija hoy o un día posterior.",
    "ended": "La página terminó el {date}. El código abre su enlace.",
    "payFor": "¿Para qué es el pago?",
    "amount": "Importe (opcional)",
    "payLink": "Su enlace de pago",
    "payHint": "De {providers}. El dinero le llega directamente a usted.",
    "payWrong": "No conocemos este enlace de pago. Use un enlace de {providers}.",
    "inPlan": "En Business y Agency",
    "planText": "Forma parte de Business y Agency. Su código sigue funcionando sin plan.",
    "summary": {
      "form": "Las solicitudes llegan a {email}",
      "news": "{title}, hasta el {date}"
    }
  },
  "kind": {
    "question": "¿Qué debe abrir el código?",
    "website": "Mi sitio web",
    "websiteHint": "Cualquier enlace que ya tenga",
    "page": "Landing page",
    "pageHint": "Una página que creamos para usted. No necesita sitio web. Incluida con cada código permanente.",
    "other": "Wifi, contacto, evento y más"
  },
  "afterPaying": "Los botones, el horario y su propia foto se añaden después de pagar.",
  "fillIn": "Completar su página",
  "choose": {
    "link": "Mi enlace",
    "linkEmpty": "Todavía sin enlace",
    "now": "Se abre ahora"
  },
  "same": "Su código impreso no cambia.",
  "title": "Su página",
  "liveAt": "Publicada en {url}",
  "view": "Ver",
  "save": "Guardar cambios",
  "saved": "Guardado. La página ya lo muestra.",
  "done": "Listo",
  "row": {
    "look": "Imagen y color",
    "lookSummary": "{drawing}, {color}",
    "text": "Nombre y texto",
    "button": "Botón principal",
    "contact": "Llamada, correo y mapa",
    "form": "Formulario de contacto",
    "book": "Botón de reserva",
    "hours": "Horario de apertura",
    "note": "Texto adicional",
    "buttons": {
      "one": "{count} botón",
      "other": "{count} botones"
    },
    "fields": {
      "one": "{count} campo",
      "other": "{count} campos"
    },
    "off": "Desactivado",
    "empty": "Sin completar"
  },
  "inPlans": "El formulario de contacto y el botón de reserva forman parte de Business y Agency.",
  "field": {
    "name": "Nombre",
    "text": "Texto breve",
    "textHint": "Qué hace y dónde. Una o dos frases.",
    "label": "Texto del botón",
    "labelExample": "Ver la carta",
    "link": "Enlace",
    "phone": "Número de teléfono",
    "email": "Correo electrónico",
    "address": "Dirección para el mapa",
    "note": "Aparece al final de la página"
  },
  "look": {
    "pick": "Elegir una imagen",
    "own": "Su propia foto",
    "ownHint": "JPG, PNG o WebP, hasta 12 MB",
    "color": "Color",
    "logo": "Logotipo",
    "logoLetter": "Primera letra del nombre",
    "logoFile": "Subir un logotipo",
    "remove": "Quitar"
  },
  "drawing": {
    "cafe": "Cafetería",
    "garden": "Jardín",
    "salon": "Peluquería y belleza",
    "shop": "Tienda",
    "workshop": "Taller y reparaciones",
    "wellness": "Deporte y bienestar",
    "event": "Evento",
    "office": "Oficina y servicios",
    "plain": "Sencillo"
  },
  "color": {
    "terracotta": "Terracota",
    "green": "Verde",
    "violet": "Violeta",
    "teal": "Verde azulado",
    "blue": "Azul",
    "rose": "Rosa",
    "ochre": "Ocre",
    "slate": "Pizarra"
  },
  "hours": {
    "from": "De",
    "to": "A",
    "addBreak": "Añadir otro horario",
    "copyToAll": "Copiar a todos los días",
    "zone": "Zona horaria: {zone}",
    "change": "Cambiar"
  },
  "preview": "Vista previa de la página {name}",
  "leave": {
    "title": "¿Salir sin guardar?",
    "stay": "Seguir editando",
    "go": "Salir"
  },
  "error": {
    "nameMissing": "Indique el nombre de la página.",
    "labelMissing": "Indique el texto del botón.",
    "tooLong": "Use como máximo {max} caracteres.",
    "phone": "Este número de teléfono no parece correcto.",
    "email": "Este correo electrónico no parece correcto.",
    "hours": "Revise las horas: dos horarios del mismo día no pueden solaparse.",
    "photoType": "No podemos leer este archivo. Elija una imagen JPG, PNG o WebP.",
    "photoSize": "Este archivo es demasiado grande. El máximo es 12 MB.",
    "photoLimit": "Son muchas imágenes para un día. Inténtelo de nuevo mañana.",
    "changedElsewhere": "Otra persona acaba de cambiar esta página. Vuelva a cargarla para ver la nueva versión. Sus cambios aún no están guardados.",
    "failed": "No se ha guardado. Inténtelo de nuevo."
  },
  "form": {
    "name": "Nombre",
    "contact": "Teléfono o correo",
    "message": "Mensaje",
    "date": "Fecha preferida",
    "always": "Se pide siempre",
    "sendTo": "Enviar solicitudes a",
    "confirm": "Hemos enviado un enlace a {email}. Hasta que se abra, las solicitudes llegan a su propia dirección.",
    "crm": "Enviar también a un CRM"
  }
};
export default messages;
