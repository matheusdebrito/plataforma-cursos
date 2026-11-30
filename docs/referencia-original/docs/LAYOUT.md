# Guia de design e layout — Minha Biblioteca

## 1. Direção visual
Nome provisório: **Minha Biblioteca**. Interface de biblioteca de estudos pessoal, com aparência de produto maduro: discreta, confortável para longas sessões, com foco no conteúdo. Inspiração conceitual: organização de um LMS, player com currículo lateral e densidade de um painel moderno. Não copiar identidade de marcas ou usar imagens de terceiros como requisito. O visual escuro é a premissa inicial, não uma decisão irreversível.

Princípios:
- Hierarquia clara, navegação estável e leitura confortável. O player e o conteúdo são protagonistas; a navegação administrativa é secundária.
- Evitar design genérico de landing page: sem hero gigante, gradientes chamativos, glassmorphism, excesso de sombras, emojis, animações decorativas, gráficos fictícios ou cards dentro de cards.
- Não exagerar na quantidade de bordas e badges. Usar cores semânticas com texto/ícone, não apenas cor.
- Interface em pt-BR com ações verbais: Novo curso, Continuar estudando, Editar curso, Adicionar aula, Salvar alterações, Mover para lixeira. Não usar texto placeholder como conteúdo definitivo.
- Usar ícones Lucide consistentes; não usar emojis como ícones de interface. Botão somente com ícone tem nome acessível e tooltip quando útil.

## 2. Design tokens
Usar variáveis CSS semânticas integradas ao tema shadcn/Tailwind, não hexadecimais espalhados em componentes. Os valores são referências iniciais ajustáveis para atingir contraste WCAG AA. Tema claro previsto para P4; implementar tokens agora, sem botão falso de tema.

| Token | Escuro inicial | Claro P4 | Uso |
|---|---|---|---|
| background | #101217 | #F7F8FA | fundo geral |
| sidebar | #14171E | #FFFFFF | navegação |
| surface | #191D25 | #FFFFFF | cards e painéis |
| surface-hover | #232936 | #F0F3F8 | hover e seleção neutra |
| border | #303746 | #D8DEE8 | separadores |
| foreground | #F2F4F8 | #18212F | texto principal |
| muted-foreground | #AAB4C4 | #536174 | textos auxiliares |
| primary | #9B91FF | #5645CD | ação principal, item ativo |
| primary-foreground | #141126 | #FFFFFF | texto sobre primary |
| success | #55D6A0 | #137A50 | concluído |
| warning | #F2C66D | #855700 | pendência/atenção |
| destructive | #FF8C92 | #B42332 | exclusão/erro |
| focus | #BBB4FF | #5645CD | foco visível |

- Fonte: sans-serif (Inter local se disponível; fallback system-ui/Segoe UI). Não depender de CDN externa. Corpo 14–16 px, line-height 1.5. Títulos de página 28–32 px/600, título de seção 18–20 px/600, card 15–16 px/600, legenda 12–13 px. Não usar texto muito pequeno para informações críticas.
- Escala 4, 8, 12, 16, 20, 24, 32, 40, 48 px; padding de página 32 px desktop, 24 tablet, 16 mobile. Cards 12 px de raio; inputs/botões 8 px; borda 1 px. Sombras suaves apenas em overlays.
- Altura de botões/inputs 40–44 px; alvos touch preferencialmente 44 x 44 px. Ícones de 18–20 px. Foco 2 px com offset; respeitar `prefers-reduced-motion`.
- Botões: primário preenchido, secundário com borda/contraste, ghost para ações auxiliares, destructive reservado a confirmação real. Um CTA principal por seção quando possível. Desabilitar envio enquanto pendente e explicar estados bloqueados.
- Progresso: barra fina de 5–7 px com valor textual e acessível; nunca depender só de cor. Exemplo: 4 de 12 aulas · 33%. Status sem números inventados.

## 3. Shell e navegação
Desktop (>= 1024 px): sidebar de ~248 px, topbar de ~60 px no conteúdo, largura restante flexível. Sidebar com marca simples (ícone BookOpen + Minha Biblioteca), grupos de navegação e rodapé de configurações quando disponível. Main com `min-width:0`, padding e max-width de aproximadamente 1440 px para dashboards; player pode usar toda a largura útil. Não criar scroll horizontal no body.

