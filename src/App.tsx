import { createEffect, createMemo, createSignal, For, Show, onCleanup } from 'solid-js';
import { courses, gameHref, meta, normalize, pad, readView, trackHref, loadLesson, type Lesson, type Track, type View } from './catalog';
import type { Deck, Progress } from './types';
import { tips } from '../tips.js';
import { decks, advanceGame, answerGame, startGame, gameEligible, gameRequirement } from '../game.js';
import {
  MAX_NOTE, STORAGE_KEY, createEmptyProgress, parseProgress, serializeProgress, todayKey,
} from '../progress.js';
import './app.css';

type LogEntry = { titulo: string; correta: number; escolhida: number | null };

const loadInitial = (): Progress => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw == null ? createEmptyProgress() : parseProgress(raw) ?? createEmptyProgress();
  } catch {
    return createEmptyProgress();
  }
};

function MotionBackground() {
  return <iframe class="motion" title="" aria-hidden="true" src="/motion-frame.html" tabindex={-1} />;
}

export default function App() {
  const [progress, setProgress] = createSignal<Progress>(loadInitial());
  const [view, setView] = createSignal<View>(readView(location.hash));
  const [lesson, setLesson] = createSignal<Lesson | null>(null);
  const [lessonState, setLessonState] = createSignal<'loading' | 'ready' | 'error'>('loading');
  const [lessonError, setLessonError] = createSignal<string | null>(null);
  const [status, setStatus] = createSignal('');
  const [pendingImport, setPendingImport] = createSignal<Progress | null>(null);
  const [storageWarning, setStorageWarning] = createSignal<string | null>(null);
  const [deck, setDeck] = createSignal<Deck[]>([]);
  const [game, setGame] = createSignal(startGame());
  const [selected, setSelected] = createSignal<number | null>(null);
  const [log, setLog] = createSignal<LogEntry[]>([]);
  const [query, setQuery] = createSignal('');
  const [dirty, setDirty] = createSignal(false);

  let generation = 0;

  const mutate = (next: Progress) => {
    setProgress(next);
    setDirty(true);
  };

  const complete = (track: Track, day: number) => {
    const already = Boolean(progress().courses[track][day]);
    const courses = { ...progress().courses };
    if (already) delete courses[track][day];
    else courses[track][day] = todayKey();
    mutate({ ...progress(), courses });
    setStatus(already
      ? `Dia ${pad(day)} desmarcado na jornada de ${track}.`
      : `Missão registrada: dia ${pad(day)} na jornada de ${track}.`);
  };

  const note = (track: Track, day: number, text: string) => {
    const notes = { ...progress().notes, [track]: { ...progress().notes[track] } };
    if (text.trim() === '') delete notes[track][day];
    else notes[track][day] = text.slice(0, MAX_NOTE);
    mutate({ ...progress(), notes });
    setStatus('Anotação salva no navegador.');
  };

  const resetTrack = (track: Track) => {
    const courses = { ...progress().courses };
    const notes = { ...progress().notes };
    courses[track] = {};
    notes[track] = {};
    mutate({ ...progress(), courses, notes });
    setStatus(`Progresso da jornada de ${track} apagado.`);
  };

  createEffect(
    () => ({ value: progress(), persist: dirty() }),
    ({ value, persist }) => {
      if (!persist) return;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        setStorageWarning(null);
      } catch {
        setStorageWarning('O navegador não aceitou o salvamento. Seu progresso atual está só nesta aba.');
      }
    },
  );

  const applyView = (next: View) => {
    setView(next);
    if (next.kind === 'track' && next.day) {
      const id = ++generation;
      setLessonState('loading');
      setLessonError(null);
      loadLesson(next.track, next.day).then((value) => {
        if (id === generation) { setLesson(value); setLessonState('ready'); }
      }).catch((error: unknown) => {
        if (id === generation) {
          setLessonError(error instanceof Error ? error.message : 'Não foi possível carregar a aula.');
          setLessonState('error');
        }
      });
      const heading = document.querySelector<HTMLHeadingElement>('h1');
      heading?.focus();
      window.scrollTo({ top: 0 });
    } else {
      generation += 1;
      setLesson(null);
      setLessonState('ready');
    }
  };

  createEffect(
    () => true,
    () => {
      applyView(readView(location.hash));
      createEffect(
    () => view(),
    (current) => {
      if (current.kind === 'track') {
        requestAnimationFrame(() => document.querySelector<HTMLHeadingElement>('h1')?.focus());
      }
    },
  );

  const onHashChange = () => applyView(readView(location.hash));
      window.addEventListener('hashchange', onHashChange);
      onCleanup(() => window.removeEventListener('hashchange', onHashChange));
    },
  );

  const stats = (track: Track) => {
    const days = Object.keys(progress().courses[track]).length;
    return { days, total: Number(track), percent: Math.round((days / Number(track)) * 100) };
  };

  const trackView = createMemo(() => { const value = view(); return value.kind === 'track' ? value : null; });
  const gameView = createMemo(() => { const value = view(); return value.kind === 'game' ? value : null; });

  const filtered = () => {
    const term = normalize(query()).trim();
    if (!term) return [];
    const hits: { track: Track; day: number; title: string }[] = [];
    for (const track of ['30', '100'] as const) {
      const limit = track === '30' ? 20 : 80;
      for (const day of courses[track].days) {
        if (day.day > limit) continue;
        if (normalize(`${day.day} ${day.focus} ${day.mission}`).includes(term)) {
          hits.push({ track, day: day.day, title: `Dia ${day.day}: ${day.focus}` });
        }
      }
    }
    return hits.slice(0, 8);
  };

  const startRound = (track: Track) => {
    setDeck(decks[track]);
    setGame(startGame());
    setSelected(null);
    setLog([]);
    setStatus('Rodada iniciada. Escolha uma alternativa e confira.');
  };

  const checkAnswer = () => {
    const value = selected();
    if (value === null) { setStatus('Escolha uma alternativa antes de conferir.'); return; }
    const next = answerGame(game(), deck(), value);
    setGame(next);
    const entry = deck()[game().index];
    setLog((items) => [...items, { titulo: entry.titulo, correta: entry.correta, escolhida: value }]);
    setStatus(next.score === game().score + 1 ? 'Resposta correta.' : 'Resposta incorreta. Veja a explicação.');
  };

  const nextQuestion = () => {
    const next = advanceGame(game(), deck());
    setGame(next);
    setSelected(null);
    if (next.finished) {
      setStatus('Revisão da rodada concluída.');
      window.scrollTo({ top: 0 });
    }
  };

  const exportProgress = () => {
    const blob = new Blob([serializeProgress(progress(), new Date())], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `codigo-em-movimento-progresso-${todayKey()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus('Backup gerado. Guarde o arquivo em um local seguro.');
  };

  const chooseImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_700_000) { setStatus('Arquivo muito grande para um backup. Seu progresso atual não foi alterado.'); return; }
    try {
      const parsed = parseProgress(await file.text());
      if (!parsed) { setStatus('Arquivo inválido: seu progresso atual não foi alterado.'); return; }
      setPendingImport(parsed);
      setStatus('Backup válido encontrado. Confirme para substituir ou cancele.');
    } catch {
      setStatus('Arquivo inválido: seu progresso atual não foi alterado.');
    }
  };

  const applyImport = () => {
    const imported = pendingImport();
    if (!imported) return;
    setProgress(imported);
    setDirty(true);
    setPendingImport(null);
    setLog([]);
    setStatus('Progresso substituído pelo backup.');
  };

  return (
    <>
      <a class="skip" href="#conteudo">Ir para o conteúdo</a>
      <div class="shell">
        <MotionBackground />
        <header class="topbar">
          <a class="brand" href="#/">
            <span class="brand-mark" aria-hidden="true">◈</span>
            <span>Código em <strong>Movimento</strong></span>
          </a>
          <nav aria-label="Principal">
            <a href="#/">Início</a>
            <a href="#metodo">Método</a>
            <a href="#recursos">Recursos</a>
            <a href={gameHref('30')}>Jogo</a>
          </nav>
        </header>

        <main id="conteudo" tabindex="-1">
          <Show when={view().kind === 'home'}>
            <section class="hero">
              <p class="eyebrow">Laboratório de JavaScript · duas jornadas</p>
              <h1 tabindex={-1}>Aprenda JavaScript <span class="highlight">construindo</span> o Farol.</h1>
              <p class="lede">Cada dia termina com uma entrega que funciona: uma página, uma regra, uma tela ou um teste. Comece pelo primeiro clique e evolua até publicar um produto.</p>
              <div class="hero-actions">
                <a class="button primary" href={trackHref('30')}>Começar pela jornada de 30 dias</a>
                <a class="button ghost" href={trackHref('100')}>Ver a jornada de 100 dias</a>
              </div>
              <ul class="hero-points">
                <li><strong>30</strong><span>dias, 60–90 min</span></li>
                <li><strong>100</strong><span>dias, 75–120 min</span></li>
                <li><strong>0</strong><span>contas ou servidores</span></li>
              </ul>
            </section>

            <section class="tracks" aria-labelledby="rotas-title">
              <h2 id="rotas-title">Escolha sua rota</h2>
              <div class="track-grid">
                <article class="track-card">
                  <p class="kicker">{meta['30'].tag}</p>
                  <h3>Jornada de 30 dias</h3>
                  <p>{meta['30'].description}</p>
                  <dl class="facts">
                    <div><dt>Duração</dt><dd>30 dias</dd></div>
                    <div><dt>Ritmo</dt><dd>60–90 min</dd></div>
                    <div><dt>Entrega</dt><dd>Farol no ar</dd></div>
                  </dl>
                  <a class="button" href={trackHref('30')}>Jornada de 30 dias</a>
                </article>
                <article class="track-card featured">
                  <p class="kicker">{meta['100'].tag}</p>
                  <h3>Jornada de 100 dias</h3>
                  <p>{meta['100'].description}</p>
                  <dl class="facts">
                    <div><dt>Duração</dt><dd>100 dias</dd></div>
                    <div><dt>Ritmo</dt><dd>75–120 min</dd></div>
                    <div><dt>Entrega</dt><dd>API e operação</dd></div>
                  </dl>
                  <a class="button primary" href={trackHref('100')}>Jornada de 100 dias</a>
                </article>
              </div>
            </section>

            <section class="method" aria-labelledby="metodo-title">
              <h2 id="metodo-title">Como cada dia funciona</h2>
              <ol class="steps">
                <li><strong>Aprenda um conceito</strong><span>Leia a explicação do zero e entenda a decisão, não só a sintaxe.</span></li>
                <li><strong>Resolva exercícios</strong><span>Faça a prática sem colar a solução pronta.</span></li>
                <li><strong>Anote erros e aprendizados</strong><span>Registre o que travou e o que mudaria na próxima tentativa.</span></li>
              </ol>
              <p class="reminder">Lembrete recorrente: 1. Aprender um conceito. 2. Resolver exercícios. 3. Anotar erros e aprendizados.</p>
            </section>

            <section class="search" aria-labelledby="buscar-title">
              <h2 id="buscar-title">Buscar uma missão</h2>
              <label for="busca">Buscar missões</label>
              <input id="busca" type="search" placeholder="DOM, async, testes, TypeScript…" value={query()} onInput={(e) => setQuery(e.currentTarget.value)} />
              <Show when={query().trim()}>
                <ul class="results">
                  <For each={filtered()}>
                    {(hit) => <li><a href={trackHref(hit.track, hit.day)}>{hit.title} <span>Jornada de {hit.track}</span></a></li>}
                  </For>
                  <Show when={filtered().length === 0}><li>Nenhuma missão encontrada. A busca considera os dias publicados.</li></Show>
                </ul>
              </Show>
            </section>

            <section class="resources" aria-labelledby="recursos-title">
              <h2 id="recursos-title">Recursos externos</h2>
              <p class="fine">Fontes recomendadas para estudo e prática. Não são parte deste repositório e não são copiadas aqui.</p>
              <div class="resource-grid">
                <a class="resource primary" href="https://realjs.com/" rel="noreferrer" target="_blank"><strong>RealJS</strong><span>Estudo principal: tutoriais, trilhas e exercícios de JavaScript.</span><span class="external">Abrir ↗</span></a>
                <a class="resource" href="https://codewilds.dev/" rel="noreferrer" target="_blank"><strong>CodeWilds</strong><span>Complemento: desafios interativos resolvidos no navegador.</span><span class="external">Abrir ↗</span></a>
                <a class="resource" href="https://www.boot.dev/courses/learn-javascript" rel="noreferrer" target="_blank"><strong>Boot.dev</strong><span>Complemento: prática de objetos, arrays, promises e event loop.</span><span class="external">Abrir ↗</span></a>
              </div>
            </section>

            <section class="progress-home" aria-labelledby="progresso-title">
              <h2 id="progresso-title">Seu progresso</h2>
              <div class="stat-row">
                <For each={['30', '100'] as const}>{(track) => {
                  const value = stats(track);
                  return (
                    <div class="stat">
                      <span>Jornada de {track} dias</span>
                      <strong>{value.days} <small>/ {value.total}</small></strong>
                      <span class="bar"><span style={`width:${value.percent}%`} /></span>
                    </div>
                  );
                }}</For>
              </div>
              <p class="fine">O progresso fica no navegador, separado por jornada. Não há envio de dados pessoais a um servidor.</p>
            </section>
          </Show>

          <Show when={view().kind === 'method'}>
            <article class="page">
              <p class="eyebrow">Método</p>
              <h1 tabindex={-1}>Aprender, praticar e registrar</h1>
              <p class="lede">O ritmo sugerido é de 60–90 minutos na rota curta e 75–120 na longa. Uma sessão funciona em quatro movimentos: entender, construir, verificar e registrar.</p>
              <ol class="steps">
                <li><strong>Entenda</strong><span>Escreva a pergunta que o tópico responde antes de digitar código.</span></li>
                <li><strong>Construa</strong><span>Faça a missão do dia com o menor incremento possível.</span></li>
                <li><strong>Verifique</strong><span>Teste o caminho feliz, uma entrada vazia e uma entrada inválida.</span></li>
                <li><strong>Registre</strong><span>Anote o bug mais interessante, a decisão tomada e a próxima dúvida.</span></li>
              </ol>
              <div class="callout">
                <strong>Lembrete fixo</strong>
                <p>1. Aprender um conceito. 2. Resolver exercícios. 3. Anotar erros e aprendizados.</p>
              </div>
              <h2>Dicas de estudo</h2>
              <ul class="tip-list">
                <For each={tips.slice(0, 8)}>{(tip) => <li>{tip}</li>}</For>
              </ul>
              <p><a class="button ghost" href="#/">Voltar ao início</a></p>
            </article>
          </Show>

          <Show when={view().kind === 'resources'}>
            <article class="page">
              <p class="eyebrow">Recursos</p>
              <h1 tabindex={-1}>Onde estudar depois</h1>
              <p class="lede">Recursos externos recomendados, identificados como externos. Este site não copia conteúdo, exercícios ou identidade visual deles.</p>
              <div class="resource-grid">
                <a class="resource primary" href="https://realjs.com/" rel="noreferrer" target="_blank"><strong>RealJS</strong><span>Estudo principal: tutoriais, trilhas guiadas, exercícios e quizzes.</span><span class="external">Abrir ↗</span></a>
                <a class="resource" href="https://codewilds.dev/" rel="noreferrer" target="_blank"><strong>CodeWilds</strong><span>Complemento de prática com desafios interativos.</span><span class="external">Abrir ↗</span></a>
                <a class="resource" href="https://www.boot.dev/courses/learn-javascript" rel="noreferrer" target="_blank"><strong>Boot.dev</strong><span>Complemento com prática de fundamentos e async.</span><span class="external">Abrir ↗</span></a>
              </div>
              <h2>Regra de uso</h2>
              <p>Use esses recursos como complemento. Se um exercício for do seu próprio percurso, registre sua solução e o raciocínio no campo de anotações, não apenas o resultado.</p>
              <p><a class="button ghost" href="#/">Voltar ao início</a></p>
            </article>
          </Show>

          <Show when={trackView()}>
            {(current) => <TrackPage
              track={current().track}
              day={current().day ?? null}
              progress={progress()}
              stats={stats(current().track)}
              lesson={lesson()}
              lessonState={lessonState()}
              lessonError={lessonError()}
              onComplete={complete}
              onNote={note}
              onReset={() => resetTrack(current().track)}
            />}
          </Show>

          <Show when={gameView()}>
            {(current) => <GamePage
              track={current().track}
              completed={Object.keys(progress().courses[current().track]).length}
              deck={deck().length ? deck() : decks[current().track]}
              game={game()}
              selected={selected()}
              log={log()}
              onStart={startRound}
              onSelect={setSelected}
              onCheck={checkAnswer}
              onNext={nextQuestion}
              onRestart={() => startRound(current().track)}
            />}
          </Show>
        </main>

        <footer class="footer">
          <div>
            <p>Código em Movimento · laboratório autorial de JavaScript</p>
            <p class="fine">Progresso local · sem analytics · sem contas</p>
          </div>
          <Show when={pendingImport()}>
            <div class="confirm" role="group" aria-label="Confirmar importação do backup">
              <p>Este backup tem progresso e anotações. Ele substituirá o que está salvo neste navegador.</p>
              <button type="button" class="button primary" onClick={applyImport}>Substituir progresso</button>
              <button type="button" class="button ghost" onClick={() => { setPendingImport(null); setStatus('Importação cancelada. Seu progresso continua igual.'); }}>Cancelar</button>
            </div>
          </Show>
          <div class="utility">
            <button type="button" class="button ghost small" onClick={exportProgress}>Exportar progresso</button>
            <button type="button" class="button ghost small" onClick={() => document.getElementById('import-file')?.click()}>Importar backup</button>
            <input id="import-file" type="file" accept="application/json,.json" aria-label="Importar backup JSON" class="sr-only" onChange={(e) => chooseImport(e.currentTarget.files?.[0])} />
            <Show when={storageWarning()}><p class="warning" role="status">{storageWarning()}</p></Show>
          </div>
          <p class="sr-only" role="status">{status()}</p>
        </footer>
      </div>
    </>
  );
}

function TrackPage(props: {
  track: Track; day: number | null; progress: Progress; stats: { days: number; total: number; percent: number };
  lesson: Lesson | null; lessonState: 'loading' | 'ready' | 'error'; lessonError: string | null;
  onComplete: (track: Track, day: number) => void; onNote: (track: Track, day: number, text: string) => void;
  onReset: () => void;
}) {
  const track = props.track;
  const days = () => courses[track].days;
  const day = () => props.day ?? days()[0].day;
  const completed = () => Boolean(props.progress.courses[track][String(day())]);
  const noteValue = () => props.progress.notes[track][String(day())] ?? '';

  return (
    <article class="page track-page">
      <nav class="crumbs" aria-label="localização">
        <a href="#/">Início</a><span>/</span><a href={trackHref(track)}>Jornada de {track} dias</a><span>/</span><span>Dia {pad(day())}</span>
      </nav>
      <Show when={props.day == null}>
        <p class="eyebrow">Jornada de {track} dias · {meta[track].tag}</p>
        <h1 tabindex={-1}>Jornada de {track} dias</h1>
        <p class="lede">{meta[track].description}</p>
        <dl class="facts big">
          <div><dt>Duração</dt><dd>{track} dias</dd></div>
          <div><dt>Ritmo</dt><dd>{meta[track].rhythm}</dd></div>
          <div><dt>Nível</dt><dd>{meta[track].level}</dd></div>
          <div><dt>Fases</dt><dd>{meta[track].phase}</dd></div>
        </dl>
        <div class="track-head">
          <div class="bar large"><span style={`width:${props.stats.percent}%`} /></div>
          <p>{props.stats.days} de {props.stats.total} dias concluídos · {props.stats.percent}%</p>
        </div>
        <ul class="day-list">
          <For each={days()}>
            {(item) => (
              <li>
                <a href={trackHref(track, item.day)} class={props.progress.courses[track][String(item.day)] ? 'done' : ''}>
                  <span class="day-number">{pad(item.day)}</span>
                  <span><strong>{item.focus}</strong><small>{item.mission}</small></span>
                  <Show when={props.progress.courses[track][String(item.day)]}><span class="check" aria-label="concluído">✓</span></Show>
                </a>
              </li>
            )}
          </For>
        </ul>
        <div class="track-actions">
          <a class="button primary" href={gameHref(track)}>Ir para o jogo de {track} dias</a>
          <button type="button" class="button ghost" onClick={props.onReset}>Apagar esta jornada</button>
        </div>
      </Show>

      <Show when={props.day != null}>
        <button type="button" class="button ghost small" onClick={() => { location.hash = trackHref(track); window.scrollTo({ top: 0 }); }}>← Voltar aos dias</button>
        <Show when={props.lessonState === 'loading'}><p class="loading" role="status">Carregando aula {pad(day())}…</p></Show>
        <Show when={props.lessonState === 'error'}><div class="callout error" role="alert"><strong>Aula indisponível</strong><p>{props.lessonError}</p></div></Show>
        <Show when={props.lessonState === 'ready' && props.lesson}>
          {(lesson) => (
            <>
              <p class="eyebrow">Dia {pad(day())} de {track} · {days().find((item) => item.day === day())?.phase}</p>
              <h1 tabindex={-1}>{lesson().objetivo}</h1>
              <p class="lede">{lesson().explicacao.split('\n\n')[0]}</p>

              <section aria-labelledby="objetivo">
                <h2 id="objetivo">Objetivo</h2>
                <p>{lesson().explicacao.split('\n\n')[1] ?? ''}</p>
              </section>

              <section aria-labelledby="codigo">
                <h2 id="codigo">Exemplo comentado</h2>
                <pre tabindex="0"><code>{lesson().codigo}</code></pre>
              </section>

              <section aria-labelledby="pratica">
                <h2 id="pratica">Exercício prático</h2>
                <p>{lesson().pratica}</p>
              </section>

              <section aria-labelledby="dica">
                <h2 id="dica">Dica</h2>
                <p>{lesson().dica}</p>
              </section>

              <section aria-labelledby="criterio">
                <h2 id="criterio">Critério de conclusão</h2>
                <p>{lesson().criterio}</p>
              </section>

              <section class="journal" aria-labelledby="diario">
                <h2 id="diario">Erros e aprendizados</h2>
                <label for="nota">Anotação do dia {pad(day())}</label>
                <textarea id="nota" aria-label="Erros e aprendizados" rows="6" maxlength={MAX_NOTE} value={noteValue()} onInput={(e) => props.onNote(track, day(), e.currentTarget.value)} placeholder="O que travou, o que aprendi, a próxima dúvida." />
                <div class="journal-actions">
                  <button type="button" class="button primary" onClick={() => props.onComplete(track, day())}>
                    {completed() ? 'Desfazer conclusão' : 'Marcar como concluído'}
                  </button>
                  <Show when={completed()}><span class="badge">Concluído</span></Show>
                </div>
                <p class="fine">O registro fica no navegador e não é enviado a nenhum servidor.</p>
              </section>
            </>
          )}
        </Show>
      </Show>
    </article>
  );
}

function GamePage(props: {
  track: Track; completed: number; deck: Deck[]; game: ReturnType<typeof startGame>;
  selected: number | null; log: LogEntry[]; onStart: (track: Track) => void;
  onSelect: (value: number) => void; onCheck: () => void; onNext: () => void; onRestart: () => void;
}) {
  const required = gameRequirement(props.track);
  const eligible = gameEligible(props.track, props.completed);
  const current = () => props.deck[props.game.index];
  const answered = () => props.game.answer !== null;
  const [started, setStarted] = createSignal(false);
  const [dica, setDica] = createSignal(false);

  createEffect(
    () => props.game.finished,
    (finished) => {
      if (!finished) return;
      document.querySelector<HTMLElement>('.game-page h1')?.focus();
      window.scrollTo({ top: 0 });
    },
  );

  const begin = () => {
    props.onStart(props.track);
    setStarted(true);
    setDica(false);
  };

  return (
    <article class="page game-page" data-track={props.track} data-completed={props.completed} data-required={required}>
      <nav class="crumbs" aria-label="localização"><a href="#/">Início</a><span>/</span><span>Jogo de {props.track} dias</span></nav>
      <Show when={!eligible}>
        <p class="eyebrow">Jogo de {props.track} dias</p>
        <h1 tabindex={-1}>Desbloqueio após a maioria</h1>
        <p class="lede">O jogo é uma revisão prática. Ele abre quando você concluir pelo menos {required} missões na jornada de {props.track} dias.</p>
        <div class="track-head"><div class="bar large"><span style={`width:${Math.round((props.completed / Number(props.track)) * 100)}%`} /></div></div>
        <p>Desbloqueio em {required} de {Number(props.track)} missões.</p>
        <p>Faltam {Math.max(0, required - props.completed)} conclusões.</p>
        <p><a class="button" href={trackHref(props.track)}>Continuar a jornada</a></p>
        <p><a class="button ghost" href={gameHref('30' as Track)}>Jogo de 30 dias</a></p>
      </Show>

      <Show when={eligible}>
        <Show when={!started()}>
          <p class="eyebrow">Jogo de {props.track} dias · {props.deck.length} desafios</p>
          <h1 tabindex={-1}>Revisão em rodadas</h1>
          <p class="lede">Oito perguntas curtas, alternativas distintas e explicação depois de cada resposta. Use o jogo para revisar o que já construiu, sem cronômetro e sem penalização.</p>
          <div class="game-meta">
            <span>{props.completed} de {props.track} missões na jornada</span>
            <span>Rodada de {props.deck.length} perguntas</span>
          </div>
          <button type="button" class="button primary" onClick={begin}>Começar o jogo</button>
        </Show>

        <Show when={started()}>
          <Show when={props.game.finished}>
            <h1 tabindex={-1}>Revisão da rodada</h1>
            <p class="lede">Você acertou {props.log.filter((entry) => entry.escolhida === entry.correta).length} de {props.deck.length} desafios. Revise as explicações e jogue de novo quando quiser.</p>
            <ol class="review">
              <For each={props.log}>
                {(entry) => (
                  <li class={entry.escolhida === entry.correta ? 'ok' : 'no'}>
                    <strong>{entry.titulo}</strong>
                    <span>{entry.escolhida === entry.correta ? 'Correto' : 'Revise a explicação'}</span>
                  </li>
                )}
              </For>
            </ol>
            <button type="button" class="button primary" onClick={props.onRestart}>Jogar de novo</button>
          </Show>

          <Show when={!props.game.finished && current()}>
            <div class="game-top">
              <span>Desafio {props.game.index + 1} de {props.deck.length}</span>
              <span>Pontos: {props.game.score}</span>
            </div>
            <div class="bar"><span style={`width:${Math.min(100, (props.game.index / props.deck.length) * 100)}%`} /></div>
            <h2>{current().titulo}</h2>
            <pre tabindex="0"><code>{current().codigo}</code></pre>
            <fieldset>
              <legend>{current().pergunta}</legend>
              <For each={current().opcoes}>
                {(option, index) => (
                  <label class={answered() && (index() === props.game.answer || index() === current().correta) ? 'correct' : ''}>
                    <input type="radio" name={`op-${props.game.index}`} checked={props.selected === index()} onChange={() => props.onSelect(index())} disabled={answered()} />
                    {option}
                  </label>
                )}
              </For>
            </fieldset>
            <Show when={dica()}><p class="fine">Dica: {current().dica}</p></Show>
            <Show when={answered()}>
              <div class="answer-feedback" role="status">
                <p>{props.game.score === props.log.length ? 'Resposta correta.' : 'Resposta incorreta.'}</p>
                <p>{current().explicacao}</p>
              </div>
            </Show>
            <div class="game-actions">
              <Show when={!answered()}><button type="button" class="button ghost" onClick={() => setDica((value) => !value)}>Ver dica</button></Show>
              <Show when={answered()} fallback={<button type="button" class="button primary" onClick={props.onCheck}>Conferir resposta</button>}>
                <button type="button" class="button ghost" onClick={() => setDica((value) => !value)}>Ver dica</button>
                <button type="button" class="button primary" onClick={props.onNext}>{props.game.index === props.deck.length - 1 ? 'Ver revisão' : 'Próximo desafio'}</button>
              </Show>
            </div>
          </Show>
        </Show>
      </Show>
    </article>
  );
}
