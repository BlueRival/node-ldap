# ldap

[![CI](https://github.com/BlueRival/node-ldap/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BlueRival/node-ldap/actions/workflows/ci.yml)
[![Security](https://github.com/BlueRival/node-ldap/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/BlueRival/node-ldap/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/node-ldap/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/node-ldap)
[![npm](https://img.shields.io/npm/v/ldap)](https://www.npmjs.com/package/ldap)
[![Socket Badge](https://badge.socket.dev/npm/package/ldap)](https://badge.socket.dev/npm/package/ldap)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

LDAP for Node.js.

## Version 0 is ending

- Version 0.41.0 is the last 0.x release. There will be no more 0.x releases and no fixes to them.
- Version 1.0.0 is coming soon. It is a rebuild in TypeScript, with a new API: a client, a server, and a generator of typed interfaces for a directory you do not own.
- Code written for 0.x will not work with 1.0.0 unchanged.

## What the 0.x versions are

Every 0.x version is the code of a version of ldapjs (https://github.com/ldapjs/node-ldapjs), published again under a new number. ldapjs is archived and no longer maintained. The 0.x versions are experimental: they are kept for people who still use them, and any of them may break code written for another.

The ldap number is `0.<10 x (ldapjs major + 1) + ldapjs minor>.<ldapjs patch>`. Version 0.41.0 is the code of ldapjs 3.0.7 with this README.

| ldap | ldapjs |
|---|---|
| 0.11.0 | 0.1.0 |
| 0.11.1 | 0.1.1 |
| 0.11.2 | 0.1.2 |
| 0.11.3 | 0.1.3 |
| 0.11.4 | 0.1.4 |
| 0.11.5 | 0.1.5 |
| 0.11.6 | 0.1.6 |
| 0.11.7 | 0.1.7 |
| 0.11.8 | 0.1.8 |
| 0.11.9 | 0.1.9 |
| 0.12.0 | 0.2.0 |
| 0.12.1 | 0.2.1 |
| 0.12.2 | 0.2.2 |
| 0.12.3 | 0.2.3 |
| 0.12.4 | 0.2.4 |
| 0.12.5 | 0.2.5 |
| 0.12.6 | 0.2.6 |
| 0.12.7 | 0.2.7 |
| 0.12.8 | 0.2.8 |
| 0.13.0 | 0.3.0 |
| 0.13.1 | 0.3.1 |
| 0.13.2 | 0.3.2 |
| 0.13.3 | 0.3.3 |
| 0.13.4 | 0.3.4 |
| 0.13.5 | 0.3.5 |
| 0.13.6 | 0.3.6 |
| 0.14.0 | 0.4.0 |
| 0.14.1 | 0.4.1 |
| 0.14.2 | 0.4.2 |
| 0.14.3 | 0.4.3 |
| 0.14.4 | 0.4.4 |
| 0.14.5 | 0.4.5 |
| 0.14.6 | 0.4.6 |
| 0.14.7 | 0.4.7 |
| 0.14.8 | 0.4.8 |
| 0.15.0 | 0.5.0 |
| 0.15.1 | 0.5.1 |
| 0.15.2 | 0.5.2 |
| 0.15.3 | 0.5.3 |
| 0.15.4 | 0.5.4 |
| 0.15.5 | 0.5.5 |
| 0.15.6 | 0.5.6 |
| 0.15.7 | 0.5.7 |
| 0.15.8 | 0.5.8 |
| 0.16.0 | 0.6.0 |
| 0.16.1 | 0.6.1 |
| 0.16.2 | 0.6.2 |
| 0.16.3 | 0.6.3 |
| 0.17.0 | 0.7.0 |
| 0.17.1 | 0.7.1 |
| 0.18.0 | 0.8.0 |
| 0.20.0 | 1.0.0 |
| 0.20.1 | 1.0.1 |
| 0.20.2 | 1.0.2 |
| 0.30.0-pre.1 | 2.0.0-pre.1 |
| 0.30.0-pre.2 | 2.0.0-pre.2 |
| 0.30.0-pre.3 | 2.0.0-pre.3 |
| 0.30.0-pre.4 | 2.0.0-pre.4 |
| 0.30.0-pre.5 | 2.0.0-pre.5 |
| 0.30.0 | 2.0.0 |
| 0.31.0 | 2.1.0 |
| 0.31.1 | 2.1.1 |
| 0.32.0 | 2.2.0 |
| 0.32.1 | 2.2.1 |
| 0.32.2 | 2.2.2 |
| 0.32.3 | 2.2.3 |
| 0.32.4 | 2.2.4 |
| 0.33.0 | 2.3.0 |
| 0.33.1 | 2.3.1 |
| 0.33.2 | 2.3.2 |
| 0.33.3 | 2.3.3 |
| 0.40.0 | 3.0.0 |
| 0.40.1 | 3.0.1 |
| 0.40.2 | 3.0.2 |
| 0.40.3 | 3.0.3 |
| 0.40.4 | 3.0.4 |
| 0.40.5 | 3.0.5 |
| 0.40.6 | 3.0.6 |
| 0.40.7 | 3.0.7 |

## Links

- Home page: https://bluerival.com/oss/ldap
- Source: https://github.com/BlueRival/node-ldap
- Issues: https://github.com/BlueRival/node-ldap/issues

## License

MIT. The 0.x code is copyright its ldapjs authors; see LICENSE.
