// Classe de direitos de cada fonte do acervo: "aberta" (licença aberta
// publicada pelo dono) ou "restrita" (todo o resto). É a base para qualquer
// função paga usar só as abertas (docs/DESENHO-CONTA-E-PLANO-PAGO.md).
//
// Regra: só é "aberta" a fonte listada aqui como aberta E cujas questões não
// trazem rights.restricted. Fonte desconhecida é restrita (falha fechado).
// O aviso de cada família vem de docs/AUDITORIA-AVISOS-DIREITOS.md (2026-12-08).
const CC_BY_ND = {
  classe: "aberta",
  licenca: "CC BY-ND 3.0",
  licencaUrl: "https://creativecommons.org/licenses/by-nd/3.0/deed.pt_BR",
  aviso: "Prova do INEP sob licença aberta.",
};
const restrita = (aviso) => ({ classe: "restrita", licenca: null, aviso });
const SEM_AVISO = "Sem aviso no caderno; © no site.";
const RESERVA = "Reserva genérica de direitos no site; caderno sem aviso.";
const NAO_VERIFICADO =
  "Não verificado: nenhum caderno oficial foi lido (pendente do autor).";

const FONTES = {
  "enem-dev": CC_BY_ND,
  "inep-encceja": CC_BY_ND,
  "inep-enade": CC_BY_ND,
  "inep-revalida": CC_BY_ND,
  fuvest: restrita("Sem aviso (um caderno lido)."),
  unicamp: restrita(NAO_VERIFICADO),
  "oab-fgv": restrita(NAO_VERIFICADO),
  "poscomp-sbc": restrita(SEM_AVISO),
  udesc: restrita(SEM_AVISO),
  "ufjf-pism": restrita(SEM_AVISO),
  uel: restrita(SEM_AVISO),
  "ufla-pas": restrita(RESERVA),
  ueg: restrita(RESERVA),
  "upe-ssa": restrita(RESERVA),
  uem: restrita(RESERVA),
  ufrgs: restrita("Proibição expressa na capa. Fonte desligada."),
  // O site que hospeda os cadernos (gov.br/gestao) declara CC BY-ND 3.0, mas o
  // caderno não traz aviso: fica restrita até o autor decidir.
  "cesgranrio-cnu": restrita(
    "Caderno sem aviso; o site que o publica declara CC BY-ND 3.0. Candidata a aberta, pendente do autor.",
  ),
};
// Famílias por prefixo (uma fonte por concurso).
const FAMILIAS = [
  [
    "cebraspe-",
    restrita(
      "Parte dos cadernos permite reprodução só para fins didáticos, citada a fonte; os demais não trazem aviso.",
    ),
  ],
  ["cesgranrio-", restrita("Sem aviso no caderno nem no site.")],
];
const DESCONHECIDA = restrita("Fonte sem registro de direitos.");

export function direitosDaFonte(source) {
  const id = String(source ?? "");
  return (
    FONTES[id] ||
    FAMILIAS.find(([prefixo]) => id.startsWith(prefixo))?.[1] ||
    DESCONHECIDA
  );
}

// Ids das fontes que o registro trata como abertas. O store ainda exige que a
// questão não traga rights.restricted.
export const FONTES_ABERTAS = Object.keys(FONTES).filter(
  (id) => /^[a-z0-9-]+$/.test(id) && FONTES[id].classe === "aberta",
);
