"use client";

import { SlideNavigation } from "@/components/Slide/SlideNavigation";
import { Slide } from "@/components/Slide/Slide";
import { useChat } from "ai/react";
import { Agent } from "@/types/common";
import { useState } from "react";

export default function SliderPage({agent}: {agent: Agent}) {
  const { history } = agent;
  const [selectedSlide, setSelected] = useState<number>(0);

  const handleSelectSlide = (id: number) => {
    setSelected(id);
  };

  const {
    messages,
  } = useChat({
    body: { agent },
    api: "/api/chat",
    initialMessages: history
  });

  return(
    <div className="flex flex-col gap-5 p-3">
      <Slide message={messages[selectedSlide]} />
      <h3>Other slides:</h3>
      <SlideNavigation messages={messages} id={agent.id} handleSelect={handleSelectSlide} selectedSlide={selectedSlide} />
    </div>
  )
}