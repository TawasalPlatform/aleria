import { Presentation } from "@/types/common";
import Editor from "@/components/Editor";
import ReactDOMServer from 'react-dom/server';

export const generatePresentationHTML = (presentation: Presentation) => {
  let htmlContent = '<html lang="en"><body>';

  presentation.slides.forEach((slide, index) => {
    htmlContent += `<div style="page-break-after: always; display: flex; flex-direction: column; gap: 20px; height: 100%">`;
    htmlContent += `<h2>Slide ${index + 1}</h2>`;

    const slideComponentHTML = ReactDOMServer.renderToString(<Editor presentation={presentation} id={presentation.id} />);
    htmlContent += slideComponentHTML;

    htmlContent += `</div>`;
  })

  htmlContent += '</body></html>';

  console.log(htmlContent)

  return htmlContent;
}