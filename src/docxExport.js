// Exportação .docx gerada no navegador (STRATEGY H10: sem serviço externo).
// Carregado sob demanda: não pesa no bundle principal.
import { answerKey } from "./answerKey.js";
import { LETRAS } from "./versoes.js";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  PageBreak,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  VerticalAlign,
  Footer,
  Header,
  PageNumber,
} from "docx";

// Mesmo padrão da folha impressa: cabeçalho em quadro com Nota, número em
// selo escuro, gabarito em página nova e rodapé curto com a marca.
const BRAND = "Lista Livre · lista.spyrotech.com.br";
const INK = "1C1A20";
const GREY = "6B6474";
const SANS = "Arial";
const SERIF = "Georgia";
const line = { style: BorderStyle.SINGLE, size: 8, color: INK };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const boxed = { top: line, bottom: line, left: line, right: line };
const open = { top: none, bottom: none, left: none, right: none };
const label = (text) =>
  new TextRun({ text: text.toUpperCase(), font: SANS, size: 15, color: GREY });
const value = (text) =>
  new TextRun({ text: ` ${text}`, font: SANS, size: 20, bold: true });
const blank = (n) =>
  new TextRun({ text: " " + "_".repeat(n), font: SANS, size: 20 });
const cell = (children, opts = {}) =>
  new TableCell({
    borders: open,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    ...opts,
    children,
  });
const para = (children, opts = {}) => new Paragraph({ children, ...opts });

// Quadro externo: borda na célula (a borda de tabela não sai no LibreOffice).
const frame = (children) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: boxed,
            margins: { top: 80, bottom: 40, left: 80, right: 80 },
            children: [...children, para([])],
          }),
        ],
      }),
    ],
  });
function header(list, count) {
  return frame([headerTable(list, count)]);
}
function headerTable(list, count) {
  const field = (name, text, n) =>
    para([label(name), text ? value(text) : blank(n)]);
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { ...boxed, insideHorizontal: none, insideVertical: none },
    rows: [
      new TableRow({
        children: [
          cell(
            [
              para([
                new TextRun({
                  text: (list.school || "Lista de exercícios").toUpperCase(),
                  font: SANS,
                  size: 17,
                  bold: true,
                  color: "4A4452",
                  characterSpacing: 30,
                }),
              ]),
              para([
                new TextRun({
                  text: list.title || "Lista",
                  font: SANS,
                  size: 32,
                  bold: true,
                }),
              ]),
            ],
            { columnSpan: 3 },
          ),
          cell([para([label("Nota")]), para([]), para([])], {
            borders: boxed,
            width: { size: 16, type: WidthType.PERCENTAGE },
          }),
        ],
      }),
      new TableRow({
        children: [
          cell([field("Nome", "", 62)], {
            columnSpan: 4,
            borders: { ...open, top: line },
          }),
        ],
      }),
      new TableRow({
        children: [
          cell([field("Professor(a)", list.teacher, 18)]),
          cell([field("Turma", list.className, 10)]),
          cell([para([label("Data"), blank(12)])]),
          cell([field("Questões", String(count))]),
        ],
      }),
      ...(list.instructions
        ? [
            new TableRow({
              children: [
                cell(
                  [para(runs(list.instructions, { font: SANS, size: 19 }))],
                  {
                    columnSpan: 4,
                    borders: {
                      ...open,
                      top: {
                        style: BorderStyle.DASHED,
                        size: 4,
                        color: "9C94A6",
                      },
                    },
                  },
                ),
              ],
            }),
          ]
        : []),
    ],
  });
}

function questionTitle(n, text) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 320, after: 120 },
    children: [
      new TextRun({
        text: ` ${n} `,
        font: SANS,
        bold: true,
        size: 24,
        color: "FFFFFF",
        shading: { type: ShadingType.CLEAR, fill: INK, color: "auto" },
      }),
      new TextRun({
        text: `   ${text.toUpperCase()}`,
        font: SANS,
        size: 16,
        color: GREY,
      }),
    ],
  });
}

function answerGrid(questions) {
  const cols = 5;
  const rows = [];
  for (let i = 0; i < questions.length; i += cols) {
    rows.push(
      new TableRow({
        cantSplit: true,
        children: Array.from({ length: cols }, (_, c) => {
          const q = questions[i + c];
          if (!q)
            return new TableCell({ borders: boxed, children: [para([])] });
          const k =
            q.answer?.annulled ||
            (q.qualityWarnings || []).some((w) => /anulada/i.test(w))
              ? "Anulada"
              : answerKey(q);
          return new TableCell({
            borders: boxed,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              para([
                new TextRun({
                  text: String(i + c + 1).padStart(2, "0") + "   ",
                  font: SANS,
                  size: 16,
                  color: GREY,
                }),
                new TextRun({ text: k, font: SANS, size: 24, bold: true }),
              ]),
            ],
          });
        }),
      }),
    );
  }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows,
  });
}

