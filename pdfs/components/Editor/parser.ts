import { parse } from "@/lib/partial-json";
import { ARR, OBJ, STR } from "@/lib/partial-json/options";

export function getJsons(input: string): (any | null)[] | null {
  const splitted = input.split("\n");
  //   .match(
  //   /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g,
  // );

  const jsonMatches = splitted?.filter(
    (string) => string.startsWith("{") || string.startsWith("["),
  );
  // console.log("spliited:", splitted);

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          return partialParse(match);
        } catch (e) {
          console.log("failed match", match, e);
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractLastJson(content?: string) {
  if (!content) {
    return;
  }
  const jsons = getJsons(content);
  return jsons?.[jsons.length - 1];
}

export function partialParse(input: string) {
  var parseResult = parse(input, STR | OBJ | ARR);
  console.log(parseResult);
  return parseResult;
}
