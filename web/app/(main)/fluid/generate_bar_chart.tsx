"use client";

import {
  DataPoint,
  gridTheme,
  handleCopyPng,
  InterlinkedTypes,
  loadingTitle,
  useAGTheme,
} from "@/app/(main)/fluid/chart-utils";
import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Params, Result } from "@aleria/actions/src/generate_bar_chart";
import { AgCharts } from "ag-charts-react";
import { AgGridReact } from "ag-grid-react";
import {
  AreaChart,
  BarChart,
  ChartColumnStacked,
  Copy,
  Kanban,
  LineChart,
  Table,
} from "lucide-react";
import { nanoid } from "nanoid";
import { useEffect, useState } from "react";

type BarSeriesItem = {
  type: InterlinkedTypes;
  xKey: string;
  yKey: string;
};

function getBar(
  data: DataPoint[] = [],
  xKey: string,
  type: InterlinkedTypes = "bar",
  stacked?: boolean,
): BarSeriesItem[] {
  const keys = Object.keys(data[0] || {});
  const yKeys = keys.filter((key) => key !== xKey);

  return yKeys.map((yKey) => ({
    type,
    xKey,
    yKey: String(yKey),
    interpolation: {
      type: "smooth",
    },
    stacked,
  }));
}

export const generate_bar_chart = ({
  content: { result, params, error },
}: {
  content: {
    result: Result;
    error?: string;
    params: Params;
  };
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [withGrid, setWithGrid] = useState<boolean>(false);
  const [stacked, setStacked] = useState<boolean>(false);

  const id = nanoid();
  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const data = result;
  const [options, setOptions] = useState({
    data,
    type: "bar",
    theme: useAGTheme(),
    background: {
      fill: "transparent",
    },
  });

  const [series, setSeries] = useState<BarSeriesItem[]>(
    getBar(data, params.xKey, options.type as InterlinkedTypes, stacked),
  );

  useEffect(() => {
    setSeries(
      getBar(data, params.xKey, options.type as InterlinkedTypes, stacked),
    );
  }, [data, params, options.type, stacked]);

  if (isLoading || noData) {
    return (
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle=""
      />
    );
  }

  const columnDefs = Object.keys(data[0]).map((key) => ({
    field: key,
    filter: true,
  }));

  const isLotOfData = data.length > 30;

  function copy() {
    handleCopyPng(id);
    setCopied(true);
  }

  return (
    <section className="py-3">
      <div className="grid grid-cols-3 px-3">
        <div className="flex gap-2">
          <Button
            onClick={() => setOptions((prev) => ({ ...prev, type: "bar" }))}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "bar" && "text-primary",
            )}
          >
            <BarChart size={16} />{" "}
            <span className="hidden group-hover:block">bar</span>
          </Button>
          <Button
            onClick={() => setOptions((prev) => ({ ...prev, type: "line" }))}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "line" && "text-primary",
            )}
          >
            <LineChart size={16} />{" "}
            <span className="hidden group-hover:block">line</span>
          </Button>
          <Button
            onClick={() => setOptions((prev) => ({ ...prev, type: "area" }))}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "area" && "text-primary",
            )}
          >
            <AreaChart size={16} />{" "}
            <span className="hidden group-hover:block">area</span>
          </Button>
          <Button
            onClick={() =>
              setOptions((prev) => ({ ...prev, type: "waterfall" }))
            }
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "waterfall" && "text-primary",
            )}
          >
            <Kanban size={16} />{" "}
            <span className="hidden group-hover:block">waterfall</span>
          </Button>
        </div>
        <h2 className="mb-2 text-center text-3xl font-normal">
          {params.title}
        </h2>
        <div className="text-muted-foreground flex justify-end gap-2 text-right">
          {/* {params.sqlQuery && (
            <Button onClick={() => setWithGrid((p) => !p)} variant="ghost">
              <RefreshCcw size={16} className="text-muted-foreground mr-1" />
              refresh data
            </Button>
          )} */}
          <Button
            className="group flex gap-1"
            onClick={() => setWithGrid((p) => !p)}
            variant="ghost-primary"
          >
            <Table size={16} />
            <span className="hidden group-hover:block">
              {withGrid ? "hide" : "show"} data
            </span>
          </Button>
          <Button
            className="group flex gap-1"
            onClick={() => setStacked(!stacked)}
            variant="ghost-primary"
          >
            <ChartColumnStacked size={16} />
            <span className="hidden group-hover:block">
              {stacked ? "unstack" : "stack"}
            </span>
          </Button>
          <Button
            className="group flex gap-1"
            onClick={copy}
            variant="ghost-primary"
          >
            <Copy size={16} />
            <span className="hidden group-hover:block">
              {copied ? "copied" : "copy image"}
            </span>
          </Button>
        </div>
      </div>

      <div id={id} className="bg-background">
        <AgCharts options={{ ...options, series }} className="h-[30rem]" />
      </div>

      {withGrid && (
        <div
          className={cn(
            "mx-auto",
            columnDefs.length <= 3 && "max-w-xl",
            columnDefs.length === 4 && "max-w-2xl",
            columnDefs.length === 5 && "max-w-4xl",
            columnDefs.length === 6 && "max-w-5xl",
            columnDefs.length > 6 && "max-w-full",
          )}
        >
          <div className={cn(isLotOfData && "h-96")}>
            <AgGridReact
              theme={gridTheme}
              rowData={data}
              domLayout={isLotOfData ? "normal" : "autoHeight"}
              columnDefs={columnDefs}
            />
          </div>
        </div>
      )}
    </section>
  );
};
