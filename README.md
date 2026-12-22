# Código em Movimento

## JavaScript: duas rotas, um projeto que cresce com você

Um currículo autoral e prático para sair do primeiro `console.log` e chegar a aplicações que podem ser demonstradas, testadas e evoluídas. Cada encontro termina com código funcionando, uma decisão explicada e uma pequena entrega.

### Escolha sua rota

- **[Rota de 30 dias](trilha-30-dias.md):** ritmo intenso para aprender o essencial e publicar uma aplicação de navegador enxuta.
- **[Rota de 100 dias](trilha-100-dias.md):** inclui a base da rota curta, pratica os conceitos com mais profundidade e avança para TypeScript, testes, segurança, backend e operação de produto.
- **[Abrir o painel interativo](index.html):** marque missões concluídas, acompanhe dias estudados e consulte dicas.

As rotas são independentes: escolha a de 30 dias para uma primeira imersão; escolha a de 100 dias para formar repertório de desenvolvimento e construir um projeto full-stack. Se começar pela curta, os dias 1–30 da longa servem como revisão com prática adicional.

## Organização própria: construa antes de catalogar

A jornada começa com uma página que já responde ao clique. Em seguida, as regras da linguagem aparecem quando o projeto precisa delas; depois entram persistência, rede, testes e publicação. Essa ordem por ciclos de produto é diferente de percorrer primeiro um catálogo de assuntos e deixar a aplicação para o final.

## O projeto que conecta tudo: Farol

**Farol** é um planejador de aprendizagem. A pessoa cria temas e pequenas tarefas, registra sessões de estudo e enxerga o próprio progresso. A ideia nasce como aplicação local no navegador e, na rota longa, amadurece para um produto com interface acessível, API, persistência no servidor, testes e operação.

- Na rota de 30 dias: lista de tarefas, filtros, formulários, indicadores, persistência local e estados de carregamento/erro para uma integração externa opcional.
- Na rota de 100 dias: API tipada, banco de dados, autenticação e autorização, testes em camadas, telemetria e implantação.

A rota não exige que se copie um projeto pronto. O objetivo é explicar cada decisão, manter o escopo pequeno e entregar incrementos que funcionam.

## Seu progresso: dias feitos e sequência

O painel mostra **missões concluídas**, **dias de estudo**, **sequência atual** e **recorde** para cada rota. Uma sequência conta dias de calendário consecutivos em que ao menos uma missão foi marcada; concluir vários tópicos na mesma data conta como um dia de sequência. Se você estudou ontem, a sequência continua ativa até o fim de hoje.

O progresso fica salvo no `localStorage` do navegador, sem conta e sem enviar dados para um servidor. Use **Exportar progresso** para guardar um backup JSON ou mover o progresso manualmente para outro navegador; **Importar backup** restaura esse arquivo. Limpar os dados do navegador apaga o progresso salvo ali.

## Dicas de estudo

O painel mostra uma **dica do dia** e uma dica rápida em cada missão. Para aproveitar melhor:

- Antes de programar, escreva qual entrada a função recebe e qual saída espera.
- Quando travar, reduza o problema ao menor exemplo que ainda falha.
- Teste o caminho feliz, uma entrada vazia e um caso inválido.
- Prefira uma função pequena que consegue explicar a uma abstração que ainda não consegue justificar.
- Consulte a documentação; registre o que resolveu sua dúvida em vez de tentar memorizar tudo.
- A cada cinco ou dez dias, faça uma demonstração curta e anote o próximo passo.

### Lembrete rápido

1. Aprenda um conceito.
2. Resolva exercícios.
3. Anote erros e aprendizados.

## Como estudar

Reserve em média **60–90 minutos por dia** na rota curta e **75–120 minutos** na longa. Uma sessão pode seguir este ciclo:

1. **Entenda (10–15 min):** escreva a pergunta que o tópico responde.
2. **Construa (40–70 min):** faça a missão do dia sem colar uma solução pronta.
3. **Verifique (10–20 min):** rode o código, teste um caso normal e um caso-limite.
4. **Registre (5 min):** anote o que aprendeu, o bug mais interessante e a próxima dúvida.

Não conseguiu fechar uma missão? Termine um incremento menor e retome no dia seguinte. O calendário é um ritmo sugerido, não uma corrida.

## Recursos externos recomendados

- **Estudo principal — [RealJS](https://realjs.com/):** tutoriais, cursos, trilhas guiadas, exercícios e quizzes de JavaScript.
- **Prática com jeito de jogo — [CodeWilds](https://codewilds.dev/):** desafios interativos de programação resolvidos e testados no navegador.
- **Aprofundamento interativo — [Boot.dev](https://www.boot.dev/courses/learn-javascript):** curso de JavaScript com prática de objetos, arrays, promises, async/await, módulos e event loop.

## Executar e testar o painel

Não requer instalação de dependências. Na pasta do curso, execute:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000` no navegador. Para rodar os testes da lógica de sequência, use `npm test`. Depois de editar as tabelas dos cursos, regenere os dados da interface com `npm run generate:data`.

O acompanhamento usa armazenamento local do navegador; para usar em outro dispositivo, exporte e importe o arquivo JSON de progresso.

## O que conta como conclusão

- O incremento funciona em uma execução limpa e tem instruções curtas para reproduzi-lo.
- Os dados de entrada são tratados com cuidado; a interface comunica estados vazios, erro e carregamento quando aplicável.
- Decisões importantes têm um teste ou uma explicação no README.
- O código não contém segredos, credenciais ou dados reais de terceiros.
- O projeto final pode ser apresentado em três minutos: problema, solução, escolha técnica e próximo passo.

## Preparação

Use um editor, um navegador moderno, Git e a versão LTS atual do Node.js. A rota curta pode começar no console do navegador; a partir da modularização, execute os exercícios localmente com Node. Não é necessário conhecer JavaScript antes do Dia 1.

## Inspiração e originalidade

O repositório público [Asabeneh/30-Days-Of-JavaScript](https://github.com/Asabeneh/30-Days-Of-JavaScript), indicado como referência, foi consultado apenas para conferir a abrangência geral dos assuntos. Este material tem nome, organização por ciclos de produto, progressão, missões, projeto integrador, dicas e critérios próprios; não reutiliza textos, exercícios, código ou imagens do repositório. A foto decorativa do painel, “multicolored codes”, está publicada no [Unsplash](https://unsplash.com/photos/rWKhlvk-bsM).
