# QA de usabilidade no celular — Ciclo 1 (linha de base)

- Data: 2026-12-07, entre 17:28 e 17:40 UTC.
- Ambiente: https://lista.72-60-148-65.sslip.io, Chromium/Playwright, 390x844 com toque, aba limpa por tarefa, sem ler o código.
- Roteiro: [roteiro-ancoras.md](roteiro-ancoras.md). Prints: [prints-ciclo-1/](prints-ciclo-1/).
- **Segundos são relógio de automação**, não tempo humano (inclui esperas fixas depois de cada ação). Servem só para comparar ciclos.

## (a) Tabela das tarefas

| Tarefa                                         | Concluiu          | Toques | Segundos (automação) | Hesitações / erros                                                                                                                                               |
| ---------------------------------------------- | ----------------- | ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1 Prova de 10 questões + cabeçalho + imprimir | sim               | 25     | 37                   | Resultados misturam outras áreas (6 dos 24 primeiros cartões não eram de Matemática). Não há filtro de série, só de nível.                                       |
| T2 Simulado ENEM de uma área                   | sim (12 questões) | 23     | 27                   | Servidor deu 502 ao aplicar os filtros: 2 toques a mais ("Fechar", "Tentar de novo"). Sem atalho para adicionar várias: 1 toque por questão.                     |
| T3 Lista com gabarito no final                 | sim               | 12     | 19                   | `#porcentagem` abre com questão de Linguagens; 4 dos 12 cartões não eram de Matemática.                                                                          |
| T4 Reabrir lista salva e trocar 2 questões     | sim               | 20     | 42                   | Recarregar caiu em página de erro 502 do navegador. "Abrir" não abre a lista (1 toque a mais em "Ver lista"). Busca do banco zerada ao reabrir (1 toque a mais). |
| T5 Mandar a lista para um colega               | parcial           | 8      | 13                   | Não há compartilhar, link nem WhatsApp. O caminho termina em "Baixar .docx"; o envio fica fora do app.                                                           |
| T6 Questões com figura e de um ano             | parcial           | 9      | 17                   | Ano: filtro funciona (4 toques). Figura: não há filtro nem marca no cartão; só buscando a palavra "figura" e abrindo a questão.                                  |

Notas de contagem:

- T2: sem o 502 seriam 21 toques.
- T4: um erro do script (readicionou as mesmas 2 questões) foi corrigido fora da contagem; os 20 toques são do caminho correto.
- T5: medido até o .docx baixado. "Guardar em arquivo" (.json) foi testado à parte e também só baixa arquivo.

## (b) Fricções ranqueadas (da pior para a menor)

Só entra o que custou passo, dúvida ou erro numa tarefa-âncora.

### 1. Servidor fora do ar (502) várias vezes durante o uso — T2, T4

- O que aconteceu: quatro quedas vistas neste ciclo, cada uma de alguns segundos.
  - ~17:30 UTC (T2): `/api/questions` e `/api/stats` em 502 ao escolher área e prova. A folha de filtros trocou o botão por "Fechar" e a tela mostrou "Não foi possível buscar".
  - ~17:33 UTC (T4): recarregar a página caiu na tela de erro do navegador ("HTTP ERROR 502"), em inglês, fora do app.
  - ~17:37 UTC (revalidação): a página inicial não abriu.
  - Mais uma no início do ciclo, ao medir disponibilidade (3 respostas 502 seguidas em 15 s).
- Custo: +2 toques e ~30 s parado na T2; na T4, a pessoa fica sem o app até tentar de novo (esperei ~10 s).
- Ressalva: provavelmente reinícios/deploys em andamento hoje; não verifiquei a causa.
- Prints: `T2-02-filtros-502-botao-fechar.png`, `T2-03-erro-busca-502.png`, `T4-03-recarregar-servidor-fora.png`.

### 2. Não há como mandar a lista para um colega — T5

- O que aconteceu: nem a lista nem a prévia têm compartilhar, copiar link ou WhatsApp. As saídas são "Baixar .docx", "Imprimir / salvar PDF" e "Guardar em arquivo" (.json). "Minhas listas" avisa que outro aparelho não vê as listas salvas.
- Custo: a tarefa não fecha dentro do app. São 8 toques até o .docx; achar o arquivo e enviá-lo por outro aplicativo não foi verificado.
- Prints: `T5-01-lista-sem-compartilhar.png`, `T5-02-previa-sem-compartilhar.png`, `T5-04-guardar-em-arquivo.png`.

### 3. Não há filtro nem marca de "questão com figura" — T6

- O que aconteceu: os filtros não têm figura/imagem e o cartão não indica que a questão tem figura. O contorno foi buscar a palavra "figura" (46 resultados em 2019), o que só acha questões cujo texto cita a palavra.
- Custo: +2 toques para o contorno (fechar filtros, campo de busca) e +2 toques por questão para conferir a figura (abrir, fechar).
- Prints: `T6-02-filtros-sem-figura.png`, `T6-03-busca-figura.png`, `T6-04-questao-com-figura.png`.

### 4. Simulado se monta uma questão por vez — T2

- O que aconteceu: não há "adicionar todas da página" nem montagem automática. Foram 12 toques para 12 questões.
- Custo: um simulado de área do tamanho do ENEM (45 questões) pediria 45 toques mais 3 trocas de página; isso é projeção, não medido.
- Print: `T2-04-resultados-enem-natureza.png`.

