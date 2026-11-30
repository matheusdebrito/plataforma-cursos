# Auditoria técnica — Plataforma de Cursos

**Base:** [main em 0be55e3](https://github.com/matheusdebrito/plataforma-cursos/commit/0be55e3b957633e5a54cf86bc60610c99abeeb51).
**Método:** inspeção estática da árvore Git completa (não truncada), arquivos de configuração, schema/migração, rotas, services/repositories, fluxos frontend e todos os oito arquivos de teste encontrados. Inspeção aprofundada por amostragem orientada a risco; não foi feita leitura integral de cada componente visual, lockfile ou guia técnico. Não foram executados testes, instalação, migrations, builds, seed, nem operações contra banco ou ambiente implantado. O acesso ao código ocorreu via GitHub; o clone direto no ambiente de análise falhou por resolução DNS. Nenhuma correção de código nesta entrega. Não é homologação nem garantia de segurança.

## Resumo executivo: cinco maiores riscos

| ID | Risco | Impacto | Evidência |
|---|---|---|---|
| S01 | Alto — perfil sem validação de entrada | Campos de atualização além dos permitidos podem chegar ao ORM; fronteira de autorização comprometida. Alcance de alterações relacionais requer teste isolado. | backend/src/modules/auth/auth.routes.ts:27; auth.controller.ts:124-130; auth.service.ts:149-155; auth.repository.ts:49-63 |
| S02 | Alto — arquivos privados fora da autorização | Em desenvolvimento, mídia estática é acessível por URL sem verificação da permissão do curso; revogar acesso não revoga URL. Exposição depende do ambiente e conhecimento da URL. | backend/src/app.ts:31-36; backend/src/utils/storage/local.ts:22-48 |
| D01 | Alto — risco de perda de vídeo/capa | Remoção do arquivo antigo antes de persistir substituto; falha intermediária pode deixar aula/curso apontando para arquivo ausente. Exclusão também não é atômica entre DB e disco. | lesson.service.ts:94-107,122-127; course.service.ts:63-82,92-101 |
| S03 | Alto — memória e validação de uploads | Buffer de até 500 MB por vídeo; tipos aceitos misturados; validação por MIME declarado; autorização do curso ocorre depois do upload. | backend/src/middlewares/upload.ts:5-26; lesson.routes.ts:22,29; lesson.service.ts:47-50 |
| C01 | Alto — inconsistência de progresso | Atualização de posição desmarca conclusão; agregados ficam desatualizados; debounce pode perder posição e atualizações concorrentes podem sobrescrever conclusão. | progress.service.ts:21-29,45-52,71-76,106-122; progress.repository.ts:18-27; LessonPlayerPage.tsx:49-85 |

Recomendação: manter o monólito modular Express/Prisma/PostgreSQL e corrigir integridade, privacidade e fluxo principal antes de adicionar telas. A configuração de desenvolvimento também precisa ser restringida antes de expor a aplicação fora do computador.

## 1 — Testes de integração

### Inventário e resultado
- Backend: Vitest, comando definido em backend/package.json: npm test (vitest run). Quatro arquivos, nove casos declarados: validation.test.ts (1), course.validation.test.ts (2), lesson.validation.test.ts (2), helpers.test.ts (4).
- Frontend: Vitest, Testing Library, jsdom. Quatro arquivos, onze casos declarados: Dropdown.test.tsx (2), courses.test.ts (2), lessons.test.ts (2), formatters.test.ts (5).
- Total: **20 casos declarados em oito arquivos**, não resultados de execução. Os serviços frontend simulam Axios, schemas chamam parse diretamente, middleware recebe req/res simulados, Dropdown é teste de componente.
- Não encontrado na árvore: request specs chamando API real com DB real, configuração de banco exclusivo de teste, Playwright/E2E, workflow GitHub Actions. A documentação AGENTS.md:268-290 declara estrutura e metas que não correspondem a uma suíte integrada presente.
- Isolamento não verificado: DATABASE_URL é obrigatório em config/env.ts, mas não há garantia de host/banco exclusivo nos scripts. Não há checkout local executável com dependências verificadas. Nenhum teste foi executado, portanto não há aprovações, falhas, skips, contagem runtime ou exit code a informar.
- Comandos definidos em ambos os package.json: npm test, npm run typecheck, npm run lint, npm run format:check, npm run build. Executar em cada pasta após preparar um ambiente descartável, não no banco em uso. Não inferir que todos os comandos funcionam; build e CI não verificados.

| Fluxo | Cobertura constatada |
|---|---|
| Cadastro, login, refresh, logout, perfil | Nenhum request spec |
| CRUD curso | Schema e mock Axios; nenhuma rota real |
| CRUD aula e reorder | Schema e mock Axios; nenhuma rota real |
| Permissão owner/view/edit/público/sem acesso | Nenhum teste de autorização real |
| Progresso, retomar e completar | Nenhum teste |
| Upload, mídia privada, Range, troca e exclusão de arquivos | Nenhum teste |
| Compartilhamento e revogação | Nenhum teste |
| Acessibilidade/UX | Dropdown parcial; não valida as jornadas principais |
| Pagamento, assinatura, webhooks | Não aplicável; não encontrados na árvore |

| ID | Risco | Evidência | Correção sugerida |
|---|---|---|---|
| T01 | Alto | Oito arquivos *.test.ts/tsx; backend/package.json e frontend/package.json | Criar request specs com createApp, PostgreSQL descartável e storage temporário, exercitar usuário A/B e acesso negado. |
| T02 | Alto | backend/src/config/env.ts:13; package.json scripts | Fail-closed do setup de testes para destino de DB e storage; validar identidade do banco antes de qualquer migration/reset. |
| T03 | Médio | Árvore sem .github/workflows; AGENTS.md:268-290 | CI de instalação reproduzível, typecheck/lint/test/build; E2E mínimo no ambiente isolado, sem declarar sucesso prematuro. |
| T04 | Alto | frontend/src/components/forms/RegisterForm.tsx:91-95; backend/src/modules/auth/auth.validation.ts:35-40 | Cadastro não envia confirmPassword obrigatório. Teste de contrato e jornada de cadastro. |

## 2 — Confiança no cliente, autenticação e autorização

Pontos positivos: autenticação global nas rotas de API, ownerId obtido do token, regras canEdit e isOwner no backend, schemas Zod para principais writes, hashes bcrypt, refresh token opaco com hash no banco, cookie HttpOnly e Secure em produção, chaves estrangeiras e índices. Não há Supabase, acesso direto ao banco pelo navegador, pagamento ou saldo. Não há policies RLS na migração inicial; não é evidência de vulnerabilidade por si só, pois o modelo é API servidor + Prisma. Grants, RLS efetivamente implantada, variáveis reais e rede não verificados.

| ID | Risco | Evidência (caminhos relativos à raiz) | Correção sugerida |
|---|---|---|---|
| S01 | Alto | backend/src/modules/auth/auth.routes.ts:27, auth.controller.ts:124-130, auth.service.ts:149-155, auth.repository.ts:49-63 | Validar perfil com schema estrito e mapear explicitamente name/avatarUrl; usar uma implementação única de perfil; rejeitar campos desconhecidos e validar no servidor. Testar ausência de alterações a campos protegidos/relacionamentos. Tipos TS não filtram JSON em runtime. |
| S02 | Alto | backend/src/app.ts:31-36, backend/src/utils/storage/local.ts:22-48; course.repository.ts:97-115 | Entregar mídia privada por rota autorizada com Range e/ou URL assinada curta; não publicar storage de vídeos privados; validar revogação, headers e cache. |
| S03 | Alto | backend/src/middlewares/upload.ts:5-26, backend/src/utils/constants.ts:44-59, backend/src/modules/lessons/lesson.routes.ts:22-29 | Autorizar antes de ler upload pesado; streaming para disco temporário; verificação de formato/conteúdo por tipo, tamanho e quotas; limpar temporários e limitar concorrência. |
| S04 | Alto condicional | docker-compose.yml:8-57, backend/src/app.ts:13-19 | Defaults públicos de senha/JWT, portas de DB/pgAdmin/API publicadas e trust proxy fixo; exigir segredos fortes fora do dev, bind localhost, rede e proxy explícitos; CSP apropriada em produção. Nenhum valor secreto real foi verificado ou reproduzido. |
| S05 | Médio/alto | frontend/src/services/api.ts:10-65, frontend/src/contexts/AuthContext.tsx:25-69 | Access token no localStorage eleva impacto de XSS. Interceptor usa mesma instância no refresh; um 401 do refresh entra na fila aguardando a própria renovação, com possibilidade de deadlock. Excluir auth do interceptor, usar cliente dedicado, limpar estado e fila e sincronizar sessão. |
| S06 | Alto | frontend/src/main.tsx:13-19, frontend/src/hooks/useApi.ts:9-16, AuthContext.tsx:62-69, LessonPlayerPage.tsx:43,67 | Cache React Query e posição local não têm escopo de usuário e não são limpos no logout. Risco de dados do usuário anterior visíveis em sessão subsequente no mesmo navegador. Isolar cache por identidade e limpar no logout. |
| S07 | Médio | backend/src/modules/courses/course.repository.ts:17-39,97-103, backend/src/modules/progress/progress.service.ts:125-134 | Semântica público divergente: detalhes/aulas permitem público; progresso nega sem share; listagem não inclui cursos públicos de terceiros. Definir uma política compartilhada de acesso. |
| S08 | Médio | backend/src/middlewares/rateLimiter.ts:8-21,39-59; backend/src/app.ts:29-36 | Limite global acumula com específico de progresso, upload e mídia estática. Configuração de proxy e exceções precisam teste com uso normal e abuso. |
| S09 | Médio | backend/src/modules/auth/auth.routes.ts:15, backend/src/modules/auth/auth.controller.ts:47-68 | Refresh altera estado via GET e não passa pelo limiter de auth. Usar POST, no-store, política de origem/CSRF adequada a cookies, rate limiting e testes. |
| S10 | Médio condicional | backend/src/utils/storage/local.ts:22-36,60-70; lesson.repository.ts:102-109 | Provider aceita chaves sem validar confinamento de diretório; chaves geradas atualmente usam IDs e nomes sanitizados. Não confirmada exploração remota. Validar canonicalização e conter chave dentro da raiz; armazenar chaves, não derivar de URLs. |
| S11 | Médio | backend/src/modules/courses/course.service.ts:47-82, course.validation.ts:23-37 | EDIT permite alterar visibilidade pública; decisão de negócio deve ser explicitada (o guia PROJECT_OVERVIEW.md:237 também contradiz o código quanto a edição). Restringir se só owner puder mudar visibilidade. |

Inventário de credenciais: DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY e DB_PASSWORD/PGADMIN_PASSWORD são configurações sensíveis no servidor; não foram inspecionados valores implantados. VITE_API_URL e VITE_APP_NAME são configurações públicas. Não foi realizada varredura completa de histórico, bundles, lockfiles e ambientes; segredo real exposto não confirmado. Nenhuma policy ou grant remoto verificado.

## 3 — Race conditions e integridade

| ID | Risco | Evidência | Invariável, impacto e mitigação |
|---|---|---|---|
| C01 | Alto | backend/src/modules/progress/progress.service.ts:21-29,45-52,71-76,106-122; progress.repository.ts:18-27 | Conclusão só muda por comando explícito; salvar posição passa completed=false, até sem concorrência. Dois writes de posição/conclusão podem reverter status; atualizar apenas posição, separar last position de completude, transação ou cálculo derivado consistente e preservar timestamps. |
| C02 | Alto | backend/src/modules/auth/auth.service.ts:69-108; auth.repository.ts:90-111 | Um refresh token deve gerar no máximo um sucessor. Leitura seguida de revogação incondicional e criação não atômica permite corrida; usar consumo condicional com contagem e transação para sucessor, definir comportamento de retries/tabs. |
| C03 | Médio/alto | backend/src/modules/lessons/lesson.service.ts:131-148; lesson.repository.ts:78-87; lesson.validation.ts:39-53; migração:120 | Ordem estável por curso. Transação de reorder existe, mas índice é não único e não valida duplicatas/permutação completa. Criação/edição/reorder concorrentes podem produzir índices iguais. Definir semântica e constraint/estratégia transacional, testar reordenação simultânea e evitar conflitos transitórios de unicidade. |
| D01 | Alto | backend/src/modules/lessons/lesson.service.ts:94-107,122-127; course.service.ts:63-82,92-101; lesson.repository.ts:90-109 | Arquivo referenciado deve existir. Save/delete/DB não são atômicos; troca apaga antes de salvar e gravar; falhas ou duas trocas podem gerar perda ou órfãos. Staging, persistir novo apontador primeiro com versão/condição, cleanup pós-commit recuperável, preservar antigo em falha. |
| C04 | Alto | backend/src/modules/progress/progress.service.ts:88-122; lesson.repository.ts:35-75; course.repository.ts:49-70 | Contagem e percentual devem refletir aulas atuais e concluídas. Recalcula só em complete/uncomplete, não em add/delete; contagens separadas podem observar snapshots diferentes, escrita atrasada pode sobrescrever agregado. Preferir derivar inicialmente ou recomputar atomicamente em todos os writes relevantes. |
| C05 | Médio | backend/src/modules/auth/auth.service.ts:13-32; migração:102 | Login único é garantido pelo índice. Duas tentativas de cadastro concorrentes: uma deve falhar 409; geração de sessão após criação não é atômica, tratar falhas e retry. |
| C06 | Médio/alto | course.service.ts:55-82, lesson.service.ts:86-107; course.repository.ts:137-140,158-164 | Revogação de EDIT entre autorização e atualização permite janela de TOCTOU. Autorizar junto ao write/transação e definir semântica de operações em voo. |

Proteções constatadas: unicidade user.login, refresh token, (userId, lessonId), (userId, courseId) e PK composta de share; FKs com cascade e SetNull; reorder usa transação. Não asseguram, isoladamente, ausência de corrida entre leituras e múltiplas gravações. Concorrência real não executada. Não há inventário de jobs externos em execução.

## 4 — Idempotência

Nenhum fluxo de cobrança, reembolso, assinatura, gateway ou webhook no código/árvore examinados; não aplicável. Para operações próprias:

| ID | Risco | Evidência | Correção sugerida |
|---|---|---|---|
| I01 | Médio/alto | backend/src/modules/auth/auth.service.ts:69-108; auth.repository.ts:96-111 | Refresh consumível uma vez; duplicata/retry concorrente tem resultados inconsistentes; resolver C02 e testar resposta perdida/duas abas. |
| I02 | Médio | backend/src/modules/courses/course.repository.ts:167-180; shares/share.repository.ts:7-22 | Share usa upsert e PK composta (efeito de estado idempotente para mesma permissão). Unshare repetido retorna erro de registro não encontrado; definir semântica, não duplicar implementação. |
| I03 | Médio | backend/src/modules/courses/course.service.ts:34-44; lessons/lesson.service.ts:40-70 | POST repetido após timeout pode criar curso/aula e mídia duplicados. Prevenir duplo submit, tratar erro/resultado incerto; chave de operação persistente apenas se retries automáticos forem necessários. |
| I04 | Médio | backend/src/modules/progress/progress.repository.ts:18-27,66-70; progress.service.ts:45-76 | Upsert por usuário/aula impede duplicata de linha, mas complete/uncomplete podem alterar lastWatchedAt e último acesso; retries fora de ordem conflitam com posição. Definir estado e idempotência. |

## 5 — Separação de responsabilidades e qualidade frontend

A arquitetura controller/service/repository é útil; não reescrever. A amostra abaixo contém oito arquivos relativamente extensos escolhidos pela árvore (tamanho em bytes e criticidade), ordenados por contagem de linhas da leitura retornada (inclui última linha vazia quando presente). Não é ranking exaustivo de todos os arquivos. Excluídos lockfiles, dependências, builds, docs e assets.

| Arquivo | Linhas aproximadas | Risco e evidência | Proposta |
|---|---:|---|---|
| frontend/src/pages/LessonPlayerPage.tsx | 417 | Alto — 21-85,170-412: navegação, player, persistência, controles e currículo | Extrair hook de playback e sync, reutilizar um único player e currículo responsivo; primeiro teste de caracterização. |
| frontend/src/components/progress/VideoPlayer.tsx | 339 | Médio — 20-78,127-139: duplica estados/efeitos de player e debounce | Consolidar somente após comportamento coberto. |
| frontend/src/pages/CourseDetailPage.tsx | 331 | Médio — 216-225 usa lessonsProgress no curso, mas API retorna lesson.progress (course.repository.ts:107-110) | Tipos reais e componente de aula compartilhado, corrigir leitura. |
| frontend/src/pages/DashboardPage.tsx | 319 | Médio — 13-30,229-318: limite fixo de 50, agregações locais, filtro >0 exclui aula parcial antes da primeira conclusão | Paginação/busca, agregados reais, retomada baseada em última aula e posição. |
| frontend/src/components/forms/CourseForm.tsx | 274 | Médio — 13-47,85-113: formulário, upload, queries e mutation | Manter padrão existente, tipar erros e estado de edição, não sobrescrever alterações em refetch. |
| frontend/src/components/forms/ShareCourseForm.tsx | 273 | Médio — 26-51,77-129: espelha cache em estado local e alterações concorrentes | Uma fonte de verdade, tratar erros e pending. |
| frontend/src/components/forms/RegisterForm.tsx | 246 | Alto — 75-105: valida confirmação mas não envia | Contrato compartilhado/validação; teste de cadastro real. |
| frontend/src/pages/LessonsManagerPage.tsx | 225 | Médio — 12-51,143-217: ações, ordenação e formulário na página | Componente de linha e ação; manter fluxo, testes e feedback. |

Candidato nº1 de refatoração **LessonPlayerPage**, devido ao risco de perder posição, duplicação com VideoPlayer e estado cruzando dados e interface. Não priorizar refatoração estética acima de autorização, storage e testes. Backend também mistura IO em repositories (course.repository.ts:193-212, lesson.repository.ts:90-110) e acesso direto a Prisma nos services (auth.service.ts:41-48,95-99 e progress.service.ts:11-14,127-130), divergindo do AGENTS.md:95-103. Extrair serviço de mídia e políticas comuns depois de testes. Repetição de compartilhamento em courses e shares, rotas montadas em prefixes diferentes (routes.ts; course.routes.ts:30-33; share.routes.ts:14-20): consolidar sem quebrar API.

### Defeitos de integração e experiência adicionais

| ID | Prioridade | Evidência | Correção sugerida |
|---|---|---|---|
| F01 | Alta | frontend/src/pages/LessonPlayerPage.tsx:49-79,81-85; VideoPlayer.tsx:49-75 | Debounce reinicia a cada timeupdate, pode não gravar durante playback contínuo; cleanup descarta pendente. Usar atualização periódica limitada, flush em pause/seek/navegação/fim, controlar respostas fora de ordem e não reverter conclusão. |
| F02 | Alta | frontend/src/hooks/useApi.ts:9-16,127-160,173-202 | Invalidação não cobre queries reais de detalhes/lista usadas pelo player/dashboard; atualizar chaves de curso, aula, lista e progresso após mutações pertinentes. |
| F03 | Média/alta | frontend/src/services/progress.ts:35-52 versus backend/src/modules/progress/progress.controller.ts:13,25,32,39; frontend/src/services/auth.ts:57-59 versus auth.controller.ts:128-131 | Backend devolve envelope success/data, serviços devolvem envelope tipado como objeto. Padronizar unwrap e testes de contrato. |
| F04 | Alta | frontend/src/pages/LessonPlayerPage.tsx:322,399-411 | Lista de aulas e botão de conclusão ficam na sidebar oculta abaixo de lg; adaptar para painel/aba mobile e acesso por teclado. Validar browser. |
| F05 | Média | frontend/src/components/layout/Layout.tsx:8-16, Header.tsx:13,58 | Estado sidebarOpen não é aberto por nenhum controle do Layout; Header possui outro estado. Unificar navegação e testar menu mobile. |
| F06 | Média | backend/src/modules/lessons/lesson.validation.ts:12-37, lesson.service.ts:55-70; frontend/src/services/lessons.ts:11-21,34-44 | durationSeconds existe no schema mas não é preenchido no fluxo de upload; conclusão pode gravar 0 e duração/estatísticas imprecisas. Extrair metadados confiáveis ou definir fallback explícito. |
| F07 | Média | backend/src/modules/progress/progress.repository.ts:18-27,86-90 | completedAt nunca é escrito pelo upsert atual, mas serve para ordenar última concluída. Definir timestamps e lastLessonId de última aula assistida separadamente. |
| F08 | Média | frontend/src/pages/DashboardPage.tsx:13-30, frontend/src/services/courses.ts:7-14 | Lista de até 50 ignora meta total/paginação; métricas e biblioteca incompletas; implementar filtros e paginação real. |
| F09 | Média | backend/src/modules/courses/course.service.ts:86-101; schema/migração cascade; frontend/src/pages/CourseDetailPage.tsx:27-34 | Exclusão é permanente; sem recuperação/lixeira. Implementar soft delete planejado, restaurar e purge explícito. |
| F10 | Média | frontend/src/pages/LessonPlayerPage.tsx:88-98,238-247 | Barra de seek com div clicável e cálculo sem clamp explícito; controles customizados exigem suporte teclado/ARIA, duração finita, erro de mídia e feedback. |
| F11 | Média | frontend/src/main.tsx:29-32 | ToastProvider envolve apenas div separado de App; consumidores futuros fora do provider. Integrar corretamente quando necessário. |
| F12 | Média | backend/src/modules/lessons/lesson.validation.ts:23-37; courses/course.validation.ts:23-37 | Atualizações apenas de arquivo não passam refine de body vazio; formulário atual normalmente envia título. Validar contrato multipart para troca isolada. |

### Infraestrutura e operação

| ID | Risco | Evidência | Correção sugerida |
|---|---|---|---|
| O01 | Alto | backend/src/routes.ts:14-24; backend/Dockerfile:101-103; backend/Dockerfile.prod:66-68 | Healthcheck usa /health enquanto health está sob API_PREFIX (/api/v1/health padrão). Corrigir e testar readiness incluindo DB quando necessário. |
| O02 | Alto | backend/src/app.ts:31-36; frontend/nginx.conf:13-37 | Storage local é servido apenas em development e Nginx não possui rota de mídia nem limite de body explícito; produção pode falhar na reprodução/upload. Implementar rota privada com Range e configurar proxy/limites. |
| O03 | Médio/alto | backend/Dockerfile:64-73; backend/Dockerfile.prod:27-38 | npx prisma generate após npm ci --omit=dev, CLI Prisma é devDependency. Risco de download/versão inesperada ou build falho; gerar client em builder e copiar artefatos compatíveis. Build não executado. |
| O04 | Médio | docker-compose.yml; backend/src/server.ts:9-16; backend/package.json | Compose tem PostgreSQL/pgAdmin, volumes persistentes e serviços dev, mas não inclui execução explícita de migrations no start; .env precisa estar disponível ao tsx --env-file. Verificar inicialização limpa e docs. |
| O05 | Médio | frontend/vite.config.ts:20-32; docker-compose.yml; frontend/nginx.conf | Proxy depende do hostname Docker; configuração local sem Docker e remote URLs podem divergir. Testar modo local e produção, sem assumir execução. |
| O06 | Médio | AGENTS.md:255; árvore sem docker-compose.prod.yml; README.md | Guia aponta compose de produção inexistente no snapshot. README é mínimo. Documentar execução reproduzível, migração explícita e backup consistente DB+storage, restauração em ambiente descartável. |

## Lacunas de produto em relação às referências
O frontend registra login, cadastro, dashboard, formulário de curso, detalhes, gerenciamento de aulas, player, share. Backend tem users, auth, courses, lessons, progress, shares. Modelo de aulas é plano (sem Module/Category). Não há telas/entidades dedicadas a biblioteca paginada, gerenciamento central de cursos, módulos, categorias, materiais complementares, notas, favoritos, sessões de estudo/histórico detalhado, lixeira e backup/restauração via interface. Implementar de forma incremental, preservar dados existentes e autenticação; não ampliar escopo comercial. Suporte a URL de vídeo externa não existe na criação atual, que exige upload. Paleta atual e arquitetura diferem da referência original; ver docs/PLANO-DE-CONTINUACAO.md.

## Conclusão e ordem de correção
Primeiro fluxo recomendado: **integration-request-tests**, com banco de teste real isolado, sem tocar dados pessoais e com storage temporário. Cobrir casos de autorização e integridade (S01, S02, D01), cadastro, 401/refresh e C01; os testes podem inicialmente falhar, preservá-los. Após reproduzir, corrigir **never-trust-client** (perfil, mídia, sessão, uploads e política de acesso), depois **race-condition-review** (progresso, troca de mídia, refresh, ordem), em seguida UX/player e separação de responsabilidades. Se for expor a aplicação antes disso, não fazê-lo: restringir rede e storage imediatamente. Nenhuma alteração de lógica executada; não houve verificação runtime, segurança implantada, dependências vulneráveis, backup ou deploy. Validar baseline e critérios de aceite antes de continuar.


## Atualização — PR #2 (29/11/2026)
A auditoria inicial permanece como evidência da base. Foi feita uma primeira implementação de correções para autenticação, perfil, progresso, storage, mídia, portas/seed/healthcheck, layout e biblioteca. O seed original apagava dados existentes em desenvolvimento; a nova versão não apaga dados e exige opt-in e senhas explícitas. Também foi detectada duplicação de players e perda de posição por debounce; substituídos por player único e gravação serializada. A ordenação agora é determinística para empates, a nova aula sugere posição ao final; índices duplicados em uma reordenação são rejeitados. Riscos residuais: refresh entre abas, acesso/token em localStorage, limpeza de órfãos e concorrência de storage, codecs/duração, permissões durante concorrência, exclusão definitiva, ausência de backup validado. Nenhum item deve ser classificado como resolvido/seguro em runtime sem executar os gates. Ver docs/PROGRESSO.md, docs/DECISOES-TECNICAS.md e docs/VALIDACAO.md.

## Revisão e correções após CI (29/11/2026)

| Severidade | Achado e causa | Correção e evidência |
|---|---|---|
| Alta | P2022: migration inicial omitia `refresh_tokens.revokedAt` e índice já no schema. Cadastro em duas gravações podia deixar conta sem sessão. | Migration aditiva e criação atômica. 4/4 request specs em 8018a0d; diff sem divergência; 9/9 em c4a8459. |
| Alta | Edição/revogação e troca concorrente de mídia podiam executar usando autorização/referência desatualizadas; arquivo compartilhado podia ser removido. | Writes condicionados à ACL e referência anterior; limpeza após sucesso e quando não houver referências; 6/6 e depois 9/9 request specs. Storage S3, falha de rede e reconciliação de órfãos ainda pendentes. |
| Alta | Limites de posição consumiam a cota global; exclusão do global podia deixar pedidos sem autenticação ilimitados. Upload por IP compartilhava cota entre contas. | Limite de posição antes da autenticação e upload por conta, mantendo global por IP. 9/9 request specs. |
| Alta | Vulnerabilidades npm: Zod em produção; Vite/Vitest/Tinypool/Storybook no desenvolvimento. | Gates de auditoria de produção e árvore completa. Atualização frontend aec2585 com lock gerado pelo npm; resolução backend bloqueada por conflitos de peers em tentativas iniciais. Verificar auditoria do HEAD. |
| Média | Refresh em abas distintas; promises no interceptor; truncamento de senha bcrypt; arredondamento prematuro para 100%. | Web Locks quando disponíveis, tipo corrigido, limite 72 bytes em senha nova, teste de 199/200 aulas, recuperação local de posição. Não homologado no navegador. |
| Média | Formulário podia perder edição durante refetch ou permitir envio repetido; editor podia enviar mudança de visibilidade. | Estado preservado por curso, proteção de envio e visibilidade condicionada ao proprietário. Validação visual pendente. |
| Média | Typecheck frontend dos testes e filtro Prisma incompatível; 68 arquivos não formatados. | Tipos e callbacks corrigidos, Prettier do próprio projeto, reexecução CI. Conferir gates finais. |

Escopo da evidência: request specs reais em PostgreSQL isolado e mídia local (fixture de assinatura/Range, não decodificação), testes unitários e inspeção dirigida de segurança/contratos. Não é auditoria exaustiva de todos os cenários nem homologação visual. Sem acesso a banco/ambiente pessoal. Nenhuma nova funcionalidade de produto iniciada.

### Resultado da revisão final dirigida (7aea032)
Ambos os lockfiles foram efetivamente atualizados com resolução npm e testados no CI. Zod 4.6.7, Multer 2.5.0, Vitest 5.1.2 e Node 22; Vite 8.4.0 e React Router 7.18.7. Os jobs de instalação, tipagem, lint, formatação, unitários, build e audit passaram em backend e frontend. Audit de produção zero nos dois; seis moderadas por workspace na árvore de desenvolvimento (ESLint/TypeScript/minimatch), sem altas/críticas reportadas. Request specs 9/9 e Prisma migrate diff sem diferença. A revisão não demonstra segurança absoluta: ACL em reordenação/progresso durante revogação concorrente, reconciliação de órfãos, sessão em browser sem Web Locks, S3 real, Docker runtime e interface visual seguem sem comprovação suficiente. Não realizar merge nesta etapa.
