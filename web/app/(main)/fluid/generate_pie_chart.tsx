"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AgCharts } from "ag-charts-react";
import { AgGridReact } from "ag-grid-react";
import { Copy, Table } from "lucide-react";
import { nanoid } from "nanoid";
import { useEffect, useState } from "react";
import {
  DataPoint,
  gridTheme,
  handleCopyPng,
  loadingTitle,
  transformData,
  useAGTheme,
} from "./chart-utils";

type PieSeriesItem = {
  type: "pie";
  angleKey: string;
  calloutLabelKey: string;
  sectorLabelKey: string;
};

function getPie(
  angleKey: string,
  calloutLabelKey: string,
  sectorLabelKey: string,
): PieSeriesItem[] {
  return [
    {
      type: "pie",
      angleKey: angleKey,
      calloutLabelKey: calloutLabelKey,
      sectorLabelKey: sectorLabelKey,
    },
  ];
}

type Params = {
  angleKey: string;
  calloutLabelKey: string;
  sectorLabelKey: string;
  title: string;
};

export const generate_pie_chart = ({
  content: { result, params, error },
}: {
  content: {
    result: DataPoint;
    error?: string;
    params: Params;
  };
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [withGrid, setWithGrid] = useState(false);

  const id = nanoid();
  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const data: DataPoint = transformData(result);

  const [options, setOptions] = useState({
    data,
    type: "pie",
    theme: useAGTheme(),
    series: getPie(
      params.angleKey,
      params.calloutLabelKey,
      params.sectorLabelKey,
    ),
    background: {
      fill: "transparent",
    },
  });

  const [series, setSeries] = useState<PieSeriesItem[]>(
    getPie(params.angleKey, params.calloutLabelKey, params.sectorLabelKey),
  );

  useEffect(() => {
    setOptions({
      ...options,
      data,
    });
  }, [result]);

  useEffect(() => {
    setSeries(
      getPie(params.angleKey, params.calloutLabelKey, params.sectorLabelKey),
    );
  }, [result, params, options.type]);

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
      <div className="flex grid grid-cols-3 flex-col px-3">
        <div className="flex gap-2" />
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
              theme={gridTheme as any}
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
