import { ChevronBackwards } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react-native";
import { ReactNode } from "react";
import { TouchableOpacity, View } from "react-native";
import { HeaderTitle } from "./header-title";

export function Toolbar(props: {
  title?: ReactNode;
  onTitlePress?: () => void;
  onBack?: () => void;
  backIcon?: LucideIcon;
  className?: string;
}) {
  const BackIcon = props.backIcon || ChevronBackwards;
  return (
    <View
      className={cn(
        "flex flex-row items-center gap-3 pb-2 pt-4",
        props.className,
      )}
    >
      {props.onBack && (
        <TouchableOpacity onPress={props.onBack}>
          <BackIcon className="text-foreground mt-1.5" />
        </TouchableOpacity>
      )}
      <HeaderTitle
        paths={[{ title: props.title ?? "", href: props.onTitlePress }]}
      />
    </View>
  );
}
