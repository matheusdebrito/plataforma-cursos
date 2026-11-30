# Pacote de referência — Minha Biblioteca

Este pacote contém especificações e prompts, não a aplicação pronta. O objetivo é orientar a criação de um LMS pessoal por um agente de código no OpenCode.

## Como utilizar
1. Crie uma pasta exclusiva para o projeto (ou use um repositório vazio) e extraia o ZIP dentro dela. A raiz deve conter `AGENTS.md`, os prompts e `docs/`.
2. Abra essa pasta como workspace no OpenCode, selecione Beam Free e o modo/agente que permite edição de arquivos e execução de comandos (Build, se disponível).
3. Cole o conteúdo de `PROMPT-INICIAL.md` no chat. Revise permissões solicitadas pelo OpenCode. Não conceda acesso além do workspace sem necessidade.
4. Para continuar em outra sessão, cole `PROMPT-CONTINUACAO.md`. O agente deve retomar pelo `docs/PROGRESSO.md` e validar o estado real do repositório.
5. Ao passar o gate P2, teste pessoalmente o MVP. P3 e P4 acrescentam recursos de produtividade e refinamento.

## Conteúdo
- `AGENTS.md`: regras permanentes do agente. A documentação oficial do OpenCode explica sua descoberta na raiz: https://opencode.ai/docs/instructions
- `PROMPT-INICIAL.md` e `PROMPT-CONTINUACAO.md`: instruções de execução e retomada.
- `docs/REQUISITOS.md`: escopo funcional e requisitos rastreáveis.
- `docs/ARQUITETURA.md`: stack, módulos, persistência, contratos e segurança.
- `docs/LAYOUT.md`: tokens, identidade visual, mapa de rotas, wireframes e componentes.
- `docs/ROADMAP.md`: tarefas, fases e gates.
- `docs/VALIDACAO.md`: critérios de aceite, testes e revisão.
- `docs/PROGRESSO.md`: registro inicial, a ser atualizado pelo agente.

## Premissas que você pode revisar antes de começar
Nome provisório Minha Biblioteca, tema escuro, execução local de um único usuário, SQLite e arquivos de vídeo em disco local, links HTTPS diretos sem proxy, cursos organizados por módulos. Não há suporte inicial a hospedagem pública, login, streaming de sites protegidos ou transcodificação. Se você quiser hospedar em VPS, aprove antes um escopo de autenticação, segurança de mídia e implantação.

A documentação não foi validada por execução de código porque ainda não existe aplicação. O modelo deve criar o código e demonstrar os resultados de cada etapa; não há garantia de que concluirá todas as fases em uma única sessão.
