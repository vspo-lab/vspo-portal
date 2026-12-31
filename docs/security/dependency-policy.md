# Dependency security

Renovate targets `develop`. The shared preset holds npm releases for seven
days. Vulnerability alerts bypass that delay and the regular schedule.
Review the advisory, installed version and reachable code paths before
selecting a fix. A maintainer reviews the latest commit and merges manually
after the checks pass. Major changes require approval in the dependency
dashboard.

## Remediation

Prefer a fixed direct dependency. For a transitive dependency, check whether
updating its parent removes the vulnerable version. If necessary, use a
narrow override in [pnpm-workspace.yaml](../../pnpm-workspace.yaml).
Remove it when the parent resolves a safe version on its own. Regenerate
the lockfile with `pnpm install` and verify a frozen install, builds and tests.

Run `pnpm security-scan` from the root with Docker running. This checks
dependencies including development tools with Trivy, scans history and files
with Gitleaks and checks TypeScript and workflows with Semgrep. Report
unresolved findings with evidence of reachability. Never publish a detected
secret. A suppression must document the reason and expire within 90 days.
