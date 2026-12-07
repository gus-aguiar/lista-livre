# Proposta do designer — Ciclo 1

- Data: 2026-12-07. Responde às três piores fricções de [ciclo-1.md](ciclo-1.md), pela regra de corte do [estatuto](../ESTATUTO.md).
- Base: `main` em `21f42d3`, lendo `src/main.jsx`, `src/style.css`, `server/app.mjs` e `server/store.mjs`. Nada em `src/` foi alterado.
- Os esboços têm 39 colunas: cada coluna vale 10px de uma tela de 390px.
- Nada aqui foi implementado nem testado. O que depende de aparelho real ou da borda está marcado como **a conferir**.

## Resumo

| #   | Fricção                    | Mudança mínima                                                                                                                | Toques (roteiro)                                   |
| --- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 1   | Servidor fora (502)        | A borda segura o pedido enquanto o app reinicia; o app espera sozinho e avisa "O site está sendo atualizado", sem pedir toque | T2: 23 → 21. T4: 20, sem tela de erro do navegador |
| 2   | Mandar a lista a um colega | Botão "Enviar para um colega" na lista, que abre o compartilhar do celular com um link que já traz a lista                    | T5: 8 (parcial) → 7 (sim)                          |
| 3   | Questões com figura        | Caixa "Só questões com figura" nos filtros e selo "Com figura" no cartão                                                      | T6: 9 (parcial) → 7 (sim)                          |

---

## 1. Servidor fora do ar durante atualização (T2, T4)

### O que o professor deve ver

Nada de erro e nenhum botão para apertar. Uma atualização de alguns segundos deve parecer só uma busca um pouco mais lenta, com uma frase que explica a demora e diz que a lista está guardada.

São três situações, e cada uma pede uma peça pequena:

| Situação                                           | Hoje                                          | Proposta                                                         |
| -------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| A. App aberto, busca ou filtro durante o reinício  | Erro + "Tentar de novo" (2 toques, ~30 s)     | Continua em "Buscando…", com aviso de atualização; volta sozinho |
| B. Abrir ou recarregar o site durante o reinício   | Tela "HTTP ERROR 502" do navegador, em inglês | A página abre normalmente, só mais devagar                       |
| C. Reinício mais longo que a espera (deu problema) | Igual a A e B                                 | Página de espera em português, que recarrega sozinha             |

### Mudança mínima

**1a. Borda (pedido ao hub): segurar o pedido em vez de responder 502.** No `reverse_proxy` do lista-livre no Caddy, mandar tentar de novo o container por até 20 s antes de desistir. Com isso o reinício de poucos segundos vira resposta lenta, tanto para a página (situação B) quanto para `/api` (situação A). É a peça que mais resolve com menos código: duas linhas, nenhuma no app.

```
reverse_proxy <container>:<porta> {
    lb_try_duration 20s
    lb_try_interval 500ms
}
```

**A conferir pelo hub:** que a versão do Caddy da VPS aceita as duas diretivas com um único destino, e que 20 s cobre o reinício real (o QA viu três respostas 502 seguidas em 15 s).

**1b. App: esperar sozinho e explicar a demora.** Três ajustes, todos em código que já existe:

1. `src/main.jsx:494-517` (`api`): quando a resposta final for 502, 503 ou 504, a mensagem passa a ser a de atualização (texto abaixo) em vez de "Não foi possível concluir. Tente novamente.", e o erro leva uma marca (`updating`) para a busca saber que é o caso.
2. `src/main.jsx:916-921` (erro da busca): se o erro tem a marca, **não** mostrar erro: manter `loading`, mostrar o aviso de atualização e repetir a busca sozinho a cada 3 s (o `setAttempt` que o "Tentar de novo" já usa), por até 60 s. Passado isso, cai no erro de hoje, com "Tentar de novo".
3. Busca que passa de 3 s sem resposta (o caso de a borda estar segurando o pedido): trocar "Buscando questões…" pelo mesmo aviso. É um temporizador ao lado do `setLoading(true)` de `src/main.jsx:896`.

Na folha de filtros, enquanto isso, o botão principal mostra "Atualizando…" (hoje vira "Fechar", `src/main.jsx:1472-1476`) e as escolhas feitas continuam marcadas.

**1c. Borda (pedido ao hub): página de espera para o que passar de 20 s.** Um arquivo HTML único, sem depender de nada do container (estilo embutido, sem fonte externa), servido pela borda quando o destino continuar fora. Ele pergunta por `/api/health` a cada 3 s e recarrega a página sozinho quando voltar.