### 5. Busca por assunto traz questões de outras áreas — T1, T3

- O que aconteceu: "probabilidade" + Ensino médio trouxe Linguagens e Ciências da natureza no meio (6 de 24). `#porcentagem` abre com uma questão de Linguagens sobre esporte eletrônico (4 de 12 fora de Matemática).
- Custo: ler e pular cartões; na T1 obrigou a ir à página 2 (+1 toque). Evitar isso com o filtro de área custa +2 toques.
- Prints: `T1-03-resultados.png`, `T3-01-chip-porcentagem.png`.

### 6. Reabrir lista: "Abrir" não mostra a lista e o banco volta zerado — T4

- O que aconteceu: tocar em "Abrir" fecha a janela e deixa a pessoa no banco de questões, só com o aviso "Lista carregada". Para trocar questões é preciso tocar "Ver lista" e refazer a busca. A lista salva aparece sem data.
- Custo: +2 toques (Ver lista, refazer busca).
- Prints: `T4-04-minhas-listas.png`, `T4-05-lista-reaberta.png`.

### 7. Cartões com prévia vazia quando a questão começa por figura — T1, T6

- O que aconteceu: em "probabilidade", 6 cartões do ENEM aparecem sem nenhum texto (2013 Q146; 2011 Q46, Q163, Q170, Q171; 2010 Q147). Abri a 2013 Q146: começa direto no gráfico, sem frase de contexto antes.
- Custo: +2 toques por questão para saber do que se trata.
- Não verificado: se falta mesmo um trecho do enunciado original nessa questão.
- Prints: `REV-01-cartao-previa-vazia.png`, `REV-01b-questao-da-previa-vazia.png`.

### 8. Não há filtro de série — T1

- O que aconteceu: o pedido era "para uma série"; a tela só oferece nível (fundamental, médio, superior).
- Custo: dúvida; nenhum toque a mais.
- Print: `T1-02-filtros.png`.

### 9. Não dá para apagar lista salva — T4 (limpeza)

- O que aconteceu: "Minhas listas" só tem "Abrir". Apaguei a lista de teste pela API (`DELETE`, resposta 204; listagem ficou vazia).
- Custo: listas de teste ou erradas se acumulam; nenhum toque na tarefa.
- Print: `T4-04-minhas-listas.png`.

## (c) As 12 travas anteriores

| #   | Trava                                                                   | Situação              | Evidência                                                                                                                                                 |
| --- | ----------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Filtros mostravam "Ver 0 questões" em erro 502                          | **Sumiu**             | Em 502 o botão vira "Fechar" e a tela mostra erro com "Tentar de novo" (`T2-02`, `T2-03`).                                                                |
| 2   | Questões sem enunciado                                                  | **Continua em parte** | ENEM 2023 Q141 saiu dos resultados; 2015 Q142 agora tem contexto; 2017 Q175/Q179 não aparecem mais curtas. Restam 6 cartões com prévia vazia (fricção 7). |
| 3   | Figura ampliada cortada                                                 | **Sumiu**             | Abre inteira, na largura da tela, com a dica "Toque na figura para ampliar" (`T6-05`).                                                                    |
| 4   | "Não foi possível buscar" ao trocar de página                           | **Continua (causa)**  | A mensagem é clara, mas o servidor ainda cai (fricção 1). Sinal de carregando no "Tentar de novo": não verificado.                                        |
| 5   | Título pré-preenchido exigia apagar                                     | **Sumiu**             | Ao tocar, o texto inteiro fica selecionado e digitar substitui.                                                                                           |
| 6   | Itens da lista sem trecho do enunciado                                  | **Sumiu**             | Cada item mostra o começo do enunciado (`T1-06`).                                                                                                         |
| 7   | Nada indicava cabeçalho preenchido                                      | **Sumiu**             | A linha mostra "preenchido" (`T1-08`).                                                                                                                    |
| 8   | "Visualizar e imprimir" no fim da folha                                 | **Sumiu**             | Fica fixo no rodapé da lista (`T1-06`).                                                                                                                   |
| 9   | "Exportar arquivo" baixava .json                                        | **Sumiu**             | Virou "Guardar em arquivo" / "Abrir arquivo"; "1 área de conhecimento" corrigido.                                                                         |
| 10  | .docx falhava após deploy, com erro em inglês                           | **Não verificado**    | O .docx baixou na T3 e na T5; nenhum deploy coincidiu com o download.                                                                                     |
| 11  | Gabarito desmarcava ao recarregar; "separado" confuso                   | **Sumiu**             | Continua marcado após recarregar; rótulo "Incluir gabarito no final"; no PDF sai em página própria (`T3-03`, `REV-04`).                                   |
| 12  | Filtros sem rótulo, jargão, ícones sem texto, alternativas desalinhadas | **Sumiu**             | Filtros com rótulo e explicação, abas "Banco" e "Listas", seletor de área com busca, alternativas em figura alinhadas (`T1-02`, `T2-01`, `REV-03`).       |

## Não verificado neste ciclo

- Teclado virtual real cobrindo a tela.
- Diálogo de impressão do sistema (confirmei só que a impressão foi acionada e que o PDF gerado tem cabeçalho e gabarito).
- Folha de compartilhar do aparelho e envio real por WhatsApp/e-mail.
- Desempenho em celular médio de verdade e em rede móvel.
- Comportamento do .docx quando há deploy com a página aberta (trava 10).
- Causa das quedas 502.
