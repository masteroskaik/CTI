# Mesures de sécurité

- **Secrets** : uniquement dans les variables d'environnement (`.env` ignoré par Git, secrets GitHub/Render/Vercel). Le backend refuse de démarrer sans `JWT_SECRET` d'au moins 32 caractères.
- **Authentification** : mots de passe hachés avec Argon2 ; jeton JWT à durée limitée ; réponse identique pour un compte inconnu ou un mauvais mot de passe ; blocage après 5 échecs en 5 minutes.
- **Autorisations** : 4 rôles contrôlés côté serveur à chaque requête (le rôle est relu en base) ; chaque accès refusé est journalisé.
- **Audit** : connexions, accès refusés, créations/modifications, collectes, imports, exports, rapports, questions à l'assistant.
- **Injection** : requêtes SQL paramétrées ; colonnes de tri en liste blanche ; entrées validées par Pydantic ; l'interface n'affiche jamais de lien non http(s) venant d'une source externe.
- **Assistant IA** : contexte limité à la base ; extraits traités comme des données (balisés, chevrons neutralisés, consignes suspectes retirées) ; citations vérifiées par le serveur ; refus déterministe si aucun extrait pertinent.
- **Imports externes** : bundle STIX validé par la bibliothèque `stix2`, 5 Mo et 2000 objets maximum, motifs complexes ignorés (jamais interprétés).
- **Limitation de débit** : connexion (par couple adresse + e-mail : 5 échecs en 5 minutes ; par adresse seule, tous e-mails confondus : 20 échecs), enrichissement, assistant, rapports, analyse.
- **Surface exposée** : documentation interactive (/docs) désactivée en production sauf `ENABLE_DOCS=true` ; requêtes de plus de 6 Mo refusées.
- **Dépendances** : audit des paquets Python (pip-audit) et du frontend (npm audit) sans vulnérabilité connue ; PyJWT mis à jour en 2.15.1 après la découverte de failles dans l'ancienne version ; analyse statique du code (bandit) : seules des alertes de principe sur du SQL construit à partir de fragments constants, valeurs toujours paramétrées.
- **En-têtes HTTP** : `nosniff`, `X-Frame-Options: DENY`, `no-referrer`, `no-store`, HSTS en production. CORS restreint aux origines déclarées (jamais `*`).
- **Quotas** : compteur de requêtes par source et par jour, collecte bloquée au-delà du quota.
- **Sauvegarde** : workflow hebdomadaire `pg_dump` (artefact conservé 14 jours : garder le dépôt privé) et scripts `scripts/backup.sh` / `restore.sh`.
- **Limites connues** : aucun test d'intrusion réalisé par un tiers ; pas de protection contre le déni de service au-delà de celle de l'hébergeur ; limiteur de débit en mémoire (une seule instance, remis à zéro au redémarrage) ; jeton conservé dans `sessionStorage` (exposé en cas de faille XSS, atténuée par l'échappement React et l'absence de contenu externe injecté) ; pas de double authentification.
