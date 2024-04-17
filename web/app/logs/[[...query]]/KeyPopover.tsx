"use client";
import { useLogQuery } from "@/app/logs/utils/useLogQuery";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { ReactNode } from "react";

export const KeyPopover = (props: {
  children: ReactNode;
  columnKey: string;
  value?: string;
}) => {
  const query = useLogQuery();
  return (
    <Menubar styleless>
      <MenubarMenu>
        <MenubarTrigger styleless className="text-nowrap" asChild>
          {props.children}
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem
            onClick={() => {
              query.addColumn(props.columnKey);
            }}
          >
            Add <pre className={badgeStyle}>{props.columnKey}</pre> to columns
          </MenubarItem>

          {props.value && (
            <MenubarItem
              onClick={() => {
                query.replace(props.columnKey, props.value);
              }}
            >
              Search by <pre className={badgeStyle}>{props.columnKey}</pre>:
              <pre className={badgeStyle}>
                {props.value.substring(0, 10)}
                {props.value.length > 10 && "..."}
              </pre>
            </MenubarItem>
          )}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

const badgeStyle =
  "inline-block bg-muted border border-t border-b px-2 mx-2 rounded-sm";
