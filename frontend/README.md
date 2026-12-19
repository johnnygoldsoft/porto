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

| Variable       | Rôle                                    | Exemple                        |
| -------------- | --------------------------------------- | ------------------------------ |
| `VITE_API_URL` | URL de base de l'API (sans slash final) | `http://127.0.0.1:8000/api/v1` |

Aucun secret ne doit être placé dans une variable `VITE_*` : elles sont incluses
dans le bundle client.

## Scripts

| Commande              | Rôle                                                       |
| --------------------- | ---------------------------------------------------------- |
| `npm run dev`         | Serveur de développement (HMR)                             |
| `npm run build`       | Vérification TypeScript (`tsc -b`) + build Vite dans `dist/` |
| `npm run preview`     | Prévisualisation du build                                  |
| `npm run lint`        | ESLint (React Hooks, Fast Refresh, TypeScript)             |
| `npx tsc -b`          | Vérification TypeScript seule                              |
| `npm run seo:generate`| Génère `public/sitemap.xml` et complète `public/robots.txt`|

### Sitemap (`npm run seo:generate`)

Le script `scripts/generate-sitemap.mjs` interroge l'API (`GET /projects?per_page=50&page=N`,
projets publiés uniquement) et écrit :

- `public/sitemap.xml` : les 8 routes publiques statiques + les fiches projets publiées ;
- `public/robots.txt` : réécrit avec la ligne `Sitemap: ${SITE_URL}/sitemap.xml` (et les
  interdictions `/admin` et `/admin/`).

Variables :

- `SITE_URL` (**obligatoire**, `http://` ou `https://`, sans slash final) : URL publique du site.
- `VITE_API_URL` (optionnel) : URL de base de l'API (défaut `http://127.0.0.1:8000/api/v1`).
- `SITEMAP_OUTPUT` (optionnel, test) : écrit le sitemap à ce chemin sans modifier `robots.txt`.

```bash
# Bash
SITE_URL="https://www.exemple.com" VITE_API_URL="https://api.exemple.com/api/v1" npm run seo:generate

# PowerShell
$env:SITE_URL="https://www.exemple.com"; $env:VITE_API_URL="https://api.exemple.com/api/v1"; npm run seo:generate
```

`public/sitemap.xml` n'est pas versionné : il est généré à chaque déploiement. Ne lancez pas le
script sans `SITE_URL` de production (ou `SITEMAP_OUTPUT`) afin de ne pas écrire d'URL locale dans
`robots.txt`. Pour le déploiement, exécutez `seo:generate` **avant** `npm run build` pour que
`sitemap.xml` et `robots.txt` soient copiés dans `dist/`.

## Structure

```text
public/
  favicon.svg           favicon de repli (si aucun favicon dans les paramètres)
  robots.txt            interdit /admin + ligne Sitemap (complétée par seo:generate)
scripts/
  generate-sitemap.mjs  génération du sitemap à partir de l'API
src/
  app/                  providers (+ FaviconSync), routeur lazy, RouteShell, ScrollToTop
  components/           ui (shadcn), shared (BrandMark, ThemeToggle, FaviconSync, Reveal...),
                        public (cartes, formulaire de contact...), admin, feedback
                        (PageLoader, QueryError, EmptyState)
  features/             API + hooks TanStack Query par domaine (auth, portfolio, projets...)
  hooks/                use-page-meta (SEO/OG/JSON-LD/noindex), use-page-title
  layouts/              PublicLayout, AdminLayout, navigation
  lib/                  erreurs, format, validation, clés de requêtes, structured-data
                        (JSON-LD Person / ProfessionalService / CreativeWork)
  pages/                public/ (10 pages) et admin/ (9 pages + LoginPage)
  services/             client Axios centralisé, QueryClient
  types/                types API et entités
```

## SEO et métadonnées

- `hooks/use-page-meta.ts` : `usePageMeta({ title, description, image, type, noindex, jsonLd })`
  met à jour `<title>`, `meta[name=description]`, `robots`, `link[rel=canonical]`, Open Graph
  (`og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale`, `og:image`) et
  Twitter (`twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`). Les balises
  devenues inutiles sont supprimées au changement de page.
- `lib/structured-data.ts` : construit le JSON-LD depuis les données de l'API uniquement —
  `Person` + `ProfessionalService` sur l'accueil, `CreativeWork` sur `/projets/:slug`.
- `useNoindex()` : utilisé par le dashboard (`AdminLayout`) et la connexion (`LoginPage`) pour
  imposer `noindex, nofollow` et retirer canonical, `og:url`, `og:image` et JSON-LD ; les pages
  404, projet introuvable et erreur de route sont aussi en `noindex`.
