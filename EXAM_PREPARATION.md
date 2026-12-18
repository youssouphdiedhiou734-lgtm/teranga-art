# EXAM_PREPARATION — TERANGA ART

Épreuve CPS Développement Web — **vendredi 19 décembre 2026**.
Partie théorique (1 h) · Partie pratique : « Créer, administrer et mettre en ligne un site web ».

> Dossier mis à jour le **18/12/2026** après l'audit final (ancienne version : `docs/archive-2026-12-18/EXAM_PREPARATION.md`).
> Légende utilisée : **[vérifié]** = testé et constaté · **[déclaré]** = affirmé dans la documentation, sans nouvelle vérification · **[à vérifier]** = à contrôler (souvent par le jury ou le jour J).
> Reformule tout avec tes propres mots : le jury doit sentir que tu comprends, pas que tu récites.

---

# PARTIE A — Dossier de présentation (12 sections)

## 1. Présentation du projet

**TERANGA ART** est une boutique en ligne d'artisanat africain (vêtements en wax, sacs en cuir, bijoux, poterie, vannerie, sculptures, soins naturels), installée — fictivement — à **Ziguinchor**.
« Teranga » signifie « hospitalité » en wolof. Slogan : « L'artisanat africain à portée de main. »

- Site en ligne : **https://teranga-art.vercel.app** [vérifié 18/12 : HTTP 200]
- Code : dépôt GitHub `youssouphdiedhiou734-lgtm/teranga-art`, 19 commits [vérifié 18/12]
- Contenu : 27 produits de démonstration (marqués comme tels), 22 catégories et sous-catégories, 8 pages de contenu, 1 page créée depuis l'admin [vérifié]

## 2. Problématique et besoins

**Problème** : une start-up d'artisans vend surtout sur place et par WhatsApp. Elle veut toucher des clients au Sénégal et à l'étranger, avec un catalogue clair, des commandes suivies et un paiement adapté (Wave, Orange Money).

**Besoins du sujet** (détail : ARCHITECTURE.md §1) :

| # | Besoin | Réponse |
|---|---|---|
| S1 | Catalogue avec images, prix, description | Catalogue, catégories, fiche produit avec galerie, prix FCFA |
| S2 | Inscription, connexion, panier | Comptes Supabase, panier persistant |
| S3 | Commande avec choix de livraison | Domicile ou retrait à l'atelier, numéro de commande unique |
| S4 | Administration produits, catégories, commandes | Espace `/admin` protégé par rôle |
| S5 | Paiement (simulation acceptée) | Wave / Orange Money **simulés et signalés**, paiement à la livraison |
| S6 | Pages qui rendent le site attractif | Recherche, filtres, promotions, nouveautés, À propos, FAQ, Contact… |
| S7 | Responsive | Testé à 375 px (téléphone) et sur ordinateur |

**Besoins implicites** que j'ai ajoutés : sécurité des comptes et des prix, honnêteté (aucun faux avis, paiement clairement simulé), travail à plusieurs (rôle éditeur), hébergement gratuit.

## 3. Objectifs

1. Livrer une **première version fonctionnelle** couvrant S1 à S7.
2. Couvrir les **15 indicateurs** de la grille CR1–CR4.
3. Garantir que **le client ne peut pas tricher sur les prix** ni voir les données des autres.
4. Mettre le site **en ligne gratuitement**, avec mise à jour automatique.
5. Permettre à une personne non technicienne de **gérer le site** (produits, pages, thème, extensions) sans toucher au code.

## 4. Architecture

```
Navigateur (téléphone / ordinateur)
      │ HTTPS
      ▼
Vercel ── Next.js 16 (serveur Node.js) : pages, contrôle des accès (proxy.ts), actions serveur
      │ HTTPS (clé publique + session de l'utilisateur)
      ▼
Supabase ── PostgreSQL (12 tables, sécurité RLS) · Auth (comptes) · Storage (photos)

GitHub (code) ──push──▶ Vercel recompile et publie automatiquement
```

