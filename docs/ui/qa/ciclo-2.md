# QA de usabilidade no celular — Ciclo 2

- Data: 2026-12-07, entre 21:02 e 21:12 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: [roteiro-ancoras.md](roteiro-ancoras.md). Antes = [ciclo-1-depois.md](ciclo-1-depois.md). Proposta: [proposta-ciclo-2.md](proposta-ciclo-2.md). Prints: [prints-ciclo-2/](prints-ciclo-2/).
- **Quedas do servidor: nenhuma.** Nenhuma resposta 4xx/5xx nem falha de rede nas seis tarefas, nos testes de borda e nas revalidações.

## Script e segundos

Usei o **mesmo script e as mesmas esperas** da medição anterior. O que mudou, exatamente:

- **T1**: só a lista das 10 questões (dado do script), pela regra do roteiro. As esperas e os passos são os mesmos; como a página 2 deixou de ser necessária, some um toque e a espera dele.
- **T2**: os 12 toques de "Adicionar" (espera de 0,6 s cada) viraram 1 toque no botão novo (mesma espera de 0,6 s). É a própria mudança; os segundos são comparáveis no sentido de "mesmo relógio, caminho mais curto".
- **T4**: nenhuma mudança no script; ele já pulava "Ver lista" se a folha estivesse aberta, e desta vez estava.
- **T3, T5, T6**: nenhuma mudança.
- Ajudante de leitura dos cartões (fora da contagem de tempo): passou a ignorar o botão "Adicionar as 12 desta página", que ele confundia com um cartão.

## (a) Tabela ANTES x DEPOIS

| Tarefa                              | Concluiu antes | Concluiu depois | Toques antes | Toques depois | Seg. antes | Seg. depois | Hesitações / erros depois                                                                                                        |
| ----------------------------------- | -------------- | --------------- | ------------ | ------------- | ---------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| T1 Prova de 10 questões + cabeçalho | sim            | sim             | 25           | **24**        | 27         | 23          | Os 24 primeiros cartões são de Matemática; as 10 saem da primeira página. Continua 1 toque por questão. Sem filtro de série.     |
| T2 Simulado ENEM de uma área        | sim (12)       | sim (12)        | 22           | **11**        | 20         | 13          | "Adicionar as 12 desta página" põe as 12 de uma vez, com "Desfazer" no aviso.                                                    |
| T3 Lista com gabarito no final      | sim            | sim             | 12           | 12            | 13         | 14          | `#porcentagem` agora abre com Matemática: 0 de 12 cartões fora da área (antes 4 de 12). Mesmas 5 questões, mesmos toques.        |
| T4 Reabrir lista salva e trocar 2   | sim            | sim             | 20           | **19**        | 24         | 23          | "Abrir" já mostra a folha da lista. A lista salva mostra "salva hoje às 18:04". O toque de refazer `#energia` continua à toa.    |
| T5 Mandar a lista para um colega    | sim            | sim             | 8            | 8             | 8          | 9           | "Enviar para um colega" está no rodapé fixo; o aviso "Link copiado" aparece no topo. O colega recebe título e as 3 questões.     |
| T6 Questões com figura e de um ano  | sim            | sim             | 9            | 9             | 10         | 11          | Nada mudou nesta tarefa. Os 2 toques de abrir e fechar a questão continuam no roteiro, embora o selo e a miniatura já respondam. |

Notas de contagem:

- T1: pela regra do roteiro, adicionei na ordem as de Matemática do assunto até 10: ENEM 2023 Q138, Q141, Q143, Q160, Q168; 2022 Q137, Q141; 2021 Q142; 2020 Q142, Q157. Todas trazem a palavra "probabilidade" no texto; não julguei uma a uma se o conteúdo é mesmo de probabilidade. A lista de exemplo do roteiro foi atualizada, com a anotação de que mudou. Duas questões mudaram em relação ao ciclo 1 (entraram 2023 Q141 e Q160; saíram 2019 Q159 e 2018 Q150).
- T3 e T5: 1 segundo a mais é oscilação de rede (0,1 s por ação); nenhum passo novo.
- T4: 19 toques seguindo o roteiro; o caminho necessário foi de 18, porque a busca `#energia` continuava na tela ao fechar a lista. Com a nova ordem, as 2 questões novas foram Q120 e Q122. O título digitado foi "QA ciclo 1 - Energia" (o script não foi alterado); a lista foi apagada no fim (`DELETE` 204, listagem vazia).
- T6: de novo não havia Matemática nem Ciências da natureza na primeira página de 2019 com figura; abri o último cartão (Ciências humanas, Q59).

