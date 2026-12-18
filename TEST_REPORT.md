# TEST_REPORT — TERANGA ART

Tests réellement exécutés les **15 et 18 décembre 2026** (audit final le 18/12, §13). Aucun résultat n'est estimé : chaque ligne correspond à une vérification faite dans le navigateur, par script ou par requête SQL.

- **Local** : serveur de développement `http://localhost:3000` ; navigateur à 1024 px (bureau) et 375 px (mobile).
- **Production** : `https://teranga-art.vercel.app` (déploiement du commit `580e1a2`).
- Comptes utilisés : compte client de test, compte éditeur de test, compte administrateur (identifiants hors dépôt).

Légende : ✅ réussi · ❌ échec · ⚠ limite connue.

## 1. Synthèse

| Domaine | Tests | Résultat |
|---|---|---|
| Qualité du code (TypeScript, ESLint, build) | 3 | ✅ 3/3 |
| Catalogue et navigation | 19 | ✅ 19/19 |
| Panier, compte et commande | 15 | ✅ 15/15 |
| Administration (admin) | 35 | ✅ 35/35 |
| Rôle éditeur | 7 | ✅ 7/7 |
| Pages de contenu et liens | 7 | ✅ 7/7 |
| Sécurité (RLS, accès, en-têtes) | 19 | ✅ 19/19 |
| Mise en ligne et serveur web | 5 | ✅ 5/5 |
| Audit final du 18/12 (§13) | 16 | ✅ 15/16 (2 anomalies corrigées le jour même, 1 alerte ⚠ documentée) |
| Responsive (375 px) | 6 | ✅ 6/6 |

## 2. Qualité du code

| # | Test | Résultat |
|---|---|---|
| Q1 | `npx tsc --noEmit` | ✅ aucune erreur |
| Q2 | `npm run lint` (ESLint) | ✅ aucune erreur |
| Q3 | `npm run build` (production) | ✅ compilation réussie (15/12 : 38 routes ; 18/12 : 36 pages + routes techniques, robots.txt et sitemap.xml compris) |

## 3. Catalogue et navigation (local, 1024 px)

| # | Scénario | Attendu | Résultat |
|---|---|---|---|
| C1 | `/boutique` | 27 produits sur 3 pages (12 par page) | ✅ |
| C2 | Recherche « panier » | 2 résultats | ✅ |
| C3 | Filtre « promotion » | 5 produits | ✅ |
| C4 | Prix 20 000–40 000 FCFA, tri prix croissant | 6 produits, ordre croissant | ✅ |
| C5 | Tri prix décroissant | ordre décroissant | ✅ |
| C6 | Filtre « en stock » | 25 produits | ✅ |
| C7 | Recherche sans résultat | message explicite | ✅ |
| C8 | Catégorie parente `vetements-mode` | 4 produits, sous-catégories incluses | ✅ |
| C9 | Sous-catégories des bijoux, fil d'Ariane | corrects | ✅ |
| C10 | Fiche produit | 200, galerie, prix, stock | ✅ |
| C11 | Clic sur la 2ᵉ miniature | photo 2 affichée | ✅ |
| C12 | Menu « Nouveautés » (bureau) | page « Nouveautés », 23 pièces (ajoutées ces 30 derniers jours, conforme à la base), case cochée, étiquette « Nouveautés × » | ✅ |
| C13 | Nouveautés + tri prix ↑ / + page 2 | filtre conservé dans le tri et la pagination | ✅ |
| C14 | Nouveautés + promotion ; catégorie Bijoux + nouveautés | 4 pièces ; 2 sur 4 | ✅ |
| C15 | Clic sur l'étiquette « Nouveautés × » | retour à « La boutique », 27 pièces | ✅ |
| C16 | Menu mobile → Nouveautés (375 px) | page « Nouveautés », pas de défilement horizontal | ✅ |
| C12 | Produit inexistant | page 404 personnalisée | ✅ |
| C13 | Ajout au panier ×2 | compteur du panier = 2 | ✅ |
| C14 | Tiroir de filtres mobile | filtre appliqué, tiroir fermé | ✅ |

