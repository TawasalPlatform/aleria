import Link from "next/link";

interface SlidePreview {
  role?: string;
  content?: string;
  project_id: string;
  handleSelect: (id: number) => void;
  index: number
}

export function SlidePreview({ role, content, project_id, handleSelect, index }: SlidePreview) {

  return (
    <Link href={`/slide/${project_id}`} onClick={() => handleSelect(index)}>
      <div
        className="flex max-w-50 h-60 rounded-lg shadow-md transition-transform duration-300 hover:transform hover:scale-105 hover:shadow-lg justify-around items-center dark:bg-card">
        {role}:
        {content}
      </div>
    </Link>
  )
}