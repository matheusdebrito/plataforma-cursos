# Validação e critérios de aceite

## 1. Disciplina de testes
Executar em ambiente local de teste, nunca usar `DATA_DIR` real. Criar diretórios temporários isolados, aplicar migrações reais e chamar rotas HTTP por Fastify inject e navegador real para E2E. Não substituir SQLite por mocks nos fluxos de persistência. Fixtures próprias pequenas de capa/vídeo/PDF, sem baixar mídia de terceiros. Testar falhas determinísticas sem simular aprovação. Cobrir regras de domínio com testes unitários somente onde trazem valor; integração para transações, API e mídia; E2E para fluxos críticos. Testes devem falhar se o comportamento for removido.

Comandos: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`; a partir de P2 `npm run test:e2e`. Testar também `npm run dev` e `npm run start` com smoke test real. Registrar comando, código de saída, resultado/quantidade quando disponível e limitações. Não relatar resultado do build anterior após mudar código sem rodá-lo novamente. Não desabilitar checks, usar `any` para calar erro, reduzir assertions ou esconder falhas.

## 2. Critérios por requisito
| ID | Evidência esperada | Nível | Fase |
|---|---|---|---|
| CA-01 / RF-01/02 | POST curso válido cria 1 curso + 1 módulo; erro não cria registro parcial; título vazio rejeitado; edição persiste após restart | Integração | P1 |
| CA-02 / RF-04/05 | Lista busca/filtra; arquivamento reversível; lixeira oculta curso das listas normais e preserva filhos; restaurar recupera | Integração + UI | P1 |
| CA-03 / RF-06 | Duplicidade de categoria normalizada rejeitada; excluir em uso desvincula sem excluir curso | Integração | P1 |
| CA-04 / RF-02/03/08 | Ordem persistida; permutação inválida/ID de outro pai rejeitado; movimento entre módulos válido; último módulo não excluído; excluir aula/módulo limpa dependentes com confirmação na UI | Integração + UI | P1 |
| CA-05 / RF-07 | Upload válido produz metadados e bytes recuperáveis; tipo forjado, arquivo vazio, limite excedido, nome malicioso e abort não escapam do diretório; temporários limpos | Integração | P1 |
| CA-06 / RF-07 | GET completo/HEAD, ranges inicial, aberto e suffix; 206 com bytes corretos; 416 intervalo impossível; mídia inexistente não retorna HTML | Integração | P1 |
| CA-07 / RF-07 | URL HTTPS válida persistida sem requisição do servidor a terceiros; URL inválida/credenciais recusadas; vídeo substituído não elimina mídia referenciada | Integração | P1 |
| CA-08 / RF-09/10/11 | Dashboard sem dados exibe CTA; biblioteca com busca/filtro; detalhes com módulos corretos; curso arquivado/lixeira não incluído; estados de erro e not found | Integração + E2E | P2 |
| CA-09 / RF-12/13 | Abrir vídeo de fixture, avançar para posição válida, pausar, recarregar e retomar com tolerância documentada (ex. 2s); erro de vídeo não apaga progresso | E2E | P2 |
| CA-10 / RF-13/14 | Salvar posição não altera conclusão; marcar/desmarcar idempotente; ended conclui; rever não desmarca; posição negativa/NaN/infinita inválida; curso vazio 0%; concluir todas = 100% | Integração + E2E | P2 |
| CA-11 / RF-14/15 | Adicionar/excluir aula recalcula total; currículo ordenado atravessa módulos; continuar escolhe aula correta; removida não é retomada; ações anterior/próxima nos limites | Integração + E2E | P2 |
| CA-12 / RF-16 | Nota com/sem timestamp persiste; edição/exclusão; abrir timestamp busca posição; aula sem vídeo recebe estado útil | Integração + E2E | P3 |
| CA-13 / RF-17/18/19 | Favorito idempotente; histórico não duplica por re-render; indicadores calculados com datas de conclusão; curso excluído/arquivado não aparece | Integração + E2E | P3 |
| CA-14 / RF-20 | PDF permitido/download seguro; tipo inválido recusado; link externo HTTPS; vínculo à aula; material não fica disponível por rota de estudo de curso removido | Integração + E2E | P3 |
| CA-15 / RF-21 | Preferências persistem após recarregar; tema claro e escuro acessíveis; velocidade e autoplay respeitam valores válidos | Integração + E2E | P4 |
| CA-16 / RF-22 | Apagar definitivamente exige curso na lixeira; exclusão em transação; arquivo compartilhado preservado; restauração anterior à exclusão recupera conteúdo | Integração + E2E | P4 |
| CA-17 / RF-23 | Backup offline e restore em diretório de teste preservam DB, progresso, notas e bytes das mídias; integrity_check ok; procedimento não sobrescreve diretório real | Teste de operação | P4 |
| CA-18 / RF-24 | Sem overflow horizontal em viewports alvo; navegação por teclado, labels, diálogos e foco; player e currículo acessíveis; erros de API visíveis | E2E + inspeção | P1–P4 |
| CA-19 / segurança | Bind padrão loopback, Host/Origin não permitidos recusados, SQL injection neutralizada por parâmetros, traversal/HTML arbitrário recusados, dados e segredos fora do Git; não usar CORS permissivo | Integração + revisão | P0–P4 |
| CA-20 / RF-25 (se feito) | Duplicação copia estrutura sem histórico/progresso/favoritos; exclusão da cópia não elimina arquivos da original | Integração | P4 |

## 3. Roteiro E2E mínimo (P2)
1. Usar app de teste limpo; abrir Gerenciar cursos e criar categoria Tecnologia.
2. Criar curso, confirmar redirecionamento ao currículo e módulo inicial. Adicionar segundo módulo, criar duas aulas com vídeo fixture e uma sem vídeo, reordenar e mover uma aula. Editar título e capa; atualizar página e verificar conteúdo.
3. Abrir biblioteca/detalhes, iniciar primeira aula; reproduzir fixture com codec suportado pelo navegador de teste (ex. WebM). Alterar posição e pausar; verificar persistência e retomar após refresh. Navegar para próxima e voltar. Marcar/desmarcar e terminar vídeo naturalmente quando fixture permitir. Confirmar progresso real em dashboard e detalhes.
4. Testar busca, filtro, estados vazios, aula pendente e rota inválida. Arquivar curso; verificar ausência nos estudos e retorno após desarquivar. Mover para lixeira, confirmar ausência e restaurar. Validar dados após restauração.
5. Em mobile abrir menu, lista, formulário, currículo e player. Confirmar ações acessíveis e sem overflow. Capturar screenshots. Testar teclado e diálogos.
6. Introduzir falha controlada em teste (ex.: upload inválido e erro de requisição), verificar mensagem e retry. Não danificar dados reais.

## 4. Revisão de segurança e integridade (todo gate)
Inspecionar validações do servidor, queries, operações de mídia, ordenação transacional, controle de estado arquivado/excluído, fronteiras de origem, respostas de erro, arquivos ignorados, dependências e novos segredos. Testar updates concorrentes relevantes: reordenação e save de posição/conclusão não podem apagar conclusão; exclusão em andamento deve falhar de forma controlada se ID sumir. Testar autenticação somente se futuramente implementada, não declarar proteção remota existente.

## 5. Revisão visual (todo gate com UI)
Comparar `LAYOUT.md` com telas reais e estados reais. Validar 375x812, 768x1024, 1024x768 e 1440x900; títulos longos, campos vazios/invalidos, erro, loading, zoom e foco. Capturar screenshots do dashboard, biblioteca, detalhes, player, gerência e formulários quando disponíveis. Teste automatizado de overflow/rotas complementa inspeção visual, não a substitui. Registrar inspeção visual como pendente se ferramenta não estiver disponível. Usar contraste AA para texto normal e indicadores relevantes.

## 6. Relatório de gate
Em `PROGRESSO.md`, registrar:
- fase/tarefas e requisitos efetivamente entregues;
- comandos executados com status e resultados reais;
- regressões, riscos, achados e correções;
- checagens manuais ou não executadas (com motivo);
- alterações de arquitetura/layout e justificativa;
- próxima tarefa exata ou blocker;
- veredito `APROVADO`, `BLOQUEADO` ou `PENDENTE DE VERIFICAÇÃO`.

Uma fase só é APROVADA após todos os checks obrigatórios executados com sucesso e critérios aplicáveis atendidos. Não declarar release pronta com gate pendente. Se ambiente não permite rodar Playwright ou inspeção visual, registrar a lacuna e fornecer o comando para o usuário executar; não fabricar evidências.
