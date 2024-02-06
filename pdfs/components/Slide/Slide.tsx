import { Message } from "ai";

interface Slide {
  message: Message
}

export function Slide({ message }: Slide) {
  return (
      <div
        className="flex max-w-50 h-60 rounded-lg shadow-md transition-transform duration-300 hover:transform hover:scale-105 hover:shadow-lg justify-around items-center dark:bg-card">
        {message.role}:
        {message.content}
      </div>
  )
}