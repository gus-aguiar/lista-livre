# Fontes do banco de questões

## Visão geral (2026-12-01)

| Fonte (`source`)                              | Questões            | Licença                                                                         | Como entra                                                             | Detalhes                                                 |
| --------------------------------------------- | ------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| `enem-dev` (ENEM)                             | 2722                | Transcrição comunitária (repositório GPL-2.0) das provas do INEP (CC BY-ND 3.0) | `npm run import`                                                       | esta página                                              |
| `inep-encceja`, `inep-enade`, `inep-revalida` | 335, 437, 229       | CC BY-ND 3.0 (INEP)                                                             | `npm run import:inep`, conferida contra as páginas renderizadas do PDF | [FONTES-PUBLICAS-GOVERNO.md](FONTES-PUBLICAS-GOVERNO.md) |
| `fuvest`, `unicamp`, `oab-fgv`, `poscomp-sbc` | 683, 681, 2210, 138 | **Sem licença aberta**; importação por decisão do autor                         | `npm run import:restritas` (datasets do Hugging Face)                  | [FONTES-RESTRITAS.md](FONTES-RESTRITAS.md)               |

Todas as fontes passam por `npm run bank`, que gera `data/bank.json`. Cada questão leva `source`, `exam` e `rights.attribution`. Hashtags por palavra-chave (`scripts/tags.mjs`) são aplicadas a todas as fontes e são sugestão editorial, não classificação oficial.

## Base usada neste MVP

- **API ENEM / enem.dev**: https://enem.dev — projeto comunitário de questões estruturadas do ENEM, com texto, alternativas, imagens e gabarito. Não é uma API oficial do INEP. O catálogo consultado contém edições de 2009 a 2023.
- **Documentação**: https://docs.enem.dev/introduction
- **Repositório do provedor**: https://github.com/yunger7/enem-api
- **Provas e gabaritos originais, INEP**: https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos

Os arquivos de questões e o manifesto são gerados por `npm run import` e não fazem parte da distribuição do código. A licença MIT do aplicativo não se aplica aos materiais importados.

O manifesto `data/manifest.json` registra a data exata de coleta, edições, total e distribuição por área. `data/questions.json` é o snapshot local: pesquisar não depende da disponibilidade da API. As imagens do ENEM podem ser baixadas para `data/media/enem/` com `npm run import:imagens`, que faz uma requisição por vez com pausa e pode ser retomado. O `npm run bank` troca a URL remota pela local quando o arquivo existe.

Algumas questões chegam da ENEM API com `https://enem.dev/broken-image.svg` no lugar da figura. As que conseguimos recuperar com fidelidade estão descritas em `scripts/enem/figuras-*.json` (caderno oficial do INEP, sha256, página e recorte em pontos do PDF). `npm run import:figuras-enem` baixa o caderno com `fetch-oficial`, confere o sha256 e recorta cada figura para `data/media/enem/<id>-<n>.png`; o `npm run bank` troca o marcador pela figura, retira o aviso de imagem indisponível e registra o caderno na atribuição. Sem o recorte no disco a questão fica como veio. O `npm run bank` lista em `semFigura` as questões que ainda carregam o marcador. O servidor `download.inep.gov.br` não envia o certificado intermediário (RNP ICPEdu, emitido pela GlobalSign): baixe-o pelo endereço AIA do certificado, valide com `openssl verify` e aponte `NODE_EXTRA_CA_CERTS` para ele; não desligue a verificação TLS.

Outras chegam da ENEM API só com a pergunta final, sem o texto-base. O `npm run bank` as marca com `incomplete` e o servidor não as indexa. As que recuperamos estão em `scripts/enem/textos-<ano>.json`: caderno oficial (url e sha256), página do PDF e o texto transcrito sem mudar palavras, conferido contra a página (camada de texto do PDF, OCR e leitura da imagem). Tabelas, esquemas e fórmulas em destaque entram como recorte do caderno (`{{figura N}}` no texto), gerado pelo mesmo `npm run import:figuras-enem`. Frações simples no meio da frase seguem a convenção da própria ENEM API (`2/3`). O `npm run bank` preenche `context` só quando a fonte não traz texto e os recortes existem, e registra caderno e página na atribuição; a questão deixa de ser `incomplete` e volta à busca.

