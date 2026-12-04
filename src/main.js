import { checkSupabaseConnection, loadVotingData, submitAnonymousBallot, fetchAdminDashboard } from './supabase.js';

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
    id: 'genialidade-que-sobra',
    title: 'Genialidade que Sobra',
    description: 'Para quem compartilha o conhecimento e zela por manter a sabedoria viva.',
  },
  {
    id: 'evolucao-do-ano',
    title: 'Evolução do Ano',
    description: 'Para quem destacou-se e desenvolveu-se ao longo do ano, aprendendo e corrigindo.',
  },
];

let employees = [];
let departments = [];
// Registra apenas as URLs que já foram aquecidas no cache do navegador. Não
// mantemos blobs ou objetos Image de todos os colaboradores em memória.
const preloadedPhotos = new Set();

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
  dataStatus: 'carregando',
  categoryLoading: false,
  categoryLoadingToken: 0,
  submittingVote: false,
  adminSessionPassword: '',
  adminDashboard: null,
  adminLoading: false,
  adminError: '',
  adminRefreshTimer: null,
};

const adminResults = [
  { category: 'Espírito de Equipe', winner: 'Camila Ferreira', score: 76, color: '#ae8625' },
  { category: 'Inovação e Criação', winner: 'Felipe Augusto Rocha', score: 68, color: '#c49a3a' },
  { category: 'Dedicação que Inspira', winner: 'Ana Clara Mendes', score: 81, color: '#d3ae55' },
  { category: 'Genialidade que Sobra', winner: 'Beatriz Gomes', score: 73, color: '#9c761d' },
  { category: 'Evolução do Ano', winner: 'Marina Lopes', score: 64, color: '#d9bd79' },
];

function getVoter() {
  return employees.find((person) => person.id === state.voterId);
}

function getCandidate(id) {
  return employees.find((person) => person.id === id);
}

function displayName(person) {
  return person?.name === 'Jefferson Ferreira' ? 'Jefferson Ferreira' : (person?.name || '');
}

function personClass(person) {
  if (displayName(person) === 'Jefferson Ferreira') return ' person-jefferson';
  return '';
}

