# Auditoria de usabilidade no celular

Data: 2026-12-07. Só relatório e prints: nenhum arquivo de `src/` foi alterado.

## Como foi testado

- **Ambiente:** produção, `https://lista.72-60-148-65.sslip.io` (bundle `index-BpN1w-Zi.js`). As referências `arquivo:linha` são do `main` local em `9b15c36`; as medidas de prod batem com esse código.
- **Navegador:** Chromium headless via Playwright, emulação de celular (toque, `isMobile`, UA de Android, DPR 2), em **390x844** e **360x740**. Não é um aparelho real: ver "Não verificado".
- **Método:** roteiro automatizado que percorre os quatro fluxos, mede posições e tamanhos no DOM e tira os prints. Alvo de toque = `getBoundingClientRect()` do elemento clicável.
- **Cuidados em prod:** as chamadas a `/api/metrics/*` foram interceptadas (não contaram impressão nem .docx) e nenhuma lista foi salva no servidor. Os erros de rede foram simulados no navegador.
- **Prints:** `docs/ui/prints/<nn>-<nome>-<viewport>.png`. Quando o problema é igual nos dois tamanhos, o texto cita um e o outro está na mesma pasta com o mesmo nome.

Os dois viewports se comportam igual em quase tudo (o layout de celular entra em 480px). Onde há diferença, ela está indicada.

## Resumo

| #   | Prioridade | Problema                                                                             | Fluxo         |
| --- | ---------- | ------------------------------------------------------------------------------------ | ------------- |
| 1   | P1         | A busca só aparece depois de uma tela inteira de construtor de lista                 | achar questão |
| 2   | P1         | Digitar na busca ou filtrar não muda nada na tela visível                            | achar questão |
| 3   | P1         | Trocar de página deixa o usuário no rodapé, ~3.000px abaixo do primeiro resultado    | achar questão |
| 4   | P1         | Adicionar não mostra a lista; lista e "Visualizar e imprimir" ficam no topo distante | montar lista  |
| 5   | P1         | Remover e reordenar itens: botões de 15x15px, colados                                | montar lista  |
| 6   | P1         | Na prévia, imprimir/baixar somem ao rolar e os botões têm ~20px de altura            | imprimir      |
| 7   | P2         | Filtros: 8 menus empilhados, sem bottom-sheet, sem "limpar", largura travada         | achar questão |
| 8   | P2         | Alvos de toque abaixo de 44px em quase toda a tela                                   | todos         |
| 9   | P2         | Campos com fonte de 11–12px                                                          | todos         |
| 10  | P2         | Erro de rede: "Failed to fetch", fora da tela, com resultados antigos                | erro          |
| 11  | P2         | Modal da questão: fechar some ao rolar, "Adicionar" só no fim, fundo rola            | ler questão   |
| 12  | P2         | Figura que não carrega some sem aviso; figura sem texto alternativo nem zoom         | ler questão   |
| 13  | P2         | Botão "voltar" do aparelho sai do site em vez de fechar o modal                      | ler questão   |
| 14  | P3         | Texto "questãoou" no estado vazio da lista                                           | montar lista  |
| 15  | P3         | Textos de 9–11px                                                                     | todos         |
| 16  | P3         | Lista montada com rolagem aninhada de 250px e dica de arrastar                       | montar lista  |
| 17  | P3         | Itens iguais no construtor ("ENEM 2023 · Questão 1" duas vezes)                      | montar lista  |
| 18  | P3         | Navegação do topo só com ícones                                                      | todos         |

Fora da lista, um problema de conteúdo que apareceu no teste: a questão `enem-2023-1-espanhol` tem como figura a imagem de erro da fonte ("Sorry! This image is broken."), e ela vai para a folha impressa (`23-previa-topo-390x844.png`, `30-pdf-gerado-pagina-1-390x844.png`). Não é de celular, mas sai no papel.

## P1

### 1. A busca só aparece depois de uma tela inteira de construtor de lista

