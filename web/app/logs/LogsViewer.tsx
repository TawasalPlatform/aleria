"use client";

import { Loader2, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RefObject, useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { getLogs } from "@/app/actions";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
);

export function LogsViewer({ logs }: { logs: any[] }) {
  const [realtimeLogs, setLogs] = useState(logs);

  const handleFetchLogs = async (payload: any) => {
    setLogs((logs) => [...logs, payload.new]);
  };

  useEffect(() => {
    const channel = supabase
      .channel("logs")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "logs" },
        handleFetchLogs,
      )
      .subscribe();
    return () => {
      channel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // cmd+K to clean
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === "k") {
        setLogs([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="flex flex-col gap-5 p-10 max-h-[100vh] overflow-hidden">
      <div className="flex gap-5 w-1/8">
        <Button variant="outline">
          <Link href={"/"} className="flex gap-2 items-center">
            <ChevronLeft size={16} />
            Back
          </Link>
        </Button>
        CMD+K to clean
      </div>
      <div className="max-h-[100vh] overflow-scroll">
        {realtimeLogs.length ? (
          <table className="border border-input">
            <thead>
              <tr className="border border-input">
                <th className="border border-input">timestamp</th>
                <th className="border border-input">domain</th>
                <th className="border border-input">user</th>
                <th className="border border-input">message</th>
              </tr>
            </thead>
            <tbody>
              {realtimeLogs?.map((log, index) => (
                <tr key={log.id} className="border border-input">
                  <td className="border border-input align-text-top">
                    {log.timestamp}
                  </td>
                  <td className="border border-input align-text-top">
                    {log.domain}
                  </td>
                  <td className="border border-input align-text-top">
                    {log.user_id}
                  </td>
                  <td className="border border-input">
                    {log.message
                      .split("\n")
                      .map((chunk: string, index: number) => (
                        <div key={index}>{chunk}</div>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex gap-2">
            <Loader2 className="animate-spin" /> Waiting for logs...
          </div>
        )}
      </div>
    </div>
  );
}
