# ARCHITECTURE — TERANGA ART

Preuves pour **CR1 — Définition correcte de l'architecture** (I1 à I4) et **CR2-I1 — Pages identifiées**.

## 1. Besoins du client (CR1-I1)

Le client est une start-up locale de produits artisanaux qui vise un public national et international.

| # | Besoin exprimé dans le sujet | Réponse dans TERANGA ART |
|---|---|---|
| S1 | Catalogue avec images, prix et description | Catalogue de 27 produits, 22 catégories et sous-catégories, fiche produit avec galerie, prix en FCFA, prix barré |
| S2 | S'inscrire, se connecter, gérer son panier | Supabase Auth (inscription, connexion, mot de passe oublié) ; panier persistant, quantités limitées au stock |
| S3 | Commande en ligne avec choix du mode de livraison | Tunnel de commande : livraison à domicile ou retrait à l'atelier, numéro de commande unique, 6 statuts |
| S4 | Administration : produits, catégories, commandes | Back-office `/admin` protégé par rôle |
| S5 | Paiement (simulation acceptée) | Wave, Orange Money (simulés, signalés comme tels), paiement à la livraison |
| S6 | Pages rendant le site attractif | Accueil éditorial animé, recherche, filtres, promotions, À propos, FAQ, Contact, Livraison, CGV… |
| S7 | Site responsive | Mobile d'abord ; testé à 375 px, 1024 px et sur écran large |

Besoins implicites retenus : sécurité des comptes et des prix, honnêteté (pas de faux avis), administration par plusieurs personnes (éditeur), mise en ligne gratuite.

## 2. Architecture proposée (CR1-I2)

```
                    ┌──────────────────────────── Vercel (HTTPS, CDN, région dub1) ──────────────────────────┐
 Navigateur ──HTTPS──▶  Next.js 16 (serveur Node.js)                                                         │
 (mobile/PC)        │   • Pages rendues côté serveur (boutique, compte, admin)                               │
                    │   • proxy.ts : protège /compte, /commande, /admin                                     │
                    │   • Server Actions : formulaires validés par Zod, rôle revérifié (requireRole)         │
                    └───────────────┬────────────────────────────────────────────────────────────────────────┘
                                    │ HTTPS (clé publiable + session de l'utilisateur)
                    ┌───────────────▼────────────── Supabase (région eu-west-1) ─────────────────────────────┐
                    │  PostgreSQL : 12 tables, Row Level Security sur toutes                                 │
                    │  Fonctions SQL : place_order (prix relus, stock décrémenté), simulate_payment, admin_stats│
                    │  Auth : comptes, mots de passe hachés      Storage : photos produits (bucket « products »)│
                    └────────────────────────────────────────────────────────────────────────────────────────┘
 Code : GitHub (branche main) ──push──▶ déploiement automatique Vercel
```

### Correspondance besoin → module

| Module | Fichiers principaux | Besoins couverts |
|---|---|---|
| Catalogue | `src/app/(shop)/boutique`, `categorie/[slug]`, `produit/[slug]`, `src/lib/catalog.ts`, `src/lib/data.ts` | S1, S6 |
| Comptes | `src/app/(shop)/connexion`, `inscription`, `compte`, `src/app/actions/auth.ts`, `src/lib/auth.ts` | S2 |
| Panier | `src/components/cart/*` (stockage local, prix relus en base) | S2 |
| Commande et paiement | `src/app/(shop)/commande`, `src/app/actions/shop.ts`, fonctions SQL `place_order` et `simulate_payment` | S3, S5 |
| Administration | `src/app/admin/*`, `src/app/actions/admin.ts` | S4, CR4 |
| Contenu | `src/app/(shop)/a-propos`, `contact`, `faq`… et `p/[slug]` (pages CMS) | S6, CR4-I3 |
| Thèmes | `src/lib/themes.ts`, variables CSS dans `src/app/globals.css`, réglage `site_settings.theme` | CR4-I2 |
| Extensions | table `extensions`, `src/components/extensions/*` | CR4-I4 |

### Rôles et droits

| Fonction | Client | Éditeur | Administrateur |
|---|:---:|:---:|:---:|
| Acheter, suivre ses commandes | ✔ | ✔ | ✔ |
| Produits, photos, catégories, pages | — | ✔ | ✔ |
| Commandes, utilisateurs, thèmes, extensions, réglages | — | — | ✔ |

Les droits sont appliqués trois fois : par le `proxy.ts` (connexion requise), par `requireRole()` dans chaque page et action, et par les règles RLS de la base.

## 3. Motivations de la technologie (CR1-I3)

| Choix | Motivation |
|---|---|
| **Next.js (React, TypeScript)** | Un seul projet pour l'interface et le serveur ; rendu côté serveur, donc pages rapides et bien référencées ; les Server Actions permettent de recalculer les prix côté serveur ; TypeScript détecte les erreurs avant la mise en ligne |
| **Supabase (PostgreSQL)** | Base relationnelle adaptée aux commandes (transactions, contraintes) ; authentification et stockage d'images inclus ; règles d'accès par ligne (RLS) ; offre gratuite |
| **Vercel** | Hébergement gratuit, HTTPS automatique, déploiement à chaque `git push`, URL publique immédiate |
| **Tailwind CSS + variables CSS** | Palette officielle centralisée ; un thème = un jeu de variables, d'où le changement de thème en un clic |
| **Motion** | Animations fluides, désactivées si l'utilisateur demande moins de mouvement (`prefers-reduced-motion`) |
| **Zod** | Validation identique et stricte de tous les formulaires côté serveur |

