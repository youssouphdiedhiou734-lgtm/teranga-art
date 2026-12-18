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
- Design system : palette officielle, 3 thèmes (Forêt, Terracotta, Nuit de Ziguinchor), typos Cormorant Garamond + Manrope (15/12)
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
- Supabase Auth configuré par le propriétaire : « Confirm email » désactivé, Site URL `https://teranga-art.vercel.app`, Redirect URLs (Vercel + localhost). Retest : inscription réelle par le formulaire → connecté directement, profil `customer` créé par le trigger ✔ ; compte d'essai supprimé ensuite (15/12)
- Premier compte administrateur : compte du propriétaire promu `admin` par SQL (15/12)
- **Administration** `/admin` (15/12), protégée par `requireRole` (layout + chaque page + chaque action) et par RLS :
  - Tableau de bord réel (`admin_stats`) : CA hors annulations, commandes, clients, produits, stock faible, messages de contact
  - Produits : liste/recherche/filtres/pagination, création, modification, publication, suppression, photos dès la création du produit (jusqu'à 6, aperçu, réduction automatique en WebP dans le navigateur, puis Supabase Storage ; ou adresse Unsplash), ajout ultérieur sur la page Modifier, photo principale
  - Catégories : arborescence, création/modification/suppression (produits conservés)
  - Commandes (admin) : filtre par statut, recherche, détail, changement de statut ; annulation → remise en stock
  - Utilisateurs (admin) : changement de rôle (impossible de se retirer soi-même le rôle admin), **création de compte éditeur** (CR4-I1, clé service côté serveur uniquement)
  - Pages CMS (CR4-I3) + page publique `/p/[slug]` (rendu texte sûr, aucun HTML interprété)
  - Apparence : 3 thèmes avec aperçu réel (CR4-I2) · Extensions : installer/activer/désactiver/désinstaller (CR4-I4) · Réglages : bandeau, livraison, coordonnées
- Tests de l'administration (15/12, localhost) :
  - Admin : produit vide → 3 erreurs ✔ ; prix barré < prix → refusé ✔ ; création → redirection + message ✔ ; photo par adresse ✔ ; envoi d'un vrai fichier PNG vers Storage ✔ ; photo principale ✔ ; suppression de photo ✔ ; référence en double → « déjà utilisée » ✔ ; stock modifié ✔ ; page produit publique OK, puis 404 après dépublication ✔ ; suppression → produit, images et fichier Storage supprimés (vérifié en SQL) ✔
  - Catégorie : création sous « Vêtements et mode », modification, suppression ✔
  - Commande TA-261215-1001 : « En préparation » ✔ ; annulation → stock 2 → 4, ventes 2 → 0, statut verrouillé ✔
  - Utilisateurs : mot de passe trop court refusé ✔ ; éditeur créé (rôle `editor`) ✔ ; changement de rôle vérifié en base ✔ ; sa propre ligne non modifiable ✔
  - Page CMS : création, affichage public, lien dans le pied de page, `<script>` affiché en texte (pas d'injection) ✔
  - Thème Terracotta appliqué à tout le site ✔ ; extension WhatsApp installée → bouton visible, désactivée, désinstallée ✔ ; réglages : WhatsApp invalide refusé, bandeau modifié visible sur le site ✔
  - Éditeur : menu limité (tableau de bord, produits, catégories, pages) ✔ ; `/admin/commandes`, `/utilisateurs`, `/apparence`, `/reglages` → `/?acces=refuse` ✔ ; suppression d'une page ✔
  - RLS testée en appel direct avec la session éditeur : thème non modifiable, 0 commande lisible, auto-promotion admin impossible, extensions non modifiables ✔
  - Mobile 375 px : menu tiroir, fermeture à la navigation, aucun débordement ✔
  - Données remises en état après les tests (thème Forêt, bandeau d'origine, compte client de test redevenu `customer`)
- Comptes de test (client et éditeur) utilisés pour les tests du 15/12 : **supprimés** le 15/12 avec leurs identifiants (`.env.local` nettoyé)
- **Pages de contenu** (15/12) : À propos, Contact (formulaire réel → table `contact_messages`, visible au tableau de bord admin), FAQ (accordéons accessibles `<details>`), Livraison et retours, CGV, Mentions légales, Confidentialité, Plan du site (catégories et pages CMS lues en base). Frais de livraison et coordonnées lus dans les réglages, caractère pédagogique et paiements simulés signalés
- Tests (15/12) : les 8 pages répondent 200 ✔ ; **53 liens internes** (en-tête, pied de page, plan du site, pages) testés, aucun en erreur ✔ ; contact : message trop court refusé, champs conservés ✔ ; envoi réel → enregistré en base (puis supprimé) ✔, formulaire vidé ✔ ; FAQ ouverture/fermeture ✔ ; mobile 375 px sans débordement ✔
- **Documentation** (15/12) : README, ARCHITECTURE (besoins, schéma, motivations, outils, arborescence, équivalents WordPress), DATABASE_SCHEMA, SECURITY, TEST_REPORT (≈ 100 vérifications réelles), EXAM_PREPARATION (7 réponses théoriques, scénario de démo, plan de secours WordPress, liste de la veille) ; grille de conformité de CPS_REQUIREMENTS mise à jour (15/15 indicateurs vérifiés, 3 à faire valider)
- Tests de production (15/12) : 17 pages publiques en 200, routes protégées → connexion, en-têtes de sécurité présents, 7 tentatives anonymes refusées (RLS) ; serveur Node.js local `next start` → 200 (preuve CR2-I2)

## 🟨 En cours
- (rien)

## ⬜ À faire
- Répétition chronométrée de la démonstration (EXAM_PREPARATION partie 2) et liste de contrôle de la veille (18/12)
- (fait) **Audit final et dossier d'examen (18/12)** : audit code / sécurité / base / site en ligne (TEST_REPORT §13, Z1–Z16) ; corrections 404 générale, robots.txt, sitemap.xml (commit 84e27e6, en ligne) ; sauvegarde des 10 documents dans docs/archive-2026-12-18/ puis mise à jour factuelle ; grille CPS réécrite sur 8 points avec états honnêtes (CR2-I2, CR3-I1, CR4-I2, CR4-I4 « à confirmer ») ; 14 captures réelles du site public + sortie du serveur Node dans docs/preuves/ (captures admin : liste à faire par l'étudiant) ; EXAM_PREPARATION.md réécrit (12 sections, discours, démo 10 min, questions du jury)
- (fait) Page « Nouveautés » corrigée (18/12) : elle affichait la boutique entière ; c'est maintenant un vrai filtre (produits ajoutés ces 30 derniers jours, combinable avec les autres filtres), testé bureau et mobile (TEST_REPORT C12–C16)
- (fait) Bouton « Se déconnecter » dans la barre latérale de l'admin, bureau et mobile (18/12) : testé admin + client (TEST_REPORT D1–D3). Compte temporaire de test créé puis supprimé
- (fait) Multilingue FR/EN : analysé le 18/12, **reporté après l'examen** à la demande (≈ 88 fichiers, ≈ 600 textes ; prévoir une branche + aperçu Vercel)
- (fait) Photos dans « Nouveau produit » (15/12) : sélection multiple avec aperçus, réduction automatique (photo de 4,5 Mo → 750 Ko), contrôles format/poids côté navigateur et serveur ; testé en local, bureau et 375 px (TEST_REPORT P13–P20). Compte admin temporaire de test créé puis supprimé
- (fait) Localisation de la boutique passée de Dakar à **Ziguinchor** (15/12) : textes du site, ville par défaut de la commande, thème « Nuit de Ziguinchor », réglages en base (bandeau, adresse de retrait, adresse de contact) et seed
- (fait) Nettoyage avant l’examen (15/12) : commande TA-261215-1001 (annulée, stock déjà rendu) et les 2 comptes de test supprimés. Base vérifiée : 1 compte (admin), 0 commande, 0 message, 27 produits, thème Forêt. Le prochain numéro de commande sera TA-…-1002 (séquence non réinitialisée)

## ⛔ Bloqué
- (rien)

## 🔍 À vérifier
- Format de l'examen : projet préparé autorisé ou réalisation sur place ?
- Acceptation par l'évaluateur des équivalents CR2-I2, CR4-I2, CR4-I4 et du sous-domaine (CR3-I1)
- Captures de l'espace admin, Vercel, Supabase, GitHub (docs/preuves/README.md) — à faire par l'étudiant
- Plan de secours WordPress non répété (XAMPP présent, WordPress à télécharger)
- Création d'éditeur, thème, extensions et envoi de photos : rejouer une fois sur le site en ligne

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
| 18/12 | Équivalents WordPress marqués « à confirmer » et non « conformes » | Seul le jury peut les accepter ; ne pas surévaluer |
| 18/12 | Captures admin laissées à l'étudiant | Aucun mot de passe saisi par l'assistant sur le site en production |
