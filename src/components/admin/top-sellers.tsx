import { formatBDT } from "@/lib/format";
import type { AdminAnalytics } from "@/types";
import { Panel } from "@/components/dashboard/panel";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function TopSellers({ sellers }: { sellers: AdminAnalytics["topSellers"] }) {
  return (
    <Panel title="Top sellers" link={{ href: "/dashboard/admin/sellers", label: "All sellers" }}>
      {sellers.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">No approved sellers yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Seller</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Listings</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Orders</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sellers.map(({ id, name, listings, orders, revenue }) => (
              <TableRow key={id}>
                <TableCell className="whitespace-normal">
                  <span className="font-medium break-words">{name}</span>
                  <span className="mt-0.5 block text-muted-foreground sm:hidden">
                    Listings {listings}, orders {orders}
                  </span>
                </TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{listings}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{orders}</TableCell>
                <TableCell className="text-right tabular-nums">{formatBDT(revenue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Panel>
  );
}
