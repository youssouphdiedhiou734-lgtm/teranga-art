# DEPLOYMENT — TERANGA ART

Preuves pour **CR3 — Hébergement** (nom de domaine, paramètres d'accès, site en ligne).

## 1. Architecture d'hébergement

```
Navigateur ──HTTPS──▶ Vercel (Next.js 16, fonctions serveur région dub1 – Dublin)
                          │
                          └──HTTPS──▶ Supabase (PostgreSQL 17 + Auth + Storage, région eu-west-1 – Irlande)
Code source : GitHub ──(push sur main)──▶ déploiement automatique Vercel
```

| Service | Rôle | Identifiant |
|---|---|---|
| GitHub | Code source, historique | `youssouphdiedhiou734-lgtm/teranga-art` (branche `main`) |
| Vercel | Hébergement web, HTTPS, CDN | projet `teranga-art` (équipe « youssouphdiedhiou734-6724's projects ») |
| Supabase | Base de données, authentification, images | projet `teranga-art` — réf. `kjmdbovrthrzjipjlvvc`, région `eu-west-1` |

## 2. Nom de domaine (CR3-I1)

- **Retenu : `teranga-art.vercel.app`** — sous-domaine gratuit fourni par Vercel, HTTPS automatique.
- Domaine personnalisé possible (ex. `teranga-art.com` / `.sn`) : **aucun achat sans l'accord du propriétaire du projet**. Disponibilité et prix à vérifier le jour où l'achat est décidé.

## 3. Paramètres d'accès au compte (CR3-I2)

Variables d'environnement configurées dans **Vercel → Project → Settings → Environment Variables** et en local dans `.env.local` (non versionné) :

| Variable | Portée | Nature |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | navigateur + serveur | URL publique du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | navigateur + serveur | Clé **publiable** (sb_publishable_…), soumise aux règles RLS |
| `NEXT_PUBLIC_SITE_URL` | serveur | URL publique du site |
| `SUPABASE_SERVICE_ROLE_KEY` | **serveur uniquement** | Clé secrète — à saisir par le propriétaire, jamais versionnée, jamais affichée |

Accès console : Vercel (vercel.com, connexion GitHub) · Supabase (supabase.com/dashboard) · GitHub.

## 4. Protection des déploiements

- Production (`teranga-art.vercel.app`) : **publique** (exigence CR3-I3).
- Déploiements de prévisualisation : protégés par authentification Vercel.

## 5. Procédure de déploiement

1. `git push origin main` → Vercel compile (`next build`) et publie automatiquement.
2. Vérifier l'état dans Vercel → Deployments (statut **Ready**).
3. Tester l'URL publique depuis un autre appareil / réseau mobile.

### Base de données
Migrations dans `supabase/migrations/` appliquées dans l'ordre : `0001_schema` → `0002_seed` → `0003_hardening`.

### Serveur web local (preuve CR2-I2)
```
npm install
npm run build
npm start        # serveur web Node.js/Next.js sur http://localhost:3000
```

## 6. Journal des déploiements

| Date | Déploiement | Commit | Résultat |
|---|---|---|---|
| 15/12/2026 | `dpl_6mes4BvJ2dYykYkmJgnWof9AxXFN` (production) | `0313027` | ✅ Ready (build 34 s). `https://teranga-art.vercel.app` → HTTP 200, HTTPS, 20 cartes produits chargées depuis Supabase, sans connexion Vercel |
| 15/12/2026 | `dpl_5ZFgCgeXkbkQt8gsUseF6ZW6nszx` (production) | `06918cd` | ✅ Ready. Administration en ligne ; `/admin` redirige vers la connexion sans session |
| 15/12/2026 | production | `580e1a2` | ✅ Ready. 8 pages de contenu en HTTP 200 ; contrôle de 17 pages publiques, des redirections et des en-têtes de sécurité (voir TEST_REPORT §8–9) |
