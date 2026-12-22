# OrganizationIntegrationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `secretReference` and `apiKeyHash` are for opposite directions

| Direction | Field | Stored value |
| --- | --- | --- |
| We call them | `secretReference` | A pointer; the secret is fetched from the secrets manager |
| They call us | `apiKeyHash` | A hash; the incoming key is hashed and compared |

Both are hidden from normal queries. Ask for them explicitly: `.select("+apiKeyHash")`.

## 2. A new integration does nothing

The default is `disabled`. If a freshly created integration "does not work", check the status first.

## 3. `expiresAt` does not delete or disable anything

Unlike session models, there is no auto-delete index here. An expired integration still says `active`, so check the date as well.
