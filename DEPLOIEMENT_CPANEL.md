# Déployer le portfolio sur un hébergement cPanel

Guide complet pour installer et mettre à jour le portfolio (API Laravel + frontend React) sur un
hébergement mutualisé **cPanel** avec Apache ou LiteSpeed, PHP 8.2+, MySQL/MariaDB et SSL
AutoSSL. Aucun Node.js n'est nécessaire sur le serveur en production : le frontend est compilé
sur votre machine puis envoyé en fichiers statiques.

Pour un VPS ou un serveur dédié avec accès root/SSH complet, voir
[DEPLOIEMENT_SERVEUR.md](./DEPLOIEMENT_SERVEUR.md).

## 1. Architecture et arborescence cPanel

Le portfolio se déploie sur **deux sous-domaines du même domaine parent** :

| URL publique | Contenu | Dossier sur le serveur (exemple) |
| ------------ | ------- | -------------------------------- |
| `https://www.exemple.com` | Frontend statique (`frontend/dist/`) | `/home/cpaneluser/public_html/` |
| `https://api.exemple.com` | API Laravel (`api/`) | `/home/cpaneluser/portfolio-api/` |

Le document root du sous-domaine API pointe sur `portfolio-api/public` :

```text
/home/cpaneluser/
├── public_html/                       # document root de www.exemple.com (frontend)
│   ├── index.html
│   ├── .htaccess
│   ├── assets/
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
└── portfolio-api/                     # code API Laravel, HORS de public_html
    ├── .env                           # jamais accessible par le web
    ├── app/  bootstrap/  config/  database/  routes/  ...
    ├── public/                        # document root de api.exemple.com
    │   ├── index.php
    │   ├── .htaccess
    │   └── storage -> ../storage/app/public
    ├── storage/                       # logs + médias uploadés
    └── vendor/
```

Points essentiels :

- Le code API et son `.env` sont **en dehors de `public_html`** : seuls les fichiers de
  `portfolio-api/public` sont exposés.
- `public_html` ne contient que le contenu de `frontend/dist/` : ne déposez jamais dans
  `public_html` le code source React, `node_modules`, ou un `.env`.
- Les deux hôtes partagent le domaine parent `exemple.com`, ce qui permet au cookie de session
  (`SESSION_DOMAIN=.exemple.com`) et au cookie CSRF Sanctum de fonctionner entre
  `www.exemple.com` et `api.exemple.com`.
- Si votre site principal est un domaine secondaire/addon ou un sous-domaine, adaptez
  `exemple.com` et les chemins : la logique reste la même.

> **Important** : le frontend et l'API doivent être sur le même domaine parent. Sur un
> hébergement gratuit où le frontend et l'API seraient sur deux domaines différents, les cookies
> de session Sanctum ne pourront pas être partagés et l'administration ne fonctionnera pas.

## 2. Prérequis cPanel

### Version de PHP et extensions

Dans **cPanel → MultiPHP Manager**, sélectionnez **PHP 8.2 ou supérieur** pour le domaine
principal et pour le sous-domaine `api.exemple.com`.