```text
┌─────────────────────────┬──────────────────────────────────────────────────┐
│ [livro] Minha Biblioteca│ Início                        [+ Novo curso]   │
│                         ├──────────────────────────────────────────────────┤
│ ESTUDOS                 │                                                  │
│  Início          [ativo]│             Conteúdo da página                   │
│  Meus cursos            │                                                  │
│  Meu progresso   (P3)   │                                                  │
│  Minhas notas    (P3)   │                                                  │
│  Favoritos       (P3)   │                                                  │
│  Histórico       (P3)   │                                                  │
│                         │                                                  │
│ GERENCIAMENTO           │                                                  │
│  Gerenciar cursos       │                                                  │
│  Categorias             │                                                  │
│  Materiais       (P3)   │                                                  │
│  Lixeira                │                                                  │
│                         │                                                  │
│  Configurações   (P4)   │                                                  │
└─────────────────────────┴──────────────────────────────────────────────────┘
```
Os marcadores P3/P4 são explicativos do wireframe e **não** aparecem na UI. Exibir somente rotas prontas. Novo curso é ação na topbar (ou CTA na tela), não precisa duplicar item de menu. Nas rotas de aula, usar modo de foco sem sidebar global: cabeçalho com Voltar ao curso e currículo lateral à direita; saída clara para biblioteca. Na fase P1, `/` redireciona a Gerenciar cursos até o dashboard real existir na P2.

Tablet (768–1023): sidebar global em drawer ou rail acessível, sem reduzir demais o conteúdo. Mobile (<768): topbar com menu hambúrguer, navegação em drawer, formulário em coluna única, cards em uma coluna quando necessário. Drawer tem foco preso, Escape e restauração de foco. Breakpoints são referências, não substituem testar os conteúdos reais.

## 4. Mapa de rotas e navegação
| Rota | Tela | Fase |
|---|---|---|
| `/` | Início / Dashboard | P2 (P1 redireciona) |
| `/courses` | Meus cursos (biblioteca) | P2 |
| `/courses/:courseId` | Detalhes do curso | P2 |
| `/courses/:courseId/lessons/:lessonId` | Ambiente da aula | P2 |
| `/manage/courses` | Gerenciamento | P1 |
| `/manage/courses/new` | Novo curso | P1 |
| `/manage/courses/:courseId/edit` | Editar curso | P1 |
| `/manage/courses/:courseId/curriculum` | Módulos e aulas | P1 |
| `/manage/courses/:courseId/lessons/new?moduleId=...` | Nova aula | P1 |
| `/manage/courses/:courseId/lessons/:lessonId/edit` | Editar aula | P1 |
| `/manage/categories` | Categorias | P1 |
| `/manage/trash` | Lixeira, restauração | P1; permanente P4 |
| `/progress` | Meu progresso | P3 |
| `/notes` | Minhas anotações | P3 |
| `/favorites` | Favoritos | P3 |
| `/history` | Histórico | P3 |
| `/manage/materials` | Biblioteca de materiais | P3 |
| `/settings` | Preferências e backup | P4 |

URLs reais com navegação SPA, refresh e back/forward funcionando. Breadcrumbs nas telas administrativas internas. Rotas com ID inválido, aula de outro curso ou curso na lixeira mostram erro amigável e link de retorno; nunca tela em branco. Rota de estudo de curso arquivado deve indicar estado e sugerir restaurar/abrir gerência.

## 5. Tela inicial (P2)
Conteúdo no desktop, após topbar. Evitar saudação gigante e espaços desperdiçados. Limitar listas a poucos itens e oferecer Ver todos. Os exemplos são apenas representação, não dados seed obrigatórios.

```text
 Início                                             [+ Novo curso]
 Sua biblioteca de estudos

 ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
 │ Cursos ativos    │ │ Em andamento     │ │ Aulas concluídas │
 │       12         │ │       4          │ │       38         │
 └──────────────────┘ └──────────────────┘ └──────────────────┘

 Continue de onde parou
 ┌─────────────────────────────────────────────────────────────────┐
 │ [capa 16:9]   Engenharia de Software                           │
 │               Módulo 2 · Aula 4 — Testes de integração         │
 │               ━━━━━━━━━━━────────  55%   [Continuar estudando] │
 └─────────────────────────────────────────────────────────────────┘

 Em andamento                                           Ver todos
 ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
 │      CAPA        │ │      CAPA        │ │      CAPA        │
 │ Título do curso  │ │ Título do curso  │ │ Título do curso  │
 │ Categoria        │ │ Categoria        │ │ Categoria        │
 │ 4/10 aulas  40%  │ │ 1/8 aulas   13%  │ │ 6/12 aulas  50%  │
 └──────────────────┘ └──────────────────┘ └──────────────────┘

 Adicionados recentemente                               Ver todos
 [cards...]                         Cursos concluídos [cards...]
```
Sem cursos: exibir bloco central compacto, ícone BookOpen, texto "Sua biblioteca ainda está vazia" e Novo curso. Sem histórico: CTA para abrir primeiro curso; não sugerir curso fantasma. Em mobile, indicadores em grid de 1–2 colunas, retomar com capa acima e CTA full-width quando necessário.

