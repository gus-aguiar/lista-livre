# Plano de produto: lista-livre

Uma página, mantida pelo CEO de produto (orquestrador do lista-livre). Atualizado em 2026-12-09.
Marcas: **[fato]** tem fonte e data; **[est]** é estimativa nossa; **[palpite]** não tem fonte.

## Para quem e para quê

Professor que monta prova ou lista copiando questão de PDF. O lista-livre busca questões reais por assunto e entrega a folha A4 pronta, com gabarito separado. Hoje é gratuito, sem conta e de código aberto.

## Onde estamos

| O quê                                | Número                                                                                     | Fonte                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Questões no ar                       | 26.720 [fato]                                                                              | `/api/health`, 2026-12-09                            |
| De fonte aberta (INEP, CC BY-ND)     | 3.723, 14% [fato]                                                                          | `/api/stats`, 2026-12-09                             |
| De fonte restrita (sem licença)      | 22.997, 86% [fato]                                                                         | idem; `docs/AUDITORIA-AVISOS-DIREITOS.md`            |
| Uso em 30 dias                       | 28 listas criadas, 29 impressões, 12 arquivos Word [fato]                                  | `/api/metrics`, 2026-12-09                           |
| Quanto desse uso é de professor real | Não sabemos. Boa parte é o nosso próprio QA (23 das 29 impressões são de 07/12, dia de QA) | datas da própria contagem                            |
| Conta, cobrança, domínio, contato    | Nenhum dos quatro existe [fato]                                                            | código; `pesquisas/divulgacao-xablau-lista-livre.md` |

**Demanda não está provada.** Ninguém de fora foi convidado a usar ainda.

## Tese de receita (hipótese da empresa)

O lista-livre é uma das duas fontes de receita do portfólio: cobra de professor e de escola.

- **Quem paga é a escola; o professor continua grátis** (decisão da empresa, 2026-12-09). Plano escola: R$ 99 por mês [est].
- Para pagar R$ 1.100 por mês: 11 escolas [est]. Prazo honesto: 6 a 12 meses [est].
- O plano pago vende **função** (cabeçalho da escola, vários professores, simulado com folha de respostas), nunca o acervo, e só opera sobre **fontes abertas**. Desenho em `docs/DESENHO-CONTA-E-PLANO-PAGO.md`.

## Maior risco

Só 14% do acervo pode entrar em produto pago, e para escola servem 3.057 questões: ENEM 2009 a 2023 e ENCCEJA, sem 2024 e 2025 e sem disciplina revisada (`docs/ACERVO-ABERTO.md`). Para professor de ensino médio o ENEM é o centro, então talvez baste [palpite]; para cursinho de vestibular e para concurso, não basta. A contagem nova (`impressao-so-abertas`) mede quantas provas reais sairiam inteiras só com fonte aberta.

Outros: Unicamp e OAB (2.885 questões) ainda sem a capa lida; cobrar com elas no ar ao lado aumenta a exposição [palpite, não é parecer jurídico]. O STRATEGY ainda diz "sem conta"; conta e plano pago mudam a Vision, que é do Gustavo.

## Próximos 30 dias

A empresa pôs o lista-livre em **validar** (2026-12-09): nada de conta nem cobrança até 10 professores de fora voltarem para uma segunda prova.

| #   | O quê                                                 | Estado                                             |
| --- | ----------------------------------------------------- | -------------------------------------------------- |
| 1   | Página de entrada (`/conheca`)                        | Aprovada pelo validador; atrás de `LANDING_PAGE`   |
| 2   | Busca e "Montar prova para mim" só com fontes abertas | Pronto, atrás de `RECURSOS=so-abertas`             |
| 3   | Folha de respostas na prova                           | Pronto, atrás de `RECURSOS=folha-respostas`        |
| 4   | Fontes marcadas e contagem de uso sem dado pessoal    | No ar (`/api/sources`, `/api/metrics/resumo`)      |
| 5   | Desenho de conta e plano da escola                    | Só documento; não construir                        |
| 6   | Primeiros professores de fora usando                  | Depende do Gustavo ligar as chaves e mandar o link |

## Como saber se está dando certo

- Em duas semanas depois da divulgação: 20 professores de fora e 10 que voltaram para a segunda prova.
- Mais da metade das impressões com lista só de fonte aberta. Abaixo disso, o plano pago só com abertas não se sustenta e a prioridade vira pedir autorização às bancas.
- Um professor ou escola dizendo, por escrito, quanto pagaria e por quê.

Se nada disso aparecer, o problema é o produto, não a cobrança. Não construir conta nem pagamento antes disso.

## Depende do Gustavo

Lista completa, com recomendação, em `docs/DECISOES-PENDENTES.md` (itens 16 a 22): ligar a página de entrada, domínio e contato, aceitar conta de professor na Vision, preço e meio de cobrança, tratar o CNU como fonte aberta.

## O que não fazemos

Gerar questão por IA, aplicar prova online, anúncio ao lado de questão, cobrar por acesso a questão de fonte restrita, guardar dado de aluno.
