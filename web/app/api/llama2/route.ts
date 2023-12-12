import { Config } from "@/types/common";
import { ModelFusionTextStream } from "@modelfusion/vercel-ai";
import { Message, StreamingTextResponse } from "ai";
import {
    BaseUrlApiConfiguration,
    Llama2Prompt,
    TextChatMessage,
    ollama,
    openaicompatible,
    streamText,
} from "modelfusion";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";

export const runtime = "edge";

export async function POST(req: Request) {
    const {
        messages,
        instructions,
    }: { messages: Message[]; instructions: string } = await req.json();

    // const textStream = await streamText(
    //     openaicompatible
    //         .ChatTextGenerator({
    //             api: new BaseUrlApiConfiguration({
    //                 baseUrl: "http://localhost:8000/v1",
    //                 headers: {
    //                 },

    //             }),
    //             model: "private-gpt",
    //         }),
    //     messages.filter(
    //         (message) => message.role === "user" || message.role === "assistant"
    //     ) as TextChatMessage[],
    // );

    if (instructions) {
        messages.unshift({
            role: "system",
            content: instructions,
            id: "0",
        });
    }

    const body = {
        stream: true,
        messages,
    };

    const fetchResponse = await fetch(
        "http://localhost:8001/v1/chat/completions",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        }
    );

    const textStream = OpenAILikeStream(fetchResponse, {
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

    // Return the result using the Vercel AI SDK:
    return new StreamingTextResponse(textStream);
}
