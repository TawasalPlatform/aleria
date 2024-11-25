import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Link } from "expo-router";
import { View } from "react-native";

type Props = {
  className?: string;
  paths: {
    href?: string;
    title: string;
    className?: string;
  }[];
};

export function HeaderTitle({ paths, className }: Props) {
  return paths.map(({ href, title, className: pathClassName }, index) => (
    <View key={href + title}>
      {href ? (
        <Link
          href={"/"}
          className={cn(
            "text-primary line-clamp-1 text-3xl font-semibold",
            pathClassName,
          )}
        >
          {title}
        </Link>
      ) : (
        <Text
          className={cn("line-clamp-1 text-3xl font-semibold", pathClassName)}
        >
          {title}
        </Text>
      )}

      {index !== paths.length - 1 && (
        <Text className="hidden sm:inline-block">&nbsp;/&nbsp;</Text>
      )}
    </View>
  ));
}
