import { Input } from "@/components/ui/input";
import { ChevronRight, Mic, MicOff } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";
import { RefObject, useContext, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { Button } from "../ui/button";
import { SpeechToTextContext } from "../voice";

export const ChatInput = ({
  chatId,
  scrollViewRef,
}: {
  chatId?: string;
  scrollViewRef: RefObject<ScrollView>;
}) => {
  const headerHeight = useHeaderHeight();
  const { socket } = useSocket();
  const [inputValue, setInputValue] = useState("");

  const { startRecording, recording, stopRecording } =
    useContext(SpeechToTextContext);

  const handleSend = (value: string) => {
    if (!inputValue.trim()) return;

    const payload = {
      chatId,
      model: "aleria",
      content: value,
      role: "user",
    };
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: false });
    }
    socket?.emit("message_send", payload);
    setInputValue("");
  };

  const longPress = Gesture.LongPress()
    .minDuration(50)
    .onStart(() => {
      startRecording();
      Haptics.impactAsync();
    })
    .onFinalize(() => {
      stopRecording(chatId);
      Haptics.notificationAsync();
    })
    .runOnJS(true);

  const [height, setHeight] = useState(42);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={
        (headerHeight > 0 ? headerHeight + 6 : headerHeight) + 70
      }
      className="my-2 flex w-full flex-row items-center bg-none px-2"
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex w-full flex-row items-end gap-2 bg-none px-2">
          <Input
            value={inputValue}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={() => handleSend(inputValue)}
            onChangeText={(value) => setInputValue(value)}
            placeholder="what do you want to share with me?"
            className="focus:border-primary w-auto flex-1 rounded-3xl bg-transparent !pt-3"
            multiline={true}
            textAlignVertical="center"
            onContentSizeChange={(event) => {
              setHeight(event.nativeEvent.contentSize.height);
            }}
            //fix multiline start to jump if smaller
            style={{
              minHeight: 42,
              height: Math.max(42, height),
            }}
          />
          {inputValue.length > 0 ? (
            <Button
              size="icon"
              onPress={() => handleSend(inputValue)}
              className="h-12 w-12 rounded-full text-center"
            >
              <ChevronRight stroke="#000" size={20} />
            </Button>
          ) : (
            <GestureDetector gesture={longPress}>
              <Button
                size="icon"
                className={cn(
                  "h-12 w-12 rounded-full",
                  recording && "bg-primary/50",
                )}
              >
                {recording ? (
                  <MicOff className="text-slate-900" size={20} />
                ) : (
                  <Mic className="text-slate-900" size={20} />
                )}
              </Button>
            </GestureDetector>
          )}
        </View>
      </GestureHandlerRootView>
    </KeyboardAvoidingView>
  );
};
