import { requireBuyer } from "@/lib/session";

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  await requireBuyer();
  return <>{children}</>;
}