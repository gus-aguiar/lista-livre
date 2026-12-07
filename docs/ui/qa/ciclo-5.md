# QA de usabilidade no celular — Ciclo 5

- Data: 2026-12-07, entre 22:01 e 22:05 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: [roteiro-ancoras.md](roteiro-ancoras.md), com os passos da T1 atualizados neste ciclo. Antes = coluna "depois" de [ciclo-4.md](ciclo-4.md). Proposta: [proposta-ciclo-5.md](proposta-ciclo-5.md). Prints: [prints-ciclo-5/](prints-ciclo-5/).
- **Rodada única**, com uma ressalva: a T1 foi jogada duas vezes. Na primeira, a automação procurou o campo "Outra turma" pelo jeito errado e parou no meio da segunda prova (erro meu, não do site). A primeira prova dessa tentativa já tinha dado os mesmos 8 toques e 8,5 s. Corrigi só esse seletor e rejoguei a T1 em aba limpa; os números abaixo são da rejogada completa. T2 a T6 foram jogadas uma vez.
- **Quedas do servidor: nenhuma.** Nenhuma resposta 4xx/5xx nem falha de rede.

## Roteiro e script

- **T1**: passos novos (cabeçalho dentro da janela; segunda prova por "Montar outra prova"). O script da T1 foi reescrito para esses passos, com as mesmas esperas por tipo de ação do ciclo 4 (0,4 s em campo, 0,8 s em abrir janela, 1,5 s em montar, 2,5 s na prévia, 1,5 s em imprimir). Os segundos da T1 são comparáveis com os do ciclo 4 no sentido de "mesmo relógio, caminho mais curto".
- **T2 a T6**: mesmo roteiro, script e esperas. Mudou só o título digitado na T4.

## (a) Tabela ANTES x DEPOIS

| Tarefa                             | Concluiu antes | Concluiu depois | Toques antes | Toques depois | Seg. antes | Seg. depois | Hesitações / erros depois                                                                       |
| ---------------------------------- | -------------- | --------------- | ------------ | ------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------------- |
| T1 **1ª prova**                    | sim            | sim             | 10           | **8**         | 10         | 9           | Cabeçalho preenchido na própria janela; a folha já abre com "preenchido".                       |
| T1 **2ª prova**, mesma aba         | sim            | sim             | 11           | **6**         | 12         | 8           | "Montar outra prova" na prévia; professor e escola numa linha; turma digitada em "Outra turma". |
| T2 Simulado ENEM de uma área       | sim (12)       | sim (12)        | 11           | 11            | 12         | 12          | Nada mudou.                                                                                     |
| T3 Lista com gabarito no final     | sim            | sim             | 12           | 12            | 13         | 13          | Nada mudou.                                                                                     |
| T4 Reabrir lista salva e trocar 2  | sim            | sim             | 19           | 19            | 23         | 23          | Nada mudou.                                                                                     |
| T5 Mandar a lista para um colega   | sim            | sim             | 8            | 8             | 8          | 8           | Nada mudou.                                                                                     |
| T6 Questões com figura e de um ano | sim            | sim             | 9            | 9             | 10         | 10          | Nada mudou.                                                                                     |

**Regra do hub para este ciclo** (pausa se a T1 render menos de 2 toques): a T1 rendeu **2 toques na primeira prova e 5 na segunda**; a T1 inteira foi de 21 para 14 toques e de 22 para 16 segundos. A regra de pausa não foi acionada.

Notas de contagem:

- 1ª prova (8): Montar prova para mim 1, assunto 1, professor 1, escola 1, turma 1, Montar prova 1, Visualizar 1, Imprimir 1.
- 2ª prova (6): Montar outra prova 1, assunto 1, Outra turma 1, Montar prova 1, Visualizar 1, Imprimir 1. Usar o botão da turma lembrada ("2º B") no lugar de digitar custaria o mesmo 1 toque.
- T4: 19 pelo roteiro, 18 necessários. Limpeza pela tela: 3 toques a partir do banco (4 no meu caso, com a folha aberta); a listagem do servidor ficou vazia. Desta vez não cheguei a ler o aviso "Lista apagada." (li a tela 1,5 s depois e ele não estava).
- T1, limpeza (fora da contagem): a "Prova de Probabilidade (10)" que o site guardou em Listas foi apagada pela tela; listagem vazia depois.
- T6: abri o último cartão (Ciências humanas, Q59), como antes.

## (b) O que cada mudança tirou ou não tirou

### A. Cabeçalho dentro da janela "Montar prova para mim" — tirou 2 toques da primeira prova

