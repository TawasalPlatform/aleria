interface JsonData {
  name: string;
  arguments?: {
    query?: string;
    index_name?: string;
    doc_ids?: string[];
  };
}

const toolbox = {
  'retrieve': function (name: string, doc_ids: string[], query: string) {
    return `\n #### ${name} from database by query '${query}' in ${doc_ids?.length} docs\n`
  },
  'search_online': function (name: string, query: string) {
    return `\n #### '${name}' with query '${query}'\n`
  },
  'search_in_stocks': function (name: string, index_name: string) {
    return `\n #### '${name}' with index_name '${index_name}'\n`
  }
}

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
  const jsonMatches = input?.match(/\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g);
  if (!jsonMatches) {
    return input;
  }
  const formattedJsonArray: string[] = [];

  jsonMatches.forEach((jsonMatch) => {
    try {
      const jsonData: JsonData = JSON.parse(jsonMatch.replace(/'/g, '"'));

      if (jsonData?.arguments) {
        const name = jsonData?.name;
        const query = jsonData?.arguments?.query;
        const doc_ids = jsonData?.arguments?.doc_ids;
        const index_name = jsonData?.arguments?.index_name;
        const args = [name, query, doc_ids, index_name];

        console.log(args)
        const toolFunction = toolbox[name];
        formattedJsonArray.push(toolFunction(...args))
        // if (name === "retrieve") {
        //   const query = jsonData?.arguments?.query;
        //   const doc_ids = jsonData?.arguments?.doc_ids;
        //
        //   formattedJsonArray.push(
        //     `\n #### ${name} from database by query '${query}' in ${doc_ids?.length} docs\n`
        //   );
        // }
        //
        // if (name === "retrieve_result") {
        //   return null;
        // }
        //
        // if (name === "search_online") {
        //   const query = jsonData?.arguments?.query;
        //
        //   formattedJsonArray.push(`\n #### '${name}' with query '${query}'\n`);
        // }
        //
        // if (name === "search_in_stocks") {
        //   const index_name = jsonData?.arguments?.index_name;
        //
        //   formattedJsonArray.push(
        //     `\n #### '${name}' with index_name '${index_name}'\n`
        //   );
        // }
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