Pourquoi pas WordPress + WooCommerce ? WordPress aurait été plus rapide à installer, mais une application sur mesure apporte : la maîtrise complète de la sécurité des prix (calcul en base), un code versionné et testable, et des performances sans extensions tierces. Les fonctions d'administration demandées par la grille (éditeur, thèmes, pages, extensions) ont été **développées dans l'application** (voir §6).

## 4. Outils de conception et de réalisation (CR1-I4)

| Étape | Outil |
|---|---|
| Analyse, cahier des charges, planning | Documents Markdown (CPS_REQUIREMENTS, PROJECT_PLAN) |
| Maquette et design system | Palette officielle, typographies Cormorant Garamond + Manrope, prototypage directement dans le navigateur |
| Développement | Visual Studio Code, Claude Code (assistant IA), Node.js 24, npm |
| Versionnement | Git, GitHub |
| Base de données | Supabase (éditeur SQL, migrations versionnées dans `supabase/migrations/`) |
| Tests | Navigateur (bureau et mobile 375 px), scripts Node.js, requêtes SQL de vérification |
| Mise en ligne | Vercel |

## 5. Arborescence des pages (CR2-I1)

Consultable en ligne : **/plan-du-site**.

**Public**
- `/` Accueil
- `/boutique` Tous les produits (recherche `?q=`, filtres, tri, pagination) — `?promo=1` Promotions, `?nouveau=1` Nouveautés (ajoutées depuis 30 jours)
- `/categorie/[slug]` Catégorie (inclut ses sous-catégories)
- `/produit/[slug]` Fiche produit
- `/panier` Panier
- `/a-propos`, `/contact`, `/faq`, `/livraison`, `/cgv`, `/mentions-legales`, `/confidentialite`, `/plan-du-site`
- `/p/[slug]` Pages créées depuis l'administration
- Page 404 personnalisée (adresse inconnue, produit/catégorie/page introuvable)
- `/robots.txt` et `/sitemap.xml` (générés par Next.js depuis la base)

**Compte client** (connexion requise sauf les trois premières)
- `/connexion`, `/inscription`, `/mot-de-passe-oublie`
- `/compte` Profil et historique des commandes
- `/compte/mot-de-passe`
- `/commande` Validation de commande
- `/commande/[numero]` Suivi et paiement simulé

**Administration** (éditeur ou administrateur)
- `/admin` Tableau de bord
- `/admin/produits`, `/admin/produits/nouveau`, `/admin/produits/[id]`
- `/admin/categories`, `/admin/categories/[id]`
- `/admin/pages`, `/admin/pages/nouvelle`, `/admin/pages/[id]`
- Administrateur seulement : `/admin/commandes`, `/admin/commandes/[numero]`, `/admin/utilisateurs`, `/admin/apparence`, `/admin/extensions`, `/admin/reglages`

**Total : 36 pages** (`page.tsx`) + 1 route technique (`/auth/confirm`), vérifié dans le code le 18/12.

**Navigation** (CR2-I4) : en-tête avec méga-menu des catégories, pied de page (informations, pages légales, pages CMS), fil d'Ariane, produits similaires, liens croisés entre pages de contenu.

## 6. Équivalents des notions WordPress de la grille

> ⚠ Ces correspondances sont **notre proposition**. Elles ne sont pas des équivalents officiellement acceptés : CR2-I2, CR4-I2 et CR4-I4 doivent être **validés par l'encadreur / le jury** (voir CPS_REQUIREMENTS.md §5 et le plan de secours WordPress d'EXAM_PREPARATION.md).

| Indicateur | Notion WordPress | Équivalent TERANGA ART |
|---|---|---|
| CR2-I2 | WordPress ou serveur web installé | Serveur web **Node.js / Next.js** (`npm run build` puis `npm start`) ; serveur de production Vercel |
| CR4-I1 | Créer un compte éditeur | Admin → Utilisateurs → « Créer le compte éditeur » |
| CR4-I2 | Changer de thème | Admin → Apparence : Forêt, Terracotta, Nuit de Ziguinchor — appliqué à tout le site |
| CR4-I3 | Ajouter une page | Admin → Pages → « Nouvelle page », publiée sur `/p/…` et ajoutée au pied de page |
| CR4-I4 | Ajouter une extension | Admin → Extensions : installer / activer (bouton WhatsApp, bandeau cookies, compte à rebours promo, newsletter) — effet immédiat |

## 7. Design

- Palette officielle en variables CSS (`--bg`, `--surface`, `--primary`, `--accent`, `--gold`…), 3 thèmes.
- Typographies : Cormorant Garamond (titres), Manrope (texte).
- Animations Motion (apparitions, panier) ; respect de `prefers-reduced-motion`.
- Accessibilité : contrastes de la palette, libellés de formulaires, `aria-current`, focus visible, menus utilisables au clavier.
