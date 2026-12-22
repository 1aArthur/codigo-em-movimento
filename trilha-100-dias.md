# Rota de 100 dias — Do runtime ao produto operável

**Para quem:** quem quer sair dos fundamentos e construir um produto web full-stack com qualidade profissional.  
**Ritmo sugerido:** 75–120 min por dia, mais um pequeno diário técnico.  
**Projeto integrador:** **Farol**, planejador de aprendizagem que começa local no navegador e evolui para uma aplicação tipada, com API, banco, testes e operação.

Os dias 1–30 cobrem todos os fundamentos da rota curta, com mais repetição deliberada e espaço para consolidar. Os dias 31–90 aprofundam a linguagem, ampliam a plataforma e preparam o produto. Os dias 91–100 são um capstone: o aluno escolhe um recorte, entrega, mede e apresenta.

A stack avançada tem uma trilha sugerida para evitar excesso de escolhas: **TypeScript em modo estrito, Vite no cliente, Node.js com Fastify na API, PostgreSQL para dados, `node:test`/Vitest para testes e Playwright para os fluxos de navegador**. Use versões atuais e documente as decisões; a rota não depende de um fornecedor específico de hospedagem.

## Bloco 1 — O produto aparece primeiro (dias 1–10)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 1 | Escolha do problema, ambiente e primeira execução | Defina uma tarefa pequena para o Farol; rode o primeiro script no console e em Node, e anote como repetir. |
| 2 | HTML semântico, variáveis e primeira interação | Monte o cabeçalho do app, mostre uma saudação calculada e conecte um botão a uma ação. |
| 3 | DOM e leitura da interface | Selecione elementos, leia uma meta e desenhe o primeiro cartão de sessão. |
| 4 | Dados de exemplo e renderização | Represente três sessões como objetos em uma coleção e renderize cartões a partir dos dados. |
| 5 | Formulários, eventos e depuração | Adicione uma sessão por teclado e mouse; diagnostique um erro e mostre uma confirmação. |
| 6 | Tipos, valores e conversões | Valide minutos, rótulos e estados; compare `null`, `undefined` e texto vazio. |
| 7 | Operadores, condições e decisões | Classifique uma sessão como planejada, em andamento ou concluída; inclua casos-limite. |
| 8 | Arrays, laços e busca | Gere o histórico semanal, encontre uma sessão e remova uma entrada sem perder a ordem. |
| 9 | Funções, parâmetros e retorno | Extraia validação e cálculo de progresso para funções com resultados previsíveis. |
| 10 | Transformações com `filter`, `map` e `reduce` | Gere filtros e um resumo a partir das sessões. **Checkpoint:** Farol já responde a uma tarefa real. |

## Bloco 2 — Regras que sustentam a experiência (dias 11–20)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 11 | Objetos, referências e atualização segura | Modele tema, tarefa e sessão; atualize um item sem alterar registros vizinhos por acidente. |
| 12 | `Set` e `Map` para regras reais | Bloqueie temas duplicados com `Set` e crie um índice de sessões por identificador com `Map`. |
| 13 | Desestruturação, rest e spread | Aplique padrões e produza cópias seguras sem mutar o estado original. |
| 14 | Escopo, closures e callbacks | Construa um filtro configurável que guarda sua opção e teste instâncias independentes. |
| 15 | Protótipos, classes e composição | Compare classe e objeto simples para uma sessão; escolha a alternativa mais clara. |
| 16 | JSON, validação e recuperação de erro | Importe dados, rejeite conteúdo malformado e mantenha a interface utilizável. |
| 17 | Módulos ES e fronteiras do código | Separe domínio, armazenamento e apresentação sem prender a regra ao DOM. |
| 18 | Texto, regex e feedback de formulário | Valide rótulos com critérios explícitos e associe mensagens aos campos. |
| 19 | Datas e internacionalização com `Intl` | Formate sessões e durações para leitura local, sem montar datas manualmente. |
| 20 | Estado, foco e acessibilidade | Centralize o estado necessário e conclua o fluxo principal sem mouse. **Checkpoint:** experiência utilizável e previsível. |

