// O que a interface mostra das hashtags automáticas. O dado (q.tags) não muda:
// filtro e busca continuam usando o slug; aqui só se decide o que aparece.
import { normalize, rules } from "../server/tags.mjs";

// Rótulo com acento para o slug interno.
const LABELS = {
  "meio-ambiente": "meio ambiente",
  energia: "energia",
  geometria: "geometria",
  estatistica: "estatística",
  probabilidade: "probabilidade",
  porcentagem: "porcentagem",
  funcoes: "funções",
  saude: "saúde",
  genetica: "genética",
  quimica: "química",
  fisica: "física",
  historia: "história",
  geografia: "geografia",
  cidadania: "cidadania",
  filosofia: "filosofia",
  sociologia: "sociologia",
  literatura: "literatura",
  "interpretacao-de-texto": "interpretação de texto",
  "arte-e-cultura": "arte e cultura",
  tecnologia: "tecnologia",
};
export const tagLabel = (slug) => LABELS[slug] || slug.replace(/-/g, " ");

// Tags que pertencem a uma área do ENEM. Fora dela, a palavra-chave quase
// sempre é falso positivo (ex.: "diâmetro" do tronco virando #geometria
// numa questão de Ciências da Natureza).
const AREA = {
  geometria: "matematica",
  estatistica: "matematica",
  probabilidade: "matematica",
  porcentagem: "matematica",
  funcoes: "matematica",
  genetica: "ciencias-natureza",
  quimica: "ciencias-natureza",
  fisica: "ciencias-natureza",
  historia: "ciencias-humanas",
  geografia: "ciencias-humanas",
  filosofia: "ciencias-humanas",
  sociologia: "ciencias-humanas",
  literatura: "linguagens",
  "interpretacao-de-texto": "linguagens",
};
const ENEM_AREAS = new Set(Object.values(AREA));

const hits = (pattern, text) =>
  (text.match(new RegExp(pattern.source, "g")) || []).length;

// Critério de confiança para exibir uma hashtag automática:
// - tag de área (ex.: #geometria) em questão de OUTRA área do ENEM: nunca;
// - tag de área na própria área: basta 1 ocorrência de palavra-chave;
// - demais casos (tag transversal como #saúde, ou prova fora das 4 áreas):
//   ao menos 2 ocorrências de palavra-chave no texto da questão.
export function shownTags(q, max = 3) {
  const text = normalize(
    [
      q.context,
      q.alternativesIntroduction,
      ...(q.alternatives || []).map((a) => a.text),
    ]
      .filter(Boolean)
      .join(" "),
  );
  const enemArea = ENEM_AREAS.has(q.discipline) ? q.discipline : null;
  return (q.tags || [])
    .filter((t) => rules[t])
    .filter((t) => {
      const n = hits(rules[t], text);
      if (AREA[t] && enemArea) return AREA[t] === enemArea ? n >= 1 : false;
      return n >= 2;
    })
    .slice(0, max);
}
