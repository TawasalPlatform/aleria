import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { getSession, signOut } from "@/hooks/session";
import { router } from "expo-router";
import { View } from "react-native";

export default function HomeScreen() {
  const session = getSession();
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>
        user.id: {session?.user?.id}
        {"\n"}
        user.email: {session?.user?.email}
      </Text>
      <Button
        variant="secondary"
        onPress={() => {
          signOut();
          router.replace("/sign-in");
        }}
      >
        <Text>Sign Out</Text>
      </Button>
    </View>
  );
}
