import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { signIn } from "@/hooks/session";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Input } from "~/components/ui/input";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View className="align-center flex-1 justify-center gap-2 px-4">
      <Text className="text-center text-2xl font-semibold">
        login to aleria
      </Text>
      <Input
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="email"
        value={email}
        onChangeText={(text) => setEmail(text)}
      />
      <Input
        placeholder="password"
        value={password}
        secureTextEntry
        onChangeText={(text) => setPassword(text)}
      />
      <Button
        onPress={async () => {
          await signIn(email, password);
          // Navigate after signing in. You may want to tweak this to ensure sign-in is
          // successful before navigating.
          router.replace("/");
        }}
      >
        <Text>Sign In</Text>
      </Button>
    </View>
  );
}
