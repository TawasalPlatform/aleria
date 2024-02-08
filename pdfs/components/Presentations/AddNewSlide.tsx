"use client";

import { Plus } from "lucide-react"
import { addSlide } from "@/app/actions";
import { ContentNode } from "@/components/Editor/types";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface AddNewSlide {
  id: string
  slides: ContentNode[]
}

export const AddNewSlide = ({ id, slides }: AddNewSlide) => {
  const router = useRouter();
  const onSubmit = async () => {
    try {
      await addSlide(slides, id);
      toast('Added new slide')
      router.refresh();
    } catch (err) {
      console.log(err);
      toast(`Something went wrong: ${err}`)
      throw err;
    }
  }
  return(
    <div
      className="flex items-center gap-2 justify-center w-full p-3 cursor-pointer hover:text-primary border border-primary mt-2"
      onClick={onSubmit}
    >
      <Plus size={20} />
      Add slide
    </div>
  )
}