Dans **Select PHP Version** (ou **MultiPHP INI Editor**), vérifiez que les extensions suivantes
sont actives : `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `ctype`, `curl`, `dom`, `tokenizer`,
`xml`, `zip`, et `gd` ou `imagick` (traitement d'images). Vérifiez aussi `symlink` n'est pas
désactivé via `disable_functions` (sinon voir la section
[Stockage des médias](#stockage-des-médias)).

### Limites PHP

L'API accepte des images jusqu'à **4 Mo** (avatar, couverture, galerie) et des documents jusqu'à
**5 Mo** (CV, justificatifs de formation). Réglez dans **MultiPHP INI Editor** pour le domaine
`api.exemple.com` :

| Directive | Valeur conseillée |
| --------- | ----------------- |
| `upload_max_filesize` | `12M` |
| `post_max_size` | `16M` |
| `memory_limit` | `256M` |
| `max_execution_time` | `120` |
| `max_input_time` | `120` |
| `max_file_uploads` | `20` |

Activez **OPcache** si l'option est disponible.

### Accès SSH ou Terminal

Les commandes `composer`, `php artisan` et `admin:create` se lancent via **SSH** ou l'outil
**Terminal** de cPanel. Si votre hébergement ne propose ni l'un ni l'autre, voir la section
[Variante sans SSH ni Terminal](#variante-sans-ssh-ni-terminal).

## 3. Créer les sous-domaines et activer HTTPS

1. Dans **cPanel → Domaines** (ou **Sous-domaines**), créez `api.exemple.com`.
2. Pour son **Document Root**, indiquez un dossier dédié à l'API, par exemple
   `/home/cpaneluser/portfolio-api/public` (le dossier peut être créé à l'étape suivante ; cPanel
   accepte généralement un chemin dans `/home/cpaneluser`).  
   Si l'interface refuse un chemin hors de `public_html`, voir
   [Document root API refusé par cPanel](#document-root-api-refusé-par-cpanel).
3. Vérifiez que `www.exemple.com` (ou `exemple.com`) pointe bien sur `/home/cpaneluser/public_html`.
4. Dans **cPanel → SSL/TLS Status**, lancez **AutoSSL** pour `exemple.com`,
   `www.exemple.com` et `api.exemple.com`, puis attendez que les certificats soient actifs.
5. Activez la redirection HTTPS dans **Domaines** (option *Forcer la redirection HTTPS*), ou via
   les règles `.htaccess` données plus bas.
6. Choisissez une seule URL canonique pour le frontend (`https://www.exemple.com` ou
   `https://exemple.com`) et redirigez l'autre variante vers celle-ci (option de redirection dans
   **Domaines** ou règle `.htaccess`). Utilisez ensuite cette URL canonique pour `SITE_URL` et
   `FRONTEND_URL`.

> Ne passez pas à la configuration `SESSION_SECURE_COOKIE=true` ni aux tests de connexion tant
> que HTTPS n'est pas actif sur les deux hôtes.

## 4. Créer la base de données MySQL

Dans **cPanel → Bases de données MySQL** :

1. Créez une base, par exemple `portfolio` → nom complet **`cpaneluser_portfolio`**.
2. Créez un utilisateur MySQL et un mot de passe solide → nom complet
   **`cpaneluser_portfolio`** (ou `cpaneluser_jguser`).
3. Ajoutez cet utilisateur à la base avec **tous les privilèges (ALL PRIVILEGES)**.

Notez le nom complet de la base, le nom complet de l'utilisateur et le mot de passe : ils iront
dans le `.env` de l'API. Le serveur MySQL se nomme presque toujours `localhost` sur cPanel.

## 5. Déployer l'API Laravel

### 5.1 Récupérer le code

Deux possibilités :

- **Dépôt Git** (recommandé si disponible) :

  ```bash
  cd ~
  git clone https://github.com/johnnygoldsoft/porto.git portfolio
  cd portfolio
  git checkout <branche-ou-tag-a-deployer>
  ```

  L'API se trouve alors dans `/home/cpaneluser/portfolio/portfolio/api`. Adaptez le document root
  du sous-domaine en conséquence (`/home/cpaneluser/portfolio/portfolio/api/public`).

- **Archive ZIP** : créez une archive du dossier `api/` de votre dépôt local (sans `.env`,
  `node_modules`, `.git`), envoyez-la dans `/home/cpaneluser/portfolio-api/` via le **Gestionnaire
  de fichiers** puis extrayez-la.

### 5.2 Installer les dépendances PHP

Avec SSH/Terminal :

```bash
cd ~/portfolio-api
composer install --no-dev --optimize-autoloader
```

Au premier déploiement, un avertissement Composer concernant `post-autoload-dump`/`artisan` est
normal tant que le `.env` n'existe pas. Vous pouvez aussi copier `.env.example` vers `.env`
avant de lancer `composer install`.

Si Composer échoue par manque de mémoire : `COMPOSER_MEMORY_LIMIT=-1 composer install --no-dev
--optimize-autoloader`. S'il est bloqué par une fonction PHP désactivée, installez les
dépendances sur votre machine (PHP 8.2+) puis envoyez le dossier `vendor/` avec le code.

