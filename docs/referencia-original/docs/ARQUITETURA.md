# Arquitetura técnica

## 1. Decisões propostas
- Monólito modular TypeScript. React + Vite + React Router no frontend; Fastify no backend. Tailwind CSS e componentes shadcn/ui compatíveis, Lucide para ícones, Zod para schemas. Native HTML5 video para reprodução MP4/WebM.
- SQLite em arquivo, via better-sqlite3 (versão compatível com Node LTS selecionado); migrações SQL incrementais e versionadas, queries parametrizadas, constraints e transações. Não adicionar ORM/serviços sem motivo demonstrável.
- Um repositório npm (lockfile), separação de código cliente/servidor, scripts para iniciar em conjunto. Vite proxy em dev para `/api`; em produção Fastify serve o build estático e API na mesma origem. SPA fallback somente para rotas de UI, nunca para API/mídia inexistente. Documentar portas efetivas.
- Arquivos grandes fora do banco e do diretório estático. Não converter vídeo em Base64, não armazenar blobs no SQLite e não transcodificar no MVP.
- Testes Vitest unitários e de integração com banco SQLite real temporário, Playwright para fluxos reais, sem APIs externas. Escolher versões estáveis compatíveis e documentar no README; não copiar comandos de versões incompatíveis.

## 2. Estrutura de referência (adaptar somente com justificativa)
```text
src/
  client/
    app/                 # router, providers, shell
    components/          # UI genérica
    features/
      courses/           # admin e biblioteca
      curriculum/
      study/             # player e progresso
      categories/
      notes/             # P3
      favorites/         # P3
      history/           # P3
      settings/          # P4
    lib/                 # cliente HTTP, helpers
    styles/
  server/
    app.ts               # createApp(config), sem listen, para testes
    main.ts              # bootstrap/listen
    config/
    db/
      migrations/
      repositories/
    modules/
      courses/           # routes, schemas, service
      curriculum/
      categories/
      media/
      study/
      notes/             # P3
    lib/                 # erros, armazenamento, validações comuns
  shared/                # contratos seguros e tipos puros, sem Node/DB
 tests/
  unit/
  integration/
  e2e/
 docs/
 data/                   # ignorado no Git; caminho configurável
   app.sqlite
   media/
   tmp/
```
Não criar diretórios vazios para fases futuras. O diagrama sugere responsabilidades, não exige classes, DDD completo, CQRS ou camadas genéricas. Routes tratam HTTP e schemas; services invariantes e transações; repositories SQL; UI não determina regras de autorização ou persistência.

## 3. Modelo de dados lógico
IDs UUID ou outro identificador estável gerado pelo servidor, escolha única e documentada. Timestamps UTC ISO; positions inteiras >= 0. Campos nullable são opcionais. Ajustar SQL conforme a versão testada.

| Tabela | Campos principais e regras |
|---|---|
| categories | id, name, normalized_name UNIQUE, created_at, updated_at |
| courses | id, title, description, author, category_id nullable FK SET NULL, level nullable, cover_asset_id nullable, archived_at nullable, deleted_at nullable, created_at, updated_at |
| modules | id, course_id FK, title, position, created_at, updated_at; UNIQUE(course_id, position) |
| lessons | id, module_id FK, title, description, position, video_source (`none`, `upload`, `url`), video_asset_id nullable, video_url nullable, duration_seconds nullable, created_at, updated_at; UNIQUE(module_id, position) |
| media_assets | id, relative_path UNIQUE, original_name, content_type, size_bytes, kind (`cover`, `video`, `attachment`), created_at; só metadados |
| lesson_progress | lesson_id PK/FK, position_seconds, completed_at nullable, last_accessed_at nullable, updated_at |
| notes (P3) | id, lesson_id FK, body, timestamp_seconds nullable, created_at, updated_at |
| course_favorites / lesson_favorites (P3) | course_id/lesson_id PK/FK, created_at |
| study_history (P3) | id, lesson_id FK, accessed_at; registrar acesso real com política antirrepetição documentada |
| lesson_materials (P3) | id, lesson_id FK, title, kind (`link`, `file`), url nullable, asset_id nullable |
| preferences (P4) | uma linha com theme, playback_rate, autoplay_next e updated_at |

Migrations: manter tabela de versões, habilitar foreign_keys em toda conexão, WAL quando apropriado, timeout de lock, índices em FKs/filtros frequentes e constraints CHECK para estado de vídeo e valores não negativos. `CASCADE` para filhos realmente pertencentes ao pai em exclusão permanente; referências a asset com RESTRICT ou regra equivalente. Nunca usar cascade que elimine asset compartilhado. Curso na lixeira é soft delete e mantém referências. Distinguir arquivo e exclusão por timestamps.

