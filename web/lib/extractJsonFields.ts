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
  imageURL?: string;
  videoURL?: string;
}

export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.split("\n");

  const jsonMatches = splitted.filter(
    (string) => string.startsWith("{") || string.startsWith("["),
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

export function extractResponseWithoutTools(input: string): string {
  const jsonMatches = input?.match(/^\{(.+)?\}$/gm);
  if (!jsonMatches) {
    return input;
  }
  return jsonMatches.reduce((acc, jsonMatch) => {
    return acc.replace(jsonMatch, "");
  }, input);
}

// maybe break down to unique calls?
export type ToolCalls = {
  [callID: string]: {
    name: string;
    arguments: any | undefined;
    result?: any;
  }[];
};

export function extractTools(input: string) {
  const chunks = input.split("\n");
  const tools: ToolCalls = chunks.reduce((acc, chunkContent) => {
    try {
      const chunk = JSON.parse(chunkContent);
      // maybe add some more determenistic check here like chunk.type === 'tool'
      if (chunk.id && chunk.name) {
        const callID = chunk.id;
        const args = chunk.arguments;
        if (!acc[callID]) {
          acc[callID] = [];
        }
        acc[callID].push(chunk);
      }
      return acc;
    } catch (e) {
      return acc;
    }
  }, {} as ToolCalls);

  return tools;
}
