"use client";

import { useState } from "react";
import { Input } from "./input";
import { FormLabel } from "./form";
import { Button } from "./button";

export function UploadForm() {
  const [file, setFile] = useState<File>();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return;

    try {
      const data = new FormData();
      data.set("file", file);

      const res = await fetch("http://localhost:8001/v1/ingest", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: data,
      });
      // handle the error
      if (!res.ok) throw new Error(await res.text());
    } catch (e: any) {
      // Handle errors here
      console.error(e);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <FormLabel>Add files to knowledge list</FormLabel>
      <Input
        type="file"
        name="file"
        onChange={(e) => setFile(e.target.files?.[0])}
      />
      {/* <Button type="submit">Upload</Button> */}
    </form>
  );
}
