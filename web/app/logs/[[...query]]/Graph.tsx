"use client";
import { AreaChart } from "@tremor/react";
import { useMemo } from "react";
interface TimeItem {
  timestamp: string;
  count: number;
}

const LogsGraph = (props: { graph: TimeItem[] }) => {
  const graph = useMemo(() => {
    return fillGapsByMinutes(props.graph);
  }, [props.graph]);
  return (
    <div className="hidden md:block">
      <AreaChart
        className="mt-4 h-36"
        data={graph}
        index="timestamp"
        yAxisWidth={72}
        categories={["count"]}
        colors={["indigo"]}
      />
    </div>
  );
};
export default LogsGraph;

function fillGapsByMinutes(data: TimeItem[]): TimeItem[] {
  // Parse the time strings to Date objects and sort them
  const sortedData = data
    .map((item) => ({
      time: new Date(item.timestamp.replace("T", " ")), // Replace T with space for correct parsing
      count: item.count,
    }))
    .sort((a, b) => a.time.getTime() - b.time.getTime());

  const filledData: TimeItem[] = [];

  for (let i = 0; i < sortedData.length - 1; i++) {
    filledData.push({
      timestamp: sortedData[i].time.toISOString().replace(".000Z", ""),
      count: sortedData[i].count,
    });

    let nextTime = sortedData[i].time.getTime();
    const endTime = sortedData[i + 1].time.getTime();

    while ((nextTime += 60000) < endTime) {
      filledData.push({
        timestamp: new Date(nextTime).toISOString().replace(".000Z", ""),
        count: 0,
      });
    }
  }

  // Push the last item
  filledData.push({
    timestamp: sortedData[sortedData.length - 1].time
      .toISOString()
      .replace(".000Z", ""),
    count: sortedData[sortedData.length - 1].count,
  });

  return filledData;
}
