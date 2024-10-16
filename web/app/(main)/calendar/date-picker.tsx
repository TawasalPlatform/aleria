"use client";

import * as React from "react";

import { Calendar } from "@/components/ui/calendar";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { DayPickerSingleProps } from "react-day-picker";

export function DatePicker({
  children,
  selected,
  onSelect,
  ...props
}: React.PropsWithChildren<DayPickerSingleProps>) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          selected={selected}
          onSelect={onSelect}
          initialFocus
          {...props}
        />
      </PopoverContent>
    </Popover>
  );
}
