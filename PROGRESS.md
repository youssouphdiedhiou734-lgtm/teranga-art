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
- `SUPABASE_SERVICE_ROLE_KEY` collée par le propriétaire (Vercel + `.env.local`) ; vérifiée sans affichage : accès admin Supabase OK (15/12)
- **Boutique** `/boutique` : recherche, filtres (prix min/max, promotion, disponibilité), tri (nouveautés, prix ↑/↓, nom), pagination 12/page, filtres actifs retirables, tiroir de filtres sur mobile (15/12)
- **Catégories** `/categorie/[slug]` : inclut les sous-catégories, puces de sous-catégories, fil d'Ariane ; 404 si inconnue (15/12)
- **Fiche produit** `/produit/[slug]` : galerie avec miniatures, prix barré + économie, état du stock, quantité limitée au stock, ajout au panier, mention démo, livraison/paiement, produits similaires ; 404 personnalisée (15/12)
- Tests navigateur (bureau 1024 px + mobile 375 px) : 27 produits / 3 pages ; « panier » → 2 ; promo → 5 ; 20 000–40 000 FCFA tri prix ↑ → 6 dans l'ordre ; tri prix ↓ ordonné ; stock → 25 ; recherche vide → message ; catégorie parente → 4 (sous-catégories incluses) ; ajout ×2 → panier = 2 ; galerie → photo 2 ; pas de défilement horizontal mobile ; `npm run build` ✔ (15/12)
- Correctif CSS : classes `.btn`, `.field`… placées dans `@layer components` pour que les utilitaires Tailwind (`lg:hidden`…) puissent les surcharger (15/12)
- **Panier** `/panier` : quantités, suppression, prix et stocks relus en base à l'ouverture (avertit si un prix change ou si un article est épuisé), jauge livraison offerte (15/12)
- **Authentification** : `/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/compte/mot-de-passe`, déconnexion, route `/auth/confirm` (liens e-mail) ; redirections internes uniquement (anti-redirection ouverte) ; messages sans énumération de comptes (15/12)
- **Commande** `/commande` : coordonnées pré-remplies, domicile/retrait, Wave / Orange Money (simulation) / à la livraison ; validation Zod + fonction SQL `place_order` (prix et frais recalculés en base) (15/12)
- **Suivi** `/commande/[numero]` : frise des 6 statuts, simulateur de paiement (réussite / échec), référence de paiement ; **Espace client** `/compte` : historique, profil modifiable (15/12)
- Tests du parcours complet (15/12) : redirection vers la connexion depuis le panier ✔ ; mauvais mot de passe → message ✔ ; inscription : mots de passe différents → erreur, champs conservés ✔ ; connexion → retour à la commande, champs pré-remplis ✔ ; adresse manquante → erreur ✔ ; commande **TA-261215-1001** : 2 × 32 000 + 2 500 = **66 500 FCFA** ✔, panier vidé ✔, stock 4 → 2 ✔ ; paiement simulé échec → « Échec », reste en attente ✔ ; réussite → « Confirmée » + « Payé » ✔ ; historique et profil ✔ ; déconnexion ✔ ; page commande inaccessible déconnecté ✔ ; mobile sans débordement ✔
- Tests de sécurité (15/12) : visiteur anonyme lit 0 commande ✔ ; commande sans connexion refusée ✔ ; quantité > stock refusée ✔ ; client qui tente de devenir admin reste `customer` ✔ ; paiement de la commande d'autrui refusé ✔

## 🟨 En cours
- Pages de contenu : À propos, Contact, FAQ, livraison, CGV, mentions légales, confidentialité, plan du site, `/p/[slug]` (encore 404)

## ⬜ À faire
- Premier compte administrateur (après inscription du propriétaire)
- Administration complète (17/12)
- Tests, sécurité, docs restantes, déploiement final (18/12)

## ⛔ Bloqué
- **Inscription de vrais clients** : Supabase exige la confirmation par e-mail, et son service d'e-mail intégré n'envoie qu'aux membres de l'équipe du projet → `email_address_invalid`. Action du propriétaire : désactiver « Confirm email » ou configurer un SMTP (cf. message du 15/12). Les tests ont utilisé un compte créé et confirmé via l'API d'administration.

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
