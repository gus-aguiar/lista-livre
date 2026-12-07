# Roteiro das 6 tarefas-âncora (QA de usabilidade no celular)

Repetir **igual** em todo ciclo. Se a tela mudar e um passo deixar de existir, siga o caminho que a tela oferecer e anote a diferença no relatório do ciclo.

## Ambiente

- Site: https://lista.72-60-148-65.sslip.io
- Chromium via Playwright, celular emulado: 390x844, escala 2, toque ligado, `isMobile`, pt-BR, user agent de Android/Chrome.
- Cada tarefa começa numa **aba limpa** (contexto novo do navegador: sem rascunho, sem listas salvas).
- Sem ler o código: só o que a tela mostra.
- Persona: professor(a) de escola pública, pouco tempo, celular médio, pouca intimidade com tecnologia.

## Como contar

- **Toque** = 1 para cada tap em botão, chip, caixa de marcar ou item de lista.
- **Campo preenchido** = 1 (tocar no campo e digitar o texto inteiro conta 1).
- **Caixa de seleção nativa** (`select`) = 2 (abrir e escolher).
- Rolar a tela e recarregar a página **não contam**.
- Toques gastos por erro do servidor (fechar aviso, "Tentar de novo") **contam** e são anotados à parte.
- Toques errados do script de automação **não contam** e são anotados.
- **Segundos** = soma do tempo de execução dos comandos da automação na tarefa (inclui as esperas fixas de 0,4 a 3 s depois de cada ação). Não é tempo humano; serve só para comparar ciclos. Tempo perdido em espera de seletor errado da automação é descontado.
- **Concluiu**: sim / parcial / não. "Parcial" quando o resultado sai mas falta um pedaço do pedido ou ele depende de algo fora do app.

## T1 — Prova de 10 questões de um assunto para uma série, impressa com cabeçalho da escola

**O roteiro da T1 mudou no ciclo 4, por decisão do hub, em dois pontos.** (A) O caminho passou a ser o "Montar prova para mim", no lugar de buscar e adicionar uma a uma. (B) A tarefa ganhou uma segunda lista na mesma aba, para o cabeçalho lembrado entrar na medição. Toques e segundos da T1 até o ciclo 3 não são comparáveis com os do ciclo 4 em diante. O roteiro antigo está guardado no fim desta seção.

**Os passos mudaram de novo no ciclo 5** (o ciclo mexeu só na T1): (A) o cabeçalho é preenchido dentro da janela "Montar prova para mim", sem abrir "Cabeçalho e instruções"; (B) a segunda prova começa pelo botão "Montar outra prova", na barra do topo da prévia. Os passos do ciclo 4 estão logo abaixo dos atuais, para referência.

Primeira prova:

1. "Montar prova para mim" (abaixo da busca).
2. Na janela: Assunto `probabilidade`; no bloco "Para o cabeçalho da prova", Professor(a) `Prof. Teste`, Escola `Escola Estadual Modelo`, Turma `2º B`. Nível "Médio" e quantidade "10" já vêm marcados; se não vierem, tocar e anotar.
3. "Montar prova". A folha abre com as 10 questões inteiras, título automático e cabeçalho "preenchido".
4. "Visualizar e imprimir" → "Imprimir / salvar PDF".

Segunda prova, na mesma aba:

5. "Montar outra prova" (barra do topo da prévia).
6. Na janela: Assunto `porcentagem`; campo "Outra turma" `3º A` (professor e escola devem aparecer numa linha com "Mudar"; se não aparecerem, preencher e anotar).
7. "Montar prova". O site deve avisar que a prova anterior ficou guardada em Listas.
8. "Visualizar e imprimir" → "Imprimir / salvar PDF".
9. Limpeza (fora da medição): apagar pela tela a prova que ficou guardada em Listas.

Passos do ciclo 4, só para referência: primeira lista = "Montar prova para mim" → Assunto → "Montar prova" → "Cabeçalho e instruções" → três campos → "Concluir" → "Visualizar e imprimir" → "Imprimir / salvar PDF" (10 toques); segunda lista = "Voltar ao editor" → "Criar outra lista" → "Começar uma lista vazia" → "Montar prova para mim" → Assunto → "Montar prova" → "Cabeçalho e instruções" → Turma → "Concluir" → "Visualizar e imprimir" → "Imprimir / salvar PDF" (11 toques).

Reportar os toques e os segundos da 1ª e da 2ª lista **separados**.

Fora da contagem: conferir as 10 sugeridas como leigo (são do assunto? repetidas? vêm marcadas as que não trazem a palavra?), dizer se dá para conferir a prova inteira na folha, sem abrir a prévia, e, quando o ciclo pedir, usar "Trocar por outra" e dizer se a substituta serve.

Critério: cada prévia mostra escola, título, professor, turma e 10 questões do assunto; a impressão é acionada nas duas.

Roteiro antigo (ciclos 1 a 3), só para referência:

