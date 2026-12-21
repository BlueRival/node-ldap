# ldap

<img src="https://bluerival.com/oss/ldap/_assets/_mascot/icon_center_300.png" alt="The ldap golden retriever" width="180" align="right">

[![CI](https://github.com/BlueRival/node-ldap/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BlueRival/node-ldap/actions/workflows/ci.yml)
[![Security](https://github.com/BlueRival/node-ldap/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/BlueRival/node-ldap/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/BlueRival/node-ldap/badge)](https://scorecard.dev/viewer/?uri=github.com/BlueRival/node-ldap)
[![npm](https://img.shields.io/npm/v/ldap)](https://www.npmjs.com/package/ldap)
[![Socket Badge](https://badge.socket.dev/npm/package/ldap)](https://badge.socket.dev/npm/package/ldap)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/BlueRival/node-ldap/blob/main/LICENSE)

**An LDAP client and server for Node.js. Each 0.x version is the code of one ldapjs version, published again under a new number.**

[Documentation and examples](https://bluerival.com/oss/ldap) · [Change log](https://github.com/BlueRival/node-ldap/blob/main/CHANGES.md)

ldap talks to LDAP directories such as OpenLDAP and Active Directory, and lets you write an LDAP server of your own. The 0.x versions are for code that already uses ldapjs (https://github.com/ldapjs/node-ldapjs), which is archived and no longer maintained.

- **Client and server:** one package holds both.
- **ldapjs code:** version 0.41.0 is the code of ldapjs 3.0.7. The table under Versions and Support maps every version.
- **No more fixes:** 0.41.0 is the last 0.x release. The 0.x code gets no fixes and no features.
- **Planned:** version 1.0.0, a rebuild in TypeScript with a new API. Code written for 0.x will not work with it unchanged.
- **Provenance:** every version from 0.11.0 on is published from GitHub Actions with npm provenance.

<br clear="right">

## Install

```sh
npm install ldap
```

ldap 0.41.0 declares Node.js 22 and newer. The 0.x code is not tested on new Node.js lines.

## Quick start

```javascript
const ldap = require('ldap');

const client = ldap.createClient({ url: 'ldap://127.0.0.1:1389' });

client.bind('cn=root', 'secret', (err) => {
  if (err) throw err; // an LDAPError, such as InvalidCredentialsError

  const opts = { scope: 'sub', filter: '(sn=Smith)', attributes: ['cn', 'mail'] };

  client.search('o=example', opts, (err, res) => {
    if (err) throw err;

    res.on('searchEntry', (entry) => {
      console.log(entry.pojo.objectName); // 'cn=John Smith,o=example', once per entry found
    });
    res.on('end', (result) => {
      console.log(result.status); // 0 when the search succeeded
      client.unbind();
    });
  });
});
```

## Functions and classes

| Export | What it does |
| --- | --- |
| [`createClient`](#createclient) | Connects to an LDAP server and returns a `Client`. |
| [`createServer`](#createserver) | Returns a `Server` that answers LDAP requests with your handlers. |
| [`Change`](#change-and-attribute) | One change to an entry, for `modify`. |
| [`Attribute`](#change-and-attribute) | An attribute type and its values. |
| [`parseDN`, `DN`, `RDN`](#parsedn-dn-and-rdn) | Parse and compare entry names. |
| [`parseFilter` and the filter classes](#parsefilter-and-the-filter-classes) | Parse and build search filters. |
| [Controls](#controls) | Paged results, server-side sorting, persistent search and the other request and response controls. |
| [Errors](#errors) | One `LDAPError` subclass for each LDAP result code. |
| [`parseURL`](#parseurl) | Parses an `ldap://` or `ldaps://` address. |
| [Messages and protocol constants](#messages-and-protocol-constants) | The LDAP request and response classes, and the protocol's numeric constants. |

## Usage

```javascript
const ldap = require('ldap');
const { createClient, createServer, Change } = ldap;
```

ldap is a CommonJS package with no types of its own. Every export is a property of the module.

### createClient()

```javascript
const client = ldap.createClient({
  url: ['ldap://127.0.0.1:1389', 'ldap://127.0.0.2:1389'],
  reconnect: true,
});

client.on('connectError', (err) => {
  // the client could not connect
});
```

Returns a `Client` with one method per LDAP operation, each taking a callback: `bind`, `search`, `add`, `compare`, `del`, `modify`, `modifyDN`, `exop`, `starttls` and `unbind`. Use `ldaps://` for TLS from the start, or `starttls` to upgrade a plain connection. Simple bind is the only bind method. The options are `url`, `socketPath`, `log`, `timeout`, `connectTimeout`, `tlsOptions`, `idleTimeout` and `reconnect`.

An operation calls back with an `LDAPError` subclass when the server returns a result code other than success. A search reports connection errors on its `error` event, and its LDAP result code as `status` on its `end` event. Set `paged` in the search options to page through large results. The full API: [docs/client.md](https://github.com/BlueRival/node-ldap/blob/main/docs/client.md).

### createServer()

```javascript
const server = ldap.createServer();

server.bind('cn=root', (req, res, next) => {
  if (req.credentials !== 'secret') return next(new ldap.InvalidCredentialsError());
  res.end();
});

server.search('o=example', (req, res, next) => {
  const entry = { dn: 'o=example', attributes: { objectclass: ['top', 'organization'], o: ['example'] } };
  if (req.filter.matches(entry.attributes)) res.send(entry);
  res.end();
});

server.listen(1389, '127.0.0.1', () => {
  console.log(server.url); // ldap://127.0.0.1:1389
});
```

Returns a `Server`. You add handlers for each operation under a part of the tree, the way a web framework adds routes. Each handler calls `res.end()` to answer with success, or `next()` with an `LDAPError` to answer with that result code. Pass `certificate` and `key` to serve TLS. The server has no directory of its own: your handlers decide what every request returns. The full API: [docs/server.md](https://github.com/BlueRival/node-ldap/blob/main/docs/server.md).

### Change and Attribute

```javascript
const change = new ldap.Change({
  operation: 'add',
  modification: { type: 'pets', values: ['cat', 'dog'] },
});

client.modify('cn=foo, o=example', change, (err) => {
  if (err) throw err;
});
```

A `Change` holds one `operation` (`add`, `delete` or `replace`) and one modification: an attribute type and its values. A `replace` with no values deletes the attribute. `modify` takes one `Change` or an array of them, and the server applies them all to the entry or none. The constructor throws when the modification is not valid.

### parseDN(), DN and RDN

```javascript
const dn = ldap.parseDN('cn=foo+sn=bar, ou=people, o=example');

dn.childOf('ou=people, o=example'); // true
dn.parent().toString(); // 'ou=people,o=example'
```

A DN names an entry, from the entry up to the top of the tree. `parseDN` throws when the string is not a valid DN. The full API: [docs/dn.md](https://github.com/BlueRival/node-ldap/blob/main/docs/dn.md).

### parseFilter() and the filter classes

```javascript
const filter = ldap.parseFilter('(&(employeeType=manager)(l=Seattle))');

filter.matches({ employeeType: 'manager', l: 'Seattle' }); // true
```

`parseFilter` turns a filter string into a tree of filter objects, and throws when the string is not a valid filter. The classes build the same trees by hand: `AndFilter`, `OrFilter`, `NotFilter`, `EqualityFilter`, `PresenceFilter`, `SubstringFilter`, `GreaterThanEqualsFilter`, `LessThanEqualsFilter`, `ApproximateFilter` and `ExtensibleFilter`. The full API: [docs/filters.md](https://github.com/BlueRival/node-ldap/blob/main/docs/filters.md).

### Controls

```javascript
const control = new ldap.ServerSideSortingRequestControl({ value: { attributeType: 'sn' } });

client.search('o=example', { scope: 'sub' }, [control], (err, res) => {
  // entries arrive sorted by sn, when the server supports the control
});
```

A control adds an option to one request or response. Every operation of the client takes an optional array of controls before its callback. The exports include `Control`, `PagedResultsControl`, `ServerSideSortingRequestControl`, `ServerSideSortingResponseControl`, `PersistentSearchControl`, `EntryChangeNotificationControl`, `VirtualListViewRequestControl` and `VirtualListViewResponseControl`. A server that does not support a control returns an error for the request when the control is marked critical, and ignores it when it is not.

### Errors

```javascript
client.bind('cn=root', 'wrong', (err) => {
  err instanceof ldap.InvalidCredentialsError; // true
  err.code; // 49
});
```

Every error extends `LDAPError`, and has `code` (the LDAP result code), `name` and `message`. A server handler passes one to `next()` to answer with its code. The full list: [docs/errors.md](https://github.com/BlueRival/node-ldap/blob/main/docs/errors.md).

### parseURL()

```javascript
const url = ldap.parseURL('ldaps://ldap.example.com:636/o=example');

url.secure; // true
url.hostname; // 'ldap.example.com'
```

`parseURL` throws a `TypeError` when the address is not an `ldap://` or `ldaps://` address.

### Messages and protocol constants

```javascript
ldap.SearchRequest; // the class of a search request
```

The request and response classes (`SearchRequest`, `SearchEntry`, `AddRequest` and the others) and the numeric constants of the protocol are exported for code that builds or reads LDAP messages itself. Most code never needs them.

## Versions and Support

| Version | Branch | What it gets |
| --- | --- | --- |
| 0 | `main` | Nothing. 0.41.0 is the last 0.x release. |

Each ldap version maps to one ldapjs version:

```text
ldap 0.<10 x (ldapjs major + 1) + ldapjs minor>.<ldapjs patch>
```

Version 0.41.0 is the code of ldapjs 3.0.7, with this project's README.

<details>
<summary>Every 0.x version and its ldapjs version</summary>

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

</details>

## Contribute

The 0.x code takes no changes. Changes to the documentation and the repository's files are welcome: see [CONTRIBUTING.md](https://github.com/BlueRival/node-ldap/blob/main/CONTRIBUTING.md).

## Security

Report a vulnerability privately, as [SECURITY.md](https://github.com/BlueRival/node-ldap/blob/main/SECURITY.md) says. The 0.x code gets no fixes.

## License

MIT. The 0.x code is copyright its ldapjs authors: see [LICENSE](https://github.com/BlueRival/node-ldap/blob/main/LICENSE).
