import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { Button } from "@/components/ui/button";
import { AgCharts } from "ag-charts-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { handleCopyPng, useAGTheme } from "./chart-utils";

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

const loadingTitle = `generating chart, wait for it...`;

type DataPoint = any[];

type Params = {
  title: string;
  series: RadarAreaSeriesItem[];
};

type Result = {
  data: DataPoint;
  error?: string;
};

export const generate_radarArea_chart = ({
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
