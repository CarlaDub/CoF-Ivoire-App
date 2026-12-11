
# 🇨🇮 CoF-Ivoire 🇫🇷

## 📖 Présentation du projet

CoF-Ivoire est une application mobile de restauration
qui réunit les cultures culinaires ivoirienne et française.

L'application propose une expérience moderne, intuitive
et conviviale pour les clients et les administrateurs
du restaurant.

Les clients peuvent consulter le menu, commander des plats,
réserver une table et suivre leurs commandes et réservations.

Les administrateurs disposent d'un tableau de bord dédié
pour gérer les commandes et les réservations en temps réel.

## 🎯 Objectifs du projet

- Valoriser les cultures culinaires ivoirienne et française.
- Proposer une interface intuitive et accessible.
- Simplifier les commandes en ligne.
- Faciliter les réservations de tables.
- Sécuriser les comptes et les données personnelles.
- Améliorer la gestion du restaurant.
- Développer une application multiplateforme.

## 🛠️ Technologies utilisées

| Technologie | Utilisation |
|---|---|
| React Native | Développement de l'application mobile |
| Expo | Exécution sur Android, iOS et Web |
| JavaScript | Langage de programmation |
| React Navigation | Navigation entre les écrans |
| Context API | Gestion du panier |
| AsyncStorage | Conservation de la session sur mobile |
| Supabase Auth | Authentification des utilisateurs |
| PostgreSQL | Base de données |
| Supabase RLS | Protection des données |
| Supabase RPC | Exécution des fonctions SQL |
| Supabase Realtime | Actualisation en temps réel |
| Supabase Storage | Stockage privé des photos de profil |
| Expo Image Picker | Sélection des photos |
| Expo File System | Lecture des fichiers sur mobile |
| NetInfo | Détection de la connexion Internet |
| Ionicons | Icônes de l'interface |
| Expo Linear Gradient | Dégradés de couleurs |
| Git et GitHub | Gestion des versions |
| Visual Studio Code | Environnement de développement |

## 🏗️ Architecture de l'application

L'application repose sur une architecture organisée
en plusieurs parties :

- Interface utilisateur : React Native et Expo.
- Navigation : React Navigation.
- Gestion du panier : Context API.
- Services : communication avec Supabase.
- Base de données : PostgreSQL.
- Sécurité : authentification, rôles, RLS et RPC.

### Schéma d'architecture

```mermaid
flowchart TD
    A[Application CoF-Ivoire] --> B[Espace client]
    A --> C[Espace administrateur]

    B --> D[React Navigation]
    C --> D

    D --> E[Écrans React Native]
    E --> F[Context API - Panier]
    E --> G[Services JavaScript]

    G --> H[Supabase]

    H --> I[Authentification]
    H --> J[PostgreSQL]
    H --> K[Realtime]
    H --> L[RPC]

    J --> M[Protection RLS]
```
## ✨ Fonctionnalités

### 👤 Espace client

#### Authentification
- Création d'un compte.
- Connexion et déconnexion.
- Récupération du mot de passe.
- Gestion de la session utilisateur.

#### Gestion du profil utilisateur
- Création automatique du profil avec Supabase.
- Consultation des informations personnelles.
- Modification du nom, prénom et pseudo.
- Ajout et modification du numéro de téléphone.
- Affichage de l'adresse e-mail.
- Validation des champs obligatoires.

#### Photo de profil
- Ajout, remplacement et suppression de la photo.
- Stockage privé avec Supabase Storage.
- Formats acceptés : JPEG, PNG et WebP.
- Taille maximale : 5 Mo.
- Affichage avec une URL signée temporaire.
- Renouvellement automatique de l'URL signée.

#### Modification du mot de passe
- Vérification du mot de passe actuel.
- Nouveau mot de passe de 8 caractères minimum.
- Confirmation du nouveau mot de passe.
- Affichage ou masquage du mot de passe.
- Messages de confirmation et d'erreur.

