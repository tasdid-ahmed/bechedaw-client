import type { LucideIcon } from "lucide-react";

/** Use `as="div"` inside a layout that already has a <main>. */
export function StatusPage({
  as: Wrapper = "main",
  icon: Icon,
  title,
  message,
  children,
}: {
  as?: "main" | "div";
  icon: LucideIcon;
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <Wrapper className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary text-accent">
          <Icon className="size-8" />
        </div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-3 text-muted-foreground">{message}</p>
        {children ? <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div> : null}
      </div>
    </Wrapper>
  );
}