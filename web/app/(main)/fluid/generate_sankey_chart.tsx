"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { handleCopyPng, useAGTheme } from "./chart-utils";

type SankeySeriesItem = {
  type: "sankey";
  fromKey: string;
  toKey: string;
  sizeKey: string;
};

function getSankeySeries(
  fromKey: string,
  toKey: string,
  sizeKey: string,
): SankeySeriesItem[] {
  return [
    {
      type: "sankey",
      fromKey: fromKey,
      toKey: toKey,
      sizeKey: sizeKey,
    },
  ];
}

const loadingTitle = `generating chart, wait for it...`;

type DataPoint = any[];

type Params = {
  fromKey: string;
  toKey: string;
  sizeKey: string;
  title: string;
};

type Result = {
  data: DataPoint;
  error?: string;
};

export const generate_sankey_chart = ({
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
    series: getSankeySeries(params.fromKey, params.toKey, params.sizeKey),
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
