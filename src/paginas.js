// Folha impressa em páginas montadas aqui, e não pela quebra do navegador:
// questão inteira sempre que cabe, número "3/10" por versão, e cada versão e o
// gabarito começando em página ímpar (frente da folha). Trabalha numa cópia da
// prévia, refeita a cada impressão; sem ela, vale a quebra normal do CSS.
const MM = 96 / 25.4;
// A4 menos as margens do @page (13 mm e 14 mm), com 2 mm de folga embaixo.
const LARGURA = 182 * MM;
const ALTURA = 269 * MM;
// Altura máxima das figuras, em degraus: a menor só entra quando faz a questão
// caber inteira. Figura de alternativa usa um terço.
const FIGURAS = [110 * MM, 80 * MM, 60 * MM];

const el = (tag, className, text) => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
};

// Aplica as regras de impressão na largura do papel enquanto mede, e desfaz.
function comoNoPapel(medir) {
  const vale = (consulta) =>
    consulta.split(",").some((parte) => {
      if (/\bscreen\b/.test(parte)) return false;
      let ok = true;
      const resto = parte
        .replace(/\bprint\b|\ball\b/g, "")
        .replace(/\((max|min)-width:\s*([\d.]+)px\)/g, (_, lado, px) => {
          if (lado === "max" ? LARGURA > px : LARGURA < px) ok = false;
          return "";
        })
        .replace(/\band\b/g, " ")
        .trim();
      return ok && (!resto || matchMedia(resto).matches);
    });
  const antes = [];
  const percorre = (regras) => {
    for (const regra of regras) {
      if (regra instanceof CSSMediaRule) {
        const texto = regra.media.mediaText;
        antes.push([regra, texto]);
        regra.media.mediaText = vale(texto) ? "all" : "not all";
      }
      if (regra.cssRules) percorre(regra.cssRules);
    }
  };
  try {
    for (const folha of document.styleSheets) {
      let regras;
      try {
        regras = folha.cssRules;
      } catch {
        continue; // folha de outra origem
      }
      percorre(regras);
    }
    return medir();
  } finally {
    for (const [regra, texto] of antes) regra.media.mediaText = texto;
  }
}

// Tamanho final de cada figura, sem depender de a cópia já ter carregado.
function ajustaFiguras(bloco, limite) {
  for (const img of bloco.querySelectorAll("img")) {
    const [w, h] = [Number(img.dataset.w), Number(img.dataset.h)];
    if (!w || !h) continue;
    img.style.width = "100%";
    const largura = img.clientWidth || LARGURA;
    const teto = img.closest(".alternatives") ? limite / 3 : limite;
    const escala = Math.min(1, largura / w, teto / h);
    img.style.width = `${w * escala}px`;
    img.style.height = `${h * escala}px`;
  }
}

// Partes de um bloco maior que a página: só entre parágrafos, com a pergunta,
// as alternativas e a fonte juntas no fim.
function partes(bloco) {
  const corpo = bloco.querySelector(":scope > .question-body");
  if (!corpo) {
    const grupos = [[]];
    for (const filho of bloco.children) {
      if (
        filho.tagName === "OL" &&
        grupos.at(-1).some((x) => x.tagName === "OL")
      )
        grupos.push([]);
      grupos.at(-1).push(filho);
    }
    return grupos.map((g) => {
      const parte = bloco.cloneNode(false);
      parte.append(...g);
      return parte;
    });
  }
  const filhos = [...corpo.children];
  const alternativas = filhos.findIndex((f) =>
    f.classList.contains("alternatives"),
  );
  const fim = alternativas > 0 ? alternativas - 1 : filhos.length - 1;
  const grupos = filhos.slice(0, fim).map((f) => [f]);
  grupos.push(filhos.slice(fim));
  const titulo = bloco.querySelector(":scope > h3");
  const resto = [...bloco.children].filter((f) => f !== titulo && f !== corpo);
  return grupos.map((g, i) => {
    const parte = bloco.cloneNode(false);
    if (i === 0 && titulo) parte.append(titulo);
    const c = corpo.cloneNode(false);
    c.append(...g);
    parte.append(c);
    if (i === grupos.length - 1) parte.append(...resto);
    else parte.classList.add("continua");
    return parte;
  });
}

