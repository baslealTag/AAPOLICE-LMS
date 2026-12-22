# StudentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why is there no status here?

Hana may have left her BSc and still be active in her MBA. One status could not describe both, so status is on each StudentProgramEnrollment.

## 2. `studentId` or `enrollmentId`: which do other models use?

Things about the person use the Student (course attempts, student number). Things about one program use the enrollment (term registration, standing, graduation). With two programs, mixing them up gives wrong credits.

## 3. Two profile pictures

Person and Student each have `profilePictureAssetId`. The Student's is the photo for this university, such as the ID card photo; the Person's is general.