- `components/shared/FaviconSync.tsx` : synchronise `link[rel=icon]` (URL + type MIME déduit de
  l'extension) avec `settings.favicon_url`, avec repli sur `/favicon.svg`.
- `index.html` : métadonnées par défaut (titre, description, robots, author, Open Graph, Twitter,
  favicon, `noscript` avec l'email public).

## Chargement, accessibilité et performances

- **Code-splitting** : chaque page passe par `React.lazy()` dans `src/app/router.tsx` ;
  `RouteShell` et les layouts fournissent `<Suspense>`; `vite.config.ts` regroupe les dépendances
  en chunks stables (`react-vendor`, `radix-ui`, `forms`, `vendor`).
- **Images** : `loading="lazy"` et `decoding="async"` sur les images non critiques (avatar,
  couvertures de fiches, galeries, aperçus et listes d'administration).
- **Accessibilité** : lien d'évitement « Aller au contenu » (`#contenu`), focus déplacé sur
  `main` au changement de route (hors ancres), `tabIndex={-1}` sur le contenu principal, focus
  visible, `aria-live` sur les chargements, labels et erreurs reliés, honeypot masqué, dialogues
  avec `aria-modal="true"`, piège de focus, fermeture par Échap et retour du focus sur le bouton
  déclencheur (`ui/dialog.tsx`, `ui/alert-dialog.tsx`, `ui/sheet.tsx`), contrastes AA (clair et
  sombre), `prefers-reduced-motion`.
- **Thème** : clair/sombre persistant (`localStorage`, clé `johnnygoldsoft-theme`).
- **États** : chargement, vide, erreur (avec « Réessayer ») et succès sur toutes les vues.

## Animations et mouvement

Toutes les animations sont réalisées en CSS et avec `IntersectionObserver`, sans dépendance
supplémentaire ; elles restent discrètes et ne bloquent jamais l'accès au contenu.

- **Keyframes et classes** (`src/index.css`, préfixe `jg-`) : `animate-enter-up`,
  `animate-enter-fade`, `animate-scale-in`, `animate-icon-swap`, `page-enter` (transition de route
  dans `PublicLayout` et `AdminLayout`), `enter-stagger` (cascade sur les enfants directs : hero,
  en-têtes d'erreur, formulaires admin, connexion), `list-enter` (cascade courte pour les listes et
  lignes d'administration), `ambient-orb` (halos d'arrière-plan très lents), `skeleton-shimmer`
  (reflet sur les squelettes de chargement).
- **Révélation au défilement** (`src/components/shared/Reveal.tsx`) : enveloppe des sections,
  cartes, timelines et le pied de page ; l'élément apparaît en fondu + léger glissement lors de sa
  première entrée dans le viewport (`data-revealed="true"`), avec `delay` pour créer une cascade.
  La prop `as` conserve la balise sémantique (`section`, `article`, `footer`, `ul`...).
- **Micro-interactions** : élévation et ombre au survol des cartes (projets, services,
  statistiques), zoom d'image et flèche animée, survol des lignes d'administration, glissement des
  flèches dans les boutons, rotation de l'icône lors de la bascule de thème, en-tête public sticky
  qui se compacte (fond translucide + ombre) au défilement, animations d'ouverture des dialogues
  Radix et des feuilles mobiles, liens du menu mobile en cascade.
- **États** : squelettes avec reflet (`skeleton-shimmer`), chargement de session (`PageLoader` avec
  halo et rotation), messages de succès/erreur en fondu, états vides et d'erreur animés.
- **`prefers-reduced-motion: reduce`** : un bloc CSS global neutralise durées, délais et itérations
  (animations et transitions ramenées à 0,01 ms, `scroll-behavior: auto`), force `.reveal` visible
  (`opacity: 1`, `transform: none`) et supprime les animations des halos et des squelettes ; côté
  JavaScript, `Reveal` n'installe aucun `IntersectionObserver` et affiche immédiatement le contenu
  (il suit aussi un changement de préférence en direct).

## Vérifications

```bash
npx tsc -b        # 0 erreur TypeScript
npm run lint      # 0 erreur ESLint
npm run build     # build de production sans avertissement de taille de chunk
```

Le projet n'a pas de suite de tests unitaires frontend. La recette de la Phase 6 a été réalisée
sur Chrome réel (CDP) : 560 vérifications sur le public (SEO/métadonnées par page, JSON-LD,
responsive 360/390/768/1280 px sans débordement, clavier, contrastes clair/sombre, menu mobile,
formulaire de contact, thème, `prefers-reduced-motion`, 404, erreur API avec reprise) et 430 sur
l'administration (connexion/déconnexion, 9 pages × 4 largeurs, sidebar mobile, dialogues, focus,
contrastes). Le détail figure dans le README à la racine du projet.

La recette des animations a ajouté **419 vérifications** sur Chrome réel (CDP) : révélation au
défilement sur toutes les routes publiques à 360/390/768/1280 px (aucun contenu masqué, aucun
débordement), mouvement réduit (public, connexion, dashboard), squelettes et `PageLoader` sous
latence API simulée, micro-interaction de survol des cartes, menu mobile et sidebar (Échap, focus),
bascule de thème, connexion et 9 pages d'administration à 390 et 1280 px, dialogues de création et
de confirmation ouverts au clavier.

## Authentification

Connexion par session Sanctum (`/sanctum/csrf-cookie` puis `POST /api/v1/login`).
Les routes `/admin/*` sont protégées par `RequireAuth` (session + rôle `admin`).
Aucun compte n'est créé automatiquement : utilisez la commande
`php artisan admin:create` dans `../api`.

## Build et déploiement

Le détail de la procédure (build avec `VITE_API_URL` de production, `seo:generate` avant build,
repli SPA, en-têtes de cache et `X-Robots-Tag` pour `/admin`, checklist) se trouve dans :

- [`DEPLOIEMENT_SERVEUR.md`](../DEPLOIEMENT_SERVEUR.md) pour un VPS / serveur dédié (Nginx, Apache) ;
- [`DEPLOIEMENT_CPANEL.md`](../DEPLOIEMENT_CPANEL.md) pour un hébergement mutualisé cPanel
  (dont le `.htaccess` complet du frontend).
