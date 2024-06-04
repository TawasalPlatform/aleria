import { PropsWithChildren } from "react";

export function Dropzone({ children }: PropsWithChildren) {
  return (
    <div className="bg-card/90 absolute top-0 bottom-0 left-0 right-0 z-[9999]">
      <div className="border-4 border-dashed border-border/50 dark:border-border/30 rounded-2xl m-8 h-[calc(100%-4rem)] flex">
        <h1 className="text-3xl font-semibold text-center m-auto">
          {children}
        </h1>
      </div>
    </div>
  );
}
