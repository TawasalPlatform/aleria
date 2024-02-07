import { Presentation } from "@/types/common";
import { PresentationPreview } from "@/components/Presentations/PresentationPreview";
import { CreatePresentation } from "@/components/Presentations/CreatePresentation";

export const PresentationsPage = async ({ presentations, onSubmit }: { presentations: Presentation[], onSubmit: () => void }) => {
  return (
    <div className="flex flex-col w-full gap-5 py-6 px-6">
      <h3>My presentations</h3>
      <div className="grid grid-cols-[1fr_1fr_1fr] gap-4">
        {presentations.map((pres) => (
          <PresentationPreview presentation={pres} />
        ))}
        <CreatePresentation onSubmit={onSubmit} />
      </div>
    </div>
  )
}