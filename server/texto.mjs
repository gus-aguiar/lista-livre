// Texto da questão para a busca e presença de figura: usados na carga e no servidor.
export const normalize = (value) =>
  String(value ?? "")
    // Expoente e índice: "e<sup>0,3</sup>" se busca como "e0,3".
    .replace(/<\/?su[bp]>/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Questão com figura: arquivo anexo, imagem no texto ou numa alternativa, ou
// item que é só imagem. A imagem de erro da ENEM API não conta.
const IMAGE = /!\[[^\]]*\]\((?!https:\/\/enem\.dev\/broken-image)/;
export function hasFigure(item) {
  const alternatives = item.alternatives || [];
  return Boolean(
    (item.files || []).length ||
    item.imageOnly ||
    alternatives.some((a) => a.file) ||
    IMAGE.test(
      [
        item.context,
        item.alternativesIntroduction,
        ...alternatives.map((a) => a.text),
      ].join(" "),
    ),
  );
}
