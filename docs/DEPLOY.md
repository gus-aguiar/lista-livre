# Deploy

O lista-livre roda numa VPS, atrás do Caddy compartilhado, num container só. Código e acervo sobem separados, e nenhum dos dois precisa de root: o deploy entra como o usuário `ops` (`ssh vps-ops`) e só consegue chamar, via `sudo`, o script `lista-livre-deploy`, que valida a própria entrada. A fonte desse script e a instalação estão em `vitrine-kit/infra/ops-deploy`.

## Pré-requisitos (no PC)

- Docker, `rsync` e `curl`.
- Entrada `vps-ops` no `~/.ssh/config`, com a chave do `ops`.
- Para o acervo: `data/bank.json`, `data/manifest.json` e `data/media` gerados (`npm run bank`).

## Código

```bash
deploy/deploy.sh code
```

1. Monta a imagem `lista-livre:<sha>` a partir do **commit** em `HEAD` (via `git archive`): arquivo não commitado ou não rastreado no checkout não entra. O script recusa o deploy se o commit não estiver no `origin/main`: mescle antes.
2. Envia só essa tag para a VPS (`docker save | gzip | ssh vps-ops sudo lista-livre-deploy <sha>`). O script da VPS recusa tar com qualquer outro nome de imagem.
3. Na VPS, o script guarda uma cópia do volume de dados em `/var/backups/deploy/lista-livre/`, sobe com `docker compose up -d --no-build --wait` e, se o container não ficar saudável, volta sozinho para a imagem anterior.
4. O `deploy.sh` faz o smoke público (`/api/health` com `"status":"ok"` e `/` com 200). Se falhar, pede o rollback.

O container reinicia durante a troca. Desde 2026-12-07 a borda Caddy segura o pedido por até 15 segundos enquanto ele volta (`lb_try_duration`, configurado pelo vitrine-kit em todos os sites), então o visitante espera em vez de ver 502; o vitrine-kit mediu 569 pedidos sem 502 durante um seed do lista-livre. Se o reinício passar de 15 segundos, o app mostra "Atualizando…" e repete a busca sozinho por cerca de um minuto.

## Acervo (lote de dados)

```bash
deploy/deploy.sh seed
```

Sincroniza `data/bank.json`, `data/manifest.json` e `data/media` com `/opt/lista-livre/seed.incoming/` (só o que mudou trafega) e chama `lista-livre-deploy seed`, que publica, reinicia e espera o container ficar saudável. O seed anterior fica em `seed.prev-<UTC>` (dois guardados).

O acervo anterior atende enquanto o novo carrega. Depois do reinício, o servidor abre o arquivo que já usava (`/data/acervo/acervo-<id>.sqlite`) e monta o novo ao lado, numa thread de prioridade baixa, lendo o `bank.json` uma questão por vez. O novo só assume depois de conferido: total de questões nas três tabelas, uma questão a cada 500 comparada com o `bank.json`, integridade do arquivo e pelo menos metade do total que está no ar. Se algo falhar, o anterior continua e o `deploy.sh` pede o `seed-rollback`. O arquivo anterior fica guardado, então voltar é só abri-lo.

`/api/health` mostra o estado em `acervo`: `pronto`, `carregando` (o anterior atende) ou `erro` (o novo foi recusado). Cada etapa da carga sai no log com tempo e memória, em linhas `[acervo]`.

Enquanto o novo carrega, as figuras já são as do seed novo: uma figura retirada dele some também para o acervo anterior durante esse intervalo.

## Voltar atrás

| Situação                   | Comando                          |
| -------------------------- | -------------------------------- |
| Imagem nova com problema   | `deploy/deploy.sh rollback`      |
| Lote de dados com problema | `deploy/deploy.sh seed-rollback` |
| Ver o que está no ar       | `deploy/deploy.sh status`        |

O rollback de código garante só a versão imediatamente anterior. Para algo mais antigo, faça `git checkout <commit>` e `deploy/deploy.sh code`.

Códigos de saída do script da VPS: 2 argumento inválido, 3 deploy em andamento, 4 tar recusado, 5 falhou (rollback feito), 6 disco ou snapshot.

## O que ficou com o root

O arquivo do compose, o arquivo de ambiente (`.env`), a borda Caddy, os volumes e o cron na VPS são do root, de propósito: quem troca o compose define montagens e privilégios do container. O `deploy.sh` não envia mais o `compose.yaml`. Se o `compose.yaml` deste repositório mudar, abra o PR e peça ao hub (Gustavo) que aplique na VPS; o deploy de código sozinho não leva a mudança.