- **Fluxo:** (a) achar uma questão.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** ao abrir o app, a primeira tela é o cartão "Sua próxima lista" vazio (521px de altura). O campo de busca começa a 860px do topo, ou seja, fora da tela nos dois tamanhos; o primeiro cartão de questão está a 1.428px. Com 7 questões na lista, o construtor cresce para 673px e a busca desce para 1.012px.
- **Evidência:** `prints/01-home-390x844.png`, `prints/01-home-360x740.png`, `prints/02-home-pagina-inteira-390x844.png`. `src/style.css:1270-1274` (`.builder { grid-row: 1 }` abaixo de 820px).
- **Correção sugerida:** no celular, deixar o banco primeiro (remover o `grid-row: 1`) e reduzir o construtor a uma barra fixa no rodapé ("7 questões · Ver lista"), que abre a lista em folha inferior. Resolve também o item 4. O título grande e o texto de apresentação (cerca de 250px) podem encolher ou sumir abaixo de 480px.

### 2. Digitar na busca ou filtrar não muda nada na tela visível

- **Fluxo:** (a) achar uma questão.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** entre o campo de busca e os resultados há 335px de filtros mais as sugestões. Com o campo de busca em foco e "porcentagem" digitado, a contagem ("414 questões encontradas") ficou a 902px do topo da tela em 390x844 e a 850px em 360x740: fora da tela nos dois. O primeiro cartão ficou a 971px e 919px. A busca respondeu em cerca de 0,9s, mas nada visível muda; com o teclado aberto sobra ainda menos tela. A página também não rola sozinha depois de escolher um filtro (rolagem medida: 0px).
- **Evidência:** `prints/03-busca-resultado-390x844.png` (termo digitado, nenhum resultado à vista), `prints/03-busca-resultado-360x740.png`. `src/main.jsx:766-951` (ordem busca → filtros → sugestões → contagem).
- **Correção sugerida:** mostrar a contagem colada ao campo de busca (ou num cabeçalho fixo), tirar os filtros do caminho (item 7) e, ao enviar a busca pelo teclado, rolar até `.results-heading`. O campo hoje não está num `<form>`, então a tecla "ir" do teclado não faz nada: envolver em `<form role="search">` com `enterKeyHint="search"` e tirar o foco no envio.

### 3. Trocar de página deixa o usuário no rodapé

- **Fluxo:** (a) achar uma questão.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** os botões de página ficam no fim de uma página de 5.246px. Ao tocar em "Próxima página" os 12 cartões são trocados, mas a rolagem não muda (4.402px antes e depois em 390x844; 4.506px em 360x740). O primeiro cartão novo fica 2.974px acima da tela (3.078px em 360x740) e o usuário vê só o fim da nova página. Além disso, são 1.766 páginas com apenas "anterior" e "próxima" (sem ir para uma página ou para o fim), em botões de 30x30px.
- **Evidência:** `prints/08-paginacao-390x844.png`, `prints/09-apos-proxima-pagina-390x844.png`. `src/main.jsx:1046-1066`, `src/style.css:455`.
- **Correção sugerida:** depois de `setPage`, rolar até `.results-heading`. Botões de 44px. Para o volume do acervo, trocar por "Carregar mais 12" no fim da lista ou acrescentar um campo "ir para a página".

### 4. Adicionar não mostra a lista; lista e impressão ficam no topo distante

- **Fluxo:** (b) montar uma lista.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** ao tocar em "Adicionar", o botão vira "Adicionada" e é só isso: não há aviso, e o contador e o construtor estão fora da tela (o toque foi a 1.479px de rolagem; o construtor termina em ~770px). Não existe nenhum elemento fixo na página, então para conferir a lista ou chegar a "Visualizar e imprimir" é preciso rolar tudo de volta ao topo, de qualquer ponto de uma página de 5.246px.
- **Evidência:** `prints/10-apos-adicionar-390x844.png` (nenhuma indicação da lista na tela), `prints/11-lista-montada-topo-390x844.png`. `src/main.jsx:544-553` (`add` não avisa), `src/main.jsx:1006-1017`, `src/style.css:1270-1274`.
- **Correção sugerida:** a mesma barra fixa do item 1, com o contador e o botão "Ver lista / imprimir", atualizada a cada toque em "Adicionar". Como reforço, um aviso curto ("Adicionada · 3 na lista") usando o `toast` que já existe.

