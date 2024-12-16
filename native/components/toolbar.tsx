import { ChevronLeft } from "@/lib/icons";
import { TouchableOpacity, View } from "react-native";
import { HeaderTitle } from "./header-title";

export function Toolbar(props: { onBack?: () => void; title: string }) {
  return (
    <View className="mb-2 mt-10 flex flex-row items-center gap-2">
      {props.onBack && (
        <TouchableOpacity onPress={props.onBack}>
          <ChevronLeft className="text-foreground" />
        </TouchableOpacity>
      )}
      <HeaderTitle paths={[{ title: props.title }]} />
    </View>
  );
}
