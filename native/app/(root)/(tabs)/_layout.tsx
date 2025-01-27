import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useTranslations } from "@/lib/i18n/provider";
import {
  Calendar,
  ChartNoAxesGantt,
  GalleryHorizontalEnd,
  Pencil,
  User2,
} from "@/lib/icons";
import { Tabs } from "expo-router";
import React from "react";
// @ts-ignore
import Logo from "../../../assets/images/aleria.svg";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const t = useTranslations();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
      }}
      initialRouteName="index"
    >
      <Tabs.Screen
        name="workspaces/index"
        options={{
          title: "feed",
          tabBarIcon: ({ color }) => (
            <ChartNoAxesGantt size={18} stroke={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="dataroom/index"
        options={{
          title: "workspaces",
          tabBarIcon: ({ color }) => (
            <GalleryHorizontalEnd size={18} stroke={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="index"
        options={{
          title: "aleria",
          tabBarIcon: ({ color }) => (
            <Logo width={18} height={18} fill={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="calendar/index"
        options={{
          title: "calendar",
          tabBarIcon: ({ color }) => <Calendar size={18} stroke={color} />,
        }}
      />

      <Tabs.Screen
        name="notes/index"
        options={{
          title: "notes",
          tabBarIcon: ({ color }) => <Pencil size={18} stroke={color} />,
        }}
      />

      <Tabs.Screen
        name="settings/index"
        options={{
          title: "me",
          tabBarIcon: ({ color }) => <User2 size={18} stroke={color} />,
        }}
      />
    </Tabs>
  );
}
