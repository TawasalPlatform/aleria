"use client";

import { useEffect } from "react";
import useLogQuery from "./useLogQuery";

export default function LogsCleanup() {
  const query = useLogQuery();

  useEffect(() => {
    // cmd+K to clean
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === "k") {
        console.log("cmd+K pressed");
        query.replaceMany({
          from: new Date().toISOString(),
          till: undefined,
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
