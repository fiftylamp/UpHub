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

Dans `.env.local`, remplace les valeurs d'exemple par l'URL de ton projet Supabase et sa clé `anon`/publishable. Cette clé est destinée au client public Supabase; les politiques RLS protègent les données. Ne place jamais une clé `service_role` dans les variables `NEXT_PUBLIC_*` ni dans le navigateur.

Dans l'éditeur SQL Supabase, exécute dans l'ordre :

1. `supabase/migrations/202612060001_initial_schema.sql`
2. `supabase/seed.sql`

Active la confirmation par e-mail dans les paramètres Supabase Auth si elle est souhaitée. Le déclencheur SQL crée le profil lors de l'inscription. Le propriétaire d'une communauté est automatiquement membre. Les rôles privilégiés sont lus depuis les claims `app_metadata` gérés côté serveur; aucun rôle admin n'est modifiable depuis le profil public.

Lance ensuite :

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000). Sans configuration Supabase, le site affiche des données de démonstration et les actions d'écriture restent désactivées. Les images du contenu de démonstration sont servies par Unsplash; remplace-les par tes propres médias avant une mise en production.

## Vérifications

```bash
npm run lint
npm run typecheck
npm run build
```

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

Les requêtes du navigateur utilisent uniquement la clé publique Supabase. L'accès aux écritures est validé par les politiques RLS et l'identité Supabase, jamais par un rôle envoyé par le formulaire. Les rôles `member`, `premium`, `moderator` et `admin` doivent être attribués via les claims `app_metadata` côté serveur; la facturation et l'interface d'administration restent à construire. Les règles RLS couvrent les profils, les jeux, les communautés, les membres et les publications.
