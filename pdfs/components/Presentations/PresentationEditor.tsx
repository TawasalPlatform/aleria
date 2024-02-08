"use client";

import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Presentation } from "@/types/common";
import { AddNewSlide } from "@/components/Presentations/AddNewSlide";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const PresentationEditor = ({ presentation }: { presentation: Presentation }) => {
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [slideThumbnails, setSlideThumbnails] = useState([]);
  const router = useRouter();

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
    <div className="flex flex-col h-screen bg-gray-100 ">
      <div className="flex flex-col overflow-y-auto bg-gray-100 p-4 mt-4">
        {presentation.slides.map((slide, index) => (
          <div
            key={index}
            onClick={() => handleSlideClick(index)}
            className={`cursor-pointer p-2 border-l-4 ${
              index === selectedSlideIndex ? 'border-primary' : 'border-transparent'
            }`}
          >
            <Link href={`/presentations/${presentation.id}/${index + 1}`}>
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
            </Link>
          </div>
        ))}
        <AddNewSlide id={presentation.id} slides={presentation.slides} />
      </div>
    </div>
  );
};

export default PresentationEditor;

