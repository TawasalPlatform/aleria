"use client";

import { Input, InputProps } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { MouseEvent, useState } from "react";

export function SecretInput(props: InputProps) {
  const [passwordVisible, setVisible] = useState<boolean>(false);

  const handleShowPassword = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setVisible(!passwordVisible);
  };
  return (
    <div className="relative flex items-center">
      <Input {...props} type={passwordVisible ? "text" : "password"} />
      <button
        type="button"
        className="absolute right-3"
        onClick={(e) => handleShowPassword(e)}
      >
        {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}
