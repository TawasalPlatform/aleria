import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { urls } from "@/lib/env";
import { signOut } from "@/lib/session/actions";
import { router } from "expo-router";
import { useSearchParams } from "expo-router/build/hooks";
import React, { useState } from "react";
import { Text, View } from "react-native";

export default function ConfigPage() {
  const params = useSearchParams();
  console.log(params);
  const [ws, setWs] = useState(params.get("ws") || urls().ws);
  const [api, setApi] = useState(params.get("api") || urls().api);
  const [upload, setUpload] = useState(params.get("upload") || urls().upload);
  const [jobs, setJobs] = useState(params.get("jobs") || urls().jobs);
  const [orb, setOrb] = useState(params.get("orb") || urls().orb);

  return (
    <View className="gap-4 px-4 py-6">
      <View className="grid gap-2">
        <Text className="text-white">api</Text>
        <Input value={api} onChangeText={setApi} />
      </View>
      <View className="grid gap-2">
        <Text className="text-white">ws</Text>
        <Input value={ws} onChangeText={setWs} />
      </View>
      <View className="grid gap-2">
        <Text className="text-white">upload</Text>
        <Input value={upload} onChangeText={setUpload} />
      </View>
      <View className="grid gap-2">
        <Text className="text-white">jobs</Text>
        <Input value={jobs} onChangeText={setJobs} />
      </View>
      <View className="grid gap-2">
        <Text className="text-white">orb</Text>
        <Input value={orb} onChangeText={setOrb} />
      </View>
      <SubmitButton
        action={async () => {
          urls().setup({
            ws,
            api,
            upload,
            jobs,
            orb,
          });
          signOut();
          router.replace("/auth/sign-in");
        }}
      >
        <Text>apply config</Text>
      </SubmitButton>
      <SubmitButton
        className="bg-destructive"
        action={() => {
          urls().reset();
          signOut();
          router.replace("/auth/sign-in");
        }}
      >
        <Text>reset config</Text>
      </SubmitButton>
    </View>
  );
}
