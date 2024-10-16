import bg from "@/public/aleria.svg";
import { Slot } from "@radix-ui/react-slot";
import Image from "next/image";
import { ReactNode } from "react";

const hintsContent = [
  {
    title: "what is aleria v8",
    description: "and why aleria is executive level ai",
  },
  // {
  //   title: "search online",
  //   description: "for news from uae",
  // },
  // { title: "retrieve from my docs", description: "info about deal price" },
  // {
  //   title: "list all my employees",
  //   description: "and filter who have visa expiring",
  // },
];

export const Hints = ({
  textareaRef,
  hints,
  preview,
}: {
  preview?: ReactNode;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  hints?: { title: string; description: string }[];
}) => {
  return (
    <div className="m-auto">
      <Slot className="animate-fadeIn">
        {preview || (
          <Image
            src={bg}
            className="mx-auto mb-8 select-none bg-center bg-no-repeat"
            width={200}
            height={200}
            alt="bg"
          />
        )}
      </Slot>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-1 md:gap-4">
        {hints?.map((hint, index) => (
          <button
            key={index}
            className="hover:text-primary duration-400 animate-fadeIn transform cursor-pointer rounded-lg p-3 text-center opacity-0 transition md:p-4"
            onClick={() => {
              if (textareaRef.current) {
                textareaRef.current.value = `${hint.title} ${hint.description}`;
                textareaRef.current.focus();
              }
            }}
          >
            <h3>{hint.title}</h3>
            <p className="text-foreground text-sm font-light opacity-50">
              {hint.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
