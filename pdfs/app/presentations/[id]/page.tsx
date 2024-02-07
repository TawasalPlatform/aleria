import EditPresentation from "@/components/Presentations/EditPresentation";
import { getPresentation } from "@/app/actions";

export default async function Presentation({ params }: { params: { id: string } }) {
  const presentation = await getPresentation(params.id) || [];

  return (
    <EditPresentation presentation={presentation[0]} />
  )
}