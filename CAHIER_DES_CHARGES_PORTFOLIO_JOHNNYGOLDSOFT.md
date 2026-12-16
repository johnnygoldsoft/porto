# Cahier des charges & prompt de développement --- Portfolio JohnnyGoldSoft

> **Instruction principale pour Antigravity :** tu es un ingénieur
> logiciel senior full-stack, architecte Laravel/React et designer
> UI/UX. Tu dois développer une application portfolio professionnelle
> complète, maintenable, sécurisée et responsive, en travaillant
> directement dans le dépôt existant. Ne remplace pas inutilement les
> projets déjà créés. Commence par inspecter le dépôt et les deux
> applications avant toute modification.

------------------------------------------------------------------------

## 1. Contexte du projet

Je souhaite créer mon portfolio personnel sous la marque **Johnny Gold /
JohnnyGoldSoft** avec :

-   un site public élégant pour présenter mon profil, mes compétences,
    mes expériences et mes projets ;
-   un espace d'administration sécurisé permettant de gérer tout le
    contenu du site ;
-   une architecture séparant clairement le backend API et le frontend
    React ;
-   une interface entièrement responsive, accessible et agréable sur
    mobile, tablette et ordinateur.

### État actuel de l'environnement

-   Les deux projets Laravel (backend) et React TypeScript (frontend)
    ont déjà été créés dans un même dépôt.
-   XAMPP est installé et utilisé pour MySQL/phpMyAdmin.
-   Les deux projets doivent être conservés dans leur structure
    actuelle, après inspection.
-   Le frontend et le backend communiquent via une API REST Laravel.
-   En environnement local, documenter précisément les commandes de
    démarrage et les URL à utiliser.

**Avant de coder :** 1. Inspecter l'arborescence du dépôt. 2. Identifier
les versions de Laravel, PHP, React, TypeScript, Vite et les dépendances
existantes. 3. Vérifier les fichiers `.env.example`, les scripts npm et
la configuration CORS. 4. Repérer les fonctionnalités déjà présentes et
les préserver. 5. Présenter un court plan d'implémentation et les
éventuels conflits de dépendances. 6. Ne jamais écraser un fichier ou
une configuration existante sans comprendre son rôle.

------------------------------------------------------------------------

## 2. Identité et contenu initial

Utiliser les informations ci-dessous comme contenu initial du portfolio.
Les informations doivent être enregistrées dans la base de données et
modifiables depuis le dashboard. Ne pas les disperser en dur dans les
composants React.

### Identité

-   Nom complet : **Jean-Claude SASSOU**
-   Nom professionnel : **Johnny Gold**
-   Marque : **JohnnyGoldSoft**
-   Titres : Technicien Informatique et Réseau · Développeur Web et
    Mobile · Ingénieur Full-Stack & UI/UX
-   Localisation : Abobokomé, Lomé --- Togo
-   Fuseau horaire : GMT / UTC+0
-   Email : johnnygoldsoft@gmail.com
-   Téléphone / WhatsApp : +228 79 79 64 60
-   Site actuel : https://johnnygoldsoft.github.io
-   GitHub : https://github.com/johnnygoldsoft
-   LinkedIn : https://www.linkedin.com/in/jean-claude-sassou/
-   Disponibilité : disponible pour projets freelance et opportunités
    CDI.

### Présentation

Spécialiste en technologies numériques avec plusieurs années
d'expérience dans le domaine de l'informatique et du digital.

Domaines d'intervention : - Conception et développement d'applications
mobiles réactives avec Flutter pour iOS et Android. - Développement de
plateformes web modernes avec Next.js, React, Laravel et WordPress. -
Installation de réseaux, administration système et maintenance
d'équipements informatiques. - Rigueur d'ingénierie logicielle, sécurité
des projets et sensibilité ergonomique UI/UX.

Créer une accroche professionnelle courte à partir de ces éléments, sans
inventer de résultats, de clients, de chiffres ou de récompenses. Le
texte final doit rester éditable depuis l'administration.

### Expériences professionnelles

1.  **Co-fondateur et Gérant** --- SETUP DIGITAL SERVICES --- Novembre
    2025 à aujourd'hui.
2.  **Consultant IT & Support Technique** --- Centre de Développement
    des enfants et Jeunes Jéhovah Jireh --- Septembre 2020 à aujourd'hui
    --- Indépendant.
3.  **Développeur Web & Administrateur Système** --- NAUTICAL AMARIO LTD
    --- Septembre 2020 à aujourd'hui --- Freelance.
