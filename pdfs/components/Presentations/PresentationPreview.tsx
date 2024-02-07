import { cn } from "@/lib/utils";
import Link from "next/link";
import { Presentation } from "@/types/common";

export const PresentationPreview = ({ presentation }: { presentation: Presentation }) => {
  return (
    <Link href={`/presentations/${presentation.id}`}>
      <div className="bg-white shadow-lg rounded-lg p-6 transition duration-300 transform hover:scale-105 cursor-pointer dark:bg-card">
        <h2 className="text-xl font-bold mb-2">{presentation.title}</h2>
        <p className="text-gray-600 mb-2">{presentation.author}</p>
        <p className="text-gray-800">{presentation.content}</p>
      </div>
    </Link>
  )
}