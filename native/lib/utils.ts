import { clsx, type ClassValue } from "clsx";
import * as Clipboard from "expo-clipboard";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const copyToClipboard = async (text: string) => {
  try {
    await Clipboard.setStringAsync(text);
  } catch (error) {
    console.error("Failed to copy text: ", error);
  }
};
