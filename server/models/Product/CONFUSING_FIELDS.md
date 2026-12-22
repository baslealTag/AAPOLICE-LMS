# ProductModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Should I use this for fees or books?

No. Fees are in FeeScheduleVersion and StudentInvoice, and course materials in CourseLearningMaterial.

## 2. No `tenantId`

Products are shared by the whole platform, unlike almost everything else.

## 3. `isActive` is true/false

Other models use a `status` text or `yes`/`no`.
