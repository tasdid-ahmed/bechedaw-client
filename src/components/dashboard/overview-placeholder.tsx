import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function OverviewPlaceholder({ items }: { items: string[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item}>
          <CardHeader>
            <CardDescription>{item}</CardDescription>
            <CardTitle className="text-3xl">-</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Statistics arrive in a later phase.</CardContent>
        </Card>
      ))}
    </div>
  );
}