# LearningSpaceModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `campusId` and `organizationUnitId`

Both point to OrganizationUnit. The first is **where** it is (Main Campus), the second **whose** it is (Mechanical Department).

## 2. `bookable` and `status`

An active room can still be not bookable, such as a dean's meeting room. To plan a class you need `status: "active"` **and** `bookable: "yes"`.

## 3. Two capacities

A hall with 200 seats may hold only 100 in an exam.
