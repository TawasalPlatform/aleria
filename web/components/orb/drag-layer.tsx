"use client";

import type { FC } from "react";
import type { XYCoord } from "react-dnd";
import { useDragLayer } from "react-dnd";

function getItemStyles(
  initialOffset: XYCoord | null,
  currentOffset: XYCoord | null,
) {
  if (!initialOffset || !currentOffset) {
    return {
      display: "none",
    };
  }

  let { x, y } = currentOffset;

  x -= initialOffset.x;
  y -= initialOffset.y;
  // [x, y] = snapToGrid(x, y);
  x += initialOffset.x;
  y += initialOffset.y;

  const transform = `translate(${x}px, ${y}px)`;
  return {
    transform,
    WebkitTransform: transform,
  };
}

export const DragLayer: FC = (props) => {
  const { isDragging, item, initialOffset, currentOffset } = useDragLayer(
    (monitor) => ({
      item: monitor.getItem(),
      itemType: monitor.getItemType(),
      initialOffset: monitor.getInitialSourceClientOffset(),
      currentOffset: monitor.getSourceClientOffset(),
      isDragging: monitor.isDragging(),
    }),
  );

  if (!isDragging) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-50 h-full w-full">
      <div style={getItemStyles(initialOffset, currentOffset)}>
        <div className="bg-primary/10 h-10 w-10 rounded-full" />
      </div>
    </div>
  );
};