Trois espaces : **boutique** (public), **compte client**, **administration** (éditeur ou administrateur).
36 pages au total [vérifié dans le code] — voir `/plan-du-site` et ARCHITECTURE.md §5.

## 5. Justification des technologies

| Technologie | Pourquoi |
|---|---|
| **Next.js + React + TypeScript** | Un seul projet pour l'interface et le serveur ; pages préparées côté serveur (rapides, bien référencées) ; TypeScript signale les erreurs avant la mise en ligne |
| **Supabase (PostgreSQL)** | Vraie base relationnelle (transactions, contraintes) adaptée aux commandes ; comptes et stockage d'images inclus ; règles d'accès par ligne (RLS) ; gratuit |
| **Vercel** | Hébergement gratuit, HTTPS automatique, mise en ligne à chaque `git push` |
| **Tailwind CSS** | Mise en page responsive rapide ; couleurs en variables, d'où le changement de thème en un clic |
| **Zod** | Vérification de tous les formulaires côté serveur |
| **Git / GitHub** | Historique, sauvegarde, lien avec Vercel |

**Pourquoi pas WordPress ?** WordPress + WooCommerce s'installe plus vite. Mais :
- avec WordPress, la sécurité dépend d'extensions tierces ; ici, la logique de commande est entièrement maîtrisée (prix recalculés par la base) ;
- le code est versionné et testable ;
- **en contrepartie**, les notions WordPress de la grille (thème, extension) ont dû être **recréées** : c'est le principal risque, d'où le plan de secours (partie D).

## 6. Base de données

12 tables PostgreSQL (détail : DATABASE_SCHEMA.md) :

- `profiles` (comptes et rôles)
- `categories` (avec sous-catégories)
- `products`, `product_images`
- `orders`, `order_items` (prix figé), `payments` (simulés)
- `pages` (CMS)
- `site_settings` (thème, livraison, contact)
- `extensions`
- `newsletter_subscribers`, `contact_messages`

Points forts :
- **RLS activé sur les 12 tables** [vérifié] ;
- fonction `place_order` : une seule transaction qui relit les prix, vérifie et décrémente le stock et calcule la livraison ;
- 3 migrations versionnées, identiques à la base en ligne [vérifié].

## 7. Fonctionnalités

| Espace | Fonctions |
|---|---|
| **Boutique** | Accueil, catégories / sous-catégories, recherche, filtres (prix, promotion, nouveautés, disponibilité), tri, pagination, fiche produit, panier, plan du site, page 404 |
| **Client** | Inscription, connexion, mot de passe oublié, commande (domicile / retrait), paiement simulé Wave / Orange Money / à la livraison, suivi en 6 statuts, historique, profil, déconnexion |
| **Administration** | Tableau de bord, produits (jusqu'à 6 photos dès la création, réduites automatiquement), catégories, commandes et statuts, utilisateurs et **création d'éditeurs**, **pages**, **thèmes**, **extensions**, réglages, déconnexion |
| **Contenu** | À propos, Contact (formulaire réel), FAQ, Livraison et retours, CGV, Mentions légales, Confidentialité |
| **Référencement** | Titres par page, `robots.txt`, `sitemap.xml` (61 adresses) [vérifié] |

**Statuts d'une commande** : en attente → confirmée (paiement simulé réussi) → en préparation → expédiée → livrée (ou annulée).
Les trois dernières étapes sont **changées par l'administrateur** dans Admin → Commandes.

## 8. Sécurité

1. Mots de passe **jamais stockés en clair** (Supabase Auth, hachage bcrypt), HTTPS partout.
2. **Trois barrières** : `proxy.ts` (connexion obligatoire), `requireRole()` dans chaque page et action d'admin, **RLS** dans la base [vérifié : 16/16 pages admin protégées].
3. **Prix jamais pris dans le navigateur** : `place_order` relit tout en base.
4. **Clé secrète** uniquement côté serveur, de type « sensitive » sur Vercel, absente de tout l'historique Git [vérifié].
5. Formulaires validés côté serveur (Zod) ; pas de HTML interprété (anti-XSS) ; photos contrôlées (type, taille, nom aléatoire).
6. 5 en-têtes de sécurité HTTP [vérifié en production].
7. **Test d'intrusion simple** [vérifié 18/12] : avec la seule clé publique, impossible de lire les commandes ou les profils, de créer un produit, de changer le thème ou d'envoyer un fichier.

**Limites assumées** :
- pas d'anti-spam sur le formulaire de contact ;
- confirmation d'e-mail désactivée (service d'e-mail gratuit limité) ;
- pas d'authentification à deux facteurs ;
- protection des mots de passe divulgués désactivée (réglage Supabase).

