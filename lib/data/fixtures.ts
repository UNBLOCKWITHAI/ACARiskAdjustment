import type { Column, Entry, FileType } from "./types";

export const demo = {
  organization: "Acme Health",
  users: [
    { name: "Dana Lee", initials: "DL", role: "Operations" },
    { name: "Sam Ortiz", initials: "SO", role: "Operations" },
  ],
  currentUser: "Dana Lee",
  now: "2026-12-14T16:10",
  deadline: "2026-12-18",
  due: { November: "2026-12-07T17:00", October: "2026-11-09T17:00" },
} as const;

const dana = demo.currentUser;
const sam = demo.users[1].name;
const cutoff = { message: "The file is cut off in the last row." };
const idErrors = [
  { column: "member_id", message: "Not found" },
  { column: "mbr_id", message: "Not expected" },
];
const amountErrors = ["billed_amount", "paid_amount"].map(column => ({
  column, message: "Wrong type. Needs a number, found $125.00",
}));

// In insertion order, so equal timestamps can be ordered last-added first.
export const entries: Entry[] = [
  { name: "enroll_nov", type: "Enrollment", month: "November", received: null, uploader: null },
  { name: "enroll_oct.csv", type: "Enrollment", month: "October", received: "2026-11-04T08:15", uploader: dana, version: 1, records: 9340 },
  { name: "med_oct.csv", type: "Medical", month: "October", received: "2026-11-05T11:20", uploader: sam, version: 1, records: 42611 },
  {
    name: "rx_oct.csv", type: "Pharmacy", month: "October", received: "2026-11-06T15:18", uploader: dana, version: 1,
    failed: [3], errors: [cutoff], note: "Cut off partway.",
    review: { owner: dana, reason: "Cut off or incomplete",
      comment: { author: dana, source: "person", at: "2026-11-06T15:40", text: "Upload dropped. Sending again." } },
  },
  { name: "rx_oct_v2.csv", type: "Pharmacy", month: "October", received: "2026-11-09T10:30", uploader: dana, version: 2, records: 17956 },
  {
    name: "med_nov.csv", type: "Medical", month: "November", received: "2026-12-07T08:47", uploader: dana, version: 1,
    failed: [3, 4], errors: [cutoff, ...idErrors], note: "Cut off partway, and ID column wrong.",
    review: { owner: dana, reason: "Cut off or incomplete",
      comment: { author: dana, source: "person", at: "2026-12-07T09:15", text: "Export stopped partway. Asked IT to rerun." } },
  },
  { name: "rx_nov.csv", type: "Pharmacy", month: "November", received: "2026-12-07T09:02", uploader: dana, version: 1, records: 18204 },
  {
    name: "med_nov_fix.csv", type: "Medical", month: "November", received: "2026-12-10T16:40", uploader: dana, version: 2,
    failed: [4], errors: [...idErrors, ...amountErrors], note: "File complete. ID column wrong, and amounts have $ signs.",
    review: { owner: dana, reason: "Wrong type or format",
      comment: { author: dana, source: "person", at: "2026-12-10T17:05", text: "Complete now. ID column still wrong, and amounts have $ signs." } },
  },
  {
    name: "med_nov_fix2.csv", type: "Medical", month: "November", received: "2026-12-11T09:12", uploader: sam, duplicateOf: 2,
    note: "Sent by mistake.",
    review: { owner: null, reason: "Sent by mistake",
      comment: { author: sam, source: "person", at: "2026-12-11T09:20", text: "Ignore this one." } },
  },
  {
    name: "med_nov_v3.csv", type: "Medical", month: "November", received: "2026-12-14T14:05", uploader: dana, version: 3,
    failed: [4], errors: idErrors, note: "Paid amounts fixed. ID column still wrong.",
    review: { owner: dana, takenAt: "2026-12-14T14:20", reason: "Column renamed",
      comment: { author: dana, source: "person", at: "2026-12-14T14:31", text: "Now mbr_id. Looks like the same IDs. Checking with IT." } },
  },
];

export const columns: Record<FileType, Column[]> = {
  Medical: [
    { name: "claim_id", rule: "Text", key: true },
    { name: "member_id", rule: "Text, 9 characters", key: true },
    { name: "provider_npi", rule: "Text, 10 digits", key: false },
    { name: "service_date", rule: "Date, YYYY-MM-DD", key: true },
    { name: "service_end_date", rule: "Date, YYYY-MM-DD", key: false },
    { name: "place_of_service", rule: "Text, 2 digits", key: false },
    { name: "procedure_code", rule: "Text, 5 characters", key: false },
    { name: "diagnosis_code_1", rule: "Text", key: false },
    { name: "diagnosis_code_2", rule: "Text, can be empty", key: false },
    { name: "claim_type", rule: "Text", key: false },
    { name: "billed_amount", rule: "Number", key: false },
    { name: "paid_amount", rule: "Number", key: true },
  ],
  Pharmacy: [
    { name: "claim_id", rule: "Text", key: true },
    { name: "member_id", rule: "Text, 9 characters", key: true },
    { name: "pharmacy_npi", rule: "Text, 10 digits", key: false },
    { name: "prescriber_npi", rule: "Text, 10 digits", key: false },
    { name: "ndc", rule: "Text, 11 digits", key: false },
    { name: "fill_date", rule: "Date, YYYY-MM-DD", key: true },
    { name: "refill_number", rule: "Number", key: false },
    { name: "days_supply", rule: "Number", key: false },
    { name: "quantity", rule: "Number", key: false },
    { name: "billed_amount", rule: "Number", key: false },
    { name: "paid_amount", rule: "Number", key: true },
  ],
  Enrollment: [
    { name: "member_id", rule: "Text, 9 characters", key: true },
    { name: "first_name", rule: "Text", key: false },
    { name: "last_name", rule: "Text", key: false },
    { name: "birth_date", rule: "Date, YYYY-MM-DD", key: true },
    { name: "plan_id", rule: "Text", key: true },
    { name: "start_date", rule: "Date, YYYY-MM-DD", key: true },
    { name: "end_date", rule: "Date, YYYY-MM-DD", key: false },
  ],
};
