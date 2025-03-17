import { useDnD } from "@/app/(main)/[team]/workflows/dnd-context";
import { Button } from "@/components/ui/button";
import { SparklesIcon } from "lucide-react";
import { DragEvent } from "react";

export function Bar() {
  const [_, setType] = useDnD();

  const onDragStart = (
    event: DragEvent<HTMLButtonElement>,
    nodeType: string,
  ) => {
    setType(nodeType);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
    }
  };

  return (
    <footer className="bg-linear-to-b fixed bottom-0 left-0 right-0 z-20 mt-auto flex items-center justify-center gap-2 from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
      <Button
        variant="outline"
        className="text-primary"
        onDragStart={(event) => onDragStart(event, "ai_flow")}
        draggable
      >
        <SparklesIcon size={18} className="mr-1" /> create flow
      </Button>
    </footer>
  );
}
