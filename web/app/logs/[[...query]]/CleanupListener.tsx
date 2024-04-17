"use client";

import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import { useEffect } from "react";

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
  }, [query]);

  return null;
}
