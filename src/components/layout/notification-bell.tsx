"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiQuery } from "@/hooks/use-api-query";
import type { ApiOne, AppNotification } from "@/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type Payload = ApiOne<{ items: AppNotification[]; unreadCount: number }>;

export function NotificationBell() {
  const router = useRouter();
  const { data, reload } = useApiQuery<Payload>("/notifications");

  // Light polling keeps the badge fresh without websockets.
  useEffect(() => {
    const id = window.setInterval(reload, 60_000);
    return () => window.clearInterval(id);
  }, [reload]);

  const items = data?.data.items ?? [];
  const unread = data?.data.unreadCount ?? 0;

  async function openNotification(item: AppNotification) {
    if (!item.isRead) {
      await apiFetch(`/notifications/${item.id}/read`, { method: "PATCH" }).catch(() => undefined);
      reload();
    }
    if (item.link) router.push(item.link);
    // The event may have changed this user's role or seller status, which the shared layout still shows.
    router.refresh();
  }

  async function markAllRead() {
    await apiFetch("/notifications/read-all", { method: "PATCH" }).catch(() => undefined);
    reload();
  }

  return (
    <DropdownMenu onOpenChange={(open) => open && reload()}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unread} unread)`}>
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-[#f2664f] px-1 text-[10px] font-bold leading-4 text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="text-sm font-semibold">Notifications</p>
          {unread > 0 ? (
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={markAllRead}>
              Mark all read
            </Button>
          ) : null}
        </div>
        <div className="max-h-96 overflow-y-auto p-1">
          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">No notifications yet.</p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => openNotification(item)}
                className="flex cursor-pointer flex-col items-start gap-0.5 whitespace-normal rounded-lg px-3 py-2"
              >
                <span className="flex w-full items-center gap-2">
                  <span className={cn("size-2 shrink-0 rounded-full", item.isRead ? "bg-transparent" : "bg-[#f2664f]")} />
                  <span className="text-sm font-semibold">{item.title}</span>
                </span>
                <span className="line-clamp-2 pl-4 text-xs text-muted-foreground">{item.message}</span>
                <span className="pl-4 text-[11px] text-muted-foreground/70">{formatDate(item.createdAt)}</span>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}