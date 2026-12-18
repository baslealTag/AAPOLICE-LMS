# OrganizationIntegrationModel: fields that might confuse you

A connection from a tenant to an external system, with its credentials reference and allowed permissions.

## 1. `secretReference` / `apiKeyHash`

Hidden. The real secret is in a secrets manager; only a pointer or hash is stored.

## 2. `permissionIds`

What the integration may do.

## 3. `disabled` default

A new integration does nothing until activated.
