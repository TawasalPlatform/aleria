"use client";

import { SubmitButton } from "@/components/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { revalidateFeed } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import useServerAction from "@/lib/useServerAction";
import { StrippedDoc } from "@aleria/db";
import {
  AllCommunityModule,
  ModuleRegistry,
  provideGlobalGridOptions,
} from "ag-grid-community";
import { AllEnterpriseModule, LicenseManager } from "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import { keyBy } from "lodash";
import { ChevronRight, Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parse } from "papaparse";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { convertCsvToTable } from "./actions";

// Register all community features
ModuleRegistry.registerModules([AllCommunityModule]);

// Mark all grids as using legacy themes
provideGlobalGridOptions({ theme: "legacy" });

// fixme, updated to v33 and this shit not working on app/layout level
// also check sql_query...
const licanseKey =
  "Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-060128}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Aleria}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{Aleria}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{Aleria}_need_to_be_licensed___{Aleria}_has_been_granted_a_Deployment_License_Add-on_for_{1}_Production_Environment___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{16_May_2025}____[v3]_[0102]_MTc0NzM1MDAwMDAwMA==8b92f4a8b5e225442dbbddbf26a8c76b";

LicenseManager.setLicenseKey(licanseKey);
ModuleRegistry.registerModules([AllEnterpriseModule]);
provideGlobalGridOptions({ theme: "legacy" });

interface CsvRow {
  [key: string]: string;
}

interface CsvMeta {
  cursor: number;
  fields: string[];
  aborted: boolean;
  delimiter: string;
  linebreak: string;
  truncated: boolean;
  renamedHeaders: string[] | null;
}

interface ParseResult {
  data: CsvRow[];
  meta: CsvMeta;
  errors?: string[];
}

interface ColumndDef {
  [key: string]: any;
}

type ColumnType = "text" | "numeric" | "boolean" | "date";

interface Column {
  [key: string]: ColumnType;
}

function SelectFieldType({
  field,
  value,
  columnTypes,
  setColumnsTypes,
}: {
  field: string;
  value: string;
  columnTypes: Column | undefined;
  setColumnsTypes: Dispatch<SetStateAction<Column | undefined>>;
}) {
  return (
    <Select
      key={field}
      value={value}
      onValueChange={(value: string) =>
        setColumnsTypes({
          ...columnTypes,
          [field]: value,
        } as Column)
      }
    >
      <SelectTrigger className="text-muted-foreground hover:text-primary min-w-40 border-0 bg-transparent px-0 font-medium focus:ring-0">
        <SelectValue
          placeholder={`${field} type`}
          className="border-0 bg-transparent px-0"
        />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="numeric">numeric</SelectItem>
        <SelectItem value="text">text</SelectItem>
        <SelectItem value="date">date</SelectItem>
        <SelectItem value="boolean">boolean</SelectItem>
      </SelectContent>
    </Select>
  );
}

