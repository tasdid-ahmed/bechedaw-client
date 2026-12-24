import { redirect } from "next/navigation";
import { dashboardPathFor } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";

/** Target of every "Start Selling" button: sends each visitor to the right step. */
export default async function BecomeSellerEntryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/register?role=seller");
  redirect(user.role === "user" ? "/dashboard/user/become-seller" : dashboardPathFor(user.role));
}
