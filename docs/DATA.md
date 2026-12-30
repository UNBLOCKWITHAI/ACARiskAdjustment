# Made-up data

Everything here is invented. Use these exact values, so the screens match the mockups. Never add real names, members or claims.

## Fixed facts

| Fact | Value |
| --- | --- |
| Organization | Acme Health |
| Users | Dana Lee (DL) and Sam Ortiz (SO), both Operations. The demo starts as Dana. |
| Demo clock | December 14, 2026, 4:10 PM |
| November files due | December 7, 2026, 5:00 PM |
| November submission deadline | December 18, 2026 |
| October files due | November 9, 2026, 5:00 PM |

## Files at the start

This is the order in the list. Five steps: Received, Identified, File check, Layout check, Loaded.

| File | Type and month | Received | What it is | Steps | Result | Uploaded by |
| --- | --- | --- | --- | --- | --- | --- |
| `enroll_nov` | Enrollment, Nov | Due Dec 7, 5:00 PM | Expected | None started | Overdue | Nobody |
| `med_nov_v3.csv` | Medical, Nov | Dec 14, 2:05 PM | Revision, v3 | Failed step 4 | Failed | Dana Lee |
| `med_nov_fix2.csv` | Medical, Nov | Dec 11, 9:12 AM | Duplicate of v2 | Stopped at step 2 | Not processed | Sam Ortiz |
| `med_nov_fix.csv` | Medical, Nov | Dec 10, 4:40 PM | Revision, v2 | Failed step 4 | Failed | Dana Lee |
| `rx_nov.csv` | Pharmacy, Nov | Dec 7, 9:02 AM | New, v1 | Done | Loaded, 18,204 records | Dana Lee |
| `med_nov.csv` | Medical, Nov | Dec 7, 8:47 AM | New, v1 | Failed steps 3 and 4 | Failed | Dana Lee |
| `rx_oct_v2.csv` | Pharmacy, Oct | Nov 9, 10:30 AM | Revision, v2 | Done | Loaded, 17,956 records | Dana Lee |
| `rx_oct.csv` | Pharmacy, Oct | Nov 6, 3:18 PM | New, v1 | Failed step 3 | Failed | Dana Lee |
| `med_oct.csv` | Medical, Oct | Nov 5, 11:20 AM | New, v1 | Done | Loaded, 42,611 records | Sam Ortiz |
| `enroll_oct.csv` | Enrollment, Oct | Nov 4, 8:15 AM | New, v1 | Done | Loaded, 9,340 records | Dana Lee |

**Step times.** Received and Identified show the time received. File check and Layout check are one minute later, and Loaded is two minutes later. For files loaded during the demo, every step shows 4:10 PM. A failed step shows “Failed”, and a step that never ran shows “Skipped”. Both checks always run, even if the first one fails.

## Reviews at the start

| File | Owner | Reason | Comment |
| --- | --- | --- | --- |
| `med_nov_v3.csv` | Dana Lee, taken Dec 14, 2:20 PM | Column renamed | Dana Lee, Dec 14, 2:31 PM: “Now mbr_id. Looks like the same IDs. Checking with IT.” |
| `med_nov_fix2.csv` | None | Sent by mistake | Sam Ortiz, Dec 11, 9:20 AM: “Ignore this one.” |
| `med_nov_fix.csv` | Dana Lee | Wrong type or format | Dana Lee, Dec 10, 5:05 PM: “Complete now. ID column still wrong, and amounts have $ signs.” |
| `med_nov.csv` | Dana Lee | Cut off or incomplete | Dana Lee, Dec 7, 9:15 AM: “Export stopped partway. Asked IT to rerun.” |
| `rx_oct.csv` | Dana Lee | Cut off or incomplete | Dana Lee, Nov 6, 3:40 PM: “Upload dropped. Sending again.” |

## Errors

| File | Errors | Columns that match |
| --- | --- | --- |
| `med_nov.csv` | 3: the file is cut off in the last row; `member_id` not found; `mbr_id` not expected | 11 of 12 |
| `med_nov_fix.csv` | 4: `member_id` not found; `mbr_id` not expected; `billed_amount` and `paid_amount` are the wrong type | 9 of 12 |
| `med_nov_v3.csv` | 2: `member_id` not found; `mbr_id` not expected | 11 of 12 |
| `rx_oct.csv` | 1: the file is cut off in the last row | 11 of 11 |
| `med_nov_v4.csv` | 1: `service_date` is in the wrong format | 11 of 12 |