### 5. Remover e reordenar itens: botões de 15x15px, colados

- **Fluxo:** (b) montar uma lista.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** no item da lista, o "X" de remover mede 15x15px e as setas de subir e descer medem 15x15px cada, sem espaço entre elas (0px). Remover é imediato, sem confirmação nem desfazer. O título do item (que abre a questão) tem 25px de altura. Reordenar pelas setas funcionou no teste.
- **Evidência:** `prints/12-construtor-com-itens-390x844.png`, `prints/12-construtor-com-itens-360x740.png`. `src/style.css:688` (`.selected-top button`), `src/style.css:699-705` (`.reorder`), `src/main.jsx:1150-1178`.
- **Correção sugerida:** área de toque de 44x44px para os três botões (manter o ícone pequeno e aumentar o `padding`/`min-width`/`min-height`), com pelo menos 8px entre as setas. Ao remover, mostrar aviso com "Desfazer".

### 6. Na prévia, imprimir e baixar somem ao rolar e os botões são baixos

- **Fluxo:** (d) imprimir/exportar.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** abaixo de 480px a barra da prévia deixa de ser fixa. Com 7 questões a prévia tem 6.180px (6.426px em 360x740); depois de rolar para conferir a folha, "Imprimir / salvar PDF", "Baixar .docx" e "Voltar ao editor" não estão mais na tela e é preciso voltar ao topo. Na barra, só "Imprimir / salvar PDF" tem altura razoável (163x43px): "Voltar ao editor" mede 116x20px, "Baixar .docx" 97x19px e a caixa "Incluir gabarito separado" 13x13px, com textos de 10–11px.
- **Evidência:** `prints/23-previa-topo-390x844.png`, `prints/24-previa-fim-390x844.png` (fim da folha, sem ações). `src/style.css:1397-1399` (`.preview-toolbar { position: static }`), `src/style.css:1333-1342`, `src/style.css:921-939`, `src/main.jsx:1429-1451`.
- **Correção sugerida:** manter "Voltar" no topo e pôr "Imprimir / salvar PDF" e "Baixar .docx" numa barra fixa no rodapé da prévia, com botões de 44px e fonte de 14px; a caixa do gabarito com `label` de 44px de altura.

## P2

### 7. Filtros: 8 menus empilhados, sem bottom-sheet, sem "limpar", largura travada

- **Fluxo:** (a) achar uma questão.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:**
  - Não há bottom-sheet: são 8 `<select>` nativos, um por linha, ocupando 335px entre a busca e os resultados.
  - Cada menu tem 34px de altura e fonte de 11px.
  - A largura fica travada em 260px nos dois viewports, embora exista uma regra de `width: 100%` para telas pequenas: o `max-width: min(100%, 260px)` vence. O primeiro menu ainda fica deslocado pelo ícone, desalinhado dos outros.
  - Nome longo é cortado no menu fechado: "Secretaria de Estado da Saúde de Ala…" (o texto pede 299px, a caixa tem 258px).
  - Não há indicação de quantos filtros estão ativos nem botão de limpar perto dos filtros: "Limpar filtros" só existe no estado vazio. Para desfazer a cascata banca → órgão → cargo → assunto foi preciso reabrir 4 menus.
  - As listas são longas para um seletor nativo: 127 áreas, 205 cargos (texto de até 120 caracteres), 65 provas, 58 órgãos, sem busca dentro da lista.
  - A cascata em si funcionou: Cebraspe → SESAU-AL → Assistente Social → #saude chegou a 17 questões, com as contagens atualizadas.
