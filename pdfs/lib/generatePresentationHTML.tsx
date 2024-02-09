import { Presentation } from "@/types/common";
import Editor from "@/components/Editor";
import ReactDOMServer from 'react-dom/server';

export const generatePresentationHTML = (presentation: Presentation, slide_id: string) => {
  let htmlContent = '<html lang="en"><body>';

  presentation.slides.forEach((slide, index) => {
    htmlContent += `<div style="page-break-after: always; display: flex; flex-direction: column; gap: 20px; height: 100%">`;
    htmlContent += `<h2>Slide ${index + 1}</h2>`;

    const slideComponentHTML = ReactDOMServer.renderToString(<Editor presentation={presentation} id={String(index + 1)} />);
    htmlContent += slideComponentHTML;

    htmlContent += `</div>`;
  })

  htmlContent += '</body></html>';

  console.log(htmlContent)

  return htmlContent;
}