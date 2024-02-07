import React, { useContext } from "react";
import { PopupContext } from "@/components/Editor/index";

export const EscapeKeyListener = () => {
  // catch escape key and clear selection
  const { setSelected } = useContext(PopupContext);
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(undefined);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);
  return null;
};
