import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Href, Link } from "expo-router";
import { ReactNode } from "react";
import { View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";

type Props = {
  className?: string;
  paths: {
    href?: Href<string> | (() => void);
    title: ReactNode;
    className?: string;
  }[];
};

const titleClassName = "line-clamp-1 text-3xl font-semibold";

export function HeaderTitle({ paths, className }: Props) {
  return paths.map(({ href, title, className: pathClassName }, index) => (
    <View key={href?.toString()}>
      {href ? (
        typeof href === "string" ? (
          <Link
            href={href ?? ""}
            className={cn("text-primary", titleClassName, pathClassName)}
          >
            {title}
          </Link>
        ) : (
          <TouchableOpacity onPress={href as () => void}>
            <Text className={cn(titleClassName, pathClassName)}>{title}</Text>
          </TouchableOpacity>
        )
      ) : (
        <Text className={cn(titleClassName, pathClassName)}>{title}</Text>
      )}

      {index !== paths.length - 1 && (
        <Text className="hidden sm:inline-block">&nbsp;/&nbsp;</Text>
      )}
    </View>
  ));
}
