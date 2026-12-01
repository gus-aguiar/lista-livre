# Fontes públicas do governo: existe um banco aberto de questões?

Status: pesquisa, sem importação. Data de acesso de todas as fontes: **2026-11-26**. Complementa [`FONTES-VESTIBULARES-CONCURSOS.md`](FONTES-VESTIBULARES-CONCURSOS.md).

## Resposta curta

**Não existe** um banco público e estruturado de questões mantido pelo governo. O Banco Nacional de Itens (BNI) do INEP existe, mas é **restrito e sigiloso**.

O que existe é melhor do que parecia: **as provas que o próprio INEP publica estão sob licença aberta.** O rodapé do portal gov.br do INEP diz, nas páginas de provas e gabaritos: _"Todo o conteúdo deste site está publicado sob a licença [Creative Commons Atribuição-SemDerivações 3.0 Não Adaptada](https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR)"_. Isso cobre ENEM, ENCCEJA, ENADE e Revalida. A CC BY-ND permite copiar e redistribuir, inclusive com fim comercial, desde que haja atribuição e **sem alterar o texto**. A Vision já exige exatamente isso: o texto da questão nunca é reescrito.

O formato continua sendo PDF, então a extração precisa de revisão por pessoa. O ENEM também publica versões em **texto (`.txt`, DOSVOX)**, com descrição das imagens, o que facilita muito a extração.

## Vereditos

