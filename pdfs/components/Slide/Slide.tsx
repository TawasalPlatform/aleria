import { Message } from "ai";
import { EditElement } from "@/components/Slide/EditElement";

interface Slide {
  message: Message
}

export function Slide({ message }: Slide) {
  return (
      <div
        className="flex flex-col max-w-50 h-60 rounded-lg shadow-md justify-around items-center dark:bg-card min-h-[500px]">
        <EditElement>
          {message.role}
        </EditElement>
        <EditElement>
          {message.content}
        </EditElement>
      </div>
  )
}