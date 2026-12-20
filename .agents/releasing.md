# Releasing

- There are no more 0.x releases. Version 0.41.0 is the last one.
- How a release works: a tag `v<version>` on a commit whose `package.json` has that version starts
  `.github/workflows/release.yml`. Its first job, `release-check`, passes only the merge commit of a pull request into
  `main` (or `main_v<major>`). Then it publishes the package to npm through trusted publishing, with provenance, and
  makes a GitHub release whose notes are the body of the tagged commit's message.
- Only the release bot can create, move or delete a `v*` tag (ruleset `release tags`). An admin cannot.
- A change to the release check comes with its tests: `node --test .github/release-check/release-check.test.mjs`.
- The 80 tags v0.11.0 to v0.41.0 were pushed by hand before the release check and the tag ruleset existed. Each
  release commit has its ldapjs commit as second parent, and its message names the ldapjs version and links.
