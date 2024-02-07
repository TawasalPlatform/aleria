"use client"

import { Plus } from "lucide-react"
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
      router.push(`/presentations/${id}`);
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
      className="bg-white shadow-lg rounded-lg p-6 transition duration-300 transform hover:scale-105 cursor-pointer dark:bg-card">
      <div className="flex gap-2 items-center">
        <Plus size={25} />
        <h2 className="flex text-xl font-bold">Create new presentation</h2>
      </div>
    </div>
  )
}