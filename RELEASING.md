# Releasing

Releases are automated with semantic-release on pushes to `main`.
Nothing is published by hand. Before the first publish, Lewis must do
these 3 steps once:

1. Create an npm account (or log in) and reserve the name:
   `npm view holded-sdk` should return 404 until the first release.
2. In npm, open the `holded-sdk` package settings and add this GitHub
   repository (`lewisdonovan/holded-sdk`) as a **trusted publisher**
   (OIDC), with the workflow `.github/workflows/release.yml`. This lets
   GitHub Actions publish without a stored npm token.
3. Merge the first PR into `main`. semantic-release runs, cuts the
   first version (1.0.0 for a `feat:` commit, or 0.1.0 for `fix:`),
   publishes to npm with provenance, and creates a GitHub release.

After that, releases follow conventional commits: `fix:` -> patch,
`feat:` -> minor, `feat!:` or `BREAKING CHANGE:` -> major. If the
trusted-publisher setup is not possible, add an `NPM_TOKEN` secret
instead; the workflow already passes it to semantic-release.
