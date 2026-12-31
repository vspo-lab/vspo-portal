#!/bin/sh
set -eu

trivy fs --scanners vuln,secret --include-dev-deps --severity HIGH,CRITICAL --exit-code 1 .
gitleaks git --redact --no-banner .
gitleaks dir --redact --no-banner .
docker run --rm -v "$PWD:/src:ro" -w /src semgrep/semgrep:1.190.0 \
  semgrep scan --metrics=off --error --config p/typescript \
  --config p/github-actions --exclude .agent --exclude node_modules .
