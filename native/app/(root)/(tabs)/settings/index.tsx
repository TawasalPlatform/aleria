import { updateUserSettings } from "@/app/users/actions";
import { HeaderTitle } from "@/components/header-title";
import { Text } from "@/components/ui/text";
import { getEnvironment, urls } from "@/lib/env";
import { useTranslations } from "@/lib/i18n/provider";
import {
  getLanguageSettings,
  languages,
  setLanguageSettings,
} from "@/lib/i18n/settings";
import { ChevronForward } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { signOut } from "@/lib/session/actions";
import { useSettings } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { cn } from "@/lib/utils";
import { reloadAppAsync } from "expo";
import { router } from "expo-router";
import React, { ReactNode, useState } from "react";
import {
  Alert,
  I18nManager,
  Pressable,
  TouchableOpacity,
  View,
} from "react-native";
import DeviceInfo from "react-native-device-info";

export default function HomeScreen() {
  const t = useTranslations();
  const session = getSession();
  const colorScheme = useColorScheme();
  const languageSettings = getLanguageSettings();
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
      <Pressable
        onPress={() => {
          setDebugCounter((c) => c + 1);
        }}
      >
        <HeaderTitle paths={[{ title: session?.user?.email ?? "Hello!" }]} />
      </Pressable>

      <View className="flex gap-4">
        <SettingsTitle title={t.voice} />

        <SettingsItem
          onClick={() => {
            setVoiceType(voiceType === "male" ? "female" : "male");
          }}
          title={t.type}
          value={voiceType}
        />

        <SettingsTitle title={t.languageSettingsTitle} />

        <SettingsItem
          title={t.interface}
          value={
            (languageSettings?.lang &&
              languages[languageSettings?.lang]?.name) ??
            t.system
          }
          onClick={() => {
            const oldLang = languageSettings?.lang;
            const newLang = oldLang === "en" ? "ar" : "en";
            setLanguageSettings({
              lang: newLang,
            });
            const oldRTL = oldLang && languages[oldLang].isRTL;
            const newRTL = newLang && languages[newLang].isRTL;
            if (oldRTL !== newRTL) {
              if (languages[newLang].isRTL) {
                I18nManager.forceRTL(true);
                I18nManager.allowRTL(true);
              } else {
                I18nManager.forceRTL(false);
                I18nManager.allowRTL(false);
              }
              reloadAppAsync();
            }
          }}
        />

        <SettingsTitle title={t.account} />

        <SettingsItem
          title={t.logout}
          value={<ChevronForward className="text-foreground" />}
          onClick={() => {
            Alert.alert(t.logout, t.logoutQuestion, [
              {
                text: t.cancel,
                style: "cancel",
              },
              {
                text: t.logout,
                onPress: () => {
                  signOut();
                  router.replace("/auth/sign-in");
                },
              },
            ]);
          }}
        />

        <SettingsItem
          title={t.deleteAccount}
          value={<ChevronForward className="text-foreground" />}
          onClick={() => router.navigate("/settings/delete-account")}
          titleClassName="text-destructive"
        />
        <Version />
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
  titleClassName?: string;
  onClick?: () => void;
}) => {
  return (
    <TouchableOpacity onPress={props.onClick}>
      <View className="flex-row items-center justify-between">
        <Text
          className={cn("text-lg font-semibold", props.titleClassName)}
          onPress={props.onClick}
        >
          {props.title}
        </Text>
        <View className="flex-row items-center">
          {typeof props.value === "string" ? (
            <>
              <Text className="text-lg">{props.value}</Text>
              <ChevronForward className="text-foreground" />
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

const Version = () => {
  return (
    <Text className="text-muted-foreground text-center text-sm">
      {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
    </Text>
  );
};

const DebugInfo = () => {
  return (
    <>
      <Text>
        Environment: {getEnvironment()}
        {"\n\n"}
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
        jobs: {urls().orb}
        {"\n"}
      </Text>
    </>
  );
};
