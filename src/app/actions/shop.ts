"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

const uuid = z.string().uuid();

/** Données fraîches des produits du panier (prix, stock, publication) — le navigateur n'est jamais cru. */
export async function getCartProducts(ids: string[]) {
  const valid = ids.filter((id) => uuid.safeParse(id).success).slice(0, 50);
  if (valid.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id,slug,name,price,stock,product_images(url,position)")
    .in("id", valid)
    .eq("is_published", true);
  return (data ?? []).map((p) => {
    const imgs = [...(p.product_images ?? [])].sort((a, b) => a.position - b.position);
    return { id: p.id, slug: p.slug, name: p.name, price: p.price, stock: p.stock, image: imgs[0]?.url ?? null };
  });
}

export type CheckoutState = { ok: false; message: string; fields?: Record<string, string> } | { ok: true; orderNumber: string } | null;

const checkoutSchema = z
  .object({
    full_name: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 .-]{7,20}$/, "Numéro de téléphone invalide"),
    delivery_method: z.enum(["home", "pickup"], { message: "Choisissez un mode de livraison" }),
    address: z.string().trim().max(300).optional().default(""),
    city: z.string().trim().min(2, "Indiquez votre ville").max(80),
    notes: z.string().trim().max(500).optional().default(""),
    payment_method: z.enum(["wave", "orange_money", "cash_on_delivery"], { message: "Choisissez un mode de paiement" }),
    items: z
      .array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(99) }))
      .min(1, "Votre panier est vide")
      .max(50),
  })
  .refine((d) => d.delivery_method === "pickup" || d.address.length >= 5, {
    path: ["address"],
    message: "Adresse requise pour la livraison à domicile",
  });

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, message: "Votre session a expiré. Reconnectez-vous." };

  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { ok: false, message: "Panier illisible. Rechargez la page." };
  }
  const parsed = checkoutSchema.safeParse({ ...Object.fromEntries(formData), items });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Vérifiez les champs signalés.", fields };
  }
  const d = parsed.data;

  const supabase = await createClient();
  // Les prix, frais de livraison et totaux sont recalculés en base (fonction place_order).
  const { data, error } = await supabase.rpc("place_order", {
    p_items: d.items,
    p_full_name: d.full_name,
    p_phone: d.phone,
    p_address: d.delivery_method === "home" ? d.address : "",
    p_city: d.city,
    p_notes: d.notes,
    p_delivery_method: d.delivery_method,
    p_payment_method: d.payment_method,
  });
  if (error) {
    const known = /Stock insuffisant|Produit indisponible|Panier vide|Quantité invalide|Adresse requise/.exec(error.message);
    return { ok: false, message: known ? error.message : "La commande n'a pas pu être enregistrée. Réessayez." };
  }
  const row = Array.isArray(data) ? data[0] : data;

  // Mémorise les coordonnées pour la prochaine commande (profil de l'utilisateur, RLS « soi-même »).
  await supabase
    .from("profiles")
    .update({ full_name: d.full_name, phone: d.phone, address: d.address || null, city: d.city, updated_at: new Date().toISOString() })
    .eq("id", current.user.id);

  revalidatePath("/compte");
  return { ok: true, orderNumber: row.order_number };
}

export async function simulatePayment(orderId: string, success: boolean) {
  if (!uuid.safeParse(orderId).success) return { ok: false, message: "Commande invalide" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("simulate_payment", { p_order_id: orderId, p_success: success });
  if (error) return { ok: false, message: "Paiement simulé impossible." };
  revalidatePath("/commande", "layout");
  revalidatePath("/compte");
  return { ok: true, status: data as string };
}
