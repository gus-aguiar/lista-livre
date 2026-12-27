// Versões da mesma prova (A, B, C, D): as mesmas questões em outra ordem.
// Só a ORDEM muda. Texto e alternativas ficam como no original, porque as
// questões do INEP são CC BY-ND (sem obra derivada).
export const LETRAS = ["A", "B", "C", "D"];

const normal = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// Marcas do texto-base: parágrafo longo ou figura que aparece em mais de uma
// questão da mesma prova. Vale o começo do parágrafo, porque em parte do
// acervo o comando da questão vem colado no fim do texto comum.
function marcas(q) {
  const prova = `${q.source}|${q.year}|`;
  const contexto = String(q.context || "");
  const out = contexto
    .split(/\n+/)
    .map(normal)
    .filter((p) => p.length >= 120)
    .map((p) => prova + p.slice(0, 120));
  const inteiro = normal(contexto);
  if (inteiro.length > 80) out.push(prova + inteiro);
  const figuras = [
    ...(q.files || []),
    ...[...contexto.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]),
  ];
  for (const f of figuras)
    if (!/broken-image/.test(f)) out.push(`${prova}figura|${f}`);
  return out;
}

// "Texto para as questões 68 e 69", "responda às questões de 49 a 51".
function citadas(q) {
  const m = normal(q.context).match(
    /questoes (?:de )?(?:n[.ºo]* ?)?(\d{1,3}(?:(?:, | e | a )\d{1,3})+)/,
  );
  if (!m) return [];
  const n = m[1].match(/\d+/g).map(Number);
  if (!/ a /.test(m[1])) return n;
  const [de, ate] = [Math.min(...n), Math.max(...n)];
  return ate - de > 20
    ? []
    : Array.from({ length: ate - de + 1 }, (_, i) => de + i);
}

// Blocos que andam juntos: questões com o mesmo texto-base, na ordem da lista.
export function blocos(questions) {
  const pai = questions.map((_, i) => i);
  const raiz = (i) => (pai[i] === i ? i : (pai[i] = raiz(pai[i])));
  const une = (a, b) => {
    const [x, y] = [raiz(a), raiz(b)];
    pai[Math.max(x, y)] = Math.min(x, y);
  };
  const dono = new Map();
  questions.forEach((q, i) => {
    for (const k of marcas(q))
      if (dono.has(k)) une(i, dono.get(k));
      else dono.set(k, i);
    const numeros = citadas(q);
    if (numeros.includes(q.index))
      questions.forEach((r, j) => {
        if (
          r.source === q.source &&
          r.year === q.year &&
          (r.exam?.cargo ?? "") === (q.exam?.cargo ?? "") &&
          numeros.includes(r.index)
        )
          une(i, j);
      });
  });
  const grupos = new Map();
  questions.forEach((_, i) => {
    const r = raiz(i);
    grupos.set(r, [...(grupos.get(r) || []), i]);
  });
  return [...grupos.values()];
}

// Quantas versões diferentes a lista permite: 1, 2 ou 4.
export function maxVersoes(questions) {
  const n = blocos(questions).length;
  return n < 2 ? 1 : n < 3 ? 2 : 4;
}

// Sorteio com semente: a mesma lista dá sempre as mesmas versões.
function sorteio(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++)
    h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Devolve [A, B] ou [A, B, C, D]. A é a ordem da lista. As quatro saem sempre
// do mesmo cálculo: pedir 2 hoje e 4 amanhã mantém a B. Entre vários sorteios,
// fica o que menos repete a mesma questão no mesmo número em duas versões.
export function versoes(questions, quantas) {
  const total = Math.min(quantas, maxVersoes(questions));
  if (total < 2) return [questions];
  const grupos = blocos(questions);
  const max = maxVersoes(questions);
  const rand = sorteio(questions.map((q) => q.id).join("|"));
  const embaralha = () => {
    const g = [...grupos];
    for (let i = g.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [g[i], g[j]] = [g[j], g[i]];
    }
    return g.flat();
  };
  const iguais = (a, b) => a.reduce((n, x, i) => n + (x === b[i]), 0);
  // Ordem idêntica a outra versão nunca serve.
  const custo = (o, outras) =>
    outras.reduce((n, p) => {
      const k = iguais(o, p);
      return n + (k === o.length ? 1e6 : k);
    }, 0);
  const A = questions.map((_, i) => i);
  let melhor;
  for (let t = 0; t < 30; t++) {
    const ordens = [A];
    const custos = [];
    while (ordens.length < max) {
      let escolhida;
      let menor = Infinity;
      for (let c = 0; c < 40 && menor > 0; c++) {
        const o = embaralha();
        const n = custo(o, ordens);
        if (n < menor) [escolhida, menor] = [o, n];
      }
      ordens.push(escolhida);
      custos.push(menor);
    }
    const soma = custos.reduce((a, b) => a + b, 0);
    if (!melhor || soma < melhor.soma) melhor = { soma, ordens };
    if (soma === 0) break;
  }
  return melhor.ordens.slice(0, total).map((o) => o.map((i) => questions[i]));
}
