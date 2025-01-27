"use client";

import { useFont } from "@shopify/react-native-skia";
import React from "react";
import { View } from "react-native";
import { BarGroup, CartesianChart } from "victory-native";
//@ts-ignore
import monospace from "../../../assets/fonts/SpaceMono-Regular.ttf";
import {
  generateColorFromPalette,
  loadingTitle,
  transformData,
} from "./chart-utils";
import { LoaderOrTitle } from "./loader-or-title";

export const generate_bar_chart = ({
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
  const font = useFont(monospace, 9);
  const { xKey } = params;
  const isLoading = !result && !error;
  const noData = result?.length === 0 || error;

  const data: any = transformData(result);
  const keys = Object.keys(data[0] || {});
  const yKeys = keys.filter((key) => key !== xKey);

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
      <CartesianChart
        data={data}
        xKey={xKey as never}
        yKeys={yKeys as never[]}
        axisOptions={{
          font,
        }}
      >
        {({ points, chartBounds, index }: any) => (
          <BarGroup
            chartBounds={chartBounds}
            betweenGroupPadding={0.3}
            withinGroupPadding={0.1}
            key={index}
          >
            {yKeys.map((yKey, index) => (
              <BarGroup.Bar
                key={index}
                points={points[yKey]}
                color={generateColorFromPalette(index)}
              />
            ))}
          </BarGroup>
        )}
      </CartesianChart>
    </View>
  );
};
