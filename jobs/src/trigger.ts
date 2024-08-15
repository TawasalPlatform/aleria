import { TriggerClient } from "@trigger.dev/sdk";

console.log("AAAA", process.env.TRIGGER_API_KEY);

export const client = new TriggerClient({
  id: process.env.TRIGGER_PROJECT_ID!,
  apiKey: process.env.TRIGGER_API_KEY!,
  apiUrl: process.env.TRIGGER_API_URL!,
});
