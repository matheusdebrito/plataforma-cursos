# Requisitos funcionais — LMS pessoal

## 1. Produto e escopo
Uma biblioteca privada, de um único estudante, que também é o administrador. Deve permitir cadastrar cursos próprios ou conteúdo para o qual o usuário tenha direito de uso, organizar módulos/aulas, assistir vídeos e retomar estudos. Não depende de IA em tempo de execução. Sem pagamentos, marketplace, certificados, turmas, professores como contas, permissões por papel, gamificação, chat ou serviços pagos.

**P1 + P2 = MVP utilizável.** P3 acrescenta produtividade; P4, refinamento e recuperação. P0 prepara a base. Todas as funcionalidades abaixo estão planejadas, mas uma fase não deve misturar dependências futuras sem necessidade.

Premissas revisáveis: uma pessoa, execução local, idioma pt-BR, tema escuro inicial, cursos em módulos, vídeos por arquivo ou URL HTTPS direta, armazenamento em disco local persistente. Não assumir acesso público. Não baixar vídeos de sites, burlar DRM ou implementar extração de YouTube. Autenticação remota é uma expansão a aprovar.

## 2. Cadastro e administração (P1)
| ID | Requisito |
|---|---|
| RF-01 | Criar, consultar, editar e listar cursos com título obrigatório, descrição, autor opcional, categoria opcional, nível opcional (iniciante/intermediário/avançado), capa opcional e timestamps. |
| RF-02 | Ao criar curso, criar um módulo inicial editável na mesma transação. Permitir módulos adicionais, renomear, reordenar e excluir mediante confirmação explícita se houver aulas. Se restar um único módulo, não permitir excluí-lo sem excluir o curso. |
| RF-03 | Criar, consultar, editar, mover, reordenar e excluir aulas dentro dos módulos. Campos: título obrigatório, descrição opcional e fonte de vídeo opcional até o cadastro ser completado. Permitir aulas sem vídeo, identificadas como pendentes. |
| RF-04 | Oferecer tela Gerenciar cursos com pesquisa, filtro por categoria/status, ações de editar conteúdo, abrir, arquivar, restaurar arquivo e excluir. Paginação ou lista simples conforme volume, sem downloads de todos os vídeos. |
| RF-05 | Exclusão de curso é reversível: mover para Lixeira, remover das listas normais e permitir restaurar. Confirmar mostrando nome e impacto. Preservar módulos, aulas, mídias e progresso. Exclusão permanente somente P4. Arquivar não é excluir nem concluir; cursos arquivados ficam acessíveis no filtro administrativo e podem ser desarquivados. |
| RF-06 | Criar, editar e excluir categorias. Nome obrigatório e único, ignorando espaços periféricos e caixa; ao excluir uma categoria em uso, confirmar e desvincular cursos (não excluí-los). |
| RF-07 | Enviar capa JPG/PNG/WebP e vídeo MP4/WebM por upload com feedback de progresso/erro; ou definir URL HTTPS direta de vídeo. Gerenciar substituição sem apagar um arquivo ainda referenciado. Sem upload obrigatório ao criar curso. |
| RF-08 | Reordenar módulos e aulas com botões de subir/descer (acessíveis). Drag and drop é melhoria opcional de P4; a ordenação persistida deve valer após recarregar. |

## 3. Estudar (P2)
| ID | Requisito |
|---|---|
| RF-09 | Tela inicial com retomar estudos (última aula acessada de curso ativo não concluído), cursos em andamento, recentes, concluídos e indicadores de cursos/aulas. Sem dados: mostrar CTA de cadastro. |
| RF-10 | Biblioteca com cards de cursos ativos, busca por título/autor, filtro por categoria, status de estudo (não iniciado/em andamento/concluído), ordenação por recentes e nome. |
| RF-11 | Detalhes do curso com capa, informações, progresso, lista de módulos/aulas e ação iniciar/continuar/revisar. Aulas sem vídeo podem ser abertas, mas exibem estado sem vídeo com link para edição. |
| RF-12 | Tela de aula com player, currículo lateral, aula atual destacada, botões anterior/próxima, voltar ao curso, título, descrição e ação de marcar/desmarcar conclusão. Player nativo com controles de volume, velocidade, seek e tela cheia quando suportados. |
| RF-13 | Persistir posição do vídeo (segundos) por aula, última abertura e conclusão no banco; restaurar posição após recarregar ou reabrir. Não marcar como concluída apenas por avançar a posição, e não desmarcar conclusão ao rever. Ao terminar naturalmente, marcar como concluída. Permitir conclusão manual inclusive de aula sem vídeo. |
| RF-14 | Exibir progresso calculado a partir de aulas existentes concluídas / total de aulas existentes; curso vazio tem 0%. Concluído só se total > 0 e todas concluídas. Alterações no currículo devem recalcular o progresso. |
| RF-15 | Ao clicar em continuar curso, escolher última aula acessada não concluída; se não houver, primeira não concluída na ordem; se todas concluídas, abrir primeira como revisão. Não navegar para aula removida. Ao concluir, oferecer próxima aula; reprodução automática opcional, respeitando preferências e políticas do navegador. |