function photoSource(photo) {
  return photo || '';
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
      <p class="home-lead">Selecione os melhores colaboradores para 5 categorias distintas até o dia <strong>11/12.</strong></p>
      <button class="button button-primary home-cta" data-action="start" ${state.dataStatus === 'pronto' ? '' : 'disabled'}>${state.dataStatus === 'erro' ? 'TENTE NOVAMENTE' : 'VOTE AGORA'}</button>
      ${state.dataStatus === 'carregando' ? '<p class="data-loading">Carregando colaboradores...</p>' : ''}
      ${state.dataStatus === 'erro' ? '<p class="data-loading">Não foi possível carregar os colaboradores. Atualize a página.</p>' : ''}
    </div>
    ${state.dataStatus === 'carregando' ? `<div class="loading-layer" role="status" aria-live="polite"><div class="loading-card"><span class="loading-spinner"></span><strong>Preparando a votação</strong><span>Carregando colaboradores e fotos...</span></div></div>` : ''}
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
      <input id="admin-password" class="admin-password-input" data-field="adminPassword" type="password" autocomplete="off" value="${escapeHtml(state.adminPassword)}" autofocus />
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
    .map((person) => ({ value: person.id, label: displayName(person) }));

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

function renderRules() {
  return `<section class="screen rules-screen">
    <header class="app-header">
      ${logoMarkup('compact-logo')}
    </header>
    <main class="rules-content">
      <span class="eyebrow">ANTES DE VOTAR</span>
      <h1>Regras da votação</h1>
      <p class="rules-intro">Leia com atenção antes de começar a escolher os nomeados.</p>
      <div class="rules-list">
        <article><b>01</b><span>É obrigatório votar nas 5 categorias.</span></article>
        <article><b>02</b><span>É vetado votar em si mesmo.</span></article>
        <article><b>03</b><span>É vetado votar no próprio departamento.</span></article>
      </div>
      <button class="button button-primary rules-cta" data-action="start-voting">COMEÇAR VOTAÇÃO</button>
    </main>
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
      ${state.categoryLoading ? `<div class="candidate-loading" role="status" aria-live="polite"><span class="loading-spinner"></span><strong>Carregando colaboradores</strong><span>Preparando as fotos deste departamento...</span></div>` : `<div class="candidate-grid" role="list">
        ${candidates.map((person) => {
          const isSelf = person.id === state.voterId;
          const isBlockedDepartment = person.department === voter?.department;
          const isSelected = person.id === currentChoice;
          return `<button class="candidate-card${personClass(person)} ${isSelected ? 'selected' : ''} ${isSelf || isBlockedDepartment ? 'self-card blocked-department' : ''}" data-action="select-candidate" data-id="${person.id}" ${isSelf || isBlockedDepartment ? 'disabled' : ''} role="listitem">
            <span class="candidate-photo-wrap"><img src="${photoSource(person.photo)}" alt="Foto de ${escapeHtml(person.name)}" loading="eager" fetchpriority="auto" decoding="async" /><span class="candidate-check">✓</span></span>
            <span class="candidate-name${personClass(person)}">${escapeHtml(displayName(person))}</span>
            <span class="vote-overlay">VOTE</span>
          </button>`;
        }).join('')}
      </div>`}
      ${state.notice ? `<p class="screen-notice" role="alert">${escapeHtml(state.notice)}</p>` : ''}
    </main>
    ${pendingCandidate ? renderCandidateModal(category, pendingCandidate, voter) : ''}
  </section>`;
}

function renderCandidateModal(category, candidate, voter) {
  return `<div class="modal-layer">
    <div class="screen-scrim"></div>
    <div class="modal candidate-modal" role="dialog" aria-modal="true" aria-labelledby="candidate-confirm-title">
      <img class="modal-candidate-photo${personClass(candidate)}" src="${photoSource(candidate.photo)}" alt="Foto de ${escapeHtml(displayName(candidate))}" />
      <div class="candidate-modal-copy">
        <div class="modal-kicker">SEU VOTO PARA</div>
        <h2 id="candidate-confirm-title">${escapeHtml(category.title)}</h2>
        <p class="choice-prefix">é de</p>
        <p class="chosen-name${personClass(candidate)}">${escapeHtml(displayName(candidate))}</p>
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
              <img class="${candidate ? personClass(candidate).trim() : ''}" src="${photoSource(candidate?.photo)}" alt="Foto de ${escapeHtml(displayName(candidate))}" />
              <div><strong class="${candidate ? personClass(candidate).trim() : ''}">${escapeHtml(displayName(candidate))}</strong><span>${escapeHtml(candidate?.department || '')}</span></div>
              <button class="icon-button" data-action="edit-category" data-index="${index}" aria-label="Editar voto de ${escapeHtml(category.title)}">↗</button>
            </div>
          </article>`;
        }).join('')}
      </div>
      ${state.notice ? `<p class="screen-notice" role="alert">${escapeHtml(state.notice)}</p>` : ''}
      <div class="review-actions">
        <button class="button button-muted" data-action="restart">reiniciar</button>
        <button class="button button-primary" data-action="finish-vote" ${state.submittingVote ? 'disabled' : ''}>${state.submittingVote ? 'ENVIANDO...' : 'CONFIRMAR'}</button>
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

function votePayload() {
  return categories.map((category) => ({
    slug: category.id,
    nominee_id: state.selectedByCategory[category.id],
  }));
}

function explainVoteError(error) {
  const message = String(error?.message || error || '');
  if (message.includes('VOTER_ALREADY_SUBMITTED')) return 'Este colaborador já concluiu a votação.';
  if (message.includes('NOMINEE_NOT_ALLOWED')) return 'Um dos votos não atende às regras de auto voto ou departamento.';
  if (message.includes('VOTING_CATEGORIES_NOT_READY')) return 'A votação ainda não foi configurada para abrir.';
  if (message.includes('EXACTLY_FIVE_VOTES_REQUIRED') || message.includes('ONE_VOTE_PER_CATEGORY_REQUIRED')) return 'É necessário confirmar um voto em cada uma das 5 categorias.';
  return 'Não foi possível registrar os votos. Verifique a conexão e tente novamente.';
}

async function submitVote() {
  if (state.submittingVote) return;
  if (categories.some((category) => !state.selectedByCategory[category.id])) {
    state.notice = 'É necessário votar nas 5 categorias.';
    render();
    return;
  }
  state.submittingVote = true;
  state.notice = '';
  render();
  try {
    await submitAnonymousBallot(state.voterId, votePayload());
    state.submittingVote = false;
    state.notice = '';
    state.screen = 'confirmation';
    window.location.hash = 'confirmacao';
    render();
  } catch (error) {
    console.error('Falha ao registrar votos:', error);
    state.submittingVote = false;
    state.notice = explainVoteError(error);
    render();
  }
}

