import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { Animated, TouchableOpacity, View } from "react-native";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";

export type SwipeAction = {
  icon: React.ReactNode;
  backgroundColor: string;
  onPress: () => void;
};
type SwipeableListItemProps = {
  id: string;
  content: React.ReactNode;
  actions: SwipeAction[];
  isEditable?: boolean;
  initialValue?: string;
  onUpdate?: (id: string, value: string) => Promise<void>;
  isEditing?: boolean;
  onEditStart?: () => void;
};

export const SwipeableListItem: React.FC<SwipeableListItemProps> = ({
  id,
  content,
  actions,
  isEditable = false,
  initialValue = "",
  onUpdate,
  isEditing,
  onEditStart,
}) => {
  const [value, setValue] = useState(initialValue);
  const swipeableRef = useRef<Swipeable>(null);

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View className="flex flex-row">
        {actions.map((action, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              action.onPress();
              swipeableRef.current?.close();
            }}
            className="justify-center px-4"
            style={{ backgroundColor: action.backgroundColor }}
          >
            <Animated.View style={{ transform: [{ scale }] }}>
              {action.icon}
            </Animated.View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  async function handleUpdate() {
    if (onUpdate) {
      await onUpdate(id, value);
    }
  }

  return (
    <GestureHandlerRootView>
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        rightThreshold={40}
        friction={2}
      >
        <View className="bg-background">
          {isEditing && isEditable ? (
            <View className="flex h-12 flex-row items-center gap-2">
              <Input
                value={value}
                onChangeText={setValue}
                autoFocus
                className="bg-muted/50 !h-12 max-h-12 flex-1 rounded-md border-0 px-0 text-lg"
              />
              <Button size="icon" variant="ghost" onPress={handleUpdate}>
                <Check size={18} stroke="#9999A1" />
              </Button>
            </View>
          ) : (
            <View className="flex h-12 max-h-12 min-h-12 w-full flex-row justify-between py-2">
              {content}
            </View>
          )}
        </View>
      </Swipeable>
    </GestureHandlerRootView>
  );
};
