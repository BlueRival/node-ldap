# ldap

ldap is an open-source npm package: an LDAP client and server for Node.js. Its home page is
https://bluerival.com/oss/ldap.

- Every 0.x version is the code of an ldapjs version, published again. The 0.x code gets no more releases and no
  fixes: never change `lib/`, `test/`, `test-integration/`, `examples/` or `docs/`.
- Build and test: there is no build. The release check's tests run with `node --test .github/release-check/release-check.test.mjs`.
- Pull requests: one GitHub issue, one branch, one pull request with `Closes #<number>`. Fill in every section of
  `.github/PULL_REQUEST_TEMPLATE.md`, including the `change_scope:` line. `CONTRIBUTING.md` has the rules.
- `.agents/` holds the procedures for maintaining the project. Read `.agents/index.md` first.
