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

## Evidência e limites
Commits de implementação: 77b8f59, dd068b4, a8082c7, 78d6ff6, 9a279e9, 782303e, 9186f33, 1e33a55 e revisões subsequentes no PR.
Inspeção estática dos arquivos e comparação das revisões via GitHub: realizada. Clone local bloqueado por resolução DNS neste ambiente; Docker/PostgreSQL não disponíveis. Testes, lint, typecheck, build, integração e interface no navegador: NÃO VERIFICADOS. A suíte não foi declarada aprovada. Nenhuma migração ou seed foi executado, nenhum dado do usuário foi acessado.

## Próxima tarefa obrigatória
Validar o PR #2 em ambiente com Node, npm e Docker. Executar os gates em docs/VALIDACAO.md e corrigir as falhas reais antes de ampliar o schema. Não mesclar os PRs enquanto houver falha bloqueante ou evidência insuficiente.

## Pendências de produto
Módulos, categorias, lixeira/restauração, anotações, favoritos, materiais, histórico, estatísticas, configurações e backup/restore não estão implementados nesta entrega. Reprodução automática da próxima aula, metadados/duração confiáveis, E2E, testes de falhas de storage, CI e revisão visual abrangente dependem de validação e continuidade. A exclusão permanece definitiva, com confirmação; não simular lixeira.