## 6. Biblioteca e card de curso (P2)
- Cabeçalho Meus cursos, subtítulo com contagem, botão Novo curso.
- Barra de busca por título/autor, filtros categoria e status e seletor de ordenação. Filtros com labels, botão limpar filtros e estado de nenhum resultado distinto de biblioteca vazia.
- Grid responsivo de cards (mín. ~250 px quando houver espaço, tipicamente 3 colunas em desktop, 2 tablet, 1 mobile). Capa 16:9 com object-fit cover, fallback neutro com ícone, sem fotos aleatórias. Título até duas linhas visualmente, texto completo acessível. Categoria, autor se presente, progresso e contagem. Badges discretos apenas quando informativos.
- Card leva aos detalhes; botão Continuar/Iniciar pode ser separado, sem links/botões aninhados. Ações administrativas não devem poluir biblioteca. Evitar layout que salta com capa ausente. Capa e imagem de fallback com alt adequado (decorativo se título adjacente).

## 7. Detalhes de curso (P2)
```text
 Meus cursos / Engenharia de Software
 ┌────────────────────────┐  Engenharia de Software
 │       CAPA 16:9        │  Categoria · Autor · Nível (se houver)
 └────────────────────────┘  Breve descrição real
                              4 de 12 aulas concluídas · 33%
                              ━━━━━━━─────────────────
                              [Continuar estudando]  [Editar curso]

 Conteúdo do curso                          3 módulos · 12 aulas
 ┌───────────────────────────────────────────────────────────────┐
 │ ▾ Módulo 1 — Fundamentos                        3/3 concluídas│
 │   [✓] 01 Introdução                                   12:30  │
 │   [✓] 02 Princípios                                   18:20  │
 │ ▾ Módulo 2 — Arquitetura                        1/4 concluídas│
 │   [▶] 04 Introdução à arquitetura                      20:05  │
 │   [○] 05 Testes de integração                           —    │
 └───────────────────────────────────────────────────────────────┘
```
Módulos em accordion com estado de expansão previsível; módulo da aula atual aberto. Duração só quando conhecida, senão omitir ou traço com rótulo acessível. Aula concluída tem check + nome acessível. Sem aulas: CTA Adicionar aulas. Tela mobile empilha capa e detalhes e mantém currículo integral.

## 8. Tela de aula (P2; notas e materiais P3)
É a tela mais importante. Sem a sidebar global para maximizar vídeo. Cabeçalho compacto com Voltar ao curso, nome do curso e progresso; controlar foco e retorno. Área principal e currículo lateral com rolagem própria no desktop quando altura permite. Player responsivo em 16:9, sem esticar além do necessário, fundo preto; utilizar controles nativos acessíveis em vez de reimplementar um player. Não autoplay por padrão.