// Markdown simples da questão → blocos de texto e imagens, sem mudar palavras.
export function blocks(markdown) {
  const out = [];
  for (const part of String(markdown || "").split(/\n\s*\n/)) {
    const lines = part.split("\n");
    for (const seg of part.split(/(!\[[^\]]*\]\([^)]*\))/)) {
      const img = seg.match(/^!\[[^\]]*\]\(([^)]*)\)$/);
      // Imagem de erro da ENEM API não é figura da questão: fica de fora.
      if (img) /\/broken-image\./.test(img[1]) || out.push({ image: img[1] });
      else if (seg.trim()) {
        const isTable = lines.every((l) => /^\s*\|/.test(l));
        const text = isTable
          ? seg
              .split("\n")
              .filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l))
              .map((l) =>
                l
                  .replace(/^\s*\||\|\s*$/g, "")
                  .split("|")
                  .map((c) => c.trim())
                  .join("   "),
              )
              .join("\n")
          : seg;
        out.push({ text: plain(text) });
      }
    }
  }
  return out;
}

// Remove marcação Markdown (negrito, itálico, código) mantendo o texto.
export const plain = (t) =>
  String(t)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^\w])[*_]([^*_\n]+)[*_](?=[^\w]|$)/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/ {2}\n/g, "\n");

const runs = (text, opts = {}) =>
  text.split("\n").flatMap((line, i) =>
    // Expoente e índice do acervo saem como sobrescrito e subscrito do Word.
    line
      .split(/(<su[bp]>.*?<\/su[bp]>)/)
      .filter((part, j) => part || j === 0)
      .map((part, j) => {
        const m = part.match(/^<(su[bp])>(.*)<\/su[bp]>$/);
        return new TextRun({
          text: m ? m[2] : part,
          break: i && !j ? 1 : 0,
          ...opts,
          superScript: m?.[1] === "sup",
          subScript: m?.[1] === "sub",
        });
      }),
  );

async function image(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const blob = await res.blob();
    const data = new Uint8Array(await blob.arrayBuffer());
    const bmp = await createImageBitmap(blob);
    const width = Math.min(450, bmp.width);
    const height = Math.round((bmp.height * width) / bmp.width);
    const type = /png/.test(blob.type)
      ? "png"
      : /gif/.test(blob.type)
        ? "gif"
        : "jpg";
    return new Paragraph({
      children: [
        new ImageRun({ type, data, transformation: { width, height } }),
      ],
    });
  } catch {
    return new Paragraph({
      children: [
        new TextRun({
          text: "[Figura indisponível para o .docx: consulte a prova original.]",
          italics: true,
        }),
      ],
    });
  }
}

const versionTitle = (letra) =>
  new Paragraph({
    keepNext: true,
    spacing: { before: 240, after: 100 },
    children: [
      new TextRun({
        text: `Versão ${letra}`,
        font: SANS,
        size: 24,
        bold: true,
      }),
    ],
  });
const versionHeader = (letra, title) =>
  new Header({
    children: [
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: ` Versão ${letra} `,
            font: SANS,
            size: 24,
            bold: true,
            color: "FFFFFF",
            shading: { type: ShadingType.CLEAR, fill: INK, color: "auto" },
          }),
          new TextRun({
            text: `   ${title || "Lista"}`,
            font: SANS,
            size: 17,
            color: GREY,
          }),
        ],
      }),
    ],
  });

// Uma versão da prova: cabeçalho e questões na ordem recebida.
async function examBody(list, questions, label) {
  const children = [header(list, questions.length)];
  for (const [i, q] of questions.entries()) {
    children.push(questionTitle(i + 1, label(q)));
    const body = [
      ...blocks(q.context),
      ...(q.files || [])
        .filter((f) => !String(q.context || "").includes(f))
        .map((f) => ({ image: f })),
      ...blocks(q.alternativesIntroduction),
    ];
    const alts = q.alternatives || [];
    for (const [j, b] of body.entries())
      children.push(
        b.image
          ? await image(b.image)
          : new Paragraph({
              spacing: { after: 100 },
              // Bloco da questão: cada parágrafo inteiro e preso ao próximo,
              // para o enunciado não se separar das alternativas.
              keepLines: true,
              keepNext: alts.length > 0 || j < body.length - 1,
              children: runs(b.text, { font: SERIF, size: 22 }),
            }),
      );
    for (const [j, a] of alts.entries()) {
      const kids = [
        new TextRun({
          text: `(${a.letter})  `,
          bold: true,
          font: SANS,
          size: 20,
        }),
        ...runs(plain(a.text || ""), { font: SERIF, size: 22 }),
      ];
      children.push(
        new Paragraph({
          indent: { left: 360 },
          spacing: { after: 40 },
          keepLines: true,
          keepNext: j < alts.length - 1,
          children: kids,
        }),
      );
      if (a.file) children.push(await image(a.file));
    }
    if (q.rights?.attribution)
      children.push(
        new Paragraph({
          spacing: { before: 80 },
          border: {
            bottom: {
              style: BorderStyle.SINGLE,
              size: 4,
              color: "E4E0EA",
              space: 6,
            },
          },
          children: [
            new TextRun({
              text: q.rights.attribution,
              font: SANS,
              size: 14,
              color: "77707F",
            }),
          ],
        }),
      );
  }
  return children;
}

