import Link from "next/link";
import { Clock, ShieldAlert } from "lucide-react";
import type { SellerStatus } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SellerStatusCard({ status }: { status: SellerStatus | null }) {
  const rejected = status === "rejected";
  const Icon = rejected ? ShieldAlert : Clock;

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-accent">
          <Icon className="size-6" />
        </div>
        <CardTitle className="text-2xl">
          {rejected ? "Your seller application was rejected" : "Your seller account is pending approval"}
        </CardTitle>
        <CardDescription>
          {rejected
            ? "An administrator reviewed your seller request and could not approve it. You can still browse and buy on Bechedaw.com."
            : "An administrator needs to approve your account before you can create listings. Until then you can browse and buy like any other member."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/listings">Browse listings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/seller/purchases">My purchases</Link>
        </Button>
      </CardContent>
    </Card>
  );
}