## Bloco 3 — Lembrar, conectar e publicar (dias 21–30)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 21 | Estado persistente e `localStorage` | Salve sessões, recarregue o Farol e recupere-se de dados locais inválidos com uma mensagem clara. |
| 22 | Promises, `fetch` e HTTP | Busque uma sugestão externa opcional e diferencie falha HTTP de falha de conexão. |
| 23 | `async`/`await`, cancelamento e feedback | Mostre carregando, sucesso, erro e tentar novamente; não deixe resposta antiga sobrescrever busca nova. |
| 24 | Erros de domínio e fronteiras de confiança | Trate ações inválidas e dados incompletos; renderize conteúdo do usuário como texto seguro. |
| 25 | Integração resiliente | Una formulário, regras, armazenamento e rede; mantenha o Farol funcional sem conexão. **Checkpoint:** demo local ponta a ponta. |
| 26 | Testes unitários | Cubra validação, cálculo de progresso e transformações com casos vazios e inválidos. |
| 27 | Testes de integração e regressão | Verifique adicionar → concluir → filtrar → recarregar com rede simulada. |
| 28 | Segurança, acessibilidade e desempenho | Revise XSS, teclado e renderização; corrija primeiro o problema de maior impacto. |
| 29 | Documentação e publicação | Explique objetivo, execução, testes e limitações; publique uma versão estática. |
| 30 | Demo, retrospectiva e próximo ciclo | Apresente o Farol e planeje melhorias. **Checkpoint:** versão publicada, reprodutível e explicada. |

## Bloco 4 — JavaScript por dentro e TypeScript (dias 31–40)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 31 | Call stack, heap, referência e coleta de lixo | Desenhe o ciclo de vida de um objeto de sessão e encontre uma retenção evitável. |
| 32 | `this`, `bind`, `call` e `apply` em contexto | Corrija um callback cujo contexto mudou e explique a causa, não só o remendo. |
| 33 | Closures, ciclo de vida e captura de estado | Compare closure, módulo e objeto para guardar preferências sem variável global. |
| 34 | Recursão, limites e pilha de chamadas | Percorra uma árvore de tópicos com caso-base explícito e limite defensivo. |
| 35 | Iteradores, generators e `Symbol` | Crie um iterador paginado de sessões e consuma-o sem materializar tudo na memória. |
| 36 | Event loop, tarefas e microtasks | Preveja a ordem de saída de exemplos e confirme no runtime. |
| 37 | Combinadores de Promise e concorrência | Use `all`, `allSettled` e `race` em chamadas independentes e escolha a semântica certa. |
| 38 | Streams, `AbortController` e cancelamento | Faça leitura ou importação cancelável e libere recursos quando o usuário sai do fluxo. |
| 39 | Expressões regulares, parsers e fronteiras de validação | Substitua validação improvisada por regras explícitas e casos de borda. |
| 40 | Módulos, npm, semver e dependências | Documente a toolchain, justifique cada dependência e produza um build reprodutível. **Checkpoint:** linguagem aprofundada. |

## Bloco 5 — TypeScript e contratos (dias 41–50)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 41 | Configuração TypeScript e modo estrito | Ative `strict` e converta uma regra de domínio sem esconder erros com `any`. |
| 42 | Inferência, aliases, interfaces e tipos literais | Descreva recursos, sessões e categorias com tipos que refletem o domínio. |
| 43 | Unions, intersections e estados discriminados | Modele carregamento/sucesso/erro como estados que impedem combinações inválidas. |
| 44 | Narrowing, `unknown` e type guards | Valide um payload desconhecido na fronteira antes de usá-lo. |
| 45 | Tipos de função, overloads e contratos | Especifique a API de filtros e elimine assinaturas ambíguas. |
| 46 | Genéricos com restrições úteis | Crie um repositório genérico pequeno sem abstrair antes da necessidade. |
| 47 | Utility, mapped e conditional types | Gere tipos de atualização parcial e somente-leitura com limites claros. |
| 48 | `Result`, `never` e erros tipados | Diferencie falha esperada de exceção inesperada no domínio. |
| 49 | Validação em runtime com schema | Combine tipos estáticos e validação runtime para dados de rede/local. |
| 50 | Migração JavaScript → TypeScript | Migre módulo por módulo e confirme comportamento com a suíte existente. **Checkpoint:** Farol tipado sem regressão. |

