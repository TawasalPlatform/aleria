"use client";

import { Button } from "@/components/ui/button";
import {
  AgCartesianChartOptions,
  AgChartOptions,
  AgCharts,
  AgChartTheme,
  AgHierarchyChartOptions,
  AgPolarChartOptions,
  AgTopologyChartOptions,
} from "ag-charts-community";
import { AgChartsReact } from "ag-charts-react";
import html2canvas from "html2canvas";
import { useCallback, useRef, useState } from "react";

const chartTheme: AgChartTheme = {
  baseTheme: "ag-default-dark",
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

export const RenderChart = ({
  chartData,
  options,
  id,
}: {
  chartData: AgChartOptions["data"];
  options: AgChartOptionsSeries;
  id: string;
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const chartOptions = {
    data: chartData,
    theme: chartTheme,
    //@ts-expect-error idk
    series: options.map((series) => {
      return {
        ...series,
        connectMissingData: true,
      };
    }),
    background: {
      fill: "rgb(30, 41, 59)",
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
    <div className="md:w-[600px] flex flex-col bg-chart text-chart p-3 rounded-sm">
      <div className="flex gap-3 self-center">
        <Button onClick={toggleStackedChart} variant="secondary">
          Stack data
        </Button>
        <Button onClick={toggleDirection} variant="secondary">
          Change direction
        </Button>
        <Button onClick={() => handleCopyPng(id)} variant="secondary">
          {copied ? "Copied!" : "Copy png"}
        </Button>
      </div>
      <div id={id} className="z-0">
        <AgChartsReact ref={chartRef} options={chartSetting} />
      </div>
    </div>
  );
};
