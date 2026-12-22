"use client";

import Link from "next/link";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage icon={TriangleAlert} title="Something went wrong" message="We hit an unexpected problem. Please try again.">
      <Button onClick={reset}>Try again</Button>
      <Button asChild variant="outline">
        <Link href="/">Back to homepage</Link>
      </Button>
    </StatusPage>
  );
}