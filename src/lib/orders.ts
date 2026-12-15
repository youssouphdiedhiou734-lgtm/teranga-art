import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";

/** Commandes de l'utilisateur connecté (filtrées par RLS : uniquement les siennes). */
export async function getMyOrders(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id,order_number,status,payment_method,payment_status,total,created_at,order_items(quantity)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []) as (Pick<Order, "id" | "order_number" | "status" | "payment_method" | "payment_status" | "total" | "created_at"> & {
    order_items: { quantity: number }[];
  })[];
}

export async function getOrderByNumber(orderNumber: string) {
  if (!/^TA-\d{6}-\d+$/.test(orderNumber)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*,order_items(id,product_id,product_name,reference,unit_price,quantity,line_total),payments(reference,status)")
    .eq("order_number", orderNumber)
    .maybeSingle();
  return data as (Order & { order_items: OrderItem[]; payments: { reference: string; status: string }[] }) | null;
}