```text
┌───────────────────────────────────────────────────────────────────────────────┐
│ ← Voltar ao curso   Engenharia de Software              4/12 aulas · 33%    │
├─────────────────────────────────────────────────────┬─────────────────────────┤
│                                                     │ Conteúdo do curso       │
│ ┌─────────────────────────────────────────────────┐ │ ━━━━━━━──────  33%      │
│ │                                                 │ │ ▾ Módulo 1              │
│ │                 PLAYER 16:9                     │ │   ✓ 01 Introdução       │
│ │                                                 │ │   ✓ 02 Princípios       │
│ │ ▶  04:23 ━━━────────── 20:05  volume  1x  ⛶    │ │ ▾ Módulo 2              │
│ └─────────────────────────────────────────────────┘ │   ▶ 04 Arquitetura      │
│ Aula 05 — Testes de integração                      │ [▶ 05 Testes       ]   │
│ [← Anterior]   [✓ Marcar concluída]   [Próxima →]   │   ○ 06 Contratos        │
│                                                     │ ▸ Módulo 3              │
│ Sobre a aula | Anotações (P3) | Materiais (P3)       │                         │
│ Descrição / conteúdo real                           │                         │
└─────────────────────────────────────────────────────┴─────────────────────────┘
```
- Colunas desktop: conteúdo flexível e currículo ~320–360 px; manter vídeo com largura utilizável. Abaixo de ~1024 px de largura total, currículo vai para seção/accordion abaixo do player; não escondê-lo sem alternativa. Mobile: navegação anterior/próxima e conclusão com wrap; botões sem corte, player inline, currículo abaixo. Tela cheia usa API nativa do player.
- Aula atual com borda/indicador e `aria-current`; check de conclusão separado. Mostrar retorno à lista sem perder progresso. Não abrir vídeo automaticamente ao reentrar. Ações anterior/próxima respeitam ordem entre módulos; desabilitar apenas nos limites e informar quando não há próxima.
- Vídeo pendente: bloco de aspecto 16:9 com "Esta aula ainda não tem vídeo" e Editar aula, mantendo descrição e currículo. Vídeo incompatível/URL indisponível: mensagem específica, Tentar novamente e Editar aula, sem apagar progresso. Carregamento com skeleton não bloqueia toda a página.
- Posição retomada: aviso discreto e opção de reiniciar; falha de autosave: aviso pequeno persistente com tentativa de salvar. Não exibir sucesso enquanto ainda não persistiu. P3: tabs reais; nota com timestamp, botão Usar tempo atual, lista de notas e ações editar/excluir; materiais com links e download.

## 9. Gerenciamento (P1)
```text
 Gerenciar cursos                                   [+ Novo curso]
 Organize os cursos da sua biblioteca
 [Buscar cursos...]   [Categoria v]   [Ativos v]   [Limpar]
 ┌────────────────────────────────────────────────────────────────────┐
 │ Curso                  Categoria     Módulos/Aulas   Status   Ações │
 │ [img] Engenharia       Tecnologia       3 / 12       Ativo     [...]│
 │ [img] Inglês           Idiomas          5 / 25       Ativo     [...]│
 └────────────────────────────────────────────────────────────────────┘
```
Tabela sem scroll horizontal global; em mobile usar lista de cards/linhas empilhadas, mantendo todas as ações. Ações principais Editar e Conteúdo visíveis ou fáceis de acessar; menu de contexto para Arquivar, Restaurar e Mover para lixeira. Abrir curso só P2. Feedback após ações, atualização da lista real e estado vazio. Lixeira separada; status de arquivamento não confundir com andamento de estudos.

### Novo/editar curso
Formulário em coluna com largura confortável (~800 px) ou 2 colunas quando há espaço. Breadcrumb, título, texto auxiliar. Seção Informações (título, descrição textarea, autor, categoria, nível) e Capa (preview 16:9, upload/remover). Botões Cancelar e Salvar curso (novo) / Salvar alterações (edição). Após criar, ir ao currículo com módulo inicial e CTA Adicionar aula. Se sair com alterações não salvas, avisar. Erros inline e foco no primeiro inválido; campos não somem ao falhar.

### Editor de currículo
```text
 Gerenciar cursos / Engenharia / Conteúdo          [Editar informações]
 Módulos e aulas                                       [+ Novo módulo]
 ┌───────────────────────────────────────────────────────────────────┐
 │ ▾ Módulo 1 — Fundamentos     [↑] [↓] [Renomear] [...]             │
 │   [play] Introdução              Vídeo cadastrado [↑] [↓] [...]  │
 │   [play] Princípios              Sem vídeo        [↑] [↓] [...]  │
 │   [+ Adicionar aula]                                              │
 └───────────────────────────────────────────────────────────────────┘
 ┌───────────────────────────────────────────────────────────────────┐
 │ ▾ Módulo 2 — Arquitetura       ...                                │
 │   Nenhuma aula. [+ Adicionar aula]                               │
 └───────────────────────────────────────────────────────────────────┘
```
Ações de mover aula (seletor de módulo), reordenar, renomear e excluir, com confirmação e feedback. Usar botão acessível subir/descer desde P1; drag and drop opcional depois. Não depender de hover para ações. Último módulo não removível: explicar motivo. Ordenação só exibir estado confirmado ou rollback em falha.

