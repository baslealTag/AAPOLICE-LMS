# NotificationModel

One message to one member of a university, sent in the app, by email or by SMS, with its delivery status.

## Who uses it and when

- **Services** create it when something happens, such as an approval.
- **A sending job** picks up queued messages.
- **The member** reads it in their notification list.

## Example

```js
{ recipientMembershipId: abebeAtAastu, channel: "in_app",
  title: { en: "Add/drop approved", am: "ማስተካከያው ጸድቋል" }, body: { en: "MATH201 was added.", am: "MATH201 ተጨምሯል።" },
  idempotencyKey: "add-drop:665f…:approved:in_app", status: "sent" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `recipientMembershipId` | id of [TenantMembershipModel](../TenantMembership/README.md) |  |  | The member who receives it. |
| `title` | Amharic + English text |  |  | Short headline. |
| `body` | Amharic + English text |  |  | Message text. |
| `channel` | text |  | `in_app` | How it is sent. Intended values: in_app, email, sms. Any text is accepted by the schema. |
| `idempotencyKey` | text |  |  | Key that stops the same event from notifying twice. |
| `status` | `queued` \| `sent` \| `failed` \| `cancelled` |  | `queued` | See Lifecycle. |
| `attempts` | number |  | `0` | How often sending was tried. |
| `scheduledAt` | date |  | now | Do not send before this time. |
| `sentAt` | date |  |  | When it was sent. |
| `readAt` | date |  |  | When the member opened it. Empty means unread. |
| `errorCode` | text |  |  | Reason the last attempt failed. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`queued` → `sent`, `failed` or `cancelled`. A job may retry a failed message and raise `attempts`. Being read is not a status; it is `readAt`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `idempotencyKey` | **Unique** | One notification per key. The key is effectively **mandatory**: without it, only the first notification in a university can be saved. |
| `tenantId`, `recipientMembershipId`, `readAt`, `createdAt` | Lookup | A member's unread and recent messages. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `recipientMembershipId` | [TenantMembershipModel](../TenantMembership/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Build `idempotencyKey` from the event, the record and the channel.
- For email and SMS, find the address through membership → User → Person at sending time.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
