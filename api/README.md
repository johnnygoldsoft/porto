# Portfolio JohnnyGoldSoft — API

API REST **Laravel 12** (PHP 8.2+) du portfolio et de son dashboard d'administration.
Authentification SPA par cookies de session **Laravel Sanctum** + CSRF, contenu et médias
stockés en MySQL et sur le disque `public`.

## Installation locale

```bash
composer install
cp .env.example .env          # PowerShell : Copy-Item .env.example .env
php artisan key:generate
```

Créez la base `johnnygold_portfolio` (`utf8mb4`), vérifiez les identifiants MySQL dans `.env`,
puis :

```bash
php artisan migrate --seed    # schéma + contenu de démonstration (profil, compétences, etc.)
php artisan storage:link      # lien public/storage -> storage/app/public
php artisan admin:create      # crée le compte administrateur (aucun compte par défaut)
php artisan serve             # http://127.0.0.1:8000
```

Le seed crée le profil, les paramètres du site et les contenus de démonstration (compétences,
expériences, formations, services) mais aucun projet, message ni utilisateur.

### Compte administrateur

```bash
php artisan admin:create
php artisan admin:create --name="Prénom Nom" --email="vous@exemple.com"
```

La commande demande le mot de passe (10 caractères minimum) avec confirmation. Si un compte
existe déjà avec cet email, son nom, son mot de passe et son rôle `admin` sont mis à jour.

## Variables d'environnement

Voir `.env.example` pour la liste complète. Variables clés :

| Variable | Rôle | Local |
| -------- | ---- | ----- |
| `APP_ENV` / `APP_DEBUG` | mode Laravel | `local` / `true` |
| `APP_URL` | URL publique de l'API (base des URL `/storage/...`) | `http://127.0.0.1:8000` |
| `APP_LOCALE` / `APP_FALLBACK_LOCALE` | langue de validation / repli | `fr` / `en` |
| `DB_*` | connexion MySQL | `johnnygold_portfolio` sur `127.0.0.1:3306` |
| `FRONTEND_URL` | URL du frontend | `http://127.0.0.1:5173` |
| `SANCTUM_STATEFUL_DOMAINS` | hôtes frontend autorisés (sans schéma) | `localhost:5173,127.0.0.1:5173,localhost,127.0.0.1:8000` |
| `CORS_ALLOWED_ORIGINS` | origines CORS avec schéma | `http://127.0.0.1:5173,http://localhost:5173` |
| `SESSION_DRIVER` | sessions | `database` |
| `SESSION_DOMAIN` / `SESSION_SECURE_COOKIE` | cookie de session | `null` en local, `.exemple.com` + `true` en production |
| `CACHE_STORE` / `QUEUE_CONNECTION` | cache et files | `database` |
| `FILESYSTEM_DISK` | disque des médias | `public` |
| `MAIL_*` | e-mails (non utilisés par le formulaire de contact actuel) | `MAIL_MAILER=log` |

`config/cors.php` lit `CORS_ALLOWED_ORIGINS` et autorise les credentials. Les cookies de session
et le cookie CSRF Sanctum (`GET /sanctum/csrf-cookie`) nécessitent que le frontend soit servi
depuis un hôte listé dans `SANCTUM_STATEFUL_DOMAINS` et que les requêtes XHR envoient les
credentials (`withCredentials`).

## Routes API (`/api/v1`)

### Public

| Méthode | Route | Description |
| ------- | ----- | ----------- |
| `GET` | `/portfolio` | Agrégat complet du portfolio (profil, réglages, sections, contenus, projets) |
| `GET` | `/profile` | Profil public |
| `GET` | `/projects` | Projets publiés paginés — filtres `category`, `technology`, `featured`, `search` ; `per_page` (1–50), `page` |
| `GET` | `/projects/{slug}` | Détail d'un projet publié (galerie, technologies) — `404` si absent ou non publié |
| `GET` | `/skills` | Compétences groupées par catégorie |
| `GET` | `/experiences` | Expériences professionnelles |
| `GET` | `/educations` | Formations et certifications |
| `GET` | `/services` | Services |
| `POST` | `/contact` | Formulaire de contact (honeypot `website`, validation, throttle 5/min par IP) |

