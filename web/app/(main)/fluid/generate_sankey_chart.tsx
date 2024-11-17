"use client";

import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import {
  DataPoint,
  handleCopyPng,
  loadingTitle,
  useAGTheme,
} from "./chart-utils";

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

type Params = {
  fromKey: string;
  toKey: string;
  sizeKey: string;
  title: string;
};

export const generate_sankey_chart = ({
  content: { result, params, error },
}: {
  content: {
    result: DataPoint;
    error?: string;
    params: Params;
  };
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const id = nanoid();
  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const options = {
    data: result,
    theme: useAGTheme(),
    title: {
      text: params.title,
    },
    series: getSankeySeries(params.fromKey, params.toKey, params.sizeKey),
    background: {
      fill: "transparent",
    },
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
