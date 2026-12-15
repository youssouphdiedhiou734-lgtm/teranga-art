-- TERANGA ART — schéma initial
-- Tables : profiles, categories, products, product_images, orders, order_items,
--          payments, pages, site_settings, extensions
-- Sécurité : RLS sur toutes les tables, commande créée par une fonction serveur
--            qui recalcule les prix (jamais confiance au navigateur).

-- gen_random_uuid() est natif depuis PostgreSQL 13 : aucune extension requise.

-- ───────────────────────── PROFILES ─────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  address     text,
  city        text,
  role        text not null default 'customer' check (role in ('admin','editor','customer')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Fonctions d'aide aux politiques (security definer → pas de récursion RLS)
create or replace function public.current_role_name() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'anon');
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_role_name() = 'admin';
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_role_name() in ('admin','editor');
$$;

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          coalesce(new.raw_user_meta_data->>'phone', ''));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Un non-admin ne peut jamais modifier son propre rôle
-- security invoker : current_user reflète le vrai appelant (authenticated / service_role / postgres)
create or replace function public.protect_role() returns trigger
language plpgsql security invoker set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin()
     and current_user not in ('postgres','service_role','supabase_admin') then
    raise exception 'Modification du rôle non autorisée';
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_role();

-- ───────────────────────── CATALOGUE ─────────────────────────
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  image_url   text,
  parent_id   uuid references public.categories(id) on delete set null,
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index categories_parent_idx on public.categories(parent_id);

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  slug             text not null unique,
  reference        text not null unique,
  description      text not null default '',
  price            int  not null check (price >= 0),           -- FCFA
  compare_at_price int  check (compare_at_price is null or compare_at_price > price), -- prix barré
  stock            int  not null default 0 check (stock >= 0),
  category_id      uuid references public.categories(id) on delete set null,
  is_published     boolean not null default true,
  is_featured      boolean not null default false,
  is_demo          boolean not null default false,
  sales_count      int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index products_category_idx  on public.products(category_id);
create index products_published_idx on public.products(is_published, created_at desc);
create index products_price_idx     on public.products(price);

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  url         text not null,
  alt         text,
  position    int not null default 0
);
create index product_images_product_idx on public.product_images(product_id, position);

-- ───────────────────────── COMMANDES ─────────────────────────
create sequence public.order_number_seq start 1001;

create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,
  user_id          uuid not null references public.profiles(id) on delete restrict,
  status           text not null default 'pending'
                   check (status in ('pending','confirmed','preparing','shipped','delivered','cancelled')),
  full_name        text not null,
  phone            text not null,
  address          text not null,
  city             text not null,
  notes            text,
  delivery_method  text not null check (delivery_method in ('home','pickup')),
  payment_method   text not null check (payment_method in ('wave','orange_money','cash_on_delivery')),
  payment_status   text not null default 'pending' check (payment_status in ('pending','paid','failed')),
  subtotal         int not null check (subtotal >= 0),
  shipping_fee     int not null check (shipping_fee >= 0),
  total            int not null check (total >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index orders_user_idx    on public.orders(user_id, created_at desc);
create index orders_status_idx  on public.orders(status);

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  product_id    uuid references public.products(id) on delete set null,
  product_name  text not null,
  reference     text not null,
  unit_price    int  not null check (unit_price >= 0),  -- prix figé au moment de la commande
  quantity      int  not null check (quantity > 0),
  line_total    int  not null check (line_total >= 0)
);
create index order_items_order_idx on public.order_items(order_id);

create table public.payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  method      text not null check (method in ('wave','orange_money','cash_on_delivery')),
  amount      int  not null check (amount >= 0),
  status      text not null default 'pending' check (status in ('pending','paid','failed')),
  reference   text not null,
  simulated   boolean not null default true,
  created_at  timestamptz not null default now()
);
create index payments_order_idx on public.payments(order_id);

-- ───────────────────────── CONTENU / ADMINISTRATION ─────────────────────────
create table public.pages (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt         text,
  content         text not null default '',
  is_published    boolean not null default false,
  show_in_footer  boolean not null default true,
  author_id       uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.site_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create table public.extensions (
  slug          text primary key,
  name          text not null,
  description   text not null,
  version       text not null default '1.0.0',
  is_installed  boolean not null default false,
  is_active     boolean not null default false,
  config        jsonb not null default '{}'::jsonb,
  installed_at  timestamptz,
  check (not is_active or is_installed)
);

create table public.newsletter_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  created_at  timestamptz not null default now()
);

