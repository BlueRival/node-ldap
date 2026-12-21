## Answer LDAP requests

The server accepts a bind as `cn=root` with the password secret and refuses any other password. A search under `o=example` returns one entry when the search filter matches it.

```javascript Example of an LDAP server
const ldap = require('ldap');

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
