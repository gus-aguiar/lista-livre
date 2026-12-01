# Decisões pendentes (para o Gustavo)

Itens que dependem de você: dinheiro, login, envio a terceiros ou publicação irreversível. O trabalho técnico de cada um já está pronto; falta só o seu OK ou a sua ação.

## 1. Ligar as fontes restritas em produção (prioridade)

- **Estado:** Fuvest, Unicamp, OAB e POSCOMP estão importadas, com atribuição, `/direitos` e flag por fonte. Em produção, a flag está **desligada**.
- **Por que não liguei sozinho:** o pedido chegou repassado, durante o modo noturno. Publicar ~3.700 questões sem licença num site público é difícil de desfazer depois de indexado, então a virada fica com você.
- **Como ligar:** uma linha no `.env` da VPS. O passo a passo está em `docs/FONTES-RESTRITAS.md`, seção "Ligar em produção".
- **Sugestão:** se quiser ir aos poucos, comece por `poscomp-sbc`, que é acadêmica e pequena e é a que tem mais chance de autorização.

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
