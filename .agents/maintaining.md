# Maintaining

## Bugs and features in the 0.x code

The 0.x code gets no fixes and no features. Record a reported bug as an issue of type Bug, say on it that the 0.x
versions get no fixes, and close it. A feature request for the 0.x code is closed the same way.

## A Node.js line

The 0.x versions are not tested or changed for new Node.js lines.

## Repository files

Documentation, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, the templates in `.github/`, `site/`, and
the release workflow may change:

1. Open an issue, or take an open one.
2. Branch from `main`, make the change, and run the tests of what changed (`node --test .github/release-check/release-check.test.mjs`
   for the release check).
3. Open a pull request with `Closes #<number>` and every section of the template filled in.
