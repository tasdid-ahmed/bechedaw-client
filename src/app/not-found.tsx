import Link from "next/link";
import { Compass } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusPage icon={Compass} title="Page not found" message="The page you are looking for does not exist or has been moved.">
      <Button asChild>
        <Link href="/">Back to homepage</Link>
      </Button>
    </StatusPage>
  );
}