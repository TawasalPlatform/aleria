interface JsonData {
  name: string;
  arguments?: {
    prompt?: string;
    query?: string;
    index_name?: string;
    doc_ids?: string[];
  };
}

interface ToolBox {
  retrieve: (jsonData: JsonData) => string;
  search_online: (jsonData: JsonData) => string;
  search_in_stocks: (jsonData: JsonData) => string;
  generate_image_from_prompt: (jsonData: JsonData) => string;
}

export const toolbox: ToolBox = {
  retrieve: function (jsonData: JsonData) {
    return `\n #### ${jsonData?.name} from database by query '${jsonData?.arguments?.query}' in ${jsonData?.arguments?.doc_ids?.length} docs\n`;
  },
  search_online: function (jsonData: JsonData) {
    return `\n #### '${jsonData?.name}' with query '${jsonData?.arguments?.query}'\n`;
  },
  search_in_stocks: function (jsonData: JsonData) {
    return `\n #### '${jsonData?.name}' with index_name '${jsonData?.arguments?.index_name}'\n`;
  },
  generate_image_from_prompt: function (jsonData: JsonData) {
    return `\n #### generating image with prompt '${jsonData?.arguments?.prompt}'\n`;
  },
};

export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.split("\n");

  const jsonMatches = splitted.filter(
    (string) => string.startsWith("{") || string.startsWith("[")
  );

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          const jsonData: JsonData = JSON.parse(match.replace(/'/g, '"'));
          return jsonData;
        } catch (e) {
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractJsonFields(input: string): string {
  const jsonMatches = input?.match(
    /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g
  );
  if (!jsonMatches) {
    return input;
  }
  const formattedJsonArray: string[] = [];

  jsonMatches.forEach((jsonMatch) => {
    try {
      const jsonData: JsonData = JSON.parse(jsonMatch.replace(/'/g, '"'));

      if (jsonData?.arguments) {
        const name = jsonData.name;
        const query = jsonData?.arguments?.query;
        const doc_ids = jsonData?.arguments?.doc_ids;
        const index_name = jsonData?.arguments?.index_name;
        const prompt = jsonData?.arguments?.prompt;

        const args: JsonData = {
          name: name,
          arguments: {
            query: query,
            doc_ids: doc_ids,
            index_name: index_name,
            prompt: prompt,
          },
        };
        const toolFunction = toolbox[name as keyof ToolBox];
        formattedJsonArray.push(toolFunction(args));
      }
    } catch (error) {
      console.log(error);

      return jsonMatch;
    }
  });

  if (formattedJsonArray.length === 0) {
    return input;
  }

  return formattedJsonArray.reduce((acc, formattedJson, index) => {
    return acc.replace(jsonMatches[index], formattedJson);
  }, input);
}
