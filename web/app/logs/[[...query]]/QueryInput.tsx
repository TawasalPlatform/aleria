"use client";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import { isReservedLogKey, parseLogQuery } from "@/app/logs/utils/utils";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function LogsQueryInput() {
  const query = useLogQuery();
  const [value, setValue] = useState(
    Object.entries(query.current)
      .filter(([key]) => !isReservedLogKey(key))
      .map(([key, value]) => `${key}:${value}`)
      .join(" "),
  );

  const revalidateQuery = () => {
    query.replaceMany(parseLogQuery(value.split(" ")), true);
  };

  return (
    <Input
      key="logs-query-input"
      className="w-full h-9"
      value={value}
      onChange={(e) => {
        const query = e.target.value;
        setValue(query);
      }}
      placeholder="Enter query or cmd+k to clear"
      onBlur={revalidateQuery}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          revalidateQuery();
        }
      }}
    />
  );
}