4.  **Développeur web et mobile / Technicien en informatique et
    réseaux** --- JIREH SOLUX --- Juillet 2022 à Juillet 2023.
5.  **Stagiaire au service de la communication** --- COMPASSION TOGO ---
    Janvier 2021 à Avril 2021.

### Formation

1.  Fin Parcours Licence en Informatique (Option Développement
    d'application) --- Université Haute Étude des Sciences et
    Technologie --- 2022 à 2025.
2.  Formation Modulaire Maintenance et Réseau --- IFCC (Institut de
    Formation Centrale Communication) --- 2019 à 2020.
3.  Baccalauréat Série Littéraire --- Lycée Lomé Cité --- 2018 à 2019.

### Certifications

-   Introduction to Cybersecurity.
-   Notions de base sur les réseaux.

### Compétences et outils

-   Développement web et mobile : Flutter 3, Next.js, React, Laravel,
    PHP, WordPress, Elementor.
-   Bases de données et cloud : Firebase, MongoDB.
-   Design et multimédia : UI/UX, Figma, Photoshop, Canva, conception
    d'affiches, montage vidéo (Premiere Pro, VN), Blender.
-   Réseaux et systèmes : installation réseau, maintenance informatique,
    cybersécurité, administration système.
-   Bureautique et outils de développement : Word, Excel, PowerPoint, VS
    Code, Git.

### Modalités de collaboration

-   Délais indicatifs : 1 à 3 semaines pour un design UI/UX ou un site
    vitrine ; 3 à 8 semaines pour une application mobile Flutter ou un
    SaaS Next.js/Laravel.
-   Livraison : code source, maquettes Figma et bases de données remis
    au client à la livraison.
-   Garantie : 30 jours de garantie et support technique post-livraison
    inclus.
-   Paiement : acompte de 30 à 40 % au démarrage, jalons validés, solde
    à la livraison. Moyens mentionnés : virement bancaire, Wise, PayPal
    ou transfert sécurisé.

### Langues et intérêts

-   Français : courant.
-   Anglais : élémentaire.
-   Centres d'intérêt : gaming, anime, lecture.

**Important :** les projets du portfolio ne sont pas encore détaillés
dans ce brief. Créer le système de gestion des projets et prévoir un
état vide propre. Ne pas inventer de réalisations. L'administrateur
ajoutera les vrais projets, descriptions, images, technologies et liens.

------------------------------------------------------------------------

## 3. Architecture générale

Conserver une structure de dépôt proche de celle qui existe déjà. Si les
dossiers sont déjà nommés différemment, s'adapter sans déplacer
inutilement les fichiers.

Exemple de structure cible :

``` text
repository/
├── backend/                 # Application Laravel existante
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   └── ...
├── frontend/                # Application React + TypeScript existante
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── ...
│   └── ...
├── docs/
└── README.md
```

### Responsabilités

**Laravel** - API REST versionnée sous `/api/v1`. - Validation des
données côté serveur. - Authentification et autorisation. - Gestion de
la base de données et des fichiers. - Pagination, filtres et
recherche. - Réponses JSON cohérentes. - Gestion des erreurs et
journalisation.

**React** - Site public et dashboard admin. - Appels API via une couche
de services dédiée. - Composants réutilisables. - Gestion des états de
chargement, succès, erreurs et listes vides. - Protection des routes
admin côté interface, en complément obligatoire des contrôles backend.

### Choix d'architecture

-   Backend : Laravel API REST.
-   Frontend : React + TypeScript + Vite.
-   Base de données : MySQL.
-   Authentification : Laravel Sanctum, de préférence en mode SPA
    stateful avec cookies sécurisés et protection CSRF si frontend et
    backend sont sur des origines compatibles.
-   UI : Tailwind CSS et shadcn/ui.
-   Icônes : Lucide React.
-   Formulaires : React Hook Form + Zod.
-   Données serveur : TanStack Query.
-   Graphiques : Recharts si des graphiques apportent une vraie valeur
    au dashboard.
-   Notifications : système toast cohérent.
-   Tests backend : PHPUnit ou Pest selon ce qui est déjà installé.
-   Tests frontend : Vitest et React Testing Library si compatibles avec
    le projet existant.

Ne pas installer plusieurs bibliothèques qui remplissent le même rôle.
Vérifier les versions compatibles avant toute installation.

------------------------------------------------------------------------

## 4. Direction artistique et UI/UX

Créer un design **clean, soft, premium, minimaliste et professionnel**.
Le site doit inspirer confiance et présenter un développeur polyvalent,
sans surcharge visuelle.

### Identité visuelle

-   Fond principal clair : blanc cassé ou gris très léger.
-   Surfaces : blanc, avec bordures discrètes.
-   Texte principal : gris anthracite / presque noir.
-   Texte secondaire : gris doux avec contraste suffisant.
-   Couleur d'accent : bleu nuit, indigo doux ou violet bleuté, utilisée
    avec parcimonie.
-   Couleurs de statut : vert pour succès, orange pour avertissement,
    rouge pour erreur.
-   Mode sombre : prévoir une palette cohérente si cela ne compromet pas
    la qualité du mode clair.
-   Typographie : Inter, Geist ou une police moderne équivalente.
-   Coins arrondis modérés et cohérents.
-   Ombres très légères.
-   Espacements généreux et grille régulière.
-   Animations discrètes, courtes et non intrusives.

### Règles de design

-   Éviter les dégradés excessifs, les effets glassmorphism partout, les
    grosses ombres et les animations permanentes.
-   Éviter les couleurs trop saturées et les interfaces surchargées.
-   Utiliser une hiérarchie typographique claire.
-   Prévoir des états hover, focus, disabled et loading.
-   Respecter les contrastes et l'accessibilité clavier.
-   Les tableaux admin doivent rester lisibles sur petit écran.
-   Utiliser des skeletons pendant les chargements.
-   Prévoir des confirmations avant suppression.
-   Utiliser des modales ou panneaux latéraux cohérents pour les
    créations et modifications.

### shadcn/ui

Utiliser les composants shadcn/ui lorsque pertinents, en respectant le
système de design : - Button - Card - Input - Textarea - Label -
Select - Checkbox - Switch - Badge - Avatar - Dropdown Menu - Dialog -
Alert Dialog - Sheet - Tabs - Table - Pagination (ou composant maison
accessible) - Tooltip - Skeleton - Separator - Breadcrumb - Sidebar -
Form - Calendar si nécessaire - Sonner ou système toast équivalent

Ne pas recréer inutilement un composant déjà disponible dans shadcn/ui.
Personnaliser les composants avec les tokens du projet plutôt que
d'ajouter des styles incohérents page par page.

------------------------------------------------------------------------

## 5. Site public --- pages et sections

Créer une navigation publique claire, responsive et avec ancres ou
routes selon le besoin.

### 5.1 Accueil

-   Header avec logo texte JohnnyGoldSoft.
-   Navigation : Accueil, À propos, Compétences, Expériences, Projets,
    Contact.
-   Bouton principal : « Discutons de votre projet ».
-   Hero avec nom, titre professionnel, accroche, localisation et
    disponibilité.
-   Deux appels à l'action : « Voir mes projets » et « Me contacter ».
-   Visuel professionnel : portrait administrable ou composition
    graphique sobre. Utiliser un placeholder propre si aucune photo
    n'est disponible.
-   Section de présentation courte.
-   Aperçu des compétences principales.
-   Sélection des projets publiés (si disponibles).
-   Aperçu des expériences.
-   Bandeau de contact final.
-   Footer avec réseaux sociaux, email et copyright dynamique.

### 5.2 À propos

-   Présentation détaillée.
-   Parcours et approche de travail.
-   Valeurs : qualité, rigueur, sécurité, ergonomie et accompagnement.
-   Localisation et disponibilité.
-   Bouton de téléchargement du CV si un fichier est configuré.

### 5.3 Compétences

-   Catégories : Web & Mobile, Backend, Frontend, Bases de données &
    Cloud, UI/UX & Multimédia, Réseaux & Systèmes, Outils.
-   Affichage sous forme de cartes ou badges.
-   Niveau facultatif, uniquement si renseigné par l'administrateur.
-   Icône facultative.
-   Ne pas afficher de pourcentages de maîtrise fictifs.

### 5.4 Expériences

-   Timeline verticale élégante.
-   Organisation, poste, période, type de contrat et description.
-   Tri chronologique cohérent.
-   Gestion des expériences en cours.

### 5.5 Formations et certifications

-   Deux sections distinctes.
-   Établissement, diplôme ou certification, période et description
    facultative.

### 5.6 Projets

-   Grille responsive de cartes.
-   Image de couverture, titre, résumé, technologies, catégorie et
    statut.
-   Filtres par catégorie ou technologie si le volume le justifie.
-   Page détail projet avec description, contexte, objectifs,
    fonctionnalités, galerie, technologies, liens de démonstration et
    dépôt.
-   Distinguer les projets mis en avant.
-   Ne montrer que les projets publiés.
-   Si aucun projet n'est publié, afficher un état vide élégant ou
    masquer la section selon la configuration.

### 5.7 Services / collaboration

Présenter les domaines de prestation de façon éditable, à partir des
compétences réellement décrites : - Développement web. - Développement
mobile. - UI/UX et conception d'interfaces. - Assistance informatique,
réseaux et maintenance. - Administration système.

Présenter les délais et modalités de collaboration comme des indications
modifiables, sans promesse absolue.

### 5.8 Contact

-   Formulaire : nom, email, sujet, message.
-   Validation frontend et backend.
-   Protection anti-spam : honeypot et limitation de fréquence ; CAPTCHA
    uniquement si nécessaire.
-   Message de confirmation après envoi.
-   Coordonnées et liens sociaux administrables.
-   Bouton WhatsApp avec lien construit à partir du numéro enregistré en
    configuration.
-   Ne jamais exposer d'adresse email privée ou de donnée sensible dans
    les logs publics.

------------------------------------------------------------------------

## 6. Dashboard administrateur

Créer une interface admin séparée du site public, accessible par une
route telle que `/admin`.

### 6.1 Authentification

-   Page de connexion sobre.
-   Connexion par email et mot de passe.
-   Déconnexion.
-   Gestion de session via Sanctum.
-   Protection des routes frontend.
-   Protection réelle de chaque endpoint backend avec middleware
    d'authentification et policies/permissions.
-   Prévoir une commande documentée pour créer le premier
    administrateur.
-   Ne jamais créer de mot de passe admin par défaut dans le code ou
    dans les migrations.
-   Ne jamais stocker les mots de passe en clair.
-   Prévoir la limitation des tentatives de connexion.

### 6.2 Layout du dashboard

-   Sidebar rétractable.
-   Header avec titre de page, fil d'Ariane et menu du compte.
-   Navigation claire.
-   Design cohérent avec le site public.
-   Responsive avec sidebar en Sheet sur mobile.
-   Indicateur de chargement et messages d'erreur explicites.

### 6.3 Tableau de bord

Afficher des indicateurs utiles : - Nombre total de projets. - Projets
publiés / brouillons. - Nombre d'expériences. - Nombre de compétences. -
Messages reçus / non lus. - Derniers messages reçus. - Dernières
modifications de contenu si un historique est implémenté.

Ne pas inventer des statistiques de visiteurs. N'afficher des données
analytiques que si un système de mesure réel est installé et configuré.

### 6.4 Gestion du profil

CRUD ou édition : - Nom et nom professionnel. - Logo / photo / avatar. -
Titre et accroche. - Biographie courte et longue. - Localisation. -
Email et téléphone publics. - Disponibilité. - Liens sociaux. - CV
téléchargeable. - Paramètres SEO de la page d'accueil.

### 6.5 Gestion des projets

Fonctionnalités : - Créer, lire, modifier, supprimer. - Publier /
dépublier. - Mettre en avant. - Gérer le slug. - Titre, résumé,
description détaillée. - Image de couverture. - Galerie d'images. -
Technologies utilisées. - Catégorie. - Date ou période du projet. - URL
de démonstration. - URL du dépôt. - Ordre d'affichage. - Métadonnées
SEO.

Ajouter une prévisualisation avant publication si possible.

### 6.6 Gestion des compétences

-   CRUD des compétences.
-   Nom, catégorie, icône facultative, niveau facultatif, ordre.
-   Activation / désactivation.
-   Regroupement par catégorie.

### 6.7 Gestion des expériences

-   CRUD.
-   Poste, organisation, lieu, type de contrat.
-   Date de début et date de fin nullable.
-   Case « poste actuel ».
-   Description et ordre d'affichage.

### 6.8 Gestion des formations et certifications

-   CRUD.
-   Type : formation ou certification.
-   Intitulé, établissement, période, description, justificatif
    facultatif.
-   Ordre d'affichage.

### 6.9 Gestion des services et modalités

-   CRUD des services proposés.
-   Gestion des délais indicatifs.
-   Modalités de livraison, garantie et paiement.
-   Possibilité d'activer ou masquer une section.

### 6.10 Gestion des messages

-   Liste paginée.
-   Recherche et filtres : lus, non lus, date.
-   Afficher le détail d'un message.
-   Marquer comme lu / non lu.
-   Archiver ou supprimer après confirmation.
-   Ne jamais permettre l'exécution de HTML fourni dans un message.
-   Limiter les abus et valider les entrées.

### 6.11 Gestion des paramètres du site

-   Logo et favicon.
-   Nom du site.
-   Couleur d'accent si le thème le permet.
-   Liens sociaux.
-   Email et téléphone publics.
-   SEO global.
-   Activation de sections.
-   Informations de pied de page.

------------------------------------------------------------------------

## 7. Modèle de données recommandé

Concevoir des migrations propres, indexées et cohérentes. Adapter les
noms si le projet a déjà une convention.

Tables possibles :

### users

-   id
-   name
-   email (unique)
-   password
-   role ou système de rôles si nécessaire
-   timestamps

### profiles

-   id
-   user_id nullable ou relation dédiée
-   full_name
-   professional_name
-   brand_name
-   headline
-   short_bio
-   biography
-   location
-   email_public
-   phone_public
-   availability
-   avatar_path nullable
-   cv_path nullable
-   github_url nullable
-   linkedin_url nullable
-   website_url nullable
-   timestamps

### projects

-   id
-   title
-   slug unique
-   excerpt
-   description
-   cover_image nullable
-   category nullable
-   demo_url nullable
-   repository_url nullable
-   project_date nullable
-   is_featured boolean
-   is_published boolean
-   sort_order integer
-   meta_title nullable
-   meta_description nullable
-   published_at nullable
-   timestamps
-   soft deletes si cela apporte une vraie valeur

### project_images

-   id
-   project_id
-   image_path
-   alt_text nullable
-   sort_order

### skills

-   id
-   name
-   category
-   icon nullable
-   proficiency nullable
-   is_active
-   sort_order
-   timestamps

### experiences

-   id
-   position
-   organization
-   location nullable
-   contract_type nullable
-   description nullable
-   start_date
-   end_date nullable
-   is_current
-   sort_order
-   timestamps

### educations

-   id
-   type (education/certification)
-   title
-   institution
-   description nullable
-   start_date nullable
-   end_date nullable
-   document_path nullable
-   sort_order
-   timestamps

### services

-   id
-   title
-   slug
-   description
-   icon nullable
-   is_active
-   sort_order
-   timestamps

### contact_messages

-   id
-   name
-   email
-   subject
-   message
-   is_read
-   read_at nullable
-   archived_at nullable
-   timestamps

### site_settings

-   id
-   key unique
-   value JSON ou texte selon le besoin
-   timestamps

**Relations, validations et index :** - Définir les relations
Eloquent. - Ajouter des index sur les colonnes utilisées pour filtrer et
trier. - Utiliser des clés étrangères et des règles de suppression
cohérentes. - Valider les URLs. - Valider MIME type, taille et
dimensions raisonnables des images. - Éviter les champs JSON quand une
relation normalisée est plus adaptée. - Ajouter une table
project_technologies ou une relation many-to-many si les technologies
doivent être réutilisées et filtrées.

------------------------------------------------------------------------

## 8. API REST Laravel

Préfixe : `/api/v1`.

### Routes publiques indicatives

``` text
GET    /api/v1/portfolio
GET    /api/v1/profile
GET    /api/v1/projects
GET    /api/v1/projects/{slug}
GET    /api/v1/skills
GET    /api/v1/experiences
GET    /api/v1/educations
GET    /api/v1/services
POST   /api/v1/contact
```

### Routes d'authentification

Selon la configuration Sanctum SPA :

``` text
GET    /sanctum/csrf-cookie
POST   /login
POST   /logout
GET    /api/v1/user
```

Respecter le fonctionnement réel de Sanctum et de la configuration
stateful du projet. Ne pas mélanger arbitrairement authentification par
cookies et tokens.

### Routes admin indicatives

``` text
GET/PUT        /api/v1/admin/profile
GET/POST       /api/v1/admin/projects
GET/PUT/DELETE /api/v1/admin/projects/{id}
PATCH          /api/v1/admin/projects/{id}/publish
PATCH          /api/v1/admin/projects/{id}/feature

GET/POST       /api/v1/admin/skills
GET/PUT/DELETE /api/v1/admin/skills/{id}

GET/POST       /api/v1/admin/experiences
GET/PUT/DELETE /api/v1/admin/experiences/{id}

GET/POST       /api/v1/admin/educations
GET/PUT/DELETE /api/v1/admin/educations/{id}

GET/POST       /api/v1/admin/services
GET/PUT/DELETE /api/v1/admin/services/{id}

GET             /api/v1/admin/messages
GET             /api/v1/admin/messages/{id}
PATCH           /api/v1/admin/messages/{id}/read
PATCH           /api/v1/admin/messages/{id}/archive
DELETE          /api/v1/admin/messages/{id}

GET/PUT         /api/v1/admin/settings
GET             /api/v1/admin/dashboard
```

Les routes sont indicatives : adapter aux conventions Laravel et aux
besoins exacts. Utiliser des contrôleurs dédiés, Form Requests,
Resources API et Policies. Ne pas mettre toute la logique métier dans
`routes/api.php`.

### Format de réponse

Utiliser une structure JSON cohérente, par exemple :

``` json
{
  "data": {},
  "message": "Opération effectuée."
}
```

Pour les listes paginées, respecter le format de pagination Laravel et
documenter les paramètres. Les erreurs de validation doivent être
exploitables par le frontend.

------------------------------------------------------------------------

## 9. Sécurité et qualité

Exigences obligatoires :

-   Protéger les routes admin côté backend, jamais uniquement avec
    React.
-   Configurer CORS avec des origines explicites.
-   Configurer correctement Sanctum, cookies, domaines stateful et CSRF.
-   Utiliser les Form Requests Laravel.
-   Utiliser les Policies ou Gates pour les autorisations.
-   Protéger contre l'assignation de masse en utilisant des champs
    explicitement autorisés.
-   Valider et sécuriser les fichiers téléversés.
-   Générer des noms de fichiers sûrs et stocker les fichiers dans le
    disque Laravel adapté.
-   Ne jamais exécuter ou afficher du HTML utilisateur sans
    assainissement.
-   Échapper les contenus affichés.
-   Limiter les tentatives de connexion et les soumissions de contact.
-   Ne jamais exposer `.env`, secrets, clés API ou erreurs détaillées en
    production.
-   Utiliser des mots de passe hashés.
-   Ne pas versionner `.env`.
-   Prévoir une configuration d'environnement distincte pour
    développement et production.
-   Ajouter des tests pour les accès interdits, validations et
    opérations CRUD essentielles.

------------------------------------------------------------------------

## 10. Gestion des médias

-   Utiliser le système Storage de Laravel.
-   Créer un lien symbolique `storage:link`.
-   Gérer les images de couverture, galeries, avatar, CV et documents.
-   Contrôler les extensions, MIME types, poids et dimensions.
-   Prévoir une suppression propre des anciens fichiers lors d'un
    remplacement ou d'une suppression, sans supprimer un fichier encore
    utilisé.
-   Générer des URLs publiques via Laravel.
-   Afficher un aperçu avant validation du formulaire.
-   Prévoir un placeholder lorsqu'une image est absente.
-   Ajouter un texte alternatif pour les images utiles à la
    compréhension.

------------------------------------------------------------------------

## 11. Frontend --- organisation et bonnes pratiques

Organiser le code React par fonctionnalités, sans créer une architecture
excessivement complexe.

Exemple :

``` text
src/
├── app/
│   ├── router.tsx
│   └── providers.tsx
├── components/
│   ├── ui/                 # shadcn/ui
│   ├── shared/
│   └── feedback/
├── features/
│   ├── auth/
│   ├── profile/
│   ├── projects/
│   ├── skills/
│   ├── experiences/
│   ├── educations/
│   ├── services/
│   ├── messages/
│   └── settings/
├── layouts/
│   ├── PublicLayout.tsx
│   └── AdminLayout.tsx
├── pages/
│   ├── public/
│   └── admin/
├── services/
│   ├── api.ts
│   └── ...
├── hooks/
├── lib/
├── types/
└── styles/
```

### Exigences frontend

-   TypeScript strict autant que possible.
-   Éviter `any`.
-   Définir des types pour les entités et réponses API.
-   Centraliser la configuration Axios ou Fetch.
-   Centraliser la gestion des erreurs API.
-   Utiliser TanStack Query pour le cache, les mutations et les états
    serveur.
-   Utiliser React Hook Form et Zod pour les formulaires.
-   Réinitialiser ou invalider les queries après mutation.
-   Gérer les états loading, empty, error et success.
-   Éviter les composants géants : découper les sections et formulaires.
-   Ne pas dupliquer les types, styles ou appels API.
-   Ne pas placer de données métier définitives dans des tableaux
    statiques frontend.
-   Utiliser des variables d'environnement Vite pour l'URL de l'API.
-   Ne jamais mettre de secret dans une variable `VITE_*`.

------------------------------------------------------------------------

## 12. Responsive, accessibilité et SEO

### Responsive

Tester au minimum : - Mobile : 360 px et 390 px. - Tablette : 768 px. -
Desktop : 1280 px et plus.

Vérifier les menus, tableaux, formulaires, galeries, modales et sidebar.

### Accessibilité

-   HTML sémantique.
-   Labels reliés aux champs.
-   Navigation clavier.
-   Focus visible.
-   Contraste suffisant.
-   Textes alternatifs.
-   Messages d'erreur compréhensibles.
-   Dialogues accessibles.
-   Respect de `prefers-reduced-motion`.

### SEO

-   Titres et descriptions dynamiques.
-   URLs propres avec slugs.
-   Open Graph.
-   Favicon.
-   Sitemap et robots.txt si le déploiement le permet.
-   Données structurées Person/ProfessionalService uniquement si les
    informations sont exactes.
-   Une page projet doit avoir ses propres métadonnées.
-   Ne pas indexer le dashboard admin.

------------------------------------------------------------------------

## 13. Configuration locale avec XAMPP

Antigravity doit examiner les chemins réels et les ports avant de
rédiger les instructions finales.

### Base de données

Créer une base MySQL, par exemple `johnnygold_portfolio`, via
phpMyAdmin.

Configurer le `.env` Laravel avec les paramètres locaux réels :

``` env
APP_NAME="JohnnyGold Portfolio"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=johnnygold_portfolio
DB_USERNAME=root
DB_PASSWORD=
```

Les valeurs ci-dessus sont des exemples de développement local. Adapter
le port, l'utilisateur et le mot de passe à l'installation XAMPP réelle.
Ne jamais utiliser ces paramètres tels quels en production.

### Frontend

Créer ou vérifier le `.env` frontend, par exemple :

``` env
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

Adapter l'URL à la configuration réelle.

### Commandes à documenter

Backend :

``` bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan storage:link
php artisan serve
```

Frontend :

``` bash
npm install
npm run dev
```

Si le projet est déjà installé, ne pas relancer aveuglément les
commandes qui pourraient modifier les dépendances. Vérifier les scripts
disponibles dans `package.json` et les versions installées.

Prévoir un README indiquant : - comment démarrer Apache/MySQL dans XAMPP
; - comment créer la base ; - comment configurer les variables
d'environnement ; - comment lancer le backend ; - comment lancer le
frontend ; - les URL locales ; - comment créer le premier administrateur
; - comment lancer les migrations, seeders et tests.

------------------------------------------------------------------------

## 14. Données initiales et seeders

Créer des seeders pour le contenu de profil, les expériences,
formations, certifications, compétences et services à partir des
informations de ce document.

Règles : - Les seeders doivent être idempotents autant que possible
(`updateOrCreate` ou stratégie équivalente). - Ne pas créer de mot de
passe administrateur connu ou codé en dur. - Ne pas inventer de
projets. - Ne pas inventer de témoignages, statistiques, logos clients
ou résultats chiffrés. - Ne pas créer de faux avis. - Les données
doivent pouvoir être modifiées depuis l'admin. - Prévoir des valeurs par
défaut raisonnables pour les paramètres du site.

------------------------------------------------------------------------

## 15. Tests et critères d'acceptation

Le projet ne sera considéré comme terminé que si les points suivants
sont vérifiés.

### Backend

-   Les migrations s'exécutent sans erreur.
-   Les seeders fonctionnent.
-   Les endpoints publics retournent les bonnes données.
-   Les contenus non publiés ne sont pas exposés publiquement.
-   Les routes admin refusent les visiteurs non authentifiés.
-   Les validations fonctionnent.
-   Les uploads sont contrôlés.
-   Les messages de contact sont enregistrés.
-   Les opérations CRUD principales sont testées.

### Frontend public

-   Toutes les pages sont responsive.
-   Les données viennent de l'API.
-   Les projets publiés s'affichent.
-   Les pages détail projet fonctionnent.
-   Le formulaire de contact fonctionne.
-   Les états de chargement, erreur et absence de contenu sont soignés.
-   Les liens externes fonctionnent et sont sécurisés.

### Dashboard

-   Connexion et déconnexion fonctionnelles.
-   Routes protégées.
-   CRUD profil, projets, compétences, expériences, formations,
    services.
-   Gestion des messages.
-   Uploads et aperçus d'images.
-   Confirmation des suppressions.
-   Notifications de succès et d'erreur.
-   Actualisation correcte des données après mutation.

### Qualité générale

-   Pas d'erreurs TypeScript importantes.
-   Pas d'erreurs console persistantes.
-   Pas de routes cassées.
-   Pas de secrets dans le dépôt.
-   Pas de contenu fictif présenté comme réel.
-   README complet.
-   Tests principaux passants.

------------------------------------------------------------------------

## 16. Plan de développement à suivre

**Ne développe pas tout en une seule étape sans vérification.** Procède
par phases, exécute les tests et corrige les problèmes à chaque phase.

### Phase 0 --- Audit du dépôt

-   Inspecter les deux applications.
-   Identifier les versions et dépendances.
-   Vérifier les ports et les configurations.
-   Présenter l'arborescence actuelle et le plan.
-   Ne rien casser.

### Phase 1 --- Fondations backend

-   Configurer MySQL.
-   Préparer les migrations et modèles.
-   Créer les relations.
-   Ajouter les seeders.
-   Créer les Form Requests, Resources et contrôleurs.
-   Configurer l'API `/api/v1`.
-   Tester les endpoints publics.

### Phase 2 --- Authentification et sécurité

-   Configurer Sanctum correctement.
-   Configurer CORS et CSRF.
-   Créer le système admin.
-   Protéger les routes et autorisations.
-   Tester les accès anonymes et authentifiés.

### Phase 3 --- Design system frontend

-   Installer/configurer Tailwind et shadcn/ui selon les versions du
    projet.
-   Définir couleurs, typographie, espacements et composants.
-   Créer layouts public et admin.
-   Configurer router, providers, API client et TanStack Query.

### Phase 4 --- Site public

-   Construire header et footer.
-   Construire accueil et sections.
-   Construire pages projets et détail projet.
-   Construire pages À propos, compétences, expériences et formations.
-   Construire contact.
-   Brancher toutes les données à l'API.

### Phase 5 --- Dashboard

-   Construire login.
-   Construire layout admin.
-   Construire tableau de bord.
-   Construire gestion du profil.
-   Construire CRUD projets et médias.
-   Construire CRUD compétences, expériences, formations et services.
-   Construire gestion des messages et paramètres.

### Phase 6 --- Finition

-   Responsive complet.
-   Accessibilité.
-   SEO.
-   Optimisation images et performances.
-   Gestion des erreurs.
-   Tests backend et frontend.
-   Documentation et procédure de déploiement.

À la fin de chaque phase : 1. Indiquer les fichiers créés ou modifiés.
2. Expliquer les choix importants. 3. Exécuter les commandes de
vérification adaptées. 4. Corriger les erreurs avant de passer à la
phase suivante. 5. Signaler clairement toute action que je dois
effectuer manuellement.

------------------------------------------------------------------------

## 17. Consignes de travail pour Antigravity

-   Travaille dans les projets existants et respecte leur structure.
-   Ne supprime pas de fichiers importants sans justification.
-   Ne remplace pas les configurations existantes par des configurations
    génériques.
-   N'invente pas de données personnelles, projets ou expériences.
-   Ne laisse pas de boutons décoratifs sans action.
-   Ne simule pas une API avec des données statiques lorsque l'API
    réelle doit être utilisée.
-   Ne contourne jamais la sécurité backend.
-   Ne crée pas de compte admin ou mot de passe secret codé en dur.
-   Privilégie un code lisible, typé, réutilisable et documenté.
-   Vérifie la compatibilité des dépendances avant installation.
-   Si une décision dépend de mon environnement local et ne peut pas
    être vérifiée, demande-moi l'information nécessaire au lieu de
    deviner.
-   Si un point est ambigu, choisis la solution la plus simple et
    maintenable, puis documente ce choix.
-   Priorise un rendu visuel de qualité : espacements, alignements,
    typographie, responsive et cohérence des composants.
-   Ne considère pas une fonctionnalité terminée tant qu'elle n'a pas
    été testée.

## 18. Première tâche à exécuter

Commence maintenant par **la Phase 0 --- Audit du dépôt**.

Inspecte les dossiers backend et frontend, leurs dépendances, leurs
versions et leurs configurations. Présente-moi : 1. l'état réel des deux
projets ; 2. les éléments déjà correctement configurés ; 3. les éléments
manquants ou à corriger ; 4. le plan adapté à mon dépôt ; 5. les
commandes exactes à exécuter, uniquement si une intervention manuelle
est nécessaire.

**Attends que l'audit soit terminé avant de modifier massivement le
code.** Ensuite, développe le projet phase par phase jusqu'à obtenir un
portfolio complet et fonctionnel.
