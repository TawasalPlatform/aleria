"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Log } from "@/types/common";
import {
  Cell,
  ColumnDef,
  Header,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { CSSProperties, ReactNode, useState } from "react";

// needed for table body level scope DnD setup
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";

// needed for row & cell level scope DnD setup
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

type TableType = ReturnType<typeof useReactTable<Log>>;
const StickyDraggableResizableHead = (props: {
  children: ReactNode;
  header: Header<Log, unknown>;
  table: TableType;
}) => {
  const { attributes, isDragging, listeners, setNodeRef, transform } =
    useSortable({
      id: props.header.column.id,
    });

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    // position: "relative",
    transform: CSS.Translate.toString(transform), // translate instead of transform to avoid squishing
    transition: "width transform 0.2s ease-in-out",
    whiteSpace: "nowrap",
    width: props.header.column.getSize(),
  };
  return (
    <TableHead
      className={cn(
        "sticky top-0 z-10 bg-background p-0",
        isDragging ? "z-20" : "z-10",
      )}
      ref={setNodeRef}
      style={style}
    >
      <div className="border-t border-b p-4 pr-6">{props.children}</div>
      <button
        className={cn(
          "absolute right-0 top-0 bottom-0 p-1",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <ResizeHandle header={props.header} />
    </TableHead>
  );
};

const getLevelBG = (level: string) => {
  switch (level) {
    case "error":
      return "bg-red-100/50 hover:bg-red-100/75";
    case "critical":
    case "warning":
    case "warn":
      return "bg-orange-100/50 hover:bg-orange-100/75";
    case "info":
    case "debug":
    default:
      return "";
  }
};

const StickyDraggableCell = ({ cell }: { cell: Cell<Log, Log> }) => {
  const { isDragging, setNodeRef, transform } = useSortable({
    id: cell.column.id,
  });

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: "relative",
    transform: CSS.Translate.toString(transform), // translate instead of transform to avoid squishing
    transition: "width transform 0.2s ease-in-out",
    width: cell.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  };
  return (
    <TableCell
      className={cn(
        "align-top px-2 py-1",
        getLevelBG(cell.row.original.extra?.level),
      )}
      style={style}
      ref={setNodeRef}
    >
      <div className="h-full sticky top-16 text-xs">
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </div>
    </TableCell>
  );
};

const ResizeableAndDraggableTable = (props: {
  children?: ReactNode;
  className: string;
  columns: ColumnDef<Log>[];
  data: Log[];
  header?: ReactNode;
  footer?: ReactNode;
  empty?: ReactNode;
}) => {
  const [columnOrder, setColumnOrder] = useState<string[]>(() =>
    props.columns.map((c) => c.id!),
  );
  const table = useReactTable({
    columnResizeMode: "onChange",
    columns: props.columns,
    data: props.data,
    state: {
      columnOrder,
    },
    getCoreRowModel: getCoreRowModel(),
    defaultColumn: {
      size: 150,
      minSize: 50,
      maxSize: 600,
    },
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setColumnOrder((columnOrder) => {
        const oldIndex = columnOrder.indexOf(active.id as string);
        const newIndex = columnOrder.indexOf(over.id as string);
        return arrayMove(columnOrder, oldIndex, newIndex); //this is just a splice util
      });
    }
  }
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );
  return (
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <Table
        className={cn("", props.className)}
        {...{
          style: {
            width: table.getCenterTotalSize(),
          },
        }}
      >
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="border-none">
              <SortableContext
                items={columnOrder}
                strategy={horizontalListSortingStrategy}
              >
                {headerGroup.headers.map((header) => (
                  <StickyDraggableResizableHead
                    key={header.id}
                    header={header}
                    table={table}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.id,
                          header.getContext(),
                        )}
                  </StickyDraggableResizableHead>
                ))}
              </SortableContext>
            </TableRow>
          ))}
        </TableHeader>

        <TableBody className="relative">
          {props.header}
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <SortableContext
                  key={cell.id}
                  items={columnOrder}
                  strategy={horizontalListSortingStrategy}
                >
                  <StickyDraggableCell key={cell.id} cell={cell} />
                </SortableContext>
              ))}
            </TableRow>
          ))}
          {props.footer}
        </TableBody>
      </Table>
    </DndContext>
  );
};
export default ResizeableAndDraggableTable;

const ResizeHandle = ({ header }: { header: Header<Log, unknown> }) => {
  return (
    <div
      {...{
        onDoubleClick: () => header.column.resetSize(),
        onMouseDown: header.getResizeHandler(),
        onTouchStart: header.getResizeHandler(),
        className: `absolute top-0 h-full right-0 select-none cursor-col-resize
        w-px hover:w-1
        bg-border hover:bg-foreground/25
        ${header.column.getIsResizing() ? "bg-foreground/50 w-1" : ""}`,
      }}
    />
  );
};
