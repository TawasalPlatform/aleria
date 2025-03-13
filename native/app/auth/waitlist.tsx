import { SubmitButton } from "@/components/submit-button";
import { Text } from "@/components/ui/text";
import { signOut } from "@/lib/session/actions";
import { useSession } from "@/lib/session/provider";
import { Redirect, router } from "expo-router";
import { View } from "react-native";

export default function Waitlist() {
  const { session } = useSession();

  if (!session?.user) {
    return <Redirect href={"/auth/sign-in"} />;
  }
  if (session.roles.length > 0) {
    return <Redirect href={"/"} />;
  }

  return (
    <View className="w-full p-8">
      <View className="mx-auto flex h-full w-full flex-col justify-center">
        <Text className="mb-2 text-center text-2xl font-semibold tracking-tight">
          we added{" "}
          <Text className="text-primary text-2xl font-semibold">
            {session.user?.email}
          </Text>{" "}
          to waitlist
        </Text>
        <Text className="mb-4 text-center">expect email with invitation</Text>
        <SubmitButton
          action={() => {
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
