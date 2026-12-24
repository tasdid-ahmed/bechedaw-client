import type { LucideIcon } from "lucide-react";

type Props = { icon: LucideIcon; title: string; message?: string; children?: React.ReactNode };

/** `children` is the button for the next step, when there is one. */
export function EmptyState({ icon: Icon, title, message, children }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-4 py-14 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-6 text-muted-foreground" />
      </div>
      <p className="font-semibold">{title}</p>
      {message ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p> : null}
      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  );
}