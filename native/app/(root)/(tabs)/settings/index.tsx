import { updateUserSettings } from "@/app/users/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { getEnvironment, urls } from "@/lib/env";
import { ChevronRight } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { signOut } from "@/lib/session/actions";
import { useSettings } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import DeviceInfo from "react-native-device-info";

export default function HomeScreen() {
  const session = getSession();
  const { toggleColorScheme } = useColorScheme();
  const { settings, setSettings, voiceType, setVoiceType } = useSettings();
  const [debugCounter, setDebugCounter] = useState(0);

  const toggleVoice = async (voiceActivated: boolean) => {
    const updatedSettings = await updateUserSettings({
      ...settings,
      voiceActivated,
    });

    if (updatedSettings) {
      setSettings(updatedSettings);
    }
  };

  return (
    <View className="flex h-full flex-col px-3">
      <View className="mb-10 flex flex-row justify-between gap-2">
        <Pressable
          onPress={() => {
            setDebugCounter((c) => c + 1);
          }}
        >
          <HeaderTitle paths={[{ title: session?.user?.email ?? "Hello!" }]} />
        </Pressable>
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            signOut();
            router.replace("/auth/sign-in");
          }}
        >
          <Text>sign out</Text>
        </Button>
      </View>

      <View className="flex gap-4">
        {/* <Link
          href="/settings/change-password"
          className="text-foreground text-2xl font-semibold"
        >
          change password <ChevronRight />
        </Link>
        <Link
          href="/settings/devices"
          className="text-foreground text-2xl font-semibold"
        >
          devices <ChevronRight />
        </Link> */}
        <Text
          className="text-2xl font-semibold"
          onPress={() => toggleColorScheme()}
        >
          toggle theme <ChevronRight />
        </Text>

        <Text
          className="text-2xl font-semibold"
          onPress={() => toggleVoice(!settings?.voiceActivated)}
        >
          {settings?.voiceActivated ? "voice enabled" : "voice disabled"}
          <ChevronRight />
        </Text>

        <Text
          className="text-2xl font-semibold"
          onPress={() => {
            setVoiceType(voiceType === "male" ? "female" : "male");
          }}
        >
          {`voice ${voiceType}`}
          <ChevronRight />
        </Text>
        {debugCounter > 5 && <DebugInfo />}
      </View>
    </View>
  );
}
const DebugInfo = () => {
  return (
    <>
      <Text>
        Environment: {getEnvironment()}
        {"\n\n"}
        Version: {DeviceInfo.getVersion()}
        {"\n"}
        Build Number: {DeviceInfo.getBuildNumber()}
        {"\n"}
        Installer: {DeviceInfo.getInstallerPackageNameSync()}
        {"\n\n"}
        www: {urls().www}
        {"\n"}
        ws: {urls().ws}
        {"\n"}
        api: {urls().api}
        {"\n"}
        upload: {urls().upload}
        {"\n"}
        jobs: {urls().jobs}
        {"\n"}
      </Text>
    </>
  );
};