## 4. Produtividade (P3)
| ID | Requisito |
|---|---|
| RF-16 | Criar, editar e excluir anotações de aula, com timestamp opcional capturado do player. Buscar e listar todas as notas em Minhas anotações. Clicar no timestamp abre a aula e posiciona o vídeo; tratar aula sem vídeo. Texto simples, sem HTML arbitrário. |
| RF-17 | Favoritar/desfavoritar cursos e aulas; tela de favoritos com acesso rápido e estado vazio. |
| RF-18 | Histórico de estudos com últimos acessos, aula, curso e data; permitir retomar. Não inventar tempo efetivamente estudado a partir da posição do vídeo. |
| RF-19 | Meu progresso com contagens verificáveis de aulas/cursos concluídos e evolução por datas de conclusão. Horas assistidas só se implementada medição explícita de tempo real de reprodução (sem contabilizar pausa, seek ou abas duplicadas); caso contrário, omitir e identificar a limitação. |
| RF-20 | Materiais complementares por aula: links HTTPS e anexos permitidos (PDF inicialmente); biblioteca de materiais, filtrada por curso. Exibir nome e tamanho, download seguro. |

## 5. Refinamento (P4)
| ID | Requisito |
|---|---|
| RF-21 | Configurações locais: tema escuro/claro, velocidade padrão e preferência de reprodução contínua. Persistir preferências; manter comportamento estável ao recarregar. |
| RF-22 | Lixeira: restauração e exclusão permanente com confirmação inequívoca e informação sobre perda de conteúdo e progresso. Somente eliminar arquivos sem referências, com estratégia de limpeza segura. |
| RF-23 | Backup e restauração de banco e mídias via procedimento offline documentado e, se viável, CLI local; tela de configurações explica o procedimento. Validar em diretório de teste, nunca sobrescrever dados reais sem backup e autorização. |
| RF-24 | Melhorias de layout, acessibilidade, teclado, reordenação por arrastar (se implementada), revisão de mídia/arquivos, documentação de execução e recuperação. |
| RF-25 | Duplicar curso somente como melhoria opcional, sem progresso, favoritos ou histórico; arquivos podem ser compartilhados por referência com proteção de exclusão. |

## 6. Regras transversais
- Requisitos de qualidade, segurança e responsividade são contínuos, não adiados até P4.
- Curso arquivado ou na lixeira não entra no dashboard, biblioteca, favoritos, histórico ou indicadores ativos. Restaurar recupera o conteúdo e progresso preservados; filtros administrativos continuam separados.
- Aulas e módulos removidos definitivamente eliminam registros dependentes com política transacional; confirmar impacto de aulas, notas, materiais e progresso. Não apagar mídias ainda referenciadas. Excluir um módulo com aulas requer confirmação específica.
- Título de curso, módulo ou aula: trim e 1–160 caracteres; descrição e notas com limite explícito (sugestão 10 mil caracteres). URLs externas: HTTPS absoluto sem credenciais embutidas. Campos obrigatórios precisam de mensagens claras.
- Estados: vazio, carregamento, sucesso, falha recuperável, not found, confirmação destrutiva, erro de validação, erro de upload/reprodução e prevenção de envio duplicado.
- Sem interfaces falsas: não disponibilizar botões de futuras fases que não funcionam. Rota planejada só entra na navegação quando utilizável.
- Distinguir duração do vídeo (metadado quando conhecido) de tempo assistido. Não inventar duração ou estatísticas. Progresso derivado, sem divergência entre telas.
