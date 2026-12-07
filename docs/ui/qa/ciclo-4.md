# QA de usabilidade no celular — Ciclo 4

- Data: 2026-12-07, entre 21:40 e 21:43 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: [roteiro-ancoras.md](roteiro-ancoras.md), com a T1 reescrita neste ciclo. Antes = coluna "depois" de [ciclo-3.md](ciclo-3.md). Proposta: [proposta-ciclo-4.md](proposta-ciclo-4.md). Prints: [prints-ciclo-4/](prints-ciclo-4/).
- **Rodada única**: cada tarefa foi jogada uma vez, sem tentativa descartada. Fora da contagem houve só o que o pedido mandou: duas trocas com "Trocar por outra" e a limpeza da T4 pela tela.
- **Quedas do servidor: nenhuma.** Nenhuma resposta 4xx/5xx nem falha de rede.

## Roteiro e script

- **T1: roteiro novo, por decisão do hub.** (A) Caminho "Montar prova para mim". (B) Segunda lista na mesma aba. O script da T1 foi escrito de novo, com as mesmas esperas por tipo de ação (0,4 s em campo, 0,8 s em abrir/fechar janela, 1,5 s em montar, 2,5 s na prévia, 1,5 s em imprimir). **Os segundos da T1 não são comparáveis com os do ciclo 3.** Os toques também medem outro caminho; ponho os dois lado a lado porque a tarefa é a mesma.
- **T2 a T6**: mesmo script e mesmas esperas. Mudou só o título digitado na T4 ("QA ciclo 4 - Energia") e, depois da medição da T4, a limpeza pela tela, contada à parte.
- As duas mudanças do roteiro estão anotadas em `roteiro-ancoras.md`; o roteiro antigo da T1 ficou guardado lá.

## (a) Tabela ANTES x DEPOIS

| Tarefa                                   | Concluiu antes | Concluiu depois | Toques antes | Toques depois | Seg. antes | Seg. depois         | Hesitações / erros depois                                                                                  |
| ---------------------------------------- | -------------- | --------------- | ------------ | ------------- | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| T1 Prova de 10 + cabeçalho, **1ª lista** | sim            | sim             | 23           | **10**        | 22         | 10 (não comparável) | Meta do hub (10) atingida. Nível "Médio" e "10" já vieram marcados. Título automático.                     |
| T1 **2ª lista**, mesma aba               | não existia    | sim             | —            | **11**        | —          | 12                  | 3 toques para chegar a uma lista vazia + 8 para montar, pôr a turma e imprimir. Professor e escola vieram. |
| T2 Simulado ENEM de uma área             | sim (12)       | sim (12)        | 11           | 11            | 12         | 12                  | Nada mudou.                                                                                                |
| T3 Lista com gabarito no final           | sim            | sim             | 12           | 12            | 13         | 13                  | Nada mudou.                                                                                                |
| T4 Reabrir lista salva e trocar 2        | sim            | sim             | 19           | 19            | 23         | 23                  | Nada mudou no caminho medido. Limpeza agora pela tela (ver abaixo).                                        |
| T5 Mandar a lista para um colega         | sim            | sim             | 8            | 8             | 8          | 8                   | Nada mudou.                                                                                                |
| T6 Questões com figura e de um ano       | sim            | sim             | 9            | 9             | 10         | 10                  | Nada mudou.                                                                                                |

Notas de contagem:

- T1, 1ª lista (10): Montar prova para mim 1, assunto 1, Montar prova 1, cabeçalho 5 (abrir, professor, escola, turma, concluir), Visualizar 1, Imprimir 1.
- T1, 2ª lista (11): Voltar ao editor 1, Criar outra lista 1, Começar uma lista vazia 1, Montar prova para mim 1, assunto 1, Montar prova 1, cabeçalho 3 (abrir, turma, concluir), Visualizar 1, Imprimir 1. A proposta falava em 8 "a partir da segunda lista"; são 8 depois que a lista vazia existe, mais 3 para chegar a ela.
- T1 inteira: 21 toques e 22 s para duas provas impressas com cabeçalho.
- T4: 19 toques pelo roteiro, 18 necessários (o toque de refazer `#energia` continua à toa). **Limpeza pela tela: 3 toques** a partir do banco ("Listas", "Apagar", "Apagar"). No meu caso foram 4, porque a folha da lista estava aberta depois de salvar e precisei fechá-la. A tela mostrou "Lista apagada." e a listagem do servidor ficou vazia.
- T6: abri o último cartão (Ciências humanas, Q59), como antes.

## (b) O que cada mudança tirou ou não tirou

### 1. "Montar prova para mim" (T1) — tirou 13 toques da primeira prova

