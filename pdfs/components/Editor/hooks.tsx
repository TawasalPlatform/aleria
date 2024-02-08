import { useEffect } from "react";

export const useCMDListener = (key: string, callback: () => void) => {
  useEffect(() => {
    const handleCMD_K = (e: KeyboardEvent) => {
      if (e.key === key && e.metaKey) {
        callback();
      }
    };
    document.addEventListener("keydown", handleCMD_K);
    return () => {
      document.removeEventListener("keydown", handleCMD_K);
    };
  }, [key, callback]);
};

export const useKeyListener = (key: string, callback: () => void) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === key) {
        callback();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [key, callback]);
};