1. Campo de busca: `probabilidade`.
2. Filtros → Nível de ensino: botão `Médio` → botão "Ver N questões". **Mudou no ciclo 3**: o nível era uma caixa de seleção (`Ensino médio`, 2 toques) e virou três botões (Fundamental, Médio, Superior); agora conta 1 toque.
3. Adicionar pelos cartões, na ordem em que aparecem, só as de **Matemática** que tratam de probabilidade, até 10. No ciclo 1: ENEM 2023 Q138, Q143, Q168; 2022 Q137, Q141; 2021 Q142; 2020 Q142, Q157; (próxima página) 2019 Q159; 2018 Q150. **A lista de exemplo mudou no ciclo 2** (a busca passou a trazer primeiro a área dominante): ENEM 2023 Q138, Q141, Q143, Q160, Q168; 2022 Q137, Q141; 2021 Q142; 2020 Q142, Q157, todas na primeira página. Vale a regra, não a lista: se a tela mudar de novo, siga a ordem da tela e anote.
4. "Ver lista" → título `Prova de Probabilidade`.
5. "Cabeçalho e instruções" → Professor(a) `Prof. Teste`, Escola `Escola Estadual Modelo`, Turma `2º B` → "Concluir".
6. "Visualizar e imprimir" → "Imprimir / salvar PDF".

## T2 — Simulado do ENEM de uma área

1. Filtros → Área ou disciplina: `Ciências da natureza`.
2. Prova: `ENEM` (primeira opção) → "Ver N questões".
3. Adicionar as **12 questões da primeira página**, uma a uma. Desde o ciclo 2 existe o botão "Adicionar as 12 desta página": usar o botão (1 toque) e anotar.
4. "Ver lista" → título `Simulado ENEM - Ciências da Natureza`.
5. "Visualizar e imprimir" → "Imprimir / salvar PDF".

Critério: prévia com 12 questões do ENEM da área. Anotar se existir atalho para adicionar várias de uma vez ou montar o simulado inteiro (45 questões).

## T3 — Lista de exercícios com gabarito no final

1. Chip `#porcentagem`.
2. Adicionar as 5 primeiras questões de **Matemática**. No ciclo 1: ENEM 2023 Q157, Q161, Q167; 2022 Q163, Q167.
3. "Ver lista" → título `Lista de Porcentagem`.
4. "Visualizar e imprimir" → marcar "Incluir gabarito no final".
5. "Baixar .docx" → "Imprimir / salvar PDF".

Critério: gabarito com 5 respostas no fim da prévia, no .docx e no PDF.

## T4 — Reabrir uma lista de ontem e trocar 2 questões

1. Chip `#energia` → adicionar as 5 primeiras questões.
2. "Ver lista" → título `QA ciclo N - Energia` → "Salvar lista".
3. Recarregar a página (não conta).
4. Aba "Listas" → "Abrir" na lista salva.
5. "Ver lista" → remover os itens 1 e 2 → "Fechar lista".
6. Chip `#energia` → adicionar as 2 primeiras questões que **ainda não estavam** na lista (no ciclo 1: ENEM 2023 Q109 e Q115; no ciclo 2, com a nova ordem: Q120 e Q122; no ciclo 3: Q117 e Q118).
7. "Ver lista" → "Salvar lista".
8. Limpeza (fora da medição): apagar a lista de teste **pela tela** (desde o ciclo 4: "Listas" → "Apagar" → "Apagar"), dizer quantos toques custou e conferir que a listagem ficou vazia. O que segue vale só se a tela não tiver como. Se a tela não tiver como, apagar pela API com a sessão do navegador (`DELETE /api/lists/<id>`) e conferir que a listagem ficou vazia.

Critério: a lista reaberta tem as 3 antigas + 2 novas e o salvamento atualiza a mesma lista.

## T5 — Mandar a lista para um colega

1. Chip `#tecnologia` → adicionar as 3 primeiras questões.
2. "Ver lista" → título `Lista para colega`.
3. Procurar, na lista e na prévia, qualquer ação de compartilhar, enviar, copiar link ou WhatsApp. Se existir, usar.
4. Se não existir: "Visualizar e imprimir" → "Baixar .docx" (o envio do arquivo fica fora do app).

Critério: "sim" só se o app entregar algo enviável sem sair dele (link ou folha de compartilhar). Só download = "parcial".

## T6 — Achar questões com figura e questões de um ano específico

1. Filtros → Ano da prova: `2019` → "Ver N questões". Conferir que os 12 cartões são de 2019.
2. Filtros de novo: procurar filtro de figura/imagem. Se existir, usar.
3. Se não existir: "Fechar filtros" → campo de busca `figura`.
4. "Ver questão" no primeiro cartão de Ciências da natureza ou Matemática para conferir a figura → fechar.

Critério: ano = filtro funciona; figura = "sim" só com filtro ou marca de figura no cartão; busca pela palavra = "parcial".

## Revalidações fixas (fora da medição)

- Buscar `probabilidade` e percorrer até 10 páginas: listar cartões com prévia vazia ou com menos de 140 caracteres.
- Marcar "Incluir gabarito no final", recarregar e conferir se continua marcado.
- Abrir ENEM 2022 Q141 (busca `jogo de bingo cartelas`): alternativas em figura alinhadas com a letra; ampliar figura.
- Anotar todo erro 4xx/5xx de rede com horário.
