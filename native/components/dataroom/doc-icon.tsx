"use client";

import {
  Cloud,
  Database,
  File,
  Folder,
  FolderOpen,
  Link,
  Table2,
} from "lucide-react-native";

import { Colors } from "@/constants/Colors";
import { StrippedDoc } from "@aleria/db";
import { useColorScheme } from "react-native";

function TriggerIcon({ runId }: { runId: string }) {
  const colorScheme = useColorScheme();
  //   const { isError, data } = useRunDetails(runId);

  //   if (isError) {
  //     return <CloudOff size={18} className="shrink-0 text-red-500" />;
  //   }

  //   if (data?.status) {
  //     if (errors.includes(data?.status)) {
  //       return <CloudOff size={18} className="shrink-0 text-red-500" />;
  //     }
  //     if (data?.status === "SUCCESS") {
  //       return <File size={18} className="shrink-0" />;
  //     }
  //     return <Cloud size={18} className="shrink-0 animate-pulse text-blue-500" />;
  //   }

  return (
    <File
      stroke={Colors[colorScheme ?? "dark"].text}
      size={18}
      className="shrink-0"
    />
  );
}

type Props = {
  kind: StrippedDoc["kind"];
  runId?: string | null;
  isOpen?: boolean;
};

export function Icon({ runId, kind, isOpen }: Props) {
  const colorScheme = useColorScheme();
  if (kind === "folder") {
    if (isOpen)
      return <FolderOpen stroke="#0f0" size={18} className="shrink-0" />;

    return <Folder stroke="#0f0" size={18} className="shrink-0" />;
  }

  if (kind === "url") {
    return (
      <Link
        stroke={Colors[colorScheme ?? "dark"].text}
        size={18}
        className="shrink-0"
      />
    );
  }

  if (kind === "sqltable") {
    return (
      <Table2
        stroke={Colors[colorScheme ?? "dark"].text}
        size={18}
        className="shrink-0"
      />
    );
  }

  if (kind === "sqlconnection") {
    return (
      <Database
        stroke={Colors[colorScheme ?? "dark"].text}
        size={18}
        className="shrink-0"
      />
    );
  }

  if (runId) {
    return <TriggerIcon runId={runId} />;
  }

  if (kind === "file" && !runId) {
    return (
      <File
        size={18}
        stroke={Colors[colorScheme ?? "dark"].text}
        className="shrink-0"
      />
    );
  }

  return (
    <Cloud
      size={18}
      stroke={Colors[colorScheme ?? "dark"].text}
      className="shrink-0 animate-pulse text-blue-500"
    />
  );
}
