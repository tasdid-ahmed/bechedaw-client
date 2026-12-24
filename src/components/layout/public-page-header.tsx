export function PublicPageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-8 max-w-2xl">
      <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
      {description ? <p className="mt-2 text-muted-foreground">{description}</p> : null}
    </header>
  );
}
