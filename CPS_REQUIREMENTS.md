# CPS_REQUIREMENTS — Exigences officielles de l'épreuve

> Source : `epreuve dev web CPS ISI zig N2.pdf` — Référentiel de certification MEFPAI, métier **Développement Web**, niveau **CPS**.
> Ce document est la **référence absolue** du projet TERANGA ART. Aucune fonctionnalité ne remplace une exigence officielle.

---

## 1. Situation (texte officiel résumé)

Une start-up locale de produits artisanaux veut une **plateforme e-commerce** pour un public national et international.

Le site doit permettre :

| # | Exigence officielle | Fonctionnalité TERANGA ART prévue |
|---|---|---|
| S1 | Catalogue de produits avec **images, prix et description** | Catalogue, catégories/sous-catégories, fiche produit avec galerie |
| S2 | Un utilisateur peut **s'inscrire, se connecter et gérer son panier** | Supabase Auth + panier |
| S3 | **Système de commande en ligne avec choix du mode de livraison** | Checkout : domicile / retrait sur place |
| S4 | **Interface d'administration** : produits, catégories, commandes | Back-office `/admin` protégé par rôle |
| S5 | **Système de paiement** (simulation acceptée) | Wave / Orange Money / paiement à la livraison — simulés et signalés comme tels |
| S6 | **Autres pages et fonctionnalités rendant le site plus attractif** (notées) | À propos, Contact, FAQ, Livraison, CGV, recherche, filtres, promotions, animations |
| S7 | Le site doit être **responsive** | Mobile-first, testé à 375 px / 768 px / desktop |

Contexte de l'épreuve : « Vous êtes recruté comme développeur web pour réaliser une **première version fonctionnelle** ». Durée annoncée : 6 h au total (le texte mentionne aussi 5 h — incohérence du sujet).

## 2. Partie théorique (1 h) — à préparer à l'oral / à l'écrit

Le candidat doit :

1. Préciser le **choix de l'outil de conception**.
2. Donner les **motivations** de ce choix.
3. Donner le **délai de conception** de la commande.
4. Donner le **délai de réalisation**.
5. Donner le **coût de réalisation**.
6. Donner les **mesures de sécurité** mises en place.
7. Préciser les **outils de réalisation**.

➡ Réponses préparées dans `EXAM_PREPARATION.md`.

## 3. Partie pratique (5 h)

« Créer, administrer et mettre en ligne un site web. »

Compétences évaluées : **Concevoir un site web · Assurer la gestion du site · Mettre en ligne le site.**

## 4. Critères, pondérations et indicateurs

**Règle de décision (grille officielle)** : un critère est **Réussi** seulement si **tous** ses indicateurs sont **Présents**. Un seul indicateur absent ⇒ critère **Non réussi** (0 % du poids du critère).
**Seuil de réussite : 70 %.**

| Critère | Poids | Indicateurs officiels |
|---|---|---|
| **CR1** Définition correcte de l'architecture du site web | 20 % | I1 Les besoins du client sont identifiés · I2 L'architecture proposée respecte les besoins · I3 Motivations de la technologie de conception · I4 Choix de l'outil de conception |
| **CR2** Développement adéquat du site web | 45 % | I1 Les différentes pages sont identifiées · I2 **WordPress ou serveur web est installé** · I3 Les pages sont alimentées · I4 Les liens entre pages sont établis |
| **CR3** Hébergement correct du site web | 15 % | I1 Le nom de domaine est choisi · I2 Les paramètres d'accès au compte sont récupérés · I3 Le site est accessible en ligne |
| **CR4** Administration du site | 20 % | I1 Créer un compte éditeur · I2 **Changer un thème** · I3 Ajouter de nouvelles pages · I4 **Ajouter une nouvelle extension** |

### Conséquence arithmétique (à garder en tête)

| Critères réussis | Score | Résultat |
|---|---|---|
| Les 4 | 100 % | Validé |
| Tous sauf CR4 | 80 % | Validé |
| Tous sauf CR1 | 80 % | Validé |
| Tous sauf CR3 | 85 % | Validé |
| Tous sauf CR2 | 55 % | **Non validé** |
| Perte de CR3 **et** CR4 | 65 % | **Non validé** |
| Perte de CR1 **et** CR4 | 60 % | **Non validé** |

➡ **CR2 est éliminatoire à lui seul.** Perdre deux critères parmi CR1/CR3/CR4 fait échouer.

## 5. Grille de conformité et preuves (application Next.js personnalisée)