#### Menu du restaurant
- Consultation des plats ivoiriens et français.
- Affichage des photos, descriptions et prix.
- Filtrage par catégorie.
- Consultation des détails d'un plat.

#### Panier et commandes
- Ajout de produits au panier.
- Modification des quantités.
- Suppression des produits.
- Calcul automatique du montant total.
- Commande sur place, à emporter ou en livraison.
- Consultation et suivi des commandes.

#### Réservations
- Réservation d'une table.
- Sélection de la date et de l'heure.
- Sélection du nombre de personnes.
- Ajout de remarques.
- Consultation des réservations personnelles.
- Suivi du statut des réservations.

### 👨‍💼 Espace administrateur

#### Tableau de bord
- Consultation des statistiques du restaurant.
- Accès aux outils de gestion.

#### Gestion des commandes
- Consultation des commandes.
- Affichage des détails.
- Modification du statut des commandes.

#### Gestion des réservations
- Consultation de toutes les réservations.
- Affichage des informations détaillées.
- Filtrage par statut.
- Confirmation des réservations.
- Clôture des réservations.
- Annulation des réservations.
- Actualisation automatique avec Supabase Realtime.

### 🔐 Sécurité

- Authentification avec Supabase Auth.
- Gestion des rôles client et administrateur.
- Protection des données avec Row Level Security (RLS).
- Fonctions RPC sécurisées pour les actions administratives.
- Variables d'environnement exclues du dépôt Git.

### ♿ Accessibilité

- Interface visuelle et intuitive.
- Navigation simplifiée.
- Messages de confirmation et d'erreur.
- Interface adaptée aux différentes tailles d'écran.

## 📂 Structure du projet

```text
CoF-Ivoire-App/
├── assets/
│   ├── co-ivoire5.jpeg
│   └── plats/
├── components/
│   └── OrderTracking.js
├── context/
│   └── CartContext.js
├── data/
│   └── menu.js
├── docs/
│   └── screenshots/
│       ├── android/
│       └── web/
├── lib/
│   └── supabase.js
├── screens/
│   ├── ChangePasswordScreen.js
│   ├── LoginScreen.js
│   └── ProfileScreen.js
├── services/
│   ├── adminReservationService.js
│   ├── adminService.js
│   ├── avatarService.js
│   ├── orderService.js
│   ├── passwordService.js
│   ├── productService.js
│   ├── profileService.js
│   └── reservationService.js
├── .gitignore
├── App.js
├── package.json
├── package-lock.json
└── README.md
```
### Rôle des dossiers

| Dossier | Description |
|---|---|
| assets | Logo et images des plats |
| components | Composants réutilisables |
| context | Gestion globale du panier |
| data | Données du menu |
| docs | Documentation et captures Web et Android |
| lib | Configuration Supabase |
| screens | Écrans clients et administrateurs |
| services | Communication avec la base de données |

## 🗄️ Base de données Supabase

CoF-Ivoire utilise Supabase comme service backend.

Supabase permet de gérer :

- L'authentification des utilisateurs.
- Le stockage des données dans PostgreSQL.
- Les commandes et les réservations.
- Les rôles des utilisateurs.
- La sécurité des données.
- Les mises à jour en temps réel.

### Gestion des profils utilisateurs

La table `profiles` permet de stocker les informations
personnelles des utilisateurs.

| Colonne | Type | Description |
|---|---|---|
| id | UUID | Identifiant utilisateur |
| full_name | TEXT | Nom complet |
| nom | TEXT | Nom de famille |
| prenom | TEXT | Prénom |
| pseudo | TEXT | Pseudonyme |
| phone | TEXT | Numéro de téléphone |
| avatar_url | TEXT | Chemin de la photo |
| created_at | TIMESTAMPTZ | Date de création |
| updated_at | TIMESTAMPTZ | Date de modification |

Un trigger Supabase crée automatiquement un profil
lors de l'inscription d'un nouvel utilisateur.

### Stockage des photos

