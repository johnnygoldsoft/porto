<div align="center">

# Portfolio JohnnyGoldSoft

**Portfolio public et tableau de bord d'administration de Jean-Claude SASSOU (Johnny Gold / JohnnyGoldSoft).**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white)

</div>

## Présentation

Ce dépôt contient l'ensemble du portfolio de **JohnnyGoldSoft** : le site public vitrine et son
espace d'administration. Toutes les données affichées (profil, compétences, expériences,
formations, services, projets, messages de contact et paramètres du site) proviennent
exclusivement de l'API : aucune donnée métier n'est codée en dur dans le frontend.

Le projet est organisé en deux applications indépendantes :

- **`api/`** — API REST Laravel 12 (PHP 8.2+, MySQL/MariaDB, Laravel Sanctum) ;
- **`frontend/`** — application React 19 + TypeScript strict + Vite 8 (site public et dashboard
  `/admin` responsive et accessible).

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture du dépôt](#architecture-du-dépôt)
- [Démarrage rapide](#démarrage-rapide)
- [Configuration](#configuration)
- [Scripts et vérifications](#scripts-et-vérifications)
- [SEO, accessibilité et performances](#seo-accessibilité-et-performances)
- [Sécurité](#sécurité)
- [Documentation et déploiement](#documentation-et-déploiement)
- [Limites connues](#limites-connues)

## Fonctionnalités

### Site public

- **Accueil** : présentation du profil, aperçu des compétences, expériences, projets et services.
- **À propos** : biographie, parcours, localisation, réseaux, avatar et CV téléchargeable.
- **Compétences** : compétences actives groupées par catégorie.
- **Expériences** : parcours professionnel chronologique.
- **Formations** : formations et certifications, documents associés.
- **Projets** : liste des projets publiés avec filtres (catégorie, technologie, recherche) et
  pagination ; fiche projet détaillée avec galerie, technologies, liens démo et dépôt.
- **Services** : services proposés et modalités de collaboration (délais, livraison, garantie,
  paiement).
- **Contact** : formulaire validé (React Hook Form + Zod, honeypot anti-spam), enregistrement des
  messages en base, affichés dans l'administration.
- **Expérience utilisateur** : thème clair/sombre persistant, transitions et focus discrets,
  respect de `prefers-reduced-motion`, états de chargement, vide et erreur avec bouton
  « Réessayer », page 404 avec `noindex`.
- **Responsive** : de 360 px à 1280 px et au-delà, sans débordement horizontal.

### Administration (`/admin`)

- **Connexion** : session Sanctum (cookies + CSRF), aucun compte ni mot de passe par défaut.
- **Tableau de bord** : indicateurs sur les projets, messages, compétences, expériences,
  formations, services ; derniers messages et derniers projets.
- **Profil** : identité publique, contacts, réseaux sociaux, bio, avatar, CV.
- **Projets** : CRUD complet, image de couverture, galerie d'images, technologies, publication,
  mise en avant, aperçu public, ordre d'affichage.
- **Compétences, expériences, formations, services** : CRUD, ordre, activation, catégories et
  icônes.
- **Messages** : boîte de réception, statut non lu, lecture, archivage, suppression.
- **Paramètres du site** : nom du site, SEO global, logo, favicon, sections activées, pied de
  page, modalités de collaboration.
- **Confirmation et accessibilité** : dialogues de confirmation, fermeture par Échap, piège de
  focus et retour sur le déclencheur, navigation clavier complète.

## Stack technique

| Couche | Technologies |
| ------ | ------------ |
| **Frontend** | React 19, TypeScript 6 (strict), Vite 8, Tailwind CSS v4, shadcn/ui (Radix UI), React Router 7, TanStack Query 5, React Hook Form + Zod, Axios, Inter auto-hébergée (Fontsource) |
| **Backend** | PHP 8.2+, Laravel 12, Laravel Sanctum 4, MySQL / MariaDB (`utf8mb4`), validation et messages en français |
| **Qualité** | PHPUnit 11, Laravel Pint, ESLint, TypeScript `tsc -b`, build Vite |
| **SEO / A11y** | `usePageMeta` (title, description, canonical, Open Graph, Twitter, JSON-LD), `robots.txt`, génération de `sitemap.xml`, lien d'évitement, focus géré, contrastes AA |

## Architecture du dépôt

```text
.
├── api/                              API Laravel 12 (REST /api/v1)
│   ├── app/
│   │   ├── Console/Commands/         CreateAdminCommand (php artisan admin:create)
│   │   ├── Http/Controllers/Api/V1/  Public, Admin, AuthController
│   │   ├── Http/Requests/            validation (messages français)
│   │   ├── Http/Resources/           sérialisation des entités et médias
│   │   ├── Models/                   Project, Skill, Experience, Education, Service, ...
│   │   └── Support/Media.php         résolution des URL publiques (storage)
│   ├── config/                       cors.php, sanctum.php, session.php, filesystems.php
│   ├── database/migrations|seeders/  schéma + contenu initial du portfolio
│   ├── lang/fr/validation.php        messages de validation en français
│   ├── routes/api.php                toutes les routes /api/v1
│   └── tests/                        tests PHPUnit (Feature + Unit)
├── frontend/                         React 19 + Vite 8 + Tailwind CSS v4
│   ├── public/                       favicon.svg, robots.txt
│   ├── scripts/generate-sitemap.mjs  génération de sitemap.xml (npm run seo:generate)
│   ├── src/
│   │   ├── app/                      providers, routeur lazy, RouteShell, ScrollToTop
│   │   ├── components/               ui (shadcn/ui), shared, public, admin, feedback
│   │   ├── features/                 requêtes + hooks TanStack Query par domaine
│   │   ├── hooks/                    use-page-meta (SEO/JSON-LD), use-page-title
│   │   ├── layouts/                  PublicLayout, AdminLayout, navigations
│   │   ├── lib/                      erreurs, format, structured-data (JSON-LD), constantes
│   │   ├── pages/                    public/ (10 pages) et admin/ (9 pages + connexion)
│   │   ├── services/                 client Axios centralisé + QueryClient
│   │   └── types/                    types API et entités
│   ├── index.html                    métadonnées par défaut (SEO, OG, favicon, noscript)
│   └── vite.config.ts                alias @, découpage des chunks
├── README.md                         ce fichier
├── DEPLOIEMENT_CPANEL.md             guide de déploiement sur hébergement cPanel
├── DEPLOIEMENT_SERVEUR.md            guide de déploiement VPS / dédié (Nginx, Apache)
└── CAHIER_DES_CHARGES_PORTFOLIO_JOHNNYGOLDSOFT.md
```

La documentation détaillée de chaque application se trouve dans [`api/README.md`](./api/README.md)
et [`frontend/README.md`](./frontend/README.md).

## Démarrage rapide

### Prérequis locaux

| Outil | Version conseillée | Remarque |
| ----- | ------------------ | -------- |
| PHP | 8.2 ou supérieur | extensions `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `gd` ou `imagick` |
| Composer | 2.x | dépendances PHP |
| MySQL / MariaDB | MySQL 8 ou MariaDB 10.4+ | testé sous XAMPP / MariaDB 10.4, base `utf8mb4` |
| Node.js | 20+ (testé avec 26.7.0) | npm inclus |
| Navigateur | Chrome, Edge ou Firefox récent | le site cible les navigateurs modernes |

### 1. Base de données

```sql
CREATE DATABASE johnnygold_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. API Laravel

```bash
cd api
composer install
cp .env.example .env          # PowerShell : Copy-Item .env.example .env
php artisan key:generate
php artisan migrate --seed    # schéma + contenu initial (profil, compétences, etc.)
php artisan storage:link      # lien public/storage -> storage/app/public
php artisan serve             # http://127.0.0.1:8000
```

Adaptez si besoin `DB_*` dans `api/.env` (par défaut `127.0.0.1:3306`, base
`johnnygold_portfolio`, utilisateur `root` sans mot de passe sous XAMPP).

Créez ensuite le compte administrateur (aucun compte par défaut) :

```bash
php artisan admin:create
# ou : php artisan admin:create --name="Prénom Nom" --email="vous@exemple.com"
```

La commande demande le mot de passe (10 caractères minimum) avec confirmation. Relancée avec un
email existant, elle met à jour le nom, le mot de passe et le rôle `admin` du compte concerné.

### 3. Frontend React

```bash
cd frontend
npm install
cp .env.example .env.local    # PowerShell : Copy-Item .env.example .env.local
npm run dev                   # http://127.0.0.1:5173
```

> **Important** : ouvrez le site via `http://127.0.0.1:5173` (et non `http://localhost:5173`) et
> gardez l'API sur `http://127.0.0.1:8000`. Les cookies de session Sanctum et le cookie CSRF sont
> ainsi partagés entre le frontend et l'API (les deux hôtes figurent dans
> `SANCTUM_STATEFUL_DOMAINS` et `CORS_ALLOWED_ORIGINS` de l'API).

Adresses utiles :

- site public : `http://127.0.0.1:5173/` ;
- dashboard : `http://127.0.0.1:5173/admin` (redirige vers `/admin/connexion` si nécessaire) ;
- API : `http://127.0.0.1:8000/api/v1/portfolio` ;
- santé Laravel : `http://127.0.0.1:8000/up`.

## Configuration

### API (`api/.env`)

| Variable | Rôle | Valeur locale |
| -------- | ---- | ------------- |
| `APP_ENV` / `APP_DEBUG` | environnement Laravel / erreurs détaillées | `local` / `true` (`production` / `false` en ligne) |
| `APP_URL` | URL publique de l'API (base des URL `/storage/...`) | `http://127.0.0.1:8000` |
| `APP_LOCALE` | langue de validation | `fr` |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | connexion MySQL | `mysql`, `127.0.0.1`, `3306`, `johnnygold_portfolio`, `root`, vide |
| `FRONTEND_URL` | URL du frontend | `http://127.0.0.1:5173` |
| `SANCTUM_STATEFUL_DOMAINS` | hôtes frontend autorisés à utiliser la session Sanctum, **sans schéma** | `localhost:5173,127.0.0.1:5173,localhost,127.0.0.1:8000` |
| `CORS_ALLOWED_ORIGINS` | origines CORS autorisées, **avec schéma** | `http://127.0.0.1:5173,http://localhost:5173` |
| `SESSION_DRIVER`, `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE`, `SESSION_SAME_SITE` | session et cookie | `database`, `null`, absent en local / `true` en production, `lax` |
| `CACHE_STORE`, `QUEUE_CONNECTION` | cache et files | `database` |
| `FILESYSTEM_DISK` | disque des médias | `public` |
| `MAIL_*` | e-mails (non utilisés par le formulaire de contact actuel) | `MAIL_MAILER=log` |

Le détail de chaque variable figure dans `api/.env.example` et dans
[`api/README.md`](./api/README.md).

### Frontend (`frontend/.env.local`)

| Variable | Rôle | Exemple |
| -------- | ---- | ------- |
| `VITE_API_URL` | URL de base de l'API, sans slash final | `http://127.0.0.1:8000/api/v1` |

Aucun secret ne doit être placé dans une variable `VITE_*` : ces valeurs sont intégrées au bundle
client. Seule `VITE_API_URL` est nécessaire.

## Scripts et vérifications

### API

```bash
cd api
php artisan test              # 49 tests PHPUnit (SQLite en mémoire, cf. phpunit.xml)
vendor/bin/pint --test        # style de code PHP (Laravel Pint)
```

Autres commandes utiles : `php artisan migrate:fresh --seed` (réinitialise la base locale),
`php artisan optimize` / `php artisan optimize:clear`, `php artisan admin:create`.

### Frontend

```bash
cd frontend
npm run dev                   # serveur de développement
npm run build                 # vérification TypeScript (tsc -b) + build Vite dans dist/
npm run preview               # prévisualisation du build
npm run lint                  # ESLint
npx tsc -b                    # vérification TypeScript seule
npm run seo:generate          # génère public/sitemap.xml et complète public/robots.txt
```

### Sitemap (`npm run seo:generate`)

Le script `frontend/scripts/generate-sitemap.mjs` interroge l'API (`GET /projects`, projets
publiés uniquement) et écrit :

- `frontend/public/sitemap.xml` : routes publiques statiques + fiches projets publiées ;
- `frontend/public/robots.txt` : réécrit avec la ligne `Sitemap: ${SITE_URL}/sitemap.xml` (et les
  interdictions `/admin` et `/admin/`).

```bash
cd frontend
# Bash
SITE_URL="https://www.exemple.com" VITE_API_URL="https://api.exemple.com/api/v1" npm run seo:generate

# PowerShell
$env:SITE_URL="https://www.exemple.com"; $env:VITE_API_URL="https://api.exemple.com/api/v1"; npm run seo:generate
```

`SITE_URL` est **obligatoire** (URL http(s), sans slash final). Le fichier `public/sitemap.xml`
n'est pas versionné : générez-le au déploiement avec l'URL de production, **avant** `npm run
build`. Ne lancez pas le script sans `SITE_URL` de production (ou sans `SITEMAP_OUTPUT` pour un
simple test) afin de ne pas écrire d'URL locale dans `robots.txt`.

### Recette effectuée

Le frontend n'embarque pas de suite de tests unitaires. La Phase 6 a été validée sur Chrome réel
via CDP : **560 vérifications** sur le site public (SEO par route, JSON-LD, responsive
360/390/768/1280 px, clavier, contrastes clair/sombre, menu mobile, formulaire de contact, thème,
`prefers-reduced-motion`, 404, reprise après erreur API) et **430 vérifications** sur
l'administration (accès protégé, connexion/déconnexion, 9 pages × 4 largeurs, sidebar mobile,
dialogues et focus, contrastes). Le back-end est couvert par **49 tests PHPUnit (595
assertions)** et le style par Laravel Pint.

Les animations ont fait l'objet de **419 vérifications** supplémentaires sur Chrome réel (CDP) :
révélation au défilement sur toutes les routes publiques à 360/390/768/1280 px sans contenu masqué
ni débordement, mouvement réduit (public, connexion, dashboard), squelettes et `PageLoader` sous
latence API simulée, survol des cartes, menu mobile et sidebar (Échap, focus), bascule de thème,
connexion et 9 pages d'administration à 390 et 1280 px, dialogues ouverts au clavier/focus.

## SEO, accessibilité et performances

### SEO

- `usePageMeta` met à jour à chaque navigation le `<title>`, la description, `robots`, le
  canonical, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`,
  `og:locale`, `og:image`), Twitter Card (`twitter:card`, `twitter:title`,
  `twitter:description`, `twitter:image`) et le JSON-LD. Les balises devenues inutiles sont
  supprimées au changement de page.
- **JSON-LD** (`frontend/src/lib/structured-data.ts`) construit uniquement depuis les données de
  l'API : `Person` + `ProfessionalService` sur l'accueil (`@graph`), `CreativeWork` sur chaque
  fiche projet.
- **`noindex, nofollow`** forcé par `useNoindex` sur `/admin/connexion`, tout le dashboard, la
  404, le projet introuvable et l'écran d'erreur de route ; canonical, `og:url` et JSON-LD sont
  retirés sur ces pages.
- **Favicon dynamique** : `FaviconSync` synchronise `link[rel=icon]` avec le favicon défini dans
  les paramètres du site (repli sur `/favicon.svg`).
- `robots.txt` interdit `/admin` et `/admin/` ; `sitemap.xml` est généré par `npm run seo:generate`.
- `frontend/index.html` fournit des métadonnées par défaut (titre, description, Open Graph,
  Twitter, favicon, `noscript` avec l'email public réel) pour les robots qui n'exécutent pas
  JavaScript.

### Accessibilité

- HTML sémantique (`header`, `nav`, `main`, `footer`, `section`, `article`), un seul `h1` visible
  par page et hiérarchie de titres respectée.
- Lien d'évitement « Aller au contenu » vers `#contenu`, focus visible, focus déplacé sur `main`
  au changement de route (hors ancres), `aria-live` sur les chargements.
- Formulaires avec labels reliés, erreurs françaises reliées par `aria-describedby`,
  `aria-invalid` et focus sur le premier champ invalide ; honeypot masqué et non focalisable.
- Dialogues Radix avec `aria-modal="true"`, titres/descriptions, piège de focus, fermeture par
  Échap et retour du focus sur le bouton déclencheur (même sans `DialogTrigger`).
- Contrastes AA vérifiés en thème clair et sombre ; thème clair/sombre persistant ; mouvement
  réduit respecté (voir « Animations » ci-dessous).

### Animations

- Système maison sans dépendance (`src/index.css` + `components/shared/Reveal.tsx`) : apparitions
  en cascade (`enter-stagger`, `list-enter`), transitions de page (`page-enter`), révélation au
  défilement via `IntersectionObserver` (une seule fois), halos d'arrière-plan lents, reflet des
  squelettes, micro-interactions au survol (cartes, lignes d'administration, boutons, icône de
  thème), en-tête public sticky qui se compacte au défilement et liens du menu mobile en cascade.
- `prefers-reduced-motion: reduce` respecté à double niveau : bloc CSS global (durées et délais
  neutralisés, contenu `.reveal` immédiatement visible, halos et squelettes fixes,
  `scroll-behavior: auto`) et garde JavaScript dans `Reveal` (aucun observateur créé, affichage
  immédiat, suivi des changements de préférence).

### Performances

- **Code-splitting** : chaque page passe par `React.lazy()` (`src/app/router.tsx`), avec
  `<Suspense>` au niveau du routeur et des layouts ; Vite regroupe les dépendances en chunks
  stables (`react-vendor`, `radix-ui`, `forms`, `vendor`).
- **Images** : `loading="lazy"` et `decoding="async"` sur les images non critiques.
- **Police** : Inter auto-hébergée via `@fontsource-variable/inter` (aucune requête vers Google
  Fonts).
- **Cache de données** : TanStack Query par domaine, invalidation ciblée côté administration ;
  états `loading`, `empty`, `error` et succès explicites sur toutes les vues.
- **Build** : le plus gros chunk (`react-vendor`) pèse environ 310 kB (≈ 98 kB gzip).

## Sécurité

- **Aucun compte par défaut** et aucune inscription publique : les administrateurs sont créés
  uniquement via `php artisan admin:create` ; les routes d'administration sont protégées par
  `auth:sanctum` + Gate `access-admin`.
- **Secrets hors du dépôt** : `.env` est ignoré par Git ; aucune donnée sensible dans les
  variables `VITE_*` (incluses dans le bundle).
- **Anti-abus** : formulaire de contact limité à 5 requêtes/minute/IP avec honeypot ; connexion
  limitée à 5 tentatives/minute par email + IP.
- **Validation centralisée** : requêtes de formulaires dédiées (FormRequest) et messages de
  validation en français.
- **Médias** : stockés sur le disque `public` (`storage/app/public`) et exposés via le lien
  `public/storage` ; le code API et `.env` restent hors de la racine web.

## Documentation et déploiement

| Document | Contenu |
| -------- | ------- |
| [`api/README.md`](./api/README.md) | installation, variables `.env`, routes et endpoints, authentification, tests, médias |
| [`frontend/README.md`](./frontend/README.md) | scripts, structure `src/`, SEO, accessibilité, animations, performances, build |
| [`DEPLOIEMENT_SERVEUR.md`](./DEPLOIEMENT_SERVEUR.md) | déploiement de production sur VPS / serveur dédié (Nginx ou Apache, PHP-FPM, HTTPS, cookies, CORS/Sanctum, checklist, mises à jour) |
| [`DEPLOIEMENT_CPANEL.md`](./DEPLOIEMENT_CPANEL.md) | déploiement pas à pas sur hébergement mutualisé **cPanel** (sous-domaines, MySQL, PHP, `.env`, `storage:link`, `.htaccess`, build local, sauvegardes, dépannage) |
| [`CAHIER_DES_CHARGES_PORTFOLIO_JOHNNYGOLDSOFT.md`](./CAHIER_DES_CHARGES_PORTFOLIO_JOHNNYGOLDSOFT.md) | cahier des charges fonctionnel et technique du projet |

En résumé, pour la production :

1. déployer l'API et son `.env` (`APP_ENV=production`, `APP_DEBUG=false`, HTTPS, domaines
   Sanctum/CORS alignés), exécuter les migrations et créer le compte admin ;
2. construire le frontend avec `VITE_API_URL` de production, lancer `seo:generate` avec
   `SITE_URL` de production **avant** `npm run build` ;
3. publier `frontend/dist/` avec repli SPA et en-têtes adaptés (cache des assets, `X-Robots-Tag`
   sur `/admin`).

## Limites connues

- Les métadonnées SEO par page, le canonical, les balises Open Graph et le JSON-LD sont injectés
  côté client (application SPA) : les robots qui n'exécutent pas JavaScript ne voient que les
  métadonnées par défaut de `index.html`. Le sitemap, `robots.txt` et le bloc `noscript`
  atténuent cette limite ; une pré-génération ou du SSR pourra être envisagé si le référencement
  des fiches projets sans JavaScript devient un enjeu.
- Le formulaire de contact enregistre les messages en base (consultables dans
  `/admin/messages`) mais n'envoie pas d'e-mail : configurez `MAIL_*` et ajoutez une notification
  si nécessaire.
- Aucun compte administrateur n'est créé par les seeders ; la commande `php artisan admin:create`
  est obligatoire avant la première connexion.
- Les tests automatisés couvrent le back-end (PHPUnit) ; le frontend est vérifié par TypeScript,
  ESLint, le build et une recette navigateur manuelle/automatisée.
