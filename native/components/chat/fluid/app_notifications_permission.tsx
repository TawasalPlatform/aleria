import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

export const app_notifications_permission = () => {
  return (
    <Button
      size="lg"
      className="flex-2 rounded-2xl"
      onPress={() => {
        // requestPermissions().finally(updateStatus);
      }}
    >
      <Text className="">allow notifications</Text>
    </Button>
  );
};
