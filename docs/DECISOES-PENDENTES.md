# Decisões pendentes (para o Gustavo)

Itens que dependem de você: dinheiro, login, envio a terceiros ou publicação irreversível. O trabalho técnico de cada um já está pronto; falta só o seu OK ou a sua ação.

## 1. ~~Ligar as fontes restritas em produção~~ (resolvido)

Ligadas pelo Gustavo em 2026-12-01 (7395 questões). Ver `docs/FONTES-RESTRITAS.md`, seção "Estado em produção".

## 2. Enviar os pedidos de autorização

- **Rascunhos:** `docs/PEDIDOS-AUTORIZACAO.md` (Fuvest, Comvest, FGV/OAB, SBC, Cebraspe, IMPA, UERJ, UFRGS e INEP via Fala.BR).
- **O que falta:** preencher nome e contato e enviar. O envio exige login e e-mail seus.

## 3. Contato para pedidos de remoção

- **Hoje:** `/direitos` aponta para uma issue pública no GitHub (modelo `remocao.md`).
- **Decidir:** se quer também um e-mail de contato na página. Não pus nenhum e-mail seu.

## 4. ~~Concursos (Cebraspe, FGV, FCC, Vunesp)~~ (resolvido)

O Gustavo decidiu importar a partir dos PDFs oficiais (2026-12-01). Os passos 1 e 2 já estão em produção (ver `docs/ROADMAP-ACERVO.md`). As fontes que bloqueiam o acesso automatizado estão no item 11.

## 5. Monitor de uptime (UptimeRobot)

Já estava pendente: criar conta exige login seu.

## 6. Revalida 2025/2

Só tem gabarito preliminar. Entra quando o INEP publicar o definitivo; nada a fazer até lá.

## 7. Redação da Vision (STRATEGY.md)

O STRATEGY ganhou um adendo em 2026-12-01: o acervo não é mais só ENEM, as fontes restritas não seguem a regra "mantém a licença de origem", e o veredito H6 foi contrariado pela BLUEX. A nova redação da Vision é sua.

## 8. H1: classificar assuntos com LLM

O STRATEGY aceita como etapa opcional, rotulada como sugestão. Exige chave de API paga, então fica com você. Hoje as hashtags vêm de regras de palavra-chave (`scripts/tags.mjs`), aplicadas a todas as fontes.

## 9. Próximas importações do INEP

- ENADE 2023: 35 cadernos.
- ENADE de edições anteriores.
- Edições do ENCCEJA anteriores a 2022 que tenham caderno publicado.

O processo é o mesmo: uma config revisada por caderno. Diga se quer priorizar.

## 10. Métricas (H9)

`GET /api/metrics` é público e só mostra contagem agregada. Se preferir que fique restrito, dá para pôr atrás de um token.

## 11. Fontes bloqueadas: Unicamp, UERJ, Vunesp, FCC e Quadrix

Não raspamos nenhuma delas: o robots.txt proíbe, ou o servidor responde 403 ao nosso User-Agent, ou o arquivo fica atrás de login. Não burlamos nada disso. Os caminhos legais abaixo **ainda não foram verificados** um a um. Cada um precisa de uma decisão sua e, em alguns casos, de uma ação sua.

| Fonte                                                  | Bloqueio                                                  | Alternativas legais                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unicamp (Comvest)                                      | robots.txt `Disallow: /`                                  | (a) Pedir autorização à Comvest e a liberação do nosso User-Agent no robots (rascunho em `PEDIDOS-AUTORIZACAO.md`). (b) Baixar à mão: uma pessoa baixando poucos PDFs para revisão não é robô. A config e a conferência seguem iguais. (c) As 681 questões do BLUEX já estão no acervo.                                                                  |
| UERJ (DSEA)                                            | robots.txt `Disallow: /`                                  | (a) Pedido de autorização (rascunho pronto). (b) Pedido via LAI ao e-SIC do Estado do RJ: a UERJ é autarquia estadual e o caderno aplicado é documento público. (c) Baixar à mão, como na Unicamp.                                                                                                                                                       |
| Vunesp (Unesp, TJ-SP, SEDUC-SP, PM/PC-SP, prefeituras) | 403 ao nosso User-Agent e área do candidato               | (a) **Espelho oficial do órgão contratante:** tribunais, câmaras e prefeituras às vezes publicam cadernos e gabaritos no próprio portal ou no Diário Oficial. É preciso conferir órgão por órgão e respeitar o robots de cada portal. (b) Pedido via LAI ao órgão contratante (TJ-SP, SEDUC-SP), que é ente público. (c) Pedido de autorização à Vunesp. |
| FCC (TRTs, TRF-3, SEFAZ-SP, DPE-SP)                    | robots.txt bloqueia `/concursos/` e `*.pdf`               | (a) Espelho oficial nos portais dos tribunais contratantes (páginas de concurso dos TRTs e do TRF-3), um por um, respeitando o robots. (b) LAI ao tribunal contratante: o caderno é documento do concurso público. (c) Pedido de autorização à FCC.                                                                                                      |
| Quadrix (SEEDF, conselhos profissionais)               | host `anexos.cdn.selecao.net.br` com robots `Disallow: /` | (a) Espelho no portal do contratante (SEEDF, conselhos), respeitando o robots. (b) LAI à SEEDF. (c) Pedido de autorização à Quadrix.                                                                                                                                                                                                                     |

**Decidir:**

1. Se autoriza o download manual (b) para Unicamp e UERJ.
2. Se quer enviar os pedidos via LAI. O envio exige o seu login no Fala.BR ou no e-SIC estadual; os textos posso preparar.
3. Se a gente deve levantar os espelhos oficiais dos órgãos contratantes. Isso é pesquisa, e cada portal tem o próprio robots e os próprios termos.

