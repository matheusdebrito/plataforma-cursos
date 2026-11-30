# Roadmap operacional

A ordem e os requisitos seguem PLANO-DE-CONTINUACAO.md e referencia-original/docs/REQUISITOS.md; não recriar a aplicação. Estado atualizado em PROGRESSO.md.

| Etapa | Estado | Próximo gate |
|---|---|---|
| A0 — Baseline | Harness e testes adicionados; execução pendente | Instalação limpa, typecheck, lint, format:check, build, Vitest, PostgreSQL real |
| A1 — Segurança e dados | Correções de alto impacto implementadas, não verificadas | Request specs, upload privado, concorrência e falhas de storage; revisão de sessão e ACL |
| A2 — Estudos | Dashboard, player, persistência, temas e navegação implementados, não verificados | Reprodução real, retomada, CRUD, acessibilidade, responsividade |
| A3 — MVP de produto | Biblioteca e gerenciamento implementados; restante pendente | Módulos/categorias com migração revisada, materiais, lixeira/restauração |
| A4 — Produtividade | Pendente | Anotações, favoritos, histórico, estatísticas, configurações, backup e restauração ensaiada |

Não utilizar "implementado" como sinônimo de "validado". Cada etapa exige evidências no PR.
