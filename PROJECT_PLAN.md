# PROJECT_PLAN — TERANGA ART

> Date de rédaction : 15 décembre 2026. Examen : **19 décembre 2026**.
> Le calendrier initial prévoyait l'analyse le 14 déc. — elle est faite le 15. Le plan ci-dessous **rattrape ce jour** en compressant les phases.

## 0. Bilan de réalisation (mis à jour le 18/12)

Ce plan est le document **initial** (15/12). La réalisation a été plus rapide que prévu : tout le développement a été fait le **15/12**, puis des corrections et compléments les 15 et 18/12. Écarts avec le plan initial :

| Prévu | Réalisé |
|---|---|
| Next.js 15 | **Next.js 16.5** (`proxy.ts` remplace le middleware) |
| `/recherche`, `/commande/paiement`, `/commande/confirmation/[numero]` | recherche intégrée à `/boutique?q=` ; paiement et suivi sur `/commande/[numero]` |
| `/compte/commandes` | historique affiché sur `/compte` |
| `/admin/themes`, `/admin/parametres` | `/admin/apparence`, `/admin/reglages` |
| 1er déploiement le 16/12 | déployé dès le 15/12 (12 déploiements de production au 18/12, tous « Ready ») |
| — | ajouts : photos dès la création d'un produit, filtre « Nouveautés », déconnexion admin, 404 générale, robots.txt, sitemap |
| Multilingue FR/EN | **non prévu, reporté après l'examen** (analyse faite le 18/12) |

Statut des étapes de connexion des comptes (§2) : A, B, C, D faites ; E (domaine personnalisé) **non achetée** — sous-domaine gratuit `teranga-art.vercel.app` retenu.

## 1. Architecture proposée (à valider)

| Couche | Choix | Justification courte |
|---|---|---|
| Framework | **Next.js 15 (App Router) + React + TypeScript** | Rendu serveur (SEO catalogue), Server Actions pour recalculer les prix côté serveur, un seul projet front + back |
| Style | **Tailwind CSS** + variables CSS de thème | Palette officielle centralisée ; permet le **changement de thème** (CR4-I2) via variables |
| Animations | **Motion** (ex-Framer Motion) | Apparitions, survols, panier ; respect de `prefers-reduced-motion` |
| Icônes | **Lucide** | Léger, cohérent |
| Base de données | **Supabase (PostgreSQL)** | Auth incluse, RLS, stockage d'images, offre gratuite |
| Auth | **Supabase Auth** (email + mot de passe, reset) | Mots de passe hachés par Supabase, jamais stockés en clair |
| Stockage images | **Supabase Storage** (bucket `products`) | Upload depuis l'admin |
| Hébergement | **Vercel** (offre gratuite) | Déploiement auto depuis GitHub, HTTPS, URL publique |
| Versionnement | **Git + GitHub** (dépôt `teranga-art`) | Historique, sauvegarde, lien Vercel |
| Validation | **Zod** | Validation des formulaires côté serveur |

Dépendances limitées à : `next react react-dom typescript tailwindcss @supabase/supabase-js @supabase/ssr motion lucide-react zod`.

### Modèle de données (résumé — détail dans DATABASE_SCHEMA.md)

`profiles` (rôle : admin / editor / customer) · `categories` (parent_id pour sous-catégories) · `products` · `product_images` · `orders` · `order_items` (prix figé) · `payments` (simulation) · `pages` (pages CMS, CR4-I3) · `site_settings` (thème actif, CR4-I2) · `extensions` (modules activables, CR4-I4).

### Arborescence des pages (CR2-I1)

Public : `/` accueil · `/boutique` · `/categorie/[slug]` · `/produit/[slug]` · `/recherche` · `/panier` · `/commande` · `/commande/paiement` · `/commande/confirmation/[numero]` · `/a-propos` · `/contact` · `/livraison` · `/faq` · `/mentions-legales` · `/cgv` · `/confidentialite` · `/p/[slug]` (pages créées dans l'admin) · `/plan-du-site`.
Client : `/connexion` · `/inscription` · `/mot-de-passe-oublie` · `/compte` · `/compte/commandes` · `/compte/commandes/[numero]`.
Admin : `/admin` (tableau de bord) · `/admin/produits` · `/admin/categories` · `/admin/commandes` · `/admin/utilisateurs` · `/admin/pages` · `/admin/themes` · `/admin/extensions` · `/admin/parametres`.

## 2. Plan de connexion des comptes (progressif)

| Étape | Quand | Action utilisateur requise | Ce que je fais |
|---|---|---|---|
| A. Environnement | ✅ fait | — | Node 24, npm 11, Git 2.53, VS Code 1.111 présents. `gh`, `vercel`, `supabase` CLI absents (non bloquant, utilisés via `npx` ou le web) |
| B. GitHub | Jour 1 (15 déc.) | Créer le dépôt vide `teranga-art` sur github.com et me donner l'URL ; s'authentifier au premier `git push` (fenêtre navigateur) | `git init`, `.gitignore` (exclut `.env*`), commits |
| C. Supabase | Jour 1 (15 déc.) soir | Créer un projet (région Europe), me donner **Project URL** + **anon/publishable key** ; plus tard coller la **service_role key** directement dans `.env.local` (je ne la lis pas en clair dans le chat) | Migrations SQL, RLS, seed, config Auth |
| D. Vercel | Jour 2 (16 déc.) | Se connecter à vercel.com avec GitHub, importer le dépôt, coller les variables d'environnement | Vérifier le build, tester l'URL publique |
| E. Domaine | Jour 4 (18 déc.) | Décider d'un éventuel achat (aucun achat sans accord) | Proposer `teranga-art.vercel.app` ; vérifier la dispo d'un domaine perso si souhaité |

## 3. Planning compressé

| Jour | Contenu | Livrables |
|---|---|---|
| **Lun 15 déc.** | Validation archi · init Next.js · design system (palette, typo, thèmes) · schéma SQL + migrations + seed 20+ produits · layout public (header, footer) · accueil | Repo GitHub, accueil en local, BDD prête |
| **Mar 16 déc.** | Catalogue, catégories, recherche, filtres, tri, pagination, fiche produit · auth (inscription, connexion, reset) · panier · **1er déploiement Vercel** | Boutique en ligne consultable |
| **Mer 17 déc.** | Checkout, livraison, paiement simulé, numéro de commande, historique client · admin : dashboard, produits, catégories, commandes | Parcours d'achat complet |
| **Jeu 18 déc.** | Admin : utilisateurs/éditeur, pages CMS, thèmes, extensions · tests complets · sécurité · TEST_REPORT · EXAM_PREPARATION · déploiement final | Version jury |
| **Ven 19 déc.** | **Examen** | — |

## 4. Priorités (en cas de retard)

1. **Indispensables CPS** : catalogue, auth, panier, commande + livraison, paiement simulé, admin produits/catégories/commandes, responsive, en ligne, éditeur, thème, pages, extension.
2. Ensuite : recherche/filtres avancés, animations, pages éditoriales.
3. En dernier : finitions visuelles secondaires.

## 5. Documentation à produire

CLAUDE.md · README.md · CPS_REQUIREMENTS.md ✅ · PROJECT_PLAN.md ✅ · ARCHITECTURE.md · DATABASE_SCHEMA.md · SECURITY.md · TEST_REPORT.md · DEPLOYMENT.md · EXAM_PREPARATION.md · PROGRESS.md ✅
