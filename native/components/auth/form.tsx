import { SecretInput } from "@/components/secret-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { isDev, toggleEnvironment, urls } from "@/lib/env";
import TextLogo from "@/lib/icons/TextLogo";
import { useState } from "react";
import { Alert, Pressable, TouchableOpacity, View } from "react-native";
import { Link, router } from "expo-router";

// @ts-ignore
import Logo from "@/assets/images/aleria.svg";
import { useTranslations } from "@/lib/i18n/provider";

export default function AuthForm(props: {
  authAction: (email: string, password: string) => Promise<unknown>;
  title: string;
  actionTitle: string;
  secondaryTitle: string;
  secondaryAction: () => void;
}) {
  const t = useTranslations();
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
          <Logo height={47} width={53} />
          <TextLogo height={47} width={156} />
        </View>
      </Pressable>
      <Input
        className="rounded-xl"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder={t.email}
        value={email}
        onChangeText={(text) => setEmail(text)}
      />
      <SecretInput
        className="rounded-xl"
        placeholder={t.password}
        value={password}
        onChangeText={(text: string) => setPassword(text)}
      />
      <Link
        href={`/auth/forgot` as any}
        className="text-muted-foreground self-end"
      >
        forgot password?
      </Link>
      <Button
        className="mt-3 rounded-xl"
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
