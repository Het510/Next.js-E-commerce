import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth-guards";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getSessionActor();
  if (!actor) {
    redirect("/login?callbackUrl=/admin");
  }
  if (actor.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <AdminShell adminName={actor.name} adminEmail={actor.email}>
      {children}
    </AdminShell>
  );
}
