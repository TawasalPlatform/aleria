"use client"

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { savePresentationToPDF } from "@/lib/saveToPDF";
import React, { useState } from "react";
import { updateTitle } from "@/app/actions";
import { toast } from "sonner";
import { Presentation } from "@/types/common";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { usePathname } from 'next/navigation';
import { SaveEditedSlide } from "@/components/Presentations/SaveEditedSlide";

export const PresentationEditorHeader = ({presentation}: {presentation: Presentation}) => {
  const [title, setTitle] = useState<string>(presentation.title);
  const pathname = usePathname();
  const router = useRouter();
  const slide_id = pathname.split('/')[3];

  const handleChangeTitle = async () => {
    try {
      await updateTitle(title, presentation.id);
      toast(`Title updated to ${title}`);
      router.refresh();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <div className="bg-card p-4">
      <div className="flex gap-2 items-center mb-2">
        <Button
          onClick={() => router.push('/')}
          variant="outline"
        >
          <ChevronLeft size={20} />
          Back
        </Button>
        <Input
          className="text-xl font-bold"
          onChange={e => setTitle(e.target.value)}
          value={title}
          onBlur={handleChangeTitle}
        />
        <Button
          variant="outline"
          className="bg-primary"
          onClick={() => savePresentationToPDF(presentation, slide_id)}
        >
          Save pdf
        </Button>
      </div>
    </div>
  )
}