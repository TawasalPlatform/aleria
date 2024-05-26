"use client";

import { ItemTypes } from "@/components/chat";
import { Dropzone } from "@/components/ui/dropzone";
import { cn } from "@/lib/utils";
import { LegacyRef, PropsWithChildren } from "react";
import { useDrop } from "react-dnd";

export default function Canvas({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  const [{ canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.widget,
    drop: () => ({ name: "Canvas" }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  return (
    <div
      className={cn("h-full pb-32", className)}
      ref={drop as unknown as LegacyRef<HTMLDivElement>}
    >
      {canDrop && <Dropzone>Drop widget to Dashboard</Dropzone>}
      {children}
    </div>
  );
}
