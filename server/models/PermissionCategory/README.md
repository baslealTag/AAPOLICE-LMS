# PermissionCategoryModel

A heading that groups permissions on the administration screen, such as Registration, Grades or Users.

## Who uses it and when

- **Super admin** maintains the short list.
- **Group and staff access screens** use it to show permissions under headings.

## Example

Category "Registration" contains `approve_registration` and `view_registration`. Each Permission points to its category; the category holds no list.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Heading text. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `name.en` | **Unique** | Each English heading exists once. |
| `name.am` | **Unique** | Each Amharic heading exists once. |
| `createdAt`, `_id` | Lookup | Stable newest-first listing. |

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PermissionModel](../Permission/README.md) | `category` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Do not delete a category that permissions still use; `category` is required on Permission.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