```
handle_errors 502 503 504 {
    root * /srv/lista-livre-aviso
    rewrite * /atualizando.html
    file_server
}
```

**A conferir pelo hub:** sintaxe do `handle_errors` com códigos na versão instalada.

### Textos exatos

| Onde                                               | Texto                                                                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Aviso no lugar dos resultados (situações A e 1b-3) | **O site está sendo atualizado.** Volta sozinho em alguns segundos. Sua lista está guardada.                          |
| Linha ao lado de "Filtros"                         | Atualizando…                                                                                                          |
| Botão principal da folha de filtros                | Atualizando…                                                                                                          |
| Erro depois de 60 s (o de hoje, com novo texto)    | O site não voltou ainda. Sua lista está guardada neste aparelho. — botão **Tentar de novo**                           |
| Erro ao salvar lista durante a atualização         | O site está sendo atualizado. Espere alguns segundos e toque em Salvar lista de novo.                                 |
| Página de espera da borda: título                  | O Lista Livre está sendo atualizado                                                                                   |
| Página de espera da borda: texto                   | Isso leva alguns segundos. Esta página volta sozinha, não precisa fazer nada. Sua lista está guardada neste aparelho. |
| Página de espera da borda: depois de 60 s          | Está demorando mais que o normal. — botão **Tentar agora**                                                            |

"Sua lista está guardada" é verdade nos dois casos: o rascunho fica no navegador (`src/main.jsx:942-944`) e não depende do servidor.

### Esboços

Situação A, app aberto (no lugar dos cartões):

```
┌─────────────────────────────────────┐
│ [≡ Filtros 2]          Atualizando… │
│                                     │
│ Buscando questões…   21.103 no acervo│
│ ┌─────────────────────────────────┐ │
│ │ O site está sendo atualizado.   │ │
│ │ Volta sozinho em alguns         │ │
│ │ segundos. Sua lista está        │ │
│ │ guardada.                       │ │
│ └─────────────────────────────────┘ │
│                                     │
│          (sem botão nenhum)         │
│                                     │
├─────────────────────────────────────┤
│ [0] questões na lista  [Ver lista >]│
└─────────────────────────────────────┘
```

Folha de filtros durante a atualização:

```
┌─────────────────────────────────────┐
│ Filtros                           X │
│ Área ou disciplina                  │
│ [ Ciências da natureza            v]│
│ Prova · ENEM, vestibular ou concurso│
│ [ ENEM (INEP, via ENEM API)       v]│
│ ...                                 │
│ ┌─────────────────────────────────┐ │
│ │ O site está sendo atualizado.   │ │
│ │ Volta sozinho em alguns segundos│ │
│ └─────────────────────────────────┘ │
│ [ Limpar ]  [    Atualizando…     ] │
└─────────────────────────────────────┘
```

Situação C, página de espera da borda:

