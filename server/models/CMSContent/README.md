# CMSContentModel

One revision of a page, news item, announcement or FAQ shown on the public site or in the portals.

## Who uses it and when

- **Communication staff** write and publish it.
- **Visitors, students or staff** read it, depending on `audience`.

## Example

Announcement `registration-open`, revision 2, is `published` for `audience: "students"` from 1 September (`publishAt`) to 20 September (`unpublishAt`). Revision 1, with a wrong date, is `retired`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `slug` | text (lowercased) |  |  | The page's address name, such as `registration-open`. All revisions share it. |
| `revision` | number |  | `1` | Revision number, starting at 1. |
| `kind` | text |  | `page` | Type of content. Intended values: page, announcement, news, faq. Any text is accepted by the schema. |
| `title` | Amharic + English text |  |  | Headline. |
| `body` | Amharic + English text |  |  | Content. |
| `audience` | text |  | `public` | Who may see it. Intended values: public, students, staff, authenticated. Any text is accepted by the schema. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The unit it belongs to, if not the whole university. |
| `mediaAssetIds[]` | list of: text |  |  | Paths of images and files. Text, not ids. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | Approval process, when publishing needs approval. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishAt` | date |  |  | Show from this time. |
| `unpublishAt` | date |  |  | Hide after this time. |
| `publishedBy` | id of [UserModel](../User/README.md) |  |  | Who published it. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `published` → `retired`. To change a published page, create the next revision, publish it, and retire the old one in the same operation.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `slug`, `revision` | **Unique** | A revision number is used once per page. |
| `tenantId`, `audience`, `status`, `publishAt` | Lookup | Newest published content for an audience. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `publishedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Two revisions of one page can both be `published`; nothing prevents it. Retire the old one.
- Clean the `body` before showing it if it can contain HTML.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
