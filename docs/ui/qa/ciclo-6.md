# QA de usabilidade no celular — Ciclo 6

- Data: 2026-12-08, entre 14:41 e 14:52 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io (produção, versão com o #189), Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro e contagem: [roteiro-ancoras.md](roteiro-ancoras.md). Antes = coluna "depois" de [ciclo-5.md](ciclo-5.md). Proposta: [proposta-ciclo-6.md](proposta-ciclo-6.md). Prints: [prints-ciclo-6/](prints-ciclo-6/).
- **Rodada única**: as seis tarefas, uma vez cada, sem suíte e sem `npm test`. Nenhuma tarefa foi rejogada. Três erros da minha automação foram corrigidos no mesmo ponto, sem recomeçar a tarefa (estão em "Erros da automação").
- **A produção mudou durante a passada.** O contador do acervo estava em 22.500 na T1, 22.558 na T2 e 22.694 da T5 em diante. Leio isso como dois deploys no meio da rodada; não confirmei com ninguém.
- **Queda do servidor: uma.** `502` ao abrir a aba limpa da T5, às 14:50:16 UTC, depois de 15 s de espera. Um pedido a `/api/health` 18 s depois respondeu 200 em 7,5 s. A T5 ainda não tinha começado (0 toques); abri outra aba limpa e ela correu normal. Nenhum outro 4xx/5xx nem falha de rede.

## Três diferenças combinadas com o orquestrador

1. **T6 segue o passo 4 à risca**, pela linha nova "Ver só as de:": 2019 + "Só questões com figura" → botão "Matemática" → "Ver questão" no primeiro cartão. Até o ciclo 5 eu abria o último cartão da primeira página, de outra área, porque não havia Matemática nela. Por isso o "antes" da T6 tem dois números: 9 (como era medido) e 12 (o passo 4 à risca pelo filtro de área, conta feita no ciclo 5, não jogada).
2. **T1, segunda prova: olhei o bloco da turma lembrada.** Toquei na turma "2º B" para ver o estado escolhido e depois segui o roteiro (digitar `3º A` em "Outra turma"). Esse toque de observação ficou fora da contagem.
3. **Quatro provas seguidas pela prévia**, fora da contagem, para conferir "Listas". Com a primeira (montada pelo Banco) são cinco provas na mesma aba e quatro guardadas pelo site, que é o que põe o teto de 3 à prova.

## Roteiro e script

- O script não fica guardado entre sessões; reescrevi com as esperas por tipo de ação do ciclo 5 (0,4 s em campo e em "Adicionar", 0,8 s em abrir janela ou folha, 1,5 s em montar, buscar, salvar e imprimir, 2,5 s na prévia).
- T1 e T2 deram os mesmos segundos do ciclo 5. Em T3, T4 e T5 a diferença de 1 a 2 s é do script reescrito, não do site: não tenho como afirmar que o site ficou mais rápido.

## (a) Tabela ANTES x DEPOIS

| Tarefa                             | Concluiu antes | Concluiu depois | Toques antes        | Toques depois | Seg. antes | Seg. depois | Hesitações / erros depois                                                                             |
| ---------------------------------- | -------------- | --------------- | ------------------- | ------------- | ---------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| T1 **1ª prova**                    | sim            | sim             | 8                   | 8             | 9          | 9           | Nada mudou.                                                                                           |
| T1 **2ª prova**, mesma aba         | sim            | sim             | 6                   | 6             | 8          | 8           | Bloco da turma com rótulo novo; o roteiro digita outra turma, então o número não mexe.                |
| T2 Simulado ENEM de uma área       | sim (12)       | sim (12)        | 11                  | 11            | 12         | 12          | Uma linha a mais acima dos cartões: "Só as de Ciências da natureza." + "Ver todas as áreas".          |
| T3 Lista com gabarito no final     | sim            | sim             | 12                  | 12            | 13         | 12          | "Imprimir / salvar PDF" ficou desabilitado por mais de 6,5 s depois de "Baixar .docx" (ver N1).       |
| T4 Reabrir lista salva e trocar 2  | sim            | sim             | 19                  | 19            | 23         | 21          | Nada mudou no site.                                                                                   |
| T5 Mandar a lista para um colega   | sim            | sim             | 8                   | 8             | 8          | 7           | 502 ao abrir a aba, antes do primeiro toque (fora da contagem).                                       |
| T6 Questões com figura e de um ano | sim            | sim             | 9 (12 pelo passo 4) | **10**        | 10         | 10          | Passo 4 à risca: Matemática com figura em 1 toque pela linha "Ver só as de:"; primeiro cartão aberto. |

Notas de contagem:

- T1, 1ª prova (8): Montar prova para mim 1, assunto 1, professor 1, escola 1, turma 1, Montar prova 1, Visualizar 1, Imprimir 1. Prévia com "Escola Estadual Modelo", "Prova de Probabilidade", "Professor(a): Prof. Teste", "Turma: 2º B" e as 10 questões de Matemática.
- T1, 2ª prova (6): Montar outra prova 1, assunto 1, Outra turma 1, Montar prova 1, Visualizar 1, Imprimir 1. Aviso: "Prova montada: 10 questões de Matemática. A anterior está guardada em Listas." Prévia com "Prova de Porcentagem" e "Turma: 3º A".
- T2 (11): Filtros 1, área 2, prova 2, "Ver 672 questões" 1, "Adicionar as 12 desta página" 1, Ver lista 1, título 1, Visualizar 1, Imprimir 1. As 12 são ENEM 2023, Ciências da natureza, Q91 a Q102.
- T3 (12): chip 1, Adicionar 5 (ENEM 2023 Q157, Q161, Q167; 2022 Q163, Q167), Ver lista 1, título 1, Visualizar 1, gabarito 1, Baixar .docx 1, Imprimir 1. Gabarito na prévia: 1. B, 2. D, 3. A, 4. D, 5. A. O arquivo `lista-de-porcentagem.docx` baixou; não abri.
- T4 (19): chip 1, Adicionar 5 (ENEM 2023 Q93, Q102, Q108, Q109, Q115), Ver lista 1, título 1, Salvar 1, Listas 1, Abrir 1, remover 2, Fechar lista 1, chip 1, Adicionar 2, Ver lista 1, Salvar 1. "Abrir" já abre a folha: o "Ver lista" do passo 5 do roteiro não existe mais como toque. Lista final: Q108, Q109, Q115, Q117, Q118; em "Listas" ficou uma só, "QA ciclo 6 - Energia", 5 questões.
- T4, limpeza pela tela: Listas → Apagar → Apagar (3 toques, 4 com a folha aberta); "Você ainda não salvou nenhuma lista." De novo não cheguei a ler o aviso "Lista apagada." (li a tela 0,7 s depois).
- T5 (8): chip 1, Adicionar 3 (ENEM 2023 Q10, Q15, Q18), Ver lista 1, título 1, Enviar para um colega 1, Copiar link 1. Aviso "Link copiado. Cole na conversa com seu colega." Em outra aba limpa o link abriu a folha com "Lista recebida: Lista para colega · 3 questões" e a prévia com as três.
- T6 (10): Filtros 1, ano 2, "Ver 646 questões" 1, Filtros 1, figura 1, "Ver 274 questões" 1, "Matemática" 1, Ver questão 1, fechar 1. Os 12 primeiros cartões do passo 1 são de 2019. Questão aberta: ENEM 2019 Q136, Matemática, com 7 imagens carregadas.

## (b) O que cada mudança tirou ou não tirou

### A. Linha "Ver só as de:" quando só há filtros — T6

- Observado: com o ano 2019 (e depois com 2019 + figura), aparece abaixo de "N questões encontradas" o texto "Ver só as de:" e quatro botões: Ciências humanas, Ciências da natureza, Linguagens, Matemática. Botões de 44 px de altura.
- Um toque em "Matemática": "52 questões encontradas", "Só as de Matemática." e o botão "Ver todas as áreas". Os 12 cartões da página são de Matemática, ENEM 2019, todos com a marca "Com figura".
- Tirou: 2 toques do caminho até Matemática com figura (3 pelo filtro de área → 1). O passo 4 à risca sai em 10 toques, contra 12.
- Tirou a dúvida "cadê as de Matemática?": a primeira página de 2019 com figura ainda abre só com Linguagens (9) e Ciências humanas (3), mas os botões estão logo acima.
- Custo de espaço, medido: a linha ocupa 144 px em três fileiras; o primeiro cartão começa 775 px abaixo do topo da página, ou seja, na primeira tela só aparece o começo dele.
- Não usei "Ver todas as áreas".
- Prints: `T6-01-ano-2019.png`, `T6-03-resultados-com-figura.png`, `T6-03b-so-matematica.png`, `T6-04-questao-com-figura.png`.

### B. Bloco da turma lembrada — T1, segunda prova

- Entrou a alternativa da proposta, não a principal: nenhuma turma vem marcada.
- Observado, antes do toque: rótulo "Turma (toque para usar)"; "2º B" num botão do tamanho do texto (67x48 px), fundo branco, encostado à esquerda; abaixo, "Outra turma" com o campo na largura toda (354 px).
- Observado, depois do toque: o rótulo vira "Turma escolhida" e o botão vira "✓ 2º B", com fundo lilás, borda roxa e negrito (80x48 px).
- Digitar em "Outra turma" desmarca o botão e o rótulo volta a "Turma (toque para usar)". A prova saiu com "Turma: 3º A".
- Na terceira janela as duas turmas aparecem como botões, a mais recente primeiro: "3º A", "2º B".
- **Ainda há dúvida?** Para mim, não. O botão pequeno não se parece mais com o campo de baixo, o rótulo diz o que fazer e o estado escolhido se distingue por três sinais (texto do rótulo, ✓, cor).
- O que sobra é o descuido, não a dúvida: quem monta sem tocar em nada sai sem turma. Conferi na terceira prova: a folha mostra "Cabeçalho e instruções · falta a turma" e a prévia sai com "Professor(a): Prof. Teste" e sem a linha da turma. A janela não avisa antes de montar.
- Toques: 6 → 6 pelo roteiro. Usar a turma lembrada custa o mesmo 1 toque que digitar.
- Prints: `T1-L2-01-janela-montar.png`, `T1-L2-01c-turma-escolhida.png`, `T1-L2-01b-janela-preenchida.png`, `T1-L3-01-janela-duas-turmas.png`, `T1-L3-03-folha-sem-turma.png`, `T1-L3-04-previa-sem-turma.png`.

### C. Botão "Mudar" — T1

- Observado: "Prof. Teste · Escola Estadual Modelo" numa linha, com "Mudar" à direita (76x44 px). Um toque troca a linha pelos campos "Professor(a)" e "Escola", já preenchidos com os valores lembrados.
- Não alterei os valores nem procurei um jeito de voltar à linha sem editar.
- Print: `T1-L3-02-depois-de-mudar.png`.

### D. Teto de 3 provas guardadas sozinhas — conferência pedida

- Montei, na mesma aba: Probabilidade (pelo Banco), depois Porcentagem, Geometria, Função e Estatística, todas por "Montar outra prova" na prévia. Em cada uma o aviso disse "A anterior está guardada em Listas."
- "Listas" mostrou **três**: "Prova de Função", "Prova de Geometria" e "Prova de Porcentagem", cada uma com "10 questões · salva hoje às 11:43 · guardada sozinha pelo site". A mais antiga, "Prova de Probabilidade", não estava.
- A frase está lá: "O site guarda sozinho as 3 últimas provas montadas; as mais antigas saem. As que você salvou pelo botão ficam."
- Nenhum aviso apareceu quando a mais antiga saiu; a pessoa só descobre abrindo "Listas" e lendo a frase.
- Não verificado: lista salva pelo botão no meio das guardadas (se fica fora da conta), e o que acontece depois de limpar o navegador.
- Limpeza pela tela: apaguei as três; "Você ainda não salvou nenhuma lista."
- Prints: `T1-LISTAS-01-tres-guardadas.png`, `T1-LIMPEZA-01-apagar-pergunta.png`, `T1-LIMPEZA-02-listas-vazia.png`.

## (c) Observações novas

### N1. "Imprimir / salvar PDF" travado depois de "Baixar .docx" — T3

- Depois do toque em "Baixar .docx", o botão de imprimir ficou desabilitado. Esperei 1,5 s (a espera do script) e mais 5 s tentando tocar; continuava desabilitado. Quando olhei de novo, cerca de um minuto depois, estava liberado e o arquivo tinha baixado.
- No ciclo 5 o mesmo passo passou com 1,5 s de espera.
- Não sei a duração exata nem a causa. Aconteceu perto de um dos deploys; pode ser isso, pode ser a primeira geração do arquivo na aba.
- Os 12 s da T3 não incluem essa espera. Com ela, a tarefa levou pelo menos 17 s.

### N2. Três toques em "Listas" sem resposta visível — T1, fora da contagem

- Logo depois de fechar a folha da quinta prova, toquei em "Listas" três vezes, com 1,5 a 2 s entre cada, e a janela "Minhas listas" não apareceu nos prints. Na tentativa seguinte ela já estava aberta, com as três provas.
- Mais tarde, na mesma aba, abriu 0,3 s depois do toque. Na T4 abriu dentro de 1,5 s.
- Não reproduzi nem sei a causa. Hipótese minha: a janela só aparece quando o servidor responde, e o servidor estava lento por causa do deploy (o contador do acervo mudou entre a T1 e a T2). Se for isso, o toque fica sem nenhum sinal enquanto espera.

### N3. Linha "Só as de …" na T2

- Efeito previsto na proposta e confirmado: "Só as de Ciências da natureza." e "Ver todas as áreas" acima dos cartões. Nenhum toque a mais.

## (d) Fricções que sobram, ranqueadas

### 1. Três campos de cabeçalho na primeira prova — T1

- 3 dos 8 toques. Igual ao ciclo 5: digitação da primeira vez, some na segunda.

### 2. Montar sem turma não avisa na janela — T1

- A prova sai sem a linha da turma. A folha diz "falta a turma", mas só depois de montar. Custa 2 a 3 toques para quem percebe (abrir o cabeçalho, turma, concluir) e uma prova sem turma para quem não percebe.
- É o que restou da fricção 2 do ciclo 5; a parte da dúvida saiu.

### 3. Botão de imprimir travado depois do .docx — T3 (N1)

- Visto uma vez, sem causa conhecida. Se se repetir fora de deploy, é espera sem explicação na tela.

### 4. "Listas" sem sinal enquanto espera — T1 e T4 (N2)

- Visto uma vez, não reproduzido.

### 5. Linha "Ver só as de:" empurra os cartões — T6

- 144 px a mais antes do primeiro cartão. Rolagem, nenhum toque.

### 6. "Mostrar só a lista" e o título no topo de uma folha de 13 telas — T1

- Igual ao ciclo 5; não olhei de novo.

### 7. A prova guardada mais antiga sai sem aviso — T1

- A frase em "Listas" explica. Só pesa para quem monta mais de quatro seguidas e queria a primeira.

### 8. Recarregar durante uma queda — T4

- Não reproduzido nem verificado desde o ciclo 1. O 502 de hoje caiu fora de tarefa.

Saíram da lista: botão da turma parece campo preenchido (2 do ciclo 5), filtro de figura não chega na disciplina (3) e provas guardadas se acumulam (5).

Sobre o roteiro, não sobre o app:

- T4, passo 5: "Ver lista" depois de "Abrir" não existe mais; a folha já abre. O total continua 19.
- T6: o passo 2 reabre os filtros para marcar figura (2 toques que quem marca ano e figura de uma vez não gasta). Marcando os dois juntos, a T6 à risca sai em 8.
- T1, passo 6: se o roteiro passar a usar a turma lembrada, a segunda prova continua em 6.

Leitura do placar: nenhum número de toque caiu neste ciclo como o roteiro mede, o que a proposta já dizia. O que mudou foi dúvida: duas das três fricções do ciclo 5 saíram, e a terceira (acúmulo em Listas) está com teto. A T6 passou de 9 para 10 porque agora chega de fato numa questão de Matemática; pelo mesmo critério, antes eram 12.

## Erros da automação (não contam)

- T3: o seletor do botão "Adicionar" falhou duas vezes depois do chip. Corrigi e continuei da mesma tela. Os segundos da T3 foram somados dos trechos válidos (chip 1,6 s + 8,7 s + 1,6 s).
- T4: o script adicionou de volta as duas questões que tinha acabado de remover (Q93 e Q102), em vez das duas novas, e salvou. Corrigi na mesma aba (remover as duas, adicionar Q117 e Q118, salvar de novo); esses 7 toques não contam. Os 19 toques e os 21 s são do caminho como o script o percorreu, que tem o mesmo número de toques do caminho certo.
- T5: depois de "Copiar link" a janela fecha sozinha e a leitura que eu fazia dela esgotou o tempo. O link já estava copiado. Segundos: 6,2 s + 0,9 s do último toque.
- T1, fora da contagem: procurei "Listas" como botão com esse nome exato e não achei (o nome acessível é "Minhas listas"); a folha aberta também cobre a barra do topo.

## Não verificado

- "Ver todas as áreas"; a linha "Ver só as de:" com filtros que deixam só uma área ou áreas de concurso; a linha com texto na busca.
- "Mudar" com alteração de professor ou escola; "Desfazer" depois de montar; "Trocar por outra".
- Lista salva pelo botão no meio das guardadas sozinhas; teto de 3 depois de limpar o navegador ou em outro aparelho.
- Causa e duração do botão de imprimir travado (N1) e dos toques sem resposta em "Listas" (N2).
- Conteúdo do `.docx` baixado; figuras das questões no papel.
- Opinião de leigo sobre as 10 sugeridas: não reli as provas neste ciclo (as de `probabilidade` e `porcentagem` abriram com as mesmas primeiras questões do ciclo 5; as de `geometria`, `função` e `estatística` não foram lidas). A de `função` avisou "10 questões.", sem "de Matemática": não olhei de que áreas eram.
- Montar com 5, 15 ou 20, outros níveis, assunto sem questões.
- Revalidações fixas do roteiro e casos de borda de ciclos anteriores (rodada única).
- Qual versão exata estava no ar em cada tarefa, já que a produção mudou durante a passada.
- Teclado virtual real sobre a janela, folha de compartilhar real, diálogo de impressão do sistema, celular médio real, rede móvel, Safari do iPhone.
