interface JsonData {
  name: string;
  arguments?: {
    query?: string;
    index_name?: string;
    doc_ids?: string[];
  };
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
          // console.log(match.replace(/'/g, '"'));

          const jsonData: JsonData = JSON.parse(match.replace(/'/g, '"'));

          // console.log({ jsonData });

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
  const jsonMatches = input.match(/\{.*?\}}/g);
  if (!jsonMatches) {
    return input;
  }

  const formattedJsonArray: string[] = [];

  jsonMatches.forEach((jsonMatch) => {
    try {
      // console.log(jsonMatch.replace(/'/g, '"'));

      const jsonData: JsonData = JSON.parse(jsonMatch.replace(/'/g, '"'));

      // console.log({ jsonData });

      // console.log({ jsonData });

      if (jsonData?.arguments) {
        const name = jsonData?.name;

        if (name === "retrieve") {
          const query = jsonData?.arguments?.query;
          const doc_ids = jsonData?.arguments?.doc_ids;

          formattedJsonArray.push(
            `\n #### ${name} from database by query '${query}' in ${doc_ids?.length} docs\n`
          );
        }

        if (name === "retrieve_result") {
          return null;
        }

        if (name === "search_online") {
          const query = jsonData?.arguments?.query;

          formattedJsonArray.push(`\n #### '${name}' with query '${query}'\n`);
        }

        if (name === "search_in_stocks") {
          const index_name = jsonData?.arguments?.index_name;

          formattedJsonArray.push(
            `\n #### '${name}' with index_name '${index_name}'\n`
          );
        }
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
