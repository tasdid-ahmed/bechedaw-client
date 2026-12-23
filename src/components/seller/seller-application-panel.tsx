"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, ShieldAlert, Store } from "lucide-react";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDate } from "@/lib/format";
import type { ApiOne, SellerApplication } from "@/types";
import { SellerApplicationForm } from "@/components/seller/seller-application-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function IconBox({ icon: Icon }: { icon: typeof Clock }) {
  return (
    <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-accent">
      <Icon className="size-6" />
    </div>
  );
}

/** Shared by the buyer "Become a Seller" page and the seller dashboard status page. */
export function SellerApplicationPanel({ role }: { role: "user" | "seller" }) {
  const router = useRouter();
  const { data, loading, error, reload } = useApiQuery<ApiOne<SellerApplication | null>>("/seller-applications/me");
  const application = data?.data ?? null;

  function handleSubmitted() {
    reload();
    router.refresh();
  }

  if (loading && !data) return <Skeleton className="mx-auto h-72 max-w-2xl rounded-xl" />;

  if (error && !data) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle>We could not load your application</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={reload}>Try again</Button>
        </CardContent>
      </Card>
    );
  }

  if (application?.status === "pending") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <IconBox icon={Clock} />
          <CardTitle className="text-2xl">Your application is under review</CardTitle>
          <CardDescription>
            An administrator will review your request. You will get a notification as soon as there is a decision. Until then you can browse and
            buy like any other member.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 rounded-xl border bg-muted/40 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Business name</dt>
              <dd className="font-medium">{application.businessName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Submitted</dt>
              <dd className="font-medium">{formatDate(application.createdAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Description</dt>
              <dd>{application.businessDescription}</dd>
            </div>
          </dl>
          <Button asChild variant="outline">
            <Link href="/listings">Browse listings</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const rejected = application?.status === "rejected";

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <IconBox icon={rejected ? ShieldAlert : Store} />
        <CardTitle className="text-2xl">
          {rejected
            ? "Your application was rejected"
            : role === "seller"
              ? "Complete your seller application"
              : "Apply to become a seller"}
        </CardTitle>
        <CardDescription>
          {rejected
            ? `${application?.rejectionReason ? `Reason: ${application.rejectionReason}. ` : ""}You can fix the details and apply again.`
            : role === "seller"
              ? "Your seller account needs admin approval. Add your business details and a document to start the review."
              : "Tell us about your business. After an admin approves you, you can create listings and receive orders."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SellerApplicationForm
          onSubmitted={handleSubmitted}
          defaults={
            application
              ? { businessName: application.businessName, businessDescription: application.businessDescription }
              : undefined
          }
        />
      </CardContent>
    </Card>
  );
}