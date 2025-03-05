import { MessagesLimitBanner } from "@/components/banners/messages-limit";
import { useTranslations } from "@/lib/i18n/provider";
import { ChevronForward, X } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import { RefObject, useState } from "react";
import {
  I18nManager,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { Button } from "../ui/button";
import { Attach } from "./attach";

export const ChatInput = ({
  chatId,
  scrollViewRef,
  chatKind,
}: {
  chatId?: string;
  chatKind?: string | null;
  scrollViewRef: RefObject<ScrollView>;
}) => {
  const [attachments, setAttachments] = useState<string[]>([]);

  function handleRemoveImage(remove: string) {
    setAttachments((prevImages) => prevImages.filter((att) => att !== remove));
  }

  const headerHeight = useHeaderHeight();
  const { socket } = useSocket();
  const [inputValue, setInputValue] = useState("");
  const { messagesRemained, setRemainedMessages, plan, settings } =
    useSettings();
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = async (value: string) => {
    if (!inputValue.trim() && attachments.length === 0) return;

    const payload = {
      chatId,
      model: "aleria",
      content: value,
      chatKind,
      role: "user",
      attachments,
    };

    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: false });
    }

    socket?.emit("message_send", payload);

    if (messagesRemained !== null) {
      setRemainedMessages(messagesRemained - 1);
    }
    setInputValue("");
    setAttachments([]);
  };

  const [height, setHeight] = useState(36);
  const t = useTranslations();

  const isDisabled = messagesRemained !== null && messagesRemained <= 0;
  const placeholder = isDisabled
    ? t.sendPlaceholderLimitReached
    : t.sendPlaceholder;

  if (isDisabled && settings?.limitRenewalAt) {
    return (
      <MessagesLimitBanner
        limitRenewalAt={settings?.limitRenewalAt}
        plan={plan}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={
        (headerHeight > 0 ? headerHeight + 6 : headerHeight) +
        (chatId ? 70 : 64)
      }
      className="my-2 flex w-full flex-col items-start gap-2 px-px"
    >
      {attachments.length > 0 && (
        <ScrollView horizontal>
          <View className="flex flex-row gap-2">
            {attachments.map((attachment, index) => (
              <View key={index} className="relative h-20 w-20">
                <Image
                  className="h-20 w-20 rounded-xl"
                  source={{ uri: attachment }}
                />
                <Pressable
                  onPress={() => handleRemoveImage(attachment)}
                  className="bg-foreground/50 absolute left-1 top-1 rounded-full p-1"
                >
                  <X size={16} className="text-white" />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <View
        className={cn(
          "w-full flex-row items-end rounded-3xl border border-transparent bg-transparent p-1.5",
          isFocused && "border-primary",
          height < 40 && "rounded-full",
        )}
      >
        <View className="flex-1 flex-row items-end">
          <Attach
            maxLimit={5 - attachments.length}
            update={setAttachments}
            disabled={isDisabled}
          />

          <TextInput
            editable={!isDisabled}
            value={inputValue}
            onChangeText={(value) => setInputValue(value)}
            onSubmitEditing={() => handleSend(inputValue)}
            multiline={true}
            textAlignVertical="center"
            returnKeyType="send"
            blurOnSubmit={false}
            placeholder={placeholder}
            className={cn(
              "text-foreground max-h-96 w-auto flex-1 bg-transparent text-lg",
              inputValue ? "mb-1" : "mb-1.5",
              I18nManager.isRTL ? "text-right" : "text-left",
            )}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onContentSizeChange={(event) => {
              setHeight(event.nativeEvent.contentSize.height);
            }}
            style={{
              minHeight: 36,
              height: Math.max(36, height),
            }}
          />

          <Button
            size="icon"
            disabled={isDisabled}
            onPress={() => handleSend(inputValue)}
            className="h-12 w-12 rounded-full"
          >
            <ChevronForward stroke="#000" size={24} />
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};
