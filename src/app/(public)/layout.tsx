import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hidden on paper, so a printed receipt shows only the receipt. */}
      <div className="contents print:hidden">
        <Navbar />
      </div>
      <main className="flex-1">{children}</main>
      <div className="contents print:hidden">
        <Footer />
      </div>
    </div>
  );
}