## Bloco 6 — Testes e arquitetura de frontend (dias 51–60)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 51 | Estratégia de testes e pirâmide | Escolha quais riscos cobrir com teste unitário, integração e navegador. |
| 52 | Mocks, fakes, spies e dependências controláveis | Isole relógio e rede sem transformar cada teste numa simulação do sistema inteiro. |
| 53 | Testes baseados em propriedades | Gere entradas variadas para filtros e ordenação e encontre invariantes. |
| 54 | Integração de módulos e contratos internos | Teste uma ação de domínio através de sua fronteira sem mocks desnecessários. |
| 55 | Testes de DOM orientados a comportamento | Verifique o que a pessoa vê e usa, não a estrutura interna de cada função. |
| 56 | Playwright e fluxos end-to-end | Automatize criação, conclusão, persistência e recuperação de um plano. |
| 57 | Acessibilidade e regressão visual | Combine teclado, verificações automatizadas e comparação visual com revisão humana. |
| 58 | Cobertura útil, fixtures e testes estáveis | Remova dependência de ordem e dados compartilhados; meça lacunas de risco. |
| 59 | Componentes, estado e rotas | Estruture a SPA sem misturar domínio, navegação e efeitos de rede. |
| 60 | ADRs e revisão arquitetural | Registre duas decisões com contexto, alternativa rejeitada e custo futuro. **Checkpoint:** arquitetura front-end testada. |

## Bloco 7 — Plataforma web, performance e segurança (dias 61–70)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 61 | Bundler, Vite e divisão de código | Separe entrada e rotas; compare artefato de desenvolvimento com o build final. |
| 62 | Web Components e fronteiras de UI | Construa um componente customizado isolado e avalie seu custo de integração. |
| 63 | URL, History API e navegação progressiva | Reflita filtros na URL e mantenha comportamento previsível ao voltar/avançar. |
| 64 | Formulários avançados e upload seguro | Valide tipo, tamanho e estado antes de aceitar arquivo de importação. |
| 65 | Service workers, cache e funcionamento offline | Faça cache de recursos estáticos e explique atualização/expiração sem armazenar dados sensíveis. |
| 66 | Web Workers e trabalho intensivo | Mova uma análise de histórico para worker e compare fluidez antes/depois. |
| 67 | Core Web Vitals e profiling | Meça baseline real, localize gargalo e implemente uma melhoria mensurável. |
| 68 | Cache HTTP, prefetch e lazy loading | Reduza carregamento inicial sem atrasar o caminho principal. |
| 69 | Privacidade, minimização e telemetria | Defina quais eventos são necessários, o que não coletar e como respeitar escolha do usuário. |
| 70 | XSS, CSRF, CORS, CSP e modelo de ameaça | Escreva um threat model do navegador e aplique controles compatíveis com o cenário. **Checkpoint:** Farol front-end endurecido. |

## Bloco 8 — Node.js, API e persistência (dias 71–80)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 71 | Runtime Node, configuração e logs | Crie um serviço mínimo com configuração validada por ambiente e sem segredos no cliente. |
| 72 | Fastify, rotas e ciclo HTTP | Exponha rotas de saúde e de recursos com respostas/status coerentes. |
| 73 | REST, paginação e formato de erro | Desenhe contrato de listagem e detalhe com paginação e erros previsíveis. |
| 74 | Schemas de entrada/saída e validação | Valide parâmetros e corpo na borda; rejeite dados inválidos antes da regra de negócio. |
| 75 | PostgreSQL, modelo relacional e constraints | Modele usuário, recurso e sessão com chaves, restrições e índices justificados. |
| 76 | Migrações, transações e consultas | Implemente criação e atualização atômicas e documente plano de reversão. |
| 77 | Autenticação, sessões e cookies seguros | Adicione login de demonstração com sessão protegida e hashing por biblioteca estabelecida. |
| 78 | Autorização por propriedade do dado | Garanta que cada operação só acesse recursos pertencentes à conta autenticada. |
| 79 | Rate limiting, segredos e defesa de API | Limite abuso, remova segredos do versionamento e teste respostas de recusa. |
| 80 | OpenAPI e testes de integração de API | Gere documentação de contrato e valide endpoints contra banco de teste isolado. **Checkpoint:** Farol full-stack local. |

