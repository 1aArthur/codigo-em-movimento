# Handoff — Código em Movimento (laboratório Solid)

Branch: `feat/laboratorio-solid` (não commitada nem publicada nesta entrega).
Stack: **Solid.js 2 + Vite 8** (SPA estática), **TypeScript**, ESLint, Playwright, axe.
Lynx.js entra apenas na animação decorativa: um iframe isolado (`/motion-frame.html`) carrega o bundle `@lynx-js/web-core` (`rspeedy`, ambiente `web`). O iframe tem fundo escuro próprio e não influence o CSS da aplicação. Sem backend, auth, analytics ou envio de dados.

## O que já funciona

- Início com as duas jornadas, objetivos, duração, ritmo, busca de missões e recursos externos (RealJS, CodeWilds, Boot.dev — todos marcados como externos).
- Página de aula: objetivo, explicação, exemplo comentado, exercício, dica, critério de conclusão e diário de erros/aprendizados.
- Concluir/desfazer dia com data local, estatísticas por jornada (concluídos, dias de estudo, sequência atual e recorde vêm de `progress.js`).
- Progresso em `localStorage` (`codigo-em-movimento-progress-v1`), sem conta. Exporta JSON e importa com confirmação; importação inválida não apaga nada.
- Jogo de revisão: bloqueado até 16/30 ou 51/100, 8 desafios por rodada, alternativas distintas, explicação, dica, revisão final e "Jogar de novo".
- Acessibilidade: skip link, rotas por hash com foco no h1, rótulos, foco visível, `prefers-reduced-motion`, axe com 0 violações nos testes E2E.
- Layout responsivo (testado em 360 px) e sem overflow horizontal.

## Estado do conteúdo (importante)

- `lessons/30.json`: dias 1–20 preenchidos.
- `lessons/100-61-80.json`: dias 61–80 preenchidos.
- `lessons/100-01-30.json`, `100-31-60.json`, `100-81-100.json`: **arrays vazios** (conteúdo pendente).
- Enquanto um arquivo estiver vazio, `content.test.js` faz skip com aviso e a aula correspondente mostra "Aula indisponível". Não deixe arrays vazios no ar: publique as aulas ou remova o roteiro.

## Comandos

```bash
npm ci
npm run build:motion   # Lynx -> public/motion (é copiado para o dist)
npm run build          # build:motion + vite build (dist)
npm run preview        # http://127.0.0.1:4173
npm test               # unit (node --test)
npm run lint           # ESLint (ignora app.js)
npm run lint:legacy    # app.js original: 1 finding pré-existente (no-useless-assignment em nextIndex)
npx tsc --noEmit
npx playwright test    # 4 testes E2E (usa preview na 4173; precisa do chromium do Playwright)
```

Se o Playwright não encontrar o navegador: `PLAYWRIGHT_BROWSERS_PATH=/opt/data/cache/chromium npx playwright install chromium` (ou instale no caminho padrão).

## Decisões técnicas relevantes

- Substituição do painel JS original por Solid, preservando `courses.js`, as missões do currículo e a lógica de sequência (`progress.js` é estendido, não reescrito; schema 1 continua aceito na importação).
- `progress.js` ganhou schema 2 (anotações), `completeDay`, `setNote`, `resetTrack`, serialização e limites de tamanho. Backup com `exportedAt`.
- Sem `eval`, sem `innerHTML`, sem execução de código do aluno; exemplos estão em `<pre>` e não são executados.
- Cabeçalhos de segurança em `vercel.json` (CSP restrita, nosniff, referrer-policy, permissions-policy, HSTS). O iframe da animação usa `wasm-unsafe-eval` apenas na própria página de frame.
- Publicação alvo: Vercel (build estático `npm run build`, output `dist`). GitHub Pages também seria possível, mas a config de headers é mais direta na Vercel.

## Pendências para o próximo agente

1. Escrever as aulas dos três JSON vazios (ou decidir publicar menos dias).
2. Rodar `npm test`, `npm run build`, E2E e axe após o conteúdo.
3. Fazer commit em branch e abrir PR; só publicar após autorização e verificação da URL.
4. Se for publicar, conferir headers reais na URL final (CSP relatada != aplicada) e rodar smoke mobile/desktop.
