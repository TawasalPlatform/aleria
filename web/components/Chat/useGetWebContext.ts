import { useState } from "react";
import { format } from "date-fns";

const currentDate = format(new Date(), "MMMM yyyy");

const sPromptMakeWebQuery = `You are tasked with generating web search queries. Give me an appropriate query to answer my question for google search. Answer with only the query. Today is ${currentDate}. My current question: `;
const sPromptSummarizer = `you are NOT ai assistant. you are formatter. answer brief. format provided raw output based on user input. `;

import { queryWithSystemPrompt } from "@/lib/query";
import { examplesForWebQueryFormatter } from "@/components/Chat/examples";

const useGetWebContext = () => {
  const [webLoadingState, setWebIsloading] = useState<
    null | "thinking" | "query" | "summarizing"
  >(null);
  const [webQuery, setWebQuery] = useState("");

  async function getWebContext(input: string) {
    setWebIsloading("thinking");

    const query = await queryWithSystemPrompt(
      sPromptMakeWebQuery + input,
      examplesForWebQueryFormatter
    );

    setWebIsloading("query");
    setWebQuery(query);

    const searchResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/search?query=${query}&limit=4`,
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
        JSON.stringify(searchStripped)
    );

    setWebIsloading(null);

    setWebQuery("");
    return webContentSummarized;
  }

  return { webLoadingState, webQuery, getWebContext };
};

export default useGetWebContext;
