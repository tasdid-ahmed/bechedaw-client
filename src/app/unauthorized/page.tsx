import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <StatusPage
      icon={ShieldAlert}
      title="Access denied"
      message="You do not have permission to view this page. If you think this is a mistake, sign in with the right account."
    >
      <Button asChild>
        <Link href="/dashboard">Go to my dashboard</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/">Back to homepage</Link>
      </Button>
    </StatusPage>
  );
}