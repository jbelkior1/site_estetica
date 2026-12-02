// =====================================================================
// app.js: monta a tela e responde aos cliques.
// Não sabe de onde vêm os dados: só chama as funções do dados.js.
// =====================================================================

const WHATSAPP_LUANA = '5511967966331';

// O que a cliente já escolheu
const estado = { servico: null, dia: null, horario: null };
const botoesServico = {};   // id do serviço -> botão, para pré-selecionar pela lista

const el = id => document.getElementById(id);

// ----- Funções de apoio -----
function marcarSelecionado(container, botao, seletor = '.opcao') {
  container.querySelectorAll(seletor).forEach(b => b.classList.remove('selecionado'));
  botao.classList.add('selecionado');
}

function formatarHora(data) {
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatarDia(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function semPonto(texto) {
  return texto.replace('.', '');
}

// ----- Faixa corrida com os nomes dos serviços -----
function montarFaixa(lista) {
  const itens = lista
    .map(s => `<span>${s.nome}</span><svg class="faixa__estrela"><use href="#estrela"/></svg>`)
    .join('');
  el('faixa-trilho').innerHTML = itens + itens;   // repetido 2x para o loop não ter "buraco"
}

// ----- Seção Tratamentos: abas + lista numerada -----
function montarAbas(lista) {
  const div = el('abas');
  const categorias = ['Todos', ...new Set(lista.map(s => s.categoria))];

  categorias.forEach((categoria, i) => {
    const aba = document.createElement('button');
    aba.type = 'button';
    aba.className = 'aba' + (i === 0 ? ' ativa' : '');
    aba.textContent = categoria;
    aba.addEventListener('click', () => {
      div.querySelectorAll('.aba').forEach(a => a.classList.remove('ativa'));
      aba.classList.add('ativa');
      const filtrada = categoria === 'Todos' ? lista : lista.filter(s => s.categoria === categoria);
      montarTratamentos(filtrada);
    });
    div.appendChild(aba);
  });
}

function montarTratamentos(lista) {
  const ol = el('lista-tratamentos');
  ol.innerHTML = '';
  lista.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'tratamento';
    li.style.animationDelay = `${i * 50}ms`;   // entram um depois do outro
    li.innerHTML = `
      <span class="tratamento__num">${String(i + 1).padStart(2, '0')}</span>
      <div>
        <h3>${s.nome}</h3>
        <p>${s.descricao}</p>
      </div>
      <span class="tratamento__meta">${s.categoria} · ${s.duracao_min} min</span>
      <a href="#agendar" class="tratamento__link">Agendar <span aria-hidden="true">→</span></a>
    `;
    li.querySelector('a').addEventListener('click', () => escolherServico(s));
    ol.appendChild(li);
  });
}

// ----- Etapa 1: serviços agrupados por categoria -----
function montarOpcoesServico(lista) {
  const div = el('lista-servicos');
  div.innerHTML = '';
  [...new Set(lista.map(s => s.categoria))].forEach(categoria => {
    const grupo = document.createElement('div');
    grupo.className = 'grupo';
    grupo.innerHTML = `<p class="grupo__titulo">${categoria}</p><div class="opcoes"></div>`;

    lista.filter(s => s.categoria === categoria).forEach(s => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      botao.textContent = s.nome;
      botao.addEventListener('click', () => escolherServico(s));
      botoesServico[s.id] = botao;
      grupo.querySelector('.opcoes').appendChild(botao);
    });

    div.appendChild(grupo);
  });
}

function escolherServico(servico) {
  estado.servico = servico;
  marcarSelecionado(el('lista-servicos'), botoesServico[servico.id]);
  mostrarHorarios();
}

// ----- Etapa 2: faixa com os próximos dias de atendimento -----
async function montarDias() {
  const dias = await listarDiasDisponiveis(14);
  const div = el('lista-dias');
  div.innerHTML = '';

  dias.forEach(iso => {
    const d = new Date(`${iso}T00:00:00`);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dia';
    botao.setAttribute('aria-label', formatarDia(iso));
    botao.innerHTML = `
      <small>${semPonto(d.toLocaleDateString('pt-BR', { weekday: 'short' }))}</small>
      <strong>${d.getDate()}</strong>
      <small>${semPonto(d.toLocaleDateString('pt-BR', { month: 'short' }))}</small>
    `;
    botao.addEventListener('click', () => {
      estado.dia = iso;
      marcarSelecionado(div, botao, '.dia');
      mostrarHorarios();
    });
    div.appendChild(botao);
  });
}

