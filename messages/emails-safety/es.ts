const es = {
  ownerPausedSubject: "Su código QR {slug} está pausado para una revisión de seguridad",
  ownerPausedBody:
    "Hola:\n\nSu código QR permanente {link} está pausado por este motivo: {reason}.\n\nMientras está pausado, quienes lo escanean ven un aviso de seguridad en lugar de su página. Revisamos cada pausa en 24 horas. Si el enlace es seguro, responda a este correo y díganoslo; si la página fue pirateada o modificada, corríjala y responda, y volveremos a activar el código.\n\nSu código, sus pegatinas impresas y su enlace corto siguen siendo suyos. No se elimina nada.\n\n{brand}",
  ownerRestoredSubject: "Su código QR {slug} vuelve a funcionar",
  ownerRestoredBody: "Hola:\n\nLa revisión de seguridad de su código QR {link} ha terminado. Vuelve a abrir su página.\n\n{brand}",
  reasonLinkCheck: "Google ha marcado como insegura la página que abre ({threats})",
  reasonReport: "alguien lo ha denunciado y estamos revisando la página que abre",
  reasonManual: "nuestro equipo está revisando la página que abre",
  adminReportSubject: "[Denuncia] {slug} · {category} · responder antes del {due}",
  adminReportBody:
    "Nueva denuncia de abuso.\n\nCódigo: {slug}\nAbre: {destination}\nCategoría: {category}\nDetalles: {details}\nDenunciante: {reporter}\nComprobación automática: {check}\nEstado actual del código: {status}\n\nDecida en el panel de administración: {adminUrl}",
  adminPausedSubject: "[Pausa automática] Google ha marcado {slug} como inseguro",
  adminPausedBody:
    "El código {slug} se ha pausado automáticamente.\n\nAbre: {destination}\nAmenazas: {threats}\nTitular: {owner}\n\nRevíselo en 24 horas: {adminUrl}",
  adminDigestSubject: "[Seguridad] {open} denuncias abiertas, {overdue} con más de 24 horas",
  adminDigestBody:
    "Resumen diario de seguridad.\n\nDenuncias abiertas: {open}\nFuera del plazo de 24 horas: {overdue}\nEnlaces comprobados hoy: {checked}\nNuevos marcados y pausados: {paused}\nComprobaciones fallidas (se repiten mañana): {errors}\n\n{adminUrl}",
  none: "ninguno",
};
export default es;
