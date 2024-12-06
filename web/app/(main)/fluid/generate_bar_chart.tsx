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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Result } from "@aleria/actions/src/generate_bar_chart";
import { AgCharts } from "ag-charts-react";
import { AgGridReact } from "ag-grid-react";
import {
  AlignEndVertical,
  AlignStartVertical,
  AreaChart,
  BarChart,
  ChartColumnStacked,
  Copy,
  Kanban,
  LineChart,
  Settings2,
  Table,
} from "lucide-react";
import { useEffect, useState } from "react";
import { changeChart } from "../feed/actions";

type BarSeriesItem = {
  type: InterlinkedTypes;
  xKey: string;
  yKey: string;
};

function getBar(
  data: DataPoint[] = [],
  xKey: string,
  defaultType: InterlinkedTypes = "bar",
  stacked?: boolean,
  axesType?: { [key: string]: InterlinkedTypes },
  axesPosition?: { [key: string]: "right" | "left" },
): BarSeriesItem[] {
  const keys = Object.keys(data[0] || {});
  const yKeys = keys.filter((key) => key !== xKey);

  return yKeys.map((yKey) => ({
    type: axesType?.[yKey] || defaultType,
    xKey,
    yKey: String(yKey),
    interpolation: {
      type: "smooth",
    },
    stacked: stacked && (axesType?.[yKey] || defaultType) === "bar",
  }));
}

export const generate_bar_chart = ({
  content: { result, params, error },
  userId,
  name,
  id,
}: {
  content: {
    result: Result;
    error?: string;
    // params: Params;
    params: any;
  };
  userId: string;
  name: string;
  id: string;
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [withGrid, setWithGrid] = useState<boolean>(false);
  const [stacked, setStacked] = useState<boolean>(false);

  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const [options, setOptions] = useState(() => {
    if (params.chartOptions) {
      return {
        ...params.chartOptions,
        theme: useAGTheme(),
      };
    }

    return {
      result,
      type: "bar",
      theme: useAGTheme(),
      background: {
        fill: "transparent",
      },
      axes: [
        {
          type: "category",
          position: "bottom",
        },
        {
          type: "number",
          position: "left",
        },
      ],
    };
  });
  // const [options, setOptions] = useState({
  //   data,
  //   type: "bar",
  //   theme: useAGTheme(),
  //   background: {
  //     fill: "transparent",
  //   },
  //   axes: [
  //     {
  //       type: "category",
  //       position: "left",
  //       keys: [params.xKey],
  //     },
  //     {
  //       type: "string",
  //       position: "left",
  //     },
  //   ],
  // });

  const [axesType, setAxesType] = useState<{
    [key: string]: InterlinkedTypes;
  }>({});

  const [axesPosition, setAxesPosition] = useState<{
    [key: string]: "right" | "left";
  }>({});

  const [series, setSeries] = useState<BarSeriesItem[]>(
    getBar(result, params.xKey, options.type as InterlinkedTypes, stacked),
  );

  useEffect(() => {
    console.log(options);

    setOptions((prev: any) => ({
      ...prev,
      axes: [
        {
          type: "category",
          position: "bottom",
        },
        //need to fix this and slice 1 idk why not working
        {
          type: "number",
          position: axesPosition[Object.keys(axesPosition)[0]],
          keys: [Object.keys(axesPosition)[0]],
        },
        ...Object.entries(axesPosition)
          .slice(1)
          .map(([key, position]) => ({
            type: "number",
            position,
            keys: [key],
          })),
      ],
    }));
    changeChart(userId, id, name, options);
  }, [axesPosition]);

  // i expect this
  // useEffect(() => {
  //   setOptions((prev) => ({
  //     ...prev,
  //     axes: [
  //       {
  //         type: "category",
  //         position: "bottom",
  //         keys: [params.xKey],
  //       },
  //       ...Object.entries(axesPosition).map(([key, position]) => ({
  //         type: "number",
  //         position,
  //         keys: [key],
  //       })),
  //     ],
  //   }));
  // }, [axesPosition, params.xKey]);

  useEffect(() => {
    const newSeries = getBar(
      result,
      params.xKey,
      options.type as InterlinkedTypes,
      stacked,
      axesType,
      axesPosition,
    );
    setSeries(newSeries);
  }, [result, params.xKey, options.type, stacked, axesType, axesPosition]);

  const handleTypeChange = (newType: InterlinkedTypes) => {
    setOptions((prev: any) => ({ ...prev, type: newType }));
    setAxesType({});
  };

  const handleAxisPositionChange = (
    key: string,
    position: "right" | "left",
  ) => {
    setAxesPosition((prev) => ({
      ...prev,
      [key]: position,
    }));
  };

  if (isLoading || noData) {
    return (
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle=""
      />
    );
  }

  const columnDefs = Object.keys(result[0]).map((key) => ({
    field: key,
    filter: true,
  }));

  const isLotOfData = result.length > 30;

  function copy() {
    handleCopyPng(id);
    setCopied(true);
  }

  return (
    <section>
      <header className="grid grid-cols-3">
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost-primary"
                className={cn("group flex gap-1")}
              >
                <Settings2 size={16} />{" "}
                <span className="hidden group-hover:block">settings</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72" align="start">
              {Object.keys(result[0]).map((key) => {
                if (key !== params.xKey)
                  return (
                    <DropdownMenuSub key={key}>
                      <DropdownMenuSubTrigger>
                        {key}{" "}
                        {(axesType[key] || axesPosition[key]) && (
                          <>
                            (
                            {[axesType[key], axesPosition[key]]
                              .filter((v) => !!v)
                              .join(", ")}
                            )
                          </>
                        )}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              setAxesType((prev) => ({
                                ...prev,
                                [key]: "bar",
                              }))
                            }
                          >
                            <BarChart size={16} /> bar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              setAxesType((prev) => ({
                                ...prev,
                                [key]: "line",
                              }))
                            }
                          >
                            <LineChart size={16} /> line
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              setAxesType((prev) => ({
                                ...prev,
                                [key]: "area",
                              }))
                            }
                          >
                            <AreaChart size={16} /> area
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              handleAxisPositionChange(key, "right")
                            }
                          >
                            <AlignEndVertical size={16} /> right
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              handleAxisPositionChange(key, "left")
                            }
                          >
                            <AlignStartVertical size={16} /> left
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                  );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={() => handleTypeChange("bar")}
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
            onClick={() => handleTypeChange("line")}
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
            onClick={() => handleTypeChange("area")}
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
            onClick={() => handleTypeChange("waterfall")}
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
      </header>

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
              rowData={result}
              domLayout={isLotOfData ? "normal" : "autoHeight"}
              columnDefs={columnDefs}
            />
          </div>
        </div>
      )}
    </section>
  );
};
