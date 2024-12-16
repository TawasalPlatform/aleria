import { SubmitButton } from "@/components/submit-button";
import { Toolbar } from "@/components/toolbar";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/hono-client";
import { signOut } from "@/lib/session/actions";
import { router } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const reasons = ["I don't like the app", "It's too expensive", "Other"];
export default function DeleteAccount() {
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
      <Toolbar title="delete account" />
      <Text className="text-foreground">
        This action is irreversible, your account will be deleted immediately
        without option to restore your data.
        {"\n\n"}
        Only proceed if you understand the consequences.
        {"\n\n"}
        You can leave a feedback on why you are deleting your account.
      </Text>
      <Select>
        <SelectTrigger className="w-full">
          <SelectValue
            className="text-foreground native:text-lg text-sm"
            placeholder="Reason (optional)"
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
        <SubmitButton variant="destructive" size="lg" action={deleteAccount}>
          <Text className="text-lg text-white">Delete account</Text>
        </SubmitButton>
      </View>
    </View>
  );
}
