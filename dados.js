// =====================================================================
// dados.js: serviços e horários de atendimento.
// O site não grava reserva: o pedido vai pelo WhatsApp e a Luana confirma.
// =====================================================================

// Tratamentos: lista do material da Luana Rocha.
// Durações e preços são referências iniciais para confirmação com a Luana.
const servicos = [
  // Facial
  {
    id: 1,
    nome: 'Limpeza de pele',
    categoria: 'Facial',
    duracao_min: 60,
    preco: 0,
    descricao: 'Remove impurezas profundamente, desobstrui os poros e devolve o viço natural da pele.',
  },
  {
    id: 2,
    nome: 'Hidratação facial',
    categoria: 'Facial',
    duracao_min: 45,
    preco: 0,
    descricao: 'Repõe a água e os nutrientes da pele, deixando o toque macio, iluminado e uniforme.',
  },
  {
    id: 3,
    nome: 'Microagulhamento',
    categoria: 'Facial',
    duracao_min: 60,
    preco: 0,
    descricao: 'Estimula a produção natural de colágeno e melhora textura, manchas e linhas finas.',
  },
  {
    id: 4,
    nome: 'Dermaplaning',
    categoria: 'Facial',
    duracao_min: 40,
    preco: 0,
    descricao: 'Esfoliação suave que remove células mortas e a penugem, deixando a pele lisa e radiante.',
  },
  {
    id: 5,
    nome: 'Sobrancelhas',
    categoria: 'Facial',
    duracao_min: 30,
    preco: 0,
    descricao: 'Design personalizado que respeita a simetria e a naturalidade do seu rosto.',
  },

  // Corporal
  {
    id: 6,
    nome: 'Drenagem linfática',
    categoria: 'Corporal',
    duracao_min: 60,
    preco: 0,
    descricao: 'Manobras suaves que estimulam a circulação, reduzem o inchaço e trazem leveza.',
  },
  {
    id: 7,
    nome: 'Massagens',
    categoria: 'Corporal',
    duracao_min: 60,
    preco: 0,
    descricao: 'Relaxantes ou modeladoras, adaptadas ao que o seu corpo precisa no dia.',
  },
  {
    id: 8,
    nome: 'Depilação com cera',
    categoria: 'Corporal',
    duracao_min: 30,
    preco: 0,
    descricao: 'Remoção delicada dos pelos pela raiz, com cuidado para manter a pele confortável.',
  },
  {
    id: 11,
    nome: 'Ventosa',
    categoria: 'Corporal',
    duracao_min: 45,
    preco: 0,
    descricao: 'Estimula a circulação e ajuda a reduzir a aparência de celulite e a sensação de peso nas pernas.',
  },
  {
    id: 12,
    nome: 'Pedras Quentes',
    categoria: 'Corporal',
    duracao_min: 60,
    preco: 0,
    descricao: 'Massagem com pedras aquecidas que relaxa a musculatura e alivia tensões do corpo.',
  },
  {
    id: 13,
    nome: 'Drenagem com Bambu',
    categoria: 'Corporal',
    duracao_min: 60,
    preco: 0,
    descricao: 'Modelagem com hastes de bambu que estimulam a circulação e ajudam a definir o contorno corporal.',
  },
  {
    id: 14,
    nome: 'Radiofrequência',
    categoria: 'Corporal',
    duracao_min: 45,
    preco: 0,
    descricao: 'Aquecimento profundo que estimula a produção de colágeno e melhora a firmeza da pele.',
  },
  {
    id: 15,
    nome: 'Pump',
    categoria: 'Corporal',
    duracao_min: 45,
    preco: 0,
    descricao: 'Tratamento que combina sucção e movimento para estimular a circulação e melhorar a textura da pele.',
  },
  {
    id: 16,
    nome: 'Endermo',
    categoria: 'Corporal',
    duracao_min: 60,
    preco: 0,
    descricao: 'Técnica de massagem a vácuo que trabalha o contorno e a firmeza do corpo.',
  },
  {
    id: 17,
    nome: 'Corrente Russa',
    categoria: 'Corporal',
    duracao_min: 40,
    preco: 0,
    descricao: 'Estimulação elétrica suave que tonifica a musculatura e ajuda a modelar o corpo.',
  },
  {
    id: 18,
    nome: 'Depilação a Laser',
    categoria: 'Corporal',
    duracao_min: 30,
    preco: 0,
    descricao: 'Remoção dos pelos com laser, com sessões espaçadas para resultados duradouros.',
  },
  {
    id: 19,
    nome: 'Manicure',
    categoria: 'Unhas',
    duracao_min: 45,
    preco: 0,
    descricao: 'Cuidado completo das unhas das mãos, com esmaltação e acabamento.',
  },
  {
    id: 20,
    nome: 'Cutilagem Russa',
    categoria: 'Unhas',
    duracao_min: 40,
    preco: 0,
    descricao: 'Remoção delicada da cutícula com broca, deixando as unhas com acabamento limpo e uniforme.',
  },

  // Capilar
  {
    id: 9,
    nome: 'Cuidados capilares',
    categoria: 'Capilar',
    duracao_min: 60,
    preco: 0,
    descricao: 'Protocolos voltados à saúde do couro cabeludo e ao fortalecimento dos fios.',
  },
];

// Horário de atendimento (sábado em minutos desde 00:00).
const HORARIO = {
  dias: [1, 2, 3, 4, 5, 6],   // 0 = domingo, 1 = segunda ... 6 = sábado
  abertura: 9 * 60,           // 09:00
  fechamento: 16 * 60,        // 16:00
  almocoInicio: 12 * 60,      // 12:00
  almocoFim: 13 * 60,         // 13:00
  passo: 30,                  // intervalos de 30 em 30 min
};

// De segunda a sexta é horário marcado: a cliente diz o período e a Luana combina a hora
const PERIODOS_SEMANA = ['Manhã', 'Tarde', 'Qualquer período'];

async function listarServicos() {
  return servicos;
}

// Próximos dias de atendimento, a partir de amanhã, no formato 'AAAA-MM-DD'
function listarDiasDisponiveis(quantidade) {
  const dias = [];
  const dia = new Date();
  dia.setHours(0, 0, 0, 0);
  while (dias.length < quantidade) {
    dia.setDate(dia.getDate() + 1);
    if (HORARIO.dias.includes(dia.getDay())) {
      dias.push(dia.toLocaleDateString('en-CA'));
    }
  }
  return dias;
}

// Horas que cabem no sábado para um serviço daquela duração, pulando o almoço
function listarHorariosSabado(duracao) {
  const horas = [];
  for (let min = HORARIO.abertura; min + duracao <= HORARIO.fechamento; min += HORARIO.passo) {
    if (min < HORARIO.almocoFim && min + duracao > HORARIO.almocoInicio) continue;
    const h = String(Math.floor(min / 60)).padStart(2, '0');
    const m = String(min % 60).padStart(2, '0');
    horas.push(`${h}:${m}`);
  }
  return horas;
}
