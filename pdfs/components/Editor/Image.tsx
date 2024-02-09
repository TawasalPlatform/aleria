import { ContentNode, ElementType } from "@/components/Editor/types";
import React, { useEffect, useState } from "react";

export const isImage = (
  node: ContentNode<any>,
): node is ContentNode<ElementType> => node.content.type === "image";

export const Image = (props: { node: ContentNode<ElementType> }) => {
  const [base64Image, setBase64Image] = useState<string | null>(null);

  useEffect(() => {
    const getImageAsBase64 = async () => {
      try {
        const response = await fetch(props.node.content.value, {
          mode: "no-cors"
        });
        const blob = await response.blob();
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          console.log('base64: ', base64data)
          if (base64data && base64data.startsWith('data:image')) {
            setBase64Image(base64data);
          } else {
            console.error('Ошибка при преобразовании изображения в base64: некорректный формат данных');
          }
        };
      } catch (error) {
        console.error('Ошибка при загрузке изображения:', error);
      }
    };

    getImageAsBase64();

  }, [props.node.content.value]);

  return base64Image ? (
    <img className="m-2" src={base64Image} alt="image"></img>
  ) : null;
};
