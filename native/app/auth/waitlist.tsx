import { SubmitButton } from "@/components/submit-button";
import { Text } from "@/components/ui/text";
import { getSession } from "@/lib/session";
import { signOut } from "@/lib/session/actions";
import { Redirect, router } from "expo-router";
import { View } from "react-native";

export default function Waitlist() {
  const user = getSession()?.user;

  if (!user) {
    return <Redirect href={"/auth/sign-in"} />;
  }

  return (
    <View className="w-full p-8">
      <View className="mx-auto flex h-full w-full flex-col justify-center">
        <Text className="mb-2 text-center text-2xl font-semibold tracking-tight">
          we added{" "}
          <Text className="text-primary text-2xl font-semibold">
            {user?.email}
          </Text>{" "}
          to waitlist
        </Text>
        <Text className="mb-4 text-center">
          expect email with invitation in few days
        </Text>
        <SubmitButton
          formAction={() => {
            signOut();
            router.replace("/auth/sign-in");
          }}
          variant="link"
        >
          <Text>logout</Text>
        </SubmitButton>
      </View>
    </View>
  );
}
