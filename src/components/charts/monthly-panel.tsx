"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartColumn, Table2 } from "lucide-react";
import { formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";

type Series<T> = { key: Extract<keyof T, string>; label: string; color: string };

type Props<T extends { month: string }> = {
  title: string;
  /** The total this chart belongs to, already formatted. */
  figure?: string;
  note?: React.ReactNode;
  data: T[];
  series: Series<T>[];
  format?: (value: number) => string;
  emptyText: string;
  /** "ink" is the one dark panel that leads each dashboard. */
  tone?: "light" | "ink";
  className?: string;
};

const plain = (value: number) => value.toLocaleString("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

/** Round steps from zero to just above the highest value, five at most, and never less than one apart. */
function axisTicks(highest: number) {
  const power = 10 ** Math.floor(Math.log10(highest / 5));
  const step = Math.max(1, [1, 2, 5, 10].map((n) => n * power).find((size) => highest / size <= 5)!);
  return Array.from({ length: Math.ceil(highest / step) + 1 }, (_, index) => index * step);
}

/** Columns for the last months, with the same numbers as a table one click away. */
export function MonthlyPanel<T extends { month: string }>({
  title,
  figure,
  note,
  data,
  series,
  format = plain,
  emptyText,
  tone = "light",
  className,
}: Props<T>) {
  const [asTable, setAsTable] = useState(false);
  const ink = tone === "ink";
  const quiet = ink ? "text-white/70" : "text-muted-foreground";
  const valueOf = (row: T, key: Series<T>["key"]) => Number(row[key]);
  const highest = Math.max(...data.flatMap((row) => series.map(({ key }) => valueOf(row, key))));
  const tick = { fill: ink ? "rgb(255 255 255 / 0.7)" : "var(--muted-foreground)" };
  const ticks = highest > 0 ? axisTicks(highest) : [];

  return (
    <section
      className={cn("flex min-w-0 flex-col rounded-xl p-5", ink ? "bg-primary text-primary-foreground" : "border bg-card", className)}
    >
      <div className="flex min-h-7 items-center justify-between gap-4">
        <h2 className={figure ? cn("font-sans text-sm font-normal", quiet) : "text-lg font-semibold"}>{title}</h2>
        {highest > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAsTable(!asTable)}
            className={cn("shrink-0", ink && "text-white/80 hover:bg-white/10 hover:text-white")}
          >
            {asTable ? <ChartColumn /> : <Table2 />}
            {asTable ? "Chart" : "Table"}
          </Button>
        ) : null}
      </div>
      {figure ? <p className="mt-1 font-heading text-3xl font-bold sm:text-4xl md:text-5xl">{figure}</p> : null}
      {note ? <div className={cn("mt-1 text-sm", quiet)}>{note}</div> : null}

      {series.length > 1 && highest > 0 && !asTable ? (
        <ul className={cn("mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm", quiet)}>
          {series.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-2">
              <span className="size-2.5 rounded-xs" style={{ backgroundColor: color }} />
              {label}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto min-h-64 pt-4">
        {highest <= 0 ? (
          <p className={cn("flex h-60 items-center justify-center text-center text-sm", quiet)}>
            <span className="max-w-xs">{emptyText}</span>
          </p>
        ) : asTable ? (
          <table className="w-full text-sm">
            <thead>
              <tr className={cn("h-8 text-left", quiet)}>
                <th className="font-normal">Month</th>
                {series.map(({ key, label }) => (
                  <th key={key} className="text-right font-normal">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.month} className={cn("h-8 border-t", ink && "border-white/15")}>
                  <td>{formatMonth(row.month)}</td>
                  {series.map(({ key }) => (
                    <td key={key} className="text-right tabular-nums">
                      {format(valueOf(row, key))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ChartContainer
            config={{}}
            className={cn(
              "aspect-auto h-60 w-full",
              ink && "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-white/10",
            )}
          >
            <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barGap={2} barCategoryGap="20%" title={title}>
              <CartesianGrid vertical={false} stroke={ink ? "rgb(255 255 255 / 0.14)" : "var(--border)"} />
              <XAxis
                dataKey="month"
                tick={tick}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
                tickFormatter={(month: string) => formatMonth(month, "short")}
              />
              <YAxis
                width={40}
                tick={tick}
                tickLine={false}
                axisLine={false}
                ticks={ticks}
                domain={[0, ticks.at(-1)!]}
                tickFormatter={(value: number) => (highest >= 10_000 ? compact.format(value) : plain(value))}
              />
              <ChartTooltip
                content={({ active, label }) => {
                  const row = active ? data.find((item) => item.month === label) : undefined;
                  if (!row) return null;
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-lg">
                      <p className="mb-1 text-muted-foreground">{formatMonth(row.month)}</p>
                      {series.map(({ key, label: name, color }) => (
                        <p key={key} className="flex items-center gap-2 text-sm">
                          <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: ink ? "var(--primary)" : color }} />
                          <span className="font-semibold">{format(valueOf(row, key))}</span>
                          <span className="text-muted-foreground">{name}</span>
                        </p>
                      ))}
                    </div>
                  );
                }}
              />
              {series.map(({ key, color }) => (
                <Bar key={key} dataKey={key} fill={color} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              ))}
            </BarChart>
          </ChartContainer>
        )}
      </div>
    </section>
  );
}
