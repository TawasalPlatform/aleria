"use client";
import { extractColumns } from "@/app/logs/utils/columns";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { TrashIcon } from "lucide-react";
import { useMemo } from "react";

export default function LogsColumnsPicker() {
  const query = useLogQuery();
  const columns = useMemo(() => {
    return extractColumns(query.current.columns);
  }, [query]);

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger className="text-nowrap py-0 px-2">
          Columns {columns.length ?? "+"}
        </MenubarTrigger>
        <MenubarContent>
          {columns.length === 0 && (
            <MenubarItem disabled>No columns added</MenubarItem>
          )}
          {columns.map((column) => (
            <MenubarItem
              key={column}
              onClick={() => {
                query.removeColumn(column);
              }}
            >
              {column}
              <MenubarShortcut>
                <TrashIcon size={16} />
              </MenubarShortcut>
            </MenubarItem>
          ))}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
