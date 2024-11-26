import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Check, ChevronRight, LucideProps } from "lucide-react-native";
import { ForwardRefExoticComponent, ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

type Props = {
  isLoading?: boolean;
  loadingTitle: ReactNode;
  resultTitle?: ReactNode;
  resultIcon?: ForwardRefExoticComponent<LucideProps> | null;
  resultClassName?: string;
  error?: string;
};

export function LoaderOrTitle({
  isLoading,
  loadingTitle,
  resultTitle,
  resultIcon,
  resultClassName,
  error,
}: Props) {
  const className = cn(
    "flex flex-row gap-1 items-center text-lg whitespace-pre-wrap max-w-[90vw]",
    !isLoading && "text-primary",
    !error && isLoading && "text-orange-500 animate-pulse",
    error && "text-muted-foreground",
  );
  const textClassName = cn(
    "text-lg whitespace-pre-wrap",
    !isLoading && "text-primary",
    !error && isLoading && "text-orange-500 animate-pulse",
    error && "text-muted-foreground",
  );

  const Icon = resultIcon !== undefined ? resultIcon : Check;

  if (error) {
    return (
      <View className={className}>
        <ChevronRight size={20} className="shrink-0" />
        {/* {error} */}
        <Text className={textClassName}>
          Error occured while performing action
        </Text>
      </View>
    );
  }

  if (!error && isLoading) {
    return (
      <View className={className}>
        <ActivityIndicator size={20} className="shrink-0 text-orange-500" />
        <Text className={textClassName}>{loadingTitle}</Text>
      </View>
    );
  }

  if (!isLoading && resultTitle) {
    return (
      <View className={cn(className, resultClassName)}>
        {Icon && <Icon size={20} stroke="#0f0" className="shrink-0" />}
        <Text className={textClassName}>{resultTitle}</Text>
      </View>
    );
  }

  return null;
}
