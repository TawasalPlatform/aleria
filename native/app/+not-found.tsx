import { Text } from "@/components/ui/text";
import { Link, Stack, usePathname } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

export default function NotFoundScreen() {
  const path = usePathname();
  useEffect(() => {
    console.log("not found", { path });
  }, []);
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="flex items-center justify-center p-8">
        <Text>This screen doesn't exist.</Text>
        <Link href="/" className="mt-5 py-5">
          <Text>Go to home screen!</Text>
        </Link>
      </View>
    </>
  );
}