### Authentification SPA

| Méthode | Route | Description |
| ------- | ----- | ----------- |
| `GET` | `/sanctum/csrf-cookie` | Émet les cookies de session et `XSRF-TOKEN` |
| `POST` | `/login` | Connexion (email + mot de passe, throttle dédié) |
| `GET` | `/user` | Administrateur connecté (`401` si aucune session) |
| `POST` | `/logout` | Déconnexion et invalidation de la session |

### Administration (`auth:sanctum` + `can:access-admin`)

Toutes les routes ci-dessous sont préfixées par `/api/v1/admin` :

- `GET /dashboard` : indicateurs (projets, messages, compétences, expériences, formations,
  services) et derniers messages / projets ;
- `GET /profile`, `PUT /profile` : lecture et mise à jour du profil (identité, contacts, bio,
  médias) ;
- `GET /projects`, `POST /projects`, `GET /projects/{project}`, `PUT /projects/{project}`,
  `DELETE /projects/{project}` : CRUD des projets (multipart avec `_method=put` pour la mise à
  jour des médias) ; `PATCH /projects/{project}/publish`, `PATCH /projects/{project}/feature` ;
  `POST /projects/{project}/images`, `DELETE /projects/{project}/images/{image}` ;
- `apiResource` : `/skills`, `/experiences`, `/educations`, `/services` ;
- `GET /technologies` : liste des technologies (synchronisation des projets) ;
- `GET /messages`, `GET /messages/{message}`, `PATCH /messages/{message}/read`,
  `PATCH /messages/{message}/archive`, `DELETE /messages/{message}` ;
- `GET /settings`, `PUT /settings` : paramètres du site (nom, SEO global, logo, favicon, sections
  activées, pied de page, modalités de collaboration).

### Format des réponses

Succès : `{ "data": ..., "message": "..." }`.
Erreurs de validation (`422`) : `{ "message": "...", "errors": { "champ": ["..."] } }` avec des
messages en français (`lang/fr/validation.php`, `APP_LOCALE=fr`).
Ressource introuvable : `404` `{ "data": null, "message": "Ressource introuvable." }`.
Limite de débit : `429` `{ "data": null, "message": "Trop de tentatives. Veuillez réessayer..." }`.

## Tests et qualité

```bash
php artisan test            # 49 tests PHPUnit (base SQLite en mémoire, cf. phpunit.xml)
vendor/bin/pint --test      # vérification du style (Laravel Pint)
vendor/bin/pint             # correction automatique
```

Couverture fonctionnelle : API publique (portfolio, projets, contenus, contact, honeypot,
throttle), authentification et contrôle d'accès admin, CRUD et médias d'administration,
paramètres du site, commande `admin:create`.

## Médias

Les fichiers uploadés sont stockés dans `storage/app/public` (dossiers `avatars`, `cv`,
`projects`, `settings`, etc.) et exposés via le lien `public/storage` créé par
`php artisan storage:link`. Leur URL publique est résolue par `App\Support\Media` à partir de
`APP_URL`.

## Déploiement

La procédure complète de production (variables `.env`, `composer install --no-dev`, migrations,
`storage:link`, `optimize`, permissions, HTTPS/cookies, CORS/Sanctum, checklist) est décrite dans :

- [`DEPLOIEMENT_SERVEUR.md`](../DEPLOIEMENT_SERVEUR.md) pour un VPS / serveur dédié (Nginx, Apache) ;
- [`DEPLOIEMENT_CPANEL.md`](../DEPLOIEMENT_CPANEL.md) pour un hébergement mutualisé cPanel.
