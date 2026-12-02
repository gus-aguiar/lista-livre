// Texto do gabarito de uma questão, igual na tela, na impressão e no .docx.
// Somatória (UEM, UFSC): a resposta é a soma oficial e as proposições certas
// são as que a compõem ("Soma 27: 01 + 02 + 08 + 16").
export function answerKey(q) {
  if (q.answer?.annulled) return "Anulada";
  if (q.format === "somatoria") {
    const soma = q.answer?.letter;
    if (soma == null) return "Não disponível";
    const certas = (q.alternatives || [])
      .filter((a) => a.isCorrect)
      .map((a) => a.letter);
    return certas.length
      ? `Soma ${soma}: ${certas.join(" + ")}`
      : `Soma ${soma}: nenhuma proposição correta`;
  }
  return (
    (q.alternatives || []).find((a) => a.isCorrect)?.letter || "Não disponível"
  );
}
