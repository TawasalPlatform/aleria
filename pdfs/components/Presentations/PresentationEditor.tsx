"use client";

import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Presentation } from "@/types/common";
import Editor from "@/components/Editor";
import { AddNewSlide } from "@/components/Presentations/AddNewSlide";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateTitle } from "@/app/actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { savePresentationToPDF } from "@/lib/saveToPDF";

const PresentationEditor = ({ presentation }: { presentation: Presentation }) => {
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [slideThumbnails, setSlideThumbnails] = useState([]);
  const [title, setTitle] = useState<string>(presentation.title);
  const router = useRouter();

  const handleChangeTitle = async () => {
    try {
      await updateTitle(title, presentation.id);
      toast(`Title updated to ${title}`);
      router.refresh();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  useEffect(() => {
    const generateThumbnails = async () => {
      const thumbnails = [];
      for (let i = 0; i < presentation.slides.length; i++) {
        const slideContent = document.getElementById(`slide`);
        console.log(document.getElementById(`slide`));
        const canvas = await html2canvas(slideContent);
        thumbnails.push(canvas.toDataURL('image/png'));
      }
      setSlideThumbnails(thumbnails);
    };
    generateThumbnails();
  }, [presentation.slides]);


  const handleSlideClick = (index: number) => {
    setSelectedSlideIndex(index);
  };

  return (
    <div className="flex h-screen">
      <div className="w-1/5 overflow-y-auto bg-gray-100 p-4">
        {presentation.slides.map((slide, index) => (
          <div
            key={index}
            className={`cursor-pointer p-2 border-l-4 ${
              index === selectedSlideIndex ? 'border-primary' : 'border-transparent'
            }`}
            onClick={() => handleSlideClick(index)}
          >
            <div className="flex items-center justify-between">
              <div className="w-40 h-20 mr-2 flex-shrink-0">
                {slideThumbnails[index] && (
                  <img src={slideThumbnails[index]} alt={`Slide ${index + 1}`} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-grow">
                <div className="text-sm">{index + 1}</div>
              </div>
            </div>
          </div>
        ))}
        <AddNewSlide id={presentation.id} slides={presentation.slides} />
      </div>

      <div className="w-4/5 bg-white p-4">
        <div className="flex gap-2 items-center mb-2">
          <Input
            className="text-xl font-bold"
            onChange={e => setTitle(e.target.value)}
            value={title}
            onBlur={handleChangeTitle}
          />
          <Button
            variant="outline"
            onClick={() => savePresentationToPDF(presentation)}
          >
            Save pdf
          </Button>
        </div>
        <Editor id={`slide`} content={presentation.slides[selectedSlideIndex]} />
      </div>
    </div>
  );
};

export default PresentationEditor;

