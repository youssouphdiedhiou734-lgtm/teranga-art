# Dossier de preuves — TERANGA ART

Captures **réelles**, prises le **18/12/2026** dans le navigateur intégré, sur le site en production **https://teranga-art.vercel.app** (commit `84e27e6`), sans compte connecté. Aucune image n'est retouchée ni fabriquée.
Bureau : fenêtre 1280 × 800 (image réduite à 800 px de large). Mobile : 375 × 812.

## Captures disponibles (site public)

| Fichier | Ce qu'il prouve | Indicateur |
|---|---|---|
| `01-accueil-bureau.jpg` | Site en ligne, en-tête, bandeau d'annonce (Ziguinchor, paiement « simulation »), accueil | CR3-I3, CR2-I3 |
| `02-categorie-bijoux.jpg` | Catégorie avec sous-catégories (Colliers, Bracelets), fil d'Ariane, filtres | CR2-I3, CR2-I4 |
| `03-fiche-produit.jpg` | Fiche produit : prix FCFA, référence, stock, ajout au panier, mention « produit de démonstration » | CR2-I3 |
| `04-recherche-panier.jpg` | Recherche « panier » : 2 résultats | CR2-I3 |
| `05-promotions-tri-prix.jpg` | Filtre promotions + tri par prix croissant, badges de remise, produit épuisé | CR2-I3 |
| `06-nouveautes.jpg` | Page « Nouveautés » (30 derniers jours) | CR2-I3 |
| `07-panier.jpg` | Panier : récapitulatif, frais de livraison, seuil de livraison offerte, « total recalculé par nos serveurs » | CR2-I3, sécurité |
| `08-admin-sans-session-redirige-connexion.jpg` | `/admin` sans connexion → page de connexion (`?redirect=/admin`) | Sécurité |
| `10-plan-du-site.jpg` | Arborescence des pages en ligne | CR2-I1, CR2-I4 |
| `11-page-cms-nos-artisans.jpg` | Page créée depuis l'administration, publiée sur `/p/nos-artisans` | CR4-I3 |
| `12-page-404.jpg` | Adresse inconnue → page 404 aux couleurs du site (statut HTTP 404) | CR2-I4 |
| `13-localhost-accueil.jpg` | Le site servi par le **serveur Node.js local** (`npm start`, http://localhost:3000), 18/12 | **CR2-I2** |
| `14-localhost-plan-du-site.jpg` | Plan du site servi en local | CR2-I1 |
| `20-mobile-accueil.jpg` | Accueil sur téléphone | Responsive |
| `21-mobile-menu.jpg` | Menu mobile (catégories, Nouveautés, Promotions, Se connecter) | Responsive, CR2-I4 |
| `22-mobile-fiche-produit.jpg` | Fiche produit sur téléphone | Responsive |
| `serveur-node-next-start.txt` | Sortie réelle du serveur web Node.js lancé en local | **CR2-I2** |

Le panier de test (1 article, stockage local du navigateur) a été vidé après la capture ; **aucune commande n'a été passée**.

## Captures à réaliser par l'étudiant (espace d'administration)

Elles demandent une connexion administrateur. Elles n'ont **pas** été faites automatiquement (aucun mot de passe saisi par l'assistant sur le site en production). À faire avec votre propre compte admin, touche `Impr. écran` ou `Windows + Maj + S`, et enregistrer ici sous ces noms :

| Fichier à créer | Où | Indicateur |
|---|---|---|
| `23-admin-tableau-de-bord.png` | `/admin` | CR4 |
| `24-admin-produits.png` | Admin → Produits | CR4 |
| `25-admin-nouveau-produit-photos.png` | Admin → Produits → Nouveau (zone photos) | CR4 |
| `26-admin-utilisateurs-creer-editeur.png` | Admin → Utilisateurs (formulaire « Créer le compte éditeur ») | **CR4-I1** |
| `27-admin-apparence-themes.png` + `27b-site-theme-terracotta.png` | Admin → Apparence, puis le site avec un autre thème (**remettre Forêt ensuite**) | **CR4-I2** |
| `28-admin-extensions.png` + `28b-site-bouton-whatsapp.png` | Admin → Extensions, puis l'effet sur le site | **CR4-I4** |
| `29-admin-pages.png` | Admin → Pages | **CR4-I3** |
| `30-admin-commandes.png` | Admin → Commandes (changement de statut) | CR4 |
| `31-vercel-deploiements.png` | vercel.com → projet → Deployments (statut Ready) — **sans afficher de clé** | CR3-I2, CR3-I3 |
| `32-vercel-variables.png` | Settings → Environment Variables (valeurs masquées uniquement) | CR3-I2 |
| `33-supabase-tables.png` | Supabase → Table Editor (liste des 12 tables, RLS activé) | CR1-I2 |
| `34-github-depot.png` | Page du dépôt GitHub (historique des commits) | CR1-I4 |

⚠ Sur les captures Vercel / Supabase : ne jamais montrer la clé de service (`SUPABASE_SERVICE_ROLE_KEY`) ni un mot de passe.
