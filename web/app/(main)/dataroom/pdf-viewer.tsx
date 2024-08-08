"use client";

import { Document, Page, Thumbnail, pdfjs } from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useState } from "react";
import { RenderMode } from "react-pdf/dist/cjs/shared/types";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker",
  import.meta.url,
).toString();

const options = {
  cMapUrl: "/cmaps/",
  standardFontDataUrl: "/standard_fonts/",
};

export const PdfViewer = ({
  file,
  chatId,
}: {
  file: number[];
  chatId: string;
}) => {
  const fileArr = new Uint8Array(file);

  const [fileForProps] = useState({ data: fileArr });
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>();
  const [pageScale, setScale] = useState<number>(1.3);

  const onDocumentLoadProgress = useCallback(
    (progressData: { loaded: number; total: number }) => {
      console.log(
        "Loading a document",
        progressData.total
          ? progressData.loaded / progressData.total
          : "(unknown progress)",
      );
    },
    [],
  );

  const onDocumentLoadSuccess = useCallback((document: PDFDocumentProxy) => {
    const { numPages: nextNumPages } = document;
    setNumPages(nextNumPages);
    setPageNumber(1);
  }, []);

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error(error);
  }, []);

  const onItemClick = useCallback((args: { pageNumber: number }) => {
    const { pageNumber: nextPageNumber } = args;
    setPageNumber(nextPageNumber);
  }, []);

  const changePage = useCallback(
    (offset: number) =>
      setPageNumber((prevPageNumber) => (prevPageNumber || 1) + offset),
    [],
  );

  const previousPage = useCallback(() => changePage(-1), [changePage]);

  const nextPage = useCallback(() => changePage(1), [changePage]);

  const documentProps = {
    file: fileForProps as any,
    options,
  };

  const pageProps = {
    renderAnnotationLayer: true,
    renderForms: true,
    renderMode: "canvas" as RenderMode,
    renderTextLayer: true,
    scale: pageScale,
  };

  return (
    <Document
      {...documentProps}
      className="flex w-full flex-col pt-12"
      onItemClick={onItemClick}
      onLoadError={onDocumentLoadError}
      onLoadProgress={onDocumentLoadProgress}
      onLoadSuccess={onDocumentLoadSuccess}
      onSourceError={onDocumentLoadError}
    >
      <ScrollArea>
        <div className="mt-3 flex justify-center gap-4">
          {Array.from(new Array(numPages), (el, index) => (
            <Thumbnail
              key={index}
              pageNumber={index + 1}
              width={70}
              height={105}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="hidden" />
      </ScrollArea>
      <div className="mb-3 flex max-w-full items-center gap-2 self-center">
        <div className="flex items-center">
          <button
            disabled={(pageNumber || 0) <= 1}
            onClick={previousPage}
            type="button"
          >
            <ChevronLeft size={20} />
          </button>
          <span>{`Page ${pageNumber || (numPages ? 1 : "--")} of ${numPages || "--"}`}</span>
          <button
            disabled={(pageNumber || 0) >= (numPages || 0)}
            onClick={nextPage}
            type="button"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="bg-background scrollbar-hide border-muted/50 flex max-h-screen min-h-screen max-w-full flex-col items-center overflow-hidden border">
        <Page
          {...pageProps}
          pageNumber={pageNumber || 1}
          className="max-h-screen min-h-screen"
        />
      </div>
    </Document>
  );
};
