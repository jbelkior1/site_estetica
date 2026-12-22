// =====================================================================
// app.js: controla a interface, filtros, modal de termo e agendamento.
// Serviços e horários ficam em dados.js.
// =====================================================================

const WHATSAPP_LUANA = '5511967966331';

const estado = {
  servico: null,
  dia: null,
  horario: null,
};

const botoesServico = {};
let todosServicos = [];

const el = id => document.getElementById(id);

// ----- Funções utilitárias -----
function marcarSelecionado(container, botao, seletor = '.opcao') {
  container.querySelectorAll(seletor).forEach(b => b.classList.remove('selecionado'));
  botao.classList.add('selecionado');
}

// ----- Faixa corrida -----
function montarFaixa(lista) {
  if (!el('faixa-trilho')) return;
  const itens = lista
    .map(s => `<span>${s.nome}</span><svg class="faixa__estrela"><use href="#estrela"/></svg>`)
    .join('');
  el('faixa-trilho').innerHTML = itens + itens;
}

// ----- Catálogo: um bloco por categoria, com a foto ao lado (como na referência) -----
const CATALOGO = {
  Facial:   { id: 'cat-facial',   titulo: 'faciais',   pergunta: 'facial',   foto: 'img/especialidade-facial.jpg',
              alt: 'Ambiente e produtos de estética facial sob luz natural' },
  Corporal: { id: 'cat-corporal', titulo: 'corporais', pergunta: 'corporal', foto: 'img/especialidade-corporal.jpg',
              alt: 'Maca com toalhas claras e óleo para estética corporal' },
  Capilar:  { id: 'cat-capilar',  titulo: 'capilares', pergunta: 'capilar', foto: 'img/especialidade-capilar.jpg',
              alt: 'Sérum, escova de madeira e toalhas para cuidados capilares' },
  Unhas:    { id: 'cat-unhas',    titulo: 'de unhas',  pergunta: 'de unhas',  foto: 'img/especialidade-unhas.jpg',
              alt: 'Mesa de manicure com esmaltes e ferramentas para cuidados das unhas' },
};

function montarCatalogo(lista) {
  const raiz = el('catalogo');
  raiz.innerHTML = '';

  [...new Set(lista.map(s => s.categoria))].forEach((categoria, i) => {
    const info = CATALOGO[categoria] || { id: `cat-${i}`, titulo: categoria.toLowerCase(), foto: '', alt: '' };
    const bloco = document.createElement('article');
    bloco.className = 'cat-bloco' + (i % 2 ? ' cat-bloco--invertido' : '');
    bloco.id = info.id;
    bloco.innerHTML = `
      <figure class="cat-bloco__foto revelar">
        <img src="${info.foto}" alt="${info.alt}" loading="lazy" width="896" height="1200">
      </figure>
      <div class="cat-bloco__conteudo">
        <h2 class="revelar">Conheça os<br><em>procedimentos ${info.titulo}</em></h2>
        <ul class="cat-bloco__lista"></ul>
      </div>
    `;

    const ul = bloco.querySelector('ul');
    lista.filter(s => s.categoria === categoria).forEach(s => {
      const li = document.createElement('li');
      li.innerHTML = `
        <a href="#agendar" class="servico">
          <span class="servico__nome">${s.nome}</span>
          <span class="servico__desc">${s.descricao}</span>
          <span class="servico__meta">${s.duracao_min} min · Agendar</span>
        </a>
      `;
      li.querySelector('a').addEventListener('click', () => escolherServico(s));
      ul.appendChild(li);
    });

    const ajuda = document.createElement('li');
    ajuda.innerHTML = `
      <a href="https://wa.me/${WHATSAPP_LUANA}?text=${encodeURIComponent(`Olá, Luana! Quero saber qual procedimento ${info.pergunta || categoria.toLowerCase()} combina comigo.`)}"
         class="servico servico--ajuda" target="_blank" rel="noopener">
        <span class="servico__nome">Não sabe qual escolher?</span>
        <span class="servico__desc">Conte o que você quer melhorar e a Luana indica o procedimento certo.</span>
        <span class="servico__meta">Falar no WhatsApp</span>
      </a>
    `;
    ul.appendChild(ajuda);

    raiz.appendChild(bloco);
  });
}

// ----- Passo a passo: uma pergunta por tela -----
let passoAtual = 1;

function irPasso(n, rolar = true) {
  passoAtual = n;
  el('agenda').classList.remove('agenda--pronta');
  document.querySelectorAll('[data-passo]').forEach(p => { p.hidden = Number(p.dataset.passo) !== n; });
  document.querySelectorAll('#passos li').forEach((li, i) => {
    li.classList.toggle('atual', i + 1 === n);
    li.classList.toggle('feito', i + 1 < n);
  });
  el('btn-voltar').hidden = n === 1;
  if (!rolar) return;
  el('agenda').scrollIntoView({ behavior: 'smooth' });
  document.querySelector(`[data-passo="${n}"] .etapa__titulo`)?.focus({ preventScroll: true });
}

