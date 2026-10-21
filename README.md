# Save the Date

Page de save-the-date avec formulaire (prénom, nom, adresse) qui enregistre chaque réponse dans l'onglet **Adresses** de ce Google Sheet :
https://docs.google.com/spreadsheets/d/1vrFNd6zZqQL9kyXAw8L2Cdg5pxzwTR7StB8tse-6FSI/edit

## Configuration (à faire une seule fois)

### 1. Créer le script Google Apps Script

1. Ouvrez le Google Sheet ci-dessus et mettez à jour la ligne d'en-tête de l'onglet **Adresses** (ordre libre) :
   `Prénom et nom | Email | Rue et numéro | Code postal | Ville | Pays`
2. Menu **Extensions > Apps Script**.
3. Supprimez le contenu par défaut et collez-y le contenu du fichier [google-apps-script/Code.gs](google-apps-script/Code.gs) de ce projet.
4. Enregistrez le projet (Ctrl+S / Cmd+S).

### 2. Déployer comme application web

1. Bouton **Déployer > Nouveau déploiement**.
2. Type : **Application Web**.
3. "Exécuter en tant que" : **Moi** (votre compte Google).
4. "Qui a accès" : **Tout le monde** (nécessaire pour que le site public puisse envoyer les données).
5. Cliquez sur **Déployer**, puis autorisez l'accès quand Google le demande (normal : c'est votre propre script sur votre propre Sheet).
6. Copiez l'URL qui se termine par `/exec`.

Si vous modifiez `Code.gs` plus tard, il faudra créer un nouveau déploiement (ou gérer les déploiements existants) pour que les changements soient pris en compte.

### 3. Connecter le site au script

1. Copiez `.env.example` en `.env`.
2. Collez l'URL `/exec` copiée à l'étape précédente dans `VITE_GOOGLE_SCRIPT_URL`.
3. Lancez `npm run dev`.

## Personnaliser le contenu

Modifiez les constantes dans [src/constants/wedding.ts](src/constants/wedding.ts) : `COUPLE_NAMES`, `WEDDING_DATE`, `WEDDING_LOCATION`.

## L'expérience

Le site est un parcours en 2 écrans (`src/scenes/`), piloté par `src/App.tsx` :

1. **Enveloppe** (`EnvelopeScene`) : enveloppe fermée ; au clic, enveloppe ouverte avec la lettre et le photomaton glissés dedans. Un lien mène au compte à rebours.
2. **Compte à rebours** (`CountdownScene`) : noms, date, compte à rebours, liens d'agenda et formulaire d'adresse (on y défile). Un lien « Revoir l'enveloppe » ramène à l'écran 1.

## Visuels

Tous les visuels sont listés dans [src/assets/wedding/index.ts](src/assets/wedding/index.ts) et stockés dans `public/assets/wedding/`. Pour remplacer un visuel, **déposez le nouveau fichier au même chemin** (ou changez le `src` dans `index.ts`).

Les 4 calques de l'enveloppe ouverte (`envelope-back.png`, `photobooth.png`, `letter.png`, `envelope-front.png`) doivent être des PNG transparents exportés sur le **même plan de travail** (mêmes dimensions) : ils sont simplement superposés, et la boîte prend automatiquement leurs proportions.

## Développement

```bash
npm install
npm run dev
```
