// =====================================================================
// dados.js: dados iniciais (mock local).
// Quando ligarmos o Supabase, só ESTE arquivo muda. O app.js continua igual.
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

// Horário de atendimento (em minutos desde 00:00).
const HORARIO = {
  dias: [1, 2, 3, 4, 5, 6],   // 0 = domingo, 1 = segunda ... 6 = sábado
  abertura: 9 * 60,           // 09:00
  fechamento: 18 * 60,        // 18:00
  almocoInicio: 12 * 60,      // 12:00
  almocoFim: 13 * 60,         // 13:00
  passo: 30,                  // intervalos de 30 em 30 min
};

const agendamentos = [];      // em memória durante a fase de protótipo/visual

function temConflito(inicio, fim) {
  return agendamentos.some(a => inicio < a.fim && fim > a.inicio);
}

async function listarServicos() {
  return servicos;
}

// Próximos dias em que a Luana atende, no formato 'AAAA-MM-DD'
async function listarDiasDisponiveis(quantidade) {
  const dias = [];
  const dia = new Date();
  dia.setHours(0, 0, 0, 0);
  while (dias.length < quantidade) {
    if (HORARIO.dias.includes(dia.getDay())) {
      dias.push(dia.toLocaleDateString('en-CA'));
    }
    dia.setDate(dia.getDate() + 1);
  }
  return dias;
}

async function listarHorariosLivres(data, servico) {
  const dia = new Date(`${data}T00:00:00`);
  if (!HORARIO.dias.includes(dia.getDay())) return [];

  const livres = [];
  for (let min = HORARIO.abertura; min + servico.duracao_min <= HORARIO.fechamento; min += HORARIO.passo) {
    const fimMin = min + servico.duracao_min;
    const pegaAlmoco = min < HORARIO.almocoFim && fimMin > HORARIO.almocoInicio;
    if (pegaAlmoco) continue;

    const inicio = new Date(dia);
    inicio.setMinutes(min);
    const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);

    if (!temConflito(inicio, fim) && inicio > new Date()) {
      livres.push(inicio);
    }
  }
  return livres;
}

async function agendar(servico, inicio, dadosCliente) {
  const cliente = typeof dadosCliente === 'object'
    ? dadosCliente
    : { nome: dadosCliente, email: '', telefone: '', observacoes: '', aceitouTermo: true };

  if (!cliente.aceitouTermo) {
    throw new Error('É necessário concordar com o Termo de Agendamento para confirmar.');
  }

  const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);
  if (temConflito(inicio, fim)) {
    throw new Error('Esse horário acabou de ser ocupado. Escolha outro, por favor.');
  }

  const codigo = `LR-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const registro = {
    codigo,
    servico_id: servico.id,
    servico_nome: servico.nome,
    inicio,
    fim,
    nome: cliente.nome,
    email: cliente.email,
    telefone: cliente.telefone,
    observacoes: cliente.observacoes || '',
    aceitou_termo: true,
    criado_em: new Date().toISOString(),
  };

  agendamentos.push(registro);
  return registro;
}
