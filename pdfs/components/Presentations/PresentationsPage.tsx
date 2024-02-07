import { Presentation } from "@/types/common";
import { PresentationPreview } from "@/components/Presentations/PresentationPreview";
import { CreatePresentation } from "@/components/Presentations/CreatePresentation";

export const PresentationsPage = async ({ presentations, userEmail }: { presentations: Presentation[], userEmail: string }) => {
  return (
    <div className="flex flex-col w-full gap-5 py-6 px-6">
      <h3>My presentations</h3>
      <div className="grid grid-cols-[1fr_1fr_1fr] gap-4">
        {presentations.map((pres, index) => (
          <PresentationPreview presentation={pres} key={index} />
        ))}
        <CreatePresentation userEmail={userEmail} />
      </div>
    </div>
  )
}