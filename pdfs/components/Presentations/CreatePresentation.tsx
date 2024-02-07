"use client";

import { Plus } from "lucide-react"

export function CreatePresentation({onSubmit}: {onSubmit: () => void}) {

  return (
      <div onClick={onSubmit} className="bg-white shadow-lg rounded-lg p-6 transition duration-300 transform hover:scale-105 cursor-pointer dark:bg-card">
        <div className="flex gap-2 items-center">
          <Plus size={25} />
          <h2 className="flex text-xl font-bold">Create new presentation</h2>
        </div>
      </div>
  )
}