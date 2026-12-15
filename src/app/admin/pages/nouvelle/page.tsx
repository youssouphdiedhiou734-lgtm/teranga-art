import { AdminHeader, Card } from "@/components/admin/ui";
import { PageForm } from "@/components/admin/page-form";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "Nouvelle page" };

export default async function NewPagePage() {
  await requireRole(["admin", "editor"]);
  return (
    <>
      <AdminHeader title="Nouvelle page" back={{ href: "/admin/pages", label: "Pages" }} />
      <Card className="max-w-3xl"><PageForm /></Card>
    </>
  );
}
