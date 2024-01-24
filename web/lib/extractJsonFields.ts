interface JsonData {
  name: string;
  arguments: {
    query: string;
  };
}

export function extractJsonFields(input: string): string {
  const jsonMatches = input.match(/\{.*?\}}/g);
  if (!jsonMatches) {
    return input;
  }

  const formattedJsonArray: string[] = [];

  jsonMatches.forEach((jsonMatch) => {
    try {
      const jsonData: JsonData = JSON.parse(jsonMatch);

      if (jsonData && jsonData.name && jsonData.arguments && jsonData.arguments.query) {
        const name = jsonData?.name;
        const query = jsonData?.arguments?.query;
        formattedJsonArray.push(`\n #### ${name} for ${query} \n`);
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  });

  if (formattedJsonArray.length === 0) {
    return input;
  }

  return formattedJsonArray.reduce((acc, formattedJson, index) => {
    return acc.replace(jsonMatches[index], formattedJson);
  }, input);
}