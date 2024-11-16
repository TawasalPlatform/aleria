// legacy, deprecated, need to be here for old messages

"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgChartOptions } from "ag-charts-enterprise";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useEffect, useMemo, useState } from "react";
import { handleCopyPng, useAGTheme } from "./chart-utils";

type Result = {
  data: unknown;
  series: any;
  error?: string;
};

const loadingTitle = `Generating chart, wait for it...`;

export const generate_chart = ({
  content: { result },
}: {
  content: {
    result: Result;
  };
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const id = nanoid();
  const isLoading = !result;

  const { data, series, error } = result || {};

  const chartOptions = useMemo(() => {
    return {
      data: data,
      theme: useAGTheme(),
      series: series?.map((series: any) => {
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
    <div className="flex w-full flex-col p-3">
      <AgCharts options={chartSetting} />
      <div className="text-muted-foreground flex gap-3 self-center">
        <Button onClick={() => handleCopyPng(id)} size="sm" variant="outline">
          {copied ? "Copied!" : "Copy as image"}
        </Button>
      </div>
    </div>
  );
};
