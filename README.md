# Portfolio JohnnyGoldSoft

Portfolio public et tableau de bord d'administration de **Jean-Claude SASSOU (Johnny Gold)**.
Le projet est composé de deux applications distinctes :

- `api/` — API REST **Laravel 12** (PHP 8.2+, MySQL/MariaDB, Sanctum) ;
- `frontend/` — application **React 19 + TypeScript + Vite 8** (site public + dashboard `/admin`).

Toutes les données du site (profil, compétences, expériences, formations, services, projets,
messages de contact, paramètres du site) proviennent exclusivement de l'API : aucune donnée
métier n'est codée en dur dans le frontend.

## Sommaire

1. [Architecture](#architecture)
2. [Prérequis](#prérequis)
3. [Installation locale](#installation-locale)
4. [Variables d'environnement](#variables-denvironnement)
5. [Commandes et vérifications](#commandes-et-vérifications)
6. [Routes principales](#routes-principales)
7. [SEO, accessibilité et performances](#seo-accessibilité-et-performances)
8. [Déploiement en production](#déploiement-en-production)
9. [Notes et limites connues](#notes-et-limites-connues)

## Architecture

```text
porto/
├── api/                              API Laravel 12 (REST /api/v1)
│   ├── app/
│   │   ├── Console/Commands/         CreateAdminCommand (php artisan admin:create)
│   │   ├── Http/Controllers/Api/V1/  Public, Admin, AuthController
│   │   ├── Http/Requests/            validation (messages français)
│   │   ├── Http/Resources/           sérialisation des entités et médias
│   │   ├── Models/                   Project, Skill, Experience, ...
│   │   └── Support/Media.php         résolution des URL publiques (storage)
│   ├── config/                       cors.php, sanctum.php, session.php, filesystems.php
│   ├── database/migrations|seeders/  schéma + contenu de démonstration du profil
│   ├── lang/fr/validation.php        messages de validation en français
│   ├── routes/api.php                toutes les routes /api/v1
│   └── tests/                        tests PHPUnit (Feature + Unit)
└── frontend/                         React 19 + Vite 8 + Tailwind CSS v4
    ├── public/                       favicon.svg, robots.txt
    ├── scripts/generate-sitemap.mjs  génération de sitemap.xml (npm run seo:generate)
    ├── src/
    │   ├── app/                      providers, routeur lazy, RouteShell, ScrollToTop
    │   ├── components/               ui (shadcn/ui), shared, public, admin, feedback
    │   ├── features/                 requêtes + hooks TanStack Query par domaine
    │   ├── hooks/                    use-page-meta (SEO), use-page-title
    │   ├── layouts/                  PublicLayout, AdminLayout, navigations
    │   ├── lib/                      erreurs, format, structured-data (JSON-LD), constantes
    │   ├── pages/                    public/ (10 pages) et admin/ (9 pages + connexion)
    │   ├── services/                 client Axios centralisé + QueryClient
    │   └── types/                    types API et entités
    ├── index.html                    métadonnées par défaut (SEO, OG, favicon)
    └── vite.config.ts                alias @, code-splitting des dépendances
```

## Prérequis

| Outil | Version conseillée | Remarque |
| ----- | ------------------ | -------- |
| PHP | 8.2 ou supérieur | extensions `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `gd` ou `imagick` |
| Composer | 2.x | dépendances PHP |
| MySQL / MariaDB | MySQL 8 ou MariaDB 10.4+ | testé avec MariaDB 10.4 (XAMPP) |
| Node.js | 20+ (testé avec 26.7.0) | npm inclus |
| Navigateur | Chrome / Edge / Firefox récent | le site cible les navigateurs modernes |

En local sous Windows, XAMPP fournit Apache, MySQL et PHP ; aucun Apache n'est nécessaire pour
développer (Vite et `php artisan serve` suffisent), MySQL doit en revanche être démarré.

## Installation locale

### 1. Base de données

Créez la base (MySQL/MariaDB, encodage `utf8mb4`) :

```sql
CREATE DATABASE johnnygold_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. API Laravel

```bash
cd api
composer install
cp .env.example .env          # PowerShell : Copy-Item .env.example .env
php artisan key:generate
```

Adaptez si besoin `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` dans `.env`
(par défaut : `127.0.0.1:3306`, base `johnnygold_portfolio`, utilisateur `root` sans mot de passe
sous XAMPP), puis initialisez la base et les médias :

```bash
php artisan migrate --seed    # schéma + contenu de démonstration (profil, compétences, etc.)
php artisan storage:link      # lien public/storage -> storage/app/public
```

Le seed crée le profil, les paramètres du site et le contenu de démonstration (compétences,
expériences, formations, services). Aucun projet, message ni compte utilisateur n'est créé.

Créez ensuite le compte administrateur (obligatoire pour accéder au dashboard) :

```bash
php artisan admin:create
# ou : php artisan admin:create --name="Prénom Nom" --email="vous@exemple.com"
```

La commande demande le mot de passe (10 caractères minimum) avec confirmation. Relancée avec un
email existant, elle met à jour le nom, le mot de passe et le rôle `admin` du compte concerné.

Lancez l'API :

```bash
php artisan serve             # http://127.0.0.1:8000
```

### 3. Frontend React

```bash
cd frontend
npm install
cp .env.example .env.local    # PowerShell : Copy-Item .env.example .env.local
npm run dev                   # http://127.0.0.1:5173
```

`.env.local` contient par défaut `VITE_API_URL=http://127.0.0.1:8000/api/v1`.

> **Important** : ouvrez le site via `http://127.0.0.1:5173` (et non `http://localhost:5173`) et
> gardez l'API sur `http://127.0.0.1:8000` : les cookies de session Sanctum et le cookie CSRF
> sont ainsi partagés entre le frontend et l'API. Les deux hôtes figurent dans
> `SANCTUM_STATEFUL_DOMAINS` et `CORS_ALLOWED_ORIGINS` de l'API.

Adresses utiles :

- site public : `http://127.0.0.1:5173/` ;
- dashboard : `http://127.0.0.1:5173/admin` (redirige vers `/admin/connexion` si nécessaire) ;
- API : `http://127.0.0.1:8000/api/v1/portfolio` ;
- vérification de santé Laravel : `http://127.0.0.1:8000/up`.

## Variables d'environnement

### API (`api/.env`)

| Variable | Rôle | Valeur locale |
| -------- | ---- | ------------- |
| `APP_ENV` | environnement Laravel | `local` |
| `APP_DEBUG` | erreurs détaillées | `true` en local, `false` en production |
| `APP_URL` | URL publique de l'API (sert aussi aux URL `/storage/...`) | `http://127.0.0.1:8000` |
| `APP_LOCALE` | langue de validation | `fr` |
| `DB_CONNECTION` / `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | connexion MySQL | `mysql` / `127.0.0.1` / `3306` / `johnnygold_portfolio` / `root` / vide |
| `FRONTEND_URL` | URL du frontend (référence) | `http://127.0.0.1:5173` |
| `SANCTUM_STATEFUL_DOMAINS` | hôtes frontend autorisés à utiliser la session Sanctum (sans schéma, séparés par des virgules) | `localhost:5173,127.0.0.1:5173,localhost,127.0.0.1:8000` |
| `CORS_ALLOWED_ORIGINS` | origines autorisées (avec schéma, séparées par des virgules) | `http://127.0.0.1:5173,http://localhost:5173` |
| `SESSION_DRIVER` | stockage des sessions | `database` |
| `SESSION_DOMAIN` | domaine du cookie de session | `null` |
| `SESSION_SECURE_COOKIE` | cookie `Secure` (HTTPS) | absent en local, `true` en production |
| `CACHE_STORE` / `QUEUE_CONNECTION` | cache et files | `database` |
| `FILESYSTEM_DISK` | disque des médias | `public` |
| `BCRYPT_ROUNDS` | coût de hachage | `12` |
| `MAIL_*` | envoi d'e-mails (non utilisé par le formulaire de contact actuel) | `MAIL_MAILER=log` |

`config/cors.php` lit `CORS_ALLOWED_ORIGINS` et autorise les credentials (`supports_credentials`).
Les routes publiques et d'administration sont détaillées dans `api/README.md`.

### Frontend (`frontend/.env.local`)

| Variable | Rôle | Exemple |
| -------- | ---- | ------- |
| `VITE_API_URL` | URL de base de l'API, sans slash final | `http://127.0.0.1:8000/api/v1` |

Aucun secret ne doit être placé dans une variable `VITE_*` : ces valeurs sont intégrées au bundle
client. Seule `VITE_API_URL` est nécessaire.

## Commandes et vérifications

### API

```bash
cd api
php artisan test              # 49 tests PHPUnit (SQLite en mémoire, voir phpunit.xml)
vendor/bin/pint --test        # style de code PHP (Laravel Pint)
```

Autres commandes utiles : `php artisan migrate:fresh --seed` (réinitialise la base locale),
`php artisan optimize` / `php artisan optimize:clear`, `php artisan admin:create`.

### Frontend

```bash
cd frontend
npm run build                 # vérification TypeScript (tsc -b) + build Vite dans dist/
npm run lint                  # ESLint
npx tsc -b                    # vérification TypeScript seule
npm run dev                   # serveur de développement
npm run preview               # prévisualisation du build
npm run seo:generate          # génère public/sitemap.xml (voir ci-dessous)
```

Le frontend n'embarque pas de suite de tests unitaires ; il a été validé en Phase 6 par une
recette navigateur automatisée sur Chrome réel :

- **560 vérifications** sur le site public : métadonnées SEO par route (titre, description,
  canonical, Open Graph, Twitter, JSON-LD `Person` + `ProfessionalService` sur l'accueil et
  `CreativeWork` sur une fiche projet), `noindex, nofollow` sur la 404, le projet introuvable et
  les erreurs, absence de débordement horizontal à **360, 390, 768 et 1280 px**, hiérarchie de
  titres, textes alternatifs, noms accessibles des contrôles, contraste texte AA en clair et en
  sombre, navigation clavier (lien d'évitement, focus visible, focus sur `main`), menu mobile
  (ouverture, Échap, fermeture à la navigation, retour du focus), formulaire de contact (labels,
  erreurs françaises reliées aux champs, focus sur le premier champ invalide, succès réel via
  l'API, honeypot), bascule de thème persistante et `prefers-reduced-motion` ;
- **430 vérifications** sur le dashboard admin : accès protégé, connexion (validation, mauvais
  identifiants, succès), déconnexion, 9 routes × 4 largeurs (360, 390, 768, 1280 px), sidebar
  mobile (ouverture, navigation avec fermeture automatique, Échap), dialogues accessibles
  (`aria-modal`, titres/descriptions, piège de focus, Échap et retour du focus sur le
  déclencheur), contraste en thème clair et sombre, absence de débordement ;
- **état d'erreur** : API injoignable → message lisible, bouton « Réessayer » fonctionnel, puis
  rechargement des données.

### Génération du sitemap et de `robots.txt`

Le script `frontend/scripts/generate-sitemap.mjs` interroge les projets publiés via l'API et écrit
`frontend/public/sitemap.xml` (routes publiques statiques + fiches projets). Il complète aussi
`frontend/public/robots.txt` avec la ligne `Sitemap:`.

```bash
cd frontend
# Bash
SITE_URL="https://www.exemple.com" VITE_API_URL="https://api.exemple.com/api/v1" npm run seo:generate

# PowerShell
$env:SITE_URL="https://www.exemple.com"; $env:VITE_API_URL="https://api.exemple.com/api/v1"; npm run seo:generate
```

- `SITE_URL` (obligatoire) : URL publique du frontend, sans slash final.
- `VITE_API_URL` : URL de l'API (défaut `http://127.0.0.1:8000/api/v1`).
- `SITEMAP_OUTPUT` : chemin alternatif pour un test ; dans ce cas `robots.txt` n'est pas modifié.
- Le fichier `public/sitemap.xml` n'est pas versionné : il est généré au déploiement avec l'URL de
  production. Ne lancez pas le script sans `SITE_URL` de production (ou `SITEMAP_OUTPUT`) pour ne
  pas écrire d'URL locale dans `robots.txt`.

## Routes principales

### Site public

| Route | Page |
| ----- | ---- |
| `/` | Accueil (profil, aperçu des sections) |
| `/a-propos` | À propos (parcours, bio, localisation) |
| `/competences` | Compétences par catégorie |
| `/experiences` | Expériences professionnelles |
| `/formations` | Formations et certifications |
| `/projets` | Liste des projets publiés (filtres catégorie / technologie / recherche) |
| `/projets/:slug` | Fiche projet (galerie, technologies, liens) |
| `/services` | Services et modalités de collaboration |
| `/contact` | Formulaire de contact |

Toute autre URL affiche une page 404 en `noindex, nofollow`.

### Administration (`/admin`)

| Route | Page |
| ----- | ---- |
| `/admin/connexion` | Connexion administrateur (hors layout admin) |
| `/admin` | Tableau de bord (statistiques, derniers messages, derniers projets) |
| `/admin/profil` | Profil public (identité, contacts, réseaux, bio, avatar, CV) |
| `/admin/projets` | Projets (CRUD, publication, mise en avant, images, aperçu, technologies) |
| `/admin/competences` | Compétences (groupes, ordre, activation) |
| `/admin/experiences` | Expériences professionnelles |
| `/admin/formations` | Formations et certifications |
| `/admin/services` | Services et modalités de collaboration |
| `/admin/messages` | Messages de contact (lecture, non lu, archivage, suppression) |
| `/admin/parametres` | Paramètres du site (nom, SEO global, logo, favicon, sections, pied de page) |

Toutes les routes `/admin/*` sont protégées par session Sanctum + rôle `admin`, marquées
`noindex, nofollow` à l'exécution et exclues par `robots.txt` (`Disallow: /admin`).

### API (`/api/v1`)

- **Public** : `GET /portfolio`, `GET /profile`, `GET /projects` (filtres `category`, `technology`,
  `featured`, `search`, pagination `per_page` ≤ 50 / `page`), `GET /projects/{slug}`,
  `GET /skills`, `GET /experiences`, `GET /educations`, `GET /services`,
  `POST /contact` (limité à 5 requêtes/minute).
- **Authentification** : `POST /login` (throttle dédié), `GET /user`, `POST /logout`
  (préalable : `GET /sanctum/csrf-cookie`).
- **Administration** (`auth:sanctum` + `can:access-admin`) : `/admin/dashboard`, `/admin/profile`,
  CRUD `/admin/projects` (+ `/images`, `/publish`, `/feature`), `/admin/skills`,
  `/admin/experiences`, `/admin/educations`, `/admin/services`, `/admin/technologies`,
  `/admin/messages` (+ `/read`, `/archive`), `/admin/settings`.

Les réponses suivent l'enveloppe `{ "data": ..., "message": ... }` ; les erreurs de validation
renvoient `422` avec `message` et `errors` en français.

## SEO, accessibilité et performances

### SEO

- `usePageMeta` met à jour à chaque navigation : `<title>`, `meta[name=description]`,
  `robots`, `link[rel=canonical]`, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`,
  `og:site_name`, `og:locale`, `og:image`) et Twitter (`twitter:card`, `twitter:title`,
  `twitter:description`, `twitter:image`). Les métadonnées absentes sont retirées pour ne pas
  conserver celles de la page précédente.
- Données structurées JSON-LD (`frontend/src/lib/structured-data.ts`) construites uniquement depuis
  les données réelles de l'API : `Person` + `ProfessionalService` sur l'accueil (`@graph`),
  `CreativeWork` sur chaque fiche projet.
- `useNoindex` force `noindex, nofollow` et retire canonical, `og:url` et JSON-LD sur
  `/admin/connexion`, le dashboard, les pages 404 et l'écran d'erreur de route ; au retour sur le
  public, les balises sont rétablies.
- `index.html` fournit les métadonnées par défaut (titre, description, OG/Twitter, favicon,
  `noscript` avec l'email public réel) pour les robots qui n'exécutent pas JavaScript.
- Le favicon de l'onglet est synchronisé avec le réglage « favicon » des paramètres du site via
  `FaviconSync` (repli sur `/favicon.svg` si aucun favicon n'est défini).
- `robots.txt` interdit `/admin` et `/admin/` ; `sitemap.xml` est généré par `npm run seo:generate`.

### Accessibilité

- HTML sémantique (`header`, `nav`, `main`, `footer`, `section`, `article`), un seul `h1` visible
  par page et hiérarchie de titres respectée (`sr-only` pour les titres de section techniques).
- Lien d'évitement « Aller au contenu » vers `#contenu`, focus visible sur tous les éléments
  interactifs, focus déplacé sur `main` au changement de route (hors ancres), `aria-live` sur les
  chargements.
- Formulaires avec labels reliés, erreurs françaises reliées par `aria-describedby`,
  `aria-invalid` et focus sur le premier champ invalide ; honeypot masqué et non focalisable.
- Dialogues Radix avec titres/descriptions, `aria-modal="true"`, piège de focus, fermeture par
  Échap et **retour du focus sur l'élément déclencheur** (géré dans `dialog.tsx`,
  `alert-dialog.tsx` et `sheet.tsx` même sans `DialogTrigger`).
- Contrastes des textes et badges vérifiés AA en thème clair et sombre (tokens `--success`,
  `--warning`, `--destructive` ajustés) ; animations neutralisées avec `prefers-reduced-motion` ;
  thème clair/sombre persistant.

### Performances

- Chargement paresseux de toutes les pages (`React.lazy` + `<Suspense>` au niveau des routes et des
  layouts) et découpage stable des dépendances par Vite/Rolldown (`react-vendor`, `radix-ui`,
  `forms`, `vendor`) pour un meilleur cache navigateur ; plus gros morceau ≈ 310 kB (≈ 98 kB gzip).
- Images non critiques en `loading="lazy" decoding="async"`, images de couverture des cartes
  incluses ; dimensions/aperçus gérés côté CSS (`aspect-video`, conteneurs bornés).
- Police Inter auto-hébergée via `@fontsource-variable/inter` (aucune requête vers Google Fonts).
- Cache TanStack Query par domaine, invalidation ciblée côté admin ; états `loading`, `empty`,
  `error` et « success » explicites sur toutes les vues.

## Déploiement en production

### Architecture recommandée

- `https://www.exemple.com` : frontend statique (`frontend/dist/` servi par Nginx, Apache, ou un
  hébergeur statique type Netlify/Vercel/Cloudflare Pages).
- `https://api.exemple.com` : API Laravel (`api/public/` comme racine web, PHP-FPM 8.2+).
- Les deux hôtes doivent partager le même domaine parent (`exemple.com`) pour que les cookies de
  session (`SameSite=Lax`) et les requêtes XHR `credentials` fonctionnent de manière fiable.
  Une variante mono-domaine (frontend servi par le même serveur, API montée sous `/api` et
  `/sanctum`) est également possible à condition d'adapter `VITE_API_URL`, `APP_URL` et les
  origines.

### 1. Déployer l'API Laravel

Sur le serveur (PHP 8.2+, Composer, accès MySQL) :

```bash
cd /var/www/portfolio-api
composer install --no-dev --optimize-autoloader
cp .env.example .env
# Éditer .env (voir variables ci-dessous)
php artisan key:generate --force
php artisan migrate --force
php artisan storage:link
php artisan optimize
php artisan admin:create
```

Variables `.env` indispensables en production :

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...                       # générée par key:generate --force (ne pas versionner)
APP_URL=https://api.exemple.com
APP_LOCALE=fr
APP_FALLBACK_LOCALE=en

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=johnnygold_portfolio
DB_USERNAME=...
DB_PASSWORD=...

FRONTEND_URL=https://www.exemple.com
SANCTUM_STATEFUL_DOMAINS=www.exemple.com
CORS_ALLOWED_ORIGINS=https://www.exemple.com

SESSION_DRIVER=database
SESSION_DOMAIN=.exemple.com
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=public

MAIL_MAILER=log
```

Points d'attention :

- **HTTPS obligatoire** : le cookie de session doit être `Secure`, et le cookie CSRF Sanctum est
  émis par `GET https://api.exemple.com/sanctum/csrf-cookie`.
- **`SANCTUM_STATEFUL_DOMAINS`** ne contient que des hôtes (éventuellement `hôte:port`), sans
  `https://` ; **`CORS_ALLOWED_ORIGINS`** contient des origines complètes avec schéma.
- **`APP_URL`** doit être l'URL HTTPS publique de l'API : elle sert de base aux URL des médias
  (`/storage/...`) renvoyées par l'API. Le dossier `public/storage` créé par `storage:link` doit
  être servi par le serveur web.
- **Permissions** : `storage/` et `bootstrap/cache/` doivent être accessibles en écriture par
  l'utilisateur PHP-FPM (`www-data`, `chown -R www-data:www-data storage bootstrap/cache`).
- **Racine web** : pointer sur `api/public` (jamais sur la racine `api/`), rediriger HTTP vers
  HTTPS.
- **Proxy inverse / terminaison TLS** : si l'application est derrière un reverse proxy, déclarer
  les proxies de confiance dans `bootstrap/app.php` (`$middleware->trustProxies(...)`) pour que
  Laravel détecte correctement le schéma HTTPS et les cookies sécurisés.
- **Cron Laravel** (optionnel aujourd'hui) : `* * * * * cd /var/www/portfolio-api && php artisan
  schedule:run >> /dev/null 2>&1` si vous ajoutez des tâches planifiées ; aucun worker de file
  n'est requis pour les fonctionnalités actuelles.
- **En-tête `X-Robots-Tag`** (défense en profondeur) : ajoutez sur le serveur web de l'API et du
  frontend `X-Robots-Tag: noindex, nofollow` pour `/admin` et `/api/admin/*`, en plus du
  `robots.txt` et de la balise `noindex` côté client.
- **Médias** : les uploads (avatar, CV, logo, favicon, images de projets et galeries) sont stockés
  dans `storage/app/public` ; pensez à les inclure dans les sauvegardes avec la base de données.
- **Contact** : le formulaire est limité à 5 envois par minute et par IP (`throttle:5,1`) et
  enregistre les messages en base (consultables dans `/admin/messages`). Aucun e-mail n'est envoyé
  par l'API actuelle : configurez `MAIL_*` et ajoutez une notification si nécessaire.

Exemple Nginx pour l'API :

```nginx
server {
    listen 443 ssl http2;
    server_name api.exemple.com;
    root /var/www/portfolio-api/public;

    index index.php;
    client_max_body_size 10M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### 2. Construire et déployer le frontend

Le build fige `VITE_API_URL` : chaque environnement (préproduction, production) nécessite son
propre build.

```bash
cd frontend
npm ci
SITE_URL="https://www.exemple.com" \
VITE_API_URL="https://api.exemple.com/api/v1" \
npm run seo:generate
npm run build
```

En PowerShell :

```powershell
cd frontend
npm ci
$env:SITE_URL = "https://www.exemple.com"
$env:VITE_API_URL = "https://api.exemple.com/api/v1"
npm run seo:generate
npm run build
```

Ordre important : `seo:generate` écrit `public/sitemap.xml` et met à jour `public/robots.txt`
(ligne `Sitemap: https://www.exemple.com/sitemap.xml`), puis `npm run build` copie ces fichiers
dans `dist/`. Relancez `seo:generate` puis `npm run build` (ou remplacez uniquement
`sitemap.xml`) après chaque publication de projet pour actualiser le sitemap.

Publiez le contenu de `frontend/dist/` sur votre hébergement statique avec **repli SPA** (toute
URL inconnue renvoie `index.html`) et les en-têtes suivants :

- `index.html`, `robots.txt`, `sitemap.xml` : cache court ou revalidation
  (`Cache-Control: no-cache`).
- fichiers de `assets/` (noms avec empreinte) : cache long immuable
  (`Cache-Control: public, max-age=31536000, immutable`).
- `/admin` et `/admin/*` : `X-Robots-Tag: noindex, nofollow` en plus de la balise `robots`
  injectée par l'application.
- HTTPS obligatoire (HSTS recommandé).

Exemple Nginx pour le frontend :

```nginx
server {
    listen 443 ssl http2;
    server_name www.exemple.com;
    root /var/www/portfolio-frontend/dist;
    index index.html;

    location /admin {
        add_header X-Robots-Tag "noindex, nofollow" always;
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Pour Apache, activez `mod_rewrite` et `mod_headers` puis ajoutez dans `dist/.htaccess` :

```apache
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]

<If "%{REQUEST_URI} =~ m#^/admin#">
    Header always set X-Robots-Tag "noindex, nofollow"
</If>
```

### 3. Checklist après mise en production

1. `https://api.exemple.com/up` répond `200` et `APP_DEBUG=false` masque les traces d'erreur.
2. `https://www.exemple.com/` s'affiche avec les données réelles ; les médias
   (`/storage/...`) se chargent.
3. `https://www.exemple.com/robots.txt` contient `Disallow: /admin` et
   `Sitemap: https://www.exemple.com/sitemap.xml`.
4. `https://www.exemple.com/sitemap.xml` liste les pages publiques et les fiches projets publiées.
5. Le titre, la description, le canonical, les balises Open Graph et le JSON-LD changent selon la
   page (accueil, fiche projet, contact).
6. `/admin` redirige vers `/admin/connexion`, la connexion avec le compte créé par
   `admin:create` fonctionne, l'onglet réseau ne montre aucune erreur CORS/419/401 inattendue.
7. Un envoi du formulaire de contact apparaît dans `/admin/messages` (et les erreurs de validation
   s'affichent en français).
8. Le dashboard n'est pas indexable (`meta[name=robots]` = `noindex, nofollow`, absence de
   canonical/JSON-LD) et `robots.txt` interdit `/admin`.
9. Testez sur mobile (≥ 360 px) et sur desktop, en thème clair et sombre, ainsi que la navigation
   clavier du menu et des dialogues.

### Mise à jour applicative

- **API** : déployer le code, `composer install --no-dev --optimize-autoloader`,
  `php artisan migrate --force`, `php artisan optimize` (et redémarrer PHP-FPM/OPcache si activé).
- **Frontend** : refaire `npm ci`, `npm run seo:generate` puis `npm run build` avec les variables
  de production, et publier le nouveau `dist/`.

## Notes et limites connues

- Aucun compte n'est créé par défaut et il n'existe pas d'inscription publique : seul
  `php artisan admin:create` crée ou met à jour un administrateur.
- Le formulaire de contact enregistre les messages en base mais n'envoie pas d'e-mail.
- Les métadonnées SEO par page, le canonical, les balises Open Graph et le JSON-LD sont injectés
  côté client (application SPA) : les robots qui n'exécutent pas JavaScript ne voient que les
  métadonnées par défaut de `index.html`. Le sitemap, `robots.txt` et la balise `noscript`
  atténuent cette limite ; une pré-génération/SSR pourra être envisagée si le référencement des
  fiches projets sans exécution JavaScript devient un enjeu.
- Les mentions « Disponible pour projets freelance » et les modalités de collaboration proviennent
  des données du profil et des paramètres du site (modifiables dans `/admin`).
- Le code de `api/` sert aussi la vue de bienvenue Laravel sur `/` ; seules les routes `/api/v1`,
  `/sanctum/csrf-cookie` et `/up` sont utilisées par le portfolio.
