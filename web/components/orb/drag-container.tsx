"use client";
import type { FC } from "react";
import { useState } from "react";
import { useDrop } from "react-dnd";
import { Draggable } from "./draggable";

export const Container: FC = () => {
  const [position, setPosition] = useState({
    top: 50,
    left: 80,
  });

  const [, drop] = useDrop(() => ({
    accept: "orb",
    drop(
      item: {
        id: string;
        type: string;
        left: number;
        top: number;
      },
      monitor,
    ) {
      const delta = monitor.getDifferenceFromInitialOffset() as {
        x: number;
        y: number;
      };

      const left = Math.round(item.left + delta.x);
      const top = Math.round(item.top + delta.y);

      setPosition({ left, top });
    },
  }));

  return (
    <div
      ref={drop as any}
      className="border-primary fixed left-0 top-0 h-screen w-full"
    >
      <Draggable id="1" top={position.top} left={position.left} />
    </div>
  );
};
