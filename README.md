<div align="center">
  <img src="public/favicon.svg" width="64" alt="Lista Livre" />
  <h1>Lista Livre</h1>
  <p>Boas questões. Questões reais, prontas para a turma.</p>
  <p>Um editor open source para professores criarem listas de exercícios com questões de provas reais: ENEM, ENCCEJA, ENADE, Revalida, vestibulares e mais.</p>

[![CI](https://github.com/gus-aguiar/lista-livre/actions/workflows/ci.yml/badge.svg)](https://github.com/gus-aguiar/lista-livre/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-7c3aed)](LICENSE)
[![Node 24](https://img.shields.io/badge/Node.js-24-6d28d9)](https://nodejs.org/)

[English](README.en.md) · [Contribuir](CONTRIBUTING.md) · [Reportar problema](https://github.com/gus-aguiar/lista-livre/issues/new/choose)
</div>

![Interface roxa do Lista Livre](docs/images/app.png)

## O que você pode fazer

- Buscar no enunciado, nas alternativas e nas hashtags, combinando assuntos entre áreas.
- Filtrar questões por ano e área do conhecimento.
- Alternar entre temas roxo claro e escuro, com preferência salva e detecção do tema do sistema.
- Arrastar questões para uma lista e reordenar; botões também permitem usar teclado ou celular.
- Personalizar título, escola, professor, turma e instruções.
- Salvar listas no SQLite e recuperar o rascunho no navegador.
- Imprimir ou salvar PDF, com gabarito opcional em página separada.
- Imprimir 1, 2 ou 4 versões da mesma prova (A, B, C, D): muda só a ordem das questões, com um gabarito por versão.

## Começar

Requer **Node.js 24.x**, npm e internet para a importação inicial. Não requer chave de API, conta, Docker ou banco externo.

```sh
git clone https://github.com/gus-aguiar/lista-livre.git
cd lista-livre
npm ci
npm run import
npm run bank   # junta ENEM + fontes revisadas de data/sources/ em data/bank.json
npm run build
npm start
```

Abra **http://localhost:3000**. A importação leva alguns minutos e respeita os limites do provedor. Para experimentar mais rápido, substitua o comando de importação por `npm run import -- 2023`.

O importador cria `data/questions.json` e `data/manifest.json`. O servidor cria e indexa `data/app.sqlite` automaticamente. Arquivos importados e listas pessoais ficam na sua máquina, fora do Git.

> Acervo em 01/12/2026: **3.723 questões com licença aberta** (ENEM 2009–2023: 2.722; ENCCEJA 2022: 335; ENADE 2025: 437; Revalida: 229) e mais **3.712 de fontes sem licença aberta** (Fuvest, Unicamp, OAB e POSCOMP), que só aparecem com `ENABLED_RESTRICTED_SOURCES`. Os números mudam a cada importação; veja [as fontes](docs/SOURCES.md).

## Desenvolvimento

```sh
npm run dev
```

Frontend: http://localhost:5173. Backend: http://localhost:3000. O Vite encaminha `/api` para o backend. Na versão de produção, Express serve tanto a API quanto o frontend compilado.

```sh
npm test                  # Busca, API HTTP e persistência, com dados de teste próprios
npm run build             # Build de produção
npm run format:check      # Formatação
npx playwright install chromium
npm run test:browser      # Fluxo completo; requer questões já importadas
```

O teste de navegador usa um banco temporário e não altera suas listas. Pode usar o Chrome instalado em `/usr/bin/google-chrome`, `CHROME_PATH` ou o Chromium do Playwright. A integração contínua roda testes, build e formatação sem acessar o acervo externo.

## Como funciona

**React + Vite** no frontend; **Express + SQLite FTS5** no backend. Markdown é renderizado sem aceitar HTML bruto. As fontes tipográficas são empacotadas localmente.

| Diretório                 | Responsabilidade                                    |
| ------------------------- | --------------------------------------------------- |
| `src/`                    | Busca, editor de listas, tema e impressão           |
| `server/`                 | API, índice de busca e persistência                 |
| `scripts/import-data.mjs` | Importação reproduzível e tags temáticas por regras |
| `tests/`                  | Integração HTTP, persistência e fluxo no navegador  |
| `docs/`                   | Fontes dos dados e documentação da API              |
| `data/`                   | Arquivos gerados localmente, não publicados         |

Consulte o [contrato da API](docs/API.md) para integrações.

## Dados, qualidade e licença

O **código original deste projeto é MIT**. Você pode usar, modificar e distribuir o software conforme a [licença](LICENSE). Conteúdo importado de terceiros não passa a ser MIT por ser usado pelo aplicativo.

Fontes das questões:

- **ENEM**: vem da [ENEM API](https://enem.dev), um projeto comunitário baseado nas provas do INEP. O repositório declara GPL-2.0.
- **ENCCEJA, ENADE e Revalida**: importados direto dos PDFs oficiais do INEP, sob [CC BY-ND 3.0](https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR). O texto é literal, com atribuição em cada questão, e as figuras de terceiros não são reproduzidas ([detalhes](docs/FONTES-PUBLICAS-GOVERNO.md)).
- **Fuvest, Unicamp, OAB e POSCOMP**: essas fontes **não têm licença aberta**. Vêm de datasets públicos, são importadas por decisão do autor e levam atribuição e marcação em cada questão. Ficam desligadas por padrão (`ENABLED_RESTRICTED_SOURCES`), e quem detém os direitos pode pedir remoção em `/direitos` ([detalhes](docs/FONTES-RESTRITAS.md)). [Fontes, atribuição e limites do acervo](docs/SOURCES.md) registram a procedência. O Lista Livre não é afiliado ao INEP ou ao MEC.

As hashtags temáticas são sugestões automáticas por palavras-chave, não classificação pedagógica oficial. As imagens das questões do ENEM são servidas pelo próprio servidor depois de `npm run import:imagens` (STRATEGY H4); a que não foi baixada continua vindo da enem.dev. Conteúdo com problemas conhecidos é sinalizado; confira a questão antes de distribuir. A impressão aguarda as figuras e informa se alguma não carregou.

## Uso local e manutenção

Este MVP é para uso local, **sem autenticação ou separação de contas**. Por padrão o servidor escuta apenas em `127.0.0.1` (configurável por `HOST`). Para uma demonstração pública em container, com listas isoladas por visitante (`DEMO_MODE=1`), veja a seção [Deploy do README em inglês](README.en.md#deploy). Publicar o código no GitHub não torna as suas listas públicas nem hospeda o aplicativo na internet.

Depois de `npm run import`, reinicie o servidor para reindexar o acervo sem apagar listas. Importar anos específicos **substitui** o snapshot: preserve os anos usados nas listas existentes. Para backup, `npm run backup` grava em `data/backups/` uma cópia consistente do `app.sqlite` com o servidor rodando, confere a integridade e mantém as 7 mais recentes. Restaurar: pare o servidor, copie o backup escolhido sobre `data/app.sqlite`, apague `app.sqlite-wal` e `app.sqlite-shm` e inicie de novo.

Para transformar em serviço multiusuário, são necessários autenticação, autorização por lista, backup e uma estratégia de armazenamento das imagens.

## Contribuir

Contribuições em código, acessibilidade, documentação e classificação pedagógica são bem-vindas. Veja o [guia de contribuição](CONTRIBUTING.md). Para mudanças grandes, abra uma issue para alinhar a proposta.

Possíveis próximas melhorias: imagens locais, taxonomia revisada por professores, novas fontes de provas e importação/exportação de listas.
