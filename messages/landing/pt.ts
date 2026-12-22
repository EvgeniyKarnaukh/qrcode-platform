const pt = {
  breadcrumbHome: "Início",
  myCodes: "Os meus códigos",
  stepsHeading: "Como se faz",
  faqHeading: "Perguntas",
  typesHeading: "Todos os tipos de código QR gratuitos",
  usesHeading: "Códigos QR para o seu negócio",
  directoryIntro: "Todos os tipos são gratuitos, sem registo e sem marca de água. Descarregue PNG, SVG ou um PDF pronto a imprimir.",
  permanent: {
    title: "Vai imprimir em algo que dura?",
    text: "Um código gratuito nunca pode mudar depois de impresso. Um código permanente pode: altera o link quando quiser, vê as leituras e continua a funcionar mesmo que deixe de nos pagar.",
    cta: "Criar um código permanente, {price} uma única vez",
  },
  pages: {
    "url-qr-code-generator": {
      kind: "website",
      group: "type",
      nav: "Site / URL",
      title: "Gerador de códigos QR para URL, grátis",
      description:
        "Transforme qualquer link num código QR grátis. Sem registo, marca de água ou prazo de validade. Descarregue PNG, SVG ou PDF e teste antes de imprimir.",
      h1: "Gerador gratuito de códigos QR para URL",
      intro: "Cole um link e receba um código QR que o abre. Grátis, sem conta e sem prazo de validade.",
      steps: [
        "Cole o endereço web completo, a começar por https://",
        "Leia a pré-visualização com a câmara do telemóvel para confirmar que abre a página certa.",
        "Descarregue PNG para ecrãs, SVG para designers ou PDF para imprimir.",
      ],
      sections: [
        {
          heading: "Estático ou permanente: escolha antes de imprimir",
          paragraphs: [
            "Um código URL gratuito guarda o link dentro da imagem. Funciona para sempre, mesmo sem nós, mas nunca poderá apontar para outro lado. Se a página mudar de sítio, o código deixa de servir.",
            "Um código permanente guarda antes um link curto nosso. Pode alterar o destino em qualquer altura, ver quantas vezes é lido, e prometemos nos nossos termos que continua a funcionar mesmo que deixe de pagar.",
          ],
        },
        {
          heading: "Links mais curtos dão melhores códigos",
          paragraphs: [
            "Cada carácter acrescenta quadrados. Um link longo com parâmetros de rastreio cria um código denso, mais difícil de ler à distância. Retire o que não precisa antes de imprimir, ou use um código permanente: o seu link curto mantém a imagem simples, seja qual for o destino.",
          ],
        },
      ],
      faq: [
        {
          q: "Um código QR gratuito para URL expira?",
          a: "Não. O link está escrito na própria imagem, por isso não há nada do nosso lado que possa expirar ou ser desligado.",
        },
        {
          q: "Posso alterar o link depois de imprimir?",
          a: "Com um código gratuito, não. Se o endereço puder mudar, escolha um código permanente: pode editá-lo em qualquer altura.",
        },
        {
          q: "Seguem as pessoas que leem o meu código gratuito?",
          a: "Não. Um código gratuito abre diretamente o seu link, sem passar pelos nossos servidores.",
        },
      ],
    },
    "wifi-qr-code-generator": {
      kind: "wifi",
      group: "type",
      nav: "Wi-Fi",
      title: "Código QR para Wi-Fi: convidados ligados num instante",
      description:
        "Crie grátis um código QR de Wi-Fi para os convidados se ligarem sem escrever a palavra-passe. Para iPhone e Android. Sem registo, PDF pronto a imprimir.",
      h1: "Gerador gratuito de códigos QR para Wi-Fi",
      intro: "Os convidados apontam a câmara, tocam em Ligar e estão online. Sem escrever palavras-passe longas.",
      steps: [
        "Escreva o nome da rede exatamente como aparece no telemóvel, incluindo maiúsculas.",
        "Escolha o tipo de segurança (a maioria dos routers usa WPA2 ou WPA3) e escreva a palavra-passe.",
        "Leia a pré-visualização para se ligar e depois imprima-a para o balcão, o quarto ou a porta do frigorífico.",
      ],
      sections: [
        {
          heading: "Funciona em iPhone e Android",
          paragraphs: [
            "O código usa o formato de Wi-Fi que as câmaras do iPhone (iOS 11 e posterior) e do Android leem de origem. Não é preciso nenhuma aplicação.",
            "A sua palavra-passe fica guardada apenas na imagem. Nunca a vemos: o código é criado no seu navegador.",
          ],
        },
        {
          heading: "Mudou a palavra-passe?",
          paragraphs: [
            "Um código de Wi-Fi contém a própria palavra-passe, por isso, se a mudar, tem de imprimir um novo. Mantenha a rede dos convidados separada da que as caixas registadoras e as câmaras usam.",
          ],
        },
      ],
      faq: [
        {
          q: "É seguro pôr a palavra-passe do Wi-Fi num código QR?",
          a: "Qualquer pessoa que o leia pode ligar-se, tal como quem lê uma palavra-passe num cartão. Para códigos expostos ao público, use uma rede de convidados.",
        },
        {
          q: "Porque é que o meu telemóvel não propõe a ligação?",
          a: "Verifique o nome da rede e o tipo de segurança. As maiúsculas contam, e uma palavra-passe WPA tem de ter pelo menos 8 caracteres.",
        },
        {
          q: "Funciona com redes ocultas?",
          a: "Sim. Marque Rede oculta para os telemóveis saberem que a devem procurar.",
        },
      ],
    },
    "vcard-qr-code-generator": {
      kind: "contact",
      group: "type",
      nav: "Contacto (vCard)",
      title: "Código QR vCard para cartões de visita, grátis",
      description:
        "Coloque os seus contactos num código QR vCard grátis. Uma leitura guarda nome, telefone, email e site no telemóvel. Sem registo, PDF para impressão.",
      h1: "Gerador gratuito de códigos QR vCard",
      intro: "Uma leitura guarda o seu nome, número, email e site diretamente nos contactos do telemóvel.",
      steps: [
        "Preencha os dados que quer que as pessoas guardem. Deixe o resto vazio.",
        "Leia a pré-visualização: o telemóvel deve propor a criação de um novo contacto.",
        "Descarregue o PDF de cartão de visita ou o SVG para a gráfica ou o designer.",
      ],
      sections: [
        {
          heading: "Menos campos, leitura mais fácil",
          paragraphs: [
            "Um código vCard cresce com cada campo. Nome, telemóvel, email e site cabem à vontade num cartão de visita com 2 a 3 cm. Acrescente a empresa só se ajudar as pessoas a encontrá-lo.",
          ],
        },
        {
          heading: "Os seus dados continuam a ser seus",
          paragraphs: [
            "O cartão é criado no seu navegador e guardado na imagem. Nada nos é enviado, e o código continua a funcionar mesmo que este site desapareça.",
          ],
        },
      ],
      faq: [
        {
          q: "Que telemóveis leem um código QR vCard?",
          a: "A câmara do iPhone e a da maioria dos telemóveis Android abrem-no como um novo contacto.",
        },
        {
          q: "Posso atualizar o meu número mais tarde?",
          a: "Num vCard estático, não: tem de imprimir um novo código. Se muda de emprego com frequência, aponte antes um código permanente para uma página de perfil online.",
        },
      ],
    },
    "whatsapp-qr-code-generator": {
      kind: "whatsapp",
      group: "type",
      nav: "WhatsApp",
      title: "Código QR de WhatsApp: abra uma conversa",
      description:
        "Código QR de WhatsApp grátis que abre uma conversa com o seu número e uma mensagem pronta. Para lojas, restaurantes e serviços. Sem registo.",
      h1: "Gerador gratuito de códigos QR para WhatsApp",
      intro: "Os clientes leem o código e entram numa conversa de WhatsApp consigo, com uma mensagem já escrita.",
      steps: [
        "Introduza o seu número de WhatsApp com o indicativo do país, por exemplo +351 912 345 678.",
        "Adicione uma mensagem pronta, por exemplo: Olá! Gostaria de reservar uma mesa.",
        "Leia para testar e depois imprima-o na porta, no recibo ou no saco de entregas.",
      ],
      sections: [
        {
          heading: "Com uma mensagem já escrita é mais fácil começar",
          paragraphs: [
            "Muitas pessoas não sabem o que escrever primeiro. Uma mensagem curta e pronta, como um pedido de reserva ou uma pergunta sobre um produto, põe a conversa em andamento. A pessoa pode sempre editá-la antes de enviar.",
          ],
        },
        {
          heading: "Funciona com o WhatsApp Business",
          paragraphs: [
            "O código usa o link wa.me do próprio WhatsApp, por isso funciona com contas pessoais e Business em qualquer telemóvel com WhatsApp.",
          ],
        },
      ],
      faq: [
        {
          q: "Porque diz que o número não está no WhatsApp?",
          a: "Use o número internacional completo, com o indicativo do país. Para um telemóvel português, por exemplo, +351 912 e não apenas 912.",
        },
        {
          q: "Posso alterar o número mais tarde?",
          a: "Um código gratuito não pode mudar. Se o número puder mudar, use um código permanente que aponte para o link wa.me e edite-o quando for preciso.",
        },
      ],
    },
    "text-qr-code-generator": {
      kind: "text",
      group: "type",
      nav: "Texto simples",
      title: "Código QR com texto: funciona offline, grátis",
      description:
        "Coloque texto simples num código QR grátis: instruções, um código de porta, um número de série. Aparece no telemóvel sem internet. PNG, SVG e PDF.",
      h1: "Gerador gratuito de códigos QR com texto",
      intro: "Instruções curtas, um código ou uma nota que aparece no telemóvel sem precisar de internet.",
      steps: [
        "Escreva ou cole o texto. Quanto mais curto, melhor: com menos de 300 caracteres lê-se facilmente.",
        "Leia a pré-visualização para ver exatamente o que as pessoas vão ler.",
        "Descarregue e imprima-o onde a informação é necessária.",
      ],
      sections: [
        {
          heading: "Quando o texto simples é a escolha certa",
          paragraphs: [
            "Use texto em locais sem rede (caves, navios, locais remotos), para números de série e etiquetas de inventário, ou para instruções que nunca devem depender de um site estar online.",
          ],
        },
        {
          heading: "Qualquer língua, qualquer alfabeto",
          paragraphs: [
            "O texto é guardado em UTF-8, por isso acentos, cirílico, grego e escritas asiáticas aparecem nos telemóveis modernos exatamente como foram escritos.",
          ],
        },
      ],
      faq: [
        {
          q: "Quanto texto cabe num código QR?",
          a: "Até cerca de 2300 caracteres latinos, mas acima de algumas centenas o código fica denso. Para conteúdos longos, use antes um link para uma página.",
        },
        {
          q: "O telemóvel precisa de internet?",
          a: "Não. O texto está dentro da imagem e aparece de imediato.",
        },
      ],
    },
    "email-qr-code-generator": {
      kind: "email",
      group: "type",
      nav: "Email",
      title: "Código QR para email com assunto e mensagem",
      description:
        "Código QR grátis que abre um novo email com o seu endereço, assunto e mensagem preenchidos. Para opiniões, reservas e apoio. Sem registo.",
      h1: "Gerador gratuito de códigos QR para email",
      intro: "Uma leitura abre um novo email para si, com o assunto e a mensagem já preenchidos.",
      steps: [
        "Introduza o endereço que deve receber os emails.",
        "Adicione um assunto para os poder organizar, por exemplo Opinião mesa 12.",
        "Leia para confirmar que abre a sua aplicação de email, depois descarregue e imprima.",
      ],
      sections: [
        {
          heading: "Use o assunto para saber de onde veio",
          paragraphs: [
            "Crie um código por local, cada um com um assunto diferente: Opinião montra, Opinião recibo. A sua caixa de entrada mostra que local funciona melhor, sem qualquer rastreio.",
          ],
        },
      ],
      faq: [
        {
          q: "Que aplicação de email abre?",
          a: "A aplicação de email predefinida do telemóvel: Mail no iPhone, normalmente Gmail no Android.",
        },
        {
          q: "O email é enviado automaticamente?",
          a: "Não. A pessoa vê o email preenchido e decide se o envia.",
        },
      ],
    },
    "phone-qr-code-generator": {
      kind: "phone",
      group: "type",
      nav: "Chamada telefónica",
      title: "Código QR para telefone: ligue com uma leitura",
      description:
        "Código QR grátis que abre o teclado com o seu número pronto a ligar. Para letreiros, carrinhas, folhetos e portas de lojas. Sem registo, em PDF.",
      h1: "Gerador gratuito de códigos QR para números de telefone",
      intro: "Lê-se o código e o telemóvel fica pronto a ligar-lhe. Sem escrever, sem algarismos errados.",
      steps: [
        "Introduza o número com o indicativo do país, para funcionar também com visitantes.",
        "Leia a pré-visualização: deve abrir-se o teclado com o seu número.",
        "Imprima-o na carrinha, no letreiro ou no folheto.",
      ],
      sections: [
        {
          heading: "Bom para locais onde as pessoas têm pressa",
          paragraphs: [
            "É fácil ler mal um número numa carrinha ou num letreiro Arrenda-se. Um código acerta sempre, e continua a ser a pessoa a decidir quando carrega em Ligar.",
          ],
        },
      ],
      faq: [
        {
          q: "Liga logo?",
          a: "Não. Os telemóveis mostram sempre primeiro o número e esperam que a pessoa carregue em Ligar.",
        },
        {
          q: "Posso usar um número fixo?",
          a: "Sim. Funciona qualquer número que se possa marcar, móvel ou fixo.",
        },
      ],
    },
    "sms-qr-code-generator": {
      kind: "sms",
      group: "type",
      nav: "SMS",
      title: "Gerador de códigos QR para SMS, grátis",
      description:
        "Código QR grátis que abre um SMS com o seu número e o texto preenchidos. Para inscrições, votações, palavras-chave e apoio. Sem registo.",
      h1: "Gerador gratuito de códigos QR para SMS",
      intro: "Lê-se o código e um SMS para si fica pronto a enviar, com o texto já escrito.",
      steps: [
        "Introduza o número de telefone ou o número curto que recebe as mensagens.",
        "Adicione a mensagem, por exemplo uma palavra-chave como ADERIR.",
        "Leia para testar no telemóvel e depois imprima.",
      ],
      sections: [
        {
          heading: "Palavras-chave sem erros",
          paragraphs: [
            "As campanhas de SMS dependem de as pessoas escreverem a palavra-chave exata. Um código escreve-a por elas, por isso perdem-se menos mensagens.",
          ],
        },
      ],
      faq: [
        {
          q: "A mensagem é enviada automaticamente?",
          a: "Não. A aplicação de mensagens abre com tudo preenchido, e é a pessoa que carrega em Enviar.",
        },
        {
          q: "Tem custos para a pessoa?",
          a: "Aplica-se a sua tarifa normal de SMS, tal como se o escrevesse.",
        },
      ],
    },
    "location-qr-code-generator": {
      kind: "location",
      group: "type",
      nav: "Localização",
      title: "Código QR de localização: abra um ponto no mapa",
      description:
        "Código QR grátis que abre um ponto exato no mapa a partir de coordenadas. Para entradas, estacionamento, eventos e entregas. Em iPhone e Android.",
      h1: "Gerador gratuito de códigos QR de localização",
      intro: "Leve as pessoas ao ponto exato: a entrada certa, o parque de estacionamento, o ponto de encontro.",
      steps: [
        "No Google Maps, mantenha o dedo sobre o ponto exato e copie os dois números mostrados.",
        "Cole-os no primeiro campo. Nós separamo-los.",
        "Leia a pré-visualização para confirmar o ponto e depois imprima.",
      ],
      sections: [
        {
          heading: "Porquê um link de mapa e não geo:",
          paragraphs: [
            "Alguns geradores escrevem um código geo:. As câmaras do iPhone não os abrem. Nós escrevemos antes um link normal do Google Maps, que abre um mapa em qualquer telemóvel, na aplicação Maps ou no navegador.",
          ],
        },
        {
          heading: "Melhor do que uma morada",
          paragraphs: [
            "Uma morada leva ao meio de um edifício. As coordenadas levam à porta, ao cais de carga ou ao portão que escolher, com uma precisão de cerca de 10 cm.",
          ],
        },
      ],
      faq: [
        {
          q: "Que aplicação de mapas abre?",
          a: "O Google Maps, se estiver instalado; caso contrário, o mapa aparece no navegador.",
        },
        {
          q: "Posso mover o ponto mais tarde?",
          a: "Com um código gratuito, não. Para eventos que mudam de local todos os anos, use um código permanente e atualize o link.",
        },
      ],
    },
    "dynamic-qr-code": {
      kind: "website",
      group: "use",
      nav: "Código QR dinâmico",
      title: "Código QR dinâmico: edite depois de imprimir",
      description:
        "Um código QR dinâmico que edita depois de imprimir, com leituras. Um só pagamento de {price}, sem subscrição: funciona mesmo que deixe de nos pagar.",
      h1: "Códigos QR dinâmicos que nunca deixam de funcionar",
      intro: "Altere o destino do código depois de imprimir e veja as leituras. Pague uma única vez. Experimente primeiro a versão estática gratuita, aqui mesmo.",
      steps: [
        "Crie e teste abaixo um código gratuito para ver como fica.",
        "Quando estiver tudo pronto para imprimir, torne-o permanente por {price}, uma única vez.",
        "Altere o destino no seu painel sempre que precisar.",
      ],
      sections: [
        {
          heading: "O problema da maioria dos códigos QR dinâmicos",
          paragraphs: [
            "Muitos serviços vendem códigos dinâmicos por subscrição e desligam-nos quando deixa de pagar. O código já está impresso em ementas, caixas ou letreiros, por isso só lhe resta pagar ou voltar a imprimir.",
            "Os nossos códigos permanentes são um pagamento único. Arquivar um código ou terminar um plano nunca o desativa. Escrevemo-lo nos nossos termos, e a regra é garantida por testes automáticos no nosso código.",
          ],
        },
        {
          heading: "O que recebe",
          paragraphs: [
            "Um link curto nosso na imagem, para que o código fique simples e fácil de ler. Edite o destino em qualquer altura. Veja o número de leituras. Pacotes de 10 e de 50 para agências e linhas de produtos.",
          ],
        },
      ],
      faq: [
        {
          q: "O que acontece se eu deixar de usar o serviço?",
          a: "O seu código continua a redirecionar para o último link que definiu. É precisamente essa a ideia.",
        },
        {
          q: "Há uma mensalidade?",
          a: "Não. Um só pagamento por código. Os planos opcionais para equipas acrescentam ferramentas, e os códigos continuam a funcionar se um plano terminar.",
        },
        {
          q: "Posso transformar um código gratuito existente num dinâmico?",
          a: "Não. Um código gratuito contém o próprio link. Um código permanente é uma nova imagem, que se imprime uma única vez.",
        },
      ],
    },
    "qr-code-for-restaurant-menu": {
      kind: "website",
      group: "use",
      nav: "Ementas de restaurantes",
      title: "Código QR para ementas: atualize sem reimprimir",
      description:
        "Crie um código QR para a ementa do restaurante. Versão estática grátis, ou permanente, que aponta para uma nova ementa quando quiser sem reimprimir.",
      h1: "Código QR para a ementa do seu restaurante",
      intro: "Coloque o link da ementa em cada mesa. Torne-o permanente e nunca mais terá de reimprimir quando a ementa mudar.",
      steps: [
        "Cole o link da página ou do PDF da ementa.",
        "Em Formato de impressão escolha Cartão de mesa A5 e descarregue o PDF.",
        "Teste-o a partir da cadeira: luz fraca, telemóvel à distância de um braço.",
      ],
      sections: [
        {
          heading: "As ementas mudam. Os cartões de mesa não deviam.",
          paragraphs: [
            "Pratos da época, novos preços e novos links de PDF tornam inúteis os códigos gratuitos das ementas. Com um código permanente, aponta o mesmo cartão impresso para a nova ementa em poucos segundos.",
          ],
        },
        {
          heading: "Dicas de impressão para mesas",
          paragraphs: [
            "Mantenha o código com pelo menos 3 cm de largura, escuro sobre fundo claro, com uma margem vazia à volta. Os cartões plastificados refletem a luz: teste-os com a sua própria iluminação antes de imprimir muitos.",
          ],
        },
      ],
      faq: [
        {
          q: "Posso usar um link para uma ementa em PDF?",
          a: "Sim. Carregue o PDF no seu site ou num serviço de ficheiros e use esse link. Com um código permanente, pode trocar o link do PDF quando a ementa mudar.",
        },
        {
          q: "Que tamanho deve ter o código numa mesa?",
          a: "De 3 a 5 cm chega para o ler sentado. No nosso cartão de mesa A5 tem 8 cm.",
        },
      ],
    },
    "qr-code-for-business-cards": {
      kind: "contact",
      group: "use",
      nav: "Cartões de visita",
      title: "Código QR para cartões de visita: guarde o contacto",
      description:
        "Adicione um código QR ao cartão de visita para guardarem os seus dados com uma leitura. vCard grátis, PDF pronto a imprimir, sem registo.",
      h1: "Código QR para o seu cartão de visita",
      intro: "As pessoas leem o cartão e os seus dados ficam nos contactos delas. Sem copiar, sem erros.",
      steps: [
        "Preencha os dados que quer que fiquem guardados.",
        "Em Formato de impressão escolha Cartão de visita e descarregue o PDF ou o SVG.",
        "Envie o SVG à gráfica ou ao designer: fica nítido em qualquer tamanho.",
      ],
      sections: [
        {
          heading: "Contacto ou link?",
          paragraphs: [
            "Um código de contacto guarda diretamente os seus dados e funciona offline. Um código com link para um perfil online pode mostrar mais e, se for permanente, pode atualizá-lo depois de os cartões estarem impressos.",
          ],
        },
        {
          heading: "Tamanho no cartão",
          paragraphs: [
            "Para um código de contacto com quatro campos, 2 cm é o mínimo prático. O nosso formato de cartão de visita usa 3,5 cm, para se ler depressa com qualquer luz.",
          ],
        },
      ],
      faq: [
        {
          q: "Funciona no iPhone?",
          a: "Sim. A câmara do iPhone lê códigos de contacto e propõe adicionar o contacto.",
        },
      ],
    },
    "qr-code-for-google-reviews": {
      kind: "website",
      group: "use",
      nav: "Avaliações Google",
      title: "Código QR para obter mais avaliações Google",
      description:
        "Crie um código QR que abre o seu formulário de avaliação Google. Coloque-o em recibos, mesas e no balcão. Grátis, sem registo, PDF para impressão.",
      h1: "Código QR para avaliações Google",
      intro: "Os clientes satisfeitos leem o código e chegam logo ao formulário de avaliação. Sem ter de procurar o seu negócio.",
      steps: [
        "No Perfil da Empresa no Google, abra Pedir avaliações e copie o link.",
        "Cole-o aqui e leia a pré-visualização para confirmar que o formulário de avaliação abre.",
        "Imprima-o em recibos, cartões de mesa ou no balcão.",
      ],
      sections: [
        {
          heading: "Peça no momento certo",
          paragraphs: [
            "O melhor momento é logo a seguir a uma boa experiência: na caixa, no recibo, na mesa com a conta. Um código ali elimina todos os passos entre «devia deixar uma avaliação» e o formulário de avaliação.",
          ],
        },
        {
          heading: "Jogue limpo",
          paragraphs: [
            "O Google não permite oferecer recompensas por avaliações nem pedi-las só a clientes satisfeitos. Peça a todos e deixe o código facilitar.",
          ],
        },
      ],
      faq: [
        {
          q: "Onde encontro o meu link de avaliação?",
          a: "No seu Perfil da Empresa no Google: escolha Pedir avaliações ou Obter mais avaliações e copie o link mostrado.",
        },
        {
          q: "O link vai mudar?",
          a: "Os links de avaliação do Google costumam ser estáveis. Se puder mudar o negócio de local ou de nome, um código permanente permite atualizá-lo sem reimprimir.",
        },
      ],
    },
    "qr-code-for-packaging": {
      kind: "website",
      group: "use",
      nav: "Embalagens e rótulos",
      title: "Código QR para embalagens e rótulos que duram",
      description:
        "Códigos QR para embalagens que funcionam durante toda a vida do produto. Altere o link quando quiser, um pagamento, nunca desligados. Pacotes de 10 e 50.",
      h1: "Códigos QR para embalagens e rótulos",
      intro: "Uma caixa pode ficar anos numa prateleira. O código impresso nela tem de funcionar durante o mesmo tempo.",
      steps: [
        "Decida para onde deve levar o código: instruções, receitas, garantia, nova encomenda.",
        "Crie um código permanente para poder alterar essa página mais tarde.",
        "Descarregue SVG ou PDF para o designer da embalagem.",
      ],
      sections: [
        {
          heading: "Porque é que as embalagens precisam de códigos permanentes",
          paragraphs: [
            "Os sites são redesenhados e as páginas mudam de sítio. Um código gratuito leva então a uma página de erro em cada caixa que ainda está nas lojas e nas casas. Um código permanente pode ser apontado para a nova página em segundos.",
            "Nunca desligamos um código pago, mesmo que deixe de nos pagar. Essa promessa está nos nossos termos.",
          ],
        },
        {
          heading: "Qualidade de impressão",
          paragraphs: [
            "Use SVG ou o PDF vetorial: a gráfica obtém quadrados exatos em qualquer tamanho. Mantenha pelo menos 1,5 cm em rótulos pequenos e uma margem vazia de 4 quadrados à volta do código.",
          ],
        },
      ],
      faq: [
        {
          q: "Temos muitos produtos. Há preço por quantidade?",
          a: "Sim. Pacotes de 10 e de 50 códigos permanentes, com criação em série e importação de CSV.",
        },
      ],
    },
    "gs1-digital-link-generator": {
      kind: "gs1",
      group: "use",
      nav: "GS1 Digital Link",
      title: "Gerador de GS1 Digital Link, grátis e sem registo",
      description:
        "Crie grátis um código QR com GS1 Digital Link para o seu produto. Indique o GTIN e o seu site, e descarregue SVG, PNG ou PDF para a embalagem.",
      h1: "Gerador gratuito de códigos QR GS1 Digital Link",
      intro: "Coloque o número do produto num código QR que os telemóveis abrem como página web e que as caixas preparadas leem como um código de barras.",
      steps: [
        "Escreva o número que está por baixo do código de barras do produto (o GTIN) e o seu site.",
        "Abra o link para confirmar que o seu site mostra a página certa.",
        "Descarregue SVG ou PDF para o designer da embalagem e teste uma amostra impressa.",
      ],
      sections: [
        {
          heading: "Um só código para os clientes e para a caixa",
          paragraphs: [
            "Um GS1 Digital Link é um endereço web normal que inclui o número do produto, escrito de forma normalizada. Um telemóvel abre a página. Uma caixa preparada para isso lê o número.",
            "A GS1 e os seus parceiros querem que as lojas de todo o mundo leiam estes códigos até ao final de 2027. Muitas caixas ainda não conseguem, por isso mantenha o código de barras habitual na embalagem e pergunte às lojas onde vende antes de o retirar.",
          ],
        },
        {
          heading: "O seu domínio, o seu link",
          paragraphs: [
            "O link usa o seu próprio site, por isso o código não depende de nós. É o seu site que decide o que a página mostra, e é possível alterar essa página depois de imprimir. O endereço em si não pode mudar, por isso mantenha o domínio.",
          ],
        },
      ],
      faq: [
        {
          q: "Onde se obtém um GTIN?",
          a: "Na organização GS1 do seu país. Se o produto já tem um código de barras, o GTIN é o número que está por baixo. Nós não atribuímos nem vendemos números.",
        },
        {
          q: "E se eu não tiver um site?",
          a: "É preciso um domínio que abra o link. A GS1 também tem um, id.gs1.org. Antes de imprimir, pergunte à organização GS1 do seu país se o seu produto pode ser aberto aí.",
        },
        {
          q: "Um código permanente vosso é um GS1 Digital Link?",
          a: "Neste momento, não. Um código permanente contém o nosso link curto, sem o número do produto. Os clientes podem lê-lo com o telemóvel, mas uma caixa não consegue identificar o produto a partir dele.",
        },
        {
          q: "Como verificam o link?",
          a: "Verificamos o último dígito do número e construímos o link segundo a norma da GS1. Nos nossos testes, os links passam pelo validador de código aberto publicado pela GS1. Não temos qualquer ligação à GS1.",
        },
      ],
    },
    "qr-code-for-events": {
      kind: "website",
      group: "use",
      nav: "Eventos e cartazes",
      title: "Código QR para eventos, cartazes e folhetos",
      description:
        "Códigos QR para cartazes, folhetos e bilhetes de eventos. Link para bilhetes, programa ou mapa. Grátis, ou permanente para reutilizar no ano seguinte.",
      h1: "Códigos QR para eventos e cartazes",
      intro: "Ligue o cartaz aos bilhetes, ao programa ou ao mapa do recinto, e mantenha-o sempre a apontar para a página certa.",
      steps: [
        "Cole o link dos bilhetes ou da página do evento.",
        "Em Formato de impressão escolha Cartaz A4 e descarregue o PDF.",
        "Teste-o a dois metros de distância, tal como as pessoas vão ver o cartaz.",
      ],
      sections: [
        {
          heading: "O tamanho depende da distância",
          paragraphs: [
            "Uma regra prática: o código deve medir cerca de um décimo da distância de leitura. 10 cm para 1 metro, 20 cm para 2 metros. O nosso cartaz A4 usa 12 cm.",
          ],
        },
        {
          heading: "Eventos que se repetem",
          paragraphs: [
            "Aponte agora um código permanente para a página deste ano e, mais tarde, para a do próximo. As faixas, os roll-ups e os autocolantes continuam a funcionar.",
          ],
        },
      ],
      faq: [
        {
          q: "Posso usar um link para uma bilheteira online?",
          a: "Sim. Funciona qualquer link https: Eventbrite, Ticketmaster, o seu próprio site.",
        },
      ],
    },
    "qr-code-for-real-estate": {
      kind: "website",
      group: "use",
      nav: "Placas imobiliárias",
      title: "Código QR para placas e anúncios imobiliários",
      description:
        "Coloque um código QR nas placas Vende-se e Arrenda-se para abrir o anúncio. Depois da venda, passe-o para o imóvel seguinte. Um pagamento, sem subscrição.",
      h1: "Códigos QR para placas imobiliárias",
      intro: "Quem passa lê a placa e vê logo o anúncio, as fotografias e o preço.",
      steps: [
        "Cole o link do anúncio.",
        "Torne-o permanente para poder reutilizar a placa no imóvel seguinte.",
        "Descarregue o PDF ou o SVG para o fabricante da placa.",
      ],
      sections: [
        {
          heading: "Uma placa, muitos imóveis",
          paragraphs: [
            "As placas custam dinheiro e são reutilizadas. Com um código permanente, aponta cada placa para o anúncio atual e vê quantas leituras teve, para mostrar ao vendedor.",
          ],
        },
      ],
      faq: [
        {
          q: "Que tamanho deve ter o código numa placa?",
          a: "Pelo menos 15 cm para o ler a partir do passeio. Use SVG para que o fabricante o possa ampliar sem perder nitidez.",
        },
      ],
    },
  },
};

export default pt;
