import { checkSupabaseConnection } from './supabase.js';

const app = document.querySelector('#app');

const categories = [
  {
    id: 'espirito-equipe',
    title: 'Espírito de Equipe',
    description: 'Para o colaborador(a) que está sempre disposto a colaborar e ajudar colegas.',
  },
  {
    id: 'inovacao-criacao',
    title: 'Inovação e Criação',
    description: 'Para quem transforma ideias em soluções que fazem a diferença.',
  },
  {
    id: 'dedicacao-inspira',
    title: 'Dedicação que Inspira',
    description: 'Para quem entrega todos os dias com presença, cuidado e entusiasmo.',
  },
  {
    id: 'genialidade-sobra',
    title: 'Genialidade de Sobra',
    description: 'Para quem combina conhecimento, criatividade e excelência no que faz.',
  },
  {
    id: 'protagonismo-transforma',
    title: 'Protagonismo que Transforma',
    description: 'Para quem assume a frente e movimenta o futuro da Fanem.',
  },
];

const employees = [
  { id: 'ana-mendes', name: 'Ana Clara Mendes', department: 'Recursos Humanos', photo: 'assets/demo/ana-mendes.jpg' },
  { id: 'bruno-costa', name: 'Bruno Henrique Costa', department: 'Recursos Humanos', photo: 'assets/demo/bruno-costa.jpg' },
  { id: 'camila-ferreira', name: 'Camila Ferreira', department: 'Recursos Humanos', photo: 'assets/demo/camila-ferreira.jpg' },
  { id: 'janet-constante', name: 'Janet Janice Azevedo Constante', department: 'Recursos Humanos', photo: 'assets/demo/janet-constante.jpg' },
  { id: 'marcos-lima', name: 'Marcos Vinícius Lima', department: 'Recursos Humanos', photo: 'assets/demo/marcos-lima.jpg' },
  { id: 'eduardo-nunes', name: 'Eduardo Nunes', department: 'Engenharia', photo: 'assets/demo/eduardo-nunes.jpg' },
  { id: 'felipe-rocha', name: 'Felipe Augusto Rocha', department: 'Engenharia', photo: 'assets/demo/felipe-rocha.jpg' },
  { id: 'gabriela-martins', name: 'Gabriela Martins', department: 'Engenharia', photo: 'assets/demo/gabriela-martins.jpg' },
  { id: 'heitor-silva', name: 'Heitor Silva', department: 'Engenharia', photo: 'assets/demo/heitor-silva.jpg' },
  { id: 'isabela-duarte', name: 'Isabela Duarte', department: 'Engenharia', photo: 'assets/demo/isabela-duarte.jpg' },
  { id: 'joao-ramos', name: 'João Pedro Ramos', department: 'Produção', photo: 'assets/demo/joao-ramos.jpg' },
  { id: 'larissa-alves', name: 'Larissa Alves', department: 'Produção', photo: 'assets/demo/larissa-alves.jpg' },
  { id: 'miguel-santos', name: 'Miguel Santos', department: 'Produção', photo: 'assets/demo/miguel-santos.jpg' },
  { id: 'natalia-oliveira', name: 'Natália Oliveira', department: 'Produção', photo: 'assets/demo/natalia-oliveira.jpg' },
  { id: 'otavio-pereira', name: 'Otávio Pereira', department: 'Produção', photo: 'assets/demo/otavio-pereira.jpg' },
  { id: 'beatriz-gomes', name: 'Beatriz Gomes', department: 'Qualidade', photo: 'assets/demo/beatriz-gomes.jpg' },
  { id: 'carlos-souza', name: 'Carlos Eduardo Souza', department: 'Qualidade', photo: 'assets/demo/carlos-souza.jpg' },
  { id: 'daniela-freitas', name: 'Daniela Freitas', department: 'Qualidade', photo: 'assets/demo/daniela-freitas.jpg' },
  { id: 'rafael-lima', name: 'Rafael Lima', department: 'Qualidade', photo: 'assets/demo/rafael-lima.jpg' },
  { id: 'sofia-cardoso', name: 'Sofia Cardoso', department: 'Qualidade', photo: 'assets/demo/sofia-cardoso.jpg' },
  { id: 'alice-monteiro', name: 'Alice Monteiro', department: 'Financeiro', photo: 'assets/demo/alice-monteiro.jpg' },
  { id: 'gustavo-ribeiro', name: 'Gustavo Ribeiro', department: 'Financeiro', photo: 'assets/demo/gustavo-ribeiro.jpg' },
  { id: 'helena-castro', name: 'Helena Castro', department: 'Financeiro', photo: 'assets/demo/helena-castro.jpg' },
  { id: 'lucas-almeida', name: 'Lucas Almeida', department: 'Financeiro', photo: 'assets/demo/lucas-almeida.jpg' },
  { id: 'marina-lopes', name: 'Marina Lopes', department: 'Financeiro', photo: 'assets/demo/marina-lopes.jpg' },
  { id: 'andre-carvalho', name: 'André Carvalho', department: 'Comercial', photo: 'assets/demo/andre-carvalho.jpg' },
  { id: 'bianca-reis', name: 'Bianca Reis', department: 'Comercial', photo: 'assets/demo/bianca-reis.jpg' },
  { id: 'diego-freire', name: 'Diego Freire', department: 'Comercial', photo: 'assets/demo/diego-freire.jpg' },
  { id: 'elisa-barros', name: 'Elisa Barros', department: 'Comercial', photo: 'assets/demo/elisa-barros.jpg' },
  { id: 'thiago-araujo', name: 'Thiago Araújo', department: 'Comercial', photo: 'assets/demo/thiago-araujo.jpg' },
];

