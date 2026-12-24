import Link from "next/link";
import { Compass } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

/** Shown for a listing or category that does not exist, with the site's menu and footer still in place. */
export default function PublicNotFound() {
  return (
    <StatusPage
      as="div"
      icon={Compass}
      title="We can't find that"
      message="It may have been removed by the seller, or the link is wrong."
    >
      <Button asChild>
        <Link href="/listings">Browse listings</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/">Back to homepage</Link>
      </Button>
    </StatusPage>
  );
}
