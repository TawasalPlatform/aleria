import { ContentNode } from "@/components/Editor/types";

export const defaultSlide: ContentNode = {
  id: "root",
  content: {
    direction: "col",
    children: [
      {
        size: 1,
        node: {
          id: "title-1",
          content: {
            type: "text",
            value: "Slide Header",
          },
        },
      },
      {
        size: 1,
        node: {
          id: "block-1",
          content: {
            direction: "row",
            children: [
              {
                size: 1,
                node: {
                  id: "content-1",
                  content: {
                    type: "text",
                    value: "Some Content",
                  },
                },
              },
              {
                size: 1,
                node: {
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
        node: {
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