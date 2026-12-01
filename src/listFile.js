// Formato de arquivo para exportar e importar uma lista (STRATEGY H3: levar a
// lista para outro computador sem conta). Só guarda a montagem da lista; o
// texto das questões vem sempre do acervo.
export const FORMAT = "lista-livre/lista@1";
const FIELDS = ["title", "teacher", "school", "className", "instructions"];

export function toFile(list) {
  const out = { format: FORMAT, exportedAt: new Date().toISOString() };
  for (const f of FIELDS) out[f] = String(list[f] ?? "");
  out.questionIds = [...(list.questionIds || [])].map(String);
  return JSON.stringify(out, null, 2);
}

export function fileName(list) {
  const slug = String(list.title || "lista")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${slug || "lista"}.lista-livre.json`;
}

// Valida e normaliza o conteúdo do arquivo. Lança Error com mensagem para o
// professor quando o arquivo não é uma lista do Lista Livre.
export function fromFile(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("O arquivo não é uma lista do Lista Livre.");
  }
  if (!data || data.format !== FORMAT || !Array.isArray(data.questionIds))
    throw new Error("O arquivo não é uma lista do Lista Livre.");
  const ids = [...new Set(data.questionIds.map(String))].slice(0, 500);
  const list = { questionIds: ids };
  for (const f of FIELDS) list[f] = String(data[f] ?? "").slice(0, 2000);
  list.title = list.title.trim().slice(0, 200) || "Lista importada";
  return list;
}
