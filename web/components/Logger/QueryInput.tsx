"use client";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import useLogQuery, {
  isReservedLogKey,
  parseLogQuery,
} from "./effects/useLogQuery";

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
      key={"logs-query-input"}
      className="w-full"
      value={value}
      onChange={(e) => {
        const query = e.target.value;
        setValue(query);
      }}
      onBlur={revalidateQuery}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          revalidateQuery();
        }
      }}
    />
  );
}
