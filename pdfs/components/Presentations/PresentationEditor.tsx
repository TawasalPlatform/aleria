"use client";

import React, { useState, useEffect } from "react";
import html2canvas from "html2canvas";
import { Knowledge, Presentation } from "@/types/common";
import { AddNewSlide } from "@/components/Presentations/AddNewSlide";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UpdateChatKnowledge } from "@/components/update-chat-knowledge";
import { ChatTooltip } from "@/components/Presentations/ChatTooltip";
import { setPresentation } from "@/app/actions";
import ReactDOMServer from "react-dom/server";
import Editor from "@/components/Editor";

const PresentationEditor = ({
  presentation,
}: {
  presentation: Presentation;
}) => {
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [slideThumbnails, setSlideThumbnails] = useState<string[]>([]);
  const [isDeletingKnowledge, setDeleting] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    const generateThumbnails = async () => {
      const thumbnails = [];
      for (let i = 0; i < presentation.slides.length; i++) {
        const slideComponentHTML = ReactDOMServer.renderToString(
          <Editor presentation={presentation} id={String(i + 1)} />,
        );
        // @ts-ignore
        const canvas = await html2canvas(slideComponentHTML as HTMLElement);
        console.log("canvas", canvas);
        thumbnails.push(canvas.toDataURL("image/png"));
      }
      setSlideThumbnails(thumbnails);
    };
    generateThumbnails();
  }, [presentation.slides]);

  const handleSlideClick = (index: number) => {
    setSelectedSlideIndex(index);
  };

  const { knowledge, id } = presentation || {};

  async function onDeleteKnowledge(fileName: string) {
    if (knowledge && presentation && id) {
      const formattedKnowledge: Knowledge[] = knowledge?.filter(
        (file) => file.name != fileName,
      );
      setDeleting(fileName);
      try {
        await setPresentation({
          ...presentation,
          knowledge: formattedKnowledge,
        });
        router.refresh();
      } catch (err) {
        console.log("error occured while deleting knowledge: ", err);
        throw err;
      } finally {
        setDeleting("");
      }
    }
  }

  return (
    <div className="flex flex-col h-screen bg-card ">
      <div className="flex items-center justify-center mt-4">
        <UpdateChatKnowledge presentation={presentation} hidden />
        <ChatTooltip
          knowledge={presentation.knowledge}
          isDeletingKnowledge={isDeletingKnowledge}
          onDeleteKnowledge={onDeleteKnowledge}
        />
      </div>
      <div className="flex flex-col overflow-y-auto bg-card p-4 mt-4">
        {presentation.slides.map((slide, index) => (
          <div
            key={index}
            onClick={() => handleSlideClick(index)}
            className={`cursor-pointer p-2 border-l-4 ${
              index === selectedSlideIndex
                ? "border-primary"
                : "border-transparent"
            }`}
          >
            <Link href={`/presentations/${presentation.id}/${index + 1}`}>
              <div className="flex items-center justify-between">
                <div className="w-40 h-20 mr-2 flex-shrink-0">
                  {slideThumbnails[index] && (
                    <img
                      src={slideThumbnails[index]}
                      alt={`Slide ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-grow">
                  <div className="text-sm">{index + 1}</div>
                </div>
              </div>
            </Link>
          </div>
        ))}

        <AddNewSlide id={presentation.id} slides={presentation.slides} />
      </div>
    </div>
  );
};

export default PresentationEditor;
