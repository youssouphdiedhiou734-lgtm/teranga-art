export type Role = "admin" | "editor" | "customer";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  position: number;
};

export type ProductImage = { id: string; url: string; alt: string | null; position: number };

export type Product = {
  id: string;
  name: string;
  slug: string;
  reference: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  category_id: string | null;
  is_published: boolean;
  is_featured: boolean;
  is_demo: boolean;
  created_at: string;
  product_images?: ProductImage[];
  category?: Pick<Category, "id" | "name" | "slug" | "parent_id"> | null;
};

export type OrderStatus = "pending" | "confirmed" | "preparing" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  notes: string | null;
  delivery_method: "home" | "pickup";
  payment_method: "wave" | "orange_money" | "cash_on_delivery";
  payment_status: "pending" | "paid" | "failed";
  subtotal: number;
  shipping_fee: number;
  total: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  product_id: string | null;
  product_name: string;
  reference: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type Page = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  is_published: boolean;
  show_in_footer: boolean;
  updated_at: string;
};

export type Extension = {
  slug: string;
  name: string;
  description: string;
  version: string;
  is_installed: boolean;
  is_active: boolean;
};