```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│          lista livre                │
│                                     │
│   O Lista Livre está sendo          │
│   atualizado                        │
│                                     │
│   Isso leva alguns segundos. Esta   │
│   página volta sozinha, não         │
│   precisa fazer nada.               │
│                                     │
│   Sua lista está guardada neste     │
│   aparelho.                         │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

### O que reaproveita

- `attempt` e `setAttempt` da busca (`src/main.jsx:940`, `1448-1451`): a repetição automática é o mesmo gatilho do "Tentar de novo".
- `.searching` (`src/style.css:1243`) para o aviso no lugar dos cartões e `.sheet-error` (`src/style.css:1233`) para o da folha de filtros, com a cor neutra de `.searching` em vez da de erro.
- As repetições que `api` já faz (700 ms + 1.800 ms) ficam como estão.

### Toques e tempo

- **T2:** 23 → 21. Somem os 2 toques ("Fechar", "Tentar de novo"). A espera continua existindo (o tempo do reinício), mas sem ação da pessoa.
- **T4:** 20 toques, sem mudança de contagem. Recarregar durante o reinício deixa de mostrar a tela de erro do navegador: abre devagar (1a) ou mostra a página de espera (1c).

### O que NÃO fazer

- **Deploy sem queda** (dois containers, troca gradual): resolve a causa, mas é obra de infraestrutura numa VPS de 1 vCPU. A espera de 20 s na borda entrega o mesmo resultado para o professor.
- **Guardar o app no aparelho para abrir sem servidor** (service worker): é a mudança grande, e arquivos velhos guardados já foram causa da trava 10 (.docx falhando depois de deploy).
- **Repetir gravações sozinho:** "Salvar lista" novo repetido pode criar a lista duas vezes. Só muda o texto do erro.
- **Barra de progresso, contagem regressiva, animação de carregando:** não tiram passo nem dúvida.
- **Aviso prévio de manutenção, página de status, histórico de quedas.**
- **Mostrar "502" ou qualquer código** em qualquer tela.

---

## 2. Mandar a lista para um colega (T5)

### Mudança mínima

Um botão **"Enviar para um colega"** na folha da lista. Ao tocar, abre a folha de compartilhar do próprio celular (WhatsApp, e-mail etc.) com uma frase e um **link**. O colega toca no link e o Lista Livre abre já com a mesma lista, pronta para imprimir ou trocar questões.

O link carrega a lista dentro dele (título e códigos das questões), então:

- não precisa salvar antes, nem de conta, nem de mudança no servidor;
- não vence (as listas salvas da demonstração somem em 72 h e são por navegador; um link que apontasse para elas quebraria);
- o colega recebe uma **cópia**: o que ele mexer não muda a lista de quem enviou.

### Onde fica

Na folha "Ver lista", como primeiro botão abaixo de "Visualizar e imprimir", na mesma linha de "Salvar lista" (dois botões lado a lado, mesmo estilo `save-button`). Um lugar só: não repetir na prévia.

```
┌─────────────────────────────────────┐
│ [ Lista para colega               ] │
│ ≡ Cabeçalho e instruções          > │
│ ┌─────────────────────────────────┐ │
│ │ 01 Linguagens                 X │ │
│ │ ENEM 2023 · Questão 10   [↑][↓] │ │
│ │ Se a interferência de contas… │ │
│ └─────────────────────────────────┘ │
│ ...                                 │
├─────────────────────────────────────┤
│ 3 questões     1 área de conhecimento│
│ [ 🖨 Visualizar e imprimir        →] │
│                                     │
│ [ 💾 Salvar lista ][ ➤ Enviar para ] │
│                    [   um colega   ] │
│  ⬇ Guardar em arquivo  ⬆ Abrir arquivo│
│     • Rascunho salvo neste navegador │
│          Criar outra lista          │
└─────────────────────────────────────┘
```

Se "Enviar para um colega" não couber em uma linha com fonte de 14px em metade da largura (cerca de 170px), o botão ocupa a linha inteira, logo abaixo de "Salvar lista". Não encurtar o texto.

### O que acontece ao tocar

1. Com a lista vazia o botão fica desligado (como "Guardar em arquivo" hoje).
2. O app monta o link: endereço do site + `?lista=` + os códigos das questões separados por ponto + `&titulo=` + o título.
3. Se o celular tem compartilhar (`navigator.share`): abre a folha do sistema com
   - texto: `Lista de exercícios "Lista para colega" (3 questões), feita no Lista Livre. Toque no link para abrir:`
   - o link.
4. Se não tem (computador, navegador antigo): abre a janela abaixo, reaproveitando `.modal` e `.form-label`.

```
┌─────────────────────────────────────┐
│ Enviar para um colega             X │
│                                     │
│ Copie o link e mande por WhatsApp   │
│ ou e-mail. Quem abrir vê esta lista │
│ e pode imprimir ou trocar questões. │
│                                     │
│ [ https://lista…/?lista=enem-2023… ]│
│                                     │
│ [          Copiar link            ] │
└─────────────────────────────────────┘
```

Ao tocar em "Copiar link": aviso "Link copiado. Cole na conversa com seu colega." (o `toast` de hoje).

**Não vai no link:** professor, escola e turma. São de quem enviou; o colega preenche os dele em "Cabeçalho e instruções".

### O que o colega vê ao abrir o link

- **Sem lista em andamento:** o app abre com a folha da lista aberta e o aviso "Lista recebida: Lista para colega · 3 questões".
- **Com lista em andamento** (tem questões no rascunho): uma pergunta antes, para não apagar o trabalho dele. Reaproveita a janela de "Criar outra lista?" (`src/main.jsx`, `modal === "new"`).

```
┌─────────────────────────────────────┐
│ Abrir a lista que você recebeu?   X │
│                                     │
│ "Lista para colega", com 3 questões.│
│ Você já tem uma lista em andamento  │
│ com 5 questões. Ela será trocada    │
│ pela lista recebida.                │
│                                     │
│ [     Abrir a lista recebida      ] │
│ [    Continuar com a minha lista  ] │
└─────────────────────────────────────┘
```

- **Questão que não existe mais no acervo:** entra o resto, com o aviso que `importList` já dá ("N questão(ões) não estão neste acervo e ficaram de fora", `src/main.jsx:1135-1139`).
- Depois de abrir, o `?lista=` sai do endereço (`history.replaceState`), para que recarregar a página não troque a lista de novo.

### O que reaproveita

- `importList` (`src/main.jsx:1113-1144`): buscar as questões pelo código, montar a lista e avisar o que faltou é exatamente o que o link precisa; muda só a origem (endereço em vez de arquivo).
- `readUrl` (`src/main.jsx:436-442`): já lê o endereço ao abrir.
- `save-button`, `.modal`, `.form-label`, `toast`: nenhum estilo novo.

### Tamanho do link (medido no acervo local)

- 10 questões do ENEM: cerca de 200 caracteres.
- 45 questões do ENEM (simulado inteiro): cerca de 750.
- Pior caso, 45 questões de concurso com os códigos mais longos (61 caracteres): cerca de 2.800.

O link fica comprido e feio na conversa, mas funciona. **A conferir em aparelho real:** como o WhatsApp mostra um link de 2.800 caracteres e se a folha de compartilhar abre a partir do botão.

### Toques

Pelo roteiro da T5: chip (1) + 3 questões (3) + "Ver lista" (1) + título (1) + "Enviar para um colega" (1) = **7**, contra 8 hoje, e a tarefa passa de parcial a **sim** (o app entrega algo enviável sem sair dele). Escolher o aplicativo e o contato acontece na folha do sistema e não é do app.

Na automação do QA o Chromium não tem compartilhar: o caminho medido será o da janela "Copiar link" (7 toques + 1 em "Copiar link" = 8, concluído).

### O que NÃO fazer

- **Conta, login, "meus colegas", permissão de ver ou editar.**
- **Edição conjunta ou lista que atualiza para os dois.** O colega recebe cópia.
- **Link curto guardado no servidor:** exige rota pública nova e, na demonstração, o link morreria em 72 h. Fica para quando o link comprido se mostrar um problema real.
- **Botão próprio de WhatsApp, QR code, envio por e-mail pelo app.** A folha do celular já tem tudo.
- **Enviar o .docx pelo compartilhar:** o colega recebe um arquivo que não dá para trocar questão no celular; "Baixar .docx" continua onde está para quem quer o arquivo.
- **Mexer em "Guardar em arquivo" / "Abrir arquivo".** Ficam como estão neste ciclo.
- **Segundo botão na prévia.**

---

## 3. Achar questões com figura (T6)

### Mudança mínima

Duas peças que dependem do mesmo dado novo, "esta questão tem figura":

1. **Filtro:** uma caixa de marcar **"Só questões com figura"** na folha de filtros.
2. **Marca:** um selo **"Com figura"** no cartão da questão.

Com as duas, o professor filtra e confere sem abrir questão por questão.

### O que conta como "com figura"

A questão tem pelo menos uma imagem no enunciado ou nas alternativas: `files` não vazio, imagem no texto (`![`) do contexto ou da introdução das alternativas, ou alternativa com `file`. A figura de erro da fonte (`broken-image`, que `isBrokenFigure` em `src/main.jsx:520` já reconhece) **não** conta.

No acervo local isso dá 2.883 de 21.181 questões; em 2019, 146 de 470.

### Onde fica o filtro

Na folha "Filtros", logo abaixo de "Ano da prova": aparece na primeira tela da folha, sem rolar.

```
┌─────────────────────────────────────┐
│ Filtros                           X │
│                                     │
│ Nível de ensino                     │
│ [ Todos os níveis                 v]│
│ Área ou disciplina                  │
│ [ Todas as áreas                  v]│
│ Ano da prova                        │
│ [ 2019                            v]│
│                                     │
│ [✓] Só questões com figura          │
│                                     │
│ Prova · ENEM, vestibular ou concurso│
│ [ Todas as provas                 v]│
│ ...                                 │
│ [ Limpar ]  [   Ver 146 questões  ] │
└─────────────────────────────────────┘
```

- Linha inteira tocável, com 44px de altura (a caixa e o texto num `label`, como "Incluir gabarito no final" na prévia, `src/main.jsx:2115-2123`).
- Ao marcar: a contagem do botão atualiza ("Ver 146 questões"), o número ao lado de "Filtros" sobe 1, e "Limpar" desmarca junto com os outros.
- Vai para o endereço como os outros filtros (`figura=1` em `URL_KEYS`, `src/main.jsx:425-435`), então sobrevive a recarregar e ao "voltar".

### Onde fica a marca

No topo do cartão, ao lado da área, com o estilo dos selos que já existem (`.badge`, `src/style.css`, e o componente `Badges`, `src/main.jsx:51-62`), em cor neutra (não é alerta) e com o ícone de imagem do `lucide-react`.

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │ [Ciências da natureza]          │ │
│ │ [▣ Com figura]                  │ │
│ │ ENEM 2019 • Questão 113         │ │
│ │                                 │ │
│ │ O espectrômetro de massa de     │ │
│ │ tempo de voo é um dispositivo   │ │
│ │ utilizado para medir a massa de │ │
│ │ íons. Nele, um íon de carga…    │ │
│ │                                 │ │
│ │ #ciencias-natureza  #fisica     │ │
│ │ ─────────────────────────────── │ │
│ │ Ver questão →     [+ Adicionar] │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

Se couber na largura, o selo fica na mesma linha da área; senão, quebra para a linha de baixo, como no esboço.

Efeito colateral útil: os 6 cartões com prévia vazia (fricção 7) passam a mostrar "Com figura", o que explica por que não há texto. Não resolve a fricção 7; só tira a dúvida.

### O que muda no servidor

- `server/store.mjs:76-110` (carga do acervo): calcular `hasFigure` uma vez por questão e gravar no próprio registro.
- `server/store.mjs:15-23` e `filterWhere` (`33-50`): aceitar `figura=1` como condição `json_extract(payload, '$.hasFigure') = 1`. As contagens dos outros menus passam a respeitar o filtro sem mais código, porque usam o mesmo `filterWhere`.
- O cartão lê `q.hasFigure` do que a busca já devolve.

**A conferir na implementação:** o banco só é recarregado quando a assinatura do acervo muda; a primeira publicação precisa forçar a recarga para o campo existir.

### Toques

Pelo roteiro da T6: Filtros (1) + ano (2) + "Ver N questões" (1) = 4; depois Filtros (1) + "Só questões com figura" (1) + "Ver N questões" (1) = 3. Total **7**, contra 9 hoje, e a parte da figura passa de parcial a **sim**. O passo 4 do roteiro (abrir e fechar uma questão para conferir a figura) deixa de ser necessário, porque o selo está no cartão.

Quem marca ano e figura de uma vez só gasta 5.

### O que NÃO fazer

- **Miniatura da figura no cartão.** Muda a altura do cartão e a rolagem; o selo já responde "tem figura?".
- **Tipos de figura** (gráfico, tabela, mapa, charge): pede classificar o acervo, que é dos extratores.
- **Filtro "sem figura".** Nenhuma tarefa pede.
- **Selo na folha da lista e na prévia.** A tarefa é achar; lá não tira passo.
- **Contagem ao lado da caixa** ("Só questões com figura (146)"): o botão "Ver N questões" já mostra.
- **Menu suspenso de "Figura: todas / com / sem".** Uma caixa custa 1 toque; o menu custa 2.
- **Buscar pela palavra "figura" por baixo dos panos.** É o contorno de hoje e só acha quem cita a palavra.

---

## Ordem sugerida

1. **Figura (3):** só código do app e do servidor, sem dependência externa, e fecha uma tarefa parcial.
2. **Enviar (2):** só código do app; fecha a outra tarefa parcial.
3. **Atualização (1):** o 1b é do app e pode ir logo; 1a e 1c dependem do hub. Se só um pedido couber, o 1a (duas linhas na borda) é o que mais resolve.

## Não verificado

- Diretivas do Caddy na versão instalada na VPS e duração real do reinício.
- Folha de compartilhar em aparelho real (Android e iPhone) e aparência de link longo no WhatsApp.
- Largura real dos botões lado a lado e do selo no cartão: os esboços são de posição, não de medida.
- Tempo da busca com o filtro de figura no servidor de produção (1 vCPU).
