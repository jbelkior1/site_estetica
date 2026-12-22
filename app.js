// =====================================================================
// app.js: controla a interface, filtros, modal de termo e agendamento.
// Os dados continuam isolados em dados.js para facilitar o Supabase depois.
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

function mascararTelefone(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
  Facial:   { id: 'cat-facial',   titulo: 'faciais',   foto: 'img/especialidade-facial.jpg',
              alt: 'Ambiente e produtos de estética facial sob luz natural' },
  Corporal: { id: 'cat-corporal', titulo: 'corporais', foto: 'img/especialidade-corporal.jpg',
              alt: 'Maca com toalhas claras e óleo para estética corporal' },
  Capilar:  { id: 'cat-capilar',  titulo: 'capilares', foto: 'img/especialidade-capilar.jpg',
              alt: 'Sérum, escova de madeira e toalhas para cuidados capilares' },
  Unhas:    { id: 'cat-unhas',    titulo: 'de unhas',  foto: 'img/especialidade-unhas.jpg',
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
      <a href="https://wa.me/${WHATSAPP_LUANA}?text=${encodeURIComponent(`Olá, Luana! Quero saber qual procedimento ${categoria.toLowerCase()} combina comigo.`)}"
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
async function montarDias() {
  const dias = await listarDiasDisponiveis(14);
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

// ----- Agenda Etapa 3: horários livres -----
let buscaHorarios = 0;

async function mostrarHorarios() {
  const busca = ++buscaHorarios;
  estado.horario = null;
  atualizarFicha();

  const div = el('lista-horarios');
  if (!estado.servico || !estado.dia) {
    div.innerHTML = '<p class="dica">Selecione um tratamento e um dia para ver os horários livres.</p>';
    return;
  }

  div.innerHTML = '<p class="dica">Carregando horários...</p>';
  let horarios;
  try {
    horarios = await listarHorariosLivres(estado.dia, estado.servico);
  } catch (erro) {
    if (busca !== buscaHorarios) return;
    div.innerHTML = '<p class="dica">Não foi possível carregar os horários. Toque no dia novamente para tentar.</p>';
    return;
  }
  if (busca !== buscaHorarios) return; // a cliente já escolheu outro dia ou tratamento
  div.innerHTML = '';

  if (horarios.length === 0) {
    div.innerHTML = '<p class="dica">Nenhum horário livre nesse dia. Tente escolher outro dia acima.</p>';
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
        irPasso(4);
      });
      grupo.querySelector('.opcoes').appendChild(botao);
    });

    div.appendChild(grupo);
  });
}

// ----- Ficha de resumo -----
function atualizarFicha() {
  el('r-servico').textContent = estado.servico ? estado.servico.nome : '—';
  el('r-duracao').textContent = estado.servico ? duracaoFalada(estado.servico.duracao_min) : '—';
  el('r-dia').textContent = estado.dia ? new Date(`${estado.dia}T00:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '—';
  el('r-hora').textContent = estado.horario ? formatarHora(estado.horario) : '—';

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

// ----- Formulário de agendamento (nome, e-mail, WhatsApp, observações e termo) -----
el('telefone').addEventListener('input', (e) => {
  e.target.value = mascararTelefone(e.target.value);
});

let enviandoReserva = false;

el('form-agendamento').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (enviandoReserva) return;

  if (!estado.servico || !estado.dia || !estado.horario) {
    mostrarMensagem('Escolha o serviço, o dia e o horário antes de confirmar.', true);
    return;
  }

  const nome = el('nome').value.trim();
  const email = el('email').value.trim();
  const telefone = el('telefone').value.trim();
  const observacoes = el('observacoes').value.trim();
  const aceitouTermo = el('aceite-termo').checked;

  if (!nome) {
    mostrarMensagem('Por favor, informe o seu nome completo.', true);
    el('nome').focus();
    return;
  }

  if (!email || !emailValido(email)) {
    mostrarMensagem('Por favor, informe um e-mail válido.', true);
    el('email').focus();
    return;
  }

  if (telefone.replace(/\D/g, '').length < 10) {
    mostrarMensagem('Por favor, informe seu WhatsApp com DDD.', true);
    el('telefone').focus();
    return;
  }

  if (!aceitouTermo) {
    mostrarMensagem('Para concluir, marque que leu e concorda com o Termo de Agendamento.', true);
    el('aceite-termo').focus();
    return;
  }

  const servico = estado.servico;
  const horario = estado.horario;

  const janelaWhatsapp = window.open('', '_blank');
  const botaoEnviar = e.target.querySelector('button[type="submit"]');
  enviandoReserva = true;
  botaoEnviar.disabled = true;

  try {
    const reserva = await agendar(servico, horario, {
      nome,
      email,
      telefone,
      observacoes,
      aceitouTermo,
    });

    const dia = horario.toLocaleDateString('pt-BR');
    const hora = formatarHora(horario);

    await mostrarHorarios();
    el('r-hora').textContent = hora;
    el('agenda').classList.add('agenda--pronta');
    el('agenda').scrollIntoView({ behavior: 'smooth' });
    mostrarMensagem(
      `Pronto, ${nome}! Seu horário está reservado para ${dia} às ${hora}. Falta um passo: envie a mensagem no WhatsApp para a Luana confirmar. Código: ${reserva.codigo}.`
    );

    let texto = `Olá, Luana! Nova reserva pelo site:\n\n`
      + `Tratamento: ${servico.nome}\n`
      + `Data: ${dia}\n`
      + `Horário: ${hora}\n\n`
      + `Cliente: ${nome}\n`
      + `WhatsApp: ${telefone}\n`
      + `E-mail: ${email}\n\n`
      + `Código: ${reserva.codigo}`;
    if (observacoes) {
      texto += `\n\nObservações: ${observacoes}`;
    }

    const urlWhatsapp = `https://wa.me/${WHATSAPP_LUANA}?text=${encodeURIComponent(texto)}`;
    el('link-whatsapp').href = urlWhatsapp;
    el('link-whatsapp').hidden = false;
    if (janelaWhatsapp) {
      janelaWhatsapp.location.href = urlWhatsapp;
    }

    e.target.reset();
  } catch (erro) {
    if (janelaWhatsapp) janelaWhatsapp.close();
    await mostrarHorarios(); // atualiza a lista: o horário pode ter sido ocupado
    irPasso(3);
    mostrarMensagem(erro.message, true);
  } finally {
    enviandoReserva = false;
    botaoEnviar.disabled = false;
  }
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
  await montarDias();
}

iniciar();
