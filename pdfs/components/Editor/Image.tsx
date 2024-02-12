import { ContentNode, ElementType } from "@/components/Editor/types";
import React, { useEffect, useState } from "react";

export const isImage = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "image";

export const Image = (props: { node: ContentNode<ElementType> }) => {
  const [base64Image, setBase64Image] = useState<string | null>(null);

  useEffect(() => {
    const getImageAsBase64 = async () => {
      try {
        const response = await fetch(props.node?.content?.value ?? "", {
          mode: "no-cors",
        });
        const blob = await response.blob();
        const newBlob = new Blob([blob], { type: "image/png" });
        const reader = new FileReader();
        reader.readAsDataURL(newBlob);
        reader.onload = () => {
          const base64data = reader.result as string;
          setBase64Image(base64data);
        };
        reader.onerror = () => {
          throw new Error("Ошибка при чтении данных изображения");
        };
      } catch (error: any) {
        console.error(error.message);
      }
    };

    getImageAsBase64();
  }, [props.node?.content?.value]);

  return (
    <img className="m-2" src={props.node?.content?.value} alt="image"></img>
  );
};

export const isVideo = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content?.type === "video";

export const Video = (props: { node: ContentNode<ElementType> }) => {
  return (
    <video className="m-2" autoPlay loop controls>
      <source src={props.node?.content?.value} type="video/mp4" />
    </video>
  );
};