## (b) O que cada mudança tirou ou não tirou

### 1. "Adicionar as 12 desta página" (T2) — tirou 11 toques

- Observado: o botão aparece acima dos cartões quando há busca ou filtro. Um toque pôs as 12 na lista; o aviso diz "12 adicionadas · 12 na lista" com "Desfazer"; o botão vira "As 12 desta página já estão na lista" e fica desativado. A prévia saiu com as mesmas 12 questões do ciclo anterior.
- Bordas testadas: com 3 já na lista, o botão diz "Adicionar as outras 9 desta página" e leva a 12; "Desfazer" voltou a 3. Na página 2, mais um toque levou a 24. Na tela inicial, sem busca nem filtro, o botão não aparece.
- "Desfazer" ficou 6,2 s na tela.
- Não tirou: escolher quantas. Para um simulado de 45 seriam 4 páginas (48 questões) e 3 a remover; isso é projeção, não medido.
- Prints: `T2-04-resultados-enem-natureza.png`, `T2-04b-aviso-desfazer.png`, `X-01-adicionar-as-que-faltam.png`.

### 2. Área dominante primeiro (T1, T3) — tirou a mistura de áreas

- Observado: `probabilidade` + Ensino médio mostra "Primeiro as de Matemática. As de outras áreas vêm depois." e os 24 primeiros cartões são de Matemática (antes, 5 de 24 eram de outras áreas). O total continua 112: nada saiu do resultado. `#porcentagem`: 0 de 12 fora de Matemática (antes 4 de 12).
- T1 perdeu o toque de "Próxima página". T3 não perdeu toque (já eram 12), mas a pessoa não precisa mais pular cartões.
- Não tirou: os 10 toques de adicionar da T1. O botão em massa não serve aqui, porque põe 12 e o pedido é 10; usar o botão e remover 2 na folha daria 3 toques no lugar de 10, mas não medi esse caminho.
- Prints: `T1-03-resultados.png`, `T3-01-chip-porcentagem.png`.

### 3. "Abrir" mostra a lista e a lista salva tem data (T4) — tirou 1 toque

- Observado: depois de "Abrir", a folha da lista já está na tela com as 5 questões; não precisei de "Ver lista". Em "Minhas listas" a linha diz "QA ciclo 1 - Energia · 5 questões · salva hoje às 18:04".
- O segundo "Salvar lista" atualizou a mesma lista no servidor (mesmo identificador; 3 antigas + 2 novas).
- Não tirou: "Minhas listas" continua só com "Abrir"; não há como apagar. Não vi como a data aparece para uma lista de outro dia ("ontem", data por extenso): não verificado.
- Prints: `T4-04-minhas-listas.png`, `T4-05-depois-de-abrir.png`.

### 4. "Salvar lista" e "Enviar para um colega" no rodapé fixo; aviso no topo (T5) — tirou as fricções N1 e N3

- Observado: com 12 questões, "Enviar para um colega" está a 783 px do topo numa tela de 844, sem rolar (antes, a 1.778 px). "Salvar lista" fica ao lado, abaixo de "Visualizar e imprimir".
- Com a folha aberta, "Link copiado. Cole na conversa com seu colega." aparece no topo e não cobre mais nenhum botão do rodapé.
- Continua valendo do ciclo anterior: o colega em aba limpa cai na lista aberta com título e as 3 questões; quem já tem rascunho recebe a pergunta antes de trocar; com compartilhar simulado, o app chama o compartilhar do aparelho com texto e link.
- Não tirou: os toques da T5 já eram 8 e continuam 8. O ganho é de dúvida e rolagem, não de toque.
- Não verificado: folha de compartilhar real do aparelho e envio real.
- Prints: `T5-01` a `T5-08`.

## (c) Fricções novas criadas pelas mudanças

### N1. As outras áreas ficam longe e a linha não oferece atalho

