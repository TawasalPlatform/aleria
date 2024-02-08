import 'jspdf-autotable';
import { generatePresentationHTML } from "@/lib/generatePresentationHTML";
import { Presentation } from "@/types/common";
const html2pdf = require('html2pdf.js');

export const savePresentationToPDF = (presentation: Presentation, slide_id: string) => {
  const presentationHTML = generatePresentationHTML(presentation, slide_id);
  html2pdf().from(presentationHTML).save();
}