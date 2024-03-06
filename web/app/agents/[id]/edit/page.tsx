import { getAgent } from "@/app/actions";
import { EditAgent } from "@/app/agents/[id]/edit/EditAgent";

export default async function Edit({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id) || [];

  return(
    <EditAgent agent={agent[0]} />
  )
}
