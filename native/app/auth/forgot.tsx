import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/lib/i18n/provider";
import { forgotPassword } from "@/lib/session/actions";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Forgot() {
  const t = useTranslations();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
        className="h-full w-full lg:p-8"
      >
        <View className="mx-auto flex w-full max-w-[350px] flex-1 justify-center gap-2 space-y-3">
          <Text className="text-foreground text-center text-2xl font-semibold tracking-tight md:block">
            reset password
          </Text>
          <View className="grid gap-3">
            <View className="grid gap-2">
              <Text className="sr-only">{t.email}</Text>
              <Input
                className="rounded-xl"
                id="email"
                placeholder={t.email}
                autoCapitalize="none"
                value={email}
                onChangeText={(text: string) => setEmail(text)}
              />
            </View>
            <SubmitButton
              disabled={!email}
              className="rounded-xl"
              action={async () => {
                setError(undefined);
                try {
                  const res = await forgotPassword(email);
                  if (res?.status === "success") {
                    setMessage(res?.message);
                  }
                } catch (err: any) {
                  console.log("reset password err", err);
                  setError(err.message);
                }
              }}
            >
              <Text>reset password</Text>
            </SubmitButton>
            {error && (
              <Text className="text-destructive mx-auto text-center">
                {error}
              </Text>
            )}
            {message && (
              <Text className="text-primary mx-auto text-center">
                {message}
              </Text>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
