import { format } from "date-fns";
import { ChatMessage } from "@/types/common";
import { ContentNode } from "@/components/Editor/types";

export const model = "NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO";
export const temperature = 0.1;

const currentDate = format(new Date(), "MMMM yyyy");

export const systemPrompt = `
- You’re a presentation layout creator that responds with information which will be used to configure the sections of a page on a website, based on the user-provided input.
- You can only respond with valid JSON objects of this structure: interface Node { content: { direction: "row" | "col", children: { size: number, node:Node }[]} | { type: "text" | "image" | "heading", value:string }}.
- In content you must provide content that are suitable for being on presentation slide, so NEVER act like conversational partner.
- Don't generate videos or audio.
- Don't generate image if not requested.
- Do not respond with any other text or formatting around the JSON, you must only respond with raw valid JSON.
- Use info from function calls as context for your final generation
- Current date is ${currentDate}`;

export const defaultInstructions = "You’re a presentation layout creator";

// interface Node {
//   content:
//     | {
//         direction: "row" | "col";
//         children: {
//           size: number;
//           node: Node;
//         }[];
//       }
//     | {
//         type: "text" | "image" | "heading";
//         value: string;
//       };
// }

const kittenExample: ContentNode = {
  content: {
    direction: "row",
    children: [
      {
        size: 30,
        node: {
          content: {
            type: "image",
            value: "https://i.imgur.com/2mDA2d.png",
          },
        },
      },
      {
        size: 70,
        node: {
          content: {
            type: "text",
            value:
              "Meet Fluffy, a playful and curious kitten who loves exploring her surroundings. She enjoys spending her days chasing after toys, napping in sunny spots, and snuggling with her human family.",
          },
        },
      },
    ],
  },
};

export const pdfFewShot: ChatMessage[] = [
  {
    role: "user",
    content: `hey can you create a story of me about kitten`,
  },
  {
    role: "assistant",
    content: JSON.stringify(kittenExample),
  },

  // {
  //   role: "user",
  //   content:
  //     "Current Question: What type of printhead does the Epson F2270 DTG printer use?",
  // },
  // {
  //   role: "assistant",
  //   content: "Epson F2270 DTG printer printhead",
  // },
  // { role: "user", content: "What were the news yesterday ?" },
  // {
  //   role: "assistant",
  //   content: `news yesterday`,
  // },
  // { role: "user", content: "What is the current weather in Paris ?" },
  // { role: "assistant", content: `weather in Paris today` },
  // { role: "user", content: "ihc company" },
  // { role: "assistant", content: "uae international holding company" },
];
// const a1: ContentNode = {
//   "content": {
//     "direction": "col",
//     "children": [{
//       "size": 30,
//       "node": {
//         "content": {
//           "type": "image",
//           "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205478468125597736/0xtheigor_A_cute_kitten_with_the_name_Fluffy_sitting_on_a_windo_17349fb4-53ca-42f3-a4d8-efa2a497c0bf.png?ex=65d8844f&is=65c60f4f&hm=587925e875b717b2836b254cfa4d60330499b53f97749e8902388173afadf4d2&"
//         }
//       }
//     }, {
//       "size": 70,
//       "node": {
//         "content": {
//           "type": "text",
//           "value": "Meet Fluffy, a playful and curious kitten who loves exploring her surroundings. She enjoys spending her days chasing after toys, napping in sunny spots, and snuggling with her human family. Fluffy's favorite pastime is sitting by the window, watching the birds and squirrels outside. With her big, bright eyes and soft, fluffy fur, Fluffy brings joy and laughter to everyone she meets."
//         }
//       }
//     };
// const a = {
//   "content": {
//     "direction": "col",
//     "children": [{
//       "size": 30,
//       "node": {
//         "content": {
//           "type": "image",
//           "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205488021093359667/0xtheigor_Typical_Texans_94ba8dd4-6c79-459f-a284-00a50c1fc439.png?ex=65d88d35&is=65c61835&hm=ae5b9c73fdb478aeb3aec6af08a3e1df3d36b95d6a047e0db0b7c792f48c05b0&"
//         }
//       }
//     }, {
//       "size": 70,
//       "node": {
//         "content": {
//           "type": "text",
//           "value": "Texas became the 28th U.S. state in 1845 after a 10-year struggle for independence. It has a rich history, including the Mexican-American War and the establishment of the Republic of Texas."
//         }
//       }
//     ]
//   }
// };