- Observado: o botão fica logo abaixo da busca. A janela tem Assunto (com a dica "Ex.: probabilidade"), Nível de ensino (Fundamental, **Médio**, Superior) e Quantas questões (5, **10**, 15, 20), e a frase "O site escolhe questões de anos diferentes, com gabarito. Você confere e troca as que não quiser." "Montar prova" fica apagado enquanto o assunto está vazio.
- Depois de "Montar prova": a folha abre com 10 questões, título "Prova de Probabilidade", aviso "Prova montada: 10 questões de Matemática." com "Desfazer", e a frase "O site escolheu uma questão de cada ano, das provas mais novas para as mais antigas. Confira e troque as que não servirem." Cada questão tem "Trocar por outra".
- Tirou: a busca, o filtro de nível, os 10 toques de "Adicionar", "Ver lista" e o título (15 toques viraram 3).
- Não tirou: os 5 toques do cabeçalho na primeira lista, que agora são metade da tarefa.
- Prints: `T1-01-inicio.png`, `T1-L1-01-janela-montar.png`, `T1-L1-02-folha-montada.png`, `T1-L1-04-previa.png`.

### 2. Segunda lista com cabeçalho lembrado (T1) — o cabeçalho cai de 5 para 3 toques

- Observado: na segunda lista o selo diz "falta a turma"; ao abrir, Professor(a) e Escola já estavam preenchidos e a turma vazia. A prévia saiu com escola, professor, "Prova de Porcentagem" e a turma nova.
- "Começar uma lista vazia" fechou a folha sozinha e a barra mostrou 0 questões: a observação à margem do ciclo 3 (+1 toque para fechar) sumiu.
- Não tirou: os 3 toques para sair da prova impressa e chegar a uma lista vazia.
- Prints: `T1-L2-00-criar-outra-lista.png`, `T1-L2-01-janela-montar.png`, `T1-L2-02-folha-montada.png`, `T1-L2-03-cabecalho.png`, `T1-L2-04-previa.png`.

### 3. "Apagar" em Minhas listas (T4) — tirou a fricção 2 do ciclo 3

- Observado: a linha da lista salva tem "Apagar" e "Abrir". Ao tocar em "Apagar", a própria linha pergunta "Apagar esta lista? Ela não volta." com "Não apagar" e "Apagar". Depois do segundo toque: "Lista apagada.", e a listagem ficou vazia.
- Custo: 3 toques a partir do banco. Não precisei mais da API.
- Não verificado: tocar em "Não apagar"; apagar com mais de uma lista salva; apagar durante uma queda.
- Prints: `T4-09-minhas-listas-com-apagar.png`, `T4-10-apagar-pergunta.png`, `T4-11-lista-apagada.png`.

## (c) Opinião de leigo sobre as 10 questões sugeridas

Li o texto das 10 questões de `probabilidade` na prévia de impressão. Não sou professor de Matemática; julgo pelo que a pergunta pede.

- **São do assunto?** Sim, as 10. Todas são de Matemática e todas perguntam por uma probabilidade ou por uma quantidade para atingir uma probabilidade (urnas, sorteio de senha, dardos, placas na rodovia, Campo Minado, teste de verdadeiro ou falso).
- **Repetidas?** Nenhuma.
- **De anos diferentes?** Sim: uma de cada ano do ENEM, de 2023 a 2014, da mais nova para a mais antiga. A tela diz isso.
- **Dificuldade**: variada. A de 2015 (senha de 1 a 20 em 100) é direta; a de 2014 (teste que termina na quinta pergunta) e a de 2018 (cinco opções com quatro urnas) são longas.
- **O que me deixou em dúvida**: quatro das 10 dependem de figura ou tabela (2022 Q137, 2020 Q142, 2017 Q149, 2016 Q152). No texto, a de 2022 tem um buraco onde vai um valor ("a probabilidade de qualquer um dos dois times vencer é sempre …") e as alternativas de 2022 e 2020 são figuras. A de 2016 começa em "Suponha que relativamente a cada ramificação…", sem dizer antes de que caminho se trata. Não conferi figura por figura se todas aparecem na prévia.

"Trocar por outra", duas vezes, fora da contagem:

- Item 1, ENEM 2023 Q138 → **ENEM 2013 Q146**. É do assunto (sorteio de brinde entre compradores, pergunta a probabilidade). Serve com ressalva: o enunciado depende de um gráfico e começa direto em "A loja sorteará um brinde…"; na folha da lista o item apareceu **sem nenhum trecho de texto**, só "ENEM 2013 · Questão 146", então não dá para saber o que entrou sem abrir a prévia.
- Item 4, ENEM 2020 Q142 → **ENEM 2012 Q139**. É do assunto (sorteio de livro entre quem votou numa enquete) e serve; também depende de um gráfico.
- Cada troca custou 1 toque, mostrou "Questão trocada." com "Desfazer", manteve 10 questões e não repetiu nenhuma. As substitutas vêm de anos mais antigos (2013, 2012), não do mesmo ano da que saiu.

