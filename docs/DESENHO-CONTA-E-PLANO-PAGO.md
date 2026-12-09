# Desenho: conta de professor e plano pago

Documento de desenho, **sem código**. Escrito em 2026-12-09 pelo orquestrador do lista-livre, a pedido do hub. Nada aqui está construído nem ligado. Marcas: **[fato]**, **[est]** (estimativa nossa), **[palpite]**.

Não sou advogado: o que este texto diz sobre licença e LGPD é leitura minha das fontes citadas e precisa de revisão antes de qualquer cobrança.

## 1. O que não muda

- Buscar, montar, imprimir e baixar em Word continuam gratuitos e **sem conta**, com o acervo inteiro. Quem usa hoje não perde nada.
- Nenhuma questão é vendida. O plano pago vende função.
- Sem anúncio, sem script de terceiros, sem dado de aluno.

## 2. Regra das fontes

Toda função paga opera **só sobre questões de fonte aberta** (`classe: "aberta"` em `/api/sources`). Hoje são 3.723 questões, 14% do acervo: ENEM 2009 a 2023, ENCCEJA, ENADE e Revalida, todas do INEP sob CC BY-ND 3.0 [fato, `docs/AUDITORIA-AVISOS-DIREITOS.md`].

Na prática:

- Uma lista com qualquer questão restrita continua funcionando como hoje (gratuita), mas não recebe função paga. O app diz qual questão impede e oferece "trocar por uma de fonte aberta".
- O assinante tem um interruptor "só fontes abertas" na busca, ligado por padrão.
- Fonte nova só vira "aberta" com licença publicada pelo dono ou autorização por escrito, registrada em `server/fontes-direitos.mjs`. Na dúvida, restrita.

Dois cuidados com a CC BY-ND (sem obras derivadas) [palpite, pede revisão]:

- Embaralhar a **ordem das questões** entre versões é compilação. Embaralhar as **alternativas dentro da questão** altera a obra. O desenho só embaralha a ordem das questões.
- A licença permite uso comercial, mas exige atribuição. A linha de atribuição de cada questão continua na folha, também no plano pago.

## 3. Conta de professor

**Para que serve:** as listas deixarem de sumir em 72 horas e aparecerem em qualquer aparelho. É a queixa mais provável de quem volta [palpite; hoje a demo apaga lista ociosa, fato].

**Entrada:** link enviado por e-mail, sem senha. Menos dado guardado, nada de senha para vazar, e não depende de conta Google. Custo: exige um serviço de envio de e-mail, que é conta de terceiro (decisão do Gustavo). Alternativa descartada por ora: login Google (mais rápido para o professor, mas amarra a um terceiro e pede cadastro de aplicativo no nome do Gustavo).

**Dado guardado:**

| Dado                             | Por quê                          | Obrigatório |
| -------------------------------- | -------------------------------- | ----------- |
| E-mail                           | Entrar e recuperar acesso        | Sim         |
| Nome que sai no cabeçalho        | Já é digitado hoje em cada lista | Não         |
| Escola                           | Idem                             | Não         |
| Listas (título, questões, turma) | É o produto                      | —           |

Nada de CPF, telefone, endereço, data de nascimento ou dado de aluno. O nome da turma é texto livre; a tela avisa para não pôr nome de aluno.

**LGPD, o mínimo antes de ligar** [leitura minha, pede revisão]:

- Página de privacidade em português simples: o que guardamos, por quê, por quanto tempo, quem é o responsável e como falar com ele. Exige o contato do Gustavo.
- "Baixar meus dados" e "Apagar minha conta" dentro do app, sem pedir por e-mail. Apagar remove tudo em até 7 dias, backups em até 30.
- Conta sem uso por 24 meses é avisada e depois apagada.
- Registro de acesso guarda o mínimo (data, sem IP completo).

**Passagem de visitante para conta:** ao entrar pela primeira vez, as listas do cookie anônimo daquele navegador passam para a conta. Quem não cria conta segue como hoje.

**Modelo de dados (esboço):**

- `usuarios`: id, e-mail, nome, escola, criado em, último acesso.
- `sessoes`: id, usuário, validade. Cookie HttpOnly assinado, como o do visitante de hoje.
- `convites`: código de uso único do link de entrada, validade de 15 minutos.
- `listas.owner`: passa a aceitar id de usuário além de id de visitante. A coluna já existe.
- `assinaturas`: usuário ou escola, plano, válido até, origem (manual ou provedor).

