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

## 4. Concursos (Cebraspe, FGV, FCC, Vunesp)

- **Situação:** não existe dataset utilizável. Importar exigiria raspar os PDFs das bancas, o que é ação em site de terceiros, com risco maior que o dos vestibulares.
- **Decidir:** se quer isso mesmo ou se prefere esperar as respostas aos pedidos.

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
