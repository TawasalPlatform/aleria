import {
  generateChatInviteToken,
  getChatWithRights,
  setChatUserRole,
} from "@/app/chats/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import { Chat, ChatRoles, ChatUser, User } from "@aleria/db";
import { PortalHost } from "@rn-primitives/portal";
import { useLocalSearchParams } from "expo-router";
import { Copy, RefreshCw } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { useColorScheme, View } from "react-native";
import { FullWindowOverlay } from "react-native-screens";

interface RoleOption {
  value: ChatRoles;
  label: string;
}

const CUSTOM_PORTAL_HOST_NAME = "invite-modal";

function getEmailAbbreviation(email: string): string {
  const localPart = email.split("@")[0];
  const cleanedPart = localPart.replace(/[^a-zA-Z0-9]/g, "");
  return cleanedPart.substring(0, 2);
}

function getLinks(inviteToken: string): {
  joinLink: string;
  displayLink: string;
} {
  if (global.window) {
    const BASE_URL = "aleria.cloud";
    const joinLink = `https://${BASE_URL}/i/${inviteToken}`;
    const displayLink = `${BASE_URL}/i/${inviteToken}`;

    return { joinLink, displayLink };
  }

  return { joinLink: "", displayLink: "" };
}

export default function InviteModal() {
  const {
    id,
    chat: chatString,
    owner: userString,
    users: usersString,
  } = useLocalSearchParams();
  const t = useTranslations();
  const colorScheme = useColorScheme();

  const owner: User = JSON.parse(userString as string);
  const users: ChatUser[] = usersString
    ? JSON.parse(usersString as string)
    : [];

  const [chat, setChat] = useState<Chat>(JSON.parse(chatString as string));

  async function handleGenerateToken(role: ChatRoles) {
    await generateChatInviteToken({ chatId: chat.id, role });
    await setChat(await getChatWithRights(id as string));
  }

  useEffect(() => {
    if (!chat.inviteToken) {
      handleGenerateToken("chat");
    }
  }, []);

  const { joinLink, displayLink } = getLinks(chat.inviteToken!);

  const roleOptions: RoleOption[] = [
    { value: "chat", label: t.notes.share.canChat },
    { value: "read", label: t.notes.share.readOnly },
  ];

  return (
    <>
      <View className="flex-1 p-4">
        <View className="flex flex-row items-center justify-between gap-2">
          <View className="flex-1 flex-shrink">
            <Text style={{ color: "#3B82F6" }} numberOfLines={1}>
              {displayLink.substring(0, 80)}
            </Text>
          </View>

          <View className="flex flex-row items-center gap-2">
            <Select
              defaultValue={roleOptions[0]}
              onValueChange={async (option) => {
                await handleGenerateToken(option?.value as ChatRoles);
              }}
            >
              <SelectTrigger className="w-24 gap-2 border-0 p-0.5 text-right focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
                <SelectValue placeholder="Select" className="text-foreground" />
              </SelectTrigger>
              <SelectContent portalHost={CUSTOM_PORTAL_HOST_NAME}>
                {roleOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    label={option.label}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <View className="flex flex-row gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="shrink-0 hover:bg-transparent"
                onPress={() => copyToClipboard(joinLink)}
              >
                <Copy size={16} color={Colors[colorScheme ?? "dark"].text} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-muted-foreground shrink-0 hover:bg-transparent"
                onPress={() => handleGenerateToken("chat")}
              >
                <RefreshCw
                  size={16}
                  color={Colors[colorScheme ?? "dark"].text}
                />
              </Button>
            </View>
          </View>
        </View>

        <Separator className="my-3" />

        <View className="space-y-2">
          <View className="flex flex-col items-start gap-4">
            <View className="flex w-full flex-row items-center justify-between space-x-1 rtl:space-x-reverse">
              <View className="flex flex-row items-center gap-2">
                <Avatar alt={owner.email} className="h-9 w-9">
                  <AvatarFallback>
                    <Text>{getEmailAbbreviation(owner.email || "")}</Text>
                  </AvatarFallback>
                </Avatar>
                <View>
                  <Text className="text-muted-foreground text-sm">
                    {owner.email}
                  </Text>
                </View>
              </View>
              <Text className="text-sm font-semibold">
                {t.notes.share.owner}
              </Text>
            </View>
            {users?.map(({ user, userId, role }) => (
              <View
                key={userId}
                className="flex items-center justify-between space-x-1 rtl:space-x-reverse"
              >
                <View className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Avatar alt={user.email} className="h-9 w-9">
                    <AvatarFallback>
                      {getEmailAbbreviation(user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <View>
                    <Text className="text-muted-foreground text-sm">
                      {user.email}
                    </Text>
                  </View>
                </View>
                <Select
                  value={roleOptions.find((opt) => opt.value === role)}
                  onValueChange={async (option) => {
                    await setChatUserRole({
                      chatId: chat.id,
                      role: option?.value as ChatRoles,
                      userId,
                    });
                    setChat(await getChatWithRights(id as string));
                  }}
                >
                  <SelectTrigger className="flex w-auto gap-2 border-none p-0.5 focus:ring-transparent focus-visible:ring-0 focus-visible:ring-offset-0">
                    <SelectValue
                      placeholder="Select"
                      className="text-foreground"
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        label={option.label}
                        value={option.value}
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </View>
            ))}
          </View>
        </View>
      </View>
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </>
  );
}
