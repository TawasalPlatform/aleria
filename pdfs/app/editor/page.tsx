"use client";

import dynamic from "next/dynamic";
import { ContentNode } from "@/components/Editor/types";

const Editor = dynamic(() => import("@/components/Editor"), { ssr: false });

export const generatedMock: ContentNode = {
  id: "root",
  content: {
    direction: "col",
    children: [
      {
        size: 1,
        content: {
          id: "title-1",
          content: {
            type: "text",
            value: "Slide Header",
          },
        },
      },
      {
        size: 1,
        content: {
          id: "block-1",
          content: {
            direction: "row",
            children: [
              {
                size: 1,
                content: {
                  id: "content-1",
                  content: {
                    type: "text",
                    value: "Some Content",
                  },
                },
              },
              {
                size: 1,
                content: {
                  id: "img-1",
                  content: {
                    type: "image",
                    value: "https://via.placeholder.com/150",
                  },
                },
              },
            ],
          },
        },
      },
      {
        size: 1,
        content: {
          id: "btn-1",
          content: {
            type: "text",
            value: "Click me",
          },
        },
      },
    ],
  },
};

export default async function EditorPage() {
  return (
    <div className="h-screen w-full">
      <Editor content={generatedMock} />
    </div>
  );
}