- Observado: a janela tem o bloco "Para o cabeçalho da prova" com Professor(a), Escola e Turma. Depois de "Montar prova", a folha abre com o selo "preenchido" e a prévia sai com escola, professor e turma.
- Tirou: abrir e concluir "Cabeçalho e instruções".
- Não tirou: os três campos da primeira vez (3 dos 8 toques).
- Prints: `T1-L1-01-janela-montar.png`, `T1-L1-01b-janela-preenchida.png`, `T1-L1-02-folha-montada.png`.

### B. "Montar outra prova" na prévia — tirou 5 toques da segunda prova

- Observado: o botão fica na barra do topo da prévia. A janela abre com "Prof. Teste · Escola Estadual Modelo" numa linha com "Mudar", a turma "2º B" como botão (não marcada) e o campo "Outra turma". Ao montar: "Prova montada: 10 questões de Matemática. A anterior está guardada em Listas.", com "Desfazer". A prova anterior apareceu mesmo em Listas, com as 10 questões.
- Tirou: "Voltar ao editor", "Criar outra lista", "Começar uma lista vazia" e os 2 toques de abrir e concluir o cabeçalho.
- Não verificado: "Mudar"; montar sem escolher turma; "Desfazer" depois de montar a segunda.
- Prints: `T1-L1-04-previa.png`, `T1-L2-01-janela-montar.png`, `T1-L2-01b-janela-preenchida.png`, `T1-L2-02-folha-montada.png`.

### C. Folha com as questões inteiras e "Mostrar só a lista" — tirou a ida e volta à prévia

- Observado: a prova montada abre na folha com enunciado, figura e alternativas de cada questão, e "Trocar por outra" embaixo de cada uma. Havia 9 figuras visíveis na folha de `porcentagem`. Um toque em "Mostrar só a lista" (no topo da folha) fecha todas, e o botão vira "Ler as questões inteiras".
- **Dá para conferir a prova inteira sem abrir a prévia?** Sim. Li as 10 de `porcentagem` na folha, com figura e alternativas, e o botão de troca está ali mesmo. A fricção 1 do ciclo 4 (ler num lugar, trocar no outro) saiu.
- **A folha comprida atrapalha achar "Visualizar e imprimir"?** Não. A folha de 10 questões tem 9.727 px de rolagem (cerca de 13 telas), mas "Visualizar e imprimir", "Salvar lista" e "Enviar para um colega" ficam fixos no rodapé, a 727 e 783 px do topo, sem rolar.
- O que a folha comprida custa: "Mostrar só a lista" fica no topo; quem já rolou até a questão 7 precisa voltar ao começo para fechar tudo. Título e "Cabeçalho e instruções" também ficam lá em cima.
- Não usei "Trocar por outra" neste ciclo (não foi pedido).
- Prints: `T1-FOLHA-01-questao-inteira.png`, `T1-FOLHA-02-questao-marcada.png`, `T1-FOLHA-03-so-a-lista.png`.

### D. "Fala em …" / "Não fala em …. Entrou por …" e ordem pela palavra — tirou as fora do tom

- Observado em `probabilidade`: "As 10 falam em “probabilidade”." e cada questão com "Fala em “probabilidade”.". As mesmas 10 do ciclo 4.
- Observado em `porcentagem`: "8 das 10 falam em “porcentagem”. 2 entraram por palavra parecida e estão marcadas." As 8 primeiras têm "Fala em “porcentagem”."; as duas últimas vêm com destaque amarelo: "Não fala em “porcentagem”. Entrou por “percentual”." (2023 Q157) e "…Entrou por “desconto”." (2022 Q167).
- Prints: `T1-L2-02-folha-montada.png`, `T1-FOLHA-02-questao-marcada.png`.

## (c) Opinião de leigo sobre a sugestão

Li as 10 de `porcentagem` na folha, sem abrir a prévia.

