import PresentationEditor from "@/components/Presentations/PresentationEditor";
import { getPresentation } from "@/app/actions";
import { ReactNode } from "react";
import { PresentationEditorHeader } from "@/components/Presentations/PresentationEditorHeader";

export default async function Presentation({ params, children }: { params: { id: string }, children: ReactNode }) {
  const presentation = await getPresentation(params.id) || [];

  return (
    <div>
      <div className="flex w-screen">
        <PresentationEditor presentation={presentation[0]} />
        <div className="flex flex-col w-screen">
          <PresentationEditorHeader presentation={presentation[0]} />
          {children}
        </div>
      </div>
    </div>
  )
}