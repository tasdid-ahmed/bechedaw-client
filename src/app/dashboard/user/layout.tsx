import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "seller") redirect("/dashboard/seller");
  if (user.role !== "user") redirect("/unauthorized");
  return <>{children}</>;
}