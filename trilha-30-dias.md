# Rota de 30 dias — Do primeiro clique ao Farol no ar

**Para quem:** iniciante, sem pré-requisito de programação.  
**Ritmo sugerido:** 60–90 min por dia.  
**Resultado:** uma aplicação de navegador chamada **Farol**, documentada e pronta para publicar.

## A organização é produto-first

Você não espera três semanas para ver uma página. Primeiro cria uma experiência mínima e clicável; depois aprende os conceitos de linguagem de que aquela experiência precisa. Os fundamentos aparecem dentro de um produto real, não como uma fila de capítulos isolados.

Cada dia termina com uma entrega verificável. Guarde o resultado em um repositório próprio e faça um commit ao fechar um incremento.

## Ciclo 1 — Fazer aparecer e responder (dias 1–5)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 1 | Problema, ambiente e primeira execução | Defina uma tarefa pequena que o Farol resolverá, abra o console e rode o primeiro script no navegador e em Node; deixe uma instrução para repetir. |
| 2 | Página semântica, variáveis e primeira interação | Monte o cabeçalho do Farol, mostre uma saudação calculada e ligue um botão a uma ação simples. |
| 3 | DOM e leitura da interface | Selecione elementos, leia o texto de uma meta e renderize um cartão de sessão. |
| 4 | Dados de exemplo e renderização | Represente três sessões com objetos em um array e desenhe os cartões a partir desses dados. |
| 5 | Formulário e eventos | Adicione uma sessão com teclado e mouse; use `preventDefault` e mostre uma confirmação visível. **Checkpoint:** a página já faz algo útil. |

## Ciclo 2 — Dar regras ao Farol (dias 6–10)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 6 | Tipos, valores e conversões | Valide minutos, rótulos e estados; diferencie `null`, `undefined` e texto vazio com exemplos do formulário. |
| 7 | Operadores, condições e decisões | Classifique uma sessão como planejada, em andamento ou concluída; inclua casos-limite e use igualdade estrita. |
| 8 | Coleções, laços e busca | Gere o histórico semanal, encontre uma sessão e remova uma entrada sem perder a ordem. |
| 9 | Funções, parâmetros e retorno | Extraia cálculo de progresso e validação para funções independentes; mostre resultado previsível na interface. |
| 10 | Transformações de coleção | Use `filter`, `map` e `reduce` para criar filtros e um resumo semanal. **Checkpoint:** relatório derivado dos dados, sem números escritos à mão. |

## Ciclo 3 — Modelar sem se enrolar (dias 11–15)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 11 | Objetos, referências e atualização | Modele tema, tarefa e sessão; atualize uma tarefa sem alterar registros vizinhos por acidente. |
| 12 | `Set` e `Map` para regras concretas | Bloqueie temas duplicados com `Set` e crie um índice de sessões por identificador com `Map`. |
| 13 | Desestruturação, rest e spread | Aplique opções padrão e crie cópias seguras de configurações sem mutar o estado original. |
| 14 | Escopo, closures e callbacks | Faça um filtro configurável que lembre sua opção e teste duas instâncias independentes. |
| 15 | Protótipos, classes e composição | Compare uma classe de sessão com objetos simples; mantenha a opção mais clara e registre o motivo. **Checkpoint:** modelo explicado em linguagem comum. |

## Ciclo 4 — Lembrar, validar e organizar (dias 16–20)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 16 | JSON, Web Storage e recuperação de erro | Salve o plano no `localStorage`, recarregue a página e trate JSON inválido sem deixar a tela quebrada. |
| 17 | Módulos ES e fronteiras do código | Separe domínio, armazenamento e interface em módulos; evite lógica de negócio presa ao DOM. |
| 18 | Validação de texto, regex e feedback | Valide rótulos com critérios explícitos e associe a mensagem de erro ao campo correspondente. |
| 19 | Datas e `Intl` | Registre sessões e formate datas/durações de modo legível, sem montar datas localizadas manualmente. |
| 20 | Estado, foco e acessibilidade | Centralize o estado necessário e garanta que o fluxo principal funcione por teclado, com rótulos e foco visível. **Checkpoint:** Farol utilizável sem mouse. |

## Ciclo 5 — Conectar sem depender da sorte (dias 21–25)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 21 | Promises e trabalho assíncrono | Simule uma busca com demora e represente o estado antes e depois da resposta. |
| 22 | `fetch`, HTTP e JSON remoto | Busque uma sugestão opcional de estudo; diferencie falha HTTP de falha de conexão. |
| 23 | `async`/`await`, cancelamento e estados de UI | Mostre carregando, sucesso, erro e tentar novamente; impeça que uma resposta antiga sobrescreva a busca mais recente. |
| 24 | Erros de domínio e fronteiras de confiança | Trate dados incompletos e ações inválidas; mantenha o conteúdo do usuário como texto seguro na página. |
| 25 | Integração resiliente | Una formulário, regras, armazenamento e rede; mantenha o Farol funcional mesmo sem conexão. **Checkpoint:** demo local de ponta a ponta. |

## Ciclo 6 — Provar e colocar no ar (dias 26–30)

| Dia | Foco | Missão / artefato |
|---:|---|---|
| 26 | Testes unitários | Use `node:test` para cobrir validação, cálculo de progresso e transformação de dados; inclua entradas vazias e inválidas. |
| 27 | Testes de integração e regressão | Verifique adicionar → concluir → filtrar → recarregar; simule a API para o teste não depender de rede real. |
| 28 | Segurança, acessibilidade e desempenho | Revise XSS e uso seguro do DOM; teste teclado e reduza trabalho repetido ao renderizar listas. |
| 29 | Documentação e publicação | Explique objetivo, execução, testes e limitações no README; publique uma versão estática e valide o link. |
| 30 | Demo, retrospectiva e próximo ciclo | Apresente o Farol em três minutos, mostre testes e acessibilidade básica, e planeje três melhorias. **Entrega final:** aplicação demonstrável, README e decisões. |

## Critérios para considerar a rota concluída

- É possível criar, concluir, filtrar e remover sessões ou tarefas.
- O resumo de progresso é calculado a partir dos dados.
- O estado persiste após recarregar e dados inválidos são tratados com segurança.
- A integração de rede é opcional e tem estados de carregamento e erro.
- O fluxo principal tem testes; formulários têm rótulos e feedback compreensível.
- O repositório explica como executar, testar e ver o projeto.

## Próximo passo

Para levar o Farol a uma API, banco de dados, autenticação, testes de navegador e operação, continue em **[Rota de 100 dias](trilha-100-dias.md)**.
