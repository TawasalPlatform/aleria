import { SubmitButton } from "@/components/submit-button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/hono-client";
import { useTranslations } from "@/lib/i18n/provider";
import { signOut } from "@/lib/session/actions";
import { router, Stack } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DeleteAccount() {
  const t = useTranslations();
  const reasons = [
    t.accountDeleteIDontLike,
    t.accountDeleteExpensive,
    t.accountDeleteOther,
  ];
  const deleteAccount = async () => {
    const res = await api().users["delete-account"].$post();
    const response = await res.text();
    console.log(response);
    signOut();
    router.replace("/auth/sign-in");
  };
  const insets = useSafeAreaInsets();
  const contentInsets = {
    top: insets.top,
    bottom: insets.bottom,
    left: 12,
    right: 12,
  };

  return (
    <View className="flex h-full flex-col gap-4 px-3">
      <Stack.Screen
        options={{
          headerTitle: t.deleteAccount as string,
        }}
      />

      <Text className="text-foreground text-xl">
        {t.deleteAccountDescription}
      </Text>

      <Select>
        <SelectTrigger className="w-full">
          <SelectValue
            className="text-muted-foreground native:text-lg text-sm"
            placeholder={t.accountDeleteReason}
          />
        </SelectTrigger>
        <SelectContent insets={contentInsets} className="mt-1 w-full">
          <SelectGroup>
            {reasons.map((reason) => (
              <SelectItem key={reason} label={reason} value={reason}>
                {reason}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <View className="flex gap-4">
        <SubmitButton variant="destructive" action={deleteAccount}>
          <Text className="text-destructive-foreground">{t.deleteAccount}</Text>
        </SubmitButton>
      </View>
    </View>
  );
}
