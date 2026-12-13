# Scénario de démonstration (soutenance)

Préparation (la veille) : réveiller le backend Render (`/health`), vérifier que `ADMIN_EMAIL` fonctionne, charger le jeu de démonstration
(*Actifs et journaux > Charger*), lancer au moins une fois la collecte CISA KEV et NVD pour montrer de vraies données.
Comptes de démonstration : voir le README (`DEMO_PASSWORD`).

| Critère du TDR | Où le montrer | Ce que le jury doit voir |
|---|---|---|
| 1. Collecte planifiée ou manuelle | *Sources et collectes* : « Lancer la collecte » (CISA KEV), puis l'historique. Onglet *Actions* de GitHub pour la collecte planifiée. | Statut, durée, volumes (nouveaux / mis à jour), erreurs et quota du jour par source. |
| 2. IOC normalisés, dédupliqués, enrichis | *Indicateurs* (ThreatFox/URLhaus) > fiche d'un IOC > « Enrichir ». | Valeur normalisée, source, confiance, expiration ; enrichissement DNS/géolocalisation avec ses limites ; relancer une collecte ne crée pas de doublons. |
| 3. Corrélation et alerte priorisée | *Actifs et journaux* : importer un JSON d'actifs/événements (ou charger la démo) puis « Lancer l'analyse » ; ouvrir *Alertes*. | Une alerte critique pour une CVE exploitée sur un actif, une alerte pour un indicateur vu dans les journaux, avec recommandations Corriger / Bloquer / Investiguer. |
| 4. Score détaillé | Détail d'une alerte, d'une vulnérabilité ou d'un indicateur : tableau « Score de risque ». | Six critères pondérés (total 100), valeur, points et justification en français. |
| 5. Graphe avec statut et justification | Bouton « Voir le graphe » depuis une alerte. | Liens pleins (confirmés) et pointillés (supposés) ; cliquer un nœud affiche la justification de chaque lien. |
| 6. Assistant IA sourcé | *Assistant IA* : poser 3 questions (une CVE connue, un indicateur, une question hors périmètre). Rapport `evaluation-rag.md` généré par `python -m app.rag.evaluate`. | Réponses avec références cliquables ; refus explicite hors périmètre ; rapport de 19 questions de référence. |
| 7. STIX 2.1 et TheHive | *STIX / TAXII* : export puis import ; sur une alerte : « Envoyer à TheHive » ; ouvrir TheHive. | Bundle valide, import avec compteurs, alerte visible dans TheHive avec observables et actions recommandées. |
| 8. RBAC, audit, secrets, tests | Se connecter avec les 4 rôles (menus et droits différents) ; *Journal d'audit* ; `pytest` (CI verte) ; démarrage refusé sans `JWT_SECRET`. | Accès refusé tracé dans l'audit ; aucun secret dans le dépôt ; suite de tests passante. |

Astuce : préparer un second onglet connecté en RSSI pour montrer qu'il peut lire et exporter des rapports, mais pas modifier une alerte.
