"use client";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LogsTimePicker() {
  const query = useLogQuery();

  return (
    query.current.from && (
      <div className="flex gap-1">
        <Input className="w-72" value={`from:${query.current.from}`} disabled />
        <Button
          onClick={() => {
            query.replace("from", undefined);
          }}
        >
          Clean time
        </Button>
      </div>
    )
  );
}