function renderAdmin() {
  const dashboard = state.adminDashboard;
  const participationRows = dashboard?.participation || [];
  const departmentStats = dashboard?.department_stats || [];
  const categoryProgress = dashboard?.category_progress || [];
  const topFive = dashboard?.top_five || [];
  const totals = dashboard?.totals || { employees: 0, voted: 0, pending: 0, percentage: 0 };
  return `<section class="screen admin-screen">
    <header class="app-header admin-header">
      ${logoMarkup('compact-logo')}
      <div class="admin-header-copy"><span class="eyebrow">ÁREA RESTRITA</span><h1>Painel administrativo</h1></div>
      <button class="text-button" data-action="restart">Sair</button>
    </header>
    <main class="admin-content">
      <div class="demo-warning live-warning"><span>APURAÇÃO REAL</span> Participação e resultados agregados são atualizados automaticamente. Nenhum voto é associado ao colaborador no painel.</div>
      <div class="admin-connection"><span class="connection-dot ${state.adminError ? '' : 'online'}"></span><div><strong>Supabase</strong><small>${state.adminError || `Atualização automática · ${new Date().toLocaleTimeString('pt-BR')}`}</small></div></div>
      ${state.adminLoading && !dashboard ? '<div class="admin-loading">Carregando apuração...</div>' : ''}
      ${state.adminError ? `<p class="form-notice admin-error" role="alert">${escapeHtml(state.adminError)}</p>` : ''}
      <div class="admin-stats">
        <article><span>Participação</span><strong>${totals.percentage}%</strong><small>${totals.voted} de ${totals.employees} colaboradores</small></article>
        <article><span>Já votaram</span><strong>${totals.voted}</strong><small>Registro real</small></article>
        <article><span>A votar</span><strong>${totals.pending}</strong><small>Atualização automática</small></article>
        <article><span>Departamentos</span><strong>${departmentStats.length}</strong><small>Cadastros ativos</small></article>
      </div>
      <div class="admin-dashboard-grid">
        <section class="admin-panel participation-panel"><div class="panel-heading"><div><span class="eyebrow">ACOMPANHAMENTO</span><h2>Participação por departamento</h2></div><span class="panel-caption">Dados agregados</span></div>
          ${departmentStats.map((item) => `<div class="bar-row"><div><span>${escapeHtml(item.department)} <small>${item.voted}/${item.total}</small></span><strong>${item.percentage}%</strong></div><div class="bar-track"><i style="width:${item.percentage}%"></i></div></div>`).join('')}
        </section>
        <section class="admin-panel category-progress-panel"><div class="panel-heading"><div><span class="eyebrow">CATEGORIAS</span><h2>Votos recebidos</h2></div><span class="panel-caption">Indicador geral</span></div>
          ${categoryProgress.map((category) => `<div class="bar-row"><div><span>${escapeHtml(category.title)} <small>${category.received} votos</small></span><strong>${category.percentage}%</strong></div><div class="bar-track"><i style="width:${category.percentage}%"></i></div></div>`).join('')}
        </section>
      </div>
      <section class="admin-panel admin-participation-list"><div class="panel-heading"><div><span class="eyebrow">COLABORADORES</span><h2>Quem já votou</h2></div><span class="panel-caption">${participationRows.length} pessoas</span></div>
        <div class="employee-status-list">${participationRows.map((person) => `<div class="employee-status-row"><div class="employee-status-photo"><img src="${photoSource(person.photo_url)}" alt="" /></div><div class="employee-status-copy"><strong>${escapeHtml(person.full_name)}</strong><span>${escapeHtml(person.department)}</span></div><span class="status-pill ${person.voted ? 'voted' : 'pending'}">${person.voted ? 'VOTOU' : 'NÃO VOTOU'}</span></div>`).join('')}</div>
      </section>
      <section class="admin-panel admin-results-detail"><div class="panel-heading"><div><span class="eyebrow">APURAÇÃO</span><h2>Top 5 por categoria</h2></div><span class="panel-caption">Votos reais agregados</span></div>
        <div class="top-five-grid">${topFive.map((category) => `<article class="top-five-category"><h3>${escapeHtml(category.title)}</h3>${(category.entries || []).map((entry, position) => `<div class="top-five-row"><b>${position + 1}</b><span>${escapeHtml(entry.full_name)}<small>${escapeHtml(entry.department)}</small></span><strong>${entry.percentage}%</strong></div>`).join('') || '<p class="panel-caption">Ainda sem votos.</p>'}</article>`).join('')}</div>
      </section>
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

async function refreshAdminDashboard() {
  if (!state.adminSessionPassword || state.screen !== 'admin') return;
  state.adminLoading = true;
  try {
    state.adminDashboard = await fetchAdminDashboard(state.adminSessionPassword);
    state.adminError = '';
  } catch (error) {
    console.error('Falha ao carregar painel administrativo:', error);
    state.adminError = String(error?.message || '').includes('ADMIN_UNAUTHORIZED')
      ? 'Senha administrativa inválida no servidor.'
      : 'Não foi possível atualizar a apuração agora.';
  } finally {
    state.adminLoading = false;
    if (state.screen === 'admin') render();
  }
}

function startAdminRefresh() {
  clearInterval(state.adminRefreshTimer);
  refreshAdminDashboard();
  state.adminRefreshTimer = window.setInterval(refreshAdminDashboard, 15000);
}

function stopAdminRefresh() {
  clearInterval(state.adminRefreshTimer);
  state.adminRefreshTimer = null;
}

async function hydrateVotingData() {
  try {
    const data = await loadVotingData();
    employees = data.employees;
    departments = data.departments;
    state.dataStatus = employees.length && departments.length ? 'pronto' : 'erro';
  } catch (error) {
    console.error('Falha ao carregar dados do Supabase:', error);
    state.dataStatus = 'erro';
  }
  render();
}

function preloadEmployeePhotos(people) {
  const sources = people
    .map((person) => person.photo)
    .filter(Boolean)
    .filter((source, index, sources) => sources.indexOf(source) === index)
    .filter((source) => !preloadedPhotos.has(source));
  if (!sources.length) return Promise.resolve();

  let cursor = 0;
  const deadline = Date.now() + 8000;
  const worker = async () => {
    while (cursor < sources.length && Date.now() < deadline) {
      const source = sources[cursor];
      cursor += 1;
      await new Promise((resolve) => {
        const image = new Image();
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          preloadedPhotos.add(source);
          resolve();
        };
        image.onload = finish;
        image.onerror = finish;
        image.decoding = 'async';
        image.src = source;
        window.setTimeout(finish, 2500);
      });
    }
  };

  return Promise.all(Array.from({ length: Math.min(6, sources.length) }, worker));
}

function render() {
  const screen = state.screen === 'home' ? renderHome()
    : state.screen === 'login' ? renderLogin()
      : state.screen === 'rules' ? renderRules()
        : state.screen === 'category' ? renderCategory()
          : state.screen === 'review' ? renderReview()
            : state.screen === 'confirmation' ? renderConfirmation()
              : renderAdmin();
  app.innerHTML = screen;
  document.body.dataset.screen = state.screen;
  if (state.screen !== 'home') window.scrollTo({ top: 0, behavior: 'auto' });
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
  state.submittingVote = false;
  state.adminGateOpen = false;
  state.adminPassword = '';
  state.adminNotice = '';
  state.categoryLoading = false;
  state.categoryLoadingToken += 1;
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
    state.categoryLoading = Boolean(state.categoryDepartment);
    const loadingToken = ++state.categoryLoadingToken;
    render();
    if (state.categoryLoading) {
      preloadEmployeePhotos(employees.filter((person) => person.department === state.categoryDepartment)).then(() => {
        if (loadingToken === state.categoryLoadingToken) {
          state.categoryLoading = false;
          render();
        }
      });
    }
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
    if (state.adminPassword !== 'pr3m1ioF@NEM2026') {
      state.adminNotice = 'Senha incorreta.';
      render();
      return;
    }
    state.adminGateOpen = false;
    state.adminSessionPassword = state.adminPassword;
    state.adminPassword = '';
    state.adminNotice = '';
    state.adminDashboard = null;
    state.adminError = '';
    state.screen = 'admin';
    window.location.hash = 'admin';
    render();
    refreshSupabaseStatus();
    startAdminRefresh();
  }

  if (action === 'start') {
    if (state.dataStatus !== 'pronto') return;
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
    state.categoryLoading = false;
    state.screen = 'rules';
    window.location.hash = 'regras';
    render();
  }
  if (action === 'start-voting') {
    state.categoryDepartment = '';
    state.categoryIndex = 0;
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
    submitVote();
  }
  if (action === 'restart') {
    stopAdminRefresh();
    state.adminSessionPassword = '';
    state.adminDashboard = null;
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
hydrateVotingData();
