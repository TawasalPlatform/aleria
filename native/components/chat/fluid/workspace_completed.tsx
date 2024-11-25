import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Text } from "@/components/ui/text";
import { Step } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import { Link } from "expo-router";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  prompt: string;
};

type Result = {
  name?: string;
  chatId?: string;
  message: string;
  elapsedSeconds?: number;
  plan?: Step[];
};

type Error = string;

const WorkspaceCompleted = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result: Result;
    error: Error;
  };
}) => {
  const [open, setOpen] = useState(false);

  const isLoading = !result;
  const loadingTitle = `Finishing workspace..`;

  const duration =
    result?.elapsedSeconds &&
    formatDuration(
      intervalToDuration({ start: 0, end: result.elapsedSeconds * 1000 }),
      {
        format: ["minutes", "seconds"],
      },
    ).replaceAll(" ", " ");

  const resultTitle = (
    <Text className="text-primary">
      Workspace "
      <Link href={`/workspaces/${result?.chatId}`}>
        <Text className="text-primary">{result?.name}</Text>
      </Link>
      " completed in {duration}
    </Text>
  );

  return (
    <View className="flex w-full max-w-[90vw] flex-col gap-1 px-3">
      <View>
        <Collapsible open={open}>
          <CollapsibleTrigger asChild>
            <View className="flex flex-row items-center justify-between">
              <LoaderOrTitle
                isLoading={isLoading}
                loadingTitle={loadingTitle}
                resultTitle={resultTitle}
                error={error}
                resultIcon={null}
              />
              <Button
                size="icon"
                variant="ghost"
                className="text-muted-foreground/50 hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                onPress={() => setOpen(!open)}
              >
                {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </Button>
            </View>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-2 text-sm">
            <View className="flex flex-col gap-4">
              {result?.plan &&
                result.plan.map((step) => (
                  <View key={step.id}>
                    <Text className="text-sm font-semibold">{step?.name}</Text>
                    <Text className="text-muted-foreground text-sm">
                      {step?.details}
                    </Text>
                  </View>
                ))}
            </View>
          </CollapsibleContent>
        </Collapsible>
      </View>
    </View>
  );
};

export const workspace_completed = WorkspaceCompleted;
