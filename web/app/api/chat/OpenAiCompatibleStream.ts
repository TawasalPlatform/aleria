import { AIStream, type AIStreamCallbacksAndOptions, type AIStreamParser } from 'ai';

function parseOpenAILikeStream(): AIStreamParser {

    return data => {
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

        const delta = json.choices[0].delta.content;

        return delta;
    };
}

export function OpenAILikeStream(
    res: Response,
    cb?: AIStreamCallbacksAndOptions,
): ReadableStream {
    return AIStream(res, parseOpenAILikeStream(), cb);
}

// // Then you can use AnthropicStream like this:
// const fetchResponse = await fetch('/api/anthropic-endpoint');
// const anthropicStream = AnthropicStream(fetchResponse, {
//     onStart: async () => {
//         console.log('Stream started');
//     },
//     onCompletion: async completion => {
//         console.log('Completion completed', completion);
//     },
//     onFinal: async completion => {
//         console.log('Stream completed', completion);
//     },
//     onToken: async token => {
//         console.log('Token received', token);
//     },
// });
// // Now you can consume the anthropicStream