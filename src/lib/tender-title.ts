const KEEP_UPPER: ReadonlySet<string> = new Set(["PNCP", "SP", "ME", "EPP", "CNPJ", "TI", "Nº"]);
const ROMAN_NUMERAL = /^(X{0,3})(IX|IV|V?I{0,3})$/;

export const toSentenceCase = (title: string): string => {
  if (title !== title.toUpperCase()) return title;
  const lowered = title.replace(/[\p{L}\p{N}º]+/gu, (word) =>
    KEEP_UPPER.has(word) || ROMAN_NUMERAL.test(word) ? word : word.toLocaleLowerCase("pt-BR")
  );
  return lowered.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase("pt-BR"));
};
