import { Slide } from "@/components/Slide/Slide";
import { Message } from "ai";

interface SlideNavigation {
  messages: Message[]
}

export function SlideNavigation({ messages }: SlideNavigation) {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-9">
      {messages && messages.map((message, index) => (
        <Slide content={message.content} role={message.role} id={index} />
      ))}
    </div>
  )
}