# Portfolio JohnnyGoldSoft — Frontend

Application React du portfolio public et de son tableau de bord d'administration.
Les données proviennent exclusivement de l'API Laravel située dans `../api`.

## Stack

- React 19 + TypeScript strict, Vite 8
- Tailwind CSS v4 + shadcn/ui (Radix UI)
- React Router 7
- TanStack Query 5 (cache, mutations, invalidations)
- React Hook Form + Zod
- Axios (session Sanctum par cookies + CSRF)
- Police Inter (auto-hébergée via Fontsource)

## Démarrage

```bash
npm install
cp .env.example .env.local   # puis ajuster si besoin
npm run dev                  # http://127.0.0.1:5173
```

L'API doit être démarrée sur `http://127.0.0.1:8000` (`php artisan serve`).
Ouvrez le site via `http://127.0.0.1:5173` (et non `localhost`) pour que les
cookies de session Sanctum soient partagés avec l'API.

### Variables d'environnement

| Variable       | Rôle                                   | Exemple                        |
| -------------- | -------------------------------------- | ------------------------------ |
| `VITE_API_URL` | URL de base de l'API (sans slash final) | `http://127.0.0.1:8000/api/v1` |

Aucun secret ne doit être placé dans une variable `VITE_*` : elles sont incluses
dans le bundle client.

## Scripts

| Commande          | Rôle                                    |
| ----------------- | --------------------------------------- |
| `npm run dev`     | Serveur de développement (HMR)          |
| `npm run build`   | Vérification TypeScript + build Vite    |
| `npm run preview` | Prévisualisation du build               |
| `npm run lint`    | ESLint (React Hooks, Fast Refresh, TS)  |

## Structure

```text
src/
  app/          providers, routeur, coquille de routes
  components/   ui (shadcn), shared, feedback (états vide/erreur/chargement)
  features/     API + hooks TanStack Query par domaine
  hooks/        hooks transverses
  layouts/      PublicLayout, AdminLayout, navigation
  lib/          utilitaires (erreurs, format, clés de requêtes)
  pages/        public/ et admin/
  services/     client Axios centralisé, QueryClient
  types/        types API et entités
```

## Authentification

Connexion par session Sanctum (`/sanctum/csrf-cookie` puis `POST /api/v1/login`).
Les routes `/admin/*` sont protégées par `RequireAuth` (session + rôle `admin`).
Aucun compte n'est créé automatiquement : utilisez la commande
`php artisan admin:create` dans `../api`.
