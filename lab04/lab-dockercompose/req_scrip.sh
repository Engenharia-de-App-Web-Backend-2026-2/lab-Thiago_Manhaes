#!/usr/bin/env bash
set -euo pipefail

for i in {1..6}; do
  echo "Requisição $i"
  curl --fail-with-body --silent --show-error http://localhost:8082/api/access
  echo
done
