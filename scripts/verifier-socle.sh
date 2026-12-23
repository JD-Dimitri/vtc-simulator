#!/usr/bin/env bash
# Contrôles communs au dépôt : documents requis, secrets, conflits, JSON.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1
erreurs=0
echec() { echo "ÉCHEC : $1"; erreurs=$((erreurs + 1)); }

for f in README.md AGENTS.md BILAN_BASCULE_HORS_LIMITE.md .gitignore; do
  [ -s "$f" ] || echec "$f est absent ou vide"
done

env_suivis=$(git ls-files | grep -E '(^|/)\.env(\..+)?$' | grep -vE '\.env\.(example|test)$')
[ -z "$env_suivis" ] || echec "fichier d'environnement versionné : $env_suivis"

# Seuls les noms de fichiers sont affichés, jamais la valeur trouvée.
motifs='-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{32,}|AIza[0-9A-Za-z_-]{35}'
secrets=$(git grep -lIE -e "$motifs" -- ':!scripts/verifier-socle.sh')
[ -z "$secrets" ] || echec "secret possible dans : $secrets"

conflits=$(git grep -lIE -e '^(<<<<<<<|>>>>>>>) ')
[ -z "$conflits" ] || echec "marqueur de conflit dans : $conflits"

# Les tsconfig acceptent des commentaires : ils ne sont pas du JSON strict.
while IFS= read -r -d '' f; do
  case "$f" in *tsconfig*.json) continue ;; esac
  python3 -I -c 'import json,sys; json.load(open(sys.argv[1], encoding="utf-8"))' "$f" 2>/dev/null \
    || echec "JSON invalide : $f"
done < <(git ls-files -z '*.json')

if [ "$erreurs" -gt 0 ]; then echo "$erreurs erreur(s)"; exit 1; fi
echo "Socle conforme"
