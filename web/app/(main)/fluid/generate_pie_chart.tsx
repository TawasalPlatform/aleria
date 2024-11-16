"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { handleCopyPng, useAGTheme } from "./chart-utils";

const loadingTitle = `generating chart, wait for it...`;

type DataPoint = any[];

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

type Result = {
  data: DataPoint;
  error?: string;
};

export const generate_pie_chart = ({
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
    series: getPie(
      params.angleKey,
      params.calloutLabelKey,
      params.sectorLabelKey,
    ),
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
