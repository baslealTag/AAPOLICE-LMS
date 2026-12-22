# RegistrationCampaignModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `purpose` appears twice

The campaign's purpose says **who**: new or continuing students. The window's purpose says **what** they can do in that period.

## 2. A published campaign can still be closed to students

Between windows nothing is open. Test the window: `opensAt <= now && now < closesAt`.

## 3. The three review modes

| Mode | Who reviews Hana's request |
| --- | --- |
| `direct` | the offices in the route |
| `balanced_groups` | the next team in turn: A, B, C, A … |
| `assigned_advisor` | her advisor, from StudentAdvisingAssignment |

With 30 requests and three teams, each team gets 10. It balances the number of requests, not the work in them.

## 4. Two kinds of approval

`approvalWorkflowDefinitionId` on the campaign: may we publish? `workflowDefinitionId` inside a window or team: may this student register?

## 5. Three ids without a `ref`

Other models store `campaignWindowId` and `reviewGroupId`. They are items inside this document:
```js
const win = campaign.windows.id(campaignWindowId);
const team = win.reviewAssignment.groups.id(reviewGroupId);
```

## 6. Review groups are not permission groups

`groups[]` are teams for sharing work. The Group model is about permissions and is unrelated.

## 7. Never set `nextSequenceNumber` yourself

Two requests at once could go to the same team. Only the routing service changes it.
