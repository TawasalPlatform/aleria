"use client";

import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgChartOptionsSeries } from "@/types/common";
import { AgChartOptions, AgCharts, AgChartTheme } from "ag-charts-community";
import { AgChartsReact } from "ag-charts-react";
import html2canvas from "html2canvas";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const chartTypes = ["bar", "pie", "line", "area", "scatter"];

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

type Result = {
  data: unknown;
  series: AgChartOptionsSeries;
  error?: string;
};

const loadingTitle = `Generating chart, wait for it...`;

export const Chart = ({ result }: { result: Result }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const id = nanoid();
  const isLoading = !result;

  const { data, series, error } = result || {};
  const validatedSeries = series?.map((series) => {
    if (series?.type && chartTypes.includes(series.type)) {
      return series;
    }
    return;
  });

  const chartOptions = useMemo(() => {
    return {
      data: data,
      theme: chartTheme,
      series: validatedSeries?.map((series) => {
        return {
          ...series,
          connectMissingData: true,
        };
      }),
      background: {
        fill: "transparent",
      },
    };
  }, [data, series]);

  const [chartSetting, setChartSetting] = useState<AgChartOptions>(
    chartOptions as AgChartOptions,
  );

  useEffect(() => {
    setChartSetting(chartOptions as AgChartOptions);
  }, [result, chartOptions]);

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

  if (isLoading || error) {
    return (
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        error={error}
      />
    );
  }

  return (
    <div className="flex w-11/12 flex-col p-3">
      <div className="text-muted-foreground flex gap-3 self-center">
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