Segunda lista, `porcentagem` (só li, não troquei): 10 de Matemática, uma por ano de 2023 a 2013 (sem 2015), nenhuma repetida. Sete pedem um percentual ou um desconto de forma direta. Três me pareceram fora do tom de uma prova de porcentagem: 2018 Q137 e 2017 Q136 são de empréstimo com juros compostos (uma usa logaritmo) e 2021 Q141 pede uma expressão algébrica. Um professor provavelmente trocaria essas.

**Veredito:** o "Montar prova para mim" entrega em 3 toques uma prova que eu imprimiria para `probabilidade` depois de conferir as figuras. Para `porcentagem` eu trocaria 2 ou 3 antes de imprimir. O aviso "Confira e troque" está certo em pedir a conferência.

## (d) Fricções novas criadas pelas mudanças

### N1. Não dá para saber o que a prova tem sem abrir a prévia

- A folha mostra uma linha de cada questão (cerca de 35 caracteres). Para questão que começa por figura, não mostra nada (visto em 2013 Q146). A conferência que a tela pede só se faz na prévia de impressão, e "Trocar por outra" fica na folha: ler num lugar, trocar no outro.
- Custo: ida e volta entre folha e prévia (2 toques por rodada de conferência); não medido dentro da tarefa.
- Prints: `T1-TROCA-01-antes.png`, `T1-TROCA-02-depois.png`.

### N2. A substituta vem de ano mais antigo, e a tela não avisa

- Trocar a questão de 2023 trouxe uma de 2013. A prova deixa de ter "uma de cada ano" e ganha duas de anos antigos. Não é erro; é surpresa para quem leu a frase da folha.

### N3. A folha ficou mais comprida

- Cada questão ganhou a linha "Trocar por outra". Com 10 questões, "Criar outra lista" fica no fim de uma rolagem longa. "Visualizar e imprimir", "Salvar lista" e "Enviar para um colega" continuam fixos no rodapé. Nenhum toque a mais.

## (e) Fricções que sobram, ranqueadas (abrem o ciclo 5)

### 1. Conferir a prova montada exige ir e voltar entre a folha e a prévia — T1 (N1)

- É o custo que o caminho novo criou no lugar dos 10 toques de "Adicionar": antes a pessoa lia o cartão antes de adicionar; agora recebe 10 questões que não leu.

### 2. Cabeçalho ainda custa 5 dos 10 toques da primeira prova — T1

- Três campos na primeira vez; na segunda lista são 3 toques. Não vi atalho para preencher depois ou imprimir sem cabeçalho e ser lembrado.
- Não verificado: se professor e escola continuam lembrados depois de fechar o navegador.

### 3. Chegar a uma segunda prova custa 3 toques antes de começar — T1

- "Voltar ao editor", rolar até "Criar outra lista", "Começar uma lista vazia". Não testei tocar em "Montar prova para mim" com uma lista já em andamento (a proposta descreve uma pergunta "Montar uma prova nova?").

### 4. Filtro de figura não chega na disciplina — T6

- Igual ao ciclo 3: 2019 com figura abre só com Linguagens e Ciências humanas; Matemática pede +3 toques pelo filtro de área.

### 5. Questões sugeridas fora do tom do assunto — T1 (2ª lista)

- Três de 10 em `porcentagem`, na minha leitura de leigo. A troca resolve com 1 toque cada, se a pessoa conferir.

### 6. Recarregar durante uma queda — T4

- Não reproduzido nem verificado desde o ciclo 1.

Saíram da lista: os 10 toques de "Adicionar" na T1 (1), não dá para apagar lista salva (2) e "Começar uma lista vazia" deixando a folha aberta (5).

Sobre o roteiro, não sobre o app: a T4 ainda tem 1 toque à toa e a T6 tem 2.

## Não verificado

- Figuras das 10 questões sugeridas, uma a uma, na prévia e no papel.
- "Montar prova" com assunto sem questões, com 5, 15 ou 20, com nível Fundamental ou Superior, e a pergunta "Montar uma prova nova?" com lista em andamento.
- "Desfazer" depois de montar e depois de trocar; fim da fila de reserva.
- "Não apagar"; apagar com várias listas.
- Revalidações fixas do roteiro e casos de borda dos ciclos anteriores (rodada única).
- Cabeçalho lembrado depois de fechar o navegador.
- Folha de compartilhar real do aparelho; queda real do servidor; teclado virtual real, diálogo de impressão do sistema, celular médio real, rede móvel, Safari do iPhone.
