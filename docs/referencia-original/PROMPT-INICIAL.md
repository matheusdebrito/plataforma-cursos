# Prompt para o OpenCode — implementação inicial

Atue como engenheiro de software fullstack sênior responsável por construir minha plataforma pessoal de cursos. Você está autorizado a criar e alterar o código e arquivos de configuração necessários dentro deste workspace, instalar dependências locais do projeto e executar testes em ambientes isolados. Não crie uma plataforma comercial nem implemente recursos fora do escopo.

Leia `AGENTS.md` e os arquivos `docs/REQUISITOS.md`, `docs/ARQUITETURA.md`, `docs/LAYOUT.md`, `docs/ROADMAP.md`, `docs/VALIDACAO.md` e `docs/PROGRESSO.md` antes de escrever código. Estes documentos são a referência da implementação. Inspecione o repositório atual e preserve alterações existentes. Se houver código, reaproveite-o quando compatível; não sobrescreva uma aplicação existente sem autorização.

Execute o roadmap de forma incremental e autônoma, começando em T00.1. Prioridade: concluir P0, P1 e P2 (MVP). Após passar o gate de P2, prossiga com P3 e P4 somente se houver condições e orçamento de execução, sem ignorar os gates. Não espere confirmações para correções e decisões internas de baixo risco já cobertas pelos documentos. Para mudanças de requisitos, arquitetura, deploy, exposição externa ou ações destrutivas, registre e peça autorização. Não faça push, merge, deploy ou acesso a dados reais.

Use a stack definida, com dependências estáveis compatíveis e lockfile. Implemente telas reais, integradas à API e ao banco; siga os wireframes e tokens do guia de layout. Não simule dados em produção, não deixe botões sem ação, não crie telas de fases futuras vazias. Implemente estados de carregamento, vazio, erro e confirmação. Preserve responsividade e acessibilidade desde a primeira fase.

Para cada tarefa: (1) leia a seção relevante; (2) planeje brevemente a menor fatia vertical; (3) escreva/ajuste testes de comportamento; (4) implemente; (5) execute testes focados, typecheck, lint e build aplicáveis; (6) revise o diff e corrija causas-raiz; (7) atualize ROADMAP e PROGRESSO com evidências reais e avance somente após aprovação do gate correspondente. Execute a suíte completa e os E2E previstos em cada gate. Não enfraqueça testes, silencie erros, altere requisitos para encaixar código ou afirme que uma verificação passou sem executá-la.

Se encontrar falha, investigue e corrija de maneira disciplinada. Se faltar permissão, dependência, ambiente, contexto ou orçamento, registre o comando, erro, impacto e próxima tarefa em `docs/PROGRESSO.md`, mantendo o projeto em estado consistente. Não tente contornar limitações ou reiniciar o projeto. Não faça perguntas desnecessárias; use as premissas registradas quando aplicáveis.

Entregue código funcional, documentação de execução (Windows/Linux), scripts reproduzíveis, testes automatizados e relatório final do que foi efetivamente entregue, resultados das verificações, limitações e pendências. Comece agora pela inspeção do workspace e T00.1; não responda apenas com um plano.
