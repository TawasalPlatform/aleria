import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useTranslations } from "@/lib/i18n/provider";
import {
  Calendar,
  ChartNoAxesGantt,
  GalleryHorizontalEnd,
  Pencil,
} from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { Tabs } from "expo-router";
import React from "react";
// @ts-ignore
import Logo from "../../../assets/images/aleria.svg";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { plan: subscription } = useSettings();
  const t = useTranslations();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
      }}
      initialRouteName="feed/index"
    >
      <Tabs.Screen
        name="workspaces/index"
        options={{
          title: "workspaces",
          tabBarIcon: ({ color }) => (
            <GalleryHorizontalEnd size={18} stroke={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="templates/index"
        options={{
          tabBarButton: () => null,
        }}
      />

      <Tabs.Screen
        name="workspaces/pinned"
        options={{
          tabBarButton: () => null,
        }}
      />

      <Tabs.Screen
        name="dataroom/index"
        options={{
          title: t.dataroom,
          tabBarIcon: ({ color }) => (
            <ChartNoAxesGantt size={18} stroke={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="feed/index"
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
          title: t.calendar,
          tabBarIcon: ({ color }) => <Calendar size={18} stroke={color} />,
        }}
        redirect={subscription === "lite" || subscription === "pro"}
      />

      <Tabs.Screen
        name="notes/index"
        options={{
          title: t.notes,
          tabBarIcon: ({ color }) => <Pencil size={18} stroke={color} />,
        }}
      />
    </Tabs>
  );
}