## 9. Hébergement

| Élément | Valeur |
|---|---|
| Hébergeur | Vercel (gratuit), région Dublin |
| Base de données | Supabase (gratuit), région Irlande |
| Nom de domaine | `teranga-art.vercel.app` (sous-domaine gratuit, HTTPS) — **aucun domaine acheté** |
| Paramètres d'accès | 4 variables d'environnement sur Vercel (3 publiques, 1 secrète) [vérifié] |
| Déploiements | 12 déploiements de production, tous « Ready » [vérifié] ; 0 erreur d'exécution sur 7 jours [vérifié] |
| Serveur web local | `npm run build` puis `npm start` → « Ready in 771 ms » [vérifié 18/12] |

## 10. Administration

| Action CPS | Où dans TERANGA ART | État |
|---|---|---|
| Créer un compte éditeur (CR4-I1) | Admin → Utilisateurs → « Créer le compte éditeur » | Fonctionne [vérifié en local le 15/12], à refaire en démo |
| Changer un thème (CR4-I2) | Admin → Apparence → Forêt / Terracotta / Nuit de Ziguinchor | Fonctionne ; **équivalence à faire accepter** |
| Ajouter une page (CR4-I3) | Admin → Pages → Nouvelle page → `/p/…` + pied de page | Fonctionne |
| Ajouter une extension (CR4-I4) | Admin → Extensions → installer / activer (WhatsApp, cookies, compte à rebours, newsletter) | Fonctionne ; **équivalence à faire accepter** |

