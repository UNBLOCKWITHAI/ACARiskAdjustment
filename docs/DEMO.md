# Demo script

Phase 1 is finished when a person can do these 11 steps on a laptop, in this order, without anything breaking. The last story turns them into an automatic test.

**The story:** Dana Lee works in operations at Acme Health, a made-up organization. It is December 14. The November files are due to be submitted on December 18, and only one of three is ready. Dana finds each problem and loads corrected files until all three are ready.

| # | Do this | The audience sees |
| --- | --- | --- |
| 1 | Click “Dana Lee”, then “Reset demo” | “November: 1 of 3 files ready”, with Medical failed and Enrollment overdue |
| 2 | Click the Failed tab, then All | 4 failed files, then all 10 |
| 3 | Open `med_nov_v3.csv` | It stopped at the layout check. `member_id` is missing, and `mbr_id` is there instead. |
| 4 | Click “Preview first 20 rows”, then close it | The rows, with the problem column in red |
| 5 | Scroll to Versions | Three versions and one duplicate, each with what went wrong |
| 6 | Click “Load files”, choose Enrollment and drop in `enroll_nov.csv` | The five steps run, and the file is loaded |
| 7 | Go back to File History | “November: 2 of 3 files ready”, and nothing is overdue |
| 8 | Open `med_nov_v3.csv`, click “Load new version” and drop in `med_nov_v4.csv` | It fails with one error: the service dates are in the wrong format |
| 9 | Click “See what’s wrong”, then “Take this file”. Choose “Wrong type or format” and add a comment | The owner, reason and comment show in File History |
| 10 | Click “Load new version” and drop in `med_nov_v5.csv` | It is loaded. File History shows “November: 3 of 3 files ready” |
| 11 | Open `med_nov_v5.csv` and scroll to Versions | Five versions and one duplicate. The four failed versions now say “Resolved by version 5” |

**The point to make at the end:** the page showed what failed, but a person had to find the cause, write it down and ask for a new file each time. The agentic version takes on that work.

## If something goes wrong

Click “Reset demo” and start again from step 1. The demo needs no internet once it is running.
