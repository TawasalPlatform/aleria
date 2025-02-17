"use client";

import {
  DataPoint,
  gridTheme,
  handleCopyPng,
  InterlinkedResult,
  InterlinkedTypes,
  loadingTitle,
  transformData,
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
import {
  AgCartesianAxisOptions,
  AgCartesianChartOptions,
  AgNumberAxisOptions,
} from "ag-charts-enterprise";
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

type AreaSeriesItem = {
  type: InterlinkedTypes;
  xKey: string;
  yKey: string;
  yName: string;
};

function getArea(
  data: DataPoint[] = [],
  xKey: string,
  defaultType: InterlinkedTypes = "area",
  stacked?: boolean,
  axesType?: { [key: string]: InterlinkedTypes },
  axesPosition?: { [key: string]: "top" | "right" | "bottom" | "left" },
): AreaSeriesItem[] {
  const keys = Object.keys(data[0] || {});
  const yKeys = keys.filter((key) => key !== xKey);

  return yKeys.map((yKey) => ({
    type: axesType?.[yKey] || defaultType,
    xKey: xKey,
    yKey: String(yKey),
    yName: yKey.charAt(0).toUpperCase() + yKey.slice(1),
    interpolation: {
      type: "smooth",
    },
    stacked,
  }));
}
export const generate_area_chart = ({
  content: { result, params, error },
  userId,
  name,
  id,
}: {
  content: {
    result: InterlinkedResult;
    params: {
      xKey: string;
      title: string;
      sqlQuery?: string;
      chartOptions?: {
        series: AreaSeriesItem[];
        axes: AgCartesianAxisOptions[];
        stacked: boolean;
        type: InterlinkedTypes;
      };
    };
    error?: string;
  };
  userId: string;
  name: string;
  id: string;
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [stacked, setStacked] = useState<boolean>(false);
  const [withGrid, setWithGrid] = useState(false);

  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;
  const theme = useAGTheme();
  const axes: AgCartesianAxisOptions[] = [
    {
      type: "category",
      position: "bottom",
    },
    {
      type: "number",
      position: "left",
    },
  ];

  const data: InterlinkedResult = transformData(result);

  const [axesType, setAxesType] = useState<{
    [key: string]: InterlinkedTypes;
  }>({});

  const [axesPosition, setAxesPosition] = useState<{
    [key: string]: "right" | "left";
  }>({});

  const [options, setOptions] = useState<
    AgCartesianChartOptions & { type: InterlinkedTypes }
  >({
    data,
    type: "area",
    theme,
    background: {
      fill: "transparent",
    },
    axes,
  });

  const [series, setSeries] = useState<AreaSeriesItem[]>(
    getArea(data, params.xKey, options.type as InterlinkedTypes, stacked),
  );

  useEffect(() => {
    if (params.chartOptions?.series && params.chartOptions?.axes) {
      setSeries(params.chartOptions.series);
      setOptions({ ...params.chartOptions, data });
      setStacked(params.chartOptions.stacked);
      setAxesPosition(
        Object.fromEntries(
          params.chartOptions.axes.flatMap(
            (axis) =>
              axis.keys?.map((key) => [
                key,
                axis.position as "right" | "left",
              ]) ?? [],
          ),
        ),
      );
    } else {
      setOptions({
        data,
        type: "area",
        theme,
        background: {
          fill: "transparent",
        },
        axes,
      });
      setSeries(
        getArea(data, params.xKey, options.type as InterlinkedTypes, stacked),
      );
    }
  }, [params]);

  const updateChartOptions = (newOptions: {
    type?: InterlinkedTypes;
    axesType?: { [key: string]: InterlinkedTypes };
    axesPosition?: { [key: string]: "right" | "left" };
    isStacked?: boolean;
  }) => {
    const {
      type,
      axesType: newAxesType,
      axesPosition: newAxesPosition,
      isStacked,
    } = newOptions;

    const newSeries = getArea(
      data,
      params.xKey,
      (type || options.type) as InterlinkedTypes,
      isStacked ?? stacked,
      newAxesType || axesType,
      newAxesPosition || axesPosition,
    );

    const updatedOptions: AgCartesianChartOptions & { type: InterlinkedTypes } =
      {
        ...options,
        ...(type && { type }),
        series: newSeries,
        axes: [
          {
            type: "category",
            position: "bottom",
          },
          {
            type: "number",
            position:
              newAxesPosition?.[Object.keys(newAxesPosition)[0]] || "left",
            keys: [Object.keys(newAxesPosition || axesPosition)[0]].map(
              (key) => (key === "null" ? null : key) as any,
            ),
          },
          ...Object.entries(newAxesPosition || axesPosition)
            .slice(1)
            .map(
              ([key, position]) =>
                ({
                  type: "number",
                  position,
                  keys: [key],
                }) as AgNumberAxisOptions,
            ),
        ],
      };

    setOptions({ ...updatedOptions, data });
    setSeries(newSeries);
    if (newAxesType) setAxesType(newAxesType);
    if (newAxesPosition) setAxesPosition(newAxesPosition);
    if (isStacked !== undefined) setStacked(isStacked);

    changeChart(userId, id, name, {
      ...updatedOptions,
      stacked: isStacked,
      data: undefined,
      theme: undefined,
    });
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
      <header className="grid grid-cols-3 px-3">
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
              {Object.keys(data[0]).map((key) => {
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
                              updateChartOptions({
                                axesType: { ...axesType, [key]: "bar" },
                              })
                            }
                          >
                            <BarChart size={16} /> bar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              updateChartOptions({
                                axesType: { ...axesType, [key]: "line" },
                              })
                            }
                          >
                            <LineChart size={16} /> line
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              updateChartOptions({
                                axesType: { ...axesType, [key]: "area" },
                              })
                            }
                          >
                            <AreaChart size={16} /> area
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              updateChartOptions({
                                axesPosition: {
                                  ...axesPosition,
                                  [key]: "right",
                                },
                              })
                            }
                          >
                            <AlignEndVertical size={16} /> right
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex gap-1"
                            onClick={() =>
                              updateChartOptions({
                                axesPosition: {
                                  ...axesPosition,
                                  [key]: "left",
                                },
                              })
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
            onClick={() => updateChartOptions({ type: "bar" })}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "bar" && "text-primary",
            )}
          >
            <BarChart size={16} />{" "}
            <span className="hidden transition-transform group-hover:block">
              bar
            </span>
          </Button>
          <Button
            onClick={() => updateChartOptions({ type: "line" })}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "line" && "text-primary",
            )}
          >
            <LineChart size={16} />{" "}
            <span className="hidden transition-transform group-hover:block">
              line
            </span>
          </Button>
          <Button
            onClick={() => updateChartOptions({ type: "area" })}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "area" && "text-primary",
            )}
          >
            <AreaChart size={16} />{" "}
            <span className="hidden transition-transform group-hover:block">
              area
            </span>
          </Button>
          <Button
            onClick={() => updateChartOptions({ type: "waterfall" })}
            variant="ghost-primary"
            className={cn(
              "group flex gap-1",
              options.type === "waterfall" && "text-primary",
            )}
          >
            <Kanban size={16} />{" "}
            <span className="hidden transition-transform group-hover:block">
              waterfall
            </span>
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
            onClick={() => updateChartOptions({ isStacked: !stacked })}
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
