"use client";

import {
  Cloud,
  Database,
  File,
  Folder,
  FolderOpen,
  Link,
  Table2,
} from "@/lib/icons";
import { StrippedDoc } from "@aleria/db";

function TriggerIcon({ runId }: { runId: string }) {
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

  return <File size={18} className="text-foreground shrink-0" />;
}

type Props = {
  kind: StrippedDoc["kind"];
  runId?: string | null;
  isOpen?: boolean;
};

export function Icon({ runId, kind, isOpen }: Props) {
  if (kind === "folder") {
    if (isOpen)
      return <FolderOpen stroke="#0f0" size={18} className="shrink-0" />;

    return <Folder stroke="#0f0" size={18} className="shrink-0" />;
  }

  if (kind === "url") {
    return <Link size={18} className="text-primary shrink-0" />;
  }

  if (kind === "sqltable") {
    return <Table2 size={18} className="text-primary shrink-0" />;
  }

  if (kind === "sqlconnection") {
    return <Database size={18} className="text-primary shrink-0" />;
  }

  if (runId) {
    return <TriggerIcon runId={runId} />;
  }

  if (kind === "file" && !runId) {
    return <File size={18} className="text-foreground shrink-0" />;
  }

  return <Cloud size={18} className="shrink-0 animate-pulse text-blue-500" />;
}
