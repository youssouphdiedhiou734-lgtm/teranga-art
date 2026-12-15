# EXAM_PREPARATION — TERANGA ART

Épreuve CPS Développement Web — **vendredi 19 décembre 2026**.
Partie théorique (1 h) · Partie pratique (5 h) : « Créer, administrer et mettre en ligne un site web ».

> Réponses à reformuler avec tes propres mots. Les chiffres de coût marqués « hypothèse » sont des estimations à adapter : ce ne sont pas des prix constatés.

---

## Partie 1 — Réponses à la partie théorique

### 1. Choix de l'outil de conception
Application web sur mesure : **Next.js (React, TypeScript)** pour le site, **Supabase** pour la base de données, l'authentification et les images, **Vercel** pour l'hébergement. Conception dans **Visual Studio Code**, avec un assistant IA (Claude Code) ; code versionné avec **Git / GitHub**.

### 2. Motivations du choix
- **Besoins du client couverts** : catalogue, comptes, panier, commande avec livraison, paiement simulé, administration (voir ARCHITECTURE.md §1).
- **Sécurité des prix** : les prix sont recalculés par la base de données, jamais pris dans le navigateur.
- **Un seul projet** pour l'interface et le serveur ; pages rendues côté serveur, donc rapides et bien référencées.
- **Responsive** natif (Tailwind CSS, conception mobile d'abord).
- **Coût d'hébergement nul** (offres gratuites Vercel et Supabase) et mise en ligne automatique à chaque modification.
- **Évolutif** : vrai paiement Wave / Orange Money, domaine personnalisé, e-mails, sans changer d'architecture.
- *Comparaison WordPress* : plus rapide à installer, mais dépend d'extensions tierces (mises à jour, failles) et offre moins de contrôle sur la logique de commande. Les fonctions WordPress de la grille (éditeur, thèmes, pages, extensions) ont été recréées dans l'administration.

### 3. Délai de conception
| Étape | Durée réelle |
|---|---|
| Analyse du sujet, besoins, grille CR1–CR4 | ½ journée |
| Architecture, modèle de données, design system (palette, thèmes) | ½ journée |
| **Total conception** | **1 journée** (15/12/2026) |

Pour un vrai client, prévoir **1 semaine** : entretiens, maquettes validées, contenus fournis.

### 4. Délai de réalisation
Développement réalisé le **15 décembre 2026**, de façon intensive avec un assistant IA ; les 16–18/12 sont réservés aux vérifications et à la répétition (voir PROJECT_PLAN.md).
Ordre : base de données et accueil → boutique → panier, comptes et commande → administration → pages de contenu → tests et documentation.
Pour un vrai client : **3 à 4 semaines** (développement, recette par le client, corrections, formation à l'administration).

### 5. Coût de réalisation
| Poste | Coût |
|---|---|
| Hébergement Vercel (offre gratuite) | 0 FCFA / mois |
| Supabase (offre gratuite : base 500 Mo, stockage 1 Go) | 0 FCFA / mois |
| GitHub, VS Code, Node.js | 0 FCFA |
| Nom de domaine `teranga-art.vercel.app` | 0 FCFA |
| Domaine personnalisé (`.com` ou `.sn`) | optionnel — prix à vérifier chez un registraire le jour de l'achat |
| **Main-d'œuvre** (hypothèse) | nombre de jours × taux journalier. Exemple : 20 jours × 25 000 FCFA = **500 000 FCFA** |

Si le trafic dépasse les offres gratuites : formules payantes Vercel et Supabase (tarifs mensuels en dollars, à consulter sur leurs sites).

### 6. Mesures de sécurité (détail : SECURITY.md)
1. Mots de passe **jamais stockés en clair** (Supabase Auth, hachage bcrypt), HTTPS partout.
2. **Contrôle d'accès à trois niveaux** : protection des routes, vérification du rôle dans chaque action serveur, règles **RLS** dans la base.
3. **Rôles** Administrateur / Éditeur / Client ; un client ne peut pas se promouvoir.
4. **Prix et stock vérifiés en base** dans une transaction (`place_order`) ; le navigateur n'envoie que des identifiants et des quantités.
5. **Validation** de tous les formulaires côté serveur (Zod) ; protection XSS (pas de HTML interprété).
6. **Clé secrète** uniquement côté serveur, jamais dans le dépôt ni dans le navigateur ; `.env.local` ignoré par Git.
7. **En-têtes de sécurité** (anti-clickjacking, nosniff, HSTS) ; administration non indexée.
8. Photos : types et taille contrôlés, noms aléatoires.
9. Paiement **simulé et signalé** : aucune donnée bancaire collectée.

### 7. Outils de réalisation
VS Code · Claude Code · Node.js 24 / npm · Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide · Zod · Supabase (PostgreSQL, Auth, Storage) · Git / GitHub · Vercel · navigateur (outils de développement, test mobile).

---

## Partie 2 — Scénario de démonstration (≈ 15 min)

Préparer avant l'oral : le site ouvert sur https://teranga-art.vercel.app, un onglet connecté en **admin**, un onglet privé pour le client, un terminal dans le dossier du projet.

| Étape | Action | Critère prouvé |
|---|---|---|
| 1 | Présenter les besoins et le schéma d'architecture (ARCHITECTURE.md) | CR1-I1 à I4 |
| 2 | Ouvrir `/plan-du-site` : toutes les pages | CR2-I1 |
| 3 | Terminal : `npm run build` puis `npm start` → http://localhost:3000 | **CR2-I2** |
| 4 | Parcourir l'accueil, une catégorie, une fiche produit, une recherche avec filtres | CR2-I3, CR2-I4 |
| 5 | Client : ajouter au panier → commander (domicile) → paiement Wave simulé → suivi de commande | S2, S3, S5 |
| 6 | Montrer l'URL publique sur téléphone + tableau Vercel (statut Ready, variables d'environnement sans afficher les valeurs) | **CR3-I1 à I3** |
| 7 | Admin : tableau de bord → la commande apparaît → passer en « En préparation » | S4 |
| 8 | Admin → Utilisateurs → **créer un compte éditeur** | **CR4-I1** |
| 9 | Admin → Apparence → activer **Terracotta**, montrer la boutique, revenir à **Forêt** | **CR4-I2** |
| 10 | Admin → Pages → **nouvelle page** publiée → visible sur `/p/…` et dans le pied de page | **CR4-I3** |
| 11 | Admin → Extensions → **installer « Bouton WhatsApp »** → bouton visible sur le site | **CR4-I4** |
| 12 | Se connecter en éditeur : menu limité, accès aux commandes refusé | Sécurité des rôles |

Après la démo : supprimer la page de test, désinstaller l'extension et remettre le thème Forêt si besoin.

### Phrases clés
- « Le prix n'est jamais pris dans le navigateur : la base de données le relit au moment de la commande. »
- « Le serveur web est Node.js / Next.js : il tourne en local avec `npm start` et en production sur Vercel. »
- « Le thème, les pages et les extensions sont gérés depuis l'administration, sans toucher au code, comme dans un CMS. »

---

## Partie 3 — Points de vigilance

1. **Demander à l'établissement, avant l'épreuve**, si l'on peut présenter un projet préparé ou si tout doit être réalisé sur place.
2. **Équivalences WordPress** (CR2-I2, CR4-I2, CR4-I4) : faire valider par l'évaluateur au début de l'épreuve (tableau ARCHITECTURE.md §6).
3. Ne jamais afficher les clés secrètes à l'écran (Vercel → Environment Variables : montrer les noms, pas les valeurs).
4. Vérifier la veille que le projet Supabase est **actif** : les projets gratuits sont mis en pause après une période d'inactivité. Ouvrir le site la veille suffit à vérifier.
5. Avoir le site accessible depuis un téléphone (4G) en cas de problème de réseau de la salle.

## Partie 4 — Plan de secours WordPress (si l'évaluateur exige WordPress)

Objectif : démontrer littéralement CR2-I2, CR4-I2 et CR4-I4 en moins de 45 minutes.

1. Installer **XAMPP** (Apache + MySQL + PHP) et démarrer Apache et MySQL → **serveur web installé**.
2. phpMyAdmin (`http://localhost/phpmyadmin`) → créer la base `teranga_wp`.
3. Télécharger WordPress (wordpress.org), décompresser dans `C:\xampp\htdocs\teranga`, ouvrir `http://localhost/teranga` et suivre l'installation (base `teranga_wp`, utilisateur `root`).
4. Extensions → Ajouter → **WooCommerce** → installer, activer (**ajouter une extension**).
5. Apparence → Thèmes → installer et activer **Storefront** ou **Astra** (**changer un thème**).
6. Pages → Ajouter : À propos, Contact (**ajouter des pages**).
7. Comptes → Ajouter → rôle **Éditeur** (**créer un compte éditeur**).
8. WooCommerce → Produits → ajouter quelques produits (prix en FCFA, mode de paiement « paiement à la livraison »).

S'entraîner une fois avant l'épreuve et chronométrer.

## Partie 5 — Liste de contrôle de la veille (18/12)

- [ ] https://teranga-art.vercel.app répond (accueil, boutique, une fiche produit)
- [ ] Connexion admin OK ; mot de passe admin connu
- [ ] Commande de test passée puis annulée (ou supprimée) après la répétition
- [ ] `npm run build` et `npm start` fonctionnent sur l'ordinateur de l'épreuve
- [ ] Thème remis sur Forêt, extensions dans l'état voulu
- [ ] Documents imprimés ou ouverts : ARCHITECTURE, SECURITY, TEST_REPORT, ce fichier
- [ ] Répétition complète de la démonstration, chronométrée
