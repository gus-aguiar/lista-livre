// Hashtags temáticas por palavra-chave (sugestão editorial do lista-livre,
// não classificação oficial). Usadas no ENEM (import-data) e aplicadas a todas
// as fontes em build-bank.
export const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
// Editorial search hints, not official INEP subject classification.
export const rules = {
  "meio-ambiente":
    /ambienta|ecologi|poluic|biodiversidade|sustentab|desmatamento/,
  energia: /energia|energetic|combustiv|eletricidade/,
  geometria:
    /geometri|triangulo|circunferencia|cilindro|retangulo|poligono|diametro/,
  estatistica:
    /estatistic|media aritmetica|mediana|desvio padrao|frequencia relativa/,
  probabilidade: /probabilidade|aleatori|sorteio/,
  porcentagem: /porcentagem|percentual|juros|desconto/,
  funcoes: /funcao|funcoes|equacao|logaritm|exponencial/,
  saude: /saude|doenca|vacina|epidemia|virus|bacteria/,
  genetica: /genetic|hereditar|cromossom|\bdna\b|\brna\b/,
  quimica: /quimic|molecula|reacao|solucao aquosa|mol\/|oxidacao/,
  fisica: /velocidade|aceleracao|newton|circuito|resistor|optica|termic/,
  historia: /historico|historia|seculo|imperio|revolucao|colonial|escrav/,
  geografia: /geografic|territorio|urbaniz|migracao|cartograf|clima/,
  cidadania: /cidadania|direitos humanos|democracia|desigualdade|racismo/,
  filosofia: /filosof|aristoteles|platao|socrates|kant|nietzsche/,
  sociologia: /sociolog|durkheim|weber|marx|classes sociais/,
  literatura: /poema|poeta|literari|romance|modernismo|soneto/,
  "interpretacao-de-texto": /texto|narrador|discurso|sentido|linguagem/,
  "arte-e-cultura": /artist|cultura|pintura|musica|teatro|cinema/,
  tecnologia: /tecnolog|internet|digital|computador/,
};

export function keywordTags(q) {
  const text = normalize(
    [
      q.context,
      q.alternativesIntroduction,
      ...(q.alternatives || []).map((a) => a.text),
    ]
      .filter(Boolean)
      .join(" "),
  );
  return Object.entries(rules)
    .filter(([, pattern]) => pattern.test(text))
    .map(([tag]) => tag);
}
