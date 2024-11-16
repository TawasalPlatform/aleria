"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { handleCopyPng, useAGTheme } from "./chart-utils";

const loadingTitle = `generating chart, wait for it...`;

type DataPoint = any[];

type SeriesItem = {
  type: "line";
  xKey: string;
  yKey: string;
};

function getLine(data: DataPoint[], xKey: string): SeriesItem[] {
  const keys = Object.keys(data[0]) as (keyof DataPoint)[];
  const yKeys = keys.filter((key) => key !== xKey);

  return yKeys.map((yKey) => ({
    type: "line",
    xKey: xKey,
    yKey: String(yKey),
    yName: yKey,
    interpolation: {
      type: "smooth",
    },
  }));
}

type Params = {
  xKey: string;
  title: string;
};

type Result = {
  data: DataPoint;
  error?: string;
};

export const generate_line_chart = ({
  content: { result, params },
}: {
  content: {
    result: Result;
    params: Params;
  };
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const id = nanoid();
  const isLoading = !result?.data;

  if (isLoading) {
    return <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />;
  }

  const options = {
    data: result.data,
    theme: useAGTheme(),
    title: {
      text: params.title,
    },
    series: getLine(result.data, params.xKey),
    background: {
      fill: "transparent",
    },
    animation: {
      enabled: true,
    },
  };

  function copy() {
    handleCopyPng(id);
    setCopied(true);
  }

  return (
    <div className="flex w-full flex-col p-3">
      <AgCharts options={options} className="h-[36rem]" />

      <div className="text-muted-foreground flex gap-3 self-center">
        <Button onClick={copy} size="sm" variant="outline">
          {copied ? "copied" : "copy as image"}
        </Button>
      </div>
    </div>
  );
};
