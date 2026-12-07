// Exportação .docx gerada no navegador (STRATEGY H10: sem serviço externo).
// Carregado sob demanda: não pesa no bundle principal.
import { answerKey } from "./answerKey.js";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  HeadingLevel,
  PageBreak,
  AlignmentType,
} from "docx";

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
  text
    .split("\n")
    .map((line, i) => new TextRun({ text: line, break: i ? 1 : 0, ...opts }));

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

export async function buildDocx({ list, questions, answers, label, footer }) {
  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: list.school || "LISTA DE EXERCÍCIOS", bold: true }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      children: [new TextRun(list.title || "Lista")],
    }),
  ];
  const meta = [
    list.teacher && `Professor(a): ${list.teacher}`,
    list.className && `Turma: ${list.className}`,
  ]
    .filter(Boolean)
    .join("    ");
  if (meta) children.push(new Paragraph({ children: [new TextRun(meta)] }));
  children.push(
    new Paragraph({
      children: [
        new TextRun(
          "Nome: ________________________________________    Data: ____/____/______",
        ),
      ],
    }),
  );
  if (list.instructions)
    children.push(
      new Paragraph({ children: runs(list.instructions, { italics: true }) }),
    );
  for (const [i, q] of questions.entries()) {
    children.push(
      new Paragraph({
        spacing: { before: 280 },
        children: [
          new TextRun({ text: `${i + 1}. `, bold: true }),
          new TextRun({ text: label(q), bold: true }),
        ],
      }),
    );
    const body = [
      ...blocks(q.context),
      ...(q.files || [])
        .filter((f) => !String(q.context || "").includes(f))
        .map((f) => ({ image: f })),
      ...blocks(q.alternativesIntroduction),
    ];
    for (const b of body)
      children.push(
        b.image
          ? await image(b.image)
          : new Paragraph({ children: runs(b.text) }),
      );
    for (const a of q.alternatives || []) {
      const kids = [
        new TextRun({ text: `${a.letter}) `, bold: true }),
        ...runs(plain(a.text || "")),
      ];
      children.push(new Paragraph({ indent: { left: 360 }, children: kids }));
      if (a.file) children.push(await image(a.file));
    }
    if (q.rights?.attribution)
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: q.rights.attribution,
              size: 16,
              color: "666666",
            }),
          ],
        }),
      );
  }
  if (answers) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun(`Gabarito · ${list.title || "Lista"}`)],
      }),
    );
    questions.forEach((q, i) => {
      const key = answerKey(q);
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${i + 1}. `, bold: true }),
            new TextRun(key),
          ],
        }),
      );
    });
  }
  children.push(
    new Paragraph({
      spacing: { before: 400 },
      children: [new TextRun({ text: footer, size: 16, color: "666666" })],
    }),
  );
  const doc = new Document({
    creator: "Lista Livre",
    title: list.title || "Lista",
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
}