### 5.3 Configurer `.env`

Copiez le fichier d'exemple puis éditez-le (Terminal avec `nano .env` ou **Gestionnaire de
fichiers cPanel**, en affichant les fichiers cachés) :

```bash
cp .env.example .env
```

Contenu à adapter (remplacez `cpaneluser_...`, `exemple.com` et le mot de passe) :

```dotenv
APP_NAME="JohnnyGold Portfolio"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://api.exemple.com

APP_LOCALE=fr
APP_FALLBACK_LOCALE=en
APP_FAKER_LOCALE=fr_FR

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=cpaneluser_portfolio
DB_USERNAME=cpaneluser_portfolio
DB_PASSWORD="votre_mot_de_passe_solide"

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_PATH=/
SESSION_DOMAIN=.exemple.com
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

SANCTUM_STATEFUL_DOMAINS=www.exemple.com,exemple.com
FRONTEND_URL=https://www.exemple.com
CORS_ALLOWED_ORIGINS=https://www.exemple.com,https://exemple.com

CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=public

MAIL_MAILER=log
LOG_CHANNEL=stack
LOG_STACK=single
LOG_LEVEL=warning
```

Règles de saisie :

- **`APP_URL`** : URL HTTPS publique de l'API, sans slash final. C'est aussi la base des URL des
  médias (`…/storage/...`) renvoyées par l'API. Une erreur ici (URL `http://` ou `localhost`)
  produit des images cassées ou du contenu mixte.
- **`SANCTUM_STATEFUL_DOMAINS`** : liste d'hôtes **sans `http://` ni slash** (éventuellement
  `hôte:port`), séparés par des virgules. Mettez l'hôte exact utilisé dans le navigateur pour le
  frontend (`www.exemple.com`, et `exemple.com` si le domaine nu est conservé) ; retirez
  `localhost`, `127.0.0.1`, etc.
- **`CORS_ALLOWED_ORIGINS`** : origines complètes **avec schéma** (`https://...`), séparées par
  des virgules, sans slash final.
- **`SESSION_DOMAIN`** : `.<domaine-parent>` (ou `exemple.com`) pour partager le cookie entre
  `www.exemple.com` et `api.exemple.com`.
- **`APP_DEBUG=false`** et **`APP_ENV=production`** : indispensables pour ne pas exposer de traces
  d'erreur ou de configuration.
- Si le mot de passe MySQL contient des caractères spéciaux (`#`, `$`, espaces, guillemets),
  mettez-le entre guillemets doubles.
- En cas de changement dans `.env` après mise en cache, exécutez `php artisan optimize:clear`
  puis `php artisan optimize`.

Générez ensuite la clé d'application :

```bash
php artisan key:generate --force
```

### 5.4 Initialiser la base et les médias

```bash
# Premier déploiement uniquement : schéma + contenus initiaux (profil, compétences, etc.)
php artisan migrate --force --seed

# Mises à jour ultérieures : migrations uniquement
php artisan migrate --force
```

> Ne relancez **jamais** `--seed` après avoir modifié les contenus depuis l'administration : les
> seeders réécrivent le profil et les contenus de démonstration.

Créez le lien vers le stockage public des médias :

```bash
php artisan storage:link
```

Vérifiez que le lien `public/storage` pointe vers `../storage/app/public` (`ls -l public/storage`).

### 5.5 Permissions

Sur cPanel, les fichiers doivent rester la propriété de votre utilisateur cPanel. Utilisez :

```bash
chmod -R 775 storage bootstrap/cache
```

- **Ne mettez pas `777`** : ce n'est ni nécessaire ni sûr.
- N'exécutez pas `chown www-data` sur un hébergement cPanel mutualisé (vous n'êtes pas root et
  pas nécessairement `www-data`).
- En cas d'erreur d'écriture, vérifiez dans le Gestionnaire de fichiers que `storage/`,
  `storage/app/public`, `storage/framework/*`, `storage/logs` et `bootstrap/cache` sont
  accessibles en écriture par votre utilisateur.