function ativarPassos() {
  irPasso(1, false);
  el('btn-voltar').addEventListener('click', () => {
    mostrarMensagem('');
    irPasso(passoAtual - 1);
  });
  el('btn-outra').addEventListener('click', () => {
    atualizarFicha();
    irPasso(1);
  });
  el('btn-mais-datas').addEventListener('click', () => {
    el('lista-dias').classList.add('dias--todas');
    el('btn-mais-datas').hidden = true;
  });
}

// ----- Agenda Etapa 1: serviços por categoria -----
const NOME_AREA = { Facial: 'Rosto', Corporal: 'Corpo', Capilar: 'Cabelo', Unhas: 'Unhas' };

function duracaoFalada(min) {
  const horas = Math.floor(min / 60);
  const resto = min % 60;
  if (!horas) return `${resto} minutos`;
  return `${horas} hora${horas > 1 ? 's' : ''}${resto ? ` e ${resto} minutos` : ''}`;
}

function montarOpcoesServico(lista) {
  const div = el('lista-servicos');
  div.innerHTML = '';
  [...new Set(lista.map(s => s.categoria))].forEach(categoria => {
    const grupo = document.createElement('details');
    grupo.className = 'area';
    grupo.innerHTML = `<summary>${NOME_AREA[categoria] || categoria}</summary><div class="opcoes"></div>`;

    lista.filter(s => s.categoria === categoria).forEach(s => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'opcao';
      botao.innerHTML = `<strong>${s.nome}</strong><small>${duracaoFalada(s.duracao_min)}</small>`;
      botao.addEventListener('click', () => escolherServico(s));
      botoesServico[s.id] = botao;
      grupo.querySelector('.opcoes').appendChild(botao);
    });

    div.appendChild(grupo);
  });
}

function escolherServico(servico) {
  estado.servico = servico;
  const botao = botoesServico[servico.id];
  if (botao) {
    marcarSelecionado(el('lista-servicos'), botao);
    const area = botao.closest?.('details');
    if (area) area.open = true;
  }
  mostrarHorarios();
  irPasso(2);
}

// ----- Agenda Etapa 2: dias disponíveis -----
function montarDias() {
  const dias = listarDiasDisponiveis(14);
  const div = el('lista-dias');
  div.innerHTML = '';

  dias.forEach(iso => {
    const d = new Date(`${iso}T00:00:00`);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dia';
    botao.innerHTML = `
      <small>${d.toLocaleDateString('pt-BR', { weekday: 'long' })}</small>
      <strong>${d.getDate()} de ${d.toLocaleDateString('pt-BR', { month: 'long' })}</strong>
    `;
    botao.addEventListener('click', () => {
      estado.dia = iso;
      marcarSelecionado(div, botao, '.dia');
      mostrarHorarios();
      irPasso(3);
    });
    div.appendChild(botao);
  });
}

// ----- Agenda Etapa 3: horário (sábado) ou período (semana) -----
function ehSabado(iso) {
  return new Date(`${iso}T00:00:00`).getDay() === 6;
}

function mostrarHorarios() {
  estado.horario = null;
  atualizarFicha();

  const div = el('lista-horarios');
  div.innerHTML = '';
  if (!estado.servico || !estado.dia) return;

  const sabado = ehSabado(estado.dia);
  el('titulo-horario').textContent = sabado ? 'Qual horário fica melhor?' : 'Qual período fica melhor?';
  el('ajuda-horario').textContent = sabado
    ? 'Toque no horário que você prefere. A Luana confirma se ele está livre.'
    : 'Toque no período que você prefere. A Luana combina a hora certa com você.';

  const opcoes = document.createElement('div');
  opcoes.className = 'opcoes';
  const lista = sabado ? listarHorariosSabado(estado.servico.duracao_min) : PERIODOS_SEMANA;

  lista.forEach(opcao => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'opcao';
    botao.textContent = opcao;
    botao.addEventListener('click', () => {
      estado.horario = opcao;
      marcarSelecionado(div, botao);
      atualizarFicha();
      irPasso(4);
    });
    opcoes.appendChild(botao);
  });

  div.appendChild(opcoes);
}

