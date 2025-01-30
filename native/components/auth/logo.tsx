import { View } from "react-native";
// @ts-ignore
import Logo from "@/assets/images/aleria.svg";
import TextLogo from "@/lib/icons/TextLogo";

export const AleriaTextLogo = () => {
  return (
    <View className="flex flex-row items-center justify-center gap-2 pb-4">
      <Logo height={47} width={53} />
      <TextLogo height={47} width={156} />
    </View>
  );
};