### 5.6 Optimiser Laravel

Une fois `.env` définitif et la base prête :

```bash
php artisan optimize:clear
php artisan optimize
```

`optimize` met en cache la configuration, les routes, les événements et les vues et améliore
sensiblement les performances. À relancer après toute modification du code ou du `.env`.

### 5.7 Créer le compte administrateur

Aucun compte n'est créé par défaut. Depuis SSH/Terminal :

```bash
php artisan admin:create
# ou : php artisan admin:create --name="Prénom Nom" --email="vous@exemple.com"
```

La commande demande le mot de passe (10 caractères minimum) avec confirmation. Relancée avec un
email existant, elle met à jour le nom, le mot de passe et le rôle `admin` du compte : c'est
aussi la procédure de réinitialisation du mot de passe administrateur.

### 5.8 Vérifier l'API

- `https://api.exemple.com/up` → `200` (page de santé Laravel).
- `https://api.exemple.com/api/v1/portfolio` → `200` avec un JSON `{"data": ...}`.
- `https://api.exemple.com/api/v1/user` avec l'en-tête `Accept: application/json` → `401`
  (`UNAUTHENTICATED`), ce qui est attendu sans session.
- Un fichier média `/storage/...` doit s'afficher via `https://api.exemple.com/...`.

Si ces tests échouent, consultez [Dépannage](#dépannage-cpanel) et
`~/portfolio-api/storage/logs/laravel.log`.

### Stockage des médias

`php artisan storage:link` crée le lien symbolique `public/storage → ../storage/app/public`. Si
la commande échoue parce que `symlink()` est désactivé par l'hébergeur :

1. Vérifiez d'abord dans **Select PHP Version → Options PHP** que `symlink` n'est pas dans
   `disable_functions` ; demandez à l'hébergeur de l'autoriser si besoin.
2. Avec SSH, vous pouvez recréer le lien manuellement :
   ```bash
   cd ~/portfolio-api
   ln -s ../storage/app/public public/storage
   ```
3. Si les liens symboliques sont réellement interdits par l'offre, contactez le support pour
   qu'il autorise le lien ou vous propose une solution de stockage public. Sans lien
   `public/storage`, les images et documents uploadés depuis l'administration renvoient une 404.

### Document root API refusé par cPanel

Certaines interfaces imposent un document root à l'intérieur de `public_html`. Dans ce cas :

1. Demandez au support cPanel de pointer le document root de `api.exemple.com` sur
   `/home/cpaneluser/portfolio-api/public` (recommandé).
2. À défaut, vous pouvez créer un lien symbolique dans `public_html` :

   ```bash
   cd ~/public_html
   ln -s ../portfolio-api/public api
   ```

   puis déclarer `public_html/api` comme document root de `api.exemple.com`. Le code et le
   `.env` restent hors de `public_html`.

N'installez pas le code API directement dans `public_html` sous le domaine principal : le
`.env` et les dossiers `storage/`/`vendor/` seraient exposés à des requêtes web.

### Variante sans SSH ni Terminal

De nombreuses offres cPanel proposent **Terminal**. Si ce n'est pas le cas :

- **Préparer l'API sur votre machine** : lancez `composer install --no-dev --optimize-autoloader`
  localement, puis envoyez l'archive du dossier `api/` (avec `vendor/`, sans `.env`, sans
  `node_modules`, sans `.git`) et extrayez-la via le Gestionnaire de fichiers.
- **Créer le `.env`** : copiez `.env.example` en `.env` dans le Gestionnaire de fichiers (afficher
  les fichiers cachés), éditez-le, puis générez une clé avec `php artisan key:generate` depuis
  un Terminal si disponible.
