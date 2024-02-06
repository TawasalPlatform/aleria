import Link from "next/link";
import { cn } from "@/lib/utils";

interface SlidePreview {
  role?: string;
  content?: string;
  project_id: string;
  handleSelect: (id: number) => void;
  index: number;
  selectedSlide: number;
}

export function SlidePreview({ role, content, project_id, handleSelect, index, selectedSlide }: SlidePreview) {
  const activeCn = "border border-destructive";

  return (
    <Link href={`/slide/${project_id}`} onClick={() => handleSelect(index)}>
      <div
        className={cn(
          "flex w-50 max-w-[250px] h-60 max-h-60 rounded-lg shadow-md transition-transform duration-300 hover:transform hover:scale-105 hover:shadow-lg justify-around items-center dark:bg-card overflow-scroll",
          selectedSlide === index && activeCn
        )}
      >
        {role}:
        {content}
      </div>
    </Link>
  )
}