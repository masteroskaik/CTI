# Guide de déploiement

Ce guide met en ligne le backend sur **Neon + Render + GitHub Actions**, le valide **sans interface**, puis publie le frontend sur **Vercel** une fois le backend validé. Les intitulés des sites peuvent évoluer : suivez l'intention de chaque étape.

> **Dépôt privé recommandé.** Il contient l'historique du code, et la sauvegarde hebdomadaire produit des exports de la base. Sur le plan GitHub gratuit, les dépôts privés disposent de 2 000 minutes d'Actions par mois, largement suffisantes pour ce projet.

## Phase 0 : préparation

1. Ouvrir un terminal **à la racine du projet** (le dossier qui contient `backend/`, `frontend/` et `render.yaml`).
2. Installer Git (https://git-scm.com/downloads) ; vérifier : `git --version`.
3. Créer les comptes : GitHub, Neon (https://neon.tech), Render (https://render.com ; connexion possible avec GitHub).
4. Créer les clés d'API (gratuites) : NVD, abuse.ch, AbuseIPDB, AlienVault OTX (puis s'abonner à des *pulses*), Groq, Mistral.

## Phase 1 : GitHub

1. Créer un dépôt **privé** `cti-platform` sur https://github.com/new (sans README, sans .gitignore, sans licence).
2. Vérifier qu'aucun secret ne sera publié :

```bash
git init
git check-ignore .env      # doit afficher : .env
git add .
git status                 # aucun fichier .env ne doit apparaître
```

3. Envoyer le code :

```bash
git commit -m "Plateforme CTI"
git branch -M main
git remote add origin https://github.com/TON_COMPTE/cti-platform.git
git push -u origin main
```

## Phase 2 : Neon (base de données)

1. Créer un projet `cti-platform`, dans la région la plus proche.
2. Copier la chaîne de connexion `postgresql://...` (« Connection details »). **Ne jamais la publier.**
3. Noter la version de PostgreSQL (16 ou 17).
4. Si la connexion échoue plus tard, retirer le paramètre `channel_binding=require` de la chaîne.

## Phase 3 : secrets GitHub

Dépôt → *Settings* → *Secrets and variables* → *Actions*.

- **Secrets** : `DATABASE_URL` (chaîne Neon), `NVD_API_KEY`, `ABUSECH_AUTH_KEY`, `ABUSEIPDB_API_KEY`, `OTX_API_KEY`, `MISTRAL_API_KEY`.
- **Variable** : `PG_VERSION` (version de Neon, par exemple `17`), utilisée par la sauvegarde.

## Phase 4 : Render (backend)

1. *New* → *Blueprint* → autoriser l'accès au dépôt privé → choisir `cti-platform`.
2. Renseigner les variables :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | chaîne Neon |
| `CORS_ORIGINS` | `http://localhost:5173` (provisoire) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | identifiants de l'administrateur (10 caractères minimum) |
| `NVD_API_KEY`, `ABUSECH_AUTH_KEY`, `ABUSEIPDB_API_KEY`, `OTX_API_KEY`, `GROQ_API_KEY`, `MISTRAL_API_KEY` | clés d'API |

`JWT_SECRET` est généré automatiquement. **Laisser `DEMO_PASSWORD` vide** : sinon des comptes de test aux adresses connues seraient créés.

3. Lancer le déploiement et suivre l'onglet **Logs**.
4. Pour les tests de la phase 6, passer `ENABLE_DOCS` à `true`.
5. Vérifier `https://<service>.onrender.com/health/db` : `"status":"ok"`, extensions `vector` et `pg_trgm`, `"migrations_applied":4`.

## Phase 5 : premières données

GitHub → *Actions* → workflow **Collecte CTI** → *Run workflow* : une fois avec `all`, une fois avec `mitre_attack`. Les sources dont la clé est absente sont signalées « ignorée » : comportement normal.

## Phase 6 : valider le backend (sans interface)

Ouvrir `https://<service>.onrender.com/docs`.

1. `POST /auth/login`, copier `access_token`, cliquer sur **Authorize** et le coller.
2. `GET /sources`, `GET /stats/overview`, `GET /vulnerabilities`, `GET /iocs` : les données collectées.
3. `POST /demo/load` puis `GET /alerts` : alertes avec score et recommandations.
4. `GET /graph/search?q=CVE-2021-44228`, `GET /stix/export`, `POST /reports` avec `{"kind":"synthese"}`.
5. `POST /assistant/reindex`, puis `POST /assistant/ask` avec `{"question":"Que sait-on de CVE-2021-44228 ?"}`.
6. `GET /audit-logs` : les actions précédentes y sont tracées.

## Phase 7 : frontend (si, et seulement si, la phase 6 est validée)

1. Vercel (https://vercel.com) : importer le dépôt, *Root Directory* = `frontend`, variable `VITE_API_URL` = adresse du service Render (sans « / » final).
2. Sur Render, mettre l'adresse Vercel dans `CORS_ORIGINS` (sans « / » final) et redéployer.

## Phase 8 : finition

1. Sur Render, remettre `ENABLE_DOCS` à `false`.
2. Créer les autres comptes (CTI, SOC, RSSI) depuis la page **Utilisateurs**.
3. Lancer une fois le workflow **Sauvegarde de la base**.
4. Réaliser l'évaluation de l'assistant (`python -m app.rag.evaluate`), l'essai TheHive (`infra/docker-compose.thehive.yml`) et les captures d'écran du rapport.

## En cas de problème

| Où regarder | Quoi |
|---|---|
| Render → *Logs* | Démarrage, erreurs détaillées du serveur |
| GitHub → *Actions* | Collectes planifiées, tests de l'intégration continue |
| Application → *Sources et collectes* | Historique et erreurs de chaque collecte |
| Application → *Journal d'audit* | Qui a fait quoi |
