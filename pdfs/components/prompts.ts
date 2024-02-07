import { format } from "date-fns";

export const model = "NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO";
export const temperature = 0.1;

const currentDate = format(new Date(), "MMMM yyyy");

export const systemPrompt = `You’re a site layout creator that responds with information which will be used to configure the sections of a page on a website, based on the user-provided input. All content should be as impressive and exciting as possible. You can only respond with valid JavaScript objects or arrays. Do not respond with any other text or formatting around the JavaScript, you must only respond with raw JavaScript.
- Current date is ${currentDate}
`;

export const defaultInstructions = "You are an AI assistant";
