"use client";

import { setPresentation } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { ContentNode } from "@/components/Editor/types";
import { toast } from "sonner";
import { Brush } from "lucide-react"
import { Presentation } from "@/types/common";
import { useRouter } from "next/navigation";

interface SaveEditedSlide {
  slide_id: string;
  editedSlide: ContentNode;
  presentation: Presentation;
}

export function SaveEditedSlide({ presentation, editedSlide, slide_id }: SaveEditedSlide) {
  const router = useRouter();
  const handleSave = async () => {
    const newSlides: ContentNode[] = presentation.slides.map((slide, index) => {
      console.log('slide id: ', slide_id);
      if(index === Number(slide_id) - 1) {
        console.log('editedSlide: ', editedSlide);
        return editedSlide;
      }
      return slide;
    });
    console.log('new slides: ', newSlides);
    try{
      await setPresentation({
        ...presentation,
        slides: newSlides
      });
      router.refresh();
      toast('Successfully saved');
    } catch (err) {
      console.log(err);
      toast('something went wrong');
      throw err;
    }
  }
  return(
    <div className="flex w-1/8 self-end">
      <Button
        onClick={handleSave}
        variant="outline"
        className="bg-primary flex gap-2 items-center"
      >
        <Brush size={20} />
        Save changes
      </Button>
    </div>
  )
}