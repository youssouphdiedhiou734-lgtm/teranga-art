import { AdminHeader, Card } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Réglages" };

export default async function SettingsPage() {
  await requireRole(["admin"]);
  const settings = await getSettings();
  return (
    <>
      <AdminHeader title="Réglages" description="Bandeau d'annonce, livraison et coordonnées de la boutique." />
      <Card className="max-w-3xl"><SettingsForm settings={settings} /></Card>
    </>
  );
}
