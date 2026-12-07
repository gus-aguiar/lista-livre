# QA de usabilidade no celular — Ciclo 1, medição DEPOIS

- Data: 2026-12-07, entre 20:31 e 20:45 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: os mesmos de [roteiro-ancoras.md](roteiro-ancoras.md). Antes = números de [ciclo-1.md](ciclo-1.md). Prints: [prints-ciclo-1-depois/](prints-ciclo-1-depois/).
- **Quedas do servidor nesta rodada: nenhuma registrada.** Nenhuma resposta 4xx/5xx nas seis tarefas nem nas revalidações. Houve um evento não confirmado, descrito em "Quedas".

## Aviso sobre os segundos

O script de automação do ciclo 1 se perdeu no reinício e foi reescrito. As esperas fixas depois de cada ação ficaram mais curtas (0,4 a 2,5 s). Por isso **a queda nos segundos não pode ser atribuída às mudanças do app**: parte é do script. Os toques seguem a mesma regra e são comparáveis. Os segundos desta rodada passam a ser a referência para o ciclo 2.

## (a) Tabela ANTES x DEPOIS

| Tarefa                              | Concluiu antes | Concluiu depois | Toques antes | Toques depois | Seg. antes | Seg. depois | Hesitações / erros depois                                                                                                                            |
| ----------------------------------- | -------------- | --------------- | ------------ | ------------- | ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1 Prova de 10 questões + cabeçalho | sim            | sim             | 25           | 25            | 37         | 27          | 5 dos 24 primeiros cartões não eram de Matemática; ainda precisa da página 2 (+1 toque). Sem filtro de série.                                        |
| T2 Simulado ENEM de uma área        | sim (12)       | sim (12)        | 23           | 22            | 27         | 20          | Sem queda desta vez. Continua 1 toque por questão; não há atalho para adicionar várias.                                                              |
| T3 Lista com gabarito no final      | sim            | sim             | 12           | 12            | 19         | 13          | `#porcentagem` ainda abre com questão de Linguagens; 4 dos 12 cartões fora de Matemática.                                                            |
| T4 Reabrir lista salva e trocar 2   | sim            | sim             | 20           | 20            | 42         | 24          | "Abrir" ainda não mostra a lista (+1 toque em "Ver lista"). A busca **não** voltou zerada desta vez: 1 dos 20 toques (refazer `#energia`) foi à toa. |
| T5 Mandar a lista para um colega    | parcial        | **sim**         | 8            | 8             | 13         | 8           | Fecha dentro do app com "Enviar para um colega" → "Copiar link". Aberto em aba limpa, o link trouxe título e as 3 questões.                          |
| T6 Questões com figura e de um ano  | parcial        | **sim**         | 9            | 9             | 17         | 10          | Ano: 4 toques, 12 de 12 cartões de 2019. Figura: caixa nos filtros, 146 de 470; 12 de 12 cartões com selo. Na 1ª página não havia Matemática nem CN. |

Notas de contagem:

- T1: mesmas 10 questões do ciclo 1. Os resultados mudaram um pouco: ENEM 2023 Q141 (voltou, agora com figura) e Q160 aparecem na primeira página; não foram adicionadas, para manter a comparação.
- T2: 22 toques é o caminho limpo. A nota do ciclo 1 dizia "sem o 502 seriam 21"; contando de novo, o caminho sem queda tem 22 (Filtros 1, área 2, prova 2, Ver N 1, 12 questões, Ver lista 1, título 1, Visualizar 1, Imprimir 1). O ganho real da T2 é 1 toque, não 2.
- T4: os 20 toques seguem o roteiro. O caminho necessário hoje foi de 19, porque a busca `#energia` continuou na tela depois de recarregar e reabrir. No ciclo 1 a recarga caiu num 502 e a busca voltou zerada; não sei se uma coisa causou a outra.
- T5: 8 toques até "Link copiado". Abrir o link como colega ficou fora da medição.
- T6: o roteiro pede abrir o primeiro cartão de Ciências da natureza ou Matemática. Com o filtro de figura, a primeira página de 2019 só tinha Linguagens e Ciências humanas; abri o último cartão (Ciências humanas, Q59). Mesmo número de toques.

## (b) O que cada mudança tirou ou não tirou

### 1. "Enviar para um colega" (T5) — tirou a fricção 2 do ciclo 1