## 4. Panier, compte et commande (local)

| # | Scénario | Attendu | Résultat |
|---|---|---|---|
| A1 | « Commander » sans être connecté | redirection `/connexion?redirect=/commande` | ✅ |
| A2 | Mauvais mot de passe | message d'erreur, champs conservés | ✅ |
| A3 | Inscription, mots de passe différents | erreur sur le champ, saisie conservée | ✅ |
| A4 | Inscription réelle par le formulaire | compte créé, connecté, profil `customer` créé par le trigger | ✅ |
| A5 | Connexion | retour à `/commande`, coordonnées pré-remplies | ✅ |
| A6 | Livraison à domicile sans adresse | erreur | ✅ |
| A7 | Commande 2 × 32 000 FCFA, livraison domicile | total **66 500 FCFA** (64 000 + 2 500), n° **TA-261215-1001** | ✅ |
| A8 | Après commande | panier vidé, stock du produit 4 → 2 | ✅ |
| A9 | Paiement simulé « échec » | statut paiement « Échec », commande en attente | ✅ |
| A10 | Paiement simulé « réussite » | « Payé » + commande « Confirmée », référence `SIM-…` | ✅ |
| A11 | `/compte` | historique avec la commande | ✅ |
| A12 | Adresse saisie à la commande | enregistrée dans le profil | ✅ |
| A13 | Modification de la ville (« Thiès ») | conservée après rechargement | ✅ |
| A14 | Déconnexion | retour à l'accueil | ✅ |
| A15 | Page de commande après déconnexion | redirection vers la connexion | ✅ |

## 5. Administration — compte administrateur (local)

| # | Scénario | Attendu | Résultat |
|---|---|---|---|
| D1 | Tableau de bord | CA 66 500 FCFA, 1 commande, 27 produits (2 épuisés), stock faible | ✅ |
| P1 | Nouveau produit vide | 3 erreurs (nom, référence, prix) | ✅ |
| P2 | Prix barré 12 000 < prix 15 000 | refusé | ✅ |
| P3 | Création valide | redirection vers la fiche + « Produit créé » | ✅ |
| P4 | Ajout d'une photo par lien Unsplash | « Image ajoutée », 1 photo | ✅ |
| P5 | Envoi d'un vrai fichier PNG | stocké dans Supabase Storage, 2 photos | ✅ |
| P6 | « Principale » sur la 2ᵉ photo | passe en 1ʳᵉ position | ✅ |
| P7 | Suppression d'une photo | 1 photo restante | ✅ |
| P8 | Référence déjà utilisée (`TA-VET-002`) | « Cette référence est déjà utilisée » | ✅ |
| P9 | Stock modifié à 7 | « Produit enregistré » | ✅ |
| P10 | Page publique du nouveau produit | 200, prix 15 000, photo du stockage | ✅ |
| P11 | « Dépublier » | page publique en 404 | ✅ |
| P12 | Suppression du produit | produit, lignes d'images **et fichier stocké** supprimés (vérifié en SQL : 0/0/0) | ✅ |
| P13 | Nouveau produit : choix de 3 fichiers dont une photo de 4,4 Mo et un GIF (avant correction) | GIF refusé ; **anomalie** : la photo de 4,4 Mo refusée avant réduction (corrigée, voir §11) | ✅ |
| P14 | Nouveau produit : photo JPEG 3000×2400 de 4,5 Mo + PNG | réduites à 750 Ko et 4 Ko (WebP), aperçus, bouton « Créer le produit avec 2 photos » | ✅ |
| P15 | Envoi avec nom seul | « Vérifiez les champs signalés », nom et 2 photos conservés | ✅ |
| P16 | Création complète avec 2 photos | redirection, « Produit créé avec 2 photos » ; 2 fichiers WebP dans Storage, positions 0 et 1, texte alternatif saisi (SQL) | ✅ |
| P17 | Page publique (375 px) | photo principale puis miniatures dans l'ordre | ✅ |
| P18 | Bouton ✕ sur la 1ʳᵉ photo (375 px) | photo retirée, la suivante devient « Principale », bouton « 2 photos » | ✅ |
| P19 | Page Modifier : photo de 4,5 Mo | « Prête : 778 Ko après réduction », « Image ajoutée », champ vidé | ✅ |
| P20 | Suppression du produit de test | produit, images et fichiers Storage : 0/0/0 (SQL) | ✅ |
| D1 | Admin : « Se déconnecter » en bas de la barre latérale (bureau) | retour à l'accueil, cookie de session supprimé, en-tête « Connexion » ; /admin renvoie ensuite vers /connexion | ✅ |
| D2 | Admin : même bouton dans le menu mobile (375 px) | visible dans le tiroir, déconnexion et retour à l'accueil | ✅ |
| D3 | Client : « Se déconnecter » sur Mon compte | retour à l'accueil ; /compte renvoie ensuite vers /connexion | ✅ |
| K1 | Catégorie « Sous-catégorie test » sous « Vêtements et mode » | créée, visible dans l'arborescence | ✅ |
| K2 | Modification / suppression | parente correcte ; suppression avec message | ✅ |
| O1 | Commandes : filtre « Expédiée » | « Aucune commande avec ce statut » | ✅ |
| O2 | Statut → « En préparation » | « Statut mis à jour » | ✅ |
| O3 | Annulation | stock 2 → 4, ventes 2 → 0 (SQL), statut verrouillé | ✅ |
| U1 | Compte éditeur avec mot de passe trop court | « 10 caractères minimum » | ✅ |
| U2 | Création du compte éditeur | rôle `editor` en base | ✅ |
| U3 | Changement de rôle éditeur → client → éditeur | vérifié en base | ✅ |
| U4 | Sa propre ligne | rôle non modifiable | ✅ |
| T1 | Thème « Terracotta » | appliqué à toute la boutique (`data-theme="terracotta"`) | ✅ |
| E1 | Extension « Bouton WhatsApp » : installer / désactiver / désinstaller | bouton `wa.me` visible puis retiré | ✅ |