const textLine = (text, opts) =>
  new Paragraph({
    spacing: { before: 400 },
    children: [new TextRun({ text, font: SANS, size: 15, color: "77707F" })],
    ...opts,
  });

// versions: uma lista de questões por versão (uma só = prova sem letra).
export async function buildDocx({ list, versions, answers, label, footer }) {
  const questions = versions[0];
  const many = versions.length > 1;
  const bodies = [];
  for (const v of versions) bodies.push(await examBody(list, v, label));
  // Com versões, cada uma é uma seção e o gabarito outra; com uma só, tudo
  // segue na mesma seção. Toda seção começa por um parágrafo mínimo: se começa
  // por tabela, o LibreOffice repete "Versão A" no cabeçalho das demais.
  const sectionStart = () =>
    new Paragraph({
      spacing: { before: 0, after: 0, line: 20, lineRule: "exact" },
      children: [],
    });
  if (many) for (const b of bodies) b.unshift(sectionStart());
  const children = many ? [] : bodies[0];
  if (answers) {
    children.push(
      many ? sectionStart() : new Paragraph({ children: [new PageBreak()] }),
    );
    children.push(
      frame([
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: { ...boxed, insideHorizontal: none, insideVertical: none },
          rows: [
            new TableRow({
              children: [
                cell([
                  para([
                    new TextRun({
                      text: "GABARITO · USO DO PROFESSOR",
                      font: SANS,
                      size: 17,
                      bold: true,
                      color: "4A4452",
                      characterSpacing: 30,
                    }),
                  ]),
                  para([
                    new TextRun({
                      text: list.title || "Lista",
                      font: SANS,
                      size: 30,
                      bold: true,
                    }),
                  ]),
                  para([
                    new TextRun({
                      text: [
                        list.school,
                        list.className,
                        `${questions.length} questões`,
                        many && `${versions.length} versões`,
                      ]
                        .filter(Boolean)
                        .join(" · "),
                      font: SANS,
                      size: 18,
                      color: GREY,
                    }),
                  ]),
                ]),
              ],
            }),
          ],
        }),
      ]),
      new Paragraph({ spacing: { after: 160 }, children: [] }),
      ...(many
        ? versions.flatMap((v, i) => [versionTitle(LETRAS[i]), answerGrid(v)])
        : [answerGrid(questions)]),
    );
  }
  if (footer && !many) children.push(textLine(footer));
  const pageFooter = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          // Com versões, os direitos vão no rodapé de toda página: uma linha
          // solta no fim poderia gastar uma folha a mais por aluno.
          ...(many && footer
            ? [
                new TextRun({
                  text: `${footer}  ·  `,
                  font: SANS,
                  size: 15,
                  color: GREY,
                }),
              ]
            : []),
          new TextRun({ text: BRAND, font: SANS, size: 15, color: GREY }),
          new TextRun({
            text: "   ·   pág. ",
            font: SANS,
            size: 15,
            color: GREY,
          }),
          new TextRun({
            children: [PageNumber.CURRENT],
            font: SANS,
            size: 15,
            color: GREY,
          }),
        ],
      }),
    ],
  });
  const page = {
    size: { width: 11906, height: 16838 },
    margin: { top: 794, bottom: 794, left: 850, right: 850 },
  };
  const doc = new Document({
    creator: "Lista Livre",
    title: list.title || "Lista",
    sections: many
      ? [
          ...bodies.map((body, i) => ({
            properties: { page: { ...page, pageNumbers: { start: 1 } } },
            // Cabeçalho do Word: a letra aparece em toda página da versão.
            headers: { default: versionHeader(LETRAS[i], list.title) },
            footers: { default: pageFooter },
            children: body,
          })),
          ...(children.length
            ? [
                {
                  properties: { page: { ...page, pageNumbers: { start: 1 } } },
                  headers: { default: new Header({ children: [para([])] }) },
                  footers: { default: pageFooter },
                  children,
                },
              ]
            : []),
        ]
      : [
          {
            properties: { page },
            footers: { default: pageFooter },
            children,
          },
        ],
  });
  return Packer.toBlob(doc);
}
