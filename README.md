# I-Speak

Application Android d'apprentissage de langues : gratuite, sans pub, hors ligne, sans compte.
Répétition espacée (FSRS), rappel actif, phrases en contexte. Première langue : l'italien (pour francophones).

> État : v2 — parcours en chapitres, quiz de niveau, deux langues (italien, anglais pour francophones).
> Chaque pack : ~320 mots, 650 phrases (Tatoeba), 9 chapitres, 1 leçon de prononciation, 10 notes de grammaire, 12 faux amis, 8 dialogues, 40 questions de quiz.
> Le contenu rédigé n'a pas été relu par un humain : voir `docs/RELECTURE.md`.

## Ce que fait l'appli

- **Onboarding** : langue, objectif (voyage, conversation, lecture/films, travail), niveau, temps quotidien. Le niveau se règle de trois façons : débutant complet, **quiz de niveau** (12 ou 20 épreuves : vocabulaire, grammaire, lecture, écoute ; adaptatif ; résultat A1 à B2) ou choix manuel.
- **Parcours en 9 chapitres** (sons et premiers mots → vocabulaire de base → grammaire de base → premières phrases → vie quotidienne → conversation → voyage → passé → lecture). Chaque chapitre = un bloc de mots par ordre de fréquence + leçons, notes de grammaire et dialogues. Un chapitre est validé quand 80 % de ses mots sont acquis (au moins une phrase réussie) et ouvre le suivant ; on peut « ouvrir quand même » un chapitre verrouillé. Le niveau du quiz fait démarrer plus loin (les mots des chapitres sautés sont marqués connus).
- **Session du jour** : révisions dues, puis nouvelles phrases du chapitre en cours (i+1), puis courte écoute. « Étudier ce chapitre » lance une session sur un chapitre précis. Exercices : découverte, traduction tapée, dictée, texte à trous, shadowing. Correction tolérante (casse, ponctuation, accents signalés sans pénalité).
- Une seule mesure de progrès globale : « mots retenus » ; progression par chapitre. Export/import de la progression, rappel quotidien (Android), thème clair/sombre.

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

## Ajouter une langue (sans toucher au code)

1. Produire `packs/xx.pack.json` au format décrit dans `docs/PACK_FORMAT.md` (le validateur `src/packs/validate.ts` vérifie tout).
2. L'ajouter à la liste de `packs/index.ts`.
3. L'onboarding la propose ; la progression est stockée séparément par langue.

Les packs it et en sont générés par `tools/pack-it/` (Python, hors appli) à partir de Tatoeba et d'une liste de fréquence ;
la configuration de chaque langue est dans `tools/pack-it/langs/<code>/` (gloses, thèmes, chapitres, contenu, quiz, rapport, crédits). Pour régénérer :

```bash
cd tools/pack-it && python3 -m venv .venv && .venv/bin/pip install simplemma
# placer dans data/ : <iso>_sentences_detailed.tsv.bz2 (ita, eng), fra_sentences.tsv.bz2, <iso>-fra_links.tsv.bz2 (downloads.tatoeba.org/exports/per_language/…)
# et it_50k.txt / en_50k.txt (hermitdave/FrequencyWords, content/2018)
.venv/bin/python -I make_placement.py            # banques de quiz
.venv/bin/python -I build_pack.py --lang it --words 330 --sentences 650
.venv/bin/python -I build_pack.py --lang en --words 330 --sentences 650
```

## Qualité et accessibilité

- Tests : moteur (FSRS, correction, sélection), base SQLite (natif et sql.js), écrans via le routeur, contrastes WCAG AA des thèmes, extensibilité (pack factice), performance sur le pack complet.
- Polices : tailles relatives au réglage système, cibles tactiles ≥ 48 dp, libellés d'accessibilité sur les boutons.
- Données : tout reste sur l'appareil. Licences et auteurs : écran « À propos » + `tools/pack-it/CREDITS.md`.

## À vérifier uniquement sur téléphone (APK)

Voix italienne réellement installée (et bandeau d'installation de voix), notification quotidienne, partage du fichier d'export, installation de l'APK par-dessus une version précédente.