- Observado: o botão está na folha da lista. Sem compartilhar nativo (caso do Chromium emulado), abre a janela "Enviar para um colega" com o link e o botão "Copiar link". Ao copiar, a janela fecha sozinha e aparece "Link copiado. Cole na conversa com seu colega." O texto copiado é igual ao link da lista.
- Colega em aba limpa: a página abre já com a lista na tela, título "Lista para colega", as 3 questões na mesma ordem e o aviso "Lista recebida: Lista para colega · 3 questões". A prévia de impressão do colega mostra as 3 questões. Nenhum toque para chegar à lista.
- Colega que já tinha um rascunho de 2 questões: aparece a pergunta "Abrir a lista que você recebeu?", avisando que a lista em andamento será trocada, com "Abrir a lista recebida" e "Continuar com a minha lista". Não troca sem perguntar.
- Com um compartilhar **simulado** na automação, o app chamou o compartilhar do aparelho com o texto `Lista de exercícios "Lista grande" (12 questões), feita no Lista Livre. Toque no link para abrir:` mais o link, e a janela "Copiar link" não apareceu.
- Não tirou: nada do pedido ficou de fora. A T5 passou de parcial para sim com os mesmos 8 toques (antes eles terminavam num .docx baixado).
- Não verificado: a folha de compartilhar real do Android/iPhone, o envio real por WhatsApp ou e-mail e o link aberto dentro do navegador do WhatsApp.
- Prints: `T5-01` a `T5-08`.

### 2. "Só questões com figura" e selo "Com figura" (T6) — tirou a fricção 3 do ciclo 1

- Observado: a caixa fica nos filtros, logo abaixo de "Ano da prova". Com 2019 marcado, o botão passou de 470 para "Ver 146 questões". Os 12 cartões da primeira página tinham o selo.
- O selo confere: abri 30 cartões em três buscas (2019, `probabilidade` em 2019 e `#porcentagem`) e em todos o selo bateu com a presença de figura na questão (0 divergências).
- Extra observado: o cartão com figura mostra uma miniatura da figura. Isso cobre a fricção 7 do ciclo 1: os 6 cartões de `probabilidade` que tinham prévia vazia (2013 Q146; 2011 Q46, Q163, Q170, Q171; 2010 Q147) agora mostram selo e miniatura no lugar do vazio.
- Não tirou: os toques da T6 continuam 9, porque o roteiro ainda manda abrir uma questão para conferir a figura (2 toques). Com o selo e a miniatura, essa conferência deixou de ser necessária; sem ela seriam 7.
- Sobra: Caixa 2025 Q26 e Q27 têm selo, 34 caracteres de prévia e nenhuma miniatura. Não verifiquei se a miniatura de 105 px de altura é legível num celular real.
- Prints: `T6-01` a `T6-04`, `REV-01-cartao-previa-so-figura.png`.

### 3. "Atualizando" em vez de erro durante 502 — não verificado em queda real

- Não houve queda real nesta rodada, então a mudança **não foi exercitada pelo servidor**.
- Com um 502 **simulado na automação** (6 s respondendo 502 em `/api/`): a busca mostrou "Atualizando…", "Atualizando o site…" e "O site está sendo atualizado. Volta sozinho em alguns segundos. Sua lista está guardada.", manteve os cartões anteriores esmaecidos e voltou sozinha com o resultado certo (578 questões) cerca de 0,6 s depois do fim do 502. Na folha de filtros o botão passou por "Buscando…", depois "Atualizando…", e voltou a "Ver 25 questões" sozinho. Zero toques a mais, contra 2 no ciclo 1.
- Não tirou / não verificado: recarregar a página **durante** a queda (no ciclo 1 isso caiu na tela de erro do navegador, em inglês). Uma correção só na busca não alcança esse caso; não testei.
- Prints: `SIM-01` a `SIM-04` (todos de 502 simulado).

## Quedas

- Nenhuma resposta 502 nem falha de rede registrada entre 20:31 e 20:45 UTC.
- Evento não confirmado: às 20:33:17 UTC, na primeira tentativa da T1, o botão "Ver N questões" não apareceu em 8 s depois de escolher "Ensino médio" e a automação desistiu. Não capturei tela nem rede dessa tentativa. A tentativa seguinte (20:33:38) passou sem erro. Pode ter sido o botão preso em "Buscando…"; não sei. Essa tentativa foi descartada e não entra na contagem.

## (c) Fricções novas criadas pelas mudanças

### N1. "Enviar para um colega" fica fora da tela em lista longa — T5

- Com 12 questões, o botão está a 1.778 px do topo numa tela de 844: é preciso rolar a lista inteira para achá-lo. "Visualizar e imprimir" fica fixo no rodapé; "Enviar" não.
- Com 3 questões ele aparece cortado na borda de baixo.
- Custo: dúvida ("onde mando?") e rolagem; nenhum toque a mais.
- Prints: `T5-07-lista-de-12-enviar-fora-da-tela.png`, `T5-01-lista-com-enviar.png`.

### N2. O link não leva o cabeçalho — T5

- Com professor, escola e turma preenchidos, o link gerado só tinha as questões e o título. Não abri esse link até a prévia como colega; a conclusão vem do endereço.
- Custo: provavelmente nenhum quando o colega é de outra turma; se a pessoa manda para si mesma em outro aparelho, refaz o cabeçalho (4 toques). Registro como dúvida, não como erro.

### N3. O aviso roxo cobre "Salvar lista" por cerca de 3 s — T4, T5

