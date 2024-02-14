import { Presentation } from "@/types/common";
import ReactDOMServer from 'react-dom/server';
import { PopupContainer } from "@/components/Editor/PopupContainer";
import React from "react";

export const generatePresentationHTML = (presentation: Presentation, slide_id: string) => {
  let htmlContent = '<html lang="en"><body>';

  presentation.slides.forEach((slide) => {
    htmlContent += `<div style="display: flex; flex-direction: column; margin: 0; height: 100%; min-height: 1055px; max-height: 1055px; max-width: 100%; page-break-after: always; flex-grow: 1">`;

    const slideComponentHTML = ReactDOMServer.renderToString(
      <div className="h-full min-h-full min-w-full w-full flex flex-col items-center flex-grow aspect-pdf bg-card flex p-4">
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