- **Evidência:** `prints/04-busca-e-filtros-390x844.png`, `prints/06-filtros-em-cascata-390x844.png`, `prints/07-filtros-bloco-360x740.png`. `src/style.css:253-261` (linha 259 trava a largura), `src/style.css:1779-1783` (regra sem efeito), `src/main.jsx:781-923`, `src/main.jsx:261-282` (`Facet`).
- **Correção sugerida:** no celular, um botão "Filtros (3)" ao lado da busca que abre uma folha inferior com os 8 campos, "Limpar" e "Ver 17 questões". Filtros ativos como etiquetas removíveis abaixo da busca. Para cargo, órgão e área, lista com campo de busca em vez de `<select>`. Correção mínima enquanto isso: `max-width: 100%` e `min-height: 44px` abaixo de 600px.

### 8. Alvos de toque abaixo de 44px em quase toda a tela

- **Fluxo:** todos.
- **Viewport:** 390x844 e 360x740 (medidas iguais, salvo indicação).
- **O que acontece:** medidas dos elementos clicáveis (largura x altura):

  | Elemento                                     | Tamanho         | Onde                      |
  | -------------------------------------------- | --------------- | ------------------------- |
  | "Ver questão" (cartão)                       | 84x14           | `src/style.css:428`       |
  | Hashtags do cartão                           | 35–118 x 18     | `src/style.css:412`       |
  | "Adicionar" / "Adicionada"                   | 91x30           | `src/style.css:434`       |
  | Sugestões ("#energia" etc.)                  | 62–100 x 25     | `src/style.css:279`       |
  | Menus de filtro                              | 260x34          | `src/style.css:253`       |
  | Campo de busca                               | 298x38 (268x38) | `src/style.css:219`       |
  | Página anterior / próxima                    | 30x30           | `src/style.css:455`       |
  | "Limpar filtros" (estado vazio)              | 105x38          | `src/style.css:728`       |
  | Tema claro/escuro                            | 34x34           | `src/style.css:1438-1442` |
  | Ícones "Banco de questões" e "Minhas listas" | 40x69           | `src/style.css:1315-1319` |
  | "Cabeçalho e instruções"                     | 189x14          | `src/style.css:536`       |
  | "Salvar lista"                               | 312x40 (282x40) | `src/style.css:631`       |
  | "Exportar arquivo" / "Importar arquivo"      | 108x18 / 104x18 | `src/style.css:1733-1742` |
  | "Criar outra lista"                          | 80x14           | `src/main.jsx:1239-1244`  |
  | Fechar modal                                 | 31x31           | `src/style.css:790`       |
  | "Conferir gabarito" (`summary`)              | 294x18          | `src/style.css:857`       |
  | "Consultar fonte" (modal)                    | 102x16          | `src/style.css:863`       |
  | Fechar aviso de erro                         | 27x18           | `src/main.jsx:955`        |
  | "Adicionar à lista" (modal)                  | 326x42          | `src/style.css:787`       |
  | "Visualizar e imprimir"                      | 312x43          | `src/style.css:613`       |

  Os casos do construtor e da prévia estão nos itens 5 e 6. No cartão, as hashtags de 18px ficam logo acima de "Ver questão" e trocam o termo da busca ao toque; o trecho da questão (105px de altura) também abre o modal, o que atenua o "Ver questão" pequeno.

- **Evidência:** `prints/10-apos-adicionar-390x844.png` (cartões), `prints/22-construtor-acoes-390x844.png`, `prints/16-modal-questao-figura-topo-360x740.png`.
- **Correção sugerida:** uma regra para celular (`@media (pointer: coarse)` ou `max-width: 480px`) com `min-height: 44px` em `button`, `select`, `input`, `summary` e `.text-button`, e `min-width: 44px` nos botões só de ícone. Para os links de texto, aumentar o `padding` vertical sem mudar a fonte.

### 9. Campos com fonte de 11–12px

- **Fluxo:** todos.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** a busca e os 8 filtros usam 11px; o título da lista e os campos do modal "Cabeçalho e instruções" usam 12px. Além de difícil de ler, fonte de campo abaixo de 16px faz o Safari do iPhone dar zoom ao focar; **o zoom não foi verificado** (o teste foi em Chromium), só o tamanho da fonte foi medido.
- **Evidência:** `prints/04-busca-e-filtros-390x844.png`, `prints/13-modal-cabecalho-390x844.png`. `src/style.css:1376-1378` (busca, 11px), `src/style.css:258` (filtros), `src/style.css:528` (título), `src/style.css:880-885` (modal).
- **Correção sugerida:** 16px em `input`, `select` e `textarea` abaixo de 480px.

