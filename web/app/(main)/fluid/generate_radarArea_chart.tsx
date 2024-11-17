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

type RadarAreaSeriesItem = {
  type?: "radar-area";
  angleKey: string;
  radiusKey: string;
  radiusName: string;
};

function getRadarAreaSeries(
  series: RadarAreaSeriesItem[],
): RadarAreaSeriesItem[] {
  return series.map((val) => ({
    ...val,
    type: "radar-area",
  }));
}

type Params = {
  title: string;
  series: RadarAreaSeriesItem[];
};

export const generate_radarArea_chart = ({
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

  if (isLoading || noData) {
    return (
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle=""
      />
    );
  }

  const options = {
    data: result,
    theme: useAGTheme(),
    title: {
      text: params.title,
    },
    series: getRadarAreaSeries(params.series),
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
      <AgCharts options={options as any} className="h-[36rem]" />

      <div className="text-muted-foreground flex gap-3 self-center">
        <Button onClick={copy} size="sm" variant="outline">
          {copied ? "copied" : "copy as image"}
        </Button>
      </div>
    </div>
  );
};
