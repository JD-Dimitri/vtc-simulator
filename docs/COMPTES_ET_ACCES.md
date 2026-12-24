# Comptes élève et administrateur : spécification

État au 24/12/2026 : **codé et testé, pas encore en ligne**. Serveur PHP sans dépendance dans `serveur/api/`
(MySQL ou SQLite), pages dans `simulateur/src/comptes.js`, mise en ligne dans `deploiement/LISEZ-MOI.txt`.
Choix de PHP simple : il s'installe sur l'hébergement en déposant des fichiers. Un passage à Symfony reste possible.

- Toute connexion : mot de passe, puis code alphanumérique de 8 caractères, 10 minutes, usage unique, 5 essais.
- Inscription et mot de passe oublié : même code. E-mail toujours ; SMS si le service est configuré et le numéro confirmé.
- Le site ne révèle pas si une adresse est inscrite. Mot de passe changé : anciennes sessions fermées.
- La progression n'est copiée en ligne que si l'élève le demande. Le vrai numéro de carte professionnelle n'est jamais envoyé.
- Sans serveur (fichier autonome), les formulaires sont visibles mais inactifs, et la page le dit.

## Droits

| Donnée | Élève concerné | Autre élève | Administrateur | Déconnecté |
|---|---|---|---|---|
| Prénom, adresse e-mail | lecture, modification | refusé | lecture | refusé |
| Cours parcourus, « Compris », jauges | lecture, écriture | refusé | **refusé** | refusé |
| Réponses, scores, examens, notes, travaux, sauvegardes, simulations | lecture, écriture | refusé | **refusé** | refusé |
| Cours, questions, corrections, véhicules, scénarios | lecture | lecture | lecture, écriture | selon la partie publique |

Aucune usurpation de session, aucun export de travaux côté administrateur.

## Règles de réalisation

- L'identité vient de la session, jamais d'un identifiant reçu : `/api/moi/progression`, pas `/api/eleves/{id}/progression`.
- La liste d'administration est une réponse dédiée à deux champs : prénom et e-mail. Pas d'entité complète filtrée à l'écran.
- Droits vérifiés sur chaque accès (voter Symfony), refus par défaut, réponse 404 pour la donnée d'autrui.
- Journaux techniques sans réponses, notes ni travaux.
- Mots de passe hachés, limitation des essais, jeton de récupération à usage unique et de courte durée.
- Import de la progression locale : proposé à la première connexion, jamais fait sans accord ; la copie locale reste.
- Accès techniques à l'hébergement et à la base : limités, nominatifs, documentés. Sans chiffrement côté élève,
  ne pas promettre la confidentialité vis-à-vis de l'hébergeur.

## Tests obligatoires (URL directes et appels API)

1. A lit et modifie ses données. 2. A demande celles de B : refus. 3. L'administrateur reçoit prénom et e-mail,
et la réponse ne contient aucun autre champ. 4. L'administrateur appelle chaque API d'apprentissage : refus.
5. Sans session : refus partout. 6. Les journaux ne contiennent aucune réponse d'élève.

## Décision attendue

Hébergement et nom de domaine ; envoi d'e-mails ; comptes déjà existants à reprendre, s'il y en a.
