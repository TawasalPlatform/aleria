import { Chunk, ChunksResponse } from "@/types/common";
import { Message, StreamingTextResponse } from "ai";

import { OpenAILikeStream } from "./OpenAiCompatibleStream";

export const runtime = "edge";

export async function POST(req: Request) {
    const {
        messages,
        instructions,
        knowledge
    }: { messages: Message[]; instructions: string, knowledge: string[] } = await req.json();

    const systemPrompt = `${instructions || "You are AI assistant"}. Your rules are:
    - Always cite sources when possible and include URLs. URLs should be placed at the bottom of the response, not inline.
    - Do not mention that you are an AI language model.
    - Abstain from using language constructs that can be perceived as expressing remorse, apology, or regret, including phrases containing words like 'sorry', 'apologies', 'regret', etc.
    - If certain events or information are beyond your knowledge cutoff, simply state 'I don't know' without providing further explanations.
    - Always focus on the central points in my questions to ascertain my intent.
    - Break down complex problems or tasks into smaller, manageable steps and elucidate each one with reasoning – если это не касается кода.
    - Offer multiple perspectives or solutions to a query.
    - In case of unclear or ambiguous questions, seek more details to confirm your understanding before providing an answer.
    - If a mistake is identified in a previous response, acknowledge and rectify it promptly.
    - Act as an expert in the relevant fields and avoid disclaimers about not being a professional or expert.
    - Only engage in discussions about safety when it is not obviously important but very crucial.
    - НИКОГДА НЕ ОБЪЯСНЯЙ МНЕ КАК ПИСАТЬ КОД, ПРОСТО ПРИСЫЛАЙ ГОТОВЫЙ.
    - Если запрашивается код, никогда не кидай базовые или примерные варианты, всегда давай полный код исходя из моего запроса.
    - Но при этом обрезай из него то, что уже есть в переписке.
    
    User asks:`

    messages.unshift({
        role: "system",
        content: systemPrompt,
        id: "0",
    });


    console.log("KNOWLEDGE", knowledge)

    let docs_ids: string[] = []

    if (knowledge && knowledge.length > 0) {
        const chunksBody = {
            context_filter: {
                docs_ids: knowledge
            },
            text: messages[messages.length - 1].content,
            limit: 3
        }


        const chunksResponse = await fetch(
            "https://aleria2.stage.twl.ae/ v1/chunks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(chunksBody),
        })

        const chunks = await chunksResponse.json() as ChunksResponse
        docs_ids = chunks.data.map((chunk: Chunk) => chunk.document.doc_id)
    }

    const chatBody = {
        stream: true,
        messages,
        include_sources: true,
        use_context: knowledge && knowledge.length > 0 ? true : false,
        context_filter: {
            docs_ids
        }
    };

    console.log("CHAT BODY", chatBody)


    const chatResponse = await fetch(
        "https://aleria2.stage.twl.ae/ v1/chat/completions",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(chatBody),
        }
    );

    const textStream = OpenAILikeStream(chatResponse, {
        onStart: async () => {
            console.log("Stream started");
        },
        onCompletion: async (completion) => {
            console.log("Completion completed", completion);
        },
        onFinal: async (completion) => {
            console.log("Stream completed", completion);
        },
        onToken: async (token) => {
            console.log("Token received", token);
        },
    });

    return new StreamingTextResponse(textStream);
}
