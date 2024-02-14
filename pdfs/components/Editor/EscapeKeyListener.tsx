import { useContext } from "react";
import { PopupContext } from "@/components/Editor/index";
import { useKeyListener } from "@/components/Editor/hooks";

export const EscapeKeyListener = () => {
  // catch escape key and clear selection
  const { setSelected } = useContext(PopupContext);
  useKeyListener("Escape", () => {
    setSelected(undefined);
  });
  return null;
};