### 10. Erro de rede: "Failed to fetch", fora da tela, com resultados antigos

- **Fluxo:** estados de erro (simulado: requisição de busca abortada).
- **Viewport:** 390x844 e 360x740.
- **O que acontece:**
  - O aviso mostra o texto cru do navegador, em inglês: "Failed to fetch".
  - Ele aparece abaixo dos filtros, a 971px do topo da tela (919px em 360x740) com a busca em foco: o usuário digita e não vê erro nenhum.
  - Os 12 cartões da busca anterior continuam na tela e a contagem continua "21.181 questões encontradas" para o termo novo ("energia"), como se a busca tivesse funcionado.
  - Não há "tentar de novo"; o botão de fechar o aviso mede 27x18px.
  - Com resposta 500 sem JSON, a mensagem foi a genérica em português ("Não foi possível concluir. Tente novamente."), o que está certo.
- **Evidência:** `prints/27-erro-de-rede-busca-390x844.png`. `src/main.jsx:293-303` (`api` não trata falha de rede), `src/main.jsx:479` (mantém `result` antigo), `src/main.jsx:952-959`.
- **Correção sugerida:** em `api`, capturar a falha do `fetch` e trocar por "Sem conexão. Verifique a internet e tente de novo." No erro da busca, limpar ou esmaecer os resultados antigos e a contagem, e mostrar o aviso junto do campo de busca (ou no `toast` fixo) com um botão "Tentar de novo".

### 11. Modal da questão: fechar some ao rolar, "Adicionar" só no fim, fundo rola

- **Fluxo:** (c) ler questão com figura.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:**
  - O modal rola por dentro (854px de conteúdo em 760px visíveis em 390x844; 828px em 666px em 360x740). O "X" (31x31px) é posicionado dentro do conteúdo e some ao rolar; no fim da questão não há como fechar sem voltar ao topo ou acertar a faixa de 12px de fundo em volta.
  - "Adicionar à lista" é o último elemento, depois do gabarito, da atribuição e de "Consultar fonte": só aparece depois de rolar tudo.
  - Com o modal aberto, a página de trás rolou 600px (medido com rolagem sintética sobre o fundo; `body` não tem trava de rolagem). Na prévia de impressão essa trava existe.
  - O que funcionou: a figura se ajusta à largura (403px → 326px e 296px), sem rolagem horizontal; a questão com tabela (`fuvest-2025-22`) também coube.
- **Evidência:** `prints/16-modal-questao-figura-topo-390x844.png`, `prints/17-modal-questao-figura-fim-390x844.png` (fim do modal, sem "X"), `prints/18-modal-gabarito-aberto-390x844.png`, `prints/20-modal-questao-tabela-390x844.png`. `src/style.css:757-796`, `src/main.jsx:1254-1330`, `src/main.jsx:448-453` (a trava só vale para a prévia).
- **Correção sugerida:** no celular, modal em tela cheia (ou folha inferior) com cabeçalho fixo (título + fechar de 44px) e rodapé fixo com "Adicionar à lista". Aplicar ao modal a mesma trava de rolagem usada na prévia. Trocar `max-height: 90vh` por `90dvh`.

### 12. Figura que não carrega some sem aviso; figura sem texto alternativo nem zoom

- **Fluxo:** (c) ler questão com figura; estados de erro (simulado: `/media/*` abortado).
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** quando a imagem falha, ela fica com 0px de altura e nenhum aviso: a questão aparece como se não tivesse figura ("Esse cartaz de campanha sugere que…" sem cartaz). A figura dessa questão vem do texto em Markdown e chega com `alt` vazio, então nem o texto alternativo aparece. A impressão trata esse caso (interrompe e avisa); o modal não. A figura também não amplia ao toque; nessa questão o texto dentro da imagem ficou legível, mas é um cartaz simples.
- **Evidência:** `prints/28-imagem-indisponivel-no-modal-390x844.png`, `prints/16-modal-questao-figura-topo-360x740.png`. `src/main.jsx:304-306` (`Rich` não personaliza `img`), `src/main.jsx:312-321`, `src/style.css:804`.
- **Correção sugerida:** em `Rich`, passar um componente `img` ao `react-markdown` com `alt` padrão ("Figura da questão N"), `onError` que mostra "Figura indisponível · tentar de novo" e toque para abrir a imagem em tela cheia com pinça.

