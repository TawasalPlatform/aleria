import { Image as ImageIcon, Loader2 } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import React, { Dispatch, SetStateAction, useState } from "react";
import { View } from "react-native";
import { Button } from "../ui/button";

export function Attach(props: {
  disabled: boolean;
  maxLimit: number;
  update: Dispatch<SetStateAction<string[]>>;
}) {
  const { settings, storageLimit } = useSettings();

  const [uploading, setUploading] = useState(false);

  async function handleSelectImage() {
    await ImagePicker.requestMediaLibraryPermissionsAsync();

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: props.maxLimit,
    });
    if (result.canceled) {
      return;
    }
    setUploading(true);
    try {
      const uploads = await Promise.all(
        result.assets.map(async ({ uri }) => {
          const baseUrl = process.env.EXPO_PUBLIC_UPLOAD_URL;
          const response = await FileSystem.uploadAsync(
            `${baseUrl}/attachment`,
            uri,
            {
              uploadType: FileSystem.FileSystemUploadType.MULTIPART,
              fieldName: "attachment",
            },
          );
          const result = JSON.parse(response.body).result;
          return result;
        }),
      );
      props.update((a) => [...a, ...uploads]);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  }

  const isStorageExceeded =
    Number(settings?.storageUsed) >= Number(storageLimit);
  const disabled =
    props.maxLimit === 0 || uploading || isStorageExceeded || props.disabled;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onPress={handleSelectImage}
        disabled={disabled}
        className="h-12 w-12 rounded-full"
      >
        {uploading ? (
          <View className="animate-spin">
            <Loader2 size={22} className="text-primary" />
          </View>
        ) : (
          <ImageIcon className="text-muted-foreground" size={20} />
        )}
      </Button>
    </>
  );
}