create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(name) between 1 and 120),
  email       text not null check (length(email) <= 254),
  subject     text check (length(subject) <= 200),
  message     text not null check (length(message) between 1 and 5000),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ───────────────────────── FONCTION DE COMMANDE ─────────────────────────
-- p_items : [{"product_id": "...", "quantity": 2}, ...]
-- Les prix sont relus en base ; le stock est vérifié et décrémenté atomiquement.
create or replace function public.place_order(
  p_items jsonb,
  p_full_name text, p_phone text, p_address text, p_city text, p_notes text,
  p_delivery_method text, p_payment_method text
) returns table (order_id uuid, order_number text, total int)
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_order_id uuid;
  v_number text;
  v_subtotal int := 0;
  v_fee int := 0;
  v_free_from int;
  v_home_fee int;
  v_item jsonb;
  v_prod record;
  v_qty int;
begin
  if v_user is null then raise exception 'Authentification requise'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'Panier vide'; end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'Trop d''articles'; end if;
  if coalesce(trim(p_full_name),'') = '' or coalesce(trim(p_phone),'') = ''
     or coalesce(trim(p_city),'') = '' then
    raise exception 'Informations de livraison incomplètes';
  end if;
  if p_delivery_method not in ('home','pickup') then raise exception 'Mode de livraison invalide'; end if;
  if p_delivery_method = 'home' and coalesce(trim(p_address),'') = '' then
    raise exception 'Adresse requise pour la livraison à domicile';
  end if;
  if p_payment_method not in ('wave','orange_money','cash_on_delivery') then
    raise exception 'Mode de paiement invalide';
  end if;

  v_number := 'TA-' || to_char(now(), 'YYMMDD') || '-' || nextval('public.order_number_seq');

  insert into public.orders (order_number, user_id, full_name, phone, address, city, notes,
                             delivery_method, payment_method, subtotal, shipping_fee, total)
  values (v_number, v_user, trim(p_full_name), trim(p_phone), coalesce(trim(p_address),''), trim(p_city),
          nullif(trim(coalesce(p_notes,'')),''), p_delivery_method, p_payment_method, 0, 0, 0)
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then raise exception 'Quantité invalide'; end if;

    select id, name, reference, price, stock into v_prod
      from public.products
     where id = (v_item->>'product_id')::uuid and is_published
     for update;
    if not found then raise exception 'Produit indisponible'; end if;
    if v_prod.stock < v_qty then
      raise exception 'Stock insuffisant pour « % » (reste %)', v_prod.name, v_prod.stock;
    end if;

    insert into public.order_items (order_id, product_id, product_name, reference, unit_price, quantity, line_total)
    values (v_order_id, v_prod.id, v_prod.name, v_prod.reference, v_prod.price, v_qty, v_prod.price * v_qty);

    update public.products
       set stock = stock - v_qty, sales_count = sales_count + v_qty, updated_at = now()
     where id = v_prod.id;

    v_subtotal := v_subtotal + v_prod.price * v_qty;
  end loop;

  select coalesce((value->>'home_fee')::int, 2500), coalesce((value->>'free_from')::int, 75000)
    into v_home_fee, v_free_from
    from public.site_settings where key = 'shipping';
  v_home_fee := coalesce(v_home_fee, 2500);
  v_free_from := coalesce(v_free_from, 75000);

  if p_delivery_method = 'home' and v_subtotal < v_free_from then v_fee := v_home_fee; end if;

  update public.orders set subtotal = v_subtotal, shipping_fee = v_fee, total = v_subtotal + v_fee
   where id = v_order_id;

  insert into public.payments (order_id, method, amount, reference)
  values (v_order_id, p_payment_method, v_subtotal + v_fee,
          'SIM-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));

  return query select v_order_id, v_number, v_subtotal + v_fee;
end $$;

revoke all on function public.place_order(jsonb,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.place_order(jsonb,text,text,text,text,text,text,text) to authenticated;

-- Simulation de paiement : le client confirme le paiement simulé de SA commande
create or replace function public.simulate_payment(p_order_id uuid, p_success boolean)
returns text language plpgsql security definer set search_path = public as $$
declare v_order record;
begin
  select * into v_order from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Commande introuvable'; end if;
  if v_order.payment_method = 'cash_on_delivery' then
    update public.orders set status = 'confirmed', updated_at = now() where id = p_order_id and status = 'pending';
    return 'pending';
  end if;
  if v_order.payment_status = 'paid' then return 'paid'; end if;
  update public.payments set status = case when p_success then 'paid' else 'failed' end
   where order_id = p_order_id;
  update public.orders
     set payment_status = case when p_success then 'paid' else 'failed' end,
         status = case when p_success then 'confirmed' else status end,
         updated_at = now()
   where id = p_order_id;
  return case when p_success then 'paid' else 'failed' end;
end $$;

revoke all on function public.simulate_payment(uuid, boolean) from public, anon;
grant execute on function public.simulate_payment(uuid, boolean) to authenticated;

-- Statistiques du tableau de bord (données réelles)
create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'Accès refusé'; end if;
  return jsonb_build_object(
    'products',       (select count(*) from products),
    'published',      (select count(*) from products where is_published),
    'in_stock',       (select count(*) from products where stock > 0),
    'out_of_stock',   (select count(*) from products where stock = 0),
    'orders',         (select count(*) from orders),
    'customers',      (select count(*) from profiles where role = 'customer'),
    'revenue',        (select coalesce(sum(total),0) from orders where status <> 'cancelled'),
    'pending_orders', (select count(*) from orders where status = 'pending')
  );
end $$;
grant execute on function public.admin_stats() to authenticated;

-- ───────────────────────── RLS ─────────────────────────
alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.payments       enable row level security;
alter table public.pages          enable row level security;
alter table public.site_settings  enable row level security;
alter table public.extensions     enable row level security;

-- profiles
create policy "profil: lecture soi ou admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "profil: maj soi ou admin" on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- categories
create policy "categories: lecture publique" on public.categories for select using (true);
create policy "categories: écriture staff"   on public.categories for all
  using (public.is_staff()) with check (public.is_staff());

-- products
create policy "produits: lecture publiés ou staff" on public.products for select
  using (is_published or public.is_staff());
create policy "produits: écriture staff" on public.products for all
  using (public.is_staff()) with check (public.is_staff());

-- product_images
create policy "images: lecture publique" on public.product_images for select using (true);
create policy "images: écriture staff"   on public.product_images for all
  using (public.is_staff()) with check (public.is_staff());

-- orders (insertion uniquement via place_order)
create policy "commandes: lecture propriétaire ou admin" on public.orders for select
  using (user_id = auth.uid() or public.is_admin());
create policy "commandes: maj admin" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());

-- order_items
create policy "lignes: lecture propriétaire ou admin" on public.order_items for select
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- payments
create policy "paiements: lecture propriétaire ou admin" on public.payments for select
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- pages
create policy "pages: lecture publiées ou staff" on public.pages for select
  using (is_published or public.is_staff());
create policy "pages: écriture staff" on public.pages for all
  using (public.is_staff()) with check (public.is_staff());

-- site_settings
create policy "réglages: lecture publique" on public.site_settings for select using (true);
create policy "réglages: écriture admin"   on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- extensions
create policy "extensions: lecture publique" on public.extensions for select using (true);
create policy "extensions: écriture admin"   on public.extensions for all
  using (public.is_admin()) with check (public.is_admin());

-- newsletter / contact : dépôt public, lecture admin
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages       enable row level security;
create policy "newsletter: inscription publique" on public.newsletter_subscribers for insert
  to anon, authenticated with check (true);
create policy "newsletter: lecture admin" on public.newsletter_subscribers for select using (public.is_admin());
create policy "contact: envoi public" on public.contact_messages for insert
  to anon, authenticated with check (not is_read);
create policy "contact: lecture admin" on public.contact_messages for select using (public.is_admin());
create policy "contact: maj admin" on public.contact_messages for update using (public.is_admin());

-- ───────────────────────── STOCKAGE DES IMAGES ─────────────────────────
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;

create policy "images produits: lecture publique" on storage.objects for select
  using (bucket_id = 'products');
create policy "images produits: upload staff" on storage.objects for insert
  with check (bucket_id = 'products' and public.is_staff());
create policy "images produits: maj staff" on storage.objects for update
  using (bucket_id = 'products' and public.is_staff());
create policy "images produits: suppression staff" on storage.objects for delete
  using (bucket_id = 'products' and public.is_staff());
