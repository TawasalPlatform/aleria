// "use client";
//
// import { pdfjs } from "react-pdf";
// import { Document, Page } from "react-pdf";
// import { useResizeObserver } from "@wojtekmaj/react-hooks";
//
// import "react-pdf/dist/Page/AnnotationLayer.css";
// import "react-pdf/dist/Page/TextLayer.css";
//
// import _ from "lodash";
// import { Agent, ChatMessage } from "@/types/common";
// import { useCallback, useEffect, useState } from "react";
// import { getJsons } from "@/lib/extractJsonFields";
//
// pdfjs.GlobalWorkerOptions.workerSrc = new URL(
//   "pdfjs-dist/build/pdf.worker.min.js",
//   import.meta.url,
// ).toString();
//
// const resizeObserverOptions = {};
// const maxWidth = 800;
//
// export const PdfViewer = ({
//   agent,
//   messages,
// }: {
//   agent: Agent;
//   messages: ChatMessage[];
// }) => {
//   const [containerRef] = useState<HTMLElement | null>(null);
//   const [containerWidth, setContainerWidth] = useState<number>();
//
//   const [, setPdfs] = useState();
//
//   const onResize = useCallback<ResizeObserverCallback>((entries) => {
//     const [entry] = entries;
//
//     if (entry) {
//       setContainerWidth(entry.contentRect.width);
//     }
//   }, []);
//
//   useResizeObserver(containerRef, resizeObserverOptions, onResize);
//
//   const pageWidth = containerWidth
//     ? Math.min(containerWidth, maxWidth)
//     : maxWidth;
//
//   const docIdsToFilenames = _.keyBy(agent.knowledge, "doc_id");
//
//   console.log(docIdsToFilenames);
//
//   // useEffect(() => {
//   //   messages.map((role, content) => {
//   //     const jsonFields = getJsons(String(content));
//   //     jsonFields?.forEach((fn: any) => {
//   //       if (fn.name === "retrieve_result") {
//   //         setPdfs(fn.name);
//   //       }
//   //     });
//   //   })
//   // }, [messages])
//
//   return (
//     <Document file="/JCDecaux for Tawasal - Dubai International Airport.pdf">
//       <Page pageNumber={1} width={pageWidth} />
//       <hr className="my-2" />
//       <Page pageNumber={2} width={pageWidth} />
//       <hr className="my-2" />
//       <Page pageNumber={3} width={pageWidth} />
//       <hr className="my-2" />
//       <Page pageNumber={4} width={pageWidth} />
//       <hr className="my-2" />
//       <Page pageNumber={5} width={pageWidth} />
//     </Document>
//   );
// };
