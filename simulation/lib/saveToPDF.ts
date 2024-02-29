"use client";

import "jspdf-autotable";
import { generatePresentationHTML } from "@/lib/generatePresentationHTML";
import { Presentation } from "@/types/common";
// @ts-ignore
import * as html2pdf from "html2pdf.js";

export const savePresentationToPDF = (
  presentation: Presentation,
  slide_id: string,
) => {
  const presentationHTML = generatePresentationHTML(presentation, slide_id);
  const options = {
    html2canvas: { scale: 2, useCORS: true },
    image: { type: "jpeg", quality: 0.9 },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    filename: `${presentation.title}.pdf`,
  };
  html2pdf().set(options).from(presentationHTML).save();
};
