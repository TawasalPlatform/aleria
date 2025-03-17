"use client";

import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-secondary flex h-screen flex-col items-center justify-center">
      <div className="bg-card mx-auto max-w-md rounded-lg p-6 text-center shadow-md">
        <div className="mb-4">
          <RefreshCcw className="text-primary mx-auto" size={50} />
        </div>
        <h2 className="text-foreground mb-4 text-2xl font-semibold">
          Oops! Something went wrong.
        </h2>
        <p className="text-foreground mb-4">
          We&apos;re sorry for the inconvenience.
        </p>
        {error.digest && (
          <p className="text-foreground mb-4 text-sm">
            Error Code: {error.digest}
          </p>
        )}
        <Button
          className="bg-primary text-card focus:shadow-outline focus:outline-hidden inline-flex items-center justify-center rounded px-4 py-2 font-medium hover:opacity-80"
          onClick={() => reset()}
        >
          <RefreshCcw className="mr-2" size={16} />
          Try Again
        </Button>
      </div>
    </div>
  );
}
