# AGENTS.md — Minha biblioteca de estudos

## Missão
Construir um LMS pessoal utilizável, simples de manter, em português do Brasil. Entregar software funcionando, não apenas documentação, telas estáticas ou uma demonstração. O nome provisório da interface é **Minha Biblioteca**; não é um produto comercial.

## Fontes de verdade
Leia antes de implementar, nesta ordem:
1. `docs/REQUISITOS.md` — comportamentos, escopo e prioridades.
2. `docs/ARQUITETURA.md` — estrutura, dados, API, armazenamento e segurança.
3. `docs/LAYOUT.md` — identidade visual, navegação, wireframes e estados.
4. `docs/ROADMAP.md` — ordem de entrega e gates.
5. `docs/VALIDACAO.md` — critérios de aceite e testes.
6. `docs/PROGRESSO.md` — estado real da execução e próxima tarefa.

Em caso de contradição, preserve requisitos e segurança; registre a divergência antes de escolher a menor solução coerente. Não modifique requisitos, testes ou critérios apenas para declarar sucesso. Os documentos representam uma proposta inicial: decisões novas de produto, mudanças de stack e exposição externa exigem aprovação do usuário.

## Convenções
- TypeScript em modo estrito; React/Vite e Fastify em um repositório; SQLite com migrações SQL versionadas. Use npm e lockfile. Consulte a arquitetura para detalhes.
- Interfaces em pt-BR. Código, identificadores, contratos e commits preferencialmente em inglês. Datas de exibição em pt-BR; timestamps armazenados em UTC.
- UI, lógica de negócio e persistência com responsabilidades claras. Valide no servidor, inclusive quando a interface já valida. Não adicione abstrações sem necessidade.
- Priorize componentes reutilizáveis e tokens de layout. Use dados reais desde a primeira fatia vertical; fixtures somente em testes ou seed de desenvolvimento explicitamente acionada.
- Use versões estáveis e mutuamente compatíveis; fixe o Node compatível no projeto e documente a versão testada. Não invente APIs de bibliotecas.
- Não exponha a aplicação à rede ou internet, não use banco de produção, não leia segredos alheios ao projeto e não faça deploy, push, merge, reset destrutivo ou limpeza de arquivos do usuário sem autorização.
- Nunca registre URLs com tokens, credenciais ou conteúdo pessoal nos logs. Não coloque banco, uploads, backups ou `.env` no Git.

## Processo de execução
1. Inspecione o workspace e o estado do Git antes de escrever. Preserve arquivos e alterações existentes. Se houver aplicação incompatível, pare antes de sobrescrever e documente.
2. Leia os documentos uma vez e mantenha contexto resumido. Releia apenas a seção necessária em cada tarefa.
3. Execute uma tarefa ou pequena fatia vertical de cada vez, com testes correspondentes. Planeje brevemente, implemente, rode os checks, corrija a causa-raiz e revise o diff.
4. Não avance uma fase se seu gate falhar. Tente corrigir falhas reproduzíveis; se houver bloqueio externo ou tentativas sem progresso, registre comando, erro, impacto e próximo passo. Não faça loops de tentativas indiscriminadas.
5. Atualize `docs/PROGRESSO.md` após cada tarefa concluída e antes de encerrar. Não marque testes não executados como aprovados. Não reduza asserts, desative verificações ou simule o resultado para passar.
6. No fim de cada fase, valide o fluxo real de ponta a ponta e faça uma revisão de regressão, segurança, acessibilidade e responsividade. Diferencie testes automatizados de checagens manuais.
7. Se o contexto ou orçamento acabar, encerre em um ponto consistente e registre a próxima ação exata; na próxima sessão, retome pelo progresso. Não reinicie o projeto nem substitua a implementação existente por outra.

## Comandos de qualidade (a criar na fase 0)
- `npm run dev` — ambiente local completo.
- `npm run typecheck` — TypeScript de frontend e backend.
- `npm run lint` — lint do código.
- `npm test` — testes unitários e de integração, não interativos.
- `npm run build` — build de produção.
- `npm run start` — produção local, servindo UI e API na mesma origem.
- `npm run test:e2e` — Playwright contra app e banco de teste isolados.

Os comandos devem existir e retornar erro quando uma verificação falhar. O E2E será adicionado na fase 2. A partir de então, faz parte do gate de cada fase. Documente pré-requisitos e como rodar no Windows e Linux.
