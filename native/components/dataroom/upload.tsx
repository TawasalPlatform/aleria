import { Button, ButtonProps } from "@/components/ui/button";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import * as DocumentPicker from "expo-document-picker";
import { DocumentPickerResult } from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { chunk } from "lodash";
import { UploadIcon } from "lucide-react-native";
import { PropsWithChildren, useState } from "react";
import { useColorScheme, View } from "react-native";

const allowedTypes = [
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "text/html",
  "application/json",
  "application/vnd",
  "application/zip",
  "application/x-zip-compressed",
];

export function Upload({
  userId,
  basePath,
  chatId,
  className,
  labelClassName,
  children,
  ...props
}: ButtonProps &
  PropsWithChildren & {
    userId: string | undefined;
    chatId?: string | undefined;
    basePath?: string | undefined | null;
    labelClassName?: string;
  }) {
  const t = useTranslations();

  type QueueState = "uploading" | "uploaded" | "errored";
  type Queue = { [name: string]: QueueState };

  const [queue, setQueue] = useState<Queue>({});
  const colorScheme = useColorScheme();

  function updateQueue(name: string | undefined, state: QueueState) {
    if (!name) return;
    setQueue((prev) => ({ ...prev, [name]: state }));
  }

  const upload = async (
    files: DocumentPicker.DocumentPickerAsset[],
    userId: string,
    basePath?: string | undefined | null,
    chatId?: string | undefined,
  ) => {
    const baseUrl = process.env.EXPO_PUBLIC_UPLOAD_URL;

    try {
      const uploadOptions = {
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: "files",
        parameters: {
          userId,
          ...(basePath && { basePath }),
          ...(chatId && { chatId }),
        },
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };

      const uploadPromises = files.map((file) =>
        FileSystem.uploadAsync(baseUrl!, file.uri, uploadOptions),
      );

      const results = await Promise.all(uploadPromises);
      return results;
    } catch (err) {
      console.error("Upload error:", err);
      throw err;
    }
  };

  const handleDatasetFileChange = async (
    selectedFiles: DocumentPickerResult,
  ) => {
    if (!selectedFiles.assets) {
      console.error("no files selected");
      return;
    }

    const chunks = chunk(selectedFiles.assets, 20);

    for (const chunkFiles of chunks) {
      try {
        chunkFiles.forEach((file) => updateQueue(file.name, "uploading"));
        await upload(chunkFiles, userId!, basePath, chatId);
        chunkFiles.forEach((file) => updateQueue(file.name, "uploaded"));
      } catch (error) {
        chunkFiles.forEach((file) => updateQueue(file.name, "errored"));
      }
    }
  };

  return (
    <Button
      variant="ghost"
      size={!children ? "icon" : "default"}
      onPress={async () => {
        const selectedFiles = await DocumentPicker.getDocumentAsync({
          copyToCacheDirectory: true,
          multiple: true,
          type: allowedTypes,
        });
        await handleDatasetFileChange(selectedFiles);
      }}
      {...props}
      className={cn("hover:text-primary hover:bg-inherit", className)}
    >
      <View className={cn("cursor-pointer", labelClassName)}>
        <UploadIcon size={18} stroke={Colors[colorScheme ?? "dark"].text} />
        {children}
      </View>
    </Button>
  );
}
