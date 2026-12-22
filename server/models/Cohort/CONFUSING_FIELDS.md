# CohortModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. The dates are the admission period

They say when these students were **admitted**, not how long they study. The 2026 cohort's `endDate` is weeks later, not years.

## 2. Cohort, class group and class are different

A student stays in one cohort for the whole program. StudentClassGroup (Section A) is made for each term and may mix cohorts.

## 3. The admission date is not copied from here

Each student's own date is in `StudentProgramEnrollment.admissionDate`.
