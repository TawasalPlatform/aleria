import { Eye, EyeOff } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { MouseEvent, useState } from "react";
import { type TextInputProps, View } from "react-native";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function SecretInput(props: TextInputProps) {
  const [passwordVisible, setVisible] = useState<boolean>(false);

  const handleShowPassword = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setVisible(!passwordVisible);
  };

  return (
    <View className="relative flex-row items-center">
      <Input
        {...props}
        secureTextEntry={!passwordVisible}
        className={cn("flex-1", props.className)}
      />
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-1"
        onPress={(e: any) => handleShowPassword(e)}
      >
        {passwordVisible ? (
          <EyeOff size={20} className="text-muted-foreground" />
        ) : (
          <Eye size={20} className="text-muted-foreground" />
        )}
      </Button>
    </View>
  );
}
