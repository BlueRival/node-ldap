# Contributing

## What this repository holds today

Every 0.x version of ldap is the code of an ldapjs version (https://github.com/ldapjs/node-ldapjs), published again
under a new number. Version 0.41.0 is the last 0.x release: the 0.x code gets no more releases and no fixes. A pull
request that changes the 0.x code (`lib/`, `test/`, `test-integration/`, `examples/`, `docs/`) is closed.

Changes to the repository itself (documentation, these files, the release workflow, the `site/` folder) are welcome.

## Issues first

Every change starts as a GitHub issue: a bug, a feature, or a task. Say what is wrong or wanted, where, and what done
looks like. A security problem is reported privately, as `SECURITY.md` says.

## Build and test

- Node.js 26 for development (`.nvmrc`).
- The 0.x code has ldapjs's own tests in `test/` and `test-integration/`, written for tap. The package has no
  scripts, and nothing in this repository runs those tests.
- The release check has its own tests: `node --test .github/release-check/release-check.test.mjs`.

## Opening a pull request

- Branch from `main`, one branch and one pull request per issue. The description says `Closes #<number>`.
- Fill in every section of the pull request template, in order: What changes, Checked, Change log, Change scope.
- Change log: one item per thing a user would notice. A change with nothing for users has one item that starts with
  `Internal:`. Nobody edits a change log file by hand.
- Change scope: exactly one line, `change_scope: revision`, `minor` or `major`. `revision` is a fix, or a change users
  do not notice; `minor` is a new feature that keeps existing code working; `major` is a change that can break
  existing code.
- Anyone may open and review a pull request. Only an admin of the BlueRival organization decides what merges into
  `main`, and the maintainers team reviews every change (`.github/CODEOWNERS`).

## Releases

A version is released by its tag `v<version>`. The release workflow publishes only a tag on the merge commit of a
pull request into `main`, and only the release bot can create a `v*` tag.