// ----- Etapa 3: horários livres, separados em manhã e tarde -----
async function mostrarHorarios() {
  estado.horario = null;
  atualizarFicha();

  const div = el('lista-horarios');
  if (!estado.servico || !estado.dia) {
    div.innerHTML = '<p class="dica">Escolha o tratamento e o dia.</p>';
    return;
  }

  const horarios = await listarHorariosLivres(estado.dia, estado.servico);
  div.innerHTML = '';

  if (horarios.length === 0) {
    div.innerHTML = '<p class="dica">Nenhum horário livre nesse dia. Tente outro dia.</p>';
    return;
  }

  const periodos = [
    ['Manhã', horarios.filter(h => h.getHours() < 12)],
    ['Tarde', horarios.filter(h => h.getHours() >= 12)],
  ];

  periodos.forEach(([nome, lista]) => {
    if (lista.length === 0) return;
    const grupo = document.createElement('div');
    grupo.className = 'grupo';
    grupo.innerHTML = `<p class="grupo__titulo">${nome}</p><div class="opcoes"></div>`;

    lista.forEach(h => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      botao.textContent = formatarHora(h);
      botao.addEventListener('click', () => {
        estado.horario = h;
        marcarSelecionado(div, botao);
        atualizarFicha();
      });
      grupo.querySelector('.opcoes').appendChild(botao);
    });

    div.appendChild(grupo);
  });
}

// ----- Ficha de resumo (lado direito) -----
function atualizarFicha() {
  el('r-servico').textContent = estado.servico ? estado.servico.nome : '—';
  el('r-duracao').textContent = estado.servico ? `${estado.servico.duracao_min} min` : '—';
  el('r-dia').textContent     = estado.dia ? formatarDia(estado.dia) : '—';
  el('r-hora').textContent    = estado.horario ? formatarHora(estado.horario) : '—';

  // mudou alguma escolha: some o carimbo e a mensagem antiga
  el('ficha').classList.remove('ficha--confirmada');
  el('mensagem').textContent = '';
  el('link-whatsapp').hidden = true;
}

function mostrarMensagem(texto, erro = false) {
  el('mensagem').textContent = texto;
  el('mensagem').classList.toggle('mensagem--erro', erro);
}

// ----- Confirmar -----
el('form-agendamento').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!estado.servico || !estado.dia || !estado.horario) {
    mostrarMensagem('Escolha o tratamento, o dia e o horário.', true);
    return;
  }

  const nome = el('nome').value.trim();
  const telefone = el('telefone').value.trim();
  const servico = estado.servico;
  const horario = estado.horario;

  try {
    await agendar(servico, horario, nome, telefone);

    const dia = horario.toLocaleDateString('pt-BR');
    const hora = formatarHora(horario);

    await mostrarHorarios();          // atualiza a lista: o horário marcado some
    el('r-hora').textContent = hora;  // mas a ficha continua mostrando o que foi marcado
    el('ficha').classList.add('ficha--confirmada');
    mostrarMensagem(`Pronto, ${nome}! Te espero no dia ${dia} às ${hora}.`);

    const texto = `Olá, Luana! Agendei pelo site: ${servico.nome}, dia ${dia} às ${hora}. Meu nome é ${nome}.`;
    el('link-whatsapp').href = `https://wa.me/${WHATSAPP_LUANA}?text=${encodeURIComponent(texto)}`;
    el('link-whatsapp').hidden = false;

    e.target.reset();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
});

// ----- Animação de aparecer ao rolar -----
function ativarRevelar() {
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.revelar').forEach(item => observador.observe(item));
}

// ----- Início -----
async function iniciar() {
  ativarRevelar();
  const lista = await listarServicos();
  montarFaixa(lista);
  montarAbas(lista);
  montarTratamentos(lista);
  montarOpcoesServico(lista);
  await montarDias();
}

iniciar();