**L'éditeur** gère produits, catégories et pages. Il n'a pas accès aux commandes, aux utilisateurs, au thème, aux extensions ni aux réglages (bloqué dans le menu, par l'adresse et par la base).

## 11. Difficultés rencontrées et solutions

| Difficulté | Solution |
|---|---|
| Next.js 16 : `middleware` renommé `proxy.ts`, paramètres de page asynchrones | Lecture de la documentation de la version installée |
| Empêcher la fraude sur les prix | Fonction SQL `place_order` : prix relus en base, stock verrouillé, une seule transaction |
| E-mails de confirmation : le service gratuit n'envoie qu'à l'équipe | Confirmation désactivée, limite documentée |
| Photos de téléphone trop lourdes (plus de 4 Mo) | Réduction automatique dans le navigateur (WebP, 1600 px) avant l'envoi, contrôle revérifié côté serveur |
| « Nouveautés » affichait la même chose que « Boutique » | Vrai filtre : produits ajoutés depuis 30 jours |
| Pas de bouton de déconnexion dans l'admin | Ajouté dans la barre latérale |
| Adresse inconnue → page 404 anglaise par défaut | Page 404 aux couleurs du site |
| Grille pensée pour WordPress | Recréation de l'éditeur, des thèmes, des pages et des extensions + plan de secours WordPress |

## 12. Conclusion

TERANGA ART est une **première version fonctionnelle, en ligne et sécurisée**, qui couvre les 7 besoins du sujet.
- **Points forts** : sécurité des prix et des données, responsive, administration complète, documentation et tests.
- **Points ouverts** : acceptation par le jury des équivalences WordPress (serveur web, thème, extension) et du sous-domaine gratuit.
- **Évolutions** : vrai paiement Wave / Orange Money, domaine `.sn`, version anglaise, e-mails de confirmation, anti-spam.

---

# PARTIE B — Discours oral (5 à 7 minutes)

> ≈ 750 mots, à dire calmement. Les **[gestes]** indiquent quoi montrer.

**Introduction (45 s)**
« Bonjour. Je vais vous présenter TERANGA ART, une boutique en ligne d'artisanat africain basée à Ziguinchor. Le sujet demandait une plateforme e-commerce pour une start-up d'artisans qui vise un public national et international. J'ai réalisé une application web complète, aujourd'hui en ligne à l'adresse teranga-art.vercel.app. » **[ouvrir le site]**

**Les besoins (1 min)**
« J'ai d'abord relevé les besoins du sujet :
- un catalogue avec images, prix et descriptions ;
- des comptes clients avec un panier ;
- une commande avec choix de la livraison ;
- un paiement, en simulation ;
- une administration ;
- un site attractif et responsive.

J'ai ajouté des besoins implicites : la sécurité des prix, l'honnêteté envers le client (le paiement est clairement indiqué comme simulé) et le travail à plusieurs grâce au rôle éditeur. »

**L'architecture et les choix (1 min 30)**
« L'architecture a trois couches. **[montrer le schéma]**
- Le navigateur affiche le site.
- Le serveur Next.js, hébergé sur Vercel, prépare les pages et contrôle les accès.
- Supabase fournit la base PostgreSQL, les comptes et le stockage des photos.

J'ai choisi Next.js parce qu'un seul projet gère l'interface et le serveur, et parce que les pages sont préparées côté serveur, donc rapides. J'ai choisi Supabase pour avoir une vraie base relationnelle, adaptée aux commandes, avec des règles de sécurité ligne par ligne. Vercel met le site en ligne gratuitement, en HTTPS, à chaque modification envoyée sur GitHub.

J'aurais pu utiliser WordPress. Mais je voulais maîtriser moi-même la logique de commande : chez moi, le prix n'est jamais pris dans le navigateur, la base de données le relit au moment de la commande. »

**Démonstration rapide (2 min)**
« Un client parcourt les catégories, fait une recherche, ouvre une fiche produit et ajoute au panier. **[montrer]** Le panier calcule les frais de livraison. À la commande, il choisit la livraison à domicile ou le retrait, puis le paiement Wave simulé. Il obtient un numéro de commande et suit sa commande.

Côté administration **[montrer]**, l'administrateur voit la commande et change son statut. Il peut aussi :
- créer un compte éditeur ;
- changer le thème du site ;
- ajouter une page ;
- installer une extension, comme le bouton WhatsApp.

Ce sont les quatre indicateurs du critère 4. »

**Sécurité (45 s)**
« La sécurité repose sur trois barrières :
- les routes protégées ;
- la vérification du rôle dans chaque action ;
- les règles RLS dans la base.

J'ai testé : avec la clé publique, qu'un visiteur peut voir, on ne peut lire aucune commande, ni créer de produit. Les mots de passe ne sont jamais stockés en clair, et la clé secrète reste côté serveur. »

**Conclusion (30 s)**
« Le site est en ligne, responsive et documenté, avec un rapport de tests. Ses limites sont connues : le paiement est simulé, le domaine est un sous-domaine gratuit et il n'y a pas encore d'anti-spam. Pour une version 2, je prévois le vrai paiement Wave et Orange Money, un domaine .sn et une version anglaise. Merci, je suis prêt pour vos questions. »

---

# PARTIE C — Scénario de démonstration (10 minutes)

**Préparer avant** :
- onglet 1 : le site public ;
- onglet 2 (fenêtre privée) : connecté en **administrateur** ;
- un terminal ouvert dans le dossier du projet ;
- le téléphone en 4G avec le site ouvert ;
- le thème sur **Forêt** [vérifié 18/12] ;
- extensions [vérifié 18/12] : Newsletter et Bouton WhatsApp **installées et actives** ; Bandeau cookies et Compte à rebours **non installés** (prêts pour la démonstration).

| Min | Action | Ce que ça prouve |
|---|---|---|
| 0:00 | **Demander à l'évaluateur** s'il accepte le serveur Node.js, les thèmes et les extensions de l'application comme équivalents WordPress (sinon → partie D) | Sécuriser CR2-I2, CR4-I2, CR4-I4 |
| 0:30 | Montrer le schéma (section 4) et `/plan-du-site` | CR1, CR2-I1 |
| 1:30 | Terminal : `npm start` (déjà compilé) → http://localhost:3000 s'ouvre | **CR2-I2** |
| 2:30 | Site en ligne : catégorie → recherche → fiche produit → panier | CR2-I3, CR2-I4, S1, S2 |
| 4:00 | Commande : retrait sur place → paiement Wave **simulé** → numéro de commande et suivi | S3, S5 |
| 5:30 | Admin → Commandes → passer la commande « En préparation » → le client le voit | S4 |
| 6:15 | Admin → Utilisateurs → **créer un compte éditeur** | **CR4-I1** |
| 7:00 | Admin → Apparence → **Terracotta** → montrer la boutique → revenir à **Forêt** | **CR4-I2** |
| 7:45 | Admin → Pages → **nouvelle page** publiée → visible sur `/p/…` et dans le pied de page | **CR4-I3** |
| 8:30 | Admin → Extensions → **installer + activer « Bandeau cookies »** (ou « Compte à rebours promo ») → effet visible sur le site | **CR4-I4** |
| 9:15 | Téléphone : même site en ligne ; Vercel → Deployments « Ready » (**ne pas** ouvrir les valeurs des variables) | **CR3-I1 à I3**, responsive |
| 10:00 | Fin | — |

**Après la démo** :
- annuler la commande de test (Admin → Commandes) ;
- supprimer la page de test ;
- désinstaller l'extension ajoutée pendant la démo ;
- vérifier que le thème est revenu sur Forêt.

Le compte éditeur de test peut être gardé ou supprimé.

---

# PARTIE D — Plan de secours WordPress (si l'évaluateur exige WordPress)

Objectif : démontrer **littéralement** CR2-I2, CR4-I2 et CR4-I4 en moins de 45 minutes, **en plus** de TERANGA ART.

1. Installer **XAMPP** (Apache + MySQL + PHP) et démarrer Apache et MySQL → **serveur web installé**.
2. phpMyAdmin (`http://localhost/phpmyadmin`) → créer la base `teranga_wp`.
3. Télécharger WordPress (wordpress.org), le décompresser dans `C:\xampp\htdocs\teranga`, ouvrir `http://localhost/teranga` et suivre l'installation.
4. Extensions → Ajouter → **WooCommerce** → installer, activer (**ajouter une extension**).
5. Apparence → Thèmes → installer et activer **Storefront** ou **Astra** (**changer un thème**).
6. Pages → Ajouter : À propos, Contact (**ajouter des pages**).
7. Comptes → Ajouter → rôle **Éditeur** (**créer un compte éditeur**).
8. WooCommerce → Produits → quelques produits (prix en FCFA, « paiement à la livraison »).

État constaté sur ton PC le 18/12 [vérifié] : **XAMPP est déjà installé** dans `C:\xampp` (Apache 2.4.58, PHP 8.0.30, MySQL, phpMyAdmin) ; **WordPress n'y est pas encore**.
⚠ **[à vérifier]** Ce plan n'a **pas été répété**. Télécharge WordPress **ce soir** (et vérifie que sa version accepte PHP 8.0, sinon prends une version compatible) pour ne pas dépendre du réseau de la salle.

---

# PARTIE E — Questions probables du jury et réponses

| Question | Réponse courte |
|---|---|
| Pourquoi ne pas avoir utilisé WordPress ? | Pour maîtriser la logique de commande et la sécurité des prix. WordPress dépend d'extensions tierces. J'ai recréé éditeur, thèmes, pages et extensions dans l'admin, et je sais aussi installer WordPress (plan de secours). |
| Où est le « serveur web installé » ? | Node.js avec le serveur de Next.js : `npm run build` puis `npm start` lance un serveur web sur le port 3000. En production, c'est Vercel qui l'exécute. |
| Votre « thème », c'est vraiment un thème ? | C'est un jeu de couleurs et d'ambiances appliqué à tout le site depuis l'administration, sans toucher au code, comme un thème. Ce n'est pas un fichier de thème WordPress : je vous laisse juger l'équivalence. |
| Et vos « extensions » ? | 4 modules activables (WhatsApp, cookies, compte à rebours, newsletter), installables et désinstallables depuis l'admin avec effet immédiat. Ils sont intégrés au code, pas téléchargés d'une bibliothèque comme les extensions WordPress. |
| Comment empêchez-vous un client de changer le prix ? | Le navigateur n'envoie que l'identifiant du produit et la quantité. La fonction SQL `place_order` relit le prix en base, vérifie le stock et calcule le total dans une transaction. |
| Où sont stockés les mots de passe ? | Chez Supabase Auth, hachés avec bcrypt. Jamais en clair, et je n'y ai jamais accès. |
| Qu'est-ce que RLS ? | Row Level Security : des règles dans PostgreSQL qui décident, ligne par ligne, qui peut lire ou modifier. Un client ne voit que ses commandes, même s'il contourne le site. |
| Quelle différence entre admin et éditeur ? | L'éditeur gère produits, catégories et pages. L'admin gère en plus commandes, utilisateurs, thème, extensions et réglages. |
| Le paiement fonctionne vraiment ? | Non, il est **simulé** et c'est écrit sur le site. Le vrai paiement demanderait un compte marchand Wave / Orange Money et leur API. |
| Pourquoi pas de nom de domaine acheté ? | Le sous-domaine Vercel est gratuit et en HTTPS. Un domaine `.sn` ou `.com` se branche en quelques minutes une fois acheté ; je n'ai rien acheté sans l'accord du client. |
| Combien de temps et combien ça coûte ? | Voir partie F, questions 3 à 5. Hébergement : 0 FCFA. Main-d'œuvre : une estimation, pas un prix constaté. |
| Avez-vous écrit tout le code vous-même ? | **Réponds honnêtement** : j'ai conçu le projet et utilisé un assistant IA (Claude Code) pour écrire et vérifier le code. J'ai relu, testé et je sais expliquer chaque partie. Prépare-toi à expliquer `place_order`, `requireRole` et une page. |
| Le site a-t-il des extensions comme WordPress ? | Voir « Et vos extensions ? ». Bouton WhatsApp et Newsletter sont actifs ; je peux en installer une autre devant vous. |
| Que se passe-t-il si deux clients achètent le dernier article ? | `place_order` verrouille la ligne produit (`for update`) : le second reçoit « stock insuffisant ». |
| Le site est-il responsive ? | Oui, conçu d'abord pour le mobile ; testé à 375 px (captures `docs/preuves/20-22`). |
| Comment mettez-vous à jour le site ? | `git push` sur GitHub → Vercel recompile et publie automatiquement (12 déploiements à ce jour). |
| Les avis et produits sont-ils réels ? | Les produits sont des données de démonstration signalées sur chaque fiche. Il n'y a **aucun faux avis**. |
| Que feriez-vous ensuite ? | Vrai paiement, domaine `.sn`, version anglaise, e-mails de confirmation, anti-spam, tests automatisés. |

---

# PARTIE F — Réponses à la partie théorique (1 h)

### 1. Choix de l'outil de conception
Application web sur mesure :
- **Next.js (React, TypeScript)** pour le site ;
- **Supabase** pour la base de données, les comptes et les images ;
- **Vercel** pour l'hébergement.

Conception dans **Visual Studio Code**, avec un assistant IA (**Claude Code**). Code versionné avec **Git / GitHub**. Maquette prototypée directement dans le navigateur (pas de Figma).

### 2. Motivations du choix
- **Besoins du client couverts** : catalogue, comptes, panier, commande, livraison, paiement simulé, administration.
- **Sécurité des prix** : prix recalculés par la base de données.
- **Un seul projet** pour l'interface et le serveur ; pages rendues côté serveur.
- **Responsive** natif (Tailwind CSS, mobile d'abord).
- **Coût d'hébergement nul** et mise en ligne automatique.
- **Évolutif** : vrai paiement, domaine personnalisé, e-mails, sans changer d'architecture.

### 3. Délai de conception
| Étape | Durée réelle |
|---|---|
| Analyse du sujet, besoins, grille CR1–CR4 | ½ journée |
| Architecture, modèle de données, design system | ½ journée |
| **Total** | **1 journée** (15/12/2026) |

Pour un vrai client : **1 semaine** (entretiens, maquettes validées, contenus fournis).

### 4. Délai de réalisation
Le développement principal a été fait le **15/12/2026**, de façon intensive avec un assistant IA [vérifié : historique Git]. Les 15 et 18/12 ont servi aux compléments, aux corrections, aux tests et à la documentation.
Pour un vrai client : **3 à 4 semaines** (développement, recette, corrections, formation).

### 5. Coût de réalisation
| Poste | Coût |
|---|---|
| Hébergement Vercel (offre gratuite) | 0 FCFA / mois |
| Supabase (offre gratuite) | 0 FCFA / mois |
| GitHub, VS Code, Node.js | 0 FCFA |
| Sous-domaine `teranga-art.vercel.app` | 0 FCFA |
| Domaine `.com` / `.sn` | optionnel — prix à vérifier chez un registraire le jour de l'achat |
| **Main-d'œuvre** (hypothèse, pas un prix constaté) | jours × taux journalier, ex. 20 j × 25 000 FCFA = **500 000 FCFA** |

### 6. Mesures de sécurité
Voir la section A-8 et SECURITY.md.

### 7. Outils de réalisation
- VS Code, Claude Code, Node.js 24 / npm ;
- Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, Lucide, Zod ;
- Supabase (PostgreSQL, Auth, Storage) ;
- Git / GitHub, Vercel ;
- navigateur (outils de développement, mode mobile).

---

# PARTIE G — Chaque technologie expliquée simplement

| Mot | Explication simple |
|---|---|
| **HTML / CSS / JavaScript** | La structure, l'apparence et le comportement d'une page web. |
| **React** | Bibliothèque JavaScript pour construire l'interface en petits blocs réutilisables (« composants » : une carte produit, un bouton…). |
| **Next.js** | Cadre de travail au-dessus de React. Il crée les pages à partir des dossiers (`src/app/boutique/page.tsx` → `/boutique`), les prépare côté serveur et exécute du code serveur (« actions serveur »). |
| **TypeScript** | JavaScript avec des types : l'éditeur signale les erreurs (ex. un nombre attendu, du texte reçu) avant la mise en ligne. |
| **Node.js** | Programme qui exécute JavaScript hors du navigateur. C'est le **serveur web** du projet (`npm start`). |
| **npm** | Gestionnaire de paquets : installe les bibliothèques (`npm install`) et lance les commandes (`npm run build`). |
| **Tailwind CSS** | Styles écrits directement avec des classes courtes (`p-4`, `text-lg`) ; adaptation au mobile avec `md:`, `lg:`. |
| **Supabase** | Service en ligne qui fournit une base PostgreSQL, la gestion des comptes et le stockage de fichiers. |
| **PostgreSQL** | Base de données relationnelle : des tables liées entre elles (une commande → ses lignes → les produits). |
| **SQL** | Langage pour interroger la base (`select`, `insert`, `update`). |
| **RLS** | Règles de sécurité dans la base : « un client ne lit que ses propres commandes ». |
| **Transaction** | Groupe d'opérations « tout ou rien » : si le stock manque, rien n'est enregistré. |
| **Vercel** | Hébergeur : il récupère le code sur GitHub, le compile et le publie en HTTPS. |
| **Git / GitHub** | Git enregistre l'historique des modifications ; GitHub le stocke en ligne. |
| **Variable d'environnement** | Réglage secret ou propre à un serveur (adresse de la base, clé), gardé hors du code. |
| **Clé publique / clé secrète** | La clé publique peut être vue par tous mais est limitée par RLS. La clé secrète contourne RLS : elle ne quitte jamais le serveur. |
| **HTTPS** | Connexion chiffrée entre le navigateur et le serveur (cadenas). |
| **Zod** | Outil qui vérifie qu'un formulaire contient bien ce qu'on attend (e-mail valide, nombre positif…). |
| **Responsive** | Le site s'adapte à la taille de l'écran (téléphone, tablette, ordinateur). |
| **CMS** | Système de gestion de contenu : modifier le site sans programmer (comme WordPress, ou notre admin). |

---

# PARTIE H — Points à maîtriser absolument

1. **Dire le lien du site sans hésiter** et l'ouvrir sur téléphone.
2. **Expliquer le parcours d'une commande** : panier (navigateur) → `place_order` (base) → numéro → paiement simulé → statuts changés par l'admin.
3. **Expliquer les trois barrières de sécurité** (proxy, `requireRole`, RLS) et pourquoi le prix n'est jamais pris dans le navigateur.
4. **Lancer le serveur local** : `npm run build` puis `npm start`, et expliquer que c'est un serveur web Node.js.
5. **Les 4 actions d'administration** CR4 en moins de 3 minutes, sans chercher les menus.
6. **Admin et éditeur** : différence de droits, et pourquoi.
7. **Où sont les secrets** : `.env.local` (non versionné) et Vercel ; ne jamais les afficher.
8. **Ouvrir un fichier et l'expliquer** : `src/lib/auth.ts` (`requireRole`), `src/app/actions/admin.ts`, `supabase/migrations/0001_schema.sql` (`place_order`).
9. **Les limites** : paiement simulé, sous-domaine gratuit, pas d'anti-spam, produits de démonstration.
10. **La question WordPress** : savoir argumenter, et savoir faire le plan de secours.
11. **Les chiffres réels** : 36 pages, 12 tables, 27 produits, 22 catégories, 3 rôles, 6 statuts de commande, 4 extensions, 3 thèmes.

---

# PARTIE I — Liste de contrôle (ce soir 18/12 et demain matin)

- [ ] https://teranga-art.vercel.app répond (accueil, boutique, une fiche produit) — **vérifié le 18/12 après-midi**
- [ ] Connexion admin OK avec **ton** mot de passe (le connaître par cœur)
- [ ] Faire les captures de l'espace admin listées dans `docs/preuves/README.md`
- [ ] Répéter la démonstration (partie C) une fois, chronométrée ; puis annuler la commande de test
- [ ] `npm run build` et `npm start` fonctionnent sur l'ordinateur que tu apporteras
- [ ] Thème sur **Forêt** ; au moins une extension **non installée** à ajouter devant le jury (Bandeau cookies — état vérifié le 18/12)
- [ ] Ouvrir le site la veille : le projet Supabase gratuit se met en pause après une longue inactivité
- [ ] XAMPP est installé : télécharger **WordPress** en avance et faire un essai (plan de secours, partie D)
- [ ] Documents ouverts ou imprimés : ce fichier, CPS_REQUIREMENTS §5 (grille), ARCHITECTURE, SECURITY, TEST_REPORT
- [ ] Demander à l'établissement si un projet préparé à l'avance est accepté, ou si tout doit être fait sur place
- [ ] Téléphone chargé, 4G disponible
