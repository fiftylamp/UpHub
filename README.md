# UpHub

UpHub est une plateforme gaming en français, construite avec Next.js, TypeScript, Tailwind CSS et Supabase. Le dépôt contient le premier socle fonctionnel : catalogue de jeux, profils joueurs, communautés, discussions et authentification.

## Fonctionnalités disponibles

- Accueil responsive avec jeux populaires et communautés.
- Encyclopédie de jeux avec recherche, filtre par genre et fiches détaillées.
- Annuaire recherchable, fiches publiques des joueurs, inscription/connexion par e-mail et édition du profil.
- Création de communautés, adhésion, publications, commentaires et réactions.
- Politiques PostgreSQL RLS pour les lectures publiques et les écritures authentifiées.
- Mode démonstration en lecture seule lorsque Supabase n'est pas configuré.

Les tournois, paiements et abonnements premium, streaming, liste d'amis, missions/XP, guides et avis sur les jeux, tableaux d'administration et outils de modération ne sont pas encore implémentés. Ils ne sont pas présentés comme opérationnels dans l'interface.

## Prérequis

- Node.js 20.9 ou plus récent et npm.
- Un projet Supabase avec Auth et une base PostgreSQL.

## Installation locale

```bash
npm ci
cp .env.example .env.local
```

Crée un projet Supabase, puis copie son URL et sa clé publique `anon` ou publishable depuis les paramètres API du projet dans `.env.local`. Cette clé est destinée au client public Supabase ; les politiques RLS protègent les données. Ne place jamais une clé `service_role` ou secrète dans les variables `NEXT_PUBLIC_*` ni dans le navigateur. Les variables publiques sont intégrées lors du build Next.js : configure-les avant `npm run build` et reconstruis l'application après modification.

Dans le tableau de bord Supabase, ouvre **SQL Editor**, sélectionne le bon projet et exécute le contenu complet de chaque fichier dans cet ordre :

1. `supabase/migrations/202612060001_initial_schema.sql` — une seule fois sur une base Supabase vierge pour UpHub. Cette migration crée les tables, déclencheurs, vues et politiques RLS ; elle n'est pas réexécutable telle quelle. En cas d'échec, vérifie l'état de la base avant toute nouvelle tentative.
2. `supabase/seed.sql` — facultatif, pour charger les jeux et communautés de démonstration. Il met à jour les entrées ayant les mêmes slugs : ne le relance pas sur des données personnalisées sans vérifier son contenu.

Dans **Authentication**, configure le fournisseur e-mail, l'URL du site et les URL de redirection correspondant à ton environnement, ainsi que la confirmation par e-mail et l'envoi SMTP selon tes besoins. Le déclencheur SQL crée le profil lors de l'inscription. Lorsqu'une communauté a un propriétaire, celui-ci est automatiquement membre ; les communautés du seed n'ont pas de propriétaire ni de membres initiaux.

La migration et les opérations authentifiées doivent être vérifiées sur ton propre projet Supabase : elles nécessitent l'accès à sa base et à sa configuration Auth.

Lance ensuite :

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000). Si l'une des deux variables Supabase est absente ou vide, le site affiche un bandeau de démonstration et reste en lecture seule. Des valeurs factices mais non vides ne déclenchent pas ce mode : supprime-les pour une démo locale. Les images du contenu de démonstration sont servies par Unsplash ; remplace-les par tes propres médias avant une mise en production.

## Vérifications

```bash
npm run lint
npm run typecheck
npm run build
```

Le workflow `.github/workflows/codeql.yml` analyse JavaScript et TypeScript sur les pull requests vers `main`, les pushes vers `main` et à la demande. Pour publier les résultats, un administrateur doit activer GitHub Actions et l'analyse de code CodeQL en configuration avancée dans les paramètres de sécurité du dépôt, selon son éligibilité et ses permissions. Une exécution réussie doit être vérifiée dans l'onglet Actions après la publication du workflow ; le fichier seul ne prouve pas qu'une analyse a réussi.

## Structure

```text
app/                    Routes Next.js App Router, mises en page et styles
components/             Composants d'interface et formulaires interactifs
lib/data.ts             Accès serveur aux données Supabase et au mode démo
lib/supabase/            Clients Supabase navigateur/serveur et configuration
supabase/migrations/     Schéma PostgreSQL, déclencheurs et politiques RLS
supabase/seed.sql        Catalogue et communautés de démonstration
```

## Rôles et sécurité

Les requêtes du navigateur utilisent uniquement la clé publique Supabase. L'accès aux écritures est validé par les politiques RLS et l'identité Supabase, jamais par un rôle envoyé par le formulaire. Les rôles privilégiés sont lus depuis les claims `app_metadata` gérés côté serveur ; aucun rôle admin n'est modifiable depuis le profil public. Dans la migration actuelle, les rôles `moderator` et `admin` disposent tous deux de droits étendus sur les profils, jeux, communautés et publications : ne les attribue qu'à des personnes de confiance. La facturation et les interfaces d'administration et de modération restent à construire.
