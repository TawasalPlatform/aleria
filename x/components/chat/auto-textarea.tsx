"use client";

import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import React, { forwardRef } from "react";

export interface AutoTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  rowLimit?: number;
}

export const AutoTextarea = forwardRef<HTMLTextAreaElement, AutoTextareaProps>(
  ({ className, rowLimit, onChange, ...props }, ref) => {
    // Function to adjust the height of the textarea based on its content
    const adjustHeight = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const textarea = event.target;

      if (!textarea) return;

      textarea.style.height = "auto"; // Reset height to auto to accurately measure scrollHeight
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = (rowLimit || 7) * 24; // Assuming each row is approximately 24px high

      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    };

    // Merge internal and external onChange handlers
    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      adjustHeight(event); // Call internal handler to adjust height
      if (onChange) {
        onChange(event); // Call external handler if provided
      }
    };

    return (
      <Textarea
        ref={ref} // Forward the ref to the internal Textarea component
        onChange={handleChange} // Use merged handler
        className={cn(
          "border-border focus-visible:border-primary min-h-[48px] resize-none items-center overflow-y-auto border-none py-[0.7rem] text-xs focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0",
          className,
        )}
        style={{ resize: "none" }} // Disable manual resizing
        {...props}
      />
    );
  },
);

AutoTextarea.displayName = "AutoTextarea";
