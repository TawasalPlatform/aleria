"use client";

import { Plus } from "lucide-react";
import { addSlide } from "@/app/actions";
import { ContentNode } from "@/components/Editor/types";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface AddNewSlide {
  id: string;
  slides: ContentNode[];
}

export const AddNewSlide = ({ id, slides }: AddNewSlide) => {
  const router = useRouter();

  const onSubmit = async () => {
    try {
      await addSlide(slides, id);
      toast("Added new slide");
      router.refresh();
    } catch (err) {
      console.log(err);
      toast(`Something went wrong: ${err}`);
      throw err;
    }
  };

  return (
    <Button className="mt-6" onClick={onSubmit}>
      <Plus size={20} />
      Add slide
    </Button>
  );
};
