# NotificationModel: fields that might confuse you

A message to one tenant member, by in-app, email or SMS, with sending status.

## 1. `recipientMembershipId`

Sent to a membership (user in one tenant), not to a User directly.

## 2. `idempotencyKey`

Stops duplicate notifications for the same event.

## 3. `scheduledAt` / `sentAt` / `readAt`

When to send, when it was sent, when the user opened it.