export function limpaPaginas() {
  document.querySelector(".paginas")?.remove();
  document.body.classList.remove("paginado");
}

export function montaPaginas() {
  limpaPaginas();
  const origem = document.querySelector(".preview .print-sheet");
  if (!origem) return;
  const raiz = el("article", "print-sheet paginas");
  document.body.append(raiz);
  try {
    comoNoPapel(() => {
      raiz.style.width = `${LARGURA}px`;
      const copia = (no) => {
        const c = no.cloneNode(true);
        const originais = no.querySelectorAll("img");
        c.querySelectorAll("img").forEach((img, i) => {
          img.loading = "eager";
          img.dataset.w = originais[i].naturalWidth;
          img.dataset.h = originais[i].naturalHeight;
        });
        return c;
      };
      let total = 0;
      const nova = () => {
        total++;
        const folha = el("div", "folha");
        raiz.append(folha);
        return folha;
      };
      const frente = () => {
        if (total % 2)
          nova().append(
            el(
              "p",
              "folha-branca",
              "Verso em branco: a próxima parte começa em outra folha.",
            ),
          );
      };
      const direitos = origem.querySelector("footer")?.textContent || "";
      const titulo = origem.querySelector("h1")?.textContent || "";
      const versoes = origem.querySelectorAll(":scope > .print-version");
      const grupos = versoes.length
        ? [...versoes].map((v) => [
            v.querySelector(".version-bar b").textContent,
            [...v.querySelector(".version-body").children],
          ])
        : [
            [
              "",
              [...origem.children].filter(
                (f) => !f.matches(".answer-key, footer"),
              ),
            ],
          ];
      for (const [nome, blocos] of grupos) {
        frente();
        const numeros = [];
        let folha;
        let corpo;
        const abre = () => {
          folha = nova();
          const barra = el("div", "version-bar");
          const linha = el("p");
          const numero = el("b", nome ? "" : "sem-versao", "0/0");
          numeros.push(numero);
          linha.append(
            numero,
            el("span", "", titulo),
            el("small", "", direitos),
          );
          barra.append(linha);
          corpo = el("div", "version-body");
          folha.append(barra, corpo);
        };
        const cabe = () => folha.offsetHeight <= ALTURA;
        const poe = (bloco) => {
          corpo.append(bloco);
          for (const limite of FIGURAS) {
            ajustaFiguras(bloco, limite);
            if (cabe()) return true;
          }
          // Último recurso: alternativas curtas (ou só figura) lado a lado.
          const lista = bloco.querySelector(".alternatives");
          if (
            lista &&
            [...lista.children].every((a) => a.textContent.length <= 22)
          ) {
            lista.classList.add("lado-a-lado");
            ajustaFiguras(bloco, FIGURAS.at(-1));
            if (cabe()) return true;
            lista.classList.remove("lado-a-lado");
          }
          bloco.remove();
          return false;
        };
        abre();
        for (const original of blocos) {
          const bloco = copia(original);
          if (poe(bloco)) continue;
          if (corpo.children.length) {
            // O cabeçalho da prova não fica sozinho na primeira página.
            const soCabecalho =
              corpo.children.length === 1 && corpo.querySelector(".sheet-head");
            if (!soCabecalho) abre();
            if (!soCabecalho && poe(bloco)) continue;
          }
          for (const parte of partes(bloco)) {
            if (poe(parte)) continue;
            if (corpo.children.length) abre();
            corpo.append(parte);
            ajustaFiguras(parte, FIGURAS[0]);
          }
        }
        numeros.forEach((n, i) => {
          n.textContent = `${nome ? `${nome} · ` : ""}${i + 1}/${numeros.length}`;
        });
      }
      const gabarito = origem.querySelector(":scope > .answer-key");
      if (gabarito) {
        frente();
        nova().append(copia(gabarito), copia(origem.querySelector("footer")));
      }
      raiz.style.width = "";
    });
    document.body.classList.add("paginado");
  } catch (error) {
    console.error(error);
    limpaPaginas();
  }
}