Invariantes transacionais:
- Criação de curso + módulo padrão é atômica. Operações com curso removido/arquivado devem respeitar política: curso arquivado pode ser administrado, não aparece nos estudos ativos; curso na lixeira só admite restauração/exclusão permanente.
- Módulos/aulas contíguos e ordenados. Reordenação recebe permutação completa de IDs do mesmo pai; rejeitar repetidos, ausentes, órfãos ou itens de outro curso. Usar posições temporárias ou técnica segura para evitar colisão da UNIQUE durante a transação. Movimento entre módulos valida ambos no mesmo curso e reindexa origem/destino.
- Exclusão de aula/módulo exige confirmação UI e validação server-side do estado; dependentes removidos transacionalmente. Política de último módulo aplicada no servidor.
- Fonte de vídeo `none`: sem URL/asset; `upload`: asset do tipo video, sem URL; `url`: URL HTTPS direta sem asset. Substituição de mídia por mudança explícita; preservar metadados/progresso salvo da aula, limitar posição à duração nova quando conhecida e avisar se o vídeo mudou. A conclusão não é apagada automaticamente.
- Progresso por aula é uma linha, UPSERT parametrizado; posição finita >= 0, limitar à duração conhecida. Completion é operação explícita e idempotente, separada do autosave de posição. Autosave nunca altera `completed_at`. Evitar respostas atrasadas sobrescrevendo dados da aula atual na UI. Serializar saves por aula na UI; para múltiplas abas, política simples de última escrita recebida, documentada.
- Curso vazio: 0%, não concluído. Percentual arredondado apenas na UI; decisão de concluído pelos contadores exatos. Não armazenar percentual redundante. Curso ativo com acesso/posição mas sem conclusão conta como em andamento; concluído prevalece.

## 4. Contratos HTTP de referência
Usar JSON, nomes consistentes, IDs opacos. Erros com `{ error: { code, message, fieldErrors? } }`, sem SQL/stack/paths ao cliente. 400 validação, 404 inexistente/inacessível, 409 conflito, 413 tamanho, 415 tipo, 500 erro interno sanitizado. 201 ao criar, 204 ao excluir quando aplicável. 200 para consultas/updates. Definir DTOs e exemplos no README ou documentação da API. A tabela cobre operações mínimas; nomes podem ser ajustados antes de implementar se as rotas de UI e testes forem atualizadas coerentemente.

| Método e rota | Finalidade |
|---|---|
| GET /api/health | saúde local sem segredos |
| GET, POST /api/courses | listar filtrando q/category/status/archive/trash; criar com módulo padrão |
| GET, PATCH, DELETE /api/courses/:id | detalhes, atualizar, mover para lixeira |
| POST /api/courses/:id/archive, /restore-archive, /restore | arquivar, desarquivar, restaurar lixeira (ações separadas) |
| DELETE /api/courses/:id/permanent (P4) | apagar permanentemente somente se na lixeira e confirmação adequada |
| POST /api/courses/:id/modules | criar módulo |
| PATCH, DELETE /api/modules/:id | editar/excluir módulo |
| PUT /api/courses/:id/modules/order | reordenar módulos, body ids[] |
| POST /api/modules/:id/lessons | criar aula |
| GET, PATCH, DELETE /api/lessons/:id | consultar/editar/excluir aula |
| PUT /api/modules/:id/lessons/order | reordenar aulas, body ids[] |
| POST /api/lessons/:id/move | mover para módulo de mesmo curso e definir posição válida |
| GET, POST /api/categories; PATCH, DELETE /api/categories/:id | categorias |
| POST /api/media | multipart de um arquivo e tipo; retorna asset id e metadados |
| GET, HEAD /api/media/:id | conteúdo autorizado localmente, Range para vídeo |
| GET /api/dashboard | agregados e listas curtas, somente cursos ativos |
| PUT /api/lessons/:id/progress | salvar posição, nunca conclusão |
| PUT /api/lessons/:id/completion | body completed:boolean; idempotente |
| POST /api/lessons/:id/access | registrar abertura efetiva; evitar duplicatas por re-render |
| GET/POST/PATCH/DELETE (P3–P4) | notas, materiais, favoritos, histórico, preferências, conforme requisitos |

Admin pode consultar cursos arquivados e listar metadados da lixeira; conteúdo da lixeira não é aberto no player até restauração. Verificar vínculo de cada ID (course/module/lesson) e status, inclusive acessos diretos. Não aceitar caminho absoluto no upload ou URL de mídia do servidor enviada pelo cliente. Se usar TanStack Query ou equivalente, invalidar queries afetadas e manter estado do formulário isolado; dependência opcional, não obrigatória.

