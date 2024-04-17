"use client";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import { ReactNode } from "react";

const NewListener = (props: { children: ReactNode }) => {
  const logs = useLogQuery();
  return (
    <div
      onClick={() => {
        logs.replace("realtime", `${Number(logs.current.realtime ?? 0) + 1}`);
      }}
      className="w-screen text-center cursor-pointer sticky left-0 right-0 py-2"
    >
      {props.children}
    </div>
  );
};

export default NewListener;
