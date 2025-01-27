"use client";

import React from "react";
import { View } from "react-native";
import { Pie, PolarChart } from "victory-native";
import { loadingTitle, transformData } from "./chart-utils";
import { LoaderOrTitle } from "./loader-or-title";

export const generate_pie_chart = ({
  content: { result, params, error },
  result: resultOverride,
}: {
  content: {
    result: any;
    error?: string;
    params: {
      xKey: string;
      title: string;
      sqlQuery?: string;
      chartOptions?: {
        series: any[];
        axes: any[];
        stacked: boolean;
        type: any;
      };
    };
  };
  userId: string;
  name: string;
  id: string;
  result: any;
}) => {
  const { xKey } = params;
  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const data: any = transformData(result);
  const keys = Object.keys(data[0] || {});

  if (isLoading || noData) {
    return (
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle=""
      />
    );
  }
  return (
    <View className="h-[300px] max-w-[350px] flex-1 flex-row">
      <PolarChart
        data={[]}
        labelKey={"label"}
        valueKey={"value"}
        colorKey={"color"}
      >
        <Pie.Chart />
      </PolarChart>
    </View>
  );
};
