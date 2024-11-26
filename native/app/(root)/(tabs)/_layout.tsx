import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  Calendar,
  ChartNoAxesGantt,
  GalleryHorizontalEnd,
  Pencil,
  User,
} from "@/lib/icons";
import { Tabs } from "expo-router";
import React from "react";
// @ts-ignore
import Logo from "../../../assets/images/aleria.svg";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
      }}
    >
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
        name="workspaces/index"
        options={{
          title: "workspaces",
          tabBarIcon: ({ color }) => (
            <ChartNoAxesGantt size={18} stroke={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="dataroom/index"
        options={{
          title: "dataroom",
          tabBarIcon: ({ color }) => (
            <GalleryHorizontalEnd size={18} stroke={color} />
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
          title: "you",
          tabBarIcon: ({ color }) => <User size={18} stroke={color} />,
        }}
      />
    </Tabs>
  );
}
