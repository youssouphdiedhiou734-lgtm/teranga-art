# DATABASE_SCHEMA — TERANGA ART

Base **PostgreSQL** hébergée par Supabase (projet `teranga-art`, région eu-west-1).
Migrations versionnées dans `supabase/migrations/` : `0001_schema.sql` (tables, fonctions, règles d'accès), `0002_seed.sql` (données de démonstration), `0003_hardening.sql` (durcissement des droits d'exécution).

Vérifié le 18/12 : les 3 migrations sont appliquées sur la base de production (`0001_schema`, `0002_seed`, `0003_hardening`), RLS est actif sur les 12 tables, 23 règles d'accès sur les tables + 4 sur le stockage.

Montants : entiers en **FCFA** (pas de centimes). Identifiants : `uuid`.

## 1. Schéma relationnel

```
auth.users 1──1 profiles 1──n orders 1──n order_items n──1 products n──1 categories ─┐
                    │                │                         │                ▲    │ parent_id
                    │                └──1──n payments          └──1──n product_images └────┘
                    └──1──n pages (author_id)

site_settings (clé → valeur JSON)   extensions   newsletter_subscribers   contact_messages
```

## 2. Tables

### profiles — comptes (1 ligne par utilisateur Supabase Auth)
| Colonne | Type | Règle |
|---|---|---|
| id | uuid | PK, = `auth.users.id`, supprimé avec le compte |
| email, full_name, phone, address, city | text | |
| role | text | `admin` / `editor` / `customer` (défaut `customer`) |
| created_at, updated_at | timestamptz | |

Créé automatiquement à l'inscription par le trigger `on_auth_user_created`. Le trigger `profiles_protect_role` empêche tout non-administrateur de modifier un rôle.

### categories — catégories et sous-catégories
`id`, `name`, `slug` (unique), `description`, `image_url`, `parent_id` → categories (null = catégorie principale ; mis à null si le parent est supprimé), `position`, `created_at`.

### products — produits
| Colonne | Type | Règle |
|---|---|---|
| name, description | text | |
| slug, reference | text | uniques |
| price | int | ≥ 0 |
| compare_at_price | int | null ou > price (prix barré) |
| stock | int | ≥ 0 |
| category_id | uuid | → categories, mis à null si la catégorie est supprimée |
| is_published, is_featured, is_demo | boolean | `is_demo` = donnée de démonstration |
| sales_count | int | ventes cumulées |

### product_images
`product_id` → products (**supprimées avec le produit**), `url`, `alt`, `position` (0 = image principale).

### orders — commandes
| Colonne | Règle |
|---|---|
| order_number | unique, format `TA-AAMMJJ-n` (séquence à partir de 1001) |
| user_id | → profiles (**suppression d'un client impossible s'il a des commandes**) |
| status | `pending`, `confirmed`, `preparing`, `shipped`, `delivered`, `cancelled` |
| full_name, phone, address, city, notes | coordonnées figées au moment de la commande |
| delivery_method | `home` / `pickup` |
| payment_method | `wave` / `orange_money` / `cash_on_delivery` |
| payment_status | `pending` / `paid` / `failed` |
| subtotal, shipping_fee, total | calculés par `place_order` |

### order_items — lignes de commande
`order_id` (cascade), `product_id` (mis à null si le produit est supprimé), `product_name`, `reference`, `unit_price` (**prix figé**), `quantity` > 0, `line_total`.

### payments — paiements simulés
`order_id`, `method`, `amount`, `status`, `reference` (`SIM-…`), `simulated` (toujours `true`).

### pages — pages de contenu (CMS)
`title`, `slug` (unique, minuscules/chiffres/tirets), `excerpt`, `content`, `is_published`, `show_in_footer`, `author_id`.

### site_settings — réglages (clé / valeur JSON)
| Clé | Exemple de valeur |
|---|---|
| theme | `{"active": "foret"}` |
| shipping | `{"home_fee": 2500, "free_from": 75000, "pickup_address": "…"}` |
| announcement | `{"text": "…", "enabled": true}` |
| contact | `{"email", "phone", "address", "whatsapp"}` |

### extensions — modules activables
`slug` (PK), `name`, `description`, `version`, `is_installed`, `is_active` (une extension active doit être installée), `config`, `installed_at`.
Données : `newsletter`, `whatsapp-button`, `cookie-consent`, `promo-countdown`.

### newsletter_subscribers / contact_messages
Inscriptions (e-mail unique) et messages du formulaire de contact (`is_read`). Longueurs limitées par des contraintes `check`.

## 3. Fonctions SQL

| Fonction | Appelable par | Rôle |
|---|---|---|
| `place_order(items, coordonnées, livraison, paiement)` | utilisateur connecté | Crée la commande en **une transaction** : relit chaque prix en base, verrouille et vérifie le stock (`for update`), décrémente le stock, calcule les frais de livraison depuis `site_settings`, génère le numéro et le paiement simulé. Refuse : panier vide, plus de 50 lignes, quantité hors 1–99, produit non publié, stock insuffisant |
| `simulate_payment(order_id, succès)` | utilisateur connecté | Paiement simulé, **uniquement sur ses propres commandes** ; succès → `paid` + `confirmed`, échec → `failed` |
| `admin_stats()` | éditeur / admin | Chiffres du tableau de bord (CA hors annulations, commandes, clients, stock) |
| `is_admin()`, `is_staff()`, `current_role_name()` | règles RLS | Rôle de l'appelant |
| `handle_new_user()` | trigger uniquement | Crée le profil à l'inscription |
| `protect_role()` | trigger | Bloque les changements de rôle non autorisés |

## 4. Règles d'accès (Row Level Security, activé sur toutes les tables)

| Table | Lecture | Écriture |
|---|---|---|
| profiles | soi-même ou admin | soi-même ou admin (rôle : admin seulement) |
| categories, product_images | tout le monde | éditeur, admin |
| products, pages | publiés : tout le monde ; tous : éditeur, admin | éditeur, admin |
| orders, order_items, payments | propriétaire ou admin | création via `place_order` ; statut : admin |
| site_settings, extensions | tout le monde | admin |
| newsletter_subscribers, contact_messages | admin | insertion publique (formats contrôlés) ; contact : admin marque comme lu |
| storage `products` (photos) | tout le monde | éditeur, admin |

## 5. Données de démonstration (`0002_seed.sql`)

22 catégories (8 principales, 14 sous-catégories), 27 produits **tous marqués `is_demo`**, 34 images (Unsplash), 1 page CMS (« Nos artisans »), 4 réglages, 4 extensions (newsletter installée et active).

État réel au 18/12 : 27 produits publiés (2 épuisés), 2 comptes (1 administrateur, 1 client), 1 commande réelle passée sur le site (en attente), thème Forêt. Les réglages d'adresse ont été localisés à **Ziguinchor** le 15/12.
