import React from "react";
import { View } from "react-native";

import { transformToHierarchy } from "@/lib/dataroom/utils";
import { useTranslations } from "@/lib/i18n/provider";
import { StrippedDoc } from "@aleria/db";
import { DragndropContextProvider } from "../dataroom/dnd-context";
import { SourceItem } from "../dataroom/source-item";
import { Accordion } from "../ui/accordion";

export default function Sources({ sources }: { sources: StrippedDoc[] }) {
  const t = useTranslations();

  return (
    <DragndropContextProvider>
      <Accordion type="single" collapsible>
        <View className="border-none">
          {transformToHierarchy(
            sources.map((doc) => ({
              ...doc,
              filePath: doc.filePath.split("/").slice(1).join("/"),
            })),
          ).map((node, index) => (
            <SourceItem key={index} node={node} preview />
          ))}
        </View>
      </Accordion>
    </DragndropContextProvider>
  );
}
