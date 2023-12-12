import { Chunk, Config } from "@/types/common";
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

    if (true) {
        messages.unshift({
            role: "system",
            content: `You are AI assistant. Your rules are:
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
            
            User asks:`,
            id: "0",
        });
    }

    const chunksBody = {
        context_filter: {
            docs_ids: [
                "d8ed56b1-2d1f-4431-a794-3aaab28431a3",
                "8b554424-b49e-4e51-b84f-8d7a3f11e23f",
                "80b19b8e-1da5-49a7-800e-4584c4d8ac60",
                "1ad92303-92c9-41ac-b6a4-0044c1da32d7",
                "48fe553d-c040-4de7-b7a4-f54e772a4fdd",
                "a63db800-a051-41e8-a6d0-c8dc22143da8",
                "d7666f5d-9233-493f-bab6-d02388181a85",
                "4ead8194-3d70-431a-9e22-21d5a8829155",
                "0f8f6028-ee38-4b03-9ca3-de82706102d2",
                "e89fe809-338c-45dc-ae3d-6cae5641eefa",
                "b84c09b3-fb85-4595-946b-aaeaff593814",
                "1b15c39b-b71f-4f27-b8ea-df23be980e97",
                "a45d8697-21aa-414b-80a6-4a078c9479cd",
                "7172725c-9feb-4974-8413-86deca7fb0ca",
                "145329c4-ea91-4a27-b6f6-b44fc9094487",
                "aa9df22a-19c4-4786-9bf6-72ece6dcc512",
                "a7dd1523-c0f5-46c5-9750-762052942a9c",
                "64fa4d0a-0659-4932-9995-200e0249f37d",
                "2a8f1aa5-158f-4fe5-ab89-3e2e92795f10",
                "5f7f5fa0-2240-4213-885e-cfa07194b33b",
                "b1a61573-8d99-4882-a854-0e512bb190f8",
                "d3c66f2c-f0dd-4cb5-901b-d8f7d69c788a",
                "478ec60e-ef4c-4e05-b0f1-2f18895d851c",
                "2c7c9382-abc1-4fba-b4f7-2dfb219a5a9e",
                "f4338c10-3cb4-46d1-8fde-0b3ae5be8418",
                "6296caba-9df4-4a4a-8bb9-f2c97c1b1fdb",
                "3b03a229-9aa5-4f8b-a627-b4ae5b60b331",
                "9943b0aa-25d8-4dd9-99d3-045648c10ff7",
                "0ee235b1-026e-4473-ac4e-9e3f7cfaafd0",
                "75269130-3d75-40e4-9a9d-27d3061bb445",
                "6dc05516-a1e0-4e7b-9f25-61f690335218",
                "7d8e7334-b11a-4006-b735-6f54c34c74ae",
                "64e302b4-aa63-47f5-92ec-47ca80c330ab",
                "2d1cf7fe-bce6-4b9e-b092-3e47fd0d1aad",
                "851c454d-860c-40b8-bbef-445cf839e157",
                "a2352b31-0bf3-4601-97dd-4c6914ce7062",
                "bb55dd84-c9ad-402f-8243-c6ea81cb86a3",
                "140d68f3-0cf8-46e2-bc23-11bc34f967f9",
                "e6120b6b-e549-44b0-9568-5958cf63f44d",
                "c7d03ac2-83f5-4bae-bdf1-85433c6fce9c",
                "3e1e9d55-a4f4-49d0-9f02-6456b31716f5",
                "eba37e34-92ce-41b4-9942-12a1ac566b5a",
                "bd1bb204-a909-4268-9db8-aea171619cec",
                "7bd208b9-aee4-4022-916f-67c2608ef9d4",
                "094d2d30-b0e0-4806-8d91-9d2f708f28f2",
                "4154ba1c-fba9-41a7-aa20-c30a96f47618",
                "0a117e51-a2bf-491f-a07b-8719f8674817",
                "1abdacbb-67ee-4d64-a2a8-a03c4b08111d",
                "a6e89341-6fa4-45ee-9c1a-f7d2d00e65e1",
                "16c38046-fddd-4935-950d-39e51f2c25ec",
                "78870a18-2609-42eb-9fa5-8014dd1b3e06",
                "2d83912c-978a-47fa-a730-19e1de1477af",
                "fd16c5c6-5dd5-4df7-b798-4592d8e7042f",
                "41225c14-c28f-4754-95e7-856ed50c9fcc",
                "abe72ad2-697b-43ce-bceb-fb486bb73492",
                "b0061b1f-6184-4007-a79a-e5782d2886ff",
                "0c0fb26f-637b-464e-b58b-c5283aa2c589",
                "dc7e9727-2e81-4b96-a651-29e23d1fc237",
                "f6943622-ab6e-47b7-b380-7692cc283fa0",
                "ed23c571-8d43-42d6-8703-fb607e4ee10c",
                "441d06e9-f547-4a87-8379-7f11f3fb0fdf",
                "a4ea8834-84d4-4443-ab7b-6e312b6fe8d8",
                "23705ccf-86f7-4c47-b06e-5b5c92d2743b",
                "a8f66e46-65a6-49dc-9458-265a818872e9",
                "4556f217-6e10-4668-9346-2c779861ccb5",
                "faed45d7-6074-427c-8fc5-f9258438a2d5",
                "c1ee7905-293b-479d-bed6-f91855e96f2d",
                "34f5e36b-8471-4999-afa1-41a0efe2bf30",
                "86972dca-d21c-46bb-9441-95d6e951392e",
                "72b08885-f5f3-44ec-bccd-b1383ee07138",
                "07f0c145-a1d5-42ee-bd94-954d0e49b227",
                "5869d471-31df-4000-96c8-bc7e3658631f",
                "9d82b86b-2574-4c29-8b39-2829bdc75867",
                "5ff96860-6b9b-49dd-8d98-1ae0512a1c80",
                "3e6090b4-65a2-455e-9cc2-e6402262435d",
                "584c364d-956d-4879-bc35-28d34c471c38",
                "458fd540-011d-45da-b628-b8a84eadb4b2",
                "5d19d7cf-4ffd-45f3-ac03-b7fca97a154b",
                "4e06b012-6425-469f-8a00-78716e33ccfd",
                "cc66eb58-0b11-47e3-9829-bb0ab5f11720",
                "2ff750d2-ec1e-4796-9fe9-7fab32483afe",
                "bbe091d4-f237-430e-a46f-a61875dc6b7f",
                "e4877b4f-b1bb-4495-a965-30746e1fe757",
                "293d5c02-2b14-4b29-a2ce-2330313b43e9",
                "11f14202-c167-49f1-b3bc-08a433af8bc5",
                "f69b335a-ce2e-40f1-99d4-bec6284f31f3",
                "eb953688-9429-49f2-ac30-9958d7e8cc72",
                "94466086-9622-4f1c-be08-7292371431e6",
                "6724e038-21c0-4c96-bfd1-90afbbb46307",
                "54891b4e-72c9-47e3-818a-43e57b131e1c",
                "b86991db-b573-46ba-9769-f61b3921cf2e",
                "ce286245-7570-445d-a5c6-123fd1b4843a",
                "203a6401-0894-43b6-9371-2adba35330a0",
                "817c9d5c-ecbf-46ee-bb80-20b2fb869b9c",
                "afba94e0-b00c-486d-bc28-893be1beeae1",
                "0a4f56cd-7aca-4790-89ab-1870bd628e58",
                "9c8c3564-4596-409a-9c8f-bf178ce880cd",
                "5f99e0d9-37ce-4c44-9a9a-21d9046802b1",
                "f59bbe70-6693-446b-8753-d019b3f3f585",
                "289306b5-1f92-4db0-b805-c71e3765f372",
                "ed4bfbde-25d4-4444-9b32-7e474efc5afe",
                "51e9386a-8d37-450a-a1d1-32589f7cb63c",
                "3b74ea24-8a75-4472-90c8-50bed10f8131",
                "87c05dc5-672e-4bb6-939b-60566f53b4a8",
                "5939a0f9-3f7a-442c-a2d7-d1d4dd6ce2be",
                "3743aaad-4a1e-42d4-ad07-1781586d5809",
                "118beb60-0e67-4468-8445-ca38ba4bec19",
                "364fa70e-9d20-48fc-8c81-ca82bc68157f",
                "7243ead2-8abf-40ce-9e84-db8678044e2b",
                "e97108ec-7e1f-41ac-8341-b9ff1a33908f",
                "72289331-6325-4860-bf2d-47ab1c85a67f",
                "0cfac385-364b-459f-907f-43bd7307e35d",
                "2ca20519-6d6a-4dda-b9de-59be64a9a9b5",
                "ab588b23-e4e9-4074-a682-4bdf504613e7",
                "0fd7a774-e410-4052-bd93-0d616716fac2",
                "1a53138b-75d8-491e-a882-bffd0ba11068",
                "345f9d83-f7e1-4064-beaf-4d3ed1f1c075",
                "eee8ffa6-039b-4a51-bb0f-26f7c7f8f11b",
                "2beafd54-7786-4d60-a075-be3cfb0ebe6b",
                "f2db4c5d-46fa-4d71-b464-97c371b5b2c5",
                "f307e691-ff2a-4416-b48e-019b46f72012",
                "b4a6f227-0a63-4ecf-8852-f69cece919d3",
                "1e186966-cc5c-4eec-9776-b3d78b4ba9f6",
                "9a014bf5-7eea-4539-ae22-c17d73b45c74",
                "5182cbd3-717c-488b-bcf1-935030fdbcb2",
                "bb7c7e3d-2504-4238-8f99-68ffc16094c0",
                "b26b9157-fba1-4ab9-a40c-37f97df1f612",
                "23aedbc0-694b-4210-a73a-16a0b3e3e127",
                "cb465aa2-203a-46fc-b2ee-d0b8e8248b4d",
                "7d3ff4c2-250d-4438-a6af-68545edabea3",
                "0c9c5d36-e9c0-41a8-bc89-6e08646e087e",
                "c0471356-b1c7-45c0-b3df-7a607fd7c23b",
                "15989ce2-d15a-465d-9a08-d6c9d7646e22",
                "b64aa5c7-59ed-488b-9e18-caa464cd0034",
                "5e44e995-99a9-44d8-a197-926e8f7bd311",
                "89a27828-448d-425f-b5c8-441a7b82df20",
                "3a05cfac-494c-448c-988f-dc43a44c8eb2",
                "7d90768a-8407-4ea6-b5b3-b2d54309e800",
                "f73de1ec-5cf3-42fd-9c09-8b6f506fe5fa",
                "2441cd19-d32e-4ab0-923f-82a77080cec6",
                "4733b032-6814-429c-8f7d-1e7a69448be5",
                "f393c88b-e149-45b1-be38-bb284e4b13a2",
                "e1aa9f8e-1d5a-4fc9-b479-942bb29a872d",
                "f804f53e-56ea-46fa-a0a4-928e467692db",
                "b7f09e2e-b188-4e77-96f9-0d971af50ccc",
                "fa0c5ec3-ba4e-4fd7-ab01-0b2c8679eeae",
                "e7bc6275-bfc9-4096-aaca-089b6151f418",
                "4fe7b9c7-a260-4397-a0e9-f6762190102d",
                "df677fe5-5f49-4dfd-8ef9-5be1ff85e667",
                "39758fc5-accb-4ed7-ab6d-52623d476b3f",
                "5b5f57e9-ce62-486a-b8c4-ee53be7f3c6b",
                "938d8c22-1d82-4f1e-b040-95500ec6bb26",
                "f197e8a5-fa84-44e9-b622-316b2f9798cb",
                "c526b444-7044-4618-9679-cfe306b816a3",
                "c2973c23-e648-42dd-b23c-c1933716c95c",
                "85dd6dc6-80b8-4ef3-b2e2-f3f7d4c464b9",
                "7b118c86-768c-4cb9-9bc3-42e43e0a85b4",
                "ce209131-7bc4-4a92-a319-c27302e7945f",
                "0d25939d-5258-438f-b400-d6f462962102",
                "661bae3c-979d-4461-b4e7-50d0774b1a3a",
                "91a6aba0-4946-432c-a57b-20d8f6969676",
                "86b192fe-f458-4fdf-b385-496e74d5bbd6",
                "c01ea994-da94-414d-a40a-eafe450cc183",
                "46897fe7-085c-45bb-9bb4-c272287754c9",
                "6b0e4559-6329-45d4-9026-d5ece50dd148",
                "90a725d9-6e43-445d-b5b8-7b9f511caf15",
                "00ce5347-68be-4ecc-9aa9-151d2452408e",
                "819ccb1e-19c8-4b56-a34d-da37afb610b0",
                "374b49b8-84e2-442c-9fdb-787419e1f44f",
                "cd8ccd86-e2a9-44ca-ab04-6c66486c9dd3",
                "7815311d-a2de-45d1-88ed-108098cc0ac1",
                "4ee50652-d473-4db1-87f0-a0f7d595fed7",
                "108c9d7a-5ec0-4336-ae67-1a6cef0ae62d",
                "38b349c1-fdb9-46a9-8552-3b9da96f6c17",
                "e9e28c16-1a6c-4a2c-a4d6-f02952364ffa",
                "d69909f4-c71d-4d94-b569-742f6711f876",
                "f49b3968-b713-4fb6-ab39-2bed046f29d3",
                "a20f555e-e6a5-460f-acf2-ed7ec60d77c4",
                "9d17484c-1793-41b0-8b91-cb4e1ed209d9",
                "96f80f95-b220-4626-bcc9-51b50b8e68bb",
                "693b1f1a-6f60-4089-85c8-87cf93933bd5",
                "a78b579e-574c-4c69-8ad0-7bfa1867aecf",
                "87ba9ab8-f9af-4329-b646-45a59a13db9a",
                "2eb40001-8129-4cd8-b6fc-b8bf192b1f2e",
                "7192cdbc-7219-4e01-a025-1f91ca51998d"
            ]
        },
        text: messages[messages.length - 1].content,
        limit: 3
    }


    const chunksResponse = await fetch(
        "http://localhost:8001/v1/chunks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(chunksBody),
    })

    const docs_ids = await chunksResponse.json()

    const chatBody = {
        stream: true,
        messages,
        include_sources: true,
        use_context: true,
        context_filter: {
            docs_ids: docs_ids.data.map((chunk: Chunk) => chunk.document.doc_id)
        }
    };

    console.log("CHAT BODY", chatBody)


    const chatResponse = await fetch(
        "http://localhost:8001/v1/chat/completions",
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
