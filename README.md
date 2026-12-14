# I-Speak

Application Android d'apprentissage de langues : gratuite, sans pub, hors ligne, sans compte.
Répétition espacée (FSRS), rappel actif, phrases en contexte. Première langue : l'italien (pour francophones).

> État : jalon 2 (session complète : révisions, nouveautés, 5 types d'exercices, audio, écoute finale, mots retenus), avec un petit pack de test de 24 mots / 26 phrases.

## Version web (développement rapide)

L'appli tourne aussi dans un navigateur (SQLite WebAssembly sauvegardé dans IndexedDB, voix du navigateur) :

```bash
npm install
npm run web          # serveur de développement, ouvre http://localhost:8081
npm run build:web    # export statique dans dist/ (servi sous /I-Speak)
```

Chaque push sur la branche par défaut publie la version web sur GitHub Pages : `https://yourfrost.github.io/I-Speak/`
(réglage à faire une fois : _Settings → Pages → Source : GitHub Actions_).
Limites du web : pas de notifications, voix selon le navigateur (Chrome/Edge conseillés), pas de clé de signature.
Vérification automatisée en navigateur : `tools/web-check/` (Playwright).

## Développement

```bash
npm install
npm test          # tests unitaires (correction des réponses, planification FSRS)
npm run typecheck
npm run lint
```

## Générer l'APK (GitHub Actions)

Le workflow **Build APK** se lance à la demande (_Actions → Build APK → Run workflow_) ou sur un tag `v*` (`.github/workflows/build-apk.yml`) : tests, puis APK en artefact
(onglet _Actions_ → run → _Artifacts_ → `i-speak-apk`). Sans clé de release, l'APK est signé avec la clé debug
(suffisant pour tester). Pour que les mises à jour s'installent par-dessus sans perdre les données, créer une clé **une fois** :

```bash
keytool -genkeypair -v -keystore release.keystore -alias ispeak -keyalg RSA -keysize 2048 -validity 36500
base64 -w0 release.keystore   # à coller dans le secret ANDROID_KEYSTORE_BASE64
```

Secrets GitHub à créer : `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` (même mot de passe pour le magasin et la clé), `ANDROID_KEY_ALIAS` (`ispeak`).
**Sauvegarde `release.keystore` : si tu le perds, il faudra désinstaller l'appli (donc perdre les données non exportées) pour installer une nouvelle version.**

## Checklist de test sur téléphone — jalon 1

1. Installer l'APK (autoriser « sources inconnues »), ouvrir l'appli : l'accueil affiche « 0 révision due ».
2. « Commencer la session » : 5 nouvelles phrases, chacune montrée puis interrogée (traduction fr → it au clavier).
3. Tester : bonne réponse en minuscules et sans ponctuation (acceptée) ; accent oublié (« Correct, attention à l'accent ») ; mauvaise réponse (diff en rouge + bonne réponse, la phrase revient en fin de session).
4. Terminer la session, quitter complètement l'appli, la relancer : les phrases réussies ne sont plus proposées comme nouvelles ; elles deviendront dues dans quelques jours.
5. Les données sont dans SQLite local : rien ne part sur Internet.

## Architecture (résumé)

- `src/engine/` : moteur indépendant de la langue (correction, FSRS, sélection des phrases, exercices).
- `src/packs/` : format de pack, validation, installation en base. `packs/` : les packs embarqués.
- `src/db/` : SQLite (migrations versionnées). Les tests utilisent `node:sqlite` en mémoire, sans téléphone.
- `app/` : écrans (Expo Router).

## Checklist de test sur téléphone — jalon 2

1. Accueil : « 0 mot retenu », bouton « Commencer la session ». Si le téléphone n'a pas de voix italienne, un encadré orange propose de l'installer.
2. Première session : chaque nouvelle phrase est lue à voix haute automatiquement ; boutons « Écouter » et « Lentement ».
3. Les jours suivants (ou après avoir laissé passer l'échéance) les révisions alternent : phrase à trou, dictée (le texte n'est pas affiché), shadowing (répète à voix haute puis « À revoir / Bien / Facile »), traduction.
4. En fin de session : une courte écoute de phrases déjà vues (texte masqué par défaut), puis l'écran de fin.
5. Un mot devient « retenu » quand sa stabilité FSRS atteint 21 jours : au début le compteur reste à 0, c'est normal.

L'APK ne cible que les téléphones 64 bits ARM (tous les modèles récents) pour compiler plus vite.

## Récupérer l'APK

1. GitHub → onglet **Actions** → workflow **Build APK** → ouvrir le dernier run **réussi** (coche verte).
2. En bas de la page : section **Artifacts** → télécharger `i-speak-apk` (zip contenant `app-release.apk`).
3. Si un run est annulé ou si « Re-run » n'est pas proposé, il suffit d'un nouveau push sur la branche : le workflow se relance seul.
