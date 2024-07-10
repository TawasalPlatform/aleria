import { createNewAgent } from "@/app/actions";

export default async function Agents() {
  await createNewAgent();
}
