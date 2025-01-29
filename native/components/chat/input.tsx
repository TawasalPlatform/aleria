import { ChevronRight, Image as ImageIcon, X } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { useTranslations } from "@/lib/i18n/provider";
import { ChevronForward, Image as ImageIcon, X } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useSocket } from "@/socket/client";
import { useHeaderHeight } from "@react-navigation/elements";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { RefObject, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { Button } from "../ui/button";

export const ChatInput = ({
  chatId,
  scrollViewRef,
  chatKind,
}: {
  chatId?: string;
  chatKind?: string | null;
  scrollViewRef: RefObject<ScrollView>;
}) => {
  const [images, setImages] = useState<string[]>([]);

  const handleSelectImage = async () => {
    (async () => {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
    if (images.length >= 5) return;

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5 - images.length,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map((asset) => asset.uri)]);
    }
  };

  const handleRemoveImage = (uri: string) => {
    setImages((prevImages) => prevImages.filter((img) => img !== uri));
  };

  const headerHeight = useHeaderHeight();
  const { socket } = useSocket();
  const [inputValue, setInputValue] = useState("");
  const { messagesRemained, setRemainedMessages, subscription } = useSettings();
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = async (value: string) => {
    if (!inputValue.trim() && images.length === 0) return;
    const baseUrl = process.env.EXPO_PUBLIC_UPLOAD_URL;

    const attachments = await Promise.all(
      images.map(async (uri) => {
        const response = await FileSystem.uploadAsync(
          `${baseUrl}/attachment`,
          uri,
          {
            uploadType: FileSystem.FileSystemUploadType.MULTIPART,
            fieldName: "attachment",
          },
        );

        return JSON.parse(response.body).result;
      }),
    );
    const payload = {
      chatId,
      model: "aleria_voice",
      content: value,
      chatKind,
      role: "user",
      subscription,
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
    setImages([]);
  };

  const [height, setHeight] = useState(36);
  const t = useTranslations();

  const isDisabled = messagesRemained !== null && messagesRemained <= 0;
  const placeholder = isDisabled
    ? "you've shared enough for now!"
    : "what do you want to share with me?";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={
        (headerHeight > 0 ? headerHeight + 6 : headerHeight) +
        (chatId ? 74 : 68)
      }
      className="bg-background my-2 flex w-full flex-col items-start gap-2 px-2"
    >
      {images.length > 0 && (
        <ScrollView horizontal>
          <View className="flex flex-row gap-2">
            {images.map((uri, index) => (
              <View key={index} className="relative">
                <Image className="h-20 w-20 rounded-xl" source={{ uri }} />
                <Pressable
                  onPress={() => handleRemoveImage(uri)}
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
          "border-input w-full flex-row items-end rounded-3xl border bg-transparent p-1.5",
          isFocused && "border-primary",
          height < 40 && "rounded-full",
        )}
      >
        <View className="flex-1 flex-row items-end">
          {!subscription && (
            <Button
              variant="ghost"
              size="icon"
              onPress={handleSelectImage}
              disabled={isDisabled}
              className="h-12 w-12 rounded-full"
            >
              <ImageIcon className="text-muted-foreground" size={20} />
            </Button>
          )}

          <TextInput
            editable={!isDisabled}
            value={inputValue}
            onChangeText={(value) => setInputValue(value)}
            onSubmitEditing={() => handleSend(inputValue)}
            multiline={true}
            textAlignVertical="center"
            returnKeyType="send"
            blurOnSubmit={false}
            placeholder={t.sendPlaceholder}
            className={cn(
              "placeholder:text-muted-foreground/60 text-foreground max-h-96 w-auto flex-1 bg-transparent text-lg",
              inputValue ? "mb-1" : "mb-1.5",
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
            <ChevronForward stroke="#000" size={20} />
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};
