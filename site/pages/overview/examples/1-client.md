## Search a directory

The client binds as `cn=root`, then searches under `o=example` for entries whose `sn` is Smith. You get a `searchEntry` event for each match. The `end` event gives you the result code. A code of 0 means the search succeeded.

```javascript Example of an LDAP search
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
