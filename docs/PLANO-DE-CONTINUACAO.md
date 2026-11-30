# Referências e plano de alinhamento — Plataforma de Cursos

Base de inspeção: main, commit 0be55e3b957633e5a54cf86bc60610c99abeeb51.
Este documento acompanha os dez arquivos de referência preparados antes de conhecer o código existente. Eles estão preservados em [referencia-original/](referencia-original/), inclusive o AGENTS.md e os prompts daquela proposta. **Não são instruções de recriação do projeto.** O AGENTS.md da raiz continua sendo a instrução operacional existente. Leia este plano e AUDITORIA.md antes de executar uma nova tarefa. Não execute os prompts originais literalmente: eles partem de uma arquitetura diferente.

## Decisões de compatibilidade
- Preservar React, Vite, TypeScript, Tailwind e os componentes próprios; não instalar shadcn/ui apenas para cumprir a proposta.
- Preservar Express, Prisma, PostgreSQL, autenticação, React Query, armazenamento local/S3 e Docker existentes. Não trocar para Fastify/SQLite nem recriar o repositório.
- O uso principal é pessoal. Manter a autenticação e o compartilhamento existentes sem expandir para um LMS comercial. Não remover dados ou recursos implementados sem autorização. Antes de uso remoto, definir explicitamente se cadastro público e compartilhamento serão permitidos.
- Usar [guia visual original](referencia-original/docs/LAYOUT.md) como referência de experiência e organização; adaptar os tokens ao sistema de temas existente (ambos os temas, dark/light). Nome/paleta são propostas, não mudanças obrigatórias.
- Usar [requisitos originais](referencia-original/docs/REQUISITOS.md) e [validação](referencia-original/docs/VALIDACAO.md) como backlog de produto, reconciliando divergências antes de implementar. O roadmap e PROGRESSO originais são uma fotografia do projeto hipotético vazio; não declarar suas tarefas concluídas sem evidência. Registrar progresso real em documento de acompanhamento separado.

## Ordem de execução recomendada
| Etapa | Escopo | Gate |
|---|---|---|
| A0 — Baseline | Inspecionar scripts, isolar PostgreSQL de testes e storage temporário; execução reproduzível; documentar resultados | Testes existentes, typecheck, lint, build; falhas registradas; nenhum acesso a produção |
| A1 — Segurança e dados | Corrigir perfil com allowlist, mídia privada e autorização coerente, upload por streaming com limites, rotação de sessão, configuração privada, proteção contra perda de arquivos | Request specs reais de cadastro, login/refresh, owner/view/edit/sem acesso, upload/range, substituição com falha e concorrência |
| A2 — Fluxo de estudos | Corrigir cadastro/401, contrato API, salvamento periódico e final de posição, conclusão, duração, cache por identidade e progresso derivado; responsividade e player único | Reabrir aula restaura posição; conclusão não reverte; CRUD atualiza todas as telas; navegação mobile e teclado; testes de regressão |
| A3 — MVP de produto | Biblioteca pesquisável/paginada, gerenciamento separado dos cursos, módulos/categorias, materiais iniciais, lixeira e restauração | CRUD real, ordenação estável, migração preservando cursos/aulas e arquivos, testes e UX validada |
| A4 — Produtividade | Anotações com timestamp, favoritos, histórico, estatísticas, configurações e backup/restauração verificáveis | Dados e progresso consistentes; restaurar backup em ambiente isolado |

A1 e A2 podem ser subdivididas em PRs pequenos. Não avançar com dados reais antes de proteger storage e autorização. Não usar estado de checkbox do roadmap original como evidência. A auditoria é estática; reproduzir cada problema antes de declarar que foi corrigido.

## Instrução para o OpenCode
Leia AGENTS.md, AUDITORIA.md e este documento; consulte os guias originais pertinentes e a documentação técnica existente. Faça uma análise inicial das evidências, proponha testes de integração com banco real isolado e serviços externos simulados, valide o baseline e trabalhe nos itens priorizados. Não reescreva componentes funcionais apenas por estilo. Mantenha testes que revelem bugs; não enfraqueça critérios. Não realize deploy, operações sobre banco real, push ou merge sem autorização. Após cada etapa, relate comandos e resultados reais, pendências e próxima tarefa. Mudanças de schema exigem migration revisada e autorização para execução em ambientes não descartáveis.