Réglages : numéro WhatsApp « abc » refusé ✅ ; nouveau texte du bandeau visible sur le site ✅. Page CMS : voir §7.

Données remises à leur état d'origine après les tests (thème Forêt, bandeau, rôles).

## 6. Rôle éditeur (local)

| # | Scénario | Attendu | Résultat |
|---|---|---|---|
| R1 | Menu de l'éditeur | Tableau de bord, Produits, Catégories, Pages uniquement | ✅ |
| R2 | Tableau de bord | indicateurs produits seulement (ni CA, ni commandes) | ✅ |
| R3 | URL `/admin/commandes` | redirection `/?acces=refuse` | ✅ |
| R4 | URL `/admin/utilisateurs` | redirection `/?acces=refuse` | ✅ |
| R5 | URL `/admin/apparence` | redirection `/?acces=refuse` | ✅ |
| R6 | URL `/admin/reglages` | redirection `/?acces=refuse` | ✅ |
| R7 | Suppression d'une page CMS | autorisée, page supprimée | ✅ |

## 7. Pages de contenu et liens

| # | Scénario | Résultat |
|---|---|---|
| W1 | Les 8 pages (à propos, contact, FAQ, livraison, CGV, mentions légales, confidentialité, plan du site) | ✅ 200 en local et en production |
| W2 | **53 liens internes** (en-tête, pied de page, plan du site, pages) testés par script | ✅ aucun lien cassé |
| W3 | Contact : message de 5 caractères | ✅ refusé, champs conservés |
| W4 | Contact : envoi valide | ✅ enregistré en base, formulaire vidé (message de test supprimé ensuite) |
| W5 | FAQ : ouverture d'une question | ✅ |
| W6 | Page CMS créée dans l'admin | ✅ publiée sur `/p/page-de-test-cms`, lien ajouté au pied de page |
| W7 | Page CMS contenant `<script>alert(1)</script>` | ✅ affiché comme texte, aucun script injecté |

## 8. Sécurité

