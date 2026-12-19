# Déployer le portfolio sur un serveur classique (VPS / dédié)

Ce guide couvre un déploiement de production sur un serveur classique avec **Nginx** ou
**Apache** (PHP-FPM 8.2+), MySQL/MariaDB et un accès SSH. Pour un hébergement mutualisé
**cPanel**, suivez plutôt [DEPLOIEMENT_CPANEL.md](./DEPLOIEMENT_CPANEL.md).

## Architecture recommandée

- `https://www.exemple.com` : frontend statique (`frontend/dist/` servi par Nginx, Apache ou un
  hébergeur statique type Netlify, Vercel ou Cloudflare Pages).
- `https://api.exemple.com` : API Laravel (`api/public/` comme racine web, PHP-FPM 8.2+).

Les deux hôtes doivent partager le même domaine parent (`exemple.com`) pour que les cookies de
session (`SameSite=Lax`) et les requêtes XHR `credentials` de Sanctum fonctionnent de manière
fiable. Une variante mono-domaine (frontend et API sur le même hôte, API montée sous `/api` et
`/sanctum`) est possible à condition d'adapter `VITE_API_URL`, `APP_URL` et les origines.

## 1. Déployer l'API Laravel

Sur le serveur (PHP 8.2+, extensions `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `gd` ou
`imagick`, Composer, accès MySQL) :

```bash
cd /var/www/portfolio-api
composer install --no-dev --optimize-autoloader
cp .env.example .env
# Éditer .env (voir variables ci-dessous)
php artisan key:generate --force
php artisan migrate --force --seed   # --seed uniquement au premier déploiement
php artisan storage:link
php artisan optimize
php artisan admin:create             # crée le compte administrateur (aucun compte par défaut)
```

> `--seed` initialise le profil, les paramètres du site et le contenu de démonstration
> (compétences, expériences, formations, services). Ne relancez pas les seeders ensuite : ils
> réécrivent ces contenus. Lors des mises à jour, utilisez seulement `php artisan migrate --force`.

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
  `https://` ; **`CORS_ALLOWED_ORIGINS`** contient des origines complètes avec schéma. Ajoutez-y
  aussi le domaine sans `www` si les deux variantes sont servies (`exemple.com,www.exemple.com`).
- **`APP_URL`** doit être l'URL HTTPS publique de l'API : elle sert de base aux URL des médias
  (`/storage/...`) renvoyées par l'API. Le dossier `public/storage` créé par `storage:link` doit
  être servi par le serveur web.
- **Permissions** : `storage/` et `bootstrap/cache/` doivent être accessibles en écriture par
  l'utilisateur PHP-FPM (`chown -R www-data:www-data storage bootstrap/cache`).
- **Racine web** : pointer sur `api/public` (jamais sur la racine `api/`), rediriger HTTP vers
  HTTPS.
- **Proxy inverse / terminaison TLS** : si l'application est derrière un reverse proxy ou
  Cloudflare, déclarez les proxies de confiance dans `api/bootstrap/app.php`
  (`$middleware->trustProxies(at: [...])`) pour que Laravel détecte correctement le schéma HTTPS
  et les cookies sécurisés.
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

### Exemple Nginx pour l'API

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

    location ^~ /admin {
        add_header X-Robots-Tag "noindex, nofollow" always;
        try_files $uri /index.php?$query_string;
    }
}
```

## 2. Construire et déployer le frontend

Le build fige `VITE_API_URL` : chaque environnement (préproduction, production) nécessite son
propre build.

```bash
cd frontend
npm ci

# Bash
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

Ordre important : `seo:generate` interroge l'API de production (`GET /projects`) et écrit
`public/sitemap.xml` et la ligne `Sitemap: https://www.exemple.com/sitemap.xml` dans
`public/robots.txt`, puis `npm run build` copie ces fichiers dans `dist/`. Déployez donc l'API
avant de lancer `seo:generate`. Relancez `seo:generate` puis `npm run build` (ou remplacez
uniquement `sitemap.xml`) après chaque publication de projet pour actualiser le sitemap.

`public/robots.txt` étant suivi par Git, `seo:generate` le modifie localement avec l'URL de
production : ne committez pas cette modification (restaurez-le avec
`git checkout -- frontend/public/robots.txt` après le build si besoin).

Publiez le contenu de `frontend/dist/` sur votre hébergement statique avec **repli SPA** (toute
URL inconnue renvoie `index.html`) et les en-têtes suivants :

- `index.html`, `robots.txt`, `sitemap.xml` : cache court ou revalidation
  (`Cache-Control: no-cache`).
- fichiers de `assets/` (noms avec empreinte) : cache long immuable
  (`Cache-Control: public, max-age=31536000, immutable`).
- `/admin` et `/admin/*` : `X-Robots-Tag: noindex, nofollow` en plus de la balise `robots`
  injectée par l'application.
- HTTPS obligatoire (HSTS recommandé).

### Exemple Nginx pour le frontend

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

### Exemple Apache pour le frontend

Activez `mod_rewrite` et `mod_headers`, puis ajoutez dans `dist/.htaccess` :

```apache
Options -MultiViews
RewriteEngine On

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]

<If "%{REQUEST_URI} =~ m#^/admin(/|$)#">
    Header always set X-Robots-Tag "noindex, nofollow"
</If>
```

## 3. Checklist après mise en production

1. `https://api.exemple.com/up` répond `200` et `APP_DEBUG=false` masque les traces d'erreur.
2. `https://www.exemple.com/` s'affiche avec les données réelles ; les médias (`/storage/...`)
   se chargent.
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

## 4. Mise à jour applicative

- **API** : déployer le code, `composer install --no-dev --optimize-autoloader`,
  `php artisan migrate --force`, `php artisan optimize` (et redémarrer PHP-FPM/OPcache si activé).
- **Frontend** : refaire `npm ci`, `npm run seo:generate` puis `npm run build` avec les variables
  de production, et publier le nouveau `dist/`.
