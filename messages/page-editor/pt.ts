const messages = {
  "purpose": {
    "tile": {
      "link": "Link",
      "form": "Formulário",
      "book": "Marcação",
      "news": "Novidades",
      "pay": "Pagamento"
    },
    "newsTitle": "Novidades ou informações",
    "hint": {
      "form": "As pessoas deixam os seus dados e recebe um e-mail.",
      "book": "As pessoas escolhem o dia e a hora.",
      "news": "Uma oferta, um evento, ou quem é e onde o encontrar.",
      "pay": "As pessoas pagam através do seu próprio link de pagamento."
    },
    "stillOpens": "Até guardar, o código continua a abrir «{name}».",
    "saveSwitch": "Guardar e mudar",
    "switched": "Guardado. O código já o abre.",
    "undo": "Anular",
    "undone": "Voltou à opção anterior.",
    "also": "Também na página",
    "heading": "Título",
    "shared": "Igual em todas as páginas deste código",
    "formExtra": "Para quem não encontra uma hora adequada",
    "bookWhere": "Onde se faz a marcação?",
    "myCalendar": "O meu calendário",
    "myBookLink": "O meu link de marcação",
    "buttonOptional": "Botão (opcional)",
    "until": "Mostrar até (opcional)",
    "untilHint": "Depois deste dia, o código volta a abrir o seu link. Deixe vazio para manter a página.",
    "untilNoLink": "Para usar uma data de fim, guarde primeiro um link em «{name}».",
    "untilPast": "Escolha hoje ou um dia posterior.",
    "ended": "A página terminou a {date}. O código abre o seu link.",
    "payFor": "A que se refere o pagamento?",
    "amount": "Valor (opcional)",
    "payLink": "O seu link de pagamento",
    "payHint": "De {providers}. O dinheiro vai diretamente para si.",
    "payWrong": "Não conhecemos este link de pagamento. Use um link de {providers}.",
    "inPlan": "No Business e no Agency",
    "planText": "Faz parte do Business e do Agency. O seu código continua a funcionar sem plano.",
    "summary": {
      "form": "Os pedidos vão para {email}",
      "news": "{title}, até {date}"
    }
  },
  "kind": {
    "question": "O que deve abrir o código?",
    "website": "O meu site",
    "websiteHint": "Qualquer link que já tenha",
    "page": "Landing page",
    "pageHint": "Uma página que criamos para si. Não precisa de site. Incluída em cada código permanente.",
    "other": "Wi-Fi, contacto, evento e mais"
  },
  "afterPaying": "Os botões, o horário e a sua foto adicionam-se depois do pagamento.",
  "fillIn": "Preencher a página",
  "choose": {
    "link": "O meu link",
    "linkEmpty": "Ainda sem link",
    "now": "Abre agora"
  },
  "same": "O seu código impresso fica igual.",
  "title": "A sua página",
  "liveAt": "Online em {url}",
  "view": "Ver",
  "save": "Guardar alterações",
  "saved": "Guardado. A página já o mostra.",
  "done": "Concluído",
  "row": {
    "look": "Imagem e cor",
    "lookSummary": "{drawing}, {color}",
    "text": "Nome e texto",
    "button": "Botão principal",
    "contact": "Chamada, e-mail e mapa",
    "form": "Formulário de contacto",
    "book": "Botão de marcação",
    "hours": "Horário de abertura",
    "note": "Texto adicional",
    "buttons": {
      "one": "{count} botão",
      "other": "{count} botões"
    },
    "fields": {
      "one": "{count} campo",
      "other": "{count} campos"
    },
    "off": "Desligado",
    "empty": "Ainda por preencher"
  },
  "inPlans": "O formulário de contacto e o botão de marcação fazem parte de Business e Agency.",
  "field": {
    "name": "Nome",
    "text": "Texto curto",
    "textHint": "O que faz e onde. Uma ou duas frases.",
    "label": "Texto do botão",
    "labelExample": "Ver a ementa",
    "link": "Link",
    "phone": "Número de telefone",
    "email": "Endereço de e-mail",
    "address": "Morada para o mapa",
    "note": "Aparece no fundo da página"
  },
  "look": {
    "pick": "Escolher uma imagem",
    "own": "A sua própria foto",
    "ownHint": "JPG, PNG ou WebP, até 12 MB",
    "color": "Cor",
    "logo": "Logótipo",
    "logoLetter": "Primeira letra do nome",
    "logoFile": "Carregar um logótipo",
    "remove": "Remover"
  },
  "drawing": {
    "cafe": "Café",
    "garden": "Jardim",
    "salon": "Cabelo e beleza",
    "shop": "Loja",
    "workshop": "Oficina e reparações",
    "wellness": "Desporto e bem-estar",
    "event": "Evento",
    "office": "Escritório e serviços",
    "plain": "Simples"
  },
  "color": {
    "terracotta": "Terracota",
    "green": "Verde",
    "violet": "Violeta",
    "teal": "Verde-azulado",
    "blue": "Azul",
    "rose": "Rosa",
    "ochre": "Ocre",
    "slate": "Ardósia"
  },
  "hours": {
    "from": "Das",
    "to": "Às",
    "addBreak": "Adicionar um segundo horário",
    "copyToAll": "Copiar para todos os dias",
    "zone": "Fuso horário: {zone}",
    "change": "Alterar"
  },
  "preview": "Pré-visualização da página {name}",
  "leave": {
    "title": "Sair sem guardar?",
    "stay": "Continuar a editar",
    "go": "Sair"
  },
  "error": {
    "nameMissing": "Indique o nome da página.",
    "labelMissing": "Indique o texto do botão.",
    "tooLong": "Use no máximo {max} caracteres.",
    "phone": "Este número de telefone não parece correto.",
    "email": "Este endereço de e-mail não parece correto.",
    "hours": "Verifique as horas: dois horários do mesmo dia não podem sobrepor-se.",
    "photoType": "Não conseguimos ler este ficheiro. Escolha uma imagem JPG, PNG ou WebP.",
    "photoSize": "Este ficheiro é demasiado grande. O limite é 12 MB.",
    "photoLimit": "São muitas imagens para um dia. Tente novamente amanhã.",
    "changedElsewhere": "Outra pessoa acabou de alterar esta página. Volte a carregá-la para ver a nova versão. As suas alterações ainda não estão guardadas.",
    "failed": "Não foi guardado. Tente novamente."
  },
  "form": {
    "name": "Nome",
    "contact": "Telefone ou e-mail",
    "message": "Mensagem",
    "date": "Data preferida",
    "always": "Sempre pedido",
    "sendTo": "Enviar pedidos para",
    "confirm": "Enviámos um link para {email}. Até ser aberto, os pedidos vão para o seu próprio endereço.",
    "crm": "Enviar também para um CRM"
  }
};
export default messages;