## 5. Upload e reprodução
- `DATA_DIR` configurável, padrão `./data` resolvido no servidor; `media/` e `tmp/` fora de `dist`. Criar diretórios de modo seguro. Ignorar pasta e backups no Git. Não usar nomes de arquivo do usuário como caminho; gerar ID, extensão canônica, guardar nome original apenas como metadado. Normalizar/resolver caminhos e rejeitar escapes/symlinks não controlados.
- Upload multipart via streaming para temporário, com limite de bytes por tipo e timeouts adequados. Defaults propostos: capa 10 MiB, vídeo 2 GiB, PDF 50 MiB, ajustáveis por env. Validar limite também durante stream, assinatura/formato real (não confiar apenas em MIME/extensão), tipo permitido e tamanho não vazio. Informar que contêiner válido não garante codec compatível. Não carregar vídeo inteiro em RAM.
- Somente JPG/PNG/WebP para capa, MP4/WebM para vídeo e PDF para anexos P3. Sem HTML, SVG, executáveis ou arquivos arbitrários. Retornar 413/415 adequadamente e remover temporário em falhas/abort. Finalizar arquivo e metadados de modo consistente, compensando erro; registrar órfãos para limpeza explícita. Não excluir automaticamente arquivos não identificados no disco.
- GET/HEAD de vídeo: `Accept-Ranges: bytes`, `Content-Type` correto, `Content-Length`, `206` com `Content-Range` para intervalo único válido (incluindo suffix e aberto); `416` com `Content-Range: bytes */N` para intervalo impossível. Ranges múltiplos podem ser ignorados com 200 conforme política documentada. Usar stream com backpressure; testar seek e arquivos grandes com fixtures pequenas para lógica. Não revelar caminho físico.
- Anexos PDF: download por `Content-Disposition: attachment` com nome sanitizado, `nosniff`; capas e vídeos com tipos permitidos. Não oferecer endpoint estático genérico para data/.
- URL HTTPS direta: navegador tenta reproduzir a URL fornecida; backend nunca faz fetch/proxy, nem baixa de terceiros. Não prometer YouTube, autenticação externa ou compatibilidade de codec/host. Mostrar erro útil e permitir editar. Sem URL com credenciais; alertar para não colar links assinados/sensíveis.
- Player: preload metadata, recuperar posição após loadedmetadata, salvar a cada ~10–15 s enquanto reproduz e em pause/ended/troca de aula/saída quando possível. Evitar requests por frame, saves duplicados e perda de atualizações; tratar falha com aviso e retry. Navegação interna deve finalizar save quando viável; unload é best effort (keepalive/beacon se adequado). Não prometer persistência do último segundo em encerramento abrupto. Posição perto do fim de aula concluída pode reabrir em 0 para revisão, sem apagar conclusão.

## 6. Segurança e operação
- **Modo local de um usuário:** bind de Vite e Fastify em `127.0.0.1` por padrão; sem CORS permissivo. Validar Host contra allowlist de hosts/portas locais e Origin em mutações de navegador para reduzir CSRF/DNS rebinding; requisições externas com origem inválida são rejeitadas. Não permitir CORS wildcard. Documentar política e testar. Não deixar arquivos de dados acessíveis fora de `/api/media/:id`.
- Não implementar autenticação de fachada. Qualquer uso em VPS, LAN ou internet precisa de decisão posterior sobre autenticação real, autorização de API/mídia, sessão segura, TLS e deploy. Não mudar bind nem sugerir exposição por túnel sem proteção. A execução local não protege contra outros processos/usuários com acesso à mesma máquina.
- Schemas Zod nas fronteiras, queries parametrizadas, validação de relações, erros padronizados e limites de payload. Renderizar descrições/notas como texto (sem `dangerouslySetInnerHTML`); links externos com rel adequado. Headers básicos (nosniff, proteção contra framing, CSP de produção compatível com mídia HTTPS; testar para não quebrar player).
- `.env.example` sem credenciais, config validada ao iniciar, logs sem conteúdo privado, dados fora do Git. Nenhuma dependência de serviço pago, telemetry ou IA. Preferir localhost para testes de navegador. Não instalar pacotes globais nem executar comandos que alterem sistema fora do workspace sem autorização.
- Backup: P4 documenta parada limpa (incluindo uploads), cópia consistente de DB + eventuais arquivos WAL/SHM ainda presentes + media, manifesto com versão de schema, teste de restore em diretório novo e `PRAGMA integrity_check` + verificação de referências/mídia. Não copiar DB ativo isoladamente. Não restaurar sobre dados do usuário sem backup/consentimento. Docker/produção remota não fazem parte do MVP.