- **Exécuter les commandes Artisan** : si aucun Terminal n'est disponible, vous pouvez créer un
  **Cron Job temporaire** dans cPanel (**Tâches Cron**) qui exécute une commande une fois, par
  exemple :
  ```bash
  /usr/local/bin/php /home/cpaneluser/portfolio-api/artisan migrate --force --seed
  ```
  (le chemin du binaire PHP dépend de l'hébergeur : `/usr/local/bin/php`,
  `/usr/local/bin/ea-php82`, etc.). Programmez-le, vérifiez le résultat dans
  `~/portfolio-api/storage/logs/laravel.log`, puis supprimez le Cron Job. Répétez pour
  `storage:link` et `optimize`. La commande interactive `admin:create` ne peut pas être lancée
  par Cron : demandez au support ou activez Terminal pour créer le compte.

## 6. Construire et déployer le frontend

Le frontend est compilé **sur votre machine** avec l'URL de production de l'API, puis les
fichiers statiques sont envoyés sur cPanel.

### 6.1 Générer le build de production

L'API de production doit être en ligne (étape 5 terminée) car `seo:generate` l'interroge pour
lister les projets publiés.

```bash
cd frontend
npm ci

# Bash / macOS / Linux / WSL / Git Bash
export VITE_API_URL="https://api.exemple.com/api/v1"
SITE_URL="https://www.exemple.com" npm run seo:generate
npm run build
```

En PowerShell :

```powershell
cd frontend
npm ci
$env:VITE_API_URL = "https://api.exemple.com/api/v1"
$env:SITE_URL = "https://www.exemple.com"
npm run seo:generate
npm run build
```

- `SITE_URL` : URL publique du frontend, sans slash final (obligatoire pour `seo:generate`).
- `VITE_API_URL` : URL de l'API de production, sans slash final, terminée par `/api/v1`.
- Le script `seo:generate` écrit `frontend/public/sitemap.xml` et ajoute
  `Sitemap: https://www.exemple.com/sitemap.xml` dans `frontend/public/robots.txt`, puis
  `npm run build` copie le tout dans `frontend/dist/`.
- `frontend/public/robots.txt` étant suivi par Git, `seo:generate` le modifie localement avec
  l'URL de production : ne committez pas cette modification. Après le build, vous pouvez le
  restaurer avec `git checkout -- frontend/public/robots.txt` (le `dist/robots.txt` déjà généré
  reste correct).

Avant d'envoyer les fichiers, vérifiez dans `frontend/dist/` la présence de `index.html`,
`robots.txt`, `sitemap.xml`, `favicon.svg`, du dossier `assets/` et que `robots.txt` contient
bien l'URL de production.

### 6.2 Envoyer `dist/` dans `public_html`

