import { getAgent } from "@/app/actions";
import { EditAgent } from "@/app/edit/[id]/EditAgent";

export default async function Create({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id)

  return(
    <EditAgent agent={agent[0]} />
  )
}
