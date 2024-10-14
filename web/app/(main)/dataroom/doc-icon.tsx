"use client";

import { useRunDetails } from "@trigger.dev/react";
import {
  Cloud,
  CloudOff,
  Database,
  File,
  Folder,
  FolderOpen,
  Link,
  Table2,
} from "lucide-react";

import { StrippedDoc } from "@aleria/db";

const errors = [
  "FAILURE",
  "CANCELED",
  "ABORTED",
  "UNRESOLVED_AUTH",
  "INVALID_PAYLOAD",
];

function TriggerIcon({ runId }: { runId: string }) {
  const { isError, data } = useRunDetails(runId);

  if (isError) {
    return <CloudOff size={16} className="shrink-0 text-red-500" />;
  }

  if (data?.status) {
    if (errors.includes(data?.status)) {
      return <CloudOff size={16} className="shrink-0 text-red-500" />;
    }
    if (data?.status === "SUCCESS") {
      return <File size={16} className="shrink-0" />;
    }
    return <Cloud size={16} className="shrink-0 animate-pulse text-blue-500" />;
  }

  return <File size={16} className="invisible shrink-0" />;
}

type Props = {
  runId: string | null;
  kind: StrippedDoc["kind"];
  summary: string | null;
  isOpen?: boolean;
};

export function Icon({ runId, kind, summary, isOpen }: Props) {
  if (kind === "folder") {
    if (isOpen)
      return <FolderOpen size={16} className="text-primary shrink-0" />;

    return <Folder size={16} className="text-primary shrink-0" />;
  }

  if (kind === "url") {
    return <Link size={16} className="shrink-0" />;
  }

  if (kind === "sqltable") {
    return <Table2 size={16} className="shrink-0" />;
  }

  if (kind === "sqlconnection") {
    return <Database size={16} className="shrink-0" />;
  }

  if (runId) {
    return <TriggerIcon runId={runId} />;
  }

  if (kind === "file" && !runId) {
    return <File size={16} className="shrink-0" />;
  }

  return <Cloud size={16} className="shrink-0 animate-pulse text-blue-500" />;
}
