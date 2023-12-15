import { Completion } from "@/types/common";
import { useState } from "react";

const sPromptMakeWebQuery = `you are a formatter. Respond briefly in one short, complete sentence formatted as a Google search query. Provide only the first response if multiple are available. Your answer should be a ready-to-use search query. Format the user's question for a web search engine: `;
const sPromptSummarizer = `you are NOT ai assistant. you are formatter. answer brief. format provided raw output based on user input. output: `;

const useGetWebContext = () => {
    const [webLoadingState, setWebIsloading] = useState<
        null | "thinking" | "query" | "summarizing"
    >(null);
    const [webQuery, setWebQuery] = useState("");
    const [webContent, setWebContent] = useState("");

    async function getWebContext(input: string) {
        setWebIsloading("thinking");

        const query = await queryWithSystemPrompt(
            sPromptMakeWebQuery + input,
            input
        );

        setWebIsloading("query");
        setWebQuery(query);

        const searchResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/v1/search?query=${query}&limit=1`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
            }
        );

        const search = await searchResponse.json();

        console.log(search);
        const searchStripped = search
            .map((s: any) =>
                s.content.replace(/\n/g, " ").split(" ").slice(0, 200).join(" ")
            )
            .join(" ");

        // setWebIsloading("summarizing");

        // const webContentSummarized = await queryWithSystemPrompt(
        //   sPromptSummarizer + searchStripped,
        //   input
        // );

        setWebContent(searchStripped);
        setWebIsloading(null);

        setWebQuery("");
    }

    return { webLoadingState, webContent, webQuery, getWebContext };
};

export default useGetWebContext;

async function queryWithSystemPrompt(systemPrompt: string, prompt: string) {
    const queryBody = {
        model: "TheBloke/Mistral-7B-Instruct-v0.2-AWQ",
        system_prompt: systemPrompt,
        temperature: 0.1, 
        prompt,
    };

    const queryResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/completions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(queryBody),
        }
    );

    const queryData = (await queryResponse.json()) as Completion;
    console.log(queryData, "queryData")
    return queryData.choices[0].text.replace(/[^a-zA-Z ]/g, "");
}
