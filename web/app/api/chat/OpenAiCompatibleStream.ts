import {
  AIStream,
  type AIStreamCallbacksAndOptions,
  type AIStreamParser,
} from "ai";

function parseOpenAILikeStream(): AIStreamParser {
  return (data) => {
    const json = JSON.parse(data) as {
      id: string;
      object: string;
      created: number;
      model: string;
      system_fingerprint: string;
      choices: {
        index: number;
        delta: {
          role: string;
          content: string;
        };
        finish_reason: string | null;
      }[];
    };

    return json?.choices[0]?.delta?.content;
  };
}

export function OpenAILikeStream(
  res: Response,
  cb?: AIStreamCallbacksAndOptions,
): ReadableStream {
  return AIStream(res, parseOpenAILikeStream(), cb);
}
