# TERANGA ART

> « L'artisanat africain à portée de main. »

Boutique e-commerce d'artisanat africain (textiles, bijoux, maroquinerie, décoration, soins naturels), réalisée pour l'épreuve **CPS Développement Web** (MEFPAI).

**Site en ligne : https://teranga-art.vercel.app**

> ⚠ Projet pédagogique : les 27 produits sont des **données de démonstration** (marquées `is_demo`) et les paiements Wave / Orange Money sont **simulés** — aucun débit réel.

## Fonctionnalités

| Espace | Fonctions |
|---|---|
| Boutique | Catégories et sous-catégories, recherche, filtres (prix, promotion, **nouveautés des 30 derniers jours**, disponibilité), tri, pagination, fiche produit avec galerie, prix en FCFA |
| Client | Inscription, connexion, mot de passe oublié, panier, commande (livraison à domicile ou retrait), paiement simulé, numéro de commande unique, suivi des 6 statuts, historique, profil |
| Administration `/admin` | Tableau de bord, produits et photos (jusqu'à 6 dès la création, réduites automatiquement), catégories, commandes et statuts, utilisateurs et **création d'éditeurs**, **pages** (CMS), **thèmes**, **extensions**, réglages, déconnexion |
| Contenu | À propos, Contact (formulaire réel), FAQ, Livraison et retours, CGV, Mentions légales, Confidentialité, Plan du site, page 404 personnalisée |
| Référencement | Titres et descriptions par page, `/robots.txt` (espaces privés exclus), `/sitemap.xml` généré depuis la base |

Rôles : **Administrateur** (tout), **Éditeur** (produits, catégories, pages), **Client** (achats).

## Technologies

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lucide · Zod · Supabase (PostgreSQL, Auth, Storage) · Vercel · Git / GitHub.

## Installation locale

Prérequis : Node.js 20+ (testé avec Node 24), npm, un projet Supabase.

```bash
git clone https://github.com/youssouphdiedhiou734-lgtm/teranga-art.git
cd teranga-art
npm install
cp .env.example .env.local     # puis renseigner les valeurs (voir ci-dessous)
```

Variables (`.env.local`, jamais versionné) :

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publiable (soumise aux règles RLS) |
| `NEXT_PUBLIC_SITE_URL` | URL du site (`http://localhost:3000` en local) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé secrète, **serveur uniquement** (création des comptes éditeur) |

Base de données : exécuter dans l'ordre les migrations de `supabase/migrations/` (`0001_schema`, `0002_seed`, `0003_hardening`).
Premier administrateur, après inscription sur le site :

```sql
update public.profiles set role = 'admin' where email = 'votre@email';
```

## Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement (http://localhost:3000) |
| `npm run build` | Compilation de production |
| `npm start` | **Serveur web Node.js de production** (preuve CR2-I2) |
| `npm run lint` | Vérification ESLint |

## Documentation

| Fichier | Contenu |
|---|---|
| [CPS_REQUIREMENTS.md](CPS_REQUIREMENTS.md) | Grille officielle CR1–CR4 et **grille de conformité** |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Besoins, architecture, choix techniques, arborescence (CR1, CR2-I1) |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Tables, relations, fonctions SQL, règles d'accès |
| [SECURITY.md](SECURITY.md) | Mesures de sécurité |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Hébergement, domaine, paramètres d'accès (CR3) |
| [TEST_REPORT.md](TEST_REPORT.md) | Tests réalisés et résultats |
| [EXAM_PREPARATION.md](EXAM_PREPARATION.md) | Dossier de présentation au jury : discours, démonstration, questions/réponses, partie théorique, plan de secours |
| [PROJECT_PLAN.md](PROJECT_PLAN.md) | Plan de réalisation et stratégie |
| [docs/preuves/](docs/preuves/) | Captures d'écran réelles du site (dossier de preuves) |
| [docs/archive-2026-12-18/](docs/archive-2026-12-18/) | Sauvegarde des documents avant la mise à jour du 18/12 |
| [PROGRESS.md](PROGRESS.md) | Journal d'avancement |