- Em `#energia` a tela diz "Primeiro as de Ciências da natureza. As de outras áreas vêm depois." O primeiro cartão de outra área (Ciências humanas) só aparece na **página 10 de 49**.
- No ciclo anterior, os três primeiros cartões de `#energia` eram de Ciências humanas. Um professor de Geografia que toca `#energia` agora precisa escolher a área nos filtros (+4 toques: Filtros, abrir o seletor de área, escolher, Ver N) ou ir até a página 10. A linha avisa, mas não é tocável.
- Não custou toque em nenhuma tarefa-âncora desta rodada (a T4 aceita qualquer área). Registro porque é efeito direto da mudança 2.
- Não verificado: como a área dominante é escolhida quando duas áreas têm quantidades parecidas.

### N2. O rodapé fixo empurra "Guardar em arquivo" e "Abrir arquivo" para a borda

- Com 3 questões, as duas ações aparecem cortadas no fim da tela, abaixo do rodapé novo. Nenhuma tarefa-âncora usa essas ações; não medi custo.
- Print: `T5-03-link-copiado.png`.

Não encontrei outra fricção nova. O aviso com "Desfazer" aparece embaixo, sobre os cartões do banco, e some sozinho em 6,2 s; não atrapalhou nenhum passo.

## (d) Fricções que sobram, ranqueadas (abrem o ciclo 3)

### 1. Prova de 10 questões ainda pede 10 toques de "Adicionar" e 5 de cabeçalho — T1

- A T1 é a tarefa mais longa que sobra: 24 toques, dos quais 10 são "Adicionar" um a um e 5 são do cabeçalho (abrir, três campos, concluir).
- O botão em massa só oferece a página inteira (12). Não há como dizer "as 10 primeiras".
- Não verificado: se o cabeçalho preenchido numa lista é lembrado na próxima (cada tarefa começa em aba limpa).
- Prints: `T1-04-adicionadas.png`, `T1-07-cabecalho.png`.

### 2. Outras áreas ficam longe, sem atalho — fricção nova N1

### 3. Sem filtro de série — T1

- O pedido é "para uma série"; a tela só tem nível. Dúvida que vem desde o ciclo 1; nenhum toque.
- Print: `T1-02-filtros.png`.

### 4. Não dá para apagar lista salva — T4 (limpeza)

- "Minhas listas" só tem "Abrir". Apaguei a lista de teste pela API.

### 5. Filtro de figura não ajuda a chegar na disciplina — T6

- 2019 com figura: a primeira página só tem Linguagens e Ciências humanas. Para ver Matemática é preciso somar o filtro de área (+2 toques). Não testei se a ordem por área dominante se aplica aqui (não há busca por texto).

### 6. Recarregar durante uma queda — T4

- Não reproduzido nem verificado, como no ciclo anterior.

Saíram da lista: simulado uma questão por vez (1), busca trazendo outras áreas (2), "Abrir" que não mostrava a lista e lista sem data (3), "Enviar" fora da tela (4) e aviso cobrindo "Salvar lista" (7).

Sobre o roteiro, não sobre o app: a T4 tem um toque que hoje é à toa (refazer `#energia`) e a T6 tem dois (abrir e fechar a questão para conferir a figura). Mantive os dois para não quebrar a comparação; se o roteiro for enxugado, T4 cai para 18 e T6 para 7 sem mudança no app.

## Revalidações fixas

- `probabilidade`, 10 páginas (120 cartões, 42 com selo): 10 cartões com prévia abaixo de 140 caracteres. Sete têm selo e miniatura. Sem miniatura: 2015 Q142 (119 caracteres), Unicamp 2025 Q48 (117), Caixa 2025 Q26 (34, com selo). Caixa 2025 Q27 não apareceu nas 10 primeiras páginas desta vez.
- "Incluir gabarito no final" continua marcado depois de recarregar.
- ENEM 2022 Q141: abre com as figuras do enunciado e cinco alternativas em figura na mesma coluna (`REV-03-*`).
- T3: gabarito com 5 respostas (B, D, A, D, A) no fim da prévia, no .docx e no PDF.
- Erros de rede: nenhum.
- Não refiz a conferência do selo "Com figura" contra a questão aberta (30 de 30 no ciclo anterior).

## Não verificado

- Folha de compartilhar real do aparelho e envio real por WhatsApp/e-mail.
- "Atualizando" numa queda real; recarregar a página durante uma queda.
- Data da lista salva em outro dia.
- Regra de escolha da área dominante em casos empatados.
- Se o cabeçalho é lembrado entre listas.
- Caminho "adicionar as 12 e remover 2" na T1 e simulado de 45 questões na T2 (projeções).
- Teclado virtual real, diálogo de impressão do sistema, celular médio real, rede móvel, Safari do iPhone.
