"use client";

import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Presentation } from "@/types/common";

const PresentationEditor = ({ presentation }: { presentation: Presentation }) => {
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [slideThumbnails, setSlideThumbnails] = useState([]);

  // useEffect(() => {
  //   const generateThumbnails = async () => {
  //     const thumbnails = [];
  //     for (let i = 0; i < presentation.slides.length; i++) {
  //       const slideContent = presentation.slides[i].content;
  //       const canvas = await html2canvas(slideContent);
  //       console.log(canvas)
  //       thumbnails.push(canvas.toDataURL('image/png'));
  //     }
  //     setSlideThumbnails(thumbnails);
  //   };
  //   generateThumbnails();
  // }, [presentation.slides]);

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
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 mr-2 flex-shrink-0">
                {slideThumbnails[index] && (
                  <img src={slideThumbnails[index]} alt={`Slide ${index + 1}`} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-grow">
                <div className="text-sm text-gray-500">{index + 1}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="w-4/5 bg-white p-4">
        <h2 className="text-xl font-bold mb-4">{presentation.title}</h2>
        <textarea
          className="w-full h-full border border-gray-300 rounded p-2"
          value={presentation.slides[selectedSlideIndex].content}
          onChange={(e) => {
            const updatedSlides = [...presentation.slides];
            updatedSlides[selectedSlideIndex].content = e.target.value;
          }}
        />
      </div>
    </div>
  );
};

export default PresentationEditor;

