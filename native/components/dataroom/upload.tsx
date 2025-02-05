import { Button, ButtonProps } from "@/components/ui/button";
import { bytesToMb } from "@/lib/dataroom/utils";
import { useTranslations } from "@/lib/i18n/provider";
import { UploadIcon } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { cn } from "@/lib/utils";
import * as DocumentPicker from "expo-document-picker";
import { DocumentPickerResult } from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { chunk } from "lodash";
import { PropsWithChildren, useState } from "react";
import { View } from "react-native";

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
  const { settings, storageLimit } = useSettings();
  const availableStorage = Number(storageLimit) - Number(settings?.storageUsed);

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
      const uploadPromises = files.map((file) => {
        const uploadOptions = {
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: "files",
          parameters: {
            userId,
            ...(basePath && { basePath }),
            ...(chatId && { chatId }),
            title: file.name,
          },
          headers: {
            "Content-Type": "multipart/form-data",
          },
        };
        if (!storageLimit || Number(bytesToMb(file?.size)) < availableStorage) {
          return FileSystem.uploadAsync(baseUrl!, file.uri, uploadOptions);
        } else {
          console.log("exceeded files volume limit");
        }
      });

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
      console.log("no files selected");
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
      className={cn("hover:bg-inherit", className)}
    >
      <View className={cn("cursor-pointer", labelClassName)}>
        <UploadIcon size={18} className="text-foreground" />
        {children}
      </View>
    </Button>
  );
}
