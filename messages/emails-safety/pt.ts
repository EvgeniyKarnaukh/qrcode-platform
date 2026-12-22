const pt = {
  ownerPausedSubject: "O seu código QR {slug} está em pausa para uma análise de segurança",
  ownerPausedBody:
    "Olá,\n\nO seu código QR permanente {link} está em pausa pelo seguinte motivo: {reason}.\n\nEnquanto estiver em pausa, quem o ler vê um aviso de segurança em vez da sua página. Analisamos cada pausa no prazo de 24 horas. Se o link for seguro, responda a este email a dizê-lo; se foi pirateado ou alterado, corrija a página e responda, e voltamos a ativar o código.\n\nO seu código, os autocolantes impressos e o link curto continuam a ser seus. Nada é eliminado.\n\n{brand}",
  ownerRestoredSubject: "O seu código QR {slug} voltou a funcionar",
  ownerRestoredBody: "Olá,\n\nA análise de segurança do seu código QR {link} terminou. O código volta a abrir a sua página.\n\n{brand}",
  reasonLinkCheck: "a Google assinalou como insegura a página que ele abre ({threats})",
  reasonReport: "alguém o denunciou e estamos a verificar a página que ele abre",
  reasonManual: "a nossa equipa está a verificar a página que ele abre",
  adminReportSubject: "[Denúncia de abuso] {slug} · {category} · responder até {due}",
  adminReportBody:
    "Nova denúncia de abuso.\n\nCódigo: {slug}\nAbre: {destination}\nCategoria: {category}\nDetalhes: {details}\nDenunciado por: {reporter}\nVerificação automática: {check}\nEstado atual do código: {status}\n\nDecida no painel de administração: {adminUrl}",
  adminPausedSubject: "[Pausa automática] {slug} assinalado como inseguro pela Google",
  adminPausedBody:
    "O código {slug} foi colocado em pausa automaticamente.\n\nAbre: {destination}\nAmeaças: {threats}\nTitular: {owner}\n\nAnalise no prazo de 24 horas: {adminUrl}",
  adminDigestSubject: "[Segurança] Denúncias abertas: {open}, há mais de 24 horas: {overdue}",
  adminDigestBody:
    "Resumo diário de segurança.\n\nDenúncias abertas: {open}\nFora do prazo prometido de 24 horas: {overdue}\nLinks verificados hoje: {checked}\nNovos assinalados e em pausa: {paused}\nVerificações que falharam (nova tentativa amanhã): {errors}\n\n{adminUrl}",
  none: "nenhum",
};
export default pt;
