#!/usr/bin/env bash
set -uo pipefail

FRONTEND_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_ROOT="${BACKEND_ROOT:-"${FRONTEND_ROOT}/../../k_kart_microservices"}"
FAILED_STEPS=()

run_step() {
  local label="$1"
  shift
  printf '\n==> %s\n' "$label"
  if "$@"; then
    printf 'PASS: %s\n' "$label"
  else
    local result=$?
    printf 'FAIL: %s (exit %s)\n' "$label" "$result"
    FAILED_STEPS+=("$label")
  fi
}

run_module_tests() {
  local module="$1"
  local directory="${BACKEND_ROOT}/${module}"
  if [[ ! -x "${directory}/mvnw" ]]; then
    printf 'FAIL: %s Maven wrapper not found at %s\n' "$module" "$directory"
    FAILED_STEPS+=("${module} Maven tests")
    return 0
  fi
  if [[ "$module" == "discovery-server" ]]; then
    (cd "$directory" && ./mvnw -B -Dstyle.color=never test)
  else
    (cd "$directory" && ./mvnw -B -Dstyle.color=never -Deureka.client.enabled=false -Dspring.cloud.discovery.enabled=false test)
  fi
}

cd "$FRONTEND_ROOT" || exit 2
run_step "Frontend component tests" npm test
run_step "Frontend lint" npm run lint
run_step "Frontend TypeScript check" npm run typecheck
run_step "Frontend production build" npm run build

for module in discovery-server api-gateway user-service product-service cart-service order-service; do
  run_step "Backend tests: ${module}" run_module_tests "$module"
done

printf '\n'
if ((${#FAILED_STEPS[@]})); then
  printf 'FAILED CHECKS (%s):\n' "${#FAILED_STEPS[@]}"
  printf ' - %s\n' "${FAILED_STEPS[@]}"
  exit 1
fi

printf 'All project checks passed.\n'
