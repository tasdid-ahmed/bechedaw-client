import Link from "next/link";
import { Ban } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Account banned" };

export default function BannedPage() {
  return (
    <StatusPage
      icon={Ban}
      title="Your account has been banned"
      message="An administrator has restricted this account. Please contact support if you believe this is a mistake."
    >
      <Button asChild variant="outline">
        <Link href="/contact">Contact support</Link>
      </Button>
    </StatusPage>
  );
}