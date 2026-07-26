import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { bootstrap } from "@/lib/bootstrap";
import { ToasterProvider } from "@/components/Toaster";
import Sidebar from "@/components/Sidebar";

/** Auth gate for the whole app: no session → login. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  bootstrap();
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <ToasterProvider>
      <Sidebar user={user} />
      <div className="min-h-screen lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-20 sm:px-6 lg:pb-12 lg:pt-8">{children}</main>
      </div>
    </ToasterProvider>
  );
}
