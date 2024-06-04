"use client";

import { Button } from "@/components/ui/button";
import {
  AgCartesianChartOptions,
  AgChartOptions,
  AgCharts,
  AgChartTheme, AgHierarchyChartOptions,
  AgPolarChartOptions, AgTopologyChartOptions
} from "ag-charts-community";
import { AgChartsReact } from "ag-charts-react";
import html2canvas from "html2canvas";
import { nanoid } from "nanoid";
import { useCallback, useRef, useState } from "react";

const chartTheme: AgChartTheme = {
  baseTheme: "ag-default",
  palette: {
    fills: ["#00ff00", "#0076C5", "#21B372", "#FDDE02", "#F76700", "#D30018"],
    strokes: ["#00ff00"],
  },
  overrides: {
    common: {
      title: {
        fontSize: 24,
      },
    },
    bar: {
      series: {
        label: {
          enabled: true,
          color: "black",
        },
      },
    },
  },
};

type AgChartOptionsSeries =
  | AgCartesianChartOptions["series"]
  | AgPolarChartOptions["series"]
  | AgHierarchyChartOptions["series"]
  | AgTopologyChartOptions["series"]
  | undefined;

type Params = {
  data: any;
  series: AgChartOptionsSeries;
}

export const RenderChart = ({ params }: { params: Params }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const id = nanoid();
  const { data, series } = params;
  const chartOptions = {
    data: data,
    theme: chartTheme,
    series: series?.map((series) => {
      return {
        ...series,
        connectMissingData: true,
      };
    }),
    background: {
      fill: "transparent",
    },
  };

  const [chartSetting, setChartSetting] = useState<AgChartOptions>(
    chartOptions as AgChartOptions,
  );
  const chartRef = useRef<AgChartsReact | null>(null);

  const toggleStackedChart = useCallback(() => {
    const clone = { ...chartSetting };
    //@ts-expect-error idk
    clone.series = clone.series.map((series) => ({
      ...series,
      //@ts-expect-error idk
      stacked: !series.stacked,
    }));
    if (chartRef.current !== null) {
      AgCharts.updateDelta(chartRef.current.chart, chartSetting);
    }
    setChartSetting(clone);
  }, [chartSetting]);

  const toggleDirection = useCallback(() => {
    const clone = { ...chartSetting };
    //@ts-expect-error idk
    clone.series = clone.series.map((series) => ({
      ...series,
      //@ts-expect-error idk
      direction: series.direction === "vertical" ? "horizontal" : "vertical",
    }));
    if (chartRef.current !== null) {
      AgCharts.updateDelta(chartRef.current.chart, chartSetting);
    }

    setChartSetting(clone);
  }, [chartSetting]);

  const handleCopyPng = (id: string) => {
    const input = document.getElementById(id);

    if (input) {
      html2canvas(input).then((canvas) => {
        canvas.toBlob((blob) => {
          navigator.clipboard.write([
            new ClipboardItem(
              // @ts-expect-error idk
              { "image/png": blob },
            ),
          ]);
        }, "image/png");
        setCopied(true);
      });
    }
  };

  return (
    <div className="w-full md:w-3/5 flex flex-col p-3">
      <div className="flex gap-3 self-center text-muted-foreground">
        <Button onClick={toggleStackedChart} size="sm" variant="outline">
          Stack data
        </Button>
        <Button onClick={toggleDirection} size="sm" variant="outline">
          Change direction
        </Button>
        <Button onClick={() => handleCopyPng(id)} size="sm" variant="outline">
          {copied ? "Copied!" : "Copy as image"}
        </Button>
      </div>
      <div id={id}>
        <AgChartsReact ref={chartRef} options={chartSetting} />
      </div>
    </div>
  );
};
