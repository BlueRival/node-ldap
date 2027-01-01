# Releasing

- There are no more 0.x releases. Version 0.41.0 is the last one.
- How a release works: a tag `v<version>` on a commit whose `package.json` has that version starts
  `.github/workflows/release.yml`. Its first job, `release-check`, passes only the merge commit of a pull request into
  `main` (or `main_v<major>`). Then it publishes the package to npm through trusted publishing, with provenance, and
  makes a GitHub release whose notes are the body of the tagged commit's message.
- Only the release bot can create, move or delete a `v*` tag (ruleset `release tags`). An admin cannot.
- `.github/workflows/tag.yml` makes the tag as the release bot, when `main` moves to a version in `package.json` that has no
  tag yet. The merge commit's body becomes the release notes, so a release is merged with its change log as the body:
  `gh pr merge <number> --merge --body-file <file>`.
- A change to the release check comes with its tests: `node --test .github/release-check/release-check.test.mjs`.
- The 80 tags v0.11.0 to v0.41.0 were pushed by hand before the release check and the tag ruleset existed. Each
  release commit has its ldapjs commit as second parent, and its message names the ldapjs version and links.
- This repository was made again on 2026-12-26, because the first one used git's SHA-256 commit ids, which several tools
  cannot read (#66). The first one is archived as https://github.com/BlueRival/node-ldap-bak and keeps the pull requests
  up to #72. The files, authors, dates and messages of every commit and tag are the same in both.
  - The npm provenance of the 0.x versions names commit ids of the first repository. Look them up in `node-ldap-bak`.
  - npm ties a trusted publisher to the repository itself, not to its name
    (https://docs.npmjs.com/trusted-publishers). Before the next release, a maintainer of the npm package removes the
    trusted publisher of `ldap` and creates it again with the same values.