### 13. Botão "voltar" do aparelho sai do site em vez de fechar o modal

- **Fluxo:** (c) ler questão.
- **Viewport:** 390x844 e 360x740.
- **O que acontece:** com o modal da questão aberto, "voltar" no histórico não fechou o modal: saiu do app (a página anterior da aba). O rascunho sobreviveu (7 itens ao reabrir), mas busca, filtros e página foram perdidos. Observado só com o modal da questão; a prévia de impressão usa o mesmo tipo de estado (`src/main.jsx:443`), mas **não foi testada com "voltar"**.
- **Evidência:** medição do roteiro (URL antes: `/`; depois: página anterior da aba). Sem print, porque a tela resultante é a de fora do app. `src/main.jsx:438-443`, `src/main.jsx:533-542` (só `Escape` fecha).
- **Correção sugerida:** ao abrir modal ou prévia, `history.pushState`; no `popstate`, fechar. Vale guardar busca e filtros na URL para sobreviverem a um recarregamento.

## P3

### 14. Texto "questãoou" no estado vazio da lista

- **Fluxo:** (b) montar uma lista. **Viewport:** 390x844 e 360x740.
- **O que acontece:** a lista vazia mostra "Toque em Adicionar numa questãoou arraste-a para cá." O `<br />` que separa as linhas é escondido no celular e não sobra espaço entre as palavras.
- **Evidência:** `prints/01-home-390x844.png`. `src/main.jsx:1122-1126`, `src/style.css:1297-1299`.
- **Correção sugerida:** pôr um espaço (`{" "}`) antes do `<br />`. No celular, o texto poderia ser só "Toque em Adicionar numa questão."

### 15. Textos de 9–11px

- **Fluxo:** todos. **Viewport:** 390x844 e 360x740.
- **O que acontece:** boa parte do texto de apoio está abaixo de 12px: "21.181 no acervo", resumo da lista, "Rascunho salvo neste navegador" e rótulo "TÍTULO DA LISTA" em 9px; hashtags, área do cartão, sugestões e nota das hashtags em 10px; prova/questão do cartão, "Ver questão", "Adicionar" e paginação em 11px. O enunciado no modal está em 13px.
- **Evidência:** `prints/10-apos-adicionar-390x844.png`, `prints/22-construtor-acoes-390x844.png`. `src/style.css:1382-1387`, `src/style.css:1407-1409`, e os `font-size` de 10–11px entre as linhas 258 e 726.
- **Correção sugerida:** piso de 12px para texto de apoio e 14px para rótulos de botão no celular; enunciado em 15–16px.

### 16. Lista montada com rolagem aninhada e dica de arrastar

- **Fluxo:** (b) montar uma lista. **Viewport:** 390x844 e 360x740.
- **O que acontece:** a lista de itens tem altura máxima de 250px com rolagem própria (543px de conteúdo com 7 itens): cabem cerca de 3 itens e o gesto de rolar a página "prende" dentro da caixa. A dica "Arraste mais questões para cá" e as alças de arrastar aparecem no celular; **arrastar por toque não foi verificado**.
- **Evidência:** `prints/12-construtor-com-itens-390x844.png`. `src/style.css:1346-1349`, `src/main.jsx:1183`.
- **Correção sugerida:** com a lista numa folha inferior (item 1), deixar a folha rolar inteira, sem caixa interna. Esconder a dica e as alças em `pointer: coarse` se o arrastar por toque não for suportado.

### 17. Itens iguais no construtor

