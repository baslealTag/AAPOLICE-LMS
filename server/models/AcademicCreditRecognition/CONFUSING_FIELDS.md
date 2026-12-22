# AcademicCreditRecognitionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which `recognitionType`?

| Value | Example |
| --- | --- |
| `external_transfer` | Calculus passed at another university |
| `internal_transfer` | Courses from an earlier program here |
| `prior_learning` | Work experience or a challenge exam |
| `exemption` | The requirement is waived |
| `substitution` | Another course accepted in its place |

## 2. `credits` and `recognizedCredits`

The other university gave 4. Here the course has 3, so 3 are recognized.

## 3. A line's decision and the request's status

An approved request can contain rejected lines. Always check both.

## 4. No CourseResult is created

Sara did not take the course in any section here. Anything that adds up credits must read this model as well as CourseResult.

## 5. `enrollmentId` and `sourceEnrollmentId`

Receives the credits, and gives them.
