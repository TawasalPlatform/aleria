import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { isDev, toggleEnvironment, urls } from "@/lib/env";
import TextLogo from "@/lib/icons/TextLogo";
import { useState } from "react";
import { Alert, Pressable, TouchableOpacity, View } from "react-native";

// @ts-ignore
import Logo from "@/assets/images/aleria.svg";

export default function AuthForm(props: {
  authAction: (email: string, password: string) => Promise<unknown>;
  title: string;
  actionTitle: string;
  secondaryTitle: string;
  secondaryAction: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();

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
        <View className="flex flex-row items-center justify-center gap-2 pb-4">
          <Logo height={32} width={32} />
          <TextLogo height={40} width={92} />
        </View>
      </Pressable>
      <Text className="text-center text-lg">{props.title}</Text>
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
          setError(undefined);
          try {
            await props.authAction(email, password);
          } catch (e: any) {
            console.log("cant login", { e });
            setError(e.message);
          }
        }}
      >
        <Text>{props.actionTitle}</Text>
      </Button>
      {error && <Text className="text-destructive py-2 text-lg">{error}</Text>}

      <TouchableOpacity onPress={props.secondaryAction}>
        <Text className="text-primary text-center text-lg">
          {props.secondaryTitle}
        </Text>
      </TouchableOpacity>
      {isDev() && <Text>{JSON.stringify(urls(), null, 2)}</Text>}
    </View>
  );
}