Use this wording in the Check column:

- Match
- Not found
- Not expected
- Wrong type. Needs a number, found $125.00
- Wrong format. Needs YYYY-MM-DD, found 14/11/2026

## Lines in the version list

| File | Line |
| --- | --- |
| `med_nov.csv` | Cut off partway, and ID column wrong. |
| `med_nov_fix.csv` | File complete. ID column wrong, and amounts have $ signs. |
| `med_nov_fix2.csv` | Sent by mistake. |
| `med_nov_v3.csv` | Paid amounts fixed. ID column still wrong. |
| `med_nov_v4.csv` | ID column fixed. Service dates in the wrong format. |
| `rx_oct.csv` | Cut off partway. |
| Every loaded file | Complete, with no errors. |

## Sample files to load

These four CSV files go in `demo-files`, each with a header and 20 made-up rows. The rows must show the problem described, so the preview is honest. Record counts are set here, not counted from the file.

| File | Type and month | What happens |
| --- | --- | --- |
| `enroll_nov.csv` | Enrollment, Nov | New, v1. Loaded, 9,412 records, 7 days late. It replaces the overdue row. |
| `med_nov_v3_copy.csv` | Medical, Nov | Duplicate of v3. Not processed. |
| `med_nov_v4.csv` | Medical, Nov | Revision. Fails step 4 with one error, and needs review. |
| `med_nov_v5.csv` | Medical, Nov | Revision. Loaded, 43,118 records. |

A revision always takes the next free version number. Every file loaded in the demo is received at 4:10 PM by the current user.

## Numbers to expect

The tests use these to check that every part of the page agrees.

| After | Ready | All | Failed | Overdue | Loaded | Not processed | Reviews | Schedule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Start | 1 of 3 | 10 | 4 | 1 | 4 | 1 | 1 | 1 |
| `enroll_nov.csv` | 2 of 3 | 10 | 4 | 0 | 5 | 1 | 1 | None |
| `med_nov_v4.csv` | 2 of 3 | 11 | 5 | 0 | 5 | 1 | 1 | None |
| `med_nov_v5.csv` | 3 of 3 | 12 | 5 | 0 | 6 | 1 | None | None |

## Columns each file needs

Key columns always show in the errors table.

**Medical, 12 columns**

| Column | Rule | Key |
| --- | --- | --- |
| `claim_id` | Text | Yes |
| `member_id` | Text, 9 characters | Yes |
| `provider_npi` | Text, 10 digits |  |
| `service_date` | Date, YYYY-MM-DD | Yes |
| `service_end_date` | Date, YYYY-MM-DD |  |
| `place_of_service` | Text, 2 digits |  |
| `procedure_code` | Text, 5 characters |  |
| `diagnosis_code_1` | Text |  |
| `diagnosis_code_2` | Text, can be empty |  |
| `claim_type` | Text |  |
| `billed_amount` | Number |  |
| `paid_amount` | Number | Yes |

**Pharmacy, 11 columns**

| Column | Rule | Key |
| --- | --- | --- |
| `claim_id` | Text | Yes |
| `member_id` | Text, 9 characters | Yes |
| `pharmacy_npi` | Text, 10 digits |  |
| `prescriber_npi` | Text, 10 digits |  |
| `ndc` | Text, 11 digits |  |
| `fill_date` | Date, YYYY-MM-DD | Yes |
| `refill_number` | Number |  |
| `days_supply` | Number |  |
| `quantity` | Number |  |
| `billed_amount` | Number |  |
| `paid_amount` | Number | Yes |

**Enrollment, 7 columns**

| Column | Rule | Key |
| --- | --- | --- |
| `member_id` | Text, 9 characters | Yes |
| `first_name` | Text |  |
| `last_name` | Text |  |
| `birth_date` | Date, YYYY-MM-DD | Yes |
| `plan_id` | Text | Yes |
| `start_date` | Date, YYYY-MM-DD | Yes |
| `end_date` | Date, YYYY-MM-DD |  |

**Preview rows.** Each file has 20 made-up rows that fit its story: `mbr_id` as the header in versions 1 to 3, and $ signs in the amounts of version 2. Member IDs look like `M00052445`.
