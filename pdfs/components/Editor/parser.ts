export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.match(
    /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g
  );

  const jsonMatches = splitted?.filter(
    (string) => string.startsWith("{") || string.startsWith("[")
  );

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          return JSON.parse(match.replace(/'/g, "\""));
        } catch (e) {
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractLastJson(content: string) {
  try {
    const singleJson = JSON.parse(content);
    if (singleJson) {
      return singleJson;
    }
  } catch (e) {}
  const jsons = getJsons(content);
  return jsons?.[jsons.length - 1];
}
