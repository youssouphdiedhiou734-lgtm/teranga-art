# PROGRESS — TERANGA ART

_Dernière mise à jour : 15 déc. 2026_

## ✅ Terminé
- Lecture du sujet CPS et de la mission ; analyse de Diolkrea (15/12)
- Environnement : Node v24.14.0, npm 11.9.0, Git 2.53, VS Code 1.111 (15/12)
- CPS_REQUIREMENTS.md, PROJECT_PLAN.md, CLAUDE.md, .env.example (15/12)
- Dépôt GitHub `youssouphdiedhiou734-lgtm/teranga-art` relié, 3 commits poussés (15/12)
- Projet Next.js 16 + TypeScript + Tailwind v4 + Motion + Lucide + Supabase SSR + Zod (15/12)
- Migrations SQL : 12 tables, RLS, `place_order` (prix recalculés serveur), `simulate_payment`, `admin_stats`, bucket images (15/12)
  - **Testé** sur Postgres embarqué (PGlite) : 22 catégories, 27 produits, 34 images ; commande 2 × 35 000 + 2 500 de livraison = 72 500 ✔ ; paiement simulé → statut « confirmée » ✔ ; stock 5 → 3 ✔ ; refus si stock insuffisant ✔
- Design system : palette officielle, 3 thèmes (Forêt, Terracotta, Nuit de Dakar), typos Cormorant Garamond + Manrope (15/12)
- Layout boutique : bandeau d'annonce, header avec méga-menu, recherche, compte, panier animé, menu mobile, footer complet (15/12)
- Page d'accueil : hero, catégories, incontournables, savoir-faire, nouveautés, promotions, engagement qualité, présentation, appel à l'action (15/12)
- Panier côté client (localStorage) + notification d'ajout ; extensions newsletter / WhatsApp / cookies / compte à rebours (15/12)
- `npm run build` ✔ (sans Supabase connecté)

- Projet Supabase `teranga-art` créé (gratuit, eu-west-1, réf. kjmdbovrthrzjipjlvvc) ; migrations 0001–0003 appliquées ; vérifié : 22 catégories, 27 produits, 34 images, 4 extensions, 4 réglages (15/12)
- Analyse de sécurité Supabase traitée (révocations, cf. 0003_hardening) (15/12)
- Accueil testé en local avec les vraies données : 41 images chargées, sections complètes (15/12)
- Projet Vercel `teranga-art` créé, relié à GitHub, variables d'environnement configurées, production publique / prévisualisations protégées, Node 24, fonctions en dub1 (15/12)

- **Site en ligne : https://teranga-art.vercel.app** — HTTP 200, HTTPS, données Supabase affichées (vérifié sans compte Vercel) (15/12)

## 🟨 En cours
- Pages boutique / catégorie / produit / contenu (les liens du menu y mènent déjà mais renvoient 404 pour l'instant)

## ⬜ À faire
- Coller `SUPABASE_SERVICE_ROLE_KEY` (action du propriétaire) — nécessaire pour « créer un compte éditeur » depuis l'admin
- Boutique / catégorie / recherche / filtres / fiche produit (16/12)
- Auth, panier, commande, livraison, paiement simulé, espace client (16/12)
- Administration complète (17/12)
- Tests, sécurité, docs restantes, déploiement final (18/12)

## ⛔ Bloqué
- (rien)

## 🔍 À vérifier
- Format de l'examen : projet préparé autorisé ou réalisation sur place ?
- Acceptation par l'évaluateur des équivalents CR2-I2, CR4-I2, CR4-I4

## Journal des décisions
| Date | Décision | Raison |
|---|---|---|
| 15/12 | Analyse faite le 15 au lieu du 14 → planning compressé | Démarrage tardif |
| 15/12 | Option A (Next.js + Supabase + Vercel) | Stack demandée ; l'utilisateur a fourni le dépôt et demandé Supabase/Vercel |
| 15/12 | `cacheComponents: false` (Next 16) | Rendu dynamique classique, plus fiable avec l'authentification par cookies |
| 15/12 | Commande via fonction SQL `place_order` (security definer) | Prix et stock vérifiés côté serveur, atomicité |
| 15/12 | Nouveau projet Supabase dédié plutôt que réactiver l'ancien (en pause) | Ne pas toucher aux données existantes ; coût 0 $ |
| 15/12 | Protection Vercel limitée aux prévisualisations | La production doit être publique (CR3-I3) |
| 15/12 | Ajout des tables `newsletter_subscribers`, `contact_messages`, `extensions` | Aucun bouton sans fonction ; support de CR4-I4 |