1. Créez une archive ZIP du **contenu** de `frontend/dist/` (pas du dossier `dist` lui-même :
   `index.html` doit être à la racine de l'archive).
2. Dans **cPanel → Gestionnaire de fichiers**, ouvrez `public_html/` pour le domaine principal
   `www.exemple.com` (ou le document root du sous-domaine utilisé pour le frontend).
3. Supprimez les fichiers de bienvenue éventuels (`default.html`, `index.html` par défaut de
   l'hébergeur) et les anciens fichiers `assets/` avant d'extraire la nouvelle version.
4. Envoyez l'archive et extrayez-la dans `public_html/`.
5. Supprimez l'archive ZIP.
6. Dans le Gestionnaire de fichiers, activez **Paramètres → Afficher les fichiers cachés** puis
   créez le fichier `.htaccess` dans `public_html/` avec le contenu ci-dessous.

### 6.3 Fichier `.htaccess` du frontend

Ce fichier gère le repli SPA (React Router), la redirection HTTPS, l'en-tête `noindex` de
`/admin` et le cache. Il nécessite `mod_rewrite`, `mod_headers` et `mod_expires` (activés par
défaut sur cPanel Apache 2.4 / LiteSpeed récents ; en cas d'erreur 500, voir le dépannage).

```apache
# --- Frontend React SPA sur cPanel / Apache 2.4 / LiteSpeed ---
<IfModule mod_negotiation.c>
    Options -MultiViews
</IfModule>
RewriteEngine On

# 1) Forcer HTTPS (à activer une fois AutoSSL opérationnel)
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# 2) Marquer les URL /admin pour l'en-tête X-Robots-Tag
RewriteRule ^admin(/|$) - [E=NOINDEX_ADMIN:1]

# 3) Servir les fichiers existants, sinon index.html (React Router)
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.html [L]

<IfModule mod_headers.c>
    # Défense en profondeur : /admin et /admin/* ne doivent jamais être indexés
    Header always set X-Robots-Tag "noindex, nofollow" env=NOINDEX_ADMIN

    # index.html et robots/sitemap toujours revalidés
    <FilesMatch "\.html$">
        Header set Cache-Control "no-cache"
    </FilesMatch>
    <FilesMatch "^(robots\.txt|sitemap\.xml)$">
        Header set Cache-Control "no-cache"
    </FilesMatch>
</IfModule>

<IfModule mod_expires.c>
    ExpiresActive On
    # Assets avec empreinte dans le nom (dossier /assets/) : cache long
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType text/javascript "access plus 1 year"
    ExpiresByType font/woff2 "access plus 1 year"
    ExpiresByType image/webp "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/svg+xml "access plus 1 month"
    ExpiresByType image/x-icon "access plus 1 month"
</IfModule>
```

Notes :

- Les pages publiques utilisent des URL propres (`/projets/mon-projet`) : sans la règle
  de repli vers `index.html`, un rafraîchissement sur ces URL renverrait une 404 Apache.
- `/admin` et `/admin/connexion` doivent renvoyer `X-Robots-Tag: noindex, nofollow` ; l'application
  ajoute elle-même la balise `<meta name="robots" content="noindex, nofollow">` sur ces pages et
  `robots.txt` contient `Disallow: /admin`.
- Si votre serveur ne supporte pas `env=` sur `Header`, remplacez la ligne par une règle
  équivalente avec `<If "%{REQUEST_URI} =~ m#^/admin(/|$)#">` (Apache 2.4 / LiteSpeed récent).

### 6.4 Vérifier le frontend

- `https://www.exemple.com/` affiche le portfolio avec les données de l'API de production.
- `https://www.exemple.com/projets` puis un rafraîchissement (`F5`) fonctionne (repli SPA).
- `https://www.exemple.com/robots.txt` contient `Disallow: /admin`, `Disallow: /admin/` et
  `Sitemap: https://www.exemple.com/sitemap.xml`.
- `https://www.exemple.com/sitemap.xml` liste les pages publiques et les fiches projets publiées.
- Les outils de développement (onglet Réseau) ne montrent aucune requête vers `127.0.0.1` ou
  `localhost`, ni erreur CORS/404 sur les médias.
- `/admin` redirige vers `/admin/connexion`, la connexion fonctionne et une publication de test
  (puis suppression) est bien enregistrée.
- Le formulaire de contact enregistre un message visible dans `/admin/messages` (pensez à
  supprimer le message de test).

## 7. Sécurité et sauvegardes sur cPanel

- **`.env`** : reste hors de `public_html` ; permissions `644` ou `600` ; ne jamais le versionner
  ni le placer dans un dossier servi par le web. Après une modification : `php artisan
  optimize:clear && php artisan optimize`.
- **Aucun compte par défaut** : créez l'administrateur uniquement via `php artisan admin:create`.
  Il n'y a pas d'inscription publique.
- **HTTPS partout** : AutoSSL actif sur les deux hôtes, redirection HTTP → HTTPS, cookie de
  session `Secure` (`SESSION_SECURE_COOKIE=true`).
- **En-têtes** : `X-Robots-Tag: noindex, nofollow` sur `/admin` (frontend et backend), `APP_DEBUG=false`.
- **Sauvegardes** : utilisez le **Backup Wizard** / **Sauvegardes** de cPanel ou une sauvegarde
  manuelle incluant :
  - la base de données MySQL (via **phpMyAdmin → Exporter** ou `mysqldump`) ;
  - `~/portfolio-api/storage/app/public/` (tous les médias uploadés) ;
  - `~/portfolio-api/.env` (conservez-en une copie sécurisée hors du serveur) ;
  - éventuellement `public_html/`.
  Les sauvegardes de cPanel ne conservent pas toujours les liens symboliques : après restauration,
  relancez `php artisan storage:link`.
- **Journaux** : `~/portfolio-api/storage/logs/laravel.log` et **cPanel → Journaux d'erreurs**.
  Ne laissez pas les logs accessibles publiquement.
- **Contact** : les messages sont stockés en base et visibles dans `/admin/messages`. Aucun e-mail
  n'est envoyé actuellement (`MAIL_MAILER=log`). Si vous souhaitez des notifications, configurez
  un e-mail cPanel et ajoutez une notification côté Laravel.
- **Mesures anti-abus** : formulaire de contact limité à 5 envois/minute/IP et connexion limitée à
  5 essais/minute par couple email + IP.

## 8. Mises à jour du site sur cPanel

### Mettre à jour l'API

```bash
cd ~/portfolio-api    # ou ~/portfolio/portfolio/api si déploiement via git
# récupérer le nouveau code (git pull ou extraction de l'archive)
composer install --no-dev --optimize-autoloader   # si le code ou les dépendances changent
php artisan migrate --force
php artisan optimize:clear
php artisan optimize
```

En cas de nouvelle version du code, adaptez aussi les permissions si nécessaire
(`chmod -R 775 storage bootstrap/cache`) et videz le cache OPcache si votre hébergeur le permet.

### Mettre à jour le frontend

Sur votre machine :

```bash
cd frontend
npm ci
$env:VITE_API_URL = "https://api.exemple.com/api/v1"    # PowerShell
$env:SITE_URL = "https://www.exemple.com"
npm run seo:generate
npm run build
```

Puis sur cPanel, remplacez le contenu de `public_html` par le nouveau `frontend/dist/` **sans
écraser `.htaccess`** (conservez le fichier créé à l'étape 6.3). Supprimez les anciens fichiers
`assets/` pour éviter d'accumuler d'anciens bundles, puis vérifiez le site.

### Après chaque publication de projet

Relancez `seo:generate` puis `npm run build` (ou remplacez uniquement `sitemap.xml` dans
`public_html/`) pour mettre à jour le sitemap avec les nouveaux projets publiés.

## 9. Dépannage cPanel

| Symptôme | Pistes à vérifier |
| -------- | ----------------- |
| **500 sur l'API** | Consultez `~/portfolio-api/storage/logs/laravel.log` et **Journaux d'erreurs** cPanel. Vérifiez : PHP 8.2+ sélectionné pour le sous-domaine, extensions requises actives, permissions `storage`/`bootstrap/cache` (775), `.env` présent et lisible, clé `APP_KEY` générée, base MySQL joignable (`DB_HOST=localhost`, nom complet préfixé). |
| **404 sur toutes les routes API sauf `/`** | Le document root ne pointe pas sur `portfolio-api/public`, ou le `.htaccess` de `public/` est manquant / `AllowOverride` désactivé. Vérifiez le document root du sous-domaine dans **Domaines**. |
| **Page blanche ou erreur 500 sur le frontend** | `.htaccess` invalide sur un serveur plus ancien : retirez temporairement les blocs `<IfModule>` / la règle `Header ... env=` pour identifier la directive en cause. Vérifiez aussi que `index.html` est bien à la racine du document root. |
| **404 au rafraîchissement d'une page publique** (`/projets/...`) | La règle de repli SPA vers `index.html` est absente ou `mod_rewrite` n'est pas actif. Vérifiez `.htaccess` dans `public_html`. |
| **Erreur CORS ou 419 au login admin** | Vérifiez `SANCTUM_STATEFUL_DOMAINS` (hôtes sans `https://` ni slash, aucun `localhost`), `CORS_ALLOWED_ORIGINS` (origines complètes avec schéma, sans slash final), `FRONTEND_URL`, `SESSION_DOMAIN=.exemple.com`. Le navigateur doit ouvrir exactement l'hôte déclaré (`www.exemple.com` ou `exemple.com`), pas l'autre. Lancez `php artisan optimize:clear` puis `php artisan optimize` après toute modification du `.env`. Vérifiez aussi que HTTPS est actif et que vous n'ouvrez pas le site en HTTP. |
| **Connexion admin qui boucle sur `/admin/connexion`** | Cookies non conservés : `SESSION_SECURE_COOKIE=true` alors que le site est testé en HTTP, domaine de cookie incorrect, ou frontend/API sur des domaines parents différents. Vérifiez l'onglet *Application → Cookies* du navigateur. |
| **Images / CV / logo non affichés** | `public/storage` absent (`php artisan storage:link`), `APP_URL` incorrecte (doit être `https://api.exemple.com`), permissions de `storage/app/public`, ou `symlink()` désactivé (voir [Stockage des médias](#stockage-des-médias)). Après changement d'`APP_URL`, exécutez `php artisan optimize:clear && php artisan optimize`. |
| **`sitemap.xml` en 404 ou contient des URL locales** | `seo:generate` n'a pas été lancé avant le build, ou avec un `SITE_URL` local. Relancez-le avec `SITE_URL="https://www.exemple.com"`, refaites `npm run build`, puis renvoyez `sitemap.xml` et `robots.txt`. |
| **`robots.txt` contient une URL locale** | Même cause : régénérez avec `SITE_URL` de production avant de construire et de renvoyer le fichier. |
| **Formulaire de contact : erreur 500 / upload impossible** | Vérifiez `upload_max_filesize` et `post_max_size` dans **MultiPHP INI Editor** (12M / 16M), les permissions de `storage`, et `storage/logs/laravel.log`. |
| **Robots `/admin` indexé** | Vérifiez `robots.txt`, le `.htaccess` du frontend (en-tête `X-Robots-Tag`), et que vous n'avez pas de cache de page sur `/admin`. L'application injecte aussi `noindex, nofollow` et retire canonical/JSON-LD. |
| **Erreur Composer (mémoire, fonction désactivée)** | `COMPOSER_MEMORY_LIMIT=-1` ou installez `vendor/` sur votre machine et envoyez-le. Vérifiez `disable_functions` (`proc_open`, `putenv`, etc.) dans **Select PHP Version**. |
| **Modifications `.env` non prises en compte** | `php artisan optimize:clear && php artisan optimize` (la configuration est en cache après `optimize`). |
| **Hébergé derrière Cloudflare** | Proxy activé + certificat : configurez le SSL Cloudflare en *Full (strict)*, et déclarez les plages d'IP Cloudflare via `$middleware->trustProxies(at: [...])` dans `api/bootstrap/app.php` pour que Laravel détecte HTTPS et les cookies sécurisés. |

## 10. Checklist finale cPanel

- [ ] PHP 8.2+ et extensions requises actifs sur `api.exemple.com` ; limites d'upload réglées.
- [ ] Base MySQL `cpaneluser_portfolio` créée avec un utilisateur dédié aux privilèges complets.
- [ ] Code API hors de `public_html`, document root du sous-domaine = `portfolio-api/public`.
- [ ] `.env` de production complet (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`,
      `DB_*`, `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE=true`, `SANCTUM_STATEFUL_DOMAINS`,
      `CORS_ALLOWED_ORIGINS`), `APP_KEY` générée.
- [ ] `php artisan migrate --force --seed` exécuté au premier déploiement (jamais `--seed` depuis).
- [ ] `public/storage` pointe vers `storage/app/public`.
- [ ] `php artisan optimize` exécuté ; `storage` et `bootstrap/cache` accessibles en écriture (775).
- [ ] Compte administrateur créé via `php artisan admin:create`.
- [ ] `https://api.exemple.com/up` et `/api/v1/portfolio` répondent ; un média `/storage/...`
      s'affiche.
- [ ] Frontend construit avec `VITE_API_URL` de production et `seo:generate` avec `SITE_URL`
      de production, envoyé dans `public_html` avec `.htaccess`.
- [ ] `/admin` redirige vers `/admin/connexion` ; connexion, publication et message de contact
      testés puis nettoyés.
- [ ] HTTPS forcé sur les deux hôtes, AutoSSL actif, `X-Robots-Tag` présent sur `/admin`.
- [ ] `robots.txt` et `sitemap.xml` de production en ligne ; sauvegardes configurées.
