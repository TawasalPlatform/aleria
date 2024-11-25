import { Image, View } from "react-native";

export const user_attachments = ({
  attachments,
}: {
  attachments: string[];
}) => {
  return (
    <View className="-mt-1 ml-auto flex items-center gap-2">
      {attachments?.map((attachment) => (
        <View className="rounded-3xl" key={attachment}>
          <Image
            className="rounded-3xl"
            source={{ uri: attachment }}
            alt="requested_image"
            width={300}
            height={300}
          />
        </View>
      ))}
    </View>
  );
};
