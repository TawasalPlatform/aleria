export function extractChinese(input: string) {
  const chineseCharactersRegex = /[\u4e00-\u9fff\u3000-\u303f]/g;
  return input.replace(chineseCharactersRegex, "");
}

export function checkChinese(input: string): boolean {
  const chineseCharactersRegex = /[\u4e00-\u9fff\u3000-\u303f]/g;
  return !!input.match(chineseCharactersRegex);
}
