# SECURITY — TERANGA ART

Mesures de sécurité mises en place (question 6 de la partie théorique). Chaque mesure renvoie au code ou au test qui la prouve (voir [TEST_REPORT.md](TEST_REPORT.md)).

## 1. Authentification et mots de passe

- Comptes gérés par **Supabase Auth** : les mots de passe ne sont **jamais stockés en clair** (hachage bcrypt côté Supabase) et ne transitent qu'en HTTPS.
- Mot de passe : 8 caractères minimum à l'inscription ; 10 minimum, lettres et chiffres, pour un compte éditeur créé par l'admin.
- Messages d'erreur neutres (« identifiants incorrects », « si un compte existe, un lien a été envoyé ») : impossible de savoir si une adresse est inscrite.
- Sessions par cookies gérés par `@supabase/ssr`, rafraîchis par `src/proxy.ts`.
- Redirections après connexion limitées aux chemins internes (`src/lib/safe-redirect.ts`) : pas de redirection ouverte vers un site externe.

## 2. Autorisations (trois niveaux)

1. **`src/proxy.ts`** : `/compte`, `/commande` et `/admin` exigent une session, sinon redirection vers `/connexion`.
2. **`requireUser()` / `requireRole()`** (`src/lib/auth.ts`) : chaque page et **chaque action serveur** d'administration revérifie le rôle (un formulaire envoyé à la main est refusé).
3. **Row Level Security** sur toutes les tables (voir [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) §4) : même avec la clé publique, un client ne lit que ses commandes, un éditeur ne touche ni aux commandes, ni aux utilisateurs, ni aux réglages.

Le rôle d'un compte ne peut être changé que par un administrateur (trigger `protect_role`) ; un administrateur ne peut pas se retirer lui-même son rôle.

## 3. Intégrité des commandes et des prix

- **Le navigateur n'envoie que des identifiants de produits et des quantités**, jamais de prix.
- La fonction SQL `place_order` relit les prix en base, verrouille les lignes produit (`for update`), vérifie et décrémente le stock, calcule les frais de livraison depuis les réglages — le tout dans **une seule transaction**.
- Prix de chaque ligne **figé** dans `order_items` (une modification ultérieure du catalogue ne change pas les commandes passées).
- `simulate_payment` ne s'applique qu'aux commandes de l'utilisateur connecté.
- Annulation par l'admin : remise en stock une seule fois ; une commande annulée ne peut pas être réactivée.
- Contraintes en base : prix ≥ 0, stock ≥ 0, prix barré > prix, statuts et modes de paiement limités à des listes fermées.

## 4. Secrets et clés

| Clé | Où | Exposition |
|---|---|---|
| Clé publiable Supabase (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) | navigateur + serveur | Publique par conception, limitée par RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **serveur uniquement** (`src/lib/supabase/admin.ts`, marqué `server-only`) | Jamais préfixée `NEXT_PUBLIC_`, jamais envoyée au navigateur, utilisée seulement pour créer un compte éditeur, après vérification du rôle admin |

- `.env.local` est exclu de Git (`.gitignore`) ; seules des valeurs d'exemple figurent dans `.env.example`.
- En production, les secrets sont stockés dans les variables d'environnement chiffrées de Vercel.
- Les identifiants des comptes de test ne sont écrits que dans `.env.local`.

## 5. Validation des entrées et injections

- Tous les formulaires sont validés **côté serveur** par **Zod** (types, longueurs, formats e-mail, téléphone, slug, nombres entiers).
- Requêtes via le client Supabase (paramétrées) : pas de SQL construit par concaténation. Les termes de recherche sont nettoyés des caractères de syntaxe (`%`, `,`, `(`, `)`).
- **XSS** : React échappe tout le texte affiché ; le contenu des pages CMS est rendu par `RichText` **sans interpréter de HTML** (testé avec une balise `<script>`, affichée comme du texte).
- Envoi de photos : types acceptés JPEG, PNG, WebP uniquement, 4 Mo maximum, nom de fichier aléatoire (UUID) ; liens d'images limités à Unsplash et au stockage Supabase du projet.
- Limites de taille en base (`check`) sur les messages de contact et la newsletter.

## 6. En-têtes HTTP et transport

Configurés dans `next.config.ts` et vérifiés sur le site en ligne :
- HTTPS obligatoire (Vercel, en-tête `Strict-Transport-Security`).
- `X-Frame-Options: DENY` (anti-clickjacking), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (caméra, micro, géolocalisation désactivés).
- Pages d'administration exclues des moteurs de recherche (`robots: noindex`).

## 7. Durcissement Supabase

- Analyse de sécurité Supabase (advisors) traitée : `0003_hardening.sql` retire l'exécution de `handle_new_user` à l'API et réserve `admin_stats` aux utilisateurs connectés (contrôle de rôle dans la fonction).
- Fonctions `security definer` avec `search_path` fixé.
- Stockage des photos : lecture publique, écriture réservée à l'équipe.

## 8. Honnêteté et données personnelles

- Paiements Wave / Orange Money **simulés et signalés** partout ; aucune donnée bancaire demandée.
- Produits de démonstration marqués, aucun faux avis, aucune fausse certification.
- Cookies uniquement techniques (session) ; panier dans le stockage local du navigateur.
- Politique de confidentialité publiée (`/confidentialite`).

## 9. Limites connues

- Pas de limitation du nombre d'envois du formulaire de contact (anti-spam) : à ajouter avant une exploitation réelle (captcha ou limite par adresse IP).
- Confirmation de l'e-mail désactivée à l'inscription : le serveur d'e-mails gratuit de Supabase n'envoie qu'aux membres de l'équipe. À réactiver avec un fournisseur SMTP en production réelle.
- Pas d'authentification à deux facteurs pour les administrateurs.
