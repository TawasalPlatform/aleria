import Logo from "@/assets/images/aleria.svg";
import { cn } from "@/lib/utils";
import { PropsWithChildren, ReactNode } from "react";
import { View } from "react-native";

type Props = PropsWithChildren & { preview?: ReactNode; className?: string };

export function Hints({ children, preview, className }: Props) {
  return (
    <View className={cn("animate-fadeIn m-auto flex flex-col", className)}>
      {preview || (
        <View className="mx-auto mb-8">
          {/* @ts-ignore */}
          <Logo width={150} height={150} />
        </View>
      )}

      {children}
    </View>
  );
}
