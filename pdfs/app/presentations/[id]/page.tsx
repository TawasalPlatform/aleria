import PresentationEditor from "@/components/Presentations/PresentationEditor";
import { getPresentation } from "@/app/actions";
import Sidebar from "@/components/Sidebar/Sidebar";

export default async function Presentation({ params }: { params: { id: string } }) {
  const presentation = await getPresentation(params.id) || [];

  return (
    // <div className="grid grid-cols-[20%_80%]">
    //   <Sidebar />
      <PresentationEditor presentation={presentation[0]} />
    // </div>
  )
}