## 12. Capas da Unicamp e da OAB (regra da proibição expressa)

Pela regra de 2026-12-08 (`docs/FONTES-RESTRITAS.md`), fonte com proibição expressa de reprodução sai do ar. A auditoria (`docs/AUDITORIA-AVISOS-DIREITOS.md`) não conseguiu ler um caderno oficial de duas fontes que vieram de dataset:

- `unicamp` (675 questões): o robots da Comvest proíbe acesso automatizado.
- `oab-fgv` (2.210 questões): a página de cada exame só libera os arquivos depois de um formulário.

**O que falta:** abrir um caderno de cada no navegador e ler a capa e o rodapé. Se houver proibição expressa, o hub tira a fonte de `ENABLED_RESTRICTED_SOURCES`.

## 13. UFRGS fora do ar

Desligada em 2026-12-08: a capa dos cadernos proíbe a reprodução. Há seis cadernos extraídos e conferidos, não publicados, na branch local `arquivo/ufrgs-nao-publicado` (2027, 2º dia, cinco idiomas; 2026, 1º dia). Só voltam com autorização por escrito da COPERSE; o rascunho do pedido está em `docs/PEDIDOS-AUTORIZACAO.md`.

## 14. UEL 2025 e anteriores

A página de cada seleção em `cops.uel.br` só lista as provas por uma chamada (`/v2/Selecao/execute/`) que o hook `guarda-exfil` bloqueia. O robots do site libera. **Decidir:** liberar esse endpoint no hook, ou passar, por edição, a URL pública de provas e gabaritos (alguém abre a seleção no navegador e copia).

## 15. Questões com gabarito de duas respostas

Onze questões do UFJF PISM ficaram fora porque o gabarito pós-recurso aceita duas respostas e o acervo guarda uma por item. Entrar com elas exige mudar o esquema da resposta. Diga se vale a pena.

## 16. Ligar a página de entrada

`/conheca` está pronta e publicada atrás de `LANDING_PAGE` (desligada: hoje responde 404). O validador aprovou em 2026-12-09 (commit f23592e). Prints em `vitrine-kit/provas/lista-livre/2026-12-09/`. **Decidir:** ligar, e se ela vira a porta do site (`/`) ou fica como endereço para divulgar. **Recomendo:** ligar em `/conheca` e divulgar esse endereço; o app continua em `/` para quem já usa. Ligar exige uma linha no `.env` da VPS, que é do root.

## 17. Domínio e contato

O endereço `sslip.io` com IP no nome parece golpe para quem recebe o link. A página de entrada e a futura página de privacidade precisam de um contato. **Decidir:** domínio (custa dinheiro) e e-mail ou formulário de contato. Sem isso, não recomendo divulgar.

## 18. Conta de professor e plano pago (Vision)

O STRATEGY diz "sem conta" e resiste ao H3. A tese da empresa pede conta e cobrança. Desenho, sem código, em `docs/DESENHO-CONTA-E-PLANO-PAGO.md`. **Decidir:** se a Vision passa a aceitar conta opcional e função paga só sobre fontes abertas. **Recomendo:** aceitar no papel, mas só construir depois que 10 professores de fora voltarem para uma segunda prova.

## 19. Preço e meio de cobrança

Quem paga é a escola; o professor continua grátis (decisão da empresa, 2026-12-09). Proposta de partida, sem preço de concorrente para comparar: R$ 99 por mês ou R$ 990 por ano por escola. **Decidir:** preço, e se o primeiro piloto é por Pix ou boleto direto, sem provedor. **Recomendo:** piloto manual com uma ou duas escolas antes de qualquer provedor de pagamento. Escola pede nota fiscal.

## 20. CNU (Cesgranrio) como fonte aberta

Os 430 itens do CNU 2024 estão marcados como restritos. O caderno não traz aviso, mas o site que o publica (`gov.br/gestao`) declara CC BY-ND 3.0 (`docs/AUDITORIA-AVISOS-DIREITOS.md`). **Decidir:** tratar como aberta. **Recomendo:** manter restrita até alguém confirmar que a licença do site cobre o PDF da prova; é uma linha em `server/fontes-direitos.mjs` mais a marca no acervo.

## 21. ENEM 2024 e 2025, e disciplina revisada

O acervo aberto que serve à escola tem 3.057 questões e para em 2023 (`docs/ACERVO-ABERTO.md`). A extração está encerrada por ordem sua e **não foi reaberta**. **Tamanho do ganho:** cerca de 360 questões (duas edições de uns 180 itens, pelo padrão dos anos anteriores [est]), 12% a mais sobre as 3.057, e justamente as duas provas que a escola pede primeiro. A fonte é o PDF oficial do INEP, aberta e já usada no ENCCEJA. **Decidir:** abrir uma rodada só para essas duas edições. **Recomendo:** sim, antes de mandar o link a professores; sem a prova do ano passado o simulado parece velho. Classificar o ENEM por disciplina escolar (hoje só há a área) não exige extração e também espera o seu OK, porque usa revisão humana ou LLM (item 8).

## 22. Ligar "Só fontes abertas" e a folha de respostas

Os dois estão publicados atrás de `RECURSOS` (vazia: ninguém vê). Prints em `vitrine-kit/provas/lista-livre/2026-12-09/`. **Decidir:** ligar para o teste com professores. **Recomendo:** ligar os dois junto com a página de entrada, depois do validador. É uma linha no `.env` da VPS: `RECURSOS=so-abertas,folha-respostas`.
