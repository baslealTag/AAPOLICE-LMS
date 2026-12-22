# NotificationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. The recipient is a membership

Not a User. Someone who belongs to two universities gets each university's messages separately.

## 2. One message, two channels

In-app and email are two Notification records. Include the channel in the key, or the second is rejected as a duplicate.

## 3. `sent` does not mean read

`sentAt` is when we sent it. `readAt` is when the person opened it, which normally only in-app messages can tell us.

## 4. Title and body may be missing

Unlike most names in this project, neither language is required here. Fall back to the other language when one is empty.
