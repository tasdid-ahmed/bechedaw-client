"use client";

import Link from "next/link";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

/** Keeps the menu and footer usable when the listings cannot be loaded. */
export default function PublicError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage as="div" icon={TriangleAlert} title="This page could not load" message="Check your connection, then try again.">
      <Button onClick={() => retry()}>Try again</Button>
      <Button asChild variant="outline">
        <Link href="/">Back to homepage</Link>
      </Button>
    </StatusPage>
  );
}
