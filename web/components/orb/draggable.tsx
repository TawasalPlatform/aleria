import { Orb } from "@/components/orb";
import type { CSSProperties, FC } from "react";
import { memo, useEffect } from "react";
import type { DragSourceMonitor } from "react-dnd";
import { useDrag } from "react-dnd";
import { getEmptyImage } from "react-dnd-html5-backend";

function getStyles(
  left: number,
  top: number,
  isDragging: boolean,
): CSSProperties {
  return {
    position: "absolute",
    top: top,
    left: left,
    opacity: isDragging ? 0 : 1,
    height: isDragging ? 0 : "",
  };
}

export interface DraggableProps {
  id: string;
  left: number;
  top: number;
}

export const Draggable: FC<DraggableProps> = memo(function Draggable(props) {
  const { id, left, top } = props;
  const [{ isDragging }, drag, preview] = useDrag(
    () => ({
      type: "orb",
      item: { id, left, top },
      collect: (monitor: DragSourceMonitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [id, left, top],
  );

  useEffect(() => {
    preview(getEmptyImage(), { captureDraggingState: true });
  }, []);

  return (
    <div
      ref={drag as any}
      className="z-50 h-10 w-10"
      draggable
      style={getStyles(left, top, isDragging)}
    >
      <Orb isDragging={isDragging} />
    </div>
  );
});
