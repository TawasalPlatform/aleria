import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

const inputClassName =
  "border-0 bg-background text-md ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md px-3 focus-visible:outline-none";

export function AddLink({
  folder,
  onIngestUrls,
}: {
  onIngestUrls: (urls: string[], path?: string) => void;
  folder?: StrippedDoc;
}) {
  const [url, setUrl] = useState<string>("");
  const t = useTranslations();

  return (
    <View className="w-full flex-row items-center">
      <View className={cn(inputClassName, "flex-row items-center gap-2")}>
        {/* <LinkIcon size={16} className="text-muted-foreground" stroke="#000" /> */}
        <Input
          placeholder={t.dataroom.addLink}
          onChangeText={(text) => setUrl(text)}
          className="flex-1 rounded-xl border-none bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <Button
          variant="ghost"
          onPress={() => {
            if (url && url.length > 0) {
              onIngestUrls([url], folder?.filePath);
            }
          }}
          className="hover:text-primary pl-1 pr-0 hover:bg-transparent"
        >
          <ChevronRight size={16} stroke="#000" />
        </Button>
      </View>
    </View>
  );
}
