# Decisões técnicas

- DT01: Manter React/Vite/Tailwind, Express/Prisma/PostgreSQL, Docker e componentes existentes. Monólito modular, sem serviço adicional obrigatório.
- DT02: Aplicação pessoal, com autenticação e compartilhamento já existentes preservados. Sem novas funcionalidades comerciais. Portas de desenvolvimento em loopback; não expor publicamente sem nova revisão.
- DT03: Marca provisória Minha Biblioteca e tokens semânticos de cor do guia visual; manter temas claro/escuro, respeitar sistema até escolha explícita.
- DT04: Player HTML5 nativo para controle de volume, teclado e fullscreen do navegador; controles complementares de velocidade/seek. Posição persistida de modo serializado, backup local por usuário/aula, finalização independente. Browser shutdown é best-effort; testes reais pendentes.
- DT05: Mídia local entregue pela API com sessão HttpOnly e autorização em cada pedido. Não servir /uploads diretamente. S3/MinIO precisa bucket privado e configuração acessível; URL assinada dura 300s, podendo sobreviver temporariamente à revogação.
- DT06: Reaproveitar schema existente nesta etapa. Migration aditiva de revogação aplicada somente em banco descartável do CI; nenhuma migration aplicada em banco persistente. Em falhas de storage preferir arquivo órfão a referência quebrada; reconciliar e testar limpeza posteriormente.
- DT07: Refresh passou de GET a POST; frontend e backend precisam ser atualizados juntos. Access token ainda em localStorage; mitigar XSS e reavaliar migração para memória em etapa futura.
- DT08: Testes de integração criam container PostgreSQL novo com porta aleatória em loopback, credencial exclusiva, storage temporário e migrações existentes. Não usam DATABASE_URL externo. Nunca aplicar reset/seed a banco real.
- DT09: Cadastro e primeira sessão na mesma transação. Migração complementar corrige drift; nunca reescrever migration aplicada. Preparar backup e revisão antes de aplicar em banco persistente.
- DT10: Upload por conta, limite global por IP e limite dedicado de posição antes do middleware de autenticação. Casos de integração independentes; nenhum limite relaxado só para passar nos testes.
- DT11: Remediar dependências com lockfile realmente resolvido pelo npm e atualizar código/configuração de versões maiores quando necessário. Sem force/legacy-peer-deps ou desativação de auditoria. Storybook não tinha stories/configuração rastreadas; retirada da ferramenta ociosa reduz superfície de dependências. Frontend passa a Node 22; validar compatibilidade antes de merge.