| Fonte                                         | O que é                                                            | Volume aproximado                                                                                                                                                                                                                                                                                | Formato                                      | Licença ou termos                                                                                                                                                                                                                 | Veredito                                                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **ENEM** (INEP)                               | Exame do ensino médio                                              | Provas de 1998 a 2025; em 2024 eram 61 arquivos                                                                                                                                                                                                                                                  | PDF, `.txt` DOSVOX e versões ampliadas       | CC BY-ND 3.0 (rodapé gov.br)                                                                                                                                                                                                      | **Pode usar o texto**, literal e com atribuição. Dá para migrar a origem de enem.dev para o INEP.                                          |
| **ENCCEJA** (INEP)                            | Certificação dos ensinos fundamental e médio para jovens e adultos | 594 arquivos, de 2002 a 2025. O INEP publica _"os Cadernos de Questões de algumas edições do Encceja e os gabaritos de todas as aplicações"_                                                                                                                                                     | PDF por nível e área, mais versões ampliadas | CC BY-ND 3.0                                                                                                                                                                                                                      | **Pode usar o texto.** É a mais útil para o público do lista-livre.                                                                        |
| **ENADE** (INEP)                              | Exame dos concluintes do ensino superior, por curso                | 1.674 arquivos, de 2004 a 2025, entre provas, gabaritos e padrões de resposta. Cerca de 40 questões por prova                                                                                                                                                                                    | PDF por curso                                | CC BY-ND 3.0                                                                                                                                                                                                                      | **Pode usar o texto**, mas o público é de nicho (superior). Prioridade baixa.                                                              |
| **Revalida** (INEP)                           | Revalidação de diploma médico estrangeiro                          | 174 arquivos, de 2011 a 2025                                                                                                                                                                                                                                                                     | PDF, objetiva e discursiva                   | CC BY-ND 3.0                                                                                                                                                                                                                      | **Pode usar o texto**, mas é nicho (medicina). Prioridade baixa.                                                                           |
| **Celpe-Bras** (INEP)                         | Proficiência em português como língua estrangeira                  | O INEP não tem página de provas (`/celpe-bras/provas-e-gabaritos` dá 404). Há um [acervo de pesquisa na UFRGS](https://www.ufrgs.br/acervocelpebras/)                                                                                                                                            | Tarefas comunicativas, sem múltipla escolha  | O acervo é um projeto de pesquisa, sem licença declarada                                                                                                                                                                          | **Fora.** O formato não tem gabarito e não serve para lista de exercícios.                                                                 |
| **SAEB**, itens liberados (INEP)              | Avaliação da educação básica                                       | `/saeb/itens-liberados` dá 404. A [Decisão CMRI 174/2022](https://www.gov.br/casacivil/pt-br/assuntos/colegiados/comissao-mista-de-reavaliacao-de-informacoes-cmri/decisoes-de-recurso-de-4a-instancia/2022/decisao-174-2022-nup-23546-012072-2022-51.pdf) negou acesso aos itens de 2001 a 2010 | n/a                                          | Sigilo: _"os cadernos de prova são recolhidos para que os itens não se tornem públicos, para que possam ser reutilizados"_                                                                                                        | **Fora.** Os textos não são publicados.                                                                                                    |
| **BNI** (INEP)                                | Banco Nacional de Itens                                            | n/a                                                                                                                                                                                                                                                                                              | n/a                                          | [Página do BNI](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/bni): ambiente segregado, com acesso controlado e termo de sigilo para colaboradores (Portarias INEP 454/2021 e 476/2024)          | **Restrito, confirmado. Fora.**                                                                                                            |
| **Microdados do ENEM** (INEP / dados abertos) | Bases de participantes e de itens                                  | De 1998 a 2023. O arquivo `ITENS_PROVA` traz código do item, posição, cor da prova, área, habilidade e gabarito                                                                                                                                                                                  | CSV estruturado                              | CC BY 4.0 (Portaria INEP 496/2021, licença padrão dos dados abertos do INEP)                                                                                                                                                      | **Só gabarito e metadados.** Não tem enunciado, mas serve para conferir o gabarito oficial e acrescentar a habilidade às questões do ENEM. |
| **OBMEP**, Bancos de Questões (IMPA)          | Problemas de olimpíada de matemática                               | 15 edições, de 2006 a 2020. O de 2020 tem 175 páginas                                                                                                                                                                                                                                            | PDF no Google Drive                          | O PDF de 2020 diz: _"Copyright© 2020 by IMPA. Direitos reservados, 2020 pela Associação Instituto Nacional de Matemática Pura e Aplicada – IMPA"_                                                                                 | **Fora.** Só com autorização do IMPA.                                                                                                      |
| **MEC RED / Plataforma Integrada**            | Repositório de recursos educacionais enviados por usuários         | Milhares de recursos, sem banco de questões                                                                                                                                                                                                                                                      | Variado                                      | A licença é definida recurso a recurso. Um estudo do ICMC-USP achou 70,8% dos recursos analisados sem licença informada                                                                                                           | **Fora como fonte em massa.** Só vale caso a caso, para recurso com CC BY ou CC BY-SA explícita.                                           |
| **dados.gov.br**                              | Catálogo federal de dados abertos                                  | Conjuntos do INEP (microdados)                                                                                                                                                                                                                                                                   | CSV                                          | Licenças abertas, como CC BY 4.0 e ODbL                                                                                                                                                                                           | **Só metadados.** Não tem enunciado de questão.                                                                                            |
| **Universidades e institutos federais**       | Vestibulares e processos seletivos próprios                        | n/a                                                                                                                                                                                                                                                                                              | PDF                                          | Nenhuma licença aberta encontrada. IFSC: _"Todos os Direitos Reservados"_. IFBA: _"Todos os direitos reservados"_. IFRN: _"Copyright ©"_. IFRS, IFSul, IFB, IFES, IFMG, CEFET-MG, UFSC e UFPR não declaram nada na página inicial | **Fora**, ou só gabarito, como a UFRGS no PR #5.                                                                                           |

## Lei 9.610/1998, art. 8º: há exceção para provas de órgãos públicos?

**Não.** O art. 8º, IV, exclui da proteção _"os textos de tratados ou convenções, leis, decretos, regulamentos, decisões judiciais e demais atos oficiais"_. Uma questão de prova é obra criativa, não ato normativo nem decisório. O edital pode ser ato oficial; o caderno, não. Além disso, o art. 6º diz que obras apenas subvencionadas pelo poder público não caem em domínio público. A lei não tem regra geral para obra feita por servidor.

O que libera o uso das provas do INEP **não é o art. 8º, mas a licença CC BY-ND** que o próprio INEP declara. Onde não houver licença, vale o art. 29 (autorização prévia e expressa) e o veredito continua "fora".

Isto é análise de risco feita por engenharia, não parecer jurídico.

## Cuidados para usar o texto do INEP

1. **Atribuição** em cada questão e no rodapé da folha impressa: "INEP, ENCCEJA 2024, caderno X, questão N", com link do PDF e da licença CC BY-ND 3.0.
2. **Texto literal.** Vale corrigir caractere de extração para bater com o PDF. Não vale reescrever, resumir nem "consertar" o enunciado, porque a licença não permite obra derivada. Erro da fonte continua aparecendo como aviso, como a Vision já determina.
3. **Material de terceiros dentro da questão** (trechos de livros, letras, fotos e charges) **não é coberto pela licença do INEP.** O INEP usa esse material amparado na citação (art. 46, III). Conservar o crédito exatamente como no caderno e marcar o item em `rights.thirdPartyExcerpts`. Em imagem de terceiros, preferir linkar a origem a hospedar uma cópia.
4. A licença aparece no rodapé do site, e os PDFs ficam em `download.inep.gov.br`. Entender que ela cobre os arquivos ligados nessas páginas é uma interpretação razoável, mas é interpretação. Antes de publicar na demo, vale pedir confirmação por escrito ao INEP pelo Fala.BR.
5. Registrar em `rights.basis` o valor `licenca:CC-BY-ND-3.0`, com `retrievedAt` e o SHA-256 do PDF, seguindo o modelo do doc anterior.

## Próximo passo sugerido

Fazer uma prova de conceito com o **ENCCEJA** (ensino médio, uma área, uma edição recente): baixar o caderno e o gabarito oficiais, extrair o texto, revisar à mão contra o PDF e marcar `status: "revisado"`. Em paralelo, um importador de `ITENS_PROVA` dos microdados do ENEM confere o gabarito das questões que já estão no acervo. As duas coisas ficam para um PR próprio, com o OK do autor.

## Prova de conceito: ENCCEJA 2022, Ciências Humanas (ensino médio)

Status (2026-11-30): **publicado no acervo** a pedido do autor. `npm run bank` junta o ENEM com as fontes de `data/sources/` em `data/bank.json`, que é o acervo carregado pelo app. Só entram itens com `status: "revisado"` (25 deste caderno); os 5 `requer-figura` ficam fora. Cada questão leva `source`, `exam` e `rights.attribution`, mostrados no detalhe da questão e na folha impressa. Pedir a confirmação por escrito ao INEP pelo Fala.BR continua recomendado.

- **Edição:** 2022 é a mais recente com cadernos publicados; de 2023 a 2025 o INEP só publicou gabaritos. A prova de conceito cobre um caderno: Ensino Médio, Prova IV, Ciências Humanas e suas Tecnologias, questões 31 a 60. Os outros cadernos da edição usam o mesmo importador, cada um com a sua configuração revisada.
- **Como rodar:** `npm run import:encceja`. Requer `pdftotext` (poppler-utils).
- **O que fica no Git:** `scripts/import-encceja.mjs` e `scripts/encceja/2022-em-ciencias-humanas.json`. A configuração **não contém texto de questão**, só:
  - o SHA-256 do caderno e do gabarito oficiais;
  - o layout de cada página (uma ou duas colunas);
  - as marcações de figura, verso e título;
  - o hash das linhas internas de figura que são removidas;
  - o `reviewedSha256` de cada questão revisada.

**Fidelidade (CC BY-ND, texto literal)** é garantida em quatro camadas:

1. **Tokens.** Para cada questão, a sequência de palavras da transcrição (parágrafos e alternativas) é **idêntica** à do PDF recortado por coluna. Só mudam espaços e quebras de linha. Qualquer palavra trocada, acrescentada ou omitida interrompe a importação.
2. **Conferência independente.** Cada parágrafo e cada alternativa também precisam existir, com os mesmos caracteres na mesma ordem, na extração da página inteira em modo `-raw`. Isso pega recorte errado de coluna.
3. **Revisão contra a página renderizada**, feita por agente e registrada em `reviewedSha256` (o registro não guarda quem revisou). A estrutura foi conferida contra as páginas renderizadas: título, texto, crédito, comando e alternativas. A página 7, de duas colunas, foi conferida palavra por palavra. O hash da revisão fica em `reviewedSha256`: se o INEP trocar o PDF (o SHA-256 muda) ou a extração mudar, a importação para e pede nova revisão.
4. **Gabarito.** As 30 respostas vêm do PDF oficial do gabarito e foram conferidas.

**Resultado:** 30 questões, 25 com `status: "revisado"`. As 5 com mapa ou charge (31, 36, 50, 52 e 54) ficam como `requer-figura`, com aviso e link para a página do PDF, porque a figura não é reproduzida. Cada questão leva `rights.basis: "licenca:CC-BY-ND-3.0"`, a atribuição "INEP. ENCCEJA 2022, …, questão N" com o link do PDF e os créditos de terceiros em `thirdPartyExcerpts`. Os testes (`tests/encceja.test.mjs`) usam texto sintético.

**Limites conhecidos:**

- Itálico e negrito do caderno não são preservados. Isso muda a apresentação, não o texto.
- O certificado TLS de `download.inep.gov.br` vem sem a cadeia intermediária. O download não verifica a cadeia e depende do SHA-256 fixado na configuração.

## Fontes primárias (acessadas em 2026-11-26)

- INEP, provas e gabaritos: [ENEM](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos), [ENCCEJA](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/encceja/provas-e-gabaritos), [ENADE](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enade/provas-e-gabaritos), [Revalida](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/revalida/provas-e-gabaritos). As contagens de arquivos foram feitas sobre as páginas por ano (`.../provas-e-gabaritos/<ano>`), considerando links únicos para `download.inep.gov.br`.
- [INEP, BNI](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/bni).
- [CMRI, Decisão 174/2022](https://www.gov.br/casacivil/pt-br/assuntos/colegiados/comissao-mista-de-reavaliacao-de-informacoes-cmri/decisoes-de-recurso-de-4a-instancia/2022/decisao-174-2022-nup-23546-012072-2022-51.pdf) (SAEB).
- [INEP, microdados do ENEM](https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/enem); Portaria INEP 496, de 13/10/2021 (CC BY 4.0 nos dados abertos).
- [OBMEP, Banco de Questões](https://www.obmep.org.br/banco.htm) (o aviso de direitos foi lido no PDF de 2020).
- [Plataforma Integrada MEC](https://plataformaintegrada.mec.gov.br/); [estudo do ICMC-USP sobre licenças no MEC RED](https://especializacao.icmc.usp.br/documentos/tcc/manuel_neto.pdf).
- [dados.gov.br](https://dados.gov.br/).
- Rodapés: [IFSC](https://www.ifsc.edu.br/), [IFBA](https://portal.ifba.edu.br/), [IFRN](https://portal.ifrn.edu.br/).
- [Lei 9.610/1998](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm): arts. 6º, 7º, 8º, 29 e 46.

## Acervo ampliado: o que entra e o que fica bloqueado (2026-11-30)

| Fonte                                              | Licença                                      | Situação                                               |
| -------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------ |
| ENEM (INEP, via enem.dev)                          | CC BY-ND 3.0                                 | No acervo, agora com `source: "enem-dev"` e atribuição |
| ENCCEJA 2022, 16 cadernos (EF e EM, regular e PPL) | CC BY-ND 3.0                                 | **No acervo**: 335 de 480 questões                     |
| ENADE, Revalida                                    | CC BY-ND 3.0                                 | Liberados, prioridade baixa (nicho)                    |
| Fuvest, Unicamp, UERJ, UFRGS                       | Sem licença / "todos os direitos reservados" | **Bloqueado** (texto); só gabarito/índice              |
| OBMEP / OBM                                        | © IMPA, direitos reservados                  | **Bloqueado** até autorização do IMPA                  |
| Concursos (Cebraspe, FGV, FCC, Vunesp)             | Direitos das bancas                          | **Bloqueado**                                          |

CC BY-ND permite copiar e redistribuir o texto literal, inclusive com fim comercial, com atribuição. Não permite adaptar: por isso o importador recusa qualquer diferença de palavra contra o PDF e não reproduz figuras.

## ENCCEJA 2022 completo (2026-11-30)

`npm run import:encceja` processa as 16 configurações em `scripts/encceja/`, uma por caderno, cada uma revisada contra as páginas renderizadas do PDF. Resultado: **335 de 480 questões no acervo**.

| Status                | O que é                                                                                                                                                          | No acervo?       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `revisado`            | Texto literal conferido; figura do INEP (gráfico, tabela, diagrama sem crédito de terceiros) recortada do PDF como PNG (`figures`, servida em `/media/encceja/`) | Sim (45 figuras) |
| `figura-de-terceiros` | Foto, mapa, charge ou gráfico com crédito de terceiros (`figureThirdParty`), não coberto pela licença do INEP                                                    | Não              |
| `excluida`            | A extração não representa o PDF fielmente: frações empilhadas, índices e expoentes, alternativas em imagem, linhas embaralhadas (`skip`)                         | Não              |

Por caderno, o campo `foraDoAcervo` de `data/sources/<idPrefix>.json` lista número, status e motivo.

**Parágrafos e estrofes:** o modo texto do pdftotext não marca a separação entre parágrafos. O importador lê também o `-bbox-layout` e insere a quebra quando há vão vertical maior que 3 pt entre blocos; só acrescenta linhas em branco, então palavras, ordem e `reviewedSha256` não mudam. `titleLines` conta as N primeiras linhas não vazias do corpo. **Limites conhecidos:** parágrafos marcados só por recuo, sem vão, e listas com marcador (•) continuam corridos. O padrão de crédito não reconhece "SOBRENOME JR., X." nem nomes com "E" isolado; essas questões foram excluídas.

## ENADE 2025 e Revalida (2026-12-01)

O mesmo importador (`scripts/import-encceja.mjs`, `npm run import:inep`) cobre ENADE e Revalida, com `config.exame` (nome, `source`, tipo, curso), `faixas` (Formação Geral) e gabarito em grade (`gabarito.formato: "grade"`). As mesmas regras de literalidade, figura do INEP, figura de terceiros e `skip` valem para os três exames.

| Exame      | Cadernos                                                             | No acervo  | Observações                                                                                                                                                                                                                                                                   |
| ---------- | -------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENADE 2025 | 17 cursos, versão 1 de cada caderno (as versões 2 a 5 só embaralham) | 409        | A Formação Geral é revisada uma vez: a do bacharelado no caderno de Administração, a do tecnólogo no de Gestão de RH. Nos outros cursos ela fica com `skip`; conferi que o texto é idêntico (hash) nos 15 cadernos. `build-bank` deduplica por texto. Discursivas ficam fora. |
| Revalida   | 2024/1, 2024/2 e 2025/1, prova objetiva, gabarito definitivo         | 217 de 300 | 2025/2 fica fora porque só tem gabarito preliminar. As anuladas entram com aviso.                                                                                                                                                                                             |

**Principais motivos de exclusão:**

- hífen de fim de linha perdido em palavra composta ou URL de crédito (o pdftotext junta as partes);
- índices, expoentes e frações perdidos;
- linhas justificadas extraídas palavra a palavra;
- alternativas em imagem;
- tabelas achatadas que não foram convertidas em figura.

O motivo de cada questão fica em `foraDoAcervo`.

**Próximos:** ENADE 2023 (35 cadernos) e edições anteriores.

## Busca em datasets públicos (2026-12-01)

Busquei em Hugging Face, GitHub e Kaggle (API pública). **Nenhum dataset tem licença válida do dono da prova além do INEP.**

- **Fora:** BLUEX (Fuvest e Unicamp), datasets de OAB/FGV, POSCOMP/SBC e "concursos". A licença declarada (CC BY, MIT, CC0) não vale porque quem publicou não é o dono da prova.
- **Só repetem o INEP:** os datasets de ENEM e ENADE (maritaca-ai/enem, ENEM-VL no Kaggle). Melhor importar direto do PDF oficial.
- **Só para conferir gabarito:** o ENEM Official Answer Keys (Kaggle, CC0) e os microdados do ENCCEJA 2022.
- **Decisão do Gustavo:** pedido formal de licença à SBC para o POSCOMP.

## Hífen de fim de linha (2026-12-01)

O pdftotext agora roda com `-remove-hyphens soft`, que remove só o hífen discricionário (a quebra silábica do diagramador). Uma linha que termina em hífen real ("pronto-", URL) recebe a primeira palavra da linha seguinte sem espaço. Antes, o modo padrão apagava também o hífen real, e a palavra saía "prontosocorro". Isso excluía cerca de 60 questões, das quais 43 voltaram ao acervo depois da revisão.

**Conferência:**

- `DEBUG_JOINS=1` lista cada junção feita: são 14, todas em URLs de crédito.
- Uma varredura no acervo não achou palavra com hífen silábico indevido.

O único caso desse tipo, "acompanha-/mento" (Revalida 2024/2, questão 66), continua excluído.
