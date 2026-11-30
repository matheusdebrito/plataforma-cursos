# Roadmap de implementação

Cada item é uma tarefa rastreável. Prioridade: primeira fatia vertical real, depois experiência de estudo. Não implementar todas as telas estáticas antes de integrar dados. Atualizar `PROGRESSO.md` com IDs, evidências, pendências. Os gates gerais são descritos em VALIDACAO.md. P0, P1 e P2 são a entrega mínima; P3 e P4 são evolução prevista. Não simular um recurso posterior para preencher o layout.

## P0 — Fundação
- [ ] T00.1 Inspecionar workspace, preparar projeto npm e Node compatível, TS estrito, Vite/React, Tailwind/shadcn e Fastify; estabelecer lockfile, lint, build e scripts portáveis.
- [ ] T00.2 Criar `createApp`, config validada, health, binding local, Host/Origin, erros, migrações SQLite, diretórios de dados e logs seguros. Gitignore, `.env.example`, README inicial.
- [ ] T00.3 Shell visual, tokens, router, componentes básicos de estados, primeiros testes reais (health, migração, isolamento local). `/` redireciona ao gerenciamento quando ele existir; antes disso shell mínimo sem links falsos.

Gate P0: aplicação inicia localmente, endpoint health responde, UI e API na mesma origem em produção, migrations funcionam em DB vazio, typecheck/lint/test/build aprovados; nenhum dado pessoal ou secret no repo. Documentar comandos e versões reais.

## P1 — Administração e biblioteca de conteúdo
- [ ] T01.1 Categorias e cursos: migrations/repos/services/routes, testes de integração; telas de lista, formulário, busca, categoria, arquivo/lixeira/restaurar. Criação de módulo inicial na mesma transação. RF-01/02/04/05/06.
- [ ] T01.2 Módulos e aulas: CRUD, ordenação, movimento, invariantes e testes; editor de currículo e formulários conectados. RF-02/03/08.
- [ ] T01.3 Mídia: upload streaming, validação, armazenamento e download/Range, testes de segurança e limpeza. Capa e fonte de vídeo com edição e estados. RF-07.
- [ ] T01.4 Revisar fluxo administrativo real, lixeira, arquivamento, ordem, acessibilidade/responsividade, atualizar README. Corrigir falhas de P1 antes de seguir.

Gate P1: criar categoria/curso/módulos/aulas, editar, reordenar, mover, enviar capa/vídeo, excluir/restaurar curso, recarregar app e confirmar persistência. Testar limites e erros; curso na lixeira não acessível para estudo. Rodar todos checks P0 + integração real. Checklist de UI P1 e evidências registradas.

## P2 — Ambiente de estudos (MVP completo)
- [ ] T02.1 Modelo de progresso e serviços de consulta, cálculo de conclusão e testes de mudanças de currículo. RF-13/14/15.
- [ ] T02.2 Biblioteca e detalhes com filtros, cards e navegação real. RF-10/11.
- [ ] T02.3 Player, currículo lateral, navegação, restore de posição, autosave, completion, erros de vídeo, aula pendente. RF-12/13/15.
- [ ] T02.4 Dashboard, retomar, listas e indicadores calculados. RF-09.
- [ ] T02.5 Adicionar Playwright, rodar cenários reais de administração e estudo, capturar screenshots de desktop/mobile, revisar falhas e regressões. Atualizar documentação de uso local e criar release checklist MVP.

Gate P2: fluxo completo cadastro -> vídeo -> estudar -> pausar -> recarregar -> retomar -> concluir -> avançar -> progresso correto; edição/reordenação/exclusão altera progresso como previsto; filtros e estados de erro; integração e E2E com fixtures, typecheck/lint/build aprovados. Não declarar release validada se o navegador não rodou. O usuário pode usar o MVP após este gate.

## P3 — Produtividade de estudos
- [ ] T03.1 Anotações e timestamp no player, tela central, busca e persistência. RF-16.
- [ ] T03.2 Favoritos de curso/aula, histórico e telas correspondentes. RF-17/18.
- [ ] T03.3 Meu progresso e evolução com dados reais, sem confundir posição com tempo assistido. RF-19.
- [ ] T03.4 Materiais por aula, upload PDF seguro, links, biblioteca. RF-20.
- [ ] T03.5 Revisão integrada de arquivo/lixeira, navegação, segurança de materiais e regressões do MVP; documentação.

Gate P3: criar/editar/excluir nota, clicar timestamp, favoritar, acessar histórico, baixar PDF, filtros, ocultação de conteúdo arquivado/removido. Todas as verificações P2 mais regressões dos novos fluxos.

## P4 — Refinamento e recuperação
- [ ] T04.1 Preferências, tema claro/escuro, velocidade/autoplay e persistência. RF-21.
- [ ] T04.2 Exclusão permanente segura e tratamento de mídias órfãs sem excluir arquivos referenciados. RF-22.
- [ ] T04.3 Procedimento offline de backup e restauração; testar cópia/restore com dados e mídia de fixture. RF-23.
- [ ] T04.4 Revisar usabilidade, layout, acessibilidade, segurança e desempenho básico; arrastar/soltar e duplicar curso somente se couber sem prejudicar o escopo principal. RF-24/25.
- [ ] T04.5 Rodar regressão completa, revisar código e relatório de entrega com limitações reais, README completo e comandos reproduzíveis.

Gate P4: preferência persiste, restauração testada sem destruir dados reais, exclusão definitiva não remove mídia compartilhada, todos checks executados ou bloqueios explicitados. Aplicação permanece local. Autenticação e implantação remota, se desejadas, constituem novo escopo sujeito a aprovação.

## Regras de transição
- Gates são obrigatórios antes de avançar; registrar fase como bloqueada se falhar. Não acumular testes para o final do projeto.
- Pequenas correções necessárias às tarefas autorizadas não exigem nova confirmação. Mudanças de escopo, acesso externo, dependência paga, limpeza de dados, push/deploy exigem autorização.
- Não executar todas as tarefas em paralelo. Em sessão limitada, terminar a tarefa atual, salvar progresso e retomar pela próxima tarefa pendente. Commits locais pequenos são permitidos se o usuário optar por Git; não incluir alterações alheias nem realizar push.
