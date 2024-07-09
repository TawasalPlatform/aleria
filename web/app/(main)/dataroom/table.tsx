"use client";

import { AgGridReact } from "ag-grid-react";

import "ag-grid-enterprise";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

import { format, formatDistance } from "date-fns";
import { FileIcon, FolderIcon } from "lucide-react";
import { BucketItemWithMetadata } from "minio";

import { LicenseManager } from "ag-grid-enterprise";

import { formatFileSize } from "@/lib/utils";

LicenseManager.setLicenseKey(
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b",
);

export function FileTable({ files }: { files: BucketItemWithMetadata[] }) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);

  const pathname = usePathname();
  const { replace } = useRouter();

  const getFiles = () => {
    const search = params.get("search")?.toLowerCase();

    if (search) {
      return files.filter(({ name }) => name?.toLowerCase()?.includes(search));
    } else {
      return files;
    }
  };

  const handleClickFolder = (path: string) => {
    if (path) {
      const pathArr = path.split("/");
      pathArr.shift();
      params.set("path", pathArr.join("/"));
    } else {
      params.delete("path");
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const getContextMenuItems = useCallback(() => {
    return [
      "copy",
      {
        name: "Delete",
        action: () => {
          console.log("File deleted");
        },
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#808080" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>',
      },
    ];
  }, []);

  return (
    <AgGridReact
      className="ag-theme-custom"
      rowData={getFiles()}
      rowSelection="multiple"
      rowMultiSelectWithClick
      enableRangeSelection
      getContextMenuItems={getContextMenuItems}
      enableRangeHandle
      reactiveCustomComponents
      autoSizeStrategy={{
        type: "fitGridWidth",
        defaultMinWidth: 100,
      }}
      autoGroupColumnDef={{ filter: "agGroupColumnFilter" }}
      columnDefs={[
        {
          headerName: "Name",
          field: "name",
          sortable: true,
          filter: "agMultiColumnFilter",
          filterParams: {
            applyMiniFilterWhileTyping: true,
          },
          onCellClicked: (e) => {
            if (e.data?.prefix) {
              handleClickFolder(e.data?.prefix);
            }
          },
          cellRenderer: ({
            value,
            data,
          }: {
            value: string;
            data: BucketItemWithMetadata;
          }) => {
            const name =
              value?.split("/").pop() || data.prefix?.split("/").slice(-2)[0];
            return (
              <div
                title={value}
                className="text-card-foreground line-clamp-1 flex h-full cursor-pointer items-center gap-2"
              >
                {data.prefix && (
                  <FolderIcon
                    size={16}
                    className="text-muted-foreground/50 fill-muted-foreground shrink-0"
                  />
                )}
                {data.name && (
                  <FileIcon
                    size={16}
                    className="text-muted-foreground/50 shrink-0"
                  />
                )}
                <span className="text-left">{name}</span>
              </div>
            );
          },
        },

        {
          headerName: "Last modified",
          field: "lastModified",
          sortable: true,
          filter: "agMultiColumnFilter",
          filterParams: {
            applyMiniFilterWhileTyping: true,
          },
          cellRenderer: ({ value }: { value?: Date }) => {
            return (
              value && (
                <span
                  title={format(value, "yyyy-MM-dd HH:mm:ss")}
                  className="text-muted-foreground"
                >
                  {formatDistance(value, Date.now(), {
                    addSuffix: true,
                  })}
                </span>
              )
            );
          },
        },

        {
          headerName: "Size",
          field: "size",
          sortable: true,
          cellRenderer: ({ value }: { value: number }) => {
            return (
              value > 0 && (
                <span className="text-muted-foreground">
                  {formatFileSize(value, true)}
                </span>
              )
            );
          },
        },
      ]}
    />
  );
}