const departments = [...new Set(employees.map((person) => person.department))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

const state = {
  screen: 'home',
  selectedDepartment: '',
  voterId: '',
  categoryIndex: 0,
  categoryDepartment: '',
  selectedByCategory: {},
  pendingCandidateId: '',
  notice: '',
  adminGateOpen: false,
  adminPassword: '',
  adminNotice: '',
  supabaseStatus: 'Não verificado',
};

const adminResults = [
  { category: 'Espírito de Equipe', winner: 'Camila Ferreira', score: 76, color: '#ae8625' },
  { category: 'Inovação e Criação', winner: 'Felipe Augusto Rocha', score: 68, color: '#c49a3a' },
  { category: 'Dedicação que Inspira', winner: 'Ana Clara Mendes', score: 81, color: '#d3ae55' },
  { category: 'Genialidade de Sobra', winner: 'Beatriz Gomes', score: 73, color: '#9c761d' },
  { category: 'Protagonismo que Transforma', winner: 'Marina Lopes', score: 64, color: '#d9bd79' },
];

function getVoter() {
  return employees.find((person) => person.id === state.voterId);
}

function getCandidate(id) {
  return employees.find((person) => person.id === id);
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function logoMarkup(extraClass = '', asset = 'logo.png') {
  return `<img class="brand-logo ${extraClass}" src="assets/visual/${asset}" alt="Troféu Fanem — Gente que faz" />`;
}

function selectMarkup({ id, label, value, options, disabled = false, placeholder = '', className = '' }) {
  const optionMarkup = options.map((option) => {
    const item = typeof option === 'string' ? { value: option, label: option } : option;
    return `<option value="${escapeHtml(item.value)}" ${item.value === value ? 'selected' : ''}>${escapeHtml(item.label)}</option>`;
  }).join('');
  return `
    <label class="field ${className}" for="${id}">
      <span>${label}</span>
      <select id="${id}" data-field="${id}" ${disabled ? 'disabled' : ''}>
        <option value="">${placeholder}</option>
        ${optionMarkup}
      </select>
    </label>
  `;
}

function renderProgress() {
  return `<div class="progress-dots" aria-label="Progresso da votação">
    ${categories.map((category, index) => `<span class="progress-dot ${index < state.categoryIndex ? 'done' : ''} ${index === state.categoryIndex ? 'current' : ''}" aria-label="${escapeHtml(category.title)}"></span>`).join('')}
  </div>`;
}

function backgroundWave() {
  return '<div class="background-wave" aria-hidden="true"><i></i><i></i><i></i></div>';
}

function renderHome() {
  return `<section class="screen home-screen">
    ${backgroundWave()}
    <div class="home-inner">
      <button class="logo-trigger" data-action="admin-logo" aria-label="Logo do Prêmio Fanem">${logoMarkup('home-logo', 'logo1.png')}</button>
      <h1>Vote agora nos colaboradores!</h1>
      <p class="home-lead">Selecione os melhores colaboradores para 5 categorias distintas até o dia <strong>11/11.</strong></p>
      <button class="button button-primary home-cta" data-action="start">VOTE AGORA</button>
    </div>
    ${state.adminGateOpen ? renderAdminGate() : ''}
  </section>`;
}

function renderAdminGate() {
  return `<div class="modal-layer admin-gate-layer">
    <div class="screen-scrim"></div>
    <div class="modal admin-login-modal" role="dialog" aria-modal="true" aria-labelledby="admin-gate-title">
      <div class="modal-kicker">ÁREA RESTRITA</div>
      <h2 id="admin-gate-title">Acesso do administrador</h2>
      <p>Insira a senha para visualizar os dados da premiação.</p>
      <label class="admin-password-field" for="admin-password">Senha</label>
      <input id="admin-password" class="admin-password-input" data-field="adminPassword" type="password" inputmode="numeric" autocomplete="off" value="${escapeHtml(state.adminPassword)}" autofocus />
      ${state.adminNotice ? `<p class="form-notice" role="alert">${escapeHtml(state.adminNotice)}</p>` : ''}
      <div class="modal-actions">
        <button class="button button-muted" data-action="close-admin-gate">VOLTAR</button>
        <button class="button button-primary" data-action="confirm-admin">ENTRAR</button>
      </div>
    </div>
  </div>`;
}

function renderLogin() {
  const voterOptions = employees
    .filter((person) => person.department === state.selectedDepartment)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((person) => ({ value: person.id, label: person.name }));

  return `<section class="screen modal-screen">
    ${renderHome()}
    <div class="modal-layer">
      <div class="screen-scrim"></div>
      <div class="modal login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <h2 id="login-title">Precisamos saber quem você é</h2>
      ${selectMarkup({ id: 'department', label: 'Departamento:', value: state.selectedDepartment, options: departments })}
      ${selectMarkup({ id: 'voter', label: 'Nome:', value: state.voterId, options: voterOptions, disabled: !state.selectedDepartment })}
      ${state.notice ? `<p class="form-notice" role="alert">${escapeHtml(state.notice)}</p>` : ''}
      <div class="modal-actions">
        <button class="button button-primary" data-action="confirm-login" ${state.voterId ? '' : 'disabled'}>CONFIRMAR</button>
      </div>
      </div>
    </div>
  </section>`;
}

function renderCategory() {
  const category = categories[state.categoryIndex];
  const voter = getVoter();
  const department = state.categoryDepartment;
  const candidates = employees
    .filter((person) => person.department === department)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const currentChoice = state.selectedByCategory[category.id];
  const pendingCandidate = state.pendingCandidateId ? getCandidate(state.pendingCandidateId) : null;

  return `<section class="screen category-screen">
    <header class="app-header">
      ${logoMarkup('compact-logo')}
      ${renderProgress()}
    </header>
    <main class="category-content">
      <div class="category-heading">
        <h1>${escapeHtml(category.title)}</h1>
        <p>${escapeHtml(category.description)}</p>
      </div>
      <div class="category-toolbar">
        <div>
          <span class="toolbar-label">Selecione o departamento e vote:</span>
          <select class="department-select" data-field="categoryDepartment" aria-label="Departamento dos nomeados">
            <option value=""></option>
            ${departments.map((item) => `<option value="${escapeHtml(item)}" ${item === department ? 'selected' : ''}>${escapeHtml(item)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="candidate-grid" role="list">
        ${candidates.map((person) => {
          const isSelf = person.id === state.voterId;
          const isSelected = person.id === currentChoice;
          return `<button class="candidate-card ${isSelected ? 'selected' : ''} ${isSelf ? 'self-card' : ''}" data-action="select-candidate" data-id="${person.id}" ${isSelf ? 'disabled' : ''} role="listitem">
            <span class="candidate-photo-wrap"><img src="${person.photo}" alt="Foto de ${escapeHtml(person.name)}" loading="lazy" /><span class="candidate-check">✓</span></span>
            <span class="candidate-name">${escapeHtml(person.name)}</span>
            <span class="vote-overlay">VOTE</span>
          </button>`;
        }).join('')}
      </div>
      ${state.notice ? `<p class="screen-notice" role="alert">${escapeHtml(state.notice)}</p>` : ''}
    </main>
    ${pendingCandidate ? renderCandidateModal(category, pendingCandidate, voter) : ''}
  </section>`;
}

function renderCandidateModal(category, candidate, voter) {
  return `<div class="modal-layer">
    <div class="screen-scrim"></div>
    <div class="modal candidate-modal" role="dialog" aria-modal="true" aria-labelledby="candidate-confirm-title">
      <img class="modal-candidate-photo" src="${candidate.photo}" alt="Foto de ${escapeHtml(candidate.name)}" />
      <div class="candidate-modal-copy">
        <div class="modal-kicker">SEU VOTO PARA</div>
        <h2 id="candidate-confirm-title">${escapeHtml(category.title)}</h2>
        <p class="choice-prefix">é de</p>
        <p class="chosen-name">${escapeHtml(candidate.name)}</p>
        <p class="chosen-department">${escapeHtml(candidate.department)}</p>
        <div class="modal-actions modal-actions-wide">
          <button class="button button-dark" data-action="confirm-candidate">CONFIRMAR</button>
          <button class="button button-light" data-action="cancel-candidate">VOLTAR</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderReview() {
  const voter = getVoter();
  return `<section class="screen category-screen review-screen">
    <header class="app-header">
      ${logoMarkup('compact-logo')}
    </header>
    <main class="review-content">
      <div class="category-heading review-heading">
        <h1>REvisão</h1>
        <p>Verifique os seus votos para cada categoria.</p>
      </div>
      <div class="review-grid">
        ${categories.map((category, index) => {
          const candidate = getCandidate(state.selectedByCategory[category.id]);
          return `<article class="review-card">
            <div class="review-card-title"><h2>${escapeHtml(category.title)}</h2></div>
            <div class="review-card-body">
              <img src="${candidate?.photo || ''}" alt="Foto de ${escapeHtml(candidate?.name || '')}" />
              <div><strong>${escapeHtml(candidate?.name || '')}</strong><span>${escapeHtml(candidate?.department || '')}</span></div>
              <button class="icon-button" data-action="edit-category" data-index="${index}" aria-label="Editar voto de ${escapeHtml(category.title)}">↗</button>
            </div>
          </article>`;
        }).join('')}
      </div>
      <div class="review-actions">
        <button class="button button-muted" data-action="restart">reiniciar</button>
        <button class="button button-primary" data-action="finish-vote">CONFIRMAR</button>
      </div>
    </main>
  </section>`;
}

function renderConfirmation() {
  return `<section class="screen confirmation-screen">
    ${backgroundWave()}
    <div class="confirmation-inner">
      ${logoMarkup('confirmation-logo', 'logo1.png')}
      <h1>Muito obrigado<br />e boa sorte!</h1>
      <p>Aguarde os resultados serem anunciados no dia 21/11!</p>
    </div>
  </section>`;
}

function renderAdmin() {
  return `<section class="screen admin-screen">
    <header class="app-header admin-header">
      ${logoMarkup('compact-logo')}
      <div class="admin-header-copy"><span class="eyebrow">ÁREA RESTRITA</span><h1>Painel administrativo</h1></div>
      <button class="text-button" data-action="restart">Sair</button>
    </header>
    <main class="admin-content">
      <div class="demo-warning"><span>DEMO LOCAL</span> Resultados fictícios para validar o layout. A autenticação real e o Supabase entram na próxima etapa.</div>
      <div class="admin-connection"><span class="connection-dot ${state.supabaseStatus === 'Conexão detectada' ? 'online' : ''}"></span><div><strong>Supabase</strong><small>${state.supabaseStatus} · dados de demonstração preservados</small></div></div>
      <div class="admin-stats">
        <article><span>Participação</span><strong>84%</strong><small>168 de 200 colaboradores</small></article>
        <article><span>Já votaram</span><strong>168</strong><small>Última atualização agora</small></article>
        <article><span>A votar</span><strong>32</strong><small>Por departamento</small></article>
      </div>
      <div class="admin-layout">
        <section class="admin-panel participation-panel"><div class="panel-heading"><div><span class="eyebrow">ACOMPANHAMENTO</span><h2>Participação por departamento</h2></div><span class="panel-caption">Dados agregados</span></div>
          ${[['Recursos Humanos', 94], ['Engenharia', 86], ['Produção', 81], ['Qualidade', 78], ['Financeiro', 84], ['Comercial', 82]].map(([label, value]) => `<div class="bar-row"><div><span>${label}</span><strong>${value}%</strong></div><div class="bar-track"><i style="width:${value}%"></i></div></div>`).join('')}
        </section>
        <section class="admin-panel results-panel"><div class="panel-heading"><div><span class="eyebrow">APURAÇÃO</span><h2>Resultados agregados</h2></div><span class="panel-caption">Privado</span></div>
          ${adminResults.map((result) => `<div class="result-row"><div class="result-medal">${result.category.slice(0, 1)}</div><div><span>${result.category}</span><strong>${result.winner}</strong></div><b style="--score:${result.score}%;--bar-color:${result.color}">${result.score}%</b></div>`).join('')}
        </section>
      </div>
    </main>
  </section>`;
}

async function refreshSupabaseStatus() {
  state.supabaseStatus = 'Verificando conexão';
  render();
  const connected = await checkSupabaseConnection();
  state.supabaseStatus = connected ? 'Conexão detectada' : 'Não foi possível conectar';
  if (state.screen === 'admin') render();
}

function render() {
  const screen = state.screen === 'home' ? renderHome()
    : state.screen === 'login' ? renderLogin()
      : state.screen === 'category' ? renderCategory()
        : state.screen === 'review' ? renderReview()
          : state.screen === 'confirmation' ? renderConfirmation()
            : renderAdmin();
  app.innerHTML = screen;
  document.body.dataset.screen = state.screen;
  if (state.screen !== 'home') window.scrollTo({ top: 0, behavior: 'instant' });
}

function resetState() {
  state.screen = 'home';
  state.selectedDepartment = '';
  state.voterId = '';
  state.categoryIndex = 0;
  state.categoryDepartment = '';
  state.selectedByCategory = {};
  state.pendingCandidateId = '';
  state.notice = '';
  state.adminGateOpen = false;
  state.adminPassword = '';
  state.adminNotice = '';
}

app.addEventListener('change', (event) => {
  const field = event.target.dataset.field;
  if (field === 'department') {
    state.selectedDepartment = event.target.value;
    state.voterId = '';
    state.notice = '';
    render();
  }
  if (field === 'voter') {
    state.voterId = event.target.value;
    state.notice = '';
    render();
  }
  if (field === 'categoryDepartment') {
    state.categoryDepartment = event.target.value;
    state.notice = '';
    render();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.dataset.field === 'adminPassword') {
    state.adminPassword = event.target.value;
    state.adminNotice = '';
  }
});

app.addEventListener('click', (event) => {
  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;

  if (action === 'admin-logo') {
    state.logoClickCount = (state.logoClickCount || 0) + 1;
    clearTimeout(state.logoClickTimer);
    state.logoClickTimer = setTimeout(() => { state.logoClickCount = 0; }, 900);
    if (state.logoClickCount === 3) {
      state.logoClickCount = 0;
      state.adminGateOpen = true;
      state.adminPassword = '';
      state.adminNotice = '';
      render();
    }
  }
  if (action === 'close-admin-gate') {
    state.adminGateOpen = false;
    state.adminPassword = '';
    state.adminNotice = '';
    render();
  }
  if (action === 'confirm-admin') {
    if (state.adminPassword !== '123456') {
      state.adminNotice = 'Senha incorreta.';
      render();
      return;
    }
    state.adminGateOpen = false;
    state.adminPassword = '';
    state.adminNotice = '';
    state.screen = 'admin';
    window.location.hash = 'admin';
    render();
    refreshSupabaseStatus();
  }

  if (action === 'start') {
    state.screen = 'login';
    state.notice = '';
    render();
  }
  if (action === 'cancel-login') {
    resetState();
    render();
  }
  if (action === 'confirm-login') {
    if (!state.selectedDepartment || !state.voterId) {
      state.notice = 'Selecione seu departamento e seu nome para continuar.';
      render();
      return;
    }
    state.categoryDepartment = '';
    state.categoryIndex = 0;
    state.selectedByCategory = {};
    state.pendingCandidateId = '';
    state.notice = '';
    state.screen = 'category';
    window.location.hash = 'votacao';
    render();
  }
  if (action === 'select-candidate') {
    state.pendingCandidateId = actionTarget.dataset.id;
    state.notice = '';
    render();
  }
  if (action === 'cancel-candidate') {
    state.pendingCandidateId = '';
    render();
  }
  if (action === 'confirm-candidate') {
    const category = categories[state.categoryIndex];
    if (!state.pendingCandidateId) return;
    state.selectedByCategory[category.id] = state.pendingCandidateId;
    state.pendingCandidateId = '';
    state.notice = '';
    if (state.categoryIndex === categories.length - 1) {
      state.screen = 'review';
      window.location.hash = 'revisao';
    } else {
      state.categoryIndex += 1;
      state.categoryDepartment = '';
    }
    render();
  }
  if (action === 'edit-category') {
    state.categoryIndex = Number(actionTarget.dataset.index);
    state.categoryDepartment = getCandidate(state.selectedByCategory[categories[state.categoryIndex].id])?.department || state.selectedDepartment;
    state.screen = 'category';
    state.notice = '';
    render();
  }
  if (action === 'finish-vote') {
    state.screen = 'confirmation';
    window.location.hash = 'confirmacao';
    render();
  }
  if (action === 'restart') {
    resetState();
    window.location.hash = '';
    render();
  }
  if (action === 'admin') {
    state.screen = 'admin';
    window.location.hash = 'admin';
    render();
  }
});

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#admin') {
    state.screen = 'admin';
    render();
    refreshSupabaseStatus();
  }
});

render();