### Par script, avec la clé publique et sans connexion (production)
| # | Tentative | Résultat |
|---|---|---|
| S1 | Lire les commandes | ✅ 0 ligne |
| S2 | Lire les profils | ✅ 0 ligne |
| S3 | Créer un produit | ✅ refusé |
| S4 | Appeler `place_order` | ✅ refusé |
| S5 | Appeler `admin_stats` | ✅ refusé |
| S6 | Envoyer un fichier dans le stockage | ✅ refusé |
| S7 | Changer le thème | ✅ refusé |
| S8 | `/compte`, `/commande`, `/admin`, `/admin/produits`, `/admin/utilisateurs` | ✅ redirection 307 vers `/connexion` |

### Client connecté (local)
| # | Tentative | Résultat |
|---|---|---|
| S9 | Commander 50 unités (stock 2) | ✅ refusé : « Stock insuffisant … (reste 2) » |
| S10 | Se donner le rôle admin | ✅ rôle inchangé (`customer`) |
| S11 | Payer la commande d'un autre client | ✅ refusé : « Commande introuvable » |

### Éditeur connecté, appels directs à la base (local)
| # | Tentative | Résultat |
|---|---|---|
| S12 | Changer le thème | ✅ refusé (0 ligne modifiée) |
| S13 | Lire les commandes | ✅ 0 ligne |
| S14 | Se donner le rôle admin | ✅ reste `editor` |
| S15 | Activer une extension | ✅ refusé |
| S16 | Lire les produits (y compris non publiés) | ✅ autorisé (27), comme prévu |

### En-têtes HTTP (production)
| # | En-tête | Résultat |
|---|---|---|
| S17 | `Strict-Transport-Security` (HTTPS) | ✅ présent |
| S18 | `X-Frame-Options`, `X-Content-Type-Options` | ✅ présents |
| S19 | `Referrer-Policy`, `Permissions-Policy` | ✅ présents |

## 9. Mise en ligne et serveur web

| # | Test | Résultat |
|---|---|---|
| H1 | 17 pages publiques en production (accueil, boutique, catégorie, panier, connexion, contenu, page CMS) | ✅ 17/17 en HTTP 200 |
| H2 | Données Supabase affichées en production | ✅ 27 produits publiés, tous marqués démo |
| H3 | Déploiement automatique à chaque `git push` | ✅ statut « Ready » sur Vercel |
| H4 | **Serveur web Node.js local** : `npm run build` puis `next start` | ✅ « Ready in 1,3 s », `/` et `/boutique` en 200 |
| H5 | Site accessible sans compte Vercel | ✅ |

## 10. Responsive (mobile 375 px)

| # | Écran | Résultat |
|---|---|---|
| M1 | Boutique + tiroir de filtres | ✅ pas de défilement horizontal |
| M2 | Inscription | ✅ |
| M3 | Administration : menu tiroir, fermeture après navigation | ✅ |
| M4 | Liste des produits admin (tableau défilant) | ✅ page sans débordement |
| M5 | À propos, Contact, Plan du site, Mentions légales | ✅ pas de débordement |
| M6 | FAQ (accordéons) | ✅ |

## 11. Anomalies trouvées et corrigées

| Anomalie | Correction |
|---|---|
| Bouton « Filtres » mobile visible sur ordinateur (`.btn` écrasait `lg:hidden`) | Classes de composants placées dans `@layer components` |
| Texte du bouton « Ajouter au panier » coupé à 1024 px | Largeur minimale, grille produit ajustée |
| Formulaires vidés après une erreur (React 19) | Hook `useFormAction` : la saisie est conservée |
| Inscription impossible (« email_address_invalid ») | Cause : serveur d'e-mails Supabase limité ; confirmation d'e-mail désactivée par le propriétaire, messages d'erreur précisés |
| « ART » du logo invisible dans l'admin avec le thème Terracotta | Couleur fixée sur la barre latérale |
| Mot de passe éditeur resté affiché après création | Formulaire vidé après succès |
| Accord « référence déjà utilisé » | Corrigé en « utilisée » |
| Photo de téléphone de plus de 4 Mo refusée avant même d'être réduite | Limite de 20 Mo au choix du fichier, 4 Mo contrôlés après réduction (et côté serveur) |
| « Nouveautés » affichait exactement la boutique (le tri par date est déjà l'ordre par défaut) | Vrai filtre « Nouveautés » (30 derniers jours), titre et étiquette dédiés (18/12) |
| Aucun bouton de déconnexion dans l'admin (seulement sur /compte, inaccessible depuis l'en-tête pour un admin) | Bouton « Se déconnecter » ajouté dans la barre latérale (18/12) |
| Mobile : bouton ✕ par-dessus l'étiquette « Principale » | Étiquette déplacée en bas de la vignette |

