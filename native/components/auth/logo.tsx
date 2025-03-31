import Logo from "@/assets/images/aleria.svg";
import TextLogo from "@/lib/icons/TextLogo";
import { View } from "react-native";

export const AleriaTextLogo = () => {
  return (
    <View className="flex flex-row items-center justify-center gap-2 pb-4">
      {/* @ts-ignore */}
      <Logo height={47} width={53} />
      <TextLogo height={47} width={156} />
    </View>
  );
};
