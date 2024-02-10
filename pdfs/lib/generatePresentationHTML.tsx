import { Presentation } from "@/types/common";
import Editor from "@/components/Editor";
import ReactDOMServer from 'react-dom/server';
import { PopupContainer } from "@/components/Editor/PopupContainer";
import React from "react";

export const generatePresentationHTML = (presentation: Presentation, slide_id: string) => {
  let htmlContent = '<html lang="en"><body>';

  presentation.slides.forEach((slide, index) => {
    htmlContent += `<div style="display: flex; flex-direction: column; margin: 0; height: 100%; max-height: 1055.5px; max-width: 100%; page-break-after: always">`;

    const slideComponentHTML = ReactDOMServer.renderToString(
      <div className="h-full max-h-[1000px] max-w-[1000px] w-full flex flex-col items-center justify-center aspect-pdf bg-card flex p-4">
        <PopupContainer node={slide} />
      </div>
    );
    htmlContent += slideComponentHTML;

    htmlContent += `</div>`;
  })

  htmlContent += '</body></html>';

  console.log(htmlContent)

  return htmlContent;
}