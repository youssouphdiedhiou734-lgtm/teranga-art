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
| Vercel | Hébergement web, HTTPS, CDN | projet `teranga-art` (équipe « youssouphdiedhiou734-6724's projects »), Node.js 24.x |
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
| `SUPABASE_SERVICE_ROLE_KEY` | **serveur uniquement** (production) | Clé secrète, de type **« sensitive »** sur Vercel (valeur illisible même depuis le tableau de bord), jamais versionnée, jamais affichée |

Vérifié le 18/12 : les 4 variables sont présentes sur Vercel ; seules les 3 variables publiques ont une valeur lisible.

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
| 15/12/2026 | `dpl_Crz7oAo5UpogfFeoB1ngu9Uaa4my` | `580e1a2` | ✅ Ready. 8 pages de contenu en HTTP 200 ; contrôle de 17 pages publiques, des redirections et des en-têtes de sécurité (voir TEST_REPORT §8–9) |
| 15/12/2026 | `dpl_AjJVLxqPZB9vs2oYE66f9vccQfAo` | `34afc49` | ✅ Ready. Documentation |
| 15/12/2026 | `dpl_2iPqdLcYiAY4WpWmu4dRT9NhmgeC` | `c68fb10` | ✅ Ready. Nettoyage des données de test |
| 15/12/2026 | `dpl_2DthZQA8iB11GDsFuSu2FJeY9g78` | `9a92342` | ✅ Ready. Boutique localisée à Ziguinchor ; 5 pages contrôlées : 0 mention de Dakar |
| 15/12/2026 | `dpl_8m8PPvtKDzbiD5UjyN5q766AVaGP` | `7abaaae` | ✅ Ready. Photos dès la création d'un produit |
| 18/12/2026 | `dpl_x5VFnTaGg4FDqLqC29QL9NTHAMhq` | `9c53270` | ✅ Ready. Bouton « Se déconnecter » dans l'admin |
| 18/12/2026 | `dpl_5C7E7AW6GXnccoFMDpdwGGBDR5MD` | `7db5f08` | ✅ Ready. Page « Nouveautés » : titre et filtre corrects en ligne |
| 18/12/2026 | `dpl_5y5DfdJ5ammmtb5qit2VBgzyBMEZ` | `84e27e6` | ✅ Ready. 404 générale aux couleurs du site (HTTP 404), `/robots.txt`, `/sitemap.xml` (61 adresses) |

Audit du 18/12 : aucune erreur d'exécution relevée par Vercel sur les 7 derniers jours.
