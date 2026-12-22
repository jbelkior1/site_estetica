// =====================================================================
// dados.js: serviços, horários e ligação com o Supabase (reservas).
// O app.js continua igual; só este arquivo fala com o banco.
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

// Horário de atendimento (em minutos desde 00:00).
const HORARIO = {
  dias: [6],                  // 0 = domingo, 1 = segunda ... 6 = sábado (online: somente sábado)
  abertura: 9 * 60,           // 09:00
  fechamento: 16 * 60,        // 16:00
  almocoInicio: 12 * 60,      // 12:00
  almocoFim: 13 * 60,         // 13:00
  passo: 30,                  // intervalos de 30 em 30 min
};

// ----- Supabase: reservas compartilhadas entre todas as pessoas -----
// A chave publishable é pública por desenho. A segurança fica no banco (RLS + funções).
const SUPABASE_URL = 'https://naygeopwdcfwktuxoiwp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_dwymbMBtsuuLbojkjq-cMw_rLYBCClx';
const supabaseCliente = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function temConflito(inicio, fim, ocupados) {
  return ocupados.some(a => inicio < a.fim && fim > a.inicio);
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

// Busca no banco os horários já ocupados naquele dia (sem nome, telefone ou e-mail)
async function carregarOcupados(data) {
  const { data: linhas, error } = await supabaseCliente.rpc('horarios_ocupados', { dia: data });
  if (error) {
    throw new Error('Não foi possível carregar os horários agora. Tente novamente em instantes.');
  }
  return linhas.map(l => ({ inicio: new Date(l.inicio), fim: new Date(l.fim) }));
}

async function listarHorariosLivres(data, servico) {
  const dia = new Date(`${data}T00:00:00`);
  if (!HORARIO.dias.includes(dia.getDay())) return [];

  const ocupados = await carregarOcupados(data);

  const livres = [];
  for (let min = HORARIO.abertura; min + servico.duracao_min <= HORARIO.fechamento; min += HORARIO.passo) {
    const fimMin = min + servico.duracao_min;
    const pegaAlmoco = min < HORARIO.almocoFim && fimMin > HORARIO.almocoInicio;
    if (pegaAlmoco) continue;

    const inicio = new Date(dia);
    inicio.setMinutes(min);
    const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);

    if (!temConflito(inicio, fim, ocupados) && inicio > new Date()) {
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

  // O banco revalida o horário e impede duplicado, mesmo se duas pessoas confirmarem juntas
  const { data: codigo, error } = await supabaseCliente.rpc('criar_reserva', {
    p_servico_id: String(servico.id),
    p_servico_nome: servico.nome,
    p_inicio: inicio.toISOString(),
    p_fim: fim.toISOString(),
    p_nome: cliente.nome,
    p_email: cliente.email,
    p_telefone: cliente.telefone,
    p_observacoes: cliente.observacoes || '',
  });

  if (error) {
    let msg = 'Não foi possível concluir a reserva agora. Tente novamente em instantes.';
    if (error.message && error.message.includes('ocupado')) {
      msg = 'Esse horário acabou de ser ocupado. Escolha outro, por favor.';
    } else if (!error.code) {
      // sem código do banco = a resposta não chegou; a reserva pode ter sido gravada
      msg = 'A conexão falhou e não sabemos se a reserva foi gravada. Antes de tentar de novo, confirme com a Luana pelo WhatsApp.';
    }
    throw new Error(msg);
  }

  return {
    codigo,
    servico_id: servico.id,
    servico_nome: servico.nome,
    inicio,
    fim,
    nome: cliente.nome,
    email: cliente.email,
    telefone: cliente.telefone,
    observacoes: cliente.observacoes || '',
  };
}
