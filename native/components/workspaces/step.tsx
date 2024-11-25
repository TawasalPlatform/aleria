import { deleteStep, updateStep } from "@/app/workspaces/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Colors } from "@/constants/Colors";
import { GeneratedStep, WorkspaceWithSteps } from "@aleria/db";
import { Check, ChevronDown, ChevronUp, Pen, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, useColorScheme, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface StepCollapsibleProps extends GeneratedStep {
  completed?: boolean;
  stepId: string;
  index: number;
  workspace: WorkspaceWithSteps;
  isStreaming: boolean;
  onDelete: (stepId: string) => void;
}

export function StepCollapsible({
  details,
  name,
  index,
  workspace,
  isStreaming,
  stepId,
  onDelete,
}: StepCollapsibleProps) {
  const colorScheme = useColorScheme();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [stepName, setStepName] = useState("");
  const [stepDetails, setStepDetails] = useState(details);

  useEffect(() => {
    setStepName(name);
  }, [name]);

  const isOpen = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: withTiming(isOpen.value === 1 ? 80 : 0, {
        duration: 300,
      }),
      opacity: withTiming(isOpen.value, {
        duration: 200,
      }),
    };
  });

  const toggleCollapsible = () => {
    isOpen.value = isOpen.value === 0 ? 1 : 0;
  };

  const handleUpdateStep = async () => {
    await updateStep(stepId, {
      name: stepName,
      details: stepDetails,
    });
    setIsEditing(false);
  };

  const handleDeleteStep = async () => {
    await deleteStep(stepId);
    onDelete?.(stepId);
  };

  return (
    <View className="flex-col px-3">
      <TouchableOpacity
        onPress={toggleCollapsible}
        className="bg-background/50 flex w-full flex-row items-center justify-between gap-4 rounded-md"
      >
        <View className="flex flex-1 flex-row items-center">
          <Text className="text-foreground mr-2 text-base">{index + 1}.</Text>

          {isEditing ? (
            <Input
              value={stepName}
              onChangeText={setStepName}
              className="bg-background flex-1 px-2 py-1 text-base"
              autoFocus
              placeholder="step name"
            />
          ) : (
            <Text className="text-foreground text-base" numberOfLines={1}>
              {stepName}
            </Text>
          )}
        </View>

        <View className="flex flex-row items-center">
          {isEditing ? (
            <Button
              variant="ghost"
              onPress={handleUpdateStep}
              className="h-8 w-8 rounded-full"
            >
              <Check size={16} color={Colors[colorScheme ?? "dark"].text} />
            </Button>
          ) : (
            <>
              {stepId &&
                !isStreaming &&
                !workspace.result &&
                workspace.status !== "executing" && (
                  <>
                    <Button
                      variant="ghost"
                      onPress={() => {
                        setIsEditing(true);
                        isOpen.value = 1;
                      }}
                      className="h-8 w-8 rounded-full"
                    >
                      <Pen
                        size={16}
                        color={Colors[colorScheme ?? "dark"].text}
                      />
                    </Button>

                    <Button
                      variant="ghost"
                      onPress={handleDeleteStep}
                      className="h-8 w-8 rounded-full"
                    >
                      <X size={16} color={Colors[colorScheme ?? "dark"].text} />
                    </Button>
                  </>
                )}

              <Button
                variant="ghost"
                onPress={toggleCollapsible}
                className="h-8 w-8 rounded-full"
              >
                {isOpen.value === 1 ? (
                  <ChevronUp
                    size={20}
                    color={Colors[colorScheme ?? "dark"].text}
                  />
                ) : (
                  <ChevronDown
                    size={20}
                    color={Colors[colorScheme ?? "dark"].text}
                  />
                )}
              </Button>
            </>
          )}
        </View>
      </TouchableOpacity>

      <Animated.View style={[animatedStyle]}>
        <View className="mt-2 h-full px-2">
          <Input
            value={stepDetails}
            onChangeText={setStepDetails}
            multiline
            numberOfLines={4}
            editable={isEditing}
            className="bg-background flex !h-20 rounded-md p-2 text-sm"
            placeholder="step details..."
          />
        </View>
      </Animated.View>
    </View>
  );
}