- "Adicionada · N na lista" continuou na tela 3,4 s depois de abrir a lista, em cima do botão "Salvar lista". "Link copiado…" e "Lista recebida…" aparecem no mesmo lugar.
- Não é só das mudanças (o aviso de "Adicionada" já existia), mas os dois avisos novos caem no mesmo ponto.
- Custo: espera curta ou toque no aviso em vez do botão; não medi toque perdido.
- Prints: `T5-01-lista-com-enviar.png`, `T5-03-link-copiado.png`, `T5-04-colega-abre-o-link.png`.

## (d) Fricções que sobram, ranqueadas (abrem o ciclo 2)

### 1. Simulado se monta uma questão por vez — T2

- 12 toques para 12 questões; procurei e não há "adicionar todas" nem montagem automática. É a maior parcela de toques que sobra em qualquer tarefa (12 de 22).
- Projeção, não medida: 45 questões pediriam 45 toques e 3 trocas de página.
- Print: `T2-04-resultados-enem-natureza.png`.

### 2. Busca por assunto traz questões de outras áreas — T1, T3

- `probabilidade` + Ensino médio: 5 dos 24 primeiros cartões fora de Matemática (Linguagens e Ciências da natureza). `#porcentagem`: 4 de 12, e o primeiro cartão é de Linguagens.
- Custo: ler e pular cartões; +1 toque na T1 (página 2). Evitar com o filtro de área custa +2.
- Prints: `T1-03-resultados.png`, `T1-05-pagina-2.png`, `T3-01-chip-porcentagem.png`.

### 3. "Abrir" uma lista salva não mostra a lista — T4

- Depois de "Abrir", a janela fecha e a pessoa fica no banco com o aviso "Lista carregada."; precisa tocar "Ver lista" (+1 toque). A lista salva continua sem data ("QA ciclo 1 - Energia · 5 questões").
- O link recebido de um colega já abre a lista direto; "Abrir" em Minhas listas faz diferente.
- Prints: `T4-04-minhas-listas.png`, `T4-05-depois-de-abrir.png`.

### 4. "Enviar para um colega" fora da tela em lista longa — T5 (N1)

### 5. Sem filtro de série — T1

- O pedido é "para uma série"; a tela só tem nível. Dúvida, nenhum toque.
- Print: `T1-02-filtros.png`.

### 6. Não dá para apagar lista salva — T4 (limpeza)

- "Minhas listas" só tem "Abrir". Apaguei a lista de teste pela API (`DELETE`, 204; a listagem voltou vazia).

### 7. Aviso cobre "Salvar lista" por ~3 s — T4, T5 (N3)

### 8. Recarregar durante uma queda — T4

- Não reproduzido nem verificado hoje (ver mudança 3). Fica na lista porque a correção observada cobre a busca, não a recarga.

Saíram da lista em relação ao ciclo 1: "não há como mandar a lista" (2), "não há filtro nem marca de figura" (3) e "cartões com prévia vazia" (7, coberta pela miniatura). A fricção 1 (quedas 502) não apareceu, mas só deixou de ser observada: a causa das quedas continua não verificada.

## Revalidações fixas

- `probabilidade`, 10 páginas (120 cartões, 43 com selo): 11 cartões com prévia abaixo de 140 caracteres. Sete têm selo e miniatura (os 6 do ciclo 1 mais 2011 Q100). Sem miniatura: 2015 Q142 (119 caracteres), Unicamp 2025 Q48 (117), Caixa 2025 Q26 e Q27 (34, com selo).
- "Incluir gabarito no final" continua marcado depois de recarregar.
- ENEM 2022 Q141 (`jogo de bingo cartelas`): a questão abre com as figuras do enunciado e cinco alternativas em figura na mesma coluna (`REV-03-*`). Não reabri a figura ampliada nesta rodada.
- T3: gabarito com 5 respostas (B, D, A, D, A) no fim da prévia, no .docx baixado e no PDF gerado.
- T4: o segundo "Salvar lista" atualizou a mesma lista no servidor (mesmo identificador, 3 antigas + 2 novas).
- Erros de rede: nenhum.

## Observação fora do ciclo (conteúdo, para os extratores)

- Em `#energia` e `#porcentagem`, questões do ENEM 2023 de número 93, 96 e 109 aparecem com o rótulo "Ciências humanas"; a Q109 fala de aparelhos de musculação e tem `#fisica`. Pela numeração da prova (91 a 135 é Ciências da natureza) parece rótulo trocado. Não conferi na fonte.

## Não verificado

- Folha de compartilhar real do aparelho e envio real por WhatsApp/e-mail; link aberto no navegador interno do WhatsApp.
- "Atualizando" numa queda real do servidor; recarregar a página durante uma queda.
- O evento das 20:33:17 UTC (botão "Ver N questões" que não apareceu).
- Se o colega recebe ou não o cabeçalho (conclusão tirada só do endereço do link).
- Legibilidade da miniatura da figura em celular real.
- Teclado virtual real, diálogo de impressão do sistema, desempenho em celular médio e rede móvel, Safari do iPhone.
- Comportamento do .docx quando há deploy com a página aberta (trava 10 do ciclo 1).
- Causa das quedas 502 do ciclo 1.