**Antes de ligar para gente real** (o STRATEGY já exige): backup testado com restauração, autorização por lista coberta, limite de tentativas no envio de link, e a troca do `DEMO_MODE` por um modo com conta.

## 4. O que é pago

| Função                                                         | Gratuito | Professor  | Escola     |
| -------------------------------------------------------------- | -------- | ---------- | ---------- |
| Buscar, montar, imprimir, Word, acervo inteiro                 | Sim      | Sim        | Sim        |
| Guardar listas sem prazo (com conta)                           | Até 5    | Sem limite | Sem limite |
| Versões A/B/C da mesma prova, com gabarito por versão          | —        | Sim        | Sim        |
| Cabeçalho salvo, com logo da escola                            | —        | Sim        | Sim        |
| Duplicar prova de um ano para o outro, trocando só as questões | —        | Sim        | Sim        |
| Banco de listas compartilhado entre professores                | —        | —          | Sim        |
| Vários professores numa cobrança só                            | —        | —          | Sim        |

As funções pagas valem para listas só de fonte aberta (seção 2).

Por que estas: são trabalho repetido de quem aplica prova toda semana, não dependem de conteúdo restrito e não tiram nada de quem usa de graça. **Nenhuma foi pedida por um professor ainda** [fato: não houve conversa com usuário]. A ordem deve sair do que os primeiros 20 professores pedirem.

**Preço de partida** [est, sem pesquisa de concorrente confirmada]: professor R$ 19 por mês ou R$ 190 por ano; escola R$ 149 por mês até 15 professores. Cursinho popular: gratuito, a pedido.

## 5. Cobrança, em três passos

1. **Piloto manual.** Uma ou duas escolas pagam por Pix, direto ao Gustavo, e o acesso é liberado à mão (uma linha em `assinaturas`). Sem provedor, sem site de pagamento. Serve para descobrir se alguém paga.
2. **Link de pagamento.** Só depois de 5 pagantes manuais. Provedor com Pix e cartão (decisão do Gustavo: conta, taxa e CNPJ ou CPF). O servidor só recebe o aviso "pagou até tal data".
3. **Assinatura recorrente.** Só se o passo 2 der trabalho manual demais.

Nota fiscal, MEI ou empresa e imposto entram no passo 2 e são do Gustavo.

## 6. Chaves (todas desligadas por padrão)

| Chave          | Liga                               | Depende de                                 |
| -------------- | ---------------------------------- | ------------------------------------------ |
| `LANDING_PAGE` | Página de entrada em `/conheca`    | Validador e OK do Gustavo (já construída)  |
| `ACCOUNTS`     | Entrar por e-mail e guardar listas | Vision, contato, serviço de e-mail, backup |
| `PAID_PLAN`    | Funções pagas e tela de plano      | `ACCOUNTS`, preço, meio de cobrança        |

`ACCOUNTS` e `PAID_PLAN` são nomes reservados: não existe código por trás.

## 7. Ordem de construção (quando houver sinal verde)

1. Medir (pronto): `impressao-so-abertas` diz se a regra das fontes abertas se sustenta.
2. Conta atrás de `ACCOUNTS`, testada só por nós.
3. Versões A/B/C, primeiro gratuita por 30 dias para ver se alguém usa.
4. Piloto manual com uma escola.
5. Só então tela de plano e provedor.

Parar no passo 1 se, depois da divulgação, menos de 10 professores voltarem para uma segunda prova.

## 8. O que pode dar errado

- **Ninguém paga.** Professor de escola pública não tem verba; quem tem é escola particular e cursinho pago, que talvez queiram justamente os vestibulares restritos.
- **14% é pouco.** Se a maioria das provas reais usa fonte restrita, o plano pago nasce sem conteúdo. A saída é autorização por escrito (`docs/PEDIDOS-AUTORIZACAO.md`, nada enviado ainda).
- **Cobrar chama atenção.** Um produto pago, mesmo separando as fontes, convive no mesmo site com 22.997 questões sem licença. Pedido de remoção fica mais provável [palpite].
- **Conta vira suporte.** E-mail que não chega, professor que troca de escola, pedido de exclusão. Hoje o custo de suporte é zero.
- **Dado pessoal é responsabilidade.** Vazamento de e-mails de professores é incidente a comunicar.

## 9. Decisões do Gustavo

Em `docs/DECISOES-PENDENTES.md`, itens 16 a 20.