A ENEM API também devolve questões com a área trocada (por exemplo, 2023, questão 93, de Ciências da Natureza, como `ciencias-humanas`). No caderno a área é fixa por faixa de 45 questões, e a ordem mudou entre edições: em 2009, Natureza (1 a 45), Humanas (46 a 90), Linguagens (91 a 135) e Matemática (136 a 180); de 2010 a 2016, Humanas, Natureza, Linguagens e Matemática; de 2017 a 2023, Linguagens, Humanas, Natureza e Matemática. As faixas foram lidas nos cadernos azuis do INEP (Caderno 1, 1º dia, e Caderno 7, 2º dia) de cada edição de 2009 a 2023. O `npm run bank` troca `discipline` e a tag de área pela área da faixa (`enemArea` em `scripts/build-bank.mjs`), sem tocar no texto, e informa o total em `areaCorrigida`; `data/questions.json` continua como veio da fonte. Edições fora dessa lista ficam com a área da fonte até o caderno ser conferido.

## Importação reproduzível

Execute `node scripts/import-data.mjs` na raiz para atualizar todas as edições disponíveis. Opcionalmente informe anos, por exemplo `node scripts/import-data.mjs 2023 2022`; isso **substitui** o snapshot por esses anos.

O importador solicita intervalos de 50 questões, espera ao menos 1,1 segundo entre requisições, tenta novamente em caso de falha e só substitui o arquivo final depois de concluir a coleta e validar IDs únicos. O `offset` da API representa o número inicial da questão, com intervalo inclusivo; avançamos pelo maior número recebido mais um para evitar duplicatas. O bloco inicial de inglês é consultado separadamente; a seleção padrão de idioma varia entre edições. Registros idênticos retornados pelas duas consultas são deduplicados por ano, número e idioma; duplicatas com conteúdo divergente interrompem a publicação do snapshot. Limites documentados: https://docs.enem.dev/rate-limits.md. Nenhum texto de questão é gerado por IA.

## Esquema

`id` combina ENEM, ano, número e idioma; as questões de inglês e espanhol podem compartilhar número. `discipline` usa as quatro áreas da fonte: `matematica`, `linguagens`, `ciencias-humanas`, `ciencias-natureza`. Texto original em Markdown é preservado em `context` e `alternativesIntroduction`. `alternatives` contém `letter`, `text`, `file` e `isCorrect`; `files` preserva as URLs da fonte. `sourceUrl` aponta para o endpoint individual. `language` é `ingles`, `espanhol` ou `null`.

`qualityWarnings` sinaliza imagens explicitamente marcadas como indisponíveis pela fonte (`broken-image.svg`) alternativas em quantidade diferente de cinco ou gabarito que não tenha exatamente uma alternativa correta. Isso não substitui revisão editorial: erros de transcrição, fórmulas e imagens incompletas podem existir mesmo sem aviso. Os totais não implicam cobertura integral de todos os cadernos, aplicações ou questões de cada ano.

## Assuntos e hashtags

As tags de área e idioma vêm dos metadados. As demais são **inferidas por regras simples de palavras-chave** no enunciado e nas alternativas, sem classificação oficial ou validação pedagógica. As regras legíveis estão em `scripts/tags.mjs` e valem para todas as fontes: meio ambiente, energia, geometria, estatística, probabilidade, porcentagem, funções, saúde, genética, química, física, história, geografia, cidadania, filosofia, sociologia, literatura, interpretação de texto, arte/cultura e tecnologia. Uma questão pode receber várias tags e falsos positivos são possíveis. A busca textual é o complemento essencial; refinamento manual é uma evolução prevista.

## Licenças e atribuição

O repositório da API declara GNU GPL-2.0; sua documentação orienta respeitar essa licença e o site declara ter obtido o material de fontes abertas. Este projeto não copia a implementação da API: consome seus dados públicos e mantém a procedência. A declaração do provedor não é uma revisão independente dos direitos de textos, obras e imagens citados dentro das questões. Conservar atribuições originais e revisar as condições dos materiais é necessário antes de uma distribuição comercial ampla. Acesso público não é, por si só, uma licença universal de redistribuição de todo conteúdo incorporado.

Para ampliar o acervo, o portal do INEP é a fonte primária. Microdados estatísticos de candidatos não são um substituto para um banco de enunciados; o processo de ampliar provas em PDF requer extração e revisão editorial.

## Vestibulares e concursos

O levantamento de fontes, direitos e o modelo de procedência estão em [`FONTES-VESTIBULARES-CONCURSOS.md`](FONTES-VESTIBULARES-CONCURSOS.md). As fontes públicas do governo (INEP, OBMEP, MEC RED e dados.gov.br) estão em [`FONTES-PUBLICAS-GOVERNO.md`](FONTES-PUBLICAS-GOVERNO.md). Por enquanto só existe um índice de gabarito da UFRGS, sem enunciados, gerado por `npm run import:ufrgs`, que fica fora do Git em `data/sources/`.
