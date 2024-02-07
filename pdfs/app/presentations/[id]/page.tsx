import PresentationEditor from "@/components/Presentations/PresentationEditor";
import { getPresentation } from "@/app/actions";

export default async function Presentation({ params }: { params: { id: string } }) {
  const presentation = await getPresentation(params.id) || [];

  return (
    <PresentationEditor presentation={presentation[0]} />
  )
}