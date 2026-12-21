## Overview {#points}

### Who it is for

Node.js code that reads from or writes to an LDAP directory, such as OpenLDAP or Active Directory, and code that answers LDAP requests itself.

### Client

createClient connects to an LDAP server. The client binds, searches, adds, modifies, renames, compares and deletes entries.

### Server

createServer answers LDAP requests with handlers you write, the way a web framework answers routes. Your handlers decide what every request returns.

### The ldapjs code

Each 0.x version is the code of one ldapjs version, published again under a new number. 0.41.0 is the code of ldapjs 3.0.7. ldapjs is archived and no longer maintained.

### What comes next

0.41.0 is the last 0.x release, and the 0.x code gets no fixes. Version 1.0.0 is planned: a rebuild in TypeScript with a new API. Code written for 0.x will not work with it unchanged.
