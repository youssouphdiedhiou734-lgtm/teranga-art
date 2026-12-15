@AGENTS.md

# TERANGA ART — consignes de projet

Boutique e-commerce d'artisanat africain, préparée pour l'épreuve **CPS Développement Web** (examen le 19/12/2026).
La référence absolue est `CPS_REQUIREMENTS.md` (grille officielle CR1–CR4). Avancement : `PROGRESS.md`. Plan : `PROJECT_PLAN.md`.

## Stack
Next.js 16 (App Router, `src/`, `proxy.ts` à la place de middleware, `cacheComponents: false`) · React 19 · TypeScript · Tailwind v4 · Motion · Lucide · Supabase (Postgres + Auth + Storage) · Vercel.

## Règles
- Langue de l'interface et des docs : **français**.
- Palette officielle uniquement (variables CSS dans `src/app/globals.css`, 3 thèmes : `foret`, `terracotta`, `nuit`).
- Ne jamais faire confiance aux prix du navigateur : les commandes passent par la fonction SQL `place_order` (prix relus en base, stock décrémenté).
- Toute page/action d'admin appelle `requireRole()` (src/lib/auth.ts) ; RLS activé sur toutes les tables.
- `SUPABASE_SERVICE_ROLE_KEY` : serveur uniquement (`src/lib/supabase/admin.ts`), jamais `NEXT_PUBLIC_`.
- Données de démonstration marquées `is_demo` ; pas de faux avis ni de fausses certifications ; paiements signalés « simulation ».
- Ne jamais déclarer une fonctionnalité terminée sans l'avoir testée ; mettre à jour `PROGRESS.md`.

## Base de données
Migrations dans `supabase/migrations/` (0001 schéma + RLS + fonctions, 0002 données de démo).
Rôles : `admin`, `editor`, `customer` (table `profiles`). Promouvoir le premier admin :
`update public.profiles set role = 'admin' where email = '...';`

## Commandes
`npm run dev` · `npm run build` · `npm start` (serveur web Node — preuve CR2-I2) · `npm run lint`
