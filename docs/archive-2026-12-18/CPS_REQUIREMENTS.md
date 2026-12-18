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

Légende état : ⬜ à faire · 🟨 en cours · ✅ conforme vérifié · ⚠ nécessite l'accord de l'évaluateur

> **État au 15/12/2026 : les 15 indicateurs sont réalisés et vérifiés** (preuves dans `TEST_REPORT.md`). Trois d'entre eux (CR2-I2, CR4-I2, CR4-I4) reposent sur un équivalent de la notion WordPress : faire valider l'équivalence par l'évaluateur (voir `ARCHITECTURE.md` §6 et le plan de secours de `EXAM_PREPARATION.md`).

| Indicateur | Exigence officielle | Fonctionnalité / équivalent | Preuve prévue | Test | État | Limites | Validation évaluateur ? |
|---|---|---|---|---|---|---|---|
| CR1-I1 | Besoins du client identifiés | Analyse des besoins (ARCHITECTURE.md §1) | Document + slide oral | Relecture | ✅ | — | Non |
| CR1-I2 | Architecture respecte les besoins | Schéma d'architecture + matrice besoin→module | ARCHITECTURE.md | Relecture | ✅ | — | Non |
| CR1-I3 | Motivation de la technologie | Justification Next.js / Supabase / Vercel | ARCHITECTURE.md §3 | Relecture | ✅ | — | Non |
| CR1-I4 | Choix de l'outil de conception | VS Code + Claude Code + Figma/wireframes + Git | ARCHITECTURE.md §4 | Relecture | ✅ | — | Non |
| CR2-I1 | Pages identifiées | Arborescence (plan du site) documentée + page `/plan-du-site` | ARCHITECTURE.md + page | Navigation | ✅ | — | Non |
| CR2-I2 | **WordPress ou serveur web installé** | Serveur web **Node.js / Next.js** installé localement (`npm run build && npm start`) + serveur de production Vercel | Démo terminal + URL en ligne | Lancement serveur | ✅ | Pas d'Apache/Nginx « classique » | **⚠ Oui** (si l'évaluateur attend Apache/XAMPP) |
| CR2-I3 | Pages alimentées | Catalogue ≥ 20 produits démo + pages de contenu rédigées | Captures + site en ligne | Test visuel | ✅ | Données de démonstration signalées | Non |
| CR2-I4 | Liens entre pages | Header, footer, breadcrumbs, liens catégories/produits | Test liens cassés | Crawl automatique | ✅ | — | Non |
| CR3-I1 | Nom de domaine choisi | `teranga-art.vercel.app` (gratuit) ; domaine personnalisé seulement si achat autorisé | URL | Accès | ✅ | Sous-domaine Vercel ≠ domaine acheté | **⚠ Oui** si domaine personnalisé exigé |
| CR3-I2 | Paramètres d'accès récupérés | Comptes GitHub / Vercel / Supabase ; variables d'environnement configurées (jamais affichées) | DEPLOYMENT.md + démo tableau de bord | Vérif. config | ✅ | Les secrets ne sont jamais montrés | Non |
| CR3-I3 | Site accessible en ligne | Déploiement Vercel public | URL testée depuis un autre réseau / mobile | HTTP 200 | ✅ | — | Non |
| CR4-I1 | Créer un compte éditeur | Admin → Utilisateurs → « Créer un éditeur » (rôle `editor`, permissions limitées) | Démo live | Test permissions | ✅ | — | Non |
| CR4-I2 | **Changer un thème** | Gestionnaire de **thèmes** dans l'admin : ≥ 2 thèmes complets (ex. « Forêt » officiel, « Terracotta », « Nuit »), activation en un clic, appliqué à tout le site | Démo live | Test visuel avant/après | ✅ | Pas un thème WordPress | **⚠ Oui** |
| CR4-I3 | Ajouter de nouvelles pages | Admin → Pages : créer/publier une page (titre, slug, contenu), ajout automatique au menu/footer | Démo live | Création + accès URL | ✅ | — | Non (équivalent direct) |
| CR4-I4 | **Ajouter une nouvelle extension** | Gestionnaire d'**extensions** : catalogue de modules (bouton WhatsApp, bandeau promo, newsletter, chat…) à **installer/activer** depuis l'admin, effet immédiat sur le site | Démo live | Activation + effet visible | ✅ | Pas un plugin WordPress ; modules embarqués dans le code | **⚠ Oui — risque le plus élevé** |

## 6. Points de vigilance pour le jour de l'examen

1. **Format de l'épreuve** : le sujet demande de « créer, administrer et mettre en ligne » en 5 h « avec les supports mis à votre disposition ». Vérifier auprès de l'établissement si un projet **préparé à l'avance** peut être présenté, ou si tout doit être réalisé **sur place**.
2. **Terminologie WordPress** (CR2-I2, CR4-I2, CR4-I4) : faire valider les équivalences par l'évaluateur **avant** l'épreuve si possible.
3. **Plan de secours recommandé** : savoir installer en < 45 min un WordPress + WooCommerce (local XAMPP ou hébergeur gratuit) pour démontrer littéralement CR4-I2 et CR4-I4 si l'évaluateur refuse les équivalents. Procédure documentée dans `EXAM_PREPARATION.md` (partie 4).
4. Ne jamais confondre preuve de développement (localhost) et preuve d'hébergement (URL publique).