// ----- Ficha de resumo -----
function atualizarFicha() {
  el('r-servico').textContent = estado.servico ? estado.servico.nome : '—';
  el('r-duracao').textContent = estado.servico ? duracaoFalada(estado.servico.duracao_min) : '—';
  el('r-dia').textContent = estado.dia ? new Date(`${estado.dia}T00:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '—';
  el('r-rotulo-hora').textContent = estado.dia && !ehSabado(estado.dia) ? 'Período' : 'Horário';
  el('r-hora').textContent = estado.horario || '—';

  el('ficha').classList.remove('ficha--confirmada');
  el('mensagem').textContent = '';
  el('link-whatsapp').hidden = true;
}

function mostrarMensagem(texto, erro = false) {
  // erro nos dados aparece colado no botão; os demais avisos, no alto do passo
  const msg = el('mensagem');
  const botao = document.querySelector('#form-agendamento button[type="submit"]');
  if (erro && passoAtual === 4 && botao) botao.before(msg);
  else if (texto) el('btn-voltar').after(msg);
  el('mensagem').textContent = texto;
  el('mensagem').classList.toggle('mensagem--erro', erro);
}

// ----- Mensagem que a Luana recebe (os asteriscos viram negrito no WhatsApp) -----

function montarMensagem(nome, observacoes) {
  const data = new Date(`${estado.dia}T00:00:00`);
  const diaSemana = data.toLocaleDateString('pt-BR', { weekday: 'long' });
  const quando = ehSabado(estado.dia)
    ? `*Horário:* ${estado.horario}`
    : `*Período preferido:* ${estado.horario.toLowerCase()}`;

  const linhas = [
    'Olá, Luana! Gostaria de solicitar um agendamento.',
    '',
    `*Nome:* ${nome}`,
    `*Serviço:* ${estado.servico.nome}`,
    `*Data:* ${diaSemana}, ${data.toLocaleDateString('pt-BR')}`,
    quando,
  ];
  if (observacoes) linhas.push(`*Observações:* ${observacoes}`);
  linhas.push(
    '',
    'Li e concordo com o Termo de Agendamento.',
    'Aguardo a sua confirmação.',
  );
  return linhas.join('\n');
}

// ----- Formulário: valida os dados e abre o WhatsApp da Luana -----
el('form-agendamento').addEventListener('submit', (e) => {
  e.preventDefault();

  if (!estado.servico || !estado.dia || !estado.horario) {
    mostrarMensagem('Escolha o serviço, o dia e o horário antes de enviar.', true);
    return;
  }

  const nome = el('nome').value.trim();
  const observacoes = el('observacoes').value.trim();

  if (!nome) {
    mostrarMensagem('Por favor, escreva o seu nome.', true);
    el('nome').focus();
    return;
  }

  if (!el('aceite-termo').checked) {
    mostrarMensagem('Para concluir, marque que leu e concorda com o Termo de Agendamento.', true);
    el('aceite-termo').focus();
    return;
  }

  const url = `https://wa.me/${WHATSAPP_LUANA}?text=${encodeURIComponent(montarMensagem(nome, observacoes))}`;
  el('link-whatsapp').href = url;
  el('link-whatsapp').hidden = false;
  el('agenda').classList.add('agenda--pronta');
  el('agenda').scrollIntoView({ behavior: 'smooth' });
  mostrarMensagem(
    `Falta só um passo, ${nome}: no WhatsApp, toque em Enviar. Se o WhatsApp não abriu, toque no botão abaixo.`
  );
  window.open(url, '_blank', 'noopener');
  e.target.reset();
});

// ----- Modal do Termo de Agendamento -----
function ativarModalTermo() {
  const modal = el('modal-termo');
  const abrir = () => {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };
  const fechar = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  el('abrir-termo').addEventListener('click', abrir);
  el('abrir-termo-rodape').addEventListener('click', abrir);

  modal.querySelectorAll('[data-fechar-modal]').forEach(btn => {
    btn.addEventListener('click', fechar);
  });

  el('concordar-termo').addEventListener('click', () => {
    el('aceite-termo').checked = true;
    fechar();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) fechar();
  });
}

// ----- Menu mobile -----
function ativarMenuMobile() {
  const btn = el('btn-menu');
  const drawer = el('menu-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const aberto = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!aberto));
    drawer.hidden = aberto;
  });

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    });
  });
}

// ----- Animação de aparecer ao rolar -----
function ativarRevelar() {
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.revelar').forEach(item => observador.observe(item));
}

// ----- Cabeçalho muda de transparente (sobre o hero) para claro ao rolar -----
function ativarCabecalhoScroll() {
  const topo = el('topo');
  if (!topo) return;
  const atualizar = () => {
    topo.classList.toggle('topo--rolado', window.scrollY > 40);
  };
  atualizar();
  window.addEventListener('scroll', atualizar, { passive: true });
}

// ----- Início -----
async function iniciar() {
  ativarCabecalhoScroll();
  ativarPassos();
  ativarModalTermo();
  ativarMenuMobile();

  todosServicos = await listarServicos();
  montarFaixa(todosServicos);
  montarCatalogo(todosServicos);
  montarOpcoesServico(todosServicos);
  ativarRevelar();
  montarDias();
}

iniciar();