- Bucket privé : `avatars`.
- Taille maximale : 5 Mo.
- Formats : JPEG, PNG et WebP.
- Dossier individuel pour chaque utilisateur.
- Accès aux photos avec des URL signées temporaires.
- Protection des fichiers avec les politiques RLS.

## 🔐 Sécurité et gestion des accès

### Authentification

Supabase Auth permet de gérer :

- L'inscription.
- La connexion.
- La déconnexion.
- Les sessions utilisateurs.
- La récupération du mot de passe.

### Récupération du mot de passe

- Envoi d'un e-mail avec Supabase Auth.
- Ouverture de la page Nouveau mot de passe.
- Confirmation du nouveau mot de passe.
- Déconnexion puis connexion avec le nouveau mot de passe.

| Plateforme | Résultat des tests en développement |
|---|---|
| Web | 9/9 réussis |
| Android — Expo Go | 7/7 réussis |
| Android — APK | À tester |
| iOS | À tester |

Redirections à autoriser dans Supabase :

- Web : `http://localhost:8081`.
- Expo Go : URL du tunnel Expo actuel, avec `/--/reset-password`.
- APK : `cofivoire://reset-password` (à tester).

Le tunnel est temporaire. Si son adresse change, actualiser `ForgotPasswordScreen.js`, les liens autorisés dans `App.js` et les Redirect URLs de Supabase. Pour lancer le tunnel sous Windows :

```powershell
npx.cmd expo start --tunnel ngrok
```

Les résultats sont ceux des tests de développement confirmés par la développeuse. Un audit de sécurité et les tests de production restent nécessaires.

### Gestion des rôles

L'application distingue deux rôles :

| Rôle | Permissions |
|---|---|
| client | Accès à ses propres données |
| admin | Gestion des commandes et réservations |

Les rôles sont enregistrés dans la table `user_roles`.

### Row Level Security (RLS)

La sécurité RLS permet de contrôler l'accès aux données
directement dans PostgreSQL.

Pour les réservations :

- Un client peut consulter ses propres réservations.
- Un client ne peut pas consulter celles des autres clients.
- Un administrateur peut consulter toutes les réservations.
- Un client ne peut pas modifier les statuts via les RPC administratives.

### Fonctions RPC

Les fonctions RPC permettent d'exécuter des opérations
contrôlées dans la base de données.

Fonctions utilisées :

| Fonction | Description |
|---|---|
| is_admin() | Vérifie le rôle administrateur |
| admin_update_order_status() | Modifie le statut d'une commande |
| admin_update_reservation_status() | Modifie le statut d'une réservation |

Les fonctions administratives doivent vérifier les permissions
avant toute modification.

### Statuts des réservations

| Statut | Signification |
|---|---|
| pending | En attente |
| confirmed | Confirmée |
| completed | Terminée |
| cancelled | Annulée |

```mermaid
flowchart TD
    A[En attente] --> B[Confirmée]
    A --> D[Annulée]
    B --> C[Terminée]
    B --> D
```

Une réservation terminée ou annulée ne peut plus
changer de statut via la fonction RPC administrative.

### Supabase Realtime

Supabase Realtime permet d'actualiser automatiquement
la liste des réservations dans l'espace administrateur.

Lorsqu'un client crée une réservation, celle-ci peut
apparaître sans actualisation manuelle de la page.

### Protection des profils utilisateurs

- Chaque utilisateur peut consulter son propre profil.
- Chaque utilisateur peut modifier ses informations.
- Les politiques RLS empêchent l'accès aux profils des autres utilisateurs.
- Les photos sont stockées dans un bucket privé.
- Chaque utilisateur possède son propre dossier de stockage.
- Les URL signées permettent un accès temporaire aux photos.

### Sécurité du mot de passe

- Vérification du mot de passe actuel avec Supabase Auth.
- Nouveau mot de passe de 8 caractères minimum dans le formulaire de modification.
- Confirmation du nouveau mot de passe.
- Aucun mot de passe enregistré dans les logs de diagnostic.

### Gestion des erreurs réseau

