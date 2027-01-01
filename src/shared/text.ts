const DIACRITICS = /[\u0300-\u036f]/g;

export const foldToAscii = (text: string): string => text.normalize("NFD").replace(DIACRITICS, "");

export const toAnswer = (text: string): string =>
  foldToAscii(text)
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

export const lettersOnly = (text: string): string =>
  foldToAscii(text)
    .toLowerCase()
    .replace(/[^a-z]/g, "");

export const tokenize = (text: string): string[] =>
  foldToAscii(text)
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter((token) => token.length > 0);

export const firstWords = (text: string, limit: number): string => {
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  if (words.length <= limit) return words.join(" ");
  return `${words.slice(0, limit).join(" ")} …`;
};

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const round = (value: number, digits = 2): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};
