// =====================================================================
// dados.js: dados de mentira (mock).
// Quando ligarmos o Supabase, só ESTE arquivo muda. O app.js continua igual.
// =====================================================================

// Tratamentos: lista do panfleto da Luana (página 2 do manual).
// Durações e preços são EXEMPLOS: confirmar com a Luana.
const servicos = [
  // Facial
  { id: 1,  nome: 'Limpeza de pele',    categoria: 'Facial',   duracao_min: 60, preco: 0,
    descricao: 'Remove impurezas e devolve o viço natural da pele.' },
  { id: 2,  nome: 'Hidratação facial',  categoria: 'Facial',   duracao_min: 45, preco: 0,
    descricao: 'Repõe a água da pele e deixa o toque macio e uniforme.' },
  { id: 3,  nome: 'Microagulhamento',   categoria: 'Facial',   duracao_min: 60, preco: 0,
    descricao: 'Estimula colágeno e melhora a textura da pele.' },
  { id: 4,  nome: 'Dermaplaning',       categoria: 'Facial',   duracao_min: 40, preco: 0,
    descricao: 'Remove células mortas e a penugem, deixando a pele lisa.' },
  { id: 5,  nome: 'Sobrancelhas',       categoria: 'Facial',   duracao_min: 30, preco: 0,
    descricao: 'Design que respeita o formato do seu rosto.' },
  // Corporal
  { id: 6,  nome: 'Drenagem linfática', categoria: 'Corporal', duracao_min: 60, preco: 0,
    descricao: 'Ajuda a circulação e reduz o inchaço.' },
  { id: 7,  nome: 'Massagens',          categoria: 'Corporal', duracao_min: 60, preco: 0,
    descricao: 'Relaxantes e modeladoras, escolhidas conforme o seu objetivo.' },
  { id: 8,  nome: 'Depilação com cera', categoria: 'Corporal', duracao_min: 30, preco: 0,
    descricao: 'Remoção dos pelos pela raiz, com cuidado para a pele.' },
  // Capilar
  { id: 9,  nome: 'Cuidados capilares', categoria: 'Capilar',  duracao_min: 60, preco: 0,
    descricao: 'Tratamentos para o couro cabeludo e a saúde dos fios.' },
];

// Horário de atendimento (em minutos desde 00:00). EXEMPLO: confirmar com a Luana.
const HORARIO = {
  dias: [1, 2, 3, 4, 5, 6],   // 0 = domingo, 1 = segunda ... 6 = sábado
  abertura: 9 * 60,           // 09:00
  fechamento: 18 * 60,        // 18:00
  almocoInicio: 12 * 60,      // 12:00
  almocoFim: 13 * 60,         // 13:00
  passo: 30,                  // mostra horários de 30 em 30 min
};

const agendamentos = [];      // fica só na memória: some ao recarregar a página

// Dois horários se cruzam quando um começa antes do outro terminar
// e termina depois do outro começar. (A mesma regra do "&&" no banco.)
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

async function agendar(servico, inicio, nome, telefone) {
  const fim = new Date(inicio.getTime() + servico.duracao_min * 60000);
  if (temConflito(inicio, fim)) {
    throw new Error('Esse horário acabou de ser ocupado. Escolha outro, por favor.');
  }
  agendamentos.push({ servico_id: servico.id, inicio, fim, nome, telefone });
}
