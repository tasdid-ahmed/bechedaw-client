"use client";

import { ApplicationsTab } from "@/components/admin/applications-tab";
import { SellerAccountsTab } from "@/components/admin/seller-accounts-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AdminSellersPanel() {
  return (
    <Tabs defaultValue="applications">
      <TabsList>
        <TabsTrigger value="applications">Applications</TabsTrigger>
        <TabsTrigger value="accounts">Seller accounts</TabsTrigger>
      </TabsList>
      <TabsContent value="applications" className="mt-4">
        <ApplicationsTab />
      </TabsContent>
      <TabsContent value="accounts" className="mt-4">
        <SellerAccountsTab />
      </TabsContent>
    </Tabs>
  );
}