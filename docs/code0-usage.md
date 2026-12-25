# Code0 usage

I used the Code0 VS Code extension for focused tasks, one or two files at a time, and checked its output.

## Task 1: Understanding role checks
- **File:** `server/src/modules/complaint/complaint.service.js`
- **What I asked:** "Explain the role checks in this file in a short table. Don't change any code."
- **How it helped:** Summarised who can assign, edit and change the status of complaints.
- **What I verified:** Ran `npm test`, which includes checks that a member cannot assign complaints and can edit their own only while it is open. All tests passed.
- **Corrections to its answer:** It said other services reuse `getMembership`, but they query `Membership` directly. It also described member access to the members list as a missing check; in this app that is intentional.
- **Outcome:** No code changed.

## Task 2: Validating the category filter
- **File:** `server/src/modules/complaint/complaint.service.js`
- **What I asked:** "In getComplaints only, return 400 for an invalid category, like the status and priority checks. Show only the changed lines."
- **How it helped:** Added a check that rejects categories outside the allowed list.
- **What I verified:** Ran `npm test` (all tests passed) and checked that the app still worked.
- **Outcome:** Kept the validation Code0 added.

## Task 3: Testing pagination
- **File:** `server/tests/complaint/workflow.test.js`
- **What I asked:** "Add one test that creates 12 complaints, requests limit=10&page=2 and expects 2 results and a total of 12. Return only the new test."
- **How it helped:** Wrote a test for the second page of results.
- **What I verified:** Running the test showed 3 results instead of 2. `setup()` already creates one complaint, so there were 13, not 12.
- **Outcome:** Changed the loop from 12 to 11 and all tests passed.