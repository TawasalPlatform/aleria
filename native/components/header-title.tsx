import { cn } from "@/lib/utils";
import { Href, Link } from "expo-router";
import { ReactNode } from "react";
import { Text, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";

type Props = {
  className?: string;
  paths: {
    href?: Href<string> | (() => void);
    title: ReactNode;
    className?: string;
  }[];
};

const titleClassName = "text-foreground line-clamp-1 text-3xl font-semibold";

export function HeaderTitle({ paths, className }: Props) {
  return (
    <View className={cn("flex flex-row flex-wrap items-center", className)}>
      {paths.map(({ href, title, className: pathClassName }, index) => (
        <View
          className={cn("flex flex-row flex-wrap items-center", className)}
          key={href?.toString() ?? `${index}`}
        >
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
                <Text
                  numberOfLines={1}
                  className={cn(titleClassName, pathClassName)}
                >
                  {title}
                </Text>
              </TouchableOpacity>
            )
          ) : (
            <Text className={cn(titleClassName, pathClassName)}>{title}</Text>
          )}

          {index !== paths.length - 1 && (
            <Text className="text-foreground text-xl font-semibold sm:inline-block">
              &nbsp;/&nbsp;
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
