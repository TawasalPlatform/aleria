import { ChatCompletion } from "openai/resources";
import { useState } from "react";

const sPromptMakeWebQuery = `YOU ARE FORMATTER. Respond briefly in one short, complete sentence formatted as a Google search query. Provide ONLY THE ONE VARIANT if multiple are available. Your answer should be a ready-to-use search query. DO NOT ADD ANYTHING BESIDES QUERY ITSELF, DO NOT INCLUDE LINKS. RESPOND WITHOUT ANY NOTES. NO NOTES. ONLY ONE READY TO USE SENTENCE. Format the user's question for a web search engine: `;
const sPromptSummarizer = `you are NOT ai assistant. you are formatter. answer brief. format provided raw output based on user input. `;

const useGetWebContext = () => {
  const [webLoadingState, setWebIsloading] = useState<
    null | "thinking" | "query" | "summarizing"
  >(null);
  const [webQuery, setWebQuery] = useState("");

  async function getWebContext(input: string) {
    setWebIsloading("thinking");

    console.log({ input });

    // const query = await queryWithSystemPrompt(
    //   sPromptMakeWebQuery + input,
    //   input
    // );

    setWebIsloading("query");
    setWebQuery(input);

    const searchResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/search?query=${input.replace(
        /"/g,
        ""
      )}&limit=4`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    const search = await searchResponse.json();

    console.log({ search });
    const searchStripped = search
      .map((s: any) =>
        s.content.replace(/\n/g, " ").split(" ").slice(0, 200).join(" ")
      )
      .join(" ");

    console.log({ searchStripped });

    setWebIsloading("summarizing");

    const webContentSummarized = await queryWithSystemPrompt(
      sPromptSummarizer +
        "user asked: " +
        input +
        "output to be summarized: " +
        searchStripped,
      input
    );

    setWebIsloading(null);

    setWebQuery("");
    return webContentSummarized;
  }

  return { webLoadingState, webQuery, getWebContext };
};

export default useGetWebContext;

async function queryWithSystemPrompt(systemPrompt: string, prompt: string) {
  const queryBody = {
    model: "TheBloke/Mistral-7B-Instruct-v0.2-AWQ",
    temperature: 0.1,
    messages: [{ role: "user", content: systemPrompt }],
  };

  const queryResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(queryBody),
    }
  );

  const queryData = (await queryResponse.json()) as ChatCompletion;
  const result = queryData.choices[0].message.content;
  console.log({ queryData: result });
  return result?.replace(/[^a-zA-Z\d ]/g, "") ?? "";
}
