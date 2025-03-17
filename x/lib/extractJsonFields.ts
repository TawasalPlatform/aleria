export function extractResponseWithoutActions(input: string): string {
  const jsonMatches = input?.match(/^\{(.+)?\}$/gm);
  if (!jsonMatches) {
    return input;
  }
  return jsonMatches.reduce((acc, jsonMatch) => {
    return acc.replace(jsonMatch, "");
  }, input);
}