> **Mise à jour : audit du 18/12/2026.** États possibles : ✅ **validé** (réalisé et testé) · 🟨 **partiellement validé** · ❌ **non validé** · ❓ **à confirmer** (réalisé et testé, mais l'acceptation dépend du jury).
> Les fonctionnalités personnalisées ne sont **pas** considérées comme des équivalents officiellement acceptés des notions WordPress : elles sont marquées ❓ tant que l'encadreur ne les a pas validées.
> Preuves visuelles : dossier [`docs/preuves/`](docs/preuves/) (captures réelles, voir son `README.md`). Tests : [TEST_REPORT.md](TEST_REPORT.md).

### CR1 — Architecture (20 %)

| Ind. | Exigence officielle | Fonctionnalité TERANGA ART | Emplacement | Preuve visuelle | Test | Résultat | État | Limites / validation |
|---|---|---|---|---|---|---|---|---|
| I1 | Besoins du client identifiés | Analyse des 7 besoins du sujet (S1–S7) | ARCHITECTURE.md §1, §2 (matrice besoin → module) | Document + oral | Relecture croisée avec le sujet | Les 7 besoins couverts | ✅ | Se valide à l'oral |
| I2 | Architecture respecte les besoins | Navigateur → Next.js (Vercel) → Supabase ; 3 rôles | ARCHITECTURE.md §2 (schéma), DATABASE_SCHEMA.md | Schéma + site | Chaque besoin S1–S7 démontrable sur le site | Conforme | ✅ | — |
| I3 | Motivations de la technologie | Next.js, Supabase, Vercel, Tailwind, Zod justifiés | ARCHITECTURE.md §3, EXAM_PREPARATION.md | Oral | Relecture | Justifications rédigées | ✅ | Savoir comparer avec WordPress |
| I4 | Choix de l'outil de conception | VS Code + Claude Code (assistant IA) + Git/GitHub ; prototypage dans le navigateur | ARCHITECTURE.md §4 | Oral | Relecture | Pas de maquette Figma : ne pas en revendiquer | ✅ | Assumer l'usage d'un assistant IA et savoir expliquer le code |

### CR2 — Développement (45 %, éliminatoire)

| Ind. | Exigence officielle | Fonctionnalité TERANGA ART | Emplacement | Preuve visuelle | Test | Résultat | État | Limites / validation |
|---|---|---|---|---|---|---|---|---|
| I1 | Pages identifiées | 36 pages ; arborescence publique, client, admin ; page `/plan-du-site` | ARCHITECTURE.md §5, `src/app/**/page.tsx` | `10-plan-du-site` | Liste des routes dans le code (18/12) | 36 pages + routes techniques | ✅ | — |
| I2 | **WordPress ou serveur web installé** | Serveur web **Node.js / Next.js** installé et lancé (`npm run build` puis `npm start`) ; serveur de production Vercel | `package.json`, DEPLOYMENT.md §5 | `serveur-node-next-start.txt` (sortie réelle) + démo terminal | `next start` local (15/12 et 18/12) | « Ready in 771 ms », pages en 200 | ❓ | **À faire accepter** : ce n'est ni WordPress ni Apache/XAMPP. Plan de secours : EXAM_PREPARATION.md partie D |
| I3 | Pages alimentées | 27 produits (photos, prix, descriptions), 22 catégories, 8 pages de contenu rédigées, 1 page CMS | `supabase/migrations/0002_seed.sql`, `src/app/(shop)/*` | `01`…`07`, `11` | Contrôle visuel + SQL | Contenus présents ; produits marqués « démonstration » | ✅ | Données de démonstration (honnêtement signalées) |
| I4 | Liens entre pages | En-tête, méga-menu, pied de page, fil d'Ariane, produits similaires, 404 | `src/components/layout/*` | `02`, `10`, `12`, `21` | Exploration automatique (15/12) : 53 liens, 0 cassé ; 404 vérifiée 18/12 | Aucun lien cassé | ✅ | À rejouer après toute modification |

### CR3 — Hébergement (15 %)

| Ind. | Exigence officielle | Fonctionnalité TERANGA ART | Emplacement | Preuve visuelle | Test | Résultat | État | Limites / validation |
|---|---|---|---|---|---|---|---|---|
| I1 | Nom de domaine choisi | `teranga-art.vercel.app` (sous-domaine gratuit, HTTPS) | DEPLOYMENT.md §2 | Barre d'adresse | Accès HTTPS | OK | ❓ | Sous-domaine ≠ domaine acheté ; **aucun achat sans l'accord du propriétaire**. À faire accepter |
| I2 | Paramètres d'accès récupérés | Comptes GitHub / Vercel / Supabase ; 4 variables d'environnement sur Vercel | DEPLOYMENT.md §3 | Démo du tableau de bord Vercel (sans afficher les secrets) | Lecture de la configuration Vercel (18/12) | 4 variables, clé de service « sensitive » | ✅ | Ne jamais afficher la clé de service |
| I3 | Site accessible en ligne | Déploiement Vercel public, déploiement automatique depuis GitHub | DEPLOYMENT.md §6 | `01`, `20` (captures du site en ligne) | 18 pages publiques en 200 (18/12) ; 0 erreur d'exécution sur 7 jours | En ligne | ✅ | Tester aussi depuis le téléphone le jour J |

### CR4 — Administration (20 %)

| Ind. | Exigence officielle | Fonctionnalité TERANGA ART | Emplacement | Preuve visuelle | Test | Résultat | État | Limites / validation |
|---|---|---|---|---|---|---|---|---|
| I1 | Créer un compte éditeur | Admin → Utilisateurs → « Créer le compte éditeur » (rôle `editor`, droits limités) | `src/app/admin/utilisateurs`, `createEditor` dans `actions/admin.ts` | `26` (à capturer, voir docs/preuves/README.md) | Création + refus des pages admin réservées (15/12, local) | Compte créé ; éditeur limité (menu, URL, RLS) | ✅ (❓ en ligne) | Testé en local sur la base de production ; à rejouer en ligne pendant la démo |
| I2 | **Changer un thème** | Admin → Apparence : 3 thèmes (Forêt, Terracotta, Nuit de Ziguinchor), appliqués à tout le site | `src/lib/themes.ts`, `globals.css`, `/admin/apparence` | `27`, `27b` (à capturer) | Changement + vérification sur le site (15/12, local) | Thème appliqué partout | ❓ | **Pas un thème WordPress** : à faire accepter |
| I3 | Ajouter de nouvelles pages | Admin → Pages → « Nouvelle page » ; publiée sur `/p/…` et ajoutée au pied de page | `/admin/pages`, `src/app/(shop)/p/[slug]` | `11-page-cms-nos-artisans` ; `29` (à capturer) | Création, publication, protection XSS (15/12) | Page visible en ligne | ✅ | Équivalent direct |
| I4 | **Ajouter une nouvelle extension** | Admin → Extensions : installer / activer / désactiver / désinstaller 4 modules (WhatsApp, cookies, compte à rebours, newsletter) | table `extensions`, `src/components/extensions/*`, `/admin/extensions` | `28`, `28b` (à capturer) | Cycle complet WhatsApp (15/12, local) | Effet immédiat sur le site | ❓ | **Risque le plus élevé** : modules intégrés au code, pas des plugins WordPress téléchargés. Plan de secours WordPress |

### Synthèse

| Critère | Poids | Indicateurs | État global | Risque |
|---|---|---|---|---|
| CR1 | 20 % | 4/4 ✅ | Réussi si l'oral est maîtrisé | Faible |
| CR2 | 45 % | 3 ✅ + I2 ❓ | Réussi **si** le serveur Node.js est accepté | Moyen (éliminatoire) |
| CR3 | 15 % | 2 ✅ + I1 ❓ | Réussi si le sous-domaine est accepté | Faible à moyen |
| CR4 | 20 % | 2 ✅ + I2 ❓ + I4 ❓ | Dépend du jury | **Élevé** |

Scénarios : tout accepté → 100 % ; CR4 refusé seul → 80 % (validé) ; CR4 **et** CR3 refusés → 65 % (**non validé**) ; CR2 refusé → 55 % (**non validé**). D'où la priorité : **poser la question à l'encadreur avant la démonstration** et garder le plan de secours WordPress prêt.

## 6. Points de vigilance pour le jour de l'examen

1. **Format de l'épreuve** : le sujet demande de « créer, administrer et mettre en ligne » en 5 h « avec les supports mis à votre disposition ». Vérifier auprès de l'établissement si un projet **préparé à l'avance** peut être présenté, ou si tout doit être réalisé **sur place**.
2. **Terminologie WordPress** (CR2-I2, CR4-I2, CR4-I4) : faire valider les équivalences par l'évaluateur **avant** l'épreuve si possible.
3. **Plan de secours recommandé** : savoir installer en < 45 min un WordPress + WooCommerce (local XAMPP ou hébergeur gratuit) pour démontrer littéralement CR4-I2 et CR4-I4 si l'évaluateur refuse les équivalents. Procédure documentée dans `EXAM_PREPARATION.md` (partie D). XAMPP est déjà installé sur le PC (constaté le 18/12) ; WordPress reste à télécharger.
4. Ne jamais confondre preuve de développement (localhost) et preuve d'hébergement (URL publique).