## Bloco 9 — Sistemas confiáveis e operação (dias 81–90)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 81 | Cliente tipado e sincronização frontend/API | Conecte a UI e represente loading, erro e sucesso sem duplicar a regra do servidor. |
| 82 | Paginação, busca e filtros no servidor | Faça a consulta trabalhar com volume maior e valide limites dos parâmetros. |
| 83 | Atualização otimista e reconciliação | Atualize a interface rapidamente e reverta com mensagem útil quando o servidor falhar. |
| 84 | Idempotência, concorrência e conflitos | Evite duplicidade em reenvios e trate edição concorrente de uma sessão. |
| 85 | Jobs, filas e retries com limite | Gere resumo semanal em segundo plano com deduplicação e visibilidade de falha. |
| 86 | Cache, invalidação e consistência | Cacheie uma consulta útil e teste que atualização invalida o dado correto. |
| 87 | SSE/WebSocket e autorização de eventos | Envie atualização em tempo real apenas para o escopo autorizado. |
| 88 | Logs estruturados, métricas e traces | Correlacione uma requisição sem registrar conteúdo privado do usuário. |
| 89 | Docker, Compose e supply chain | Suba app e banco localmente; revise imagens, permissões e dependências. |
| 90 | CI/CD, health checks, backup e rollback | Automatize testes e execute um exercício de falha/restauração em staging. **Checkpoint:** produto operável. |

## Bloco 10 — Capstone Farol (dias 91–100)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 91 | Recorte de produto, usuários e critérios | Escolha uma dor pequena, escreva história de usuário, métrica e limite de escopo. |
| 92 | Arquitetura, ameaças e plano de entrega | Desenhe componentes/dados, registre um ADR e ordene riscos por impacto. |
| 93 | Modelo de dados e cenário reproduzível | Prepare migração, dados fictícios e comando único para levantar o ambiente. |
| 94 | Núcleo de domínio e API do capstone | Implemente o fluxo principal com validação, autorização e erros definidos. |
| 95 | Interface acessível e jornada completa | Construa a jornada do usuário com estados vazios, carregamento, falha e sucesso. |
| 96 | Integração e testes de risco alto | Cubra regra, endpoint e jornada end-to-end; rode os testes sem serviço real externo. |
| 97 | Hardening, acessibilidade e performance | Corrija achados prioritários e publique evidência de validação antes/depois. |
| 98 | Observabilidade, operação e documentação | Entregue dashboard mínimo, runbook, README e instruções de recuperação. |
| 99 | Release candidate e teste de aceitação | Faça uma demo ensaiada, obtenha feedback de uma pessoa e feche os defeitos críticos. |
| 100 | Lançamento e retrospectiva | Publique a versão, apresente decisões e resultados, registre dívida técnica e roadmap. **Entrega:** Farol demonstrável e transferível. |

## Dicas para chegar ao Dia 100

- Uma entrega pequena e concluída vale mais que cinco tópicos vistos sem prática.
- Quando uma tarefa crescer, corte escopo antes de cortar testes ou acessibilidade.
- Use dados fictícios no portfólio; nunca coloque tokens ou senhas no repositório ou no bundle do navegador.
- Meça antes de otimizar. Escreva a hipótese e compare o resultado.
- Ao travar, reduza o problema a um exemplo mínimo, consulte a mensagem de erro e registre o que tentou.
- A cada dez dias, faça uma demonstração e revise se o produto continua útil; o curso é uma ferramenta para construir, não uma lista para marcar.