export default function Table({ doc }: { doc: StrippedDoc }) {
  const [csv, setCsv] = useState<undefined | string>(undefined);
  const [transform, isLoading] = useServerAction(convertCsvToTable);
  const [parsed, setParsed] = useState<ParseResult>();

  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();
  const { replace } = useRouter();

  const [columnDefs, setColumnDefs] = useState<ColumndDef>({});
  const [columnTypes, setColumnsTypes] = useState<Column | undefined>();
  const router = useRouter();
  const fileUrl = `${process.env.NEXT_PUBLIC_WS_API_URL}/docs/doc/${doc.id}/download`;

  useEffect(() => {
    async function get() {
      setCsv(
        await fetch(fileUrl, { credentials: "include" }).then((r) => r.text()),
      );
    }

    get();
  }, [fileUrl]);

  useEffect(() => {
    if (csv) {
      // @ts-expect-error idk idc
      const parsed = parse(csv, {
        header: params.get("header") ? false : true,
        delimiter: params.get("delimiter")?.toString() || ",",
        dynamicTyping: true,
        skipEmptyLines: true,
        quoteChar: params.get("quoteChar")?.toString() || '"',
        quotes: params.get("quotes")?.toString() || false,
        preview: 50,
      });

      setParsed(parsed as any);

      // @ts-expect-error idk idc
      const initialColumns = parsed?.meta?.fields?.reduce(
        (acc: Column, key: string) => {
          if (columnDefs[key]?.children[0].cellDataType === "number") {
            acc[key] = "numeric";
          } else acc[key] = columnDefs[key]?.children[0].cellDataType || "text";

          return acc;
        },
        {} as Column,
      );
      setColumnsTypes(initialColumns);
    }
  }, [csv, columnDefs, searchParams]);

  useSocketOn("csv_converted", ({ docId }) => {
    if (docId === doc.id) {
      revalidateFeed();

      const chatId = params.get("chatId");

      if (chatId) router.push(`/chats/${chatId}`);
      else router.push("/feed");
    }
  });

  useSocketOn("csv_error", ({ docId }) => {
    if (docId === doc.id) {
      revalidateFeed();
      router.push("/feed");
    }
  });

  if (!parsed) return null;

  return (
    <section>
      <form action={transform}>
        <header className="mb-2 grid grid-cols-6">
          <div>
            <h4 className="text-muted-foreground mb-2 text-sm font-semibold">
              first row is titles
            </h4>

            <label
              htmlFor="header"
              className="cursor:pointer flex items-center gap-1 text-sm font-medium leading-none peer-disabled:opacity-70"
            >
              <Checkbox
                id="header"
                name="header"
                checked={!params.get("header")}
                onClick={() => {
                  params.get("header")
                    ? params.delete("header")
                    : params.set("header", "false");
                  replace(`${pathname}?${params.toString()}`);
                }}
              />
              yes
            </label>
          </div>
          <div>
            <h4 className="text-muted-foreground mb-1 text-sm font-semibold">
              separator
            </h4>
            <ToggleGroup
              variant="ghost-outline-primary"
              className="-ml-2 justify-start gap-2"
              type="single"
              size="sm"
            >
              <ToggleGroupItem
                className="w-8"
                value="comma"
                onClick={() => {
                  params.set("delimiter", ",");
                  replace(`${pathname}?${params.toString()}`);
                }}
              >
                ,
              </ToggleGroupItem>
              <ToggleGroupItem
                className="w-8"
                value="semicolon"
                onClick={() => {
                  params.set("delimiter", ";");
                  replace(`${pathname}?${params.toString()}`);
                }}
              >
                ;
              </ToggleGroupItem>
              <ToggleGroupItem
                className="w-8"
                value="tab"
                onClick={() => {
                  params.set("delimiter", "  ");
                  replace(`${pathname}?${params.toString()}`);
                }}
              >
                ⇥
              </ToggleGroupItem>
              <ToggleGroupItem
                className="w-8"
                value="bar"
                onClick={() => {
                  params.set("delimiter", "|");
                  replace(`${pathname}?${params.toString()}`);
                }}
              >
                |
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </header>

        <div className="h-[calc(100vh-18rem)] w-full">
          <AgGridReact
            className="ag-theme-custom"
            rowData={parsed.data}
            columnDefs={Object.keys(parsed?.data[0] || {})?.map((field) => ({
              field: field,
              headerName: field,
              headerGroupComponentParams: {
                innerHeaderGroupComponent: SelectFieldType,
                field,
                value: columnTypes && columnTypes[field],
                columnTypes,
                setColumnsTypes,
              },
              children: [
                {
                  field,
                },
              ],
            }))}
            onGridReady={(event) =>
              setColumnDefs(keyBy(event.api.getColumnDefs(), "field"))
            }
          />
        </div>
        <input
          type="hidden"
          name="delimiter"
          value={params.get("delimiter")?.toString() || ","}
        />
        <input
          type="hidden"
          name="chatId"
          value={params.get("chatId") || undefined}
        />
        <input type="hidden" name="docId" value={doc?.id} />
        <input type="hidden" name="tableName" value={doc?.name || ""} />
        <input
          type="hidden"
          name="columns"
          value={JSON.stringify(columnTypes)}
        />
        <footer className="fixed bottom-0 left-0 right-0 mt-auto bg-gradient-to-b from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
          {isLoading ? (
            <Label>
              <Loader2
                className="text-primary ml-auto mr-auto animate-spin"
                size={18}
              />
            </Label>
          ) : (
            <SubmitButton size="lg" className="rounded-full">
              convert to aleria table <ChevronRight size={18} />
            </SubmitButton>
          )}
        </footer>
      </form>
    </section>
  );
}