- **As três que achei fora do tom no ciclo 4 ainda entram?** Não. 2018 Q137 e 2017 Q136 (juros compostos) e 2021 Q141 (expressão algébrica) não estão mais entre as 10. Nenhuma das 10 fala em juros.
- **O que entrou**: 2023 Q167, 2022 Q163, 2020 Q167, 2018 Q168, 2014 Q175, 2010 Q162, 2009 Q164, 2018 Q177 e, marcadas, 2023 Q157 e 2022 Q167. Todas de Matemática, nenhuma repetida.
- **São do assunto?** Na minha leitura, sim. As que consegui ler até a pergunta pedem "a porcentagem da redução", "o intervalo das porcentagens", "a porcentagem da área", "o percentual de estudantes" ou comparam valores com desconto. Não resolvi nenhuma.
- **As marcadas**: as duas me pareceram tão de porcentagem quanto as outras (uma pede um percentual, a outra é de desconto em loja). A marca não atrapalha, mas aqui avisou de questões que eu manteria. O texto da marca é honesto: diz qual palavra achou, não diz que a questão é ruim.
- **O que mudou para pior, se a pessoa esperava "uma de cada ano"**: agora há duas de 2023, duas de 2022 e duas de 2018, e entraram 2010 e 2009. A frase "uma questão de cada ano" saiu da folha, mas a janela ainda diz "O site escolhe questões de anos diferentes".
- `probabilidade`: mesmas 10 do ciclo 4, uma por ano de 2023 a 2014, todas pedem probabilidade.

**Veredito:** melhorou. A prova de `porcentagem` deixou de trazer as três que eu trocaria, dá para conferir tudo na folha e as duas provas saem impressas com cabeçalho em 14 toques. Eu imprimiria as duas depois de passar o olho nas figuras.

## (d) Fricções novas criadas pelas mudanças

### N1. O botão da turma lembrada parece um campo já preenchido

- Na segunda janela, "2º B" aparece numa caixa larga, com o texto centralizado, logo acima do campo "Outra turma", que tem a mesma forma. Nenhuma turma vem marcada, mas a caixa com "2º B" pode ser lida como "a turma já está posta".
- Não testei o que sai impresso se a pessoa não toca em nada (montar sem turma).
- Print: `T1-L2-01b-janela-preenchida.png`.

### N2. A janela ficou alta

- Na primeira prova são quatro campos e dois grupos de botões numa tela só; "Montar prova" continua visível no fim. Com o teclado real aberto, parte disso fica coberta: não verificado em aparelho.
- Print: `T1-L1-01b-janela-preenchida.png`.

### N3. Provas guardadas sozinhas se acumulam em Listas

- Cada "Montar outra prova" guarda a anterior no servidor. É o que protege o trabalho, e a tela avisa. Para quem monta várias, "Minhas listas" enche; apagar custa 3 toques por lista.

### N4. A marca amarela avisou de duas questões que servem

- Ver a opinião de leigo. Custo: leitura a mais; nenhum toque.

## (e) Fricções que sobram, ranqueadas (abrem o ciclo 6, se houver)

### 1. Três campos de cabeçalho na primeira prova — T1

- 3 dos 8 toques. É digitação inevitável na primeira vez; da segunda em diante some. Não vejo como tirar sem deixar a prova sair sem cabeçalho.

### 2. Botão da turma parece campo preenchido — T1 (N1)

- Dúvida, nenhum toque. Risco de prova impressa sem turma: não verificado.

### 3. Filtro de figura não chega na disciplina — T6

- Igual desde o ciclo 3: 2019 com figura abre só com Linguagens e Ciências humanas; Matemática pede +3 toques pelo filtro de área.

### 4. "Mostrar só a lista" e o título ficam no topo de uma folha de 13 telas — T1

- Só pesa para quem quer reordenar ou renomear depois de ler.

### 5. Provas guardadas se acumulam — T1 (N3)

### 6. Recarregar durante uma queda — T4

- Não reproduzido nem verificado desde o ciclo 1.

Saíram da lista: conferir exigia ir e voltar à prévia (1), cabeçalho custava 5 de 10 (2, agora 3 de 8), segunda prova custava 3 toques antes de começar (3) e sugestões fora do tom em `porcentagem` (5).

Sobre o roteiro, não sobre o app: a T4 ainda tem 1 toque à toa e a T6 tem 2.

Leitura do placar: T2 a T6 não mudam há três ciclos, e na T1 o que sobra é digitação da primeira vez. As fricções 2 a 5 são de dúvida ou rolagem, não de toque.

## Não verificado

- "Trocar por outra" com a questão aberta; "Desfazer"; "Mudar"; montar sem turma; botão da turma lembrada.
- Figuras das questões no papel; se as 9 figuras da folha são todas as que deveriam aparecer.
- Montar com 5, 15 ou 20, outros níveis, assunto sem questões.
- Revalidações fixas do roteiro e casos de borda de ciclos anteriores (rodada única).
- Cabeçalho e turmas lembrados depois de fechar o navegador.
- Teclado virtual real sobre a janela, folha de compartilhar real, queda real do servidor, diálogo de impressão do sistema, celular médio real, rede móvel, Safari do iPhone.
