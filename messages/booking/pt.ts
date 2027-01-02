const messages = {
  "visitor": {
    "service": "O que deseja marcar?",
    "minutes": {
      "one": "{count} minuto",
      "other": "{count} minutos"
    },
    "day": "Escolher um dia",
    "time": "Escolher uma hora",
    "later": "Dias seguintes",
    "earlier": "Dias anteriores",
    "zone": "Horas de {zone}",
    "none": "Não há horas livres nestes dias.",
    "details": "Os seus dados",
    "name": "O seu nome",
    "email": "E-mail",
    "book": "Marcar",
    "booking": "A marcar…",
    "changeTime": "Alterar a hora",
    "taken": "Alguém acabou de marcar esta hora. Escolha outra.",
    "failed": "A marcação não foi feita. Tente novamente.",
    "tooMany": "Já há várias marcações com este e-mail. Contacte {name}.",
    "notNow": "A marcação online não está disponível neste momento. Contacte {name} diretamente.",
    "doneTitle": "Marcação confirmada",
    "doneText": "Enviámos os detalhes para o seu e-mail. Lá pode alterar ou cancelar.",
    "addCalendar": "Adicionar ao meu calendário",
    "another": "Escolher outra hora"
  },
  "manage": {
    "title": "A sua marcação",
    "cancel": "Cancelar a marcação",
    "ask": "Cancelar esta marcação?",
    "keep": "Manter",
    "cancelled": "A sua marcação foi cancelada.",
    "past": "Esta marcação já não pode ser alterada aqui."
  },
  "mailVisitor": {
    "subject": "A sua marcação em {name}: {when}",
    "manage": "Alterar ou cancelar",
    "cancelSubject": "Cancelada: {name}, {when}"
  },
  "mailOwner": {
    "subject": "Nova marcação: {visitor}, {when}",
    "text": "Já está no seu calendário.",
    "cancelSubject": "Marcação cancelada: {visitor}, {when}",
    "brokenSubject": "O seu calendário já não está ligado",
    "brokenText": "Ninguém pode marcar na sua página até o ligar novamente. As marcações existentes ficam no seu calendário."
  },
  "owner": {
    "ask1": "Vemos quando está ocupado",
    "ask1Hint": "Só as horas, nunca o conteúdo. Assim ninguém marca uma hora ocupada",
    "ask2": "Adicionamos as novas marcações",
    "ask2Hint": "E removemo-las se forem canceladas",
    "ask3": "Pode desligar em qualquer altura",
    "ask3Hint": "As marcações já feitas ficam no seu calendário",
    "calendar": "Calendário",
    "hours": "Horário de trabalho",
    "services": "Serviços",
    "addService": "Adicionar um serviço",
    "serviceName": "Nome do serviço",
    "duration": "Duração em minutos",
    "price": "Preço, se o quiser mostrar",
    "break": "Pausa entre marcações",
    "notice": "Marcar com pelo menos esta antecedência",
    "ahead": "Marcar no máximo com esta antecedência",
    "next": "Próxima marcação",
    "noNext": "Ainda não há marcações.",
    "useCalendar": "O seu calendário",
    "useLink": "Um link",
    "moved": "Se mover ou eliminar uma marcação no calendário, avise o visitante. Nesse caso, não lhe escrevemos.",
    "broken": "O seu calendário tem de ser ligado novamente.",
    "missing": {
      "calendar": "Escolha um calendário.",
      "service": "Adicione pelo menos um serviço.",
      "name": "Dê um nome a cada serviço.",
      "check": "Verifique o fuso horário, o horário e os números."
    }
  }
};
export default messages;
