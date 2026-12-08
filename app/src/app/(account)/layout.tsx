import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth-guards";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getSessionActor();
  if (!actor) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
