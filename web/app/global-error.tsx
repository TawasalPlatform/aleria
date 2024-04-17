"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-secondary">
      <div className="text-center p-6 bg-card shadow-md rounded-lg max-w-md mx-auto">
        <div className="mb-4">
          <RefreshCcw className="mx-auto text-primary" size={50} />
        </div>
        <h2 className="text-2xl font-semibold mb-4 text-foreground">
          Oops! Something went wrong.
        </h2>
        <p className="mb-4 text-foreground">
          We&apos;re sorry for the inconvenience.
        </p>
        {error.digest && (
          <p className="text-sm text-foreground mb-4">
            Error Code: {error.digest}
          </p>
        )}
        <Button
          className="inline-flex items-center justify-center bg-primary hover:opacity-80 text-card font-medium py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          onClick={() => reset()}
        >
          <RefreshCcw className="mr-2" size={16} />
          Try Again
        </Button>
      </div>
    </div>
  );
}
