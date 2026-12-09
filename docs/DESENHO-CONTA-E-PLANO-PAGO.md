# Desenho: conta de professor e plano da escola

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

A conta do professor é **gratuita**. **Para que serve:** as listas deixarem de sumir em 72 horas e aparecerem em qualquer aparelho. É a queixa mais provável de quem volta [palpite; hoje a demo apaga lista ociosa, fato].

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
- `escolas` e `membros`: ver seção 4. O plano é da escola, nunca do professor.

**Antes de ligar para gente real** (o STRATEGY já exige): backup testado com restauração, autorização por lista coberta, limite de tentativas no envio de link, e a troca do `DEMO_MODE` por um modo com conta.

## 4. Quem paga: a escola

Decisão da empresa em 2026-12-09 (`empresa/docs/COMO-VENDER.md`): **o professor continua grátis; quem paga é a escola** (escola particular e cursinho pago). Motivo: a Estuda.com encerrou o plano individual de professor e os concorrentes vendem para a instituição [pesquisa da empresa, 08/12]. O professor é quem usa e quem leva o produto à coordenação.

| Função                                                         | Professor (grátis) | Escola (pago) |
| -------------------------------------------------------------- | ------------------ | ------------- |
| Buscar, montar, imprimir, Word, acervo inteiro                 | Sim                | Sim           |
| Guardar as próprias listas (com conta)                         | Sim                | Sim           |
| **Cabeçalho da escola**: logo, nome e rodapé em toda prova     | —                  | Sim           |
| **Vários professores**: a coordenação convida e remove         | —                  | Sim           |
| Banco de provas da escola, visível a todos os professores dela | —                  | Sim           |
| **Simulado com folha de respostas**                            | —                  | Sim           |

As funções da escola valem para provas só de fonte aberta (seção 2).

### Cabeçalho da escola

A coordenação cadastra uma vez: logo (imagem enviada por ela, guardada no nosso servidor), nome, cidade e uma linha de rodapé. Todo professor da escola imprime com esse cabeçalho sem digitar nada. A linha de atribuição de cada questão continua na folha.

### Vários professores

- A escola é um espaço com dois papéis: **coordenação** (convida, remove, vê todas as provas da escola, cuida do cabeçalho) e **professor** (cria e edita as suas, vê as dos colegas).
- Convite por link ou e-mail. O professor entra com a mesma conta gratuita; sair da escola não apaga as provas pessoais dele.
- O que é da escola fica com a escola quando o professor sai. A tela diz isso antes de ele salvar ali.
- Modelo de dados: `escolas` (id, nome, cabeçalho, plano, válido até), `membros` (escola, usuário, papel), e `listas.escola` opcional.

### Simulado com folha de respostas

É o que o acervo aberto sustenta melhor: 15 edições do ENEM, 45 questões por área e por ano (`docs/ACERVO-ABERTO.md`).

- **Montar:** a coordenação escolhe as áreas e quantas questões de cada; o app sorteia entre as de fonte aberta, sem repetir o que a escola já usou no ano. Dá para trocar questão a questão.
- **Imprimir:** caderno de questões, **folha de respostas** de uma página (nome, turma, bolhas de A a E por questão) e gabarito para quem corrige.
- **Corrigir:** à mão, com o gabarito. Leitura da folha por foto e nota por aluno ficam **fora**: trazem dado de aluno menor de idade e viram outro produto (o STRATEGY resiste a isso no H8).
- Não embaralhamos alternativas (seção 2). Versões diferentes do mesmo simulado mudam só a ordem das questões.

Por que estas três: são o que os concorrentes vendem para escola e o que o professor sozinho não resolve. **Nenhuma escola pediu nada disso a nós ainda** [fato: não houve conversa com cliente].

**Preço de partida** [est da empresa, nenhum concorrente publica preço]: **R$ 99 por mês ou R$ 990 por ano por escola**. Conta da meta: 11 escolas pagam R$ 1.100. Cursinho popular: gratuito, a pedido.

## 5. Cobrança, em três passos

1. **Piloto manual.** Uma ou duas escolas pagam por Pix ou boleto, direto à empresa, e o acesso é liberado à mão (uma linha em `escolas`). Sem provedor no site. Serve para descobrir se alguma escola paga.
2. **Link de pagamento.** Só depois de 3 escolas pagantes. A empresa recomenda um provedor só para todos os produtos (Stripe, com boleto e Pix); conta, taxa e CNPJ são do Gustavo. O servidor só recebe o aviso "pago até tal data".
3. **Assinatura recorrente.** Só se o passo 2 der trabalho manual demais.

Escola pede nota fiscal e, às vezes, contrato: entram já no passo 1 e são do Gustavo. Venda a escola pede reunião e é lenta; contar com meses, não semanas [palpite].

## 6. Chaves (todas desligadas por padrão)

| Chave          | Liga                               | Depende de                                 |
| -------------- | ---------------------------------- | ------------------------------------------ |
| `LANDING_PAGE` | Página de entrada em `/conheca`    | Validador e OK do Gustavo (já construída)  |
| `ACCOUNTS`     | Entrar por e-mail e guardar listas | Vision, contato, serviço de e-mail, backup |
| `PAID_PLAN`    | Espaço da escola e funções pagas   | `ACCOUNTS`, preço, meio de cobrança        |

`ACCOUNTS` e `PAID_PLAN` são nomes reservados: não existe código por trás.

## 7. Ordem de construção (quando houver sinal verde)

1. Medir (pronto): `impressao-so-abertas` diz se a regra das fontes abertas se sustenta.
2. Conta atrás de `ACCOUNTS`, testada só por nós.
3. Simulado do ENEM com folha de respostas, primeiro gratuito por 30 dias para ver se alguém usa.
4. Piloto manual com uma escola.
5. Só então tela de plano e provedor.

Parar no passo 1 se, depois da divulgação, menos de 10 professores voltarem para uma segunda prova.

## 8. O que pode dar errado

- **Nenhuma escola paga.** Quem tem verba é escola particular e cursinho pago, que talvez queiram justamente os vestibulares restritos e já usem um concorrente com 200 mil questões.
- **3.057 questões para escola é pouco**, sem ENEM 2024 e 2025 e sem disciplina revisada (`docs/ACERVO-ABERTO.md`). Se a maioria das provas reais usa fonte restrita, o plano pago nasce sem conteúdo. A saída é autorização por escrito (`docs/PEDIDOS-AUTORIZACAO.md`, nada enviado ainda).
- **Cobrar chama atenção.** Um produto pago, mesmo separando as fontes, convive no mesmo site com 22.997 questões sem licença. Pedido de remoção fica mais provável [palpite].
- **Conta vira suporte.** E-mail que não chega, professor que troca de escola, pedido de exclusão. Hoje o custo de suporte é zero.
- **Dado pessoal é responsabilidade.** Vazamento de e-mails de professores é incidente a comunicar.

## 9. Decisões do Gustavo

Em `docs/DECISOES-PENDENTES.md`, itens 16 a 22.
