# Estado real do desenvolvimento — 29/11/2026

Base: PR #1 (documentação, ainda não mesclada). Branch de implementação: fix/estabilizacao-inicial. PR #2 em draft, com base no PR #1. Main preservada. Não realizar merge/deploy sem autorização.

## Entrega de código nesta etapa
- Sessão: contrato de cadastro com confirmação, allowlist de perfil, refresh POST de uso único com transação e cliente sem interceptor recursivo, cache de queries limpo ao trocar sessão, logout vinculado ao usuário.
- Progresso: gravações de posição não alteram conclusão; transação com ordem de locks comum; totais derivados das aulas existentes; invalidação de cache; retomada inclui progresso parcial sem conclusão.
- Storage: upload temporário em disco com limites, validação inicial de assinatura, nomes gerados pelo servidor, troca e exclusão de arquivos após persistência da referência, limpeza de arquivos temporários.
- Mídia: rotas com cookie HttpOnly de sessão ativa e verificação de acesso ao curso; Range local; S3 com URL assinada de curta duração; rota estática /uploads removida.
- Infra: portas Docker vinculadas a loopback, healthcheck corrigido, limite de upload no Nginx, seed sem deleção e sem credenciais padrão.
- Interface: shell responsivo, marca provisória Minha Biblioteca, paleta claro/escuro, dashboard com agregados reais, biblioteca filtrável/paginada e gerenciamento de cursos, login/cadastro, player único e responsivo, conclusão manual/reversão, velocidade e navegação.
- Testes: regressões unitárias/contrato de perfil, sessão, progresso, assinaturas e chaves de mídia, fila de gravações. Harness de request specs em PostgreSQL descartável + storage temporário, quatro cenários essenciais.

## Segunda rodada: estabilização com CI real (29/11/2026)
- Corrigida a divergência de migration que produzia Prisma P2022 no cadastro. Migration aditiva `20261130015000_refresh_token_revocation`: coluna nullable e índice de revogação. Migration original mantida.
- Cadastro e primeira sessão persistidos atomicamente. Web Locks para coordenar refresh entre abas quando disponíveis; interceptor sem recursão; proteção de senha nova no limite de 72 bytes do bcrypt. Navegadores sem Web Locks e todos os fluxos visuais de sessão ainda precisam de teste.
- Proteção de mídia referenciada por outros registros; substituições condicionais com revalidação de ACL e referência anterior; conflito HTTP 409; restauração da última posição após falha; percentual incompleto limitado a 99%.
- Formulário de edição preserva alterações locais durante refetch; editor não modifica visibilidade; bloqueio de envio duplicado.
- Limites de upload por conta autenticada com limite global por IP; posição com limite por IP antes de autenticação. Request specs usam contas distintas.
- Prettier aplicado com a versão do projeto; erro de sintaxe causado pela máscara de logs ao recuperar a primeira formatação detectado e reparado no commit 6857e02. Auditorias npm para produção e árvore completa mantidas como gates obrigatórios.
- Frontend: lockfile resolvido pelo npm sem force/legacy-peer-deps; React Router 7.18.7, Vite 8.4.0, Vitest 5.1.2 e plugin React 6.3.0; Storybook removido por não haver stories/configuração rastreadas. Imagens Docker frontend alinhadas ao Node 22. Compatibilidade e CI da atualização precisam de confirmação; resolução preliminar apontou zero altas/críticas e seis moderadas de ESLint.
- Backend: auditoria inicial apontou Zod de produção alto e dependências de desenvolvimento altas/críticas. Resolução da atualização esbarrou em peers de Node; não usar --force nem reduzir a severidade do gate. Verificar estado final de dependências na árvore e nos logs do HEAD.

