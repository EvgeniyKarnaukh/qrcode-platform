const es = {
  website: {
    label: "Su sitio web",
    hint: "Solo el dominio. El enlace se abrirá en este sitio.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Número de producto (GTIN)",
    hint: "Los 8, 12, 13 o 14 dígitos que hay debajo del código de barras",
    placeholder: "9520123456788",
  },
  more: "Lote, número de serie, fecha de caducidad (opcional)",
  moreHint: "En ese caso, cada lote o artículo necesita su propio código. Déjelo vacío para usar un solo código para todo el producto.",
  batch: { label: "Número de lote", placeholder: "ABC123" },
  serial: { label: "Número de serie", placeholder: "00042" },
  expiry: { label: "Fecha de caducidad" },
  issues: {
    "gtin-length": "Un número de producto tiene 8, 12, 13 o 14 dígitos. Cópielo de debajo del código de barras.",
    "gtin-check-digit": "El último dígito no coincide con los demás. Compruebe si hay algún error al escribir el número.",
    "gtin-restricted": "Este número es para uso interno de una tienda o empresa, o para cupones. Use el número que GS1 le asignó para este producto.",
    "website-not-domain": "Escriba solo el dominio, sin ninguna página detrás, por ejemplo yourbrand.com",
    "batch-invalid": "Hasta 20 caracteres: letras sin tilde, dígitos y signos habituales. Sin espacios.",
    "serial-invalid": "Hasta 20 caracteres: letras sin tilde, dígitos y signos habituales. Sin espacios.",
    "expiry-invalid": "Elija una fecha válida.",
  },
  resultLabel: "Enlace del código",
  openLink: "Abrir este enlace para probarlo",
  serverNote: {
    title: "Antes de imprimir: este enlace tiene que abrirse en su sitio web",
    text: "Su sitio web tiene que mostrar una página en esta dirección o redirigirla a la página del producto. Pida a la persona que gestiona su sitio que lo configure y después pruebe el enlace.",
  },
};

export default es;
