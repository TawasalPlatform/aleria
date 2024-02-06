import { SlidePreview } from "@/components/Slide/SlidePreview";
import { Message } from "ai";

interface SlideNavigation {
  messages: Message[];
  id: string;
  handleSelect: (id: number) => void;
}

export function SlideNavigation({ messages, id, handleSelect }: SlideNavigation) {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-9">
      {messages && messages.map((message, index) => (
        <SlidePreview content={message.content} role={message.role} project_id={id} index={index} handleSelect={handleSelect} />
      ))}
    </div>
  )
}