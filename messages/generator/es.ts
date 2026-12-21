const es = {
  "defaultHeading": "Generador de código QR gratuito. Códigos que nunca dejan de funcionar.",
  "defaultIntro": "Haz uno libre en segundos. Pague una vez para cambiar el enlace más tarde y ver los escaneos. Sin suscripción.",
  "kindLegend": "¿Qué debería abrir?",
  "kinds": {
    "website": "Sitio web",
    "wifi": "Wi-Fi",
    "contact": "Tarjeta de contacto",
    "whatsapp": "WhatsApp",
    "text": "Texto",
    "email": "Email",
    "phone": "Llamada telefónica",
    "sms": "SMS",
    "location": "Ubicación"
  },
  "paidTextHint": "Se muestra en el teléfono al escanear el código. Se necesita conexión a Internet.",
  "fields": {
    "link": {
      "label": "Enlace",
      "placeholder": "https://yourcafe.com/menu"
    },
    "ssid": {
      "label": "Nombre de la red (SSID)",
      "placeholder": "Invitado del Café"
    },
    "security": {
      "label": "Seguridad",
      "wpa": "WPA / WPA2 / WPA3 (la mayoría de redes)",
      "wep": "WEP (enrutadores antiguos)",
      "none": "Sin contraseña"
    },
    "wifiPassword": {
      "label": "Contraseña"
    },
    "hidden": {
      "label": "Red oculta"
    },
    "firstName": {
      "label": "Primer nombre"
    },
    "lastName": {
      "label": "Apellido"
    },
    "contactPhone": {
      "label": "Teléfono",
      "placeholder": "+353 87 123 4567"
    },
    "contactEmail": {
      "label": "Email"
    },
    "company": {
      "label": "Empresa"
    },
    "contactWebsite": {
      "label": "Sitio web"
    },
    "whatsappPhone": {
      "label": "WhatsApp número",
      "hint": "Con el código de país",
      "placeholder": "+353 87 123 4567"
    },
    "whatsappMessage": {
      "label": "Mensaje (opcional)",
      "hint": "Precargado cuando se abre el chat",
      "placeholder": "Hola! Quisiera reservar una mesa."
    },
    "text": {
      "label": "Texto",
      "hint": "Se muestra en el teléfono como está. Funciona sin internet. Manténgalo corto para un código más pequeño.",
      "placeholder": "Código de puerta 4512. Anillo dos veces."
    },
    "emailTo": {
      "label": "Enviar a",
      "placeholder": "hello@yourcafe.com"
    },
    "emailSubject": {
      "label": "Asunto (opcional)",
      "placeholder": "Solicitud de reserva"
    },
    "emailBody": {
      "label": "Mensaje (opcional)",
      "placeholder": "Me gustaría reservar una mesa para dos."
    },
    "phone": {
      "label": "Número de teléfono",
      "hint": "Con el código de país, también funciona para los visitantes",
      "placeholder": "+353 87 123 4567"
    },
    "smsPhone": {
      "label": "Número de teléfono",
      "placeholder": "+353 87 123 4567"
    },
    "smsMessage": {
      "label": "Mensaje (opcional)",
      "hint": "Pre-llenado. La persona sigue presionando Enviar.",
      "placeholder": "ÚNETE"
    },
    "latitude": {
      "label": "La latitud, o pegar ambas",
      "hint": "En Google Maps, mantenga presionado el lugar, luego copie los números, como 53.3498, -6.2603",
      "placeholder": "53.3498, -6.2603"
    },
    "longitude": {
      "label": "Longitud",
      "placeholder": "-6.2603"
    }
  },
  "issues": {
    "url": {
      "too-long": "Este enlace es demasiado largo para un código QR. Utilice una dirección más corta.",
      "control-characters": "El enlace tiene personajes ocultos. Pégalo de nuevo o escríbelo.",
      "not-http": "Utilice una dirección web que comience con https://",
      "not-https": "Utilice una dirección segura que comience con https://",
      "credentials": "Quite el nombre y @ antes de la dirección. Enlaces como este se utilizan para falsificar sitios de confianza.",
      "incomplete-host": "Agregue la dirección completa, como https://yourcafe.com",
      "invalid": "Esto no parece una dirección web. Prueba https://yourcafe.com"
    },
    "password-too-short": "WPA Las contraseñas tienen al menos 8 caracteres.",
    "email-invalid": "Revise la dirección de correo electrónico, como anna@yourcafe.com",
    "phone-invalid": "Utilice el número completo con el código de país, como +353 87 123 4567",
    "latitude-invalid": "La latitud es un número de -90 a 90, como 53.3498",
    "longitude-invalid": "La longitud es un número de -180 a 180, como -6.2603",
    "tooLong": "Demasiado texto para un código QR. Acortarlo."
  },
  "preview": {
    "ready": "Escanear con la cámara de su teléfono para probarlo",
    "example": "Código de ejemplo. Rellene el formulario para hacer el suyo.",
    "yourCode": "Tu código QR",
    "exampleCode": "Ejemplo QR código"
  },
  "download": {
    "png": "Descargar PNG",
    "svg": "SVG",
    "pdf": "PDF",
    "print": "Imprimir",
    "printTitle": "QR código",
    "layoutLabel": "Tamaño de impresión",
    "layouts": {
      "a4": "Póster A4, código de 12 cm",
      "a5": "Tarjeta de mesa A5, código de 8 cm",
      "card": "Tarjeta de visita, código de 3,5 cm",
      "stickers": "Hoja de pegatina A4, 12 códigos de 5 cm"
    },
    "formatsNote": "PDF e impresión son vector, nátiles en cualquier tamaño.",
    "pdfPlainNote": "PDF conserva sus colores solamente. Para formas, uso de logotipo y marco SVG o impresión."
  },
  "upsell": {
    "title": "¿Imprimiendo esto? Hazlo permanente.",
    "text": "Cambie el enlace después de imprimir, vea los escaneos y manténgalo funcionando para siempre, incluso si deja de pagarnos.",
    "cta": "Hazlo permanente, {price} una vez"
  }
};
export default es;
