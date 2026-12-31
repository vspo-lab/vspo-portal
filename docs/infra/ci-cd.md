# Review and release

Open pull requests against `develop`. Run the [local checks](../../README.md#checks)
and review changes before pushing. When dependencies change, run `pnpm install`
at the root and include the updated lockfile. Verify a frozen install.

[Pull request checks](../../.github/workflows/pr-check.yaml) run with read-only permissions and require no secrets from
contributors. Inspect the job summaries and artifacts. Apply fixes locally.
A maintainer reviews the current head and merges after the checks pass.

For a release, open a pull request from `develop` into `main`. Review the
commit range, [build outputs](cloudflare-workers.md) and browser checks.
A maintainer approves and merges the release manually.
