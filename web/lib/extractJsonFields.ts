interface JsonData {
  name: string;
  arguments?: {
    prompt?: string;
    query?: string;
    index_name?: string;
    doc_ids?: string[];
  };
  status?: string;
  content?: string;
  imageURL?: string
}

interface ToolBox {
  retrieve: (jsonData: JsonData) => string;
  search_online: (jsonData: JsonData) => string;
  search_in_stocks: (jsonData: JsonData) => string;
  generate_image_from_prompt: (jsonData: JsonData) => string;
}


function parseContent(input: string): string {
  const promptRegex = /\*\*(.*?)\*\*/;
  const percentageRegex = /\((\d+%)\)/;

  const promptMatch = input.match(promptRegex);
  const percentageMatch = input.match(percentageRegex);

  if (percentageMatch) {
    // const prompt = promptMatch[1];
    return percentageMatch[1];
  }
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
  const trash: string[] = [];

  jsonMatches.forEach((jsonMatch) => {
    try {
      const jsonData: JsonData = JSON.parse(jsonMatch.replace(/'/g, '"'));
      const status = jsonData?.status;
      const imageURL = jsonData?.imageURL;

      if (status) {
        if (status === 'started') {
          formattedJsonArray.splice(0, 1, `\n ### Image processed for 0%..\n`);
          trash.push(jsonMatch);
        }
        if (status === 'progress') {
          const percentage = parseContent(jsonMatch);
          formattedJsonArray.splice(0, 1, `\n ### Image processed for ${percentage} ..\n`);
          trash.push(jsonMatch);
        }
      }
      if (imageURL) {
        formattedJsonArray.splice(0, 1, ``);
        trash.push(jsonMatch)
      }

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
            prompt: prompt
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

  const inputWithStatuses = formattedJsonArray.reduce((acc, formattedJson, index) => {
    return acc.replace(jsonMatches[index], formattedJson);
  }, input);

  return trash.reduce((acc, trash) => {
    return acc.replace(trash, '');
  }, inputWithStatuses)
}
