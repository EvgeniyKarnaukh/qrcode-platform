const es = {
  "ownerPausedSubject": "Su código QR {slug} se detiene para una revisión de seguridad",
  "ownerPausedBody": "Hola,\n\nSu código permanente QR {link} se detiene porque {reason}.\n\nMientras se pausa, las personas que lo escanean ven un aviso de seguridad en lugar de su página. Revisamos cada pausa dentro de las 24 horas. Si el enlace es seguro, responda a este correo electrónico y díganoslo; si fue hackeado o cambiado, corrija la página y responda, y volveremos a activar el código.\n\nTu código, tus pegatinas impresas y tu enlace corto se mantienen tuyos. Nada se elimina.\n\n{brand}",
  "ownerRestoredSubject": "Tu código QR {slug} funciona de nuevo",
  "ownerRestoredBody": "Hola,\n\nLa revisión de seguridad de su código QR {link} está terminada. Abre tu página de nuevo.\n\n{brand}",
  "reasonLinkCheck": "Google marcó la página que se abre como insegura ({threats})",
  "reasonReport": "Alguien lo informó y estamos revisando la página que abre",
  "reasonManual": "Nuestro equipo está revisando la página que abre",
  "adminReportSubject": "[Informe de abuso] {slug} · {category} · respuesta de {due}",
  "adminReportBody": "Nuevo informe de abuso.\n\nCódigo: {slug}\nAperturas: {destination}\nCategoría: {category}\nDetalles: {details}\nReportero: {reporter}\nVerificación automática: {check}\nEstado del código ahora: {status}\n\nDecida en el panel de administración: {adminUrl}",
  "adminPausedSubject": "[Auto-pausa] {slug} marcado inseguro por Google",
  "adminPausedBody": "El código {slug} se detuvo automáticamente.\n\nAperturas: {destination}\nAmenazas: {threats}\nPropietario: {owner}\n\nRevisión en 24 horas: {adminUrl}",
  "adminDigestSubject": "[Seguridad] {open} informes abiertos, {overdue} más de 24 horas",
  "adminDigestBody": "Resumen diario de seguridad.\n\nInformes abiertos: {open}\nMás allá de la promesa de 24 horas: {overdue}\nEnlaces comprobados hoy: {checked}\nRecién marcado y pausado: {paused}\nCheques que fallaron (reintento mañana): {errors}\n\n{adminUrl}",
  "none": "none"
};
export default es;
