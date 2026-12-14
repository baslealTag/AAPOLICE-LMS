# Controllers

Future academic/registration controllers must follow the saved schema contracts:

- [Batch 1: calendar, courses and curricula](../models/designs/BATCH_01_CONTROLLER_CONTRACTS.md)
- [Batch 2: grading scales and academic policies](../models/designs/BATCH_02_CONTROLLER_CONTRACTS.md)
- [Batch 3: forms, campaigns and reviewer groups](../models/designs/BATCH_03_CONTROLLER_CONTRACTS.md)

These are plans, not implemented endpoints. Batch 3 requires tenant-safe form
validation, exact publication approval, transactional/idempotent team assignment,
authorized atomic task claiming and guarded workflow decisions. Application
subjects/backlog and course registration depend on later model batches.
