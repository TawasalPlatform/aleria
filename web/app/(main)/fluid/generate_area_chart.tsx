"use client";

import { handleCopyPng, useAGTheme } from "@/app/(main)/fluid/chart-utils";
import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";

const loadingTitle = `generating chart, wait for it...`;

type DataPoint = any[];

type AreaSeriesItem = {
  type: "area";
  xKey: string;
  yKey: string;
  yName: string;
};

function getArea(data: DataPoint[], xKey: string): AreaSeriesItem[] {
  const keys = Object.keys(data[0]);
  const yKeys = keys.filter((key) => key !== xKey);

  return yKeys.map((yKey) => ({
    type: "area",
    xKey: xKey,
    yKey: yKey,
    yName: yKey.charAt(0).toUpperCase() + yKey.slice(1),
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

export const generate_area_chart = ({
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
    series: getArea(result.data, params.xKey),
    background: {
      fill: "transparent",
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
