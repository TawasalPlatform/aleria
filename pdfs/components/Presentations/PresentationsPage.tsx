"use client";

import { Presentation } from "@/types/common";
import { PresentationPreview } from "@/components/Presentations/PresentationPreview";
import { CreatePresentation } from "@/components/Presentations/CreatePresentation";
import { createPresentation, getUserData } from "@/app/actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { nanoid } from "ai";

export const PresentationsPage = async ({ presentations }: { presentations: Presentation[] }) => {
  const id = nanoid();
  const router = useRouter();
  const userData = await getUserData();
  const userEmail = userData?.data?.user?.email || '';

  async function onSubmit() {
    try {
      await createPresentation(id, 'untitled', userEmail, '');
      router.push(`presentations/${id}`);
      toast('New presentation successfully created');
    } catch (err) {
      console.log(err);
      toast(`something went wrong: ${err}`);
      throw err;
    }
  }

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