import { setPresentation } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { ContentNode } from "@/components/Editor/types";
import { toast } from "sonner";
import { Brush } from "lucide-react"
import { Presentation } from "@/types/common";

interface SaveEditedSlide {
  slide_id: string;
  editedSlide: ContentNode;
  presentation: Presentation;
}

export function SaveEditedSlide({ presentation, editedSlide, slide_id }: SaveEditedSlide) {
  console.log(presentation);
  const handleSave = async () => {
    const newSlides: ContentNode[] = presentation.slides.map((slide, index) => {
      if(index === Number(slide_id) - 1) {
        console.log('editedSlide: ', editedSlide);
        return editedSlide;
      }
    });
    console.log('new slides: ', newSlides);
    try{
      await setPresentation({
        ...presentation,
        slides: newSlides
      });
      toast('Successfully saved');
    } catch (err) {
      console.log(err);
      toast('something went wrong');
      throw err;
    }
  }
  return(
    <Button
      onClick={handleSave}
      variant="outline"
      className="bg-primary flex gap-2 items-center"
    >
      <Brush size={20} />
      Save changes
    </Button>
  )
}