import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { isDev, toggleEnvironment, urls } from "@/lib/env";
import { signIn } from "@/lib/session/actions";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, View } from "react-native";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [count, setCount] = useState(0);

  return (
    <View className="align-center flex-1 justify-center gap-2 px-4">
      <Pressable
        delayLongPress={5}
        onPress={() => {
          if (count === 5) {
            setCount(0);
            const env = toggleEnvironment();
            Alert.alert(`switched to ${env}`);
          } else {
            setCount(count + 1);
          }
        }}
      >
        <Text className="text-center text-2xl font-semibold">
          login to aleria
        </Text>
      </Pressable>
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
        <Text>sign in</Text>
      </Button>

      {isDev() && <Text>{JSON.stringify(urls(), null, 2)}</Text>}
    </View>
  );
}
