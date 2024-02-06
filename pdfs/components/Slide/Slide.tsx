import Link from "next/link";

interface Slide {
  role?: string
  content?: string
  id: number
}

export function Slide({ role, content, id }: Slide) {
  return(
    <div className="flex max-w-50 h-60 rounded-lg shadow-md transition-transform duration-300 hover:transform hover:scale-105 hover:shadow-lg justify-around items-center dark:bg-card">
      <Link href={`/slide/${id}`}>
        {role}:
        {content}
      </Link>
    </div>
  )
}