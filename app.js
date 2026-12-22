import { courses } from './courses.js';
import { tips } from './tips.js';
import {
  STORAGE_KEY,
  createEmptyProgress,
  getProgressStats,
  parseProgress,
  todayKey,
  toggleDay
} from './progress.js';

const elements = {
  tabs: [...document.querySelectorAll('.track-tab')],
  panel: document.querySelector('#course-panel'),
  routeTitle: document.querySelector('#route-title'),
  routeDescription: document.querySelector('#route-description'),
  ring: document.querySelector('#progress-ring'),
  percent: document.querySelector('#progress-percent'),
  fill: document.querySelector('#progress-fill'),
  caption: document.querySelector('#progress-caption'),
  completed: document.querySelector('#stat-completed'),
  studyDays: document.querySelector('#stat-study-days'),
  streak: document.querySelector('#stat-streak'),
  bestStreak: document.querySelector('#stat-best'),
  list: document.querySelector('#days-list'),
  search: document.querySelector('#search-days'),
  filter: document.querySelector('#status-filter'),
  empty: document.querySelector('#empty-state'),
  live: document.querySelector('#live-message'),
  dailyTip: document.querySelector('#daily-tip'),
  tipCounter: document.querySelector('#tip-counter'),
  nextTip: document.querySelector('#next-tip'),
  exportButton: document.querySelector('#export-progress'),
  importButton: document.querySelector('#import-progress'),
  importFile: document.querySelector('#import-file'),
  resetButton: document.querySelector('#reset-progress')
};

function readSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { progress: createEmptyProgress(), warning: '' };
    const parsed = parseProgress(raw);
    if (!parsed) {
      return {
        progress: createEmptyProgress(),
        warning: 'O progresso encontrado não pôde ser validado. Marque uma missão para iniciar um novo registro ou importe um backup válido.'
      };
    }
    return { progress: parsed, warning: '' };
  } catch {
    return {
      progress: createEmptyProgress(),
      warning: 'O navegador não permitiu acessar o armazenamento local. O progresso ficará apenas nesta sessão.'
    };
  }
}

const loaded = readSavedProgress();
let progress = loaded.progress;
let activeTrack = '30';
let tipIndex = getDailyTipIndex();
let toastTimer = 0;
let storageBlocked = loaded.warning.includes('armazenamento local');

function getDailyTipIndex() {
  const key = todayKey();
  let hash = 0;
  for (const character of key) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash % tips.length;
}

function cleanMarkdown(value) {
  return String(value)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');
}

function notify(message) {
  elements.live.textContent = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.live.textContent = '';
  }, 5000);
}

function persistProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    storageBlocked = false;
    return true;
  } catch {
    storageBlocked = true;
    return false;
  }
}

function updateTip() {
  elements.dailyTip.textContent = tips[tipIndex];
  elements.tipCounter.textContent = `${String(tipIndex + 1).padStart(2, '0')} / ${String(tips.length).padStart(2, '0')}`;
}

