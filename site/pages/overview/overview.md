## Overview {#points}

### When to use the client or server

Use the client when your Node.js app needs to read from or write to an LDAP directory such as OpenLDAP or Active Directory. Use the server when your app needs to answer LDAP requests.

### Client

Call `createClient` to connect to an LDAP server. You can bind to the server, search the directory and add, modify, rename, compare or delete entries.

### Server

Call `createServer` to set up an LDAP server. Then write a handler for each operation, much as you'd write one for a route in a web app. Your handlers decide what the server returns.

### The ldapjs code

The ldapjs project is archived and no longer maintained. Each 0.x release of ldap contains the code from one ldapjs release. For example, ldap 0.41.0 has the same code as ldapjs 3.0.7.

### Support and compatibility

Version 0.41.0 is the last 0.x release. We won't issue fixes for 0.x. We plan to rebuild ldap in TypeScript for version 1.0.0. You'll need to change your 0.x code to use the new API.
