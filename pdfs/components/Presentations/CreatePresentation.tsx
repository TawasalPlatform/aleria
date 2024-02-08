"use client"

import { ChevronRight } from "lucide-react"
import { createPresentation } from "@/app/actions";
import { nanoid } from "ai";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function CreatePresentation({userEmail}: {userEmail: string}) {
  const id = nanoid();
  const router = useRouter();

  const handleCreate = async () => {
    try {
      await createPresentation(id, 'untitled', userEmail, '');
      router.push(`/presentations/${id}/1`);
      toast('successfully created new presentation');
    } catch (err) {
      console.log(err);
      toast(`something went wrong: ${err}`)
      throw err;
    }
  }

  return (
    <div
      onClick={handleCreate}
      className="rounded-sm py-3 px-4 mb-4 flex justify-between border group cursor-pointer">
      <div className="flex gap-2 items-center">
        Create new presentation
        <ChevronRight className="group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  )
}