- Détection de la connexion Internet avec NetInfo.
- Gestion des erreurs de vérification des droits.
- Bouton « Réessayer » en cas d'erreur.
- Nouvelle tentative de vérification des droits au retour d'Internet.
- Renouvellement automatique des URL signées des photos.

### Protection des informations sensibles

- Le fichier `.env` est exclu du dépôt Git.
- Les clés secrètes ne doivent jamais être intégrées au code.
- Les permissions sont contrôlées côté serveur.
- Les politiques RLS protègent les données personnelles.
- Les actions administratives nécessitent un rôle autorisé.

### Limites actuelles

- La récupération du mot de passe a été testée sur Web et Android (Expo Go).
- La récupération du mot de passe dans la future APK reste à tester.
- Un audit complet de sécurité reste à réaliser.
- Les tests sur iOS restent à effectuer.

## 🧪 Tests de gestion du profil

| Fonctionnalité | Web | Android |
|---|---|---|
| Consultation du profil | ✅ | ✅ |
| Modification des informations | ✅ | ✅ |
| Validation des champs obligatoires | ✅ | ✅ |
| Ajout d'une photo | ✅ | ✅ |
| Remplacement d'une photo | ✅ | ✅ |
| Suppression d'une photo | ✅ | ✅ |
| Modification du mot de passe | À retester | ✅ |
| Connexion avec le nouveau mot de passe | ✅ | ✅ |
| Reconnexion réseau normale | À tester | ✅ |
| Bouton Réessayer après une erreur simulée | ✅ | À tester |

### Tests de sécurité

- Lecture du profil personnel : réussie.
- Modification du profil d'un autre utilisateur : bloquée.
- Lecture de la photo d'un autre utilisateur : bloquée.
- Ajout dans le dossier d'un autre utilisateur : bloqué.
- Modification de la photo d'un autre utilisateur : bloquée.
- Suppression de la photo d'un autre utilisateur : bloquée.

### Tests restants

- Compatibilité iOS.
- Version Android APK.
- Récupération automatique après une panne réseau.
- Audit complet de sécurité.

Les résultats correspondent aux tests réalisés
dans l'environnement de développement.

## 🚀 Installation et configuration

### 1. Prérequis

Avant de commencer, installer :

- Node.js (version LTS compatible avec Expo)
- npm
- Git
- Visual Studio Code
- Expo Go sur Android ou iOS
- Un compte Supabase

### 2. Cloner le dépôt GitHub

```bash
git clone https://github.com/CarlaDub/CoF-Ivoire-App.git
cd CoF-Ivoire-App
```

Si le dépôt est privé, un accès GitHub autorisé est nécessaire.

### 3. Installer les dépendances

```bash
npm install
```

### 4. Configurer Supabase

Créer un fichier `.env` à la racine du projet.

```env
EXPO_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=votre-cle-publique
```

Remplacer les valeurs par les informations du projet Supabase.

Ne jamais publier le fichier `.env` sur GitHub.

Ne jamais utiliser une clé `service_role` ou une clé
secrète Supabase dans l'application mobile.

### 5. Lancer l'application

```bash
npx expo start
```

Sous Windows PowerShell, si nécessaire :

```powershell
npx.cmd expo start
```

### 6. Lancer la version Web

```bash
npx expo start --web
```

Sous Windows PowerShell :

```powershell
npx.cmd expo start --web
```

### 7. Lancer la version Android

- Installer Expo Go sur le téléphone.
- Connecter le téléphone et l'ordinateur au même Wi-Fi.
- Scanner le QR code affiché dans le terminal.
- Attendre le chargement de l'application.

### 8. Lancer la version iOS

- Installer Expo Go sur l'iPhone.
- Scanner le QR code avec l'appareil photo.
- Ouvrir l'application dans Expo Go.

La compatibilité iOS reste à tester.

### Important

Le fonctionnement complet de l'application nécessite
une base Supabase configurée avec les tables,
les politiques RLS et les fonctions RPC du projet.

