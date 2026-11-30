# Validação da entrega inicial (PR #2)

Todos os comandos abaixo estão **pendentes de execução** neste ambiente. Testes escritos não são testes aprovados. Executar a partir do checkout da branch de implementação, sem dados pessoais.

## Gates locais (Node >= 20, npm, Docker)
```bash
cd backend
npm ci
npm run prisma:generate
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:integration
cd ../frontend
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

O comando test:integration provisiona PostgreSQL descartável com imagem postgres:16-alpine, aplica migrations existentes apenas nesse banco, roda request specs com HTTP real, elimina o container criado e o diretório temporário. Requer Docker local em execução. Não usa .env de produção ou DATABASE_URL recebido. O vídeo fixture testa assinatura e Range, não codecs/reprodução. Não executar seed em banco pessoal.

## Cenários adicionados
- Perfil: campos protegidos rejeitados e registro intacto.
- Mídia privada: 401 sem sessão, negação para usuário externo, Range 206 para proprietário, VIEW permite assistir mas não excluir, remoção do compartilhamento bloqueia novo acesso.
- Progresso: posição e conclusão simultâneas preservam conclusão, inclusive posição zero; totais refletem adicionar e excluir aulas.
- Refresh concorrente: um único consumo e dois registros de token (original e sucessor).

## Verificações adicionais antes de aprovar
1. Corrigir qualquer erro de typecheck/build, lint/format ou teste, sem desabilitar checks.
2. Criar request specs adicionais para substituição com falha, rollback e concorrência de edição/reordenação; validar dados legados e reconciliação de mídia órfã.
3. Testar navegador desktop/mobile nos dois temas: menu, foco/teclado, CRUD, filtros, paginação, mensagens de erro, player MP4/WebM real, velocidade, fullscreen, pausa, troca de aula, reload, retomada em zero e finalização. Simular perda de conexão e troca de usuário.
4. Validar refresh e logout em duas abas, rate limiting, S3/MinIO privado, CSP/configuração de proxy e proteção de uploads. Validar que erros de rede não removem dados.
5. Registrar comandos, exit codes, número de testes, screenshots reais e limitações em PROGRESSO.md. Manter draft até gates aprovados.