### Novo/editar aula
Título, descrição, módulo selecionado, tipo de fonte (Sem vídeo / Enviar arquivo / URL direta). Exibir apenas campos relevantes, upload com nome/tamanho/progresso/cancelamento quando possível. Em edição, indicar mídia atual; confirmação ao substituir; opção remover vídeo. Preview se houver vídeo; não fazer fetch automático de URL pelo servidor. Materiais em P3. Ação Salvar e voltar ao currículo. Validar URL e formatos; mostrar limite real configurado.

### Categorias e lixeira
Categorias: lista compacta com nome, cursos vinculados, editar e excluir; diálogo informa que cursos não serão removidos. Lixeira: nome, data de exclusão, Restaurar; P4 oferece Excluir permanentemente em confirmação forte. Não confundir fechar modal com confirmar. Após destruir, devolver foco a ação vizinha/estado vazio.

## 10. Telas P3/P4
- Meu progresso: cards de contagem real, evolução por dia/semana de aulas concluídas quando há dados, lista de cursos em andamento. Se gráfico útil, usar CSS/SVG acessível com alternativa textual; sem dependência de chart pesada sem benefício. Não exibir horas estimadas como horas reais.
- Minhas anotações: busca por texto/curso, agrupamento por curso/aula, timestamp clicável, editar/excluir. Favoritos: tabs Cursos/Aulas com dados reais e remover favorito. Histórico: lista cronológica de acessos, link de retomar.
- Materiais: filtro por curso, nome/tipo/tamanho (se arquivo), curso/aula, abrir link/download. Permitir gestão pela aula, não criar upload solto sem vínculo.
- Configurações: tema, velocidade padrão, autoplay, informações sobre armazenamento e backup/restauração offline. Não prometer botão de restaurar se a implementação for procedimento manual. Confirmações de operações destrutivas em modal com texto explícito.

## 11. Componentes reutilizáveis e estados
- `AppShell`, `PageHeader`, `Sidebar`, `Breadcrumbs`, `CourseCard`, `ProgressBar`, `ModuleAccordion`, `LessonRow`, `VideoPlayer`, `FileUpload`, `FormField`, `EmptyState`, `ErrorState`, `ConfirmDialog`, `LoadingSkeleton`, `StatusLabel`. Criar somente quando efetivamente usados; evitar abstrações prematuras.
- Loading: skeleton com dimensões semelhantes; preservar filtros e navegação. Empty: explicar e oferecer ação relevante. Erro: mensagem em pt-BR, retry onde faz sentido, não ocultar erros de persistência. Not found: retorno seguro. Validação: label + mensagem associada por `aria-describedby`; erros também perceptíveis sem cor.
- Toasts para sucesso ou erro transitório; feedback junto ao formulário para falhas de edição. Mensagens devem ser anunciadas apropriadamente. Foco visível; menus/modais pelo teclado; ESC fecha sem confirmação; não prender foco fora de dialogs.
- Usar semântica HTML (`main`, `nav`, `header`, títulos ordenados, tabelas para dados tabulares, labels reais). Evitar div clicável. Testar zoom 200%, navegação por Tab/Enter/Escape e leitor de tela de forma básica. Não criar atalhos globais de player que interceptam digitação em campos. Preferir controles nativos; se acrescentar atalhos, documentar.

## 12. Critérios de qualidade visual
- Testar viewport 375x812, 768x1024, 1024x768, 1440x900, além de conteúdo longo e zoom. Sem sobreposição de sidebar, texto cortado, botões fora do viewport ou scroll horizontal no body.
- Conferir telas vazias, preenchidas e com erro usando dados reais de teste. Capa ausente, títulos longos, categoria longa, módulo sem aula, aula sem vídeo e falha de vídeo.
- Verificar consistência dos tokens, espaçamentos, estados hover/focus/disabled, contraste e contraste do texto dentro de badges. Se valores iniciais falharem contraste, ajustar tokens e registrar.
- Capturar screenshots das rotas principais pelo Playwright para revisão local, sem usar imagens reais privadas. Se não houver ferramenta de inspeção visual, declarar checagem visual manual pendente; screenshot ou teste de largura não prova qualidade estética por si só.
- Não declarar o layout concluído apenas porque compila. Verificar interação e navegação, inclusive refresh e voltar, além de aderência ao fluxo e aos wireframes.