## 12. Limites connues

- ⚠ Création d'un compte éditeur, changement de thème, extensions et envoi de photos : testés **en local** (sur la base de production), pas encore rejoués sur l'URL en ligne.

- ⚠ Pas d'anti-spam sur le formulaire de contact.
- ⚠ Confirmation d'e-mail désactivée (limite du service d'e-mails gratuit).
- ⚠ Tests manuels et scripts ponctuels : pas de suite de tests automatisés intégrée au projet.
- ⚠ Tests sur Chrome (navigateur intégré) uniquement ; Safari et Firefox non testés.

## 13. Audit final du 18/12/2026

Exécuté sans compte (sauf mention), sur le code du commit `84e27e6` et le site en production.

| # | Test | Résultat |
|---|---|---|
| Z1 | `npx tsc --noEmit` · `npx eslint .` · `next build` | ✅ 0 erreur · 0 erreur · compilation réussie |
| Z2 | `npm audit --omit=dev` | ✅ 0 vulnérabilité |
| Z3 | Recherche de jetons/clés dans tout l'historique Git | ✅ 0 résultat ; `.env.example` sans valeur réelle |
| Z4 | Les 16 pages/layouts de `/admin` et toutes les actions de `actions/admin.ts` appellent `requireRole` | ✅ |
| Z5 | RLS sur les 12 tables ; 23 règles + 4 règles de stockage ; 3 migrations appliquées = fichiers du dépôt | ✅ |
| Z6 | API Supabase avec la seule clé publique : lecture profils / commandes / lignes / paiements / messages / abonnés / produits non publiés | ✅ listes vides |
| Z7 | API : créer un produit · changer le thème · `admin_stats` · `place_order` · envoi de fichier | ✅ refusé (401 / aucune ligne / 401 / refusé / refusé) |
| Z8 | 18 pages publiques en production (dont Nouveautés, Promotions, catégorie, produit, contenu) | ✅ 18/18 en 200 |
| Z9 | `/compte`, `/compte/commandes`, `/commande`, `/admin`, `/admin/commandes`, `/admin/utilisateurs` sans session | ✅ 307 vers `/connexion` |
| Z10 | 5 en-têtes de sécurité en production | ✅ 5/5 |
| Z11 | Variables Vercel : 4 présentes, clé de service de type « sensitive », production seulement | ✅ |
| Z12 | Erreurs d'exécution Vercel sur 7 jours | ✅ aucune |
| Z13 | Adresse inconnue `/n-existe-pas` | ❌ avant correction : 404 Next.js par défaut, en anglais → ✅ après `84e27e6` : page TERANGA, statut 404 (local et production) |
| Z14 | `/robots.txt`, `/sitemap.xml` | ❌ avant : 404 → ✅ après : robots (espaces privés exclus), sitemap de 61 adresses (production) |
| Z15 | **Serveur web Node.js de production local** (`next start -p 3100`) | ✅ « Ready in 771 ms » ; `/`, `/boutique`, `/robots.txt` en 200, adresse inconnue en 404 ; serveur arrêté ensuite |
| Z16 | Analyse de sécurité Supabase | ⚠ 9 alertes « security definer » examinées et conservées volontairement (voir SECURITY.md §7) ; protection des mots de passe divulgués désactivée (réglage du propriétaire) |