function renderStats() {
  const course = courses[activeTrack];
  const stats = getProgressStats(activeTrack, progress);
  const description = activeTrack === '30'
    ? 'Do primeiro clique ao Farol no ar.'
    : 'Do protótipo ao produto operável.';

  elements.routeTitle.textContent = course.title;
  elements.routeDescription.textContent = description;
  elements.ring.style.setProperty('--progress', `${stats.percent}%`);
  elements.ring.setAttribute('aria-valuenow', String(stats.percent));
  elements.ring.setAttribute('aria-valuetext', `${stats.percent}% concluído`);
  elements.percent.textContent = `${stats.percent}%`;
  elements.fill.style.width = `${stats.percent}%`;
  elements.caption.textContent = `${stats.completed} de ${stats.total} dias concluídos`;
  elements.completed.textContent = String(stats.completed);
  elements.studyDays.textContent = String(stats.studyDays);
  elements.streak.textContent = `${stats.currentStreak}`;
  elements.bestStreak.textContent = String(stats.bestStreak);
  elements.panel.setAttribute('aria-labelledby', `tab-${activeTrack}`);

  for (const tab of elements.tabs) {
    const selected = tab.dataset.track === activeTrack;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
}

function makePhaseHeading(phase, completed, total) {
  const heading = document.createElement('div');
  heading.className = 'phase-heading';
  const title = document.createElement('h4');
  title.textContent = cleanMarkdown(phase);
  const count = document.createElement('span');
  count.textContent = `${completed} / ${total} feitas`;
  heading.append(title, count);
  return heading;
}

function makeDayCard(day) {
  const trackProgress = progress.courses[activeTrack] ?? {};
  const isDone = Boolean(trackProgress[String(day.day)]);
  const article = document.createElement('article');
  article.className = `day-card${isDone ? ' is-done' : ''}`;
  article.dataset.day = String(day.day);

  const index = document.createElement('div');
  index.className = 'day-index';
  const number = document.createElement('strong');
  number.textContent = String(day.day).padStart(2, '0');
  const label = document.createElement('span');
  label.textContent = 'dia';
  index.append(number, label);

  const content = document.createElement('div');
  content.className = 'day-content';
  const heading = document.createElement('h5');
  heading.textContent = cleanMarkdown(day.focus);
  const mission = document.createElement('p');
  mission.textContent = cleanMarkdown(day.mission);
  const tip = document.createElement('div');
  tip.className = 'day-tip';
  const tipLabel = document.createElement('strong');
  tipLabel.textContent = 'Dica rápida: ';
  const tipText = document.createTextNode(tips[(day.day - 1) % tips.length]);
  tip.append(tipLabel, tipText);
  content.append(heading, mission, tip);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'day-toggle';
  toggle.setAttribute('aria-pressed', String(isDone));
  toggle.setAttribute('aria-label', `${isDone ? 'Desmarcar' : 'Marcar como feita'} a missão do dia ${day.day}: ${cleanMarkdown(day.focus)}`);
  toggle.textContent = isDone ? 'Concluída' : 'Marcar como feita';
  toggle.addEventListener('click', () => {
    progress = toggleDay(progress, activeTrack, day.day, todayKey());
    const saved = persistProgress();
    render();
    if (!saved) {
      notify('Missão atualizada nesta sessão; o navegador não conseguiu salvar o progresso localmente.');
    } else {
      notify(isDone ? `Dia ${day.day} desmarcado.` : `Dia ${day.day} concluído. Bom trabalho!`);
    }
  });

  article.append(index, content, toggle);
  return article;
}

function renderDays() {
  const course = courses[activeTrack];
  const query = elements.search.value.trim().toLocaleLowerCase('pt-BR');
  const status = elements.filter.value;
  const trackProgress = progress.courses[activeTrack] ?? {};
  const filteredDays = course.days.filter((day) => {
    const isDone = Boolean(trackProgress[String(day.day)]);
    if (status === 'done' && !isDone) return false;
    if (status === 'pending' && isDone) return false;
    if (!query) return true;
    return [day.focus, day.mission, day.phase].some((part) => cleanMarkdown(part).toLocaleLowerCase('pt-BR').includes(query));
  });

  elements.list.replaceChildren();
  let currentPhase = '';
  for (const day of filteredDays) {
    if (day.phase !== currentPhase) {
      currentPhase = day.phase;
      const phaseDays = course.days.filter((entry) => entry.phase === currentPhase);
      const phaseCompleted = phaseDays.filter((entry) => Boolean(trackProgress[String(entry.day)])).length;
      elements.list.append(makePhaseHeading(currentPhase, phaseCompleted, phaseDays.length));
    }
    elements.list.append(makeDayCard(day));
  }
  elements.empty.hidden = filteredDays.length !== 0;
}

function render() {
  renderStats();
  renderDays();
  updateTip();
}

function selectTrack(track) {
  if (!courses[track]) return;
  activeTrack = track;
  render();
}

for (const tab of elements.tabs) {
  tab.addEventListener('click', () => selectTrack(tab.dataset.track));
  tab.addEventListener('keydown', (event) => {
    const index = elements.tabs.indexOf(tab);
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % elements.tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + elements.tabs.length) % elements.tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = elements.tabs.length - 1;
    else return;
    event.preventDefault();
    const next = elements.tabs[nextIndex];
    selectTrack(next.dataset.track);
    next.focus();
  });
}

elements.search.addEventListener('input', renderDays);
elements.filter.addEventListener('change', renderDays);
elements.nextTip.addEventListener('click', () => {
  tipIndex = (tipIndex + 1) % tips.length;
  updateTip();
});

elements.exportButton.addEventListener('click', () => {
  const backup = { ...progress, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `codigo-em-movimento-progresso-${todayKey()}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  notify('Backup JSON exportado. Guarde o arquivo em um local seguro.');
});

elements.importButton.addEventListener('click', () => elements.importFile.click());
elements.importFile.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = parseProgress(await file.text());
    if (!imported) {
      notify('Esse arquivo não parece ser um backup válido deste painel.');
      return;
    }
    if (!window.confirm('Importar este backup e substituir o progresso salvo neste navegador?')) return;
    progress = imported;
    const saved = persistProgress();
    render();
    notify(saved ? 'Backup importado. Seu progresso foi atualizado.' : 'Backup carregado nesta sessão; o navegador não conseguiu salvar localmente.');
  } catch {
    notify('Não foi possível ler esse arquivo. Escolha um backup JSON válido.');
  } finally {
    event.target.value = '';
  }
});

elements.resetButton.addEventListener('click', () => {
  const confirmed = window.confirm(`Zerar o progresso da rota de ${activeTrack} dias? Essa ação não apaga a outra rota.`);
  if (!confirmed) return;
  const otherTrack = activeTrack === '30' ? '100' : '30';
  const next = createEmptyProgress();
  next.courses[otherTrack] = { ...(progress.courses[otherTrack] ?? {}) };
  progress = next;
  const saved = persistProgress();
  render();
  notify(saved ? `Progresso da rota de ${activeTrack} dias zerado.` : 'Progresso zerado nesta sessão, mas não foi salvo pelo navegador.');
});

render();
if (loaded.warning) notify(loaded.warning);
else if (storageBlocked) notify('O progresso será mantido apenas durante esta sessão do navegador.');
