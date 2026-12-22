const pt = {
  metaTitle: "Denunciar um código QR | Lifetime QR Code",
  metaDescription:
    "Leu um código QR que levou a uma página falsa ou perigosa? Avise-nos. Verificamos cada denúncia no prazo de 24 horas.",
  title: "Denunciar um código QR",
  lead: "Um código nosso abriu uma página de acesso falsa, uma burla ou uma descarga inesperada? Avise-nos. Uma pessoa verifica cada denúncia no prazo de 24 horas e, se a página for perigosa, colocamos logo o código em pausa.",
  safetyTip: "Se introduziu uma palavra-passe ou um número de cartão nessa página, altere a palavra-passe e ligue já ao seu banco.",
  form: {
    codeLabel: "Link impresso por baixo do código",
    codePlaceholder: "ltqr.net/AB3DEF7",
    codeHelp: "Está impresso por baixo do código QR. Também aparece quando lê o código com a câmara.",
    categoryLabel: "Qual é o problema",
    categories: {
      phishing: "Página de acesso ou de pagamento falsa (phishing)",
      malware: "Descarrega algo nocivo",
      scam: "Burla ou fraude",
      illegal: "Conteúdo ilegal",
      other: "Outro problema",
    },
    detailsLabel: "O que aconteceu (opcional)",
    detailsPlaceholder: "Onde encontrou o código e o que a página pedia.",
    emailLabel: "O seu email (opcional)",
    emailHelp: "Só se quiser saber o que decidimos. Não o usamos para mais nada.",
    submit: "Enviar denúncia",
    sending: "A enviar…",
    doneTitle: "Obrigado. Recebemos a sua denúncia.",
    doneText: "Uma pessoa vai verificá-la no prazo de 24 horas.",
    donePaused: "A Google confirma que a página é perigosa, por isso já colocámos este código em pausa.",
    another: "Denunciar outro código",
    errors: {
      "code-missing": "Introduza o link impresso por baixo do código.",
      "code-invalid": "Não parece ser um dos nossos links. Os nossos têm este aspeto: ltqr.net/AB3DEF7.",
      category: "Escolha qual é o problema.",
      "details-too-long": "Não ultrapasse os 2000 caracteres.",
      "email-invalid": "Verifique o endereço de email ou deixe o campo vazio.",
      "unknown-code":
        "Não encontrámos este código. Verifique as letras por baixo do código. Os códigos de outros serviços devem ser denunciados a esse serviço.",
      "rate-limited": "Demasiadas denúncias da sua rede na última hora. Tente mais tarde.",
      server: "Algo correu mal do nosso lado. Tente de novo dentro de um minuto.",
    },
  },
  footerLink: "Denunciar um código QR",
};
export default pt;
