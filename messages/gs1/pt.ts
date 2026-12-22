const pt = {
  website: {
    label: "O seu site",
    hint: "Apenas o domínio. O link abre neste site.",
    placeholder: "yourbrand.com",
  },
  gtin: {
    label: "Número do produto (GTIN)",
    hint: "Os 8, 12, 13 ou 14 dígitos por baixo do código de barras",
    placeholder: "9520123456788",
  },
  more: "Lote, número de série, data de validade (opcional)",
  moreHint: "Nesse caso, cada lote ou artigo precisa do seu próprio código. Deixe vazio para usar um só código para todo o produto.",
  batch: { label: "Número do lote", placeholder: "ABC123" },
  serial: { label: "Número de série", placeholder: "00042" },
  expiry: { label: "Data de validade" },
  issues: {
    "gtin-length": "Um número de produto tem 8, 12, 13 ou 14 dígitos. Copie-o de baixo do código de barras.",
    "gtin-check-digit": "O último dígito não corresponde aos outros. Verifique se há algum erro no número.",
    "gtin-restricted": "Este número destina-se a uso interno de uma loja ou empresa, ou a cupões. Use o número que a GS1 lhe atribuiu para este produto.",
    "website-not-domain": "Indique apenas o domínio, sem nenhuma página a seguir, por exemplo yourbrand.com",
    "batch-invalid": "Até 20 caracteres: letras sem acentos, dígitos e sinais comuns. Sem espaços.",
    "serial-invalid": "Até 20 caracteres: letras sem acentos, dígitos e sinais comuns. Sem espaços.",
    "expiry-invalid": "Escolha uma data válida.",
  },
  resultLabel: "Link no código",
  openLink: "Abrir este link para o testar",
  serverNote: {
    title: "Antes de imprimir: este link tem de abrir no seu site",
    text: "O seu site tem de mostrar uma página neste endereço ou redirecioná-lo para a página do produto. Peça à pessoa que gere o site para o configurar e depois teste o link.",
  },
};

export default pt;