## Evidência e limites
- Baseline 6725b25: backend 32/32 unitários; frontend 17/17; frontend typecheck/build falharam; integração bloqueada por P2022; formatação falhou em 68 arquivos.
- 8018a0d: 4/4 request specs, migration aplicada exclusivamente no PostgreSQL efêmero, `prisma migrate diff --exit-code` sem diferença.
- 6857e02: 6/6 request specs; backend 33/33 unitários. Verificação HTTP 416, conteúdo inválido e referência de mídia compartilhada.
- c4a8459: 9/9 request specs em ambos os workflows; backend 33/33 unitários, typecheck/lint/build sem falha reportada, formatação de 2 arquivos e auditoria de dependências ainda reprovadas. Consultar Checks do commit para os logs.
- aec2585: 9/9 request specs confirmados pelos checks. Atualização de dependências frontend em validação no CI.
- A execução local ficou impedida por DNS e falta de Docker/PostgreSQL. CI real em GitHub Actions executa instalação, build, lint, typecheck, auditoria e integração. Não houve execução no navegador, Docker de produção, validação real S3 ou testes de vídeo decodificado. Nenhuma operação em base persistente, merge ou deploy.

## Próxima tarefa obrigatória
Confirmar CI do SHA efetivo após o fechamento documental; investigar as seis vulnerabilidades moderadas de ferramentas de desenvolvimento em cada workspace. Ainda é necessário testar navegador em ambos os temas e resoluções de 375/768/1024/1440, reprodução real, casos de falha de storage e demais riscos documentados. Não mesclar enquanto houver gate obrigatório pendente.

## Pendências de produto
Módulos, categorias, lixeira/restauração, anotações, favoritos, materiais, histórico, estatísticas, configurações e backup/restore não estão implementados nesta entrega. Reprodução automática da próxima aula, metadados/duração confiáveis, E2E, testes de falhas de storage, CI e revisão visual abrangente dependem de validação e continuidade. A exclusão permanece definitiva, com confirmação; não simular lixeira.

### Remediação de dependências (continuação)
- Frontend aec2585: ambos os jobs static-and-unit concluíram com sucesso (17/17 unitários, typecheck, lint, Prettier, build e auditorias high/critical).
- Resolução backend (job 141582611667, aec2585) concluída sem force; lock atualizado para Zod 4.6.7, Multer 2, Vitest 5.1.2, Vite 8.4.0 e tipos Node 22. Audit preliminar: 6 moderadas, 0 altas/críticas. Compatibilidade Zod 4, config Vitest ESM e Docker Node 22 ajustadas; Prisma Client gerado no builder e copiado à imagem runtime. CI integral confirmado no commit 7aea032, conforme registro abaixo.

### Resultado confirmado — 7aea03223959eb9282b129998196024bc6694b44
- Frontend: 17/17 testes, todos os gates aprovados (job 141583431162).
- Backend: 33/33 testes, Prisma generate, typecheck, lint, Prettier, build e auditorias aprovados (job 141583413877).
- Request specs: 9/9 aprovados em PostgreSQL real descartável (jobs 141583413611 e 141583430932), migrations sem divergência.
- Total por execução, sem duplicar os jobs push/pull_request: 59 testes aprovados. Audit de produção: zero vulnerabilidades nos dois workspaces; árvore completa: zero altas/críticas, seis moderadas em cada workspace, ligadas a ESLint/TypeScript/minimatch. Não confundir com ausência de vulnerabilidades.
- Encerramento documental remove apenas o export temporário de formatação nos logs; gates reais mantidos. Não altera código da aplicação após o SHA validado. O novo SHA deve passar novamente antes de qualquer merge.
- Revisão final dirigida: persistem cobertura incompleta de ACL em reordenação/progresso concorrente (não foi demonstrada exploração), limpeza de mídia órfã após resultado incerto, S3 privado e expiração das URLs assinadas, fallback Web Locks, qualidade visual, codecs/duração e execução Docker de produção. Não marcar o escopo integral como concluído. Nenhum teste em dados pessoais. Próximo passo: homologação browser/infra e cobertura dos riscos residuais.
