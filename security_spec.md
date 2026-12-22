# Security Specification - First Royal International School

## Data Invariants
1. Only Admins can modify core data (Students, Subjects, Classes, Staff).
2. Teachers can only enter grades for subjects they are assigned to.
3. Teachers can only enter grades for sections they are assigned to.
4. Grades must be within valid session and term.
5. Score values must be between 0 and 100.
6. Identity spoofing is prevented by binding staffId to the auth UID.

## The Dirty Dozen Payloads
1. **P1 (Identity Spoofing):** Non-admin trying to create an admin staff profile.
2. **P2 (Privilege Escalation):** Teacher trying to update their own role to 'admin'.
3. **P3 (Orphaned Write):** Creating a grade set for a non-existent subject.
4. **P4 (Cross-Subject Write):** Teacher trying to write grades for a subject NOT in their `assignedSubjects`.
5. **P5 (Cross-Section Write):** Teacher trying to write grades for a class section NOT in their `assignedSections`.
6. **P6 (Data Corruption):** Setting a score to 150 (exceeding 100).
7. **P7 (Data Corruption):** Setting a score to a negative value.
8. **P8 (Shadow Write):** Adding extra hidden fields to a student document.
9. **P9 (Unauthorized Delete):** Teacher trying to delete a student record.
10. **P10 (Unauthorized Read):** Non-authenticated user trying to read the staff list.
11. **P11 (Session Interruption):** Modifying an inactive session.
12. **P12 (Path Injection):** Passing a malicious string as a document ID.

## The Fortress Strategy (firestore.rules)
- **Master Gate:** All sub-resource access (Grades) validates against the parent (Subject, Class) via `get()`.
- **Identity Integrity:** All writes verify `request.auth.uid`.
- **Validation Blueprints:** `isValidStaff`, `isValidStudent`, `isValidGradeSet` ensure schema strictness.
- **Action-Based Updates:** Differentiate between "Modify Scores" and "Update Details".