## 📸 Captures d'écran

### 💻 Version Web

**Page d'accueil · Inscription**

<p align="center">
  <img src="docs/screenshots/web/home.png" alt="Page d'accueil" width="48%">
  <img src="docs/screenshots/web/register.png" alt="Inscription" width="48%">
</p>

**Connexion · Menu du restaurant**

<p align="center">
  <img src="docs/screenshots/web/login.png" alt="Connexion" width="48%">
  <img src="docs/screenshots/web/menu.png" alt="Menu du restaurant" width="48%">
</p>

**Détails d'un plat · Panier**

<p align="center">
  <img src="docs/screenshots/web/item-details.png" alt="Détails d'un plat" width="48%">
  <img src="docs/screenshots/web/cart.png" alt="Panier" width="48%">
</p>

**Commandes · Réservation**

<p align="center">
  <img src="docs/screenshots/web/orders.png" alt="Commandes" width="48%">
  <img src="docs/screenshots/web/reservation.png" alt="Réservation" width="48%">
</p>

**Profil · Tableau de bord administrateur**

<p align="center">
  <img src="docs/screenshots/web/profile.png" alt="Profil" width="48%">
  <img src="docs/screenshots/web/admin-dashboard.png" alt="Tableau de bord administrateur" width="48%">
</p>

**Gestion des commandes · Gestion des réservations**

<p align="center">
  <img src="docs/screenshots/web/admin-orders.png" alt="Gestion des commandes" width="48%">
  <img src="docs/screenshots/web/admin-reservations.png" alt="Gestion des réservations" width="48%">
</p>

**Modification du profil · Modification du mot de passe**

<p align="center">
  <img src="docs/screenshots/web/profile2.png" alt="Profil" width="48%">
  <img src="docs/screenshots/web/profile-edit.png" alt="Modification du profil" width="48%">
  <img src="docs/screenshots/web/change-password.png" alt="Modification du mot de passe" width="48%">
</p>

### 📱 Version Android

**Page d'accueil · Inscription · Connexion · Menu du restaurant**

<p align="center">
  <img src="docs/screenshots/android/home.png" alt="Page d'accueil" width="23%">
  <img src="docs/screenshots/android/register.png" alt="Inscription" width="23%">
  <img src="docs/screenshots/android/login.png" alt="Connexion" width="23%">
  <img src="docs/screenshots/android/menu.png" alt="Menu du restaurant" width="23%">
</p>

**Détails d'un plat · Panier · Commandes · Réservation**

<p align="center">
  <img src="docs/screenshots/android/item-details.png" alt="Détails d'un plat" width="23%">
  <img src="docs/screenshots/android/cart.png" alt="Panier" width="23%">
  <img src="docs/screenshots/android/orders.png" alt="Commandes" width="23%">
  <img src="docs/screenshots/android/reservation.png" alt="Réservation" width="23%">
</p>

**Profil · Tableau de bord administrateur · Gestion des commandes · Gestion des réservations**

<p align="center">
  <img src="docs/screenshots/android/profile.png" alt="Profil" width="23%">
  <img src="docs/screenshots/android/admin-dashboard.png" alt="Tableau de bord administrateur" width="23%">
  <img src="docs/screenshots/android/admin-orders.png" alt="Gestion des commandes" width="23%">
  <img src="docs/screenshots/android/admin-reservations.png" alt="Gestion des réservations" width="23%">
</p>

**Modification du profil · Modification du mot de passe**

<p align="center">
  <img src="docs/screenshots/android/profile2.png" alt="Profil" width="23%">
  <img src="docs/screenshots/android/profile-edit.png" alt="Modification du profil" width="23%">
  <img src="docs/screenshots/android/change-password.png" alt="Modification du mot de passe" width="23%">
</p>

## 📱 Plateformes

- Android
- Web
- iOS (à tester)

## 🚧 État du projet

Application en cours de développement.

## 👩‍💻 Développeuse

**Carla DUBREUIL**

GitHub : https://github.com/CarlaDub
