import { updateUserSettings } from "@/app/users/actions";
import { HeaderTitle } from "@/components/header-title";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { getEnvironment, urls } from "@/lib/env";
import { ChevronRight } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { signOut } from "@/lib/session/actions";
import { useSettings } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { router } from "expo-router";
import React, { ReactNode, useState } from "react";
import {
  Alert,
  Appearance,
  Pressable,
  TouchableOpacity,
  View,
  useColorScheme as useRNColorScheme,
} from "react-native";
import DeviceInfo from "react-native-device-info";

export default function HomeScreen() {
  const session = getSession();
  const colorScheme = useColorScheme();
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
      <View className="my-10 flex flex-row justify-between gap-2">
        <Pressable
          onPress={() => {
            setDebugCounter((c) => c + 1);
          }}
        >
          <HeaderTitle paths={[{ title: session?.user?.email ?? "Hello!" }]} />
        </Pressable>
      </View>

      <View className="flex gap-4">
        <SettingsTitle title="voice" />
        <SettingsItem
          title="active"
          value={
            <Switch
              checked={settings?.voiceActivated ?? true}
              onCheckedChange={(v) => toggleVoice(v)}
            />
          }
        />

        {settings?.voiceActivated && (
          <SettingsItem
            onClick={() => {
              setVoiceType(voiceType === "male" ? "female" : "male");
            }}
            title="type"
            value={voiceType}
          />
        )}
        <SettingsTitle title="appearance" />
        <SettingsItem
          onClick={() => colorScheme.toggleColorScheme()}
          title="theme"
          value={colorScheme.setting}
        />

        <SettingsTitle title="account" />

        <SettingsItem
          title="logout"
          value={<ChevronRight className="text-foreground" />}
          onClick={() => {
            Alert.alert("Logout", "Are you sure you want to logout?", [
              {
                text: "Cancel",
                style: "cancel",
              },
              {
                text: "Logout",
                onPress: () => {
                  signOut();
                  router.replace("/auth/sign-in");
                },
              },
            ]);
          }}
        />

        <SettingsItem
          title="delete account"
          value={<ChevronRight className="text-foreground" />}
          onClick={() => router.navigate("/settings/delete-account")}
        />

        {debugCounter > 5 && <DebugInfo />}
      </View>
    </View>
  );
}

const SettingsTitle = (props: { title: string }) => {
  return <Text className="mt-2 text-2xl font-semibold">{props.title}</Text>;
};

const SettingsItem = (props: {
  title: string;
  value: ReactNode;
  onClick?: () => void;
}) => {
  return (
    <TouchableOpacity onPress={props.onClick}>
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-semibold" onPress={props.onClick}>
          {props.title}
        </Text>
        <View className="flex-row items-center">
          {typeof props.value === "string" ? (
            <>
              <Text className="text-lg">{props.value}</Text>
              <ChevronRight className="text-foreground" />
            </>
          ) : (
            props.value
          )}
        </View>
      </View>
      <View className="bg-red h-1 w-5" />
    </TouchableOpacity>
  );
};

const DebugInfo = () => {
  const scheme = useColorScheme();
  return (
    <>
      <Text className="text-xl">Theme</Text>
      <Text>appearance: {scheme.colorScheme}</Text>
      <Text>setting: {scheme.setting}</Text>
      <Text>appearance: {Appearance.getColorScheme()}</Text>
      <Text>useColorScheme: {useRNColorScheme()}</Text>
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
