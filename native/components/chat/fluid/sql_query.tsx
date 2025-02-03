"use client";

import { DataTable } from "@/components/ui/data-table";
import { ChevronForward } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Result = any[];

type Params = {
  query: string;
};

export const sql_query = ({
  content: { params, error, result },
}: {
  content: {
    params: Params;
    error?: string;
    result?: Result;
  };
}) => {
  const [containerHeight, setContainerHeight] = useState<number>();

  useEffect(() => {
    const renderedRowCount = result?.length;

    if (renderedRowCount && renderedRowCount < 14) {
      setContainerHeight(50 + 40 * renderedRowCount);
    } else {
      setContainerHeight(300);
    }
  }, []);

  if (error) {
    const title = error.includes("overbroadly")
      ? "SQL query too broad, narrow request"
      : error;

    return (
      <View>
        <View
          className={cn(
            "flex-row items-center text-lg font-semibold",
            error.includes("overbroadly") && "text-orange-500",
          )}
        >
          <ChevronForward size={20} className="text-foreground mr-1" />
          <Text>{title}</Text>
        </View>
        <View className="text-muted-foreground/50 pl-6 text-xs">
          <Text>{params.query}</Text>
        </View>
      </View>
    );
  }

  const isLoading = !result;
  const loadingTitle = `Retrieving from database..`;
  const resultTitle = `Retrieved from database by SQL query`;

  if (result) {
    const columnDefs = Object.keys(result[0]).map((key, index) => {
      return {
        accessorKey: key,
        header: () => <Text>{key}</Text>,
        cell: ({ row }: any) => <Text>{row.getValue(key)}</Text>,
      };
    });

    return (
      <View className="flex gap-3">
        {result && (result[0] || isLoading) && (
          <LoaderOrTitle
            isLoading={isLoading}
            loadingTitle={loadingTitle}
            resultTitle={resultTitle}
          />
        )}
        {isLoading && (
          <View className="text-muted-foreground/50 pl-6 text-xs">
            {params.query}
          </View>
        )}
        <View style={{ height: containerHeight, width: "100%" }}>
          <DataTable columns={columnDefs} data={result} />
        </View>
      </View>
    );
  }
};