- **Fluxo:** (b) montar uma lista. **Viewport:** 390x844 e 360x740.
- **O que acontece:** as versões em espanhol e em inglês da mesma questão aparecem as duas como "ENEM 2023 · Questão 1"; o cartão do banco mostra o idioma, o item da lista não.
- **Evidência:** `prints/12-construtor-com-itens-390x844.png` (itens 01 e 02). `src/main.jsx:1161` (compare com `src/main.jsx:978-979`).
- **Correção sugerida:** incluir `q.language` no título do item.

### 18. Navegação do topo só com ícones

- **Fluxo:** todos. **Viewport:** 390x844 e 360x740.
- **O que acontece:** abaixo de 820px os rótulos "Banco de questões" e "Minhas listas" ficam com fonte 0 e sobram dois ícones de 40px de largura, sem texto visível. O nome acessível continua lá.
- **Evidência:** `prints/01-home-390x844.png`. `src/style.css:1315-1319`.
- **Correção sugerida:** manter um rótulo curto ("Banco", "Listas") ou levar esses dois destinos para a barra do rodapé proposta no item 1.

## O que funcionou

- **Rolagem horizontal indevida:** nenhuma. Largura do documento igual à da tela na página inicial, com filtros em cascata, nos modais, na prévia e em `/direitos`, nos dois viewports. Em `/direitos` a tabela mais larga rola dentro do próprio contêiner.
- **Lista longa:** não há virtualização, e não faz falta: são 12 cartões por página, cerca de 1.150 nós no DOM. Rolagem programática da página inteira a 16,4ms por quadro em média, sem quadro acima de 32ms (em CPU de desktop; ver "Não verificado"). O custo da lista longa é de navegação (item 3), não de renderização.
- **Tempo de resposta:** busca em ~0,9s e troca de página em ~1,1s, já contando os 220ms de espera de digitação.
- **Estado vazio da busca:** "Nenhuma questão por aqui" com "Limpar filtros", que funcionou (`prints/05-busca-vazia-390x844.png`).
- **"Minhas listas" vazio:** mensagem clara, incluindo que as listas ficam ligadas ao navegador (`prints/21-minhas-listas-vazio-390x844.png`).
- **Modal de cabeçalho com teclado (simulado):** encolhendo a tela em 300px com o campo "Instruções" em foco, o campo continuou visível (`prints/14-modal-cabecalho-teclado-simulado-390x844.png`). É simulação, não teclado real.
- **Impressão e exportação:** "Imprimir / salvar PDF" chamou `window.print()` sem erro; o PDF gerado pelo Chromium saiu em A4, 7 páginas, com cabeçalho, figuras e gabarito em página separada (`prints/30-pdf-gerado-pagina-1-390x844.png`). "Baixar .docx" e "Exportar arquivo" baixaram os arquivos e mostraram o aviso (`prints/25-previa-apos-docx-390x844.png`, `prints/26-exportar-arquivo-toast-390x844.png`).
- **Rascunho:** a lista sobreviveu a sair e voltar ao app.
- **Erros de JavaScript:** nenhum durante o roteiro.

## Não verificado

- **Aparelho real e Safari do iPhone.** Tudo foi medido em Chromium emulado.
- **Teclado virtual real** cobrindo campo (busca, título da lista, modal de cabeçalho): só a simulação por redução de tela.
- **Zoom do iOS ao focar** campos com fonte menor que 16px (item 9).
- **Seletor nativo dos `<select>`** com 127 e 205 opções: o headless não desenha o seletor do sistema.
- **Diálogo de impressão** do Android e do iOS, e o resultado de "salvar PDF" neles.
- **Download real** de .docx e .json no aparelho (onde o arquivo vai parar, se abre).
- **Arrastar por toque** para adicionar e reordenar.
- **"Voltar" do aparelho com a prévia aberta** (item 13).
- **Salvar lista no servidor, abrir lista salva e importar arquivo:** não executados para não gravar em produção.
- **Tema escuro** e **orientação paisagem.**
- **Desempenho em celular lento ou rede móvel:** as medidas de tempo e de quadros são de desktop com rede boa.
- **Questão com tabela larga** (muitas colunas): a única tabela testada tinha 2 colunas e coube.
