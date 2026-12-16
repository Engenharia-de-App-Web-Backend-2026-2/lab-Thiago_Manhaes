#!/usr/bin/env bash

declare -A requisicoes_por_servidor
declare -A nomes_por_hostname
servidores=(backend1 backend2 backend3)
compose_file="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/docker-compose.yml"
total=0
sem_servidor=0

# O whoami retorna o hostname do contêiner, que pode ser um ID do Docker.
for servidor in "${servidores[@]}"; do
    requisicoes_por_servidor[$servidor]=0
    container_id=$(docker compose -f "$compose_file" ps -q "$servidor") || exit 1
    if [[ -z "$container_id" ]]; then
        printf 'O serviço %s não está em execução.\n' "$servidor" >&2
        exit 1
    fi
    hostname=$(docker inspect --format '{{.Config.Hostname}}' "$container_id") || exit 1
    nomes_por_hostname[$hostname]=$servidor
done

for i in {1..5}; do
    ((total += 1))
    if ! resposta=$(curl -sS -f -i http://localhost:8081); then
        ((sem_servidor += 1))
        continue
    fi

    printf '%s\n' "$resposta"
    hostname=$(printf '%s\n' "$resposta" | awk '/^Hostname:/ { sub(/\r$/, "", $2); print $2; exit }')

    if [[ -z "$hostname" ]]; then
        ((sem_servidor += 1))
        continue
    fi

    servidor=${nomes_por_hostname[$hostname]:-}
    if [[ -z "$servidor" ]]; then
        ((sem_servidor += 1))
        continue
    fi
    ((requisicoes_por_servidor[$servidor] += 1))
done

printf '\nForam feitas %d requisições' "$total"
for servidor in "${servidores[@]}"; do
    printf ', %d para %s' "${requisicoes_por_servidor[$servidor]}" "$servidor"
done
if ((sem_servidor > 0)); then
    printf ', %d sem servidor identificado (falha ou Hostname desconhecido)' "$sem_servidor"
fi
printf '.\n'
