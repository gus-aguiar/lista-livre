// Lista os cadernos de prova objetiva e os gabaritos definitivos de um evento
// do Cebraspe, pela API pública que a própria página do concurso usa.
// Uma requisição por evento, com o User-Agent do projeto.
//   node scripts/cebraspe-eventos.mjs INSS_22 [PRF_21 ...]
import { USER_AGENT } from "./fetch-oficial.mjs";

const API = "https://apis.cebraspe.org.br/cebraspe/eventos/";
const CDN = "https://cdn.cebraspe.org.br/concursos/";

for (const sigla of process.argv.slice(2)) {
  const res = await fetch(API + encodeURIComponent(sigla), {
    headers: { "User-Agent": USER_AGENT },
  });
  if (res.status !== 200) {
    console.error(`${sigla}: HTTP ${res.status}`);
    continue;
  }
  const ev = await res.json();
  console.log(`# ${sigla} — ${ev.eventoNomeCompleto} (${ev.eventoAno})`);
  for (const a of ev.arquivosGabarito || []) {
    const d = a.descricaoArquivo || "";
    // "PROVA OBJETIVA (P1) E GABARITO PRELIMINAR COM JUSTIFICATIVAS" é o
    // caderno (às vezes o único publicado): entra como PROVA.
    const cadernoComPreliminar = /^PROVA OBJETIVA/i.test(d);
    if (
      !cadernoComPreliminar &&
      /CURSO DE FORMA|DISCURSIVA|PADRÃO|PRELIMINAR|JUSTIFICATIVA/i.test(d)
    )
      continue;
    if (/CURSO DE FORMA|DISCURSIVA/i.test(d)) continue;
    const kind = /GABARITO DEFINITIVO/i.test(d) ? "GAB " : "PROVA";
    console.log(
      `${kind}  ${d}\n       ${CDN}${sigla}/arquivos/${encodeURIComponent(a.nomeArquivo)}`,
    );
  }
  await new Promise((r) => setTimeout(r, 2000));
}
