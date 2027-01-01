import { enrollmentRows, medicalRows, pharmacyRows } from "../lib/data/rows";
import { expect, test, vi } from "vitest";
import { previewRows, getCounts, getFile, getFiles, getNovemberSummary, getRequiredColumns, getVersions, versions } from "../lib/data";
import { derive } from "../lib/data/derive";
import type { Entry } from "../lib/data";

test("all ten files match the starting history", async () => {
  const files = await getFiles();
  const dana = "Dana Lee", sam = "Sam Ortiz";
  expect(files.map(f => [f.name, f.type, f.month, f.received, f.uploader,
    f.version ?? f.duplicateOf ?? null, f.result, f.line, f.matched, f.errors?.length ?? 0])).toEqual([
    ["enroll_nov", "Enrollment", "November", null, null, null, "Overdue", "7 days late", null, 0],
    ["med_nov_v3.csv", "Medical", "November", "2026-12-14T14:05", dana, 3, "Failed", "In review, Dana Lee", 11, 2],
    ["med_nov_fix2.csv", "Medical", "November", "2026-12-11T09:12", sam, 2, "Not processed", "", null, 0],
    ["med_nov_fix.csv", "Medical", "November", "2026-12-10T16:40", dana, 2, "Failed", "Replaced by v3", 9, 4],
    ["rx_nov.csv", "Pharmacy", "November", "2026-12-07T09:02", dana, 1, "Loaded", "18,204 records", 11, 0],
    ["med_nov.csv", "Medical", "November", "2026-12-07T08:47", dana, 1, "Failed", "Replaced by v2", 11, 3],
    ["rx_oct_v2.csv", "Pharmacy", "October", "2026-11-09T10:30", dana, 2, "Loaded", "17,956 records", 11, 0],
    ["rx_oct.csv", "Pharmacy", "October", "2026-11-06T15:18", dana, 1, "Failed", "Resolved by v2", 11, 1],
    ["med_oct.csv", "Medical", "October", "2026-11-05T11:20", sam, 1, "Loaded", "42,611 records", 12, 0],
    ["enroll_oct.csv", "Enrollment", "October", "2026-11-04T08:15", dana, 1, "Loaded", "9,340 records", 7, 0],
  ]);
  expect(files.map(f => f.steps.map(s => s.slice(11) || s))).toEqual([
    Array(5).fill("Waiting"),
    ["14:05","14:05","14:06","Failed","Skipped"],
    ["09:12","09:12","Skipped","Skipped","Skipped"],
    ["16:40","16:40","16:41","Failed","Skipped"],
    ["09:02","09:02","09:03","09:03","09:04"],
    ["08:47","08:47","Failed","Failed","Skipped"],
    ["10:30","10:30","10:31","10:31","10:32"],
    ["15:18","15:18","Failed","15:19","Skipped"],
    ["11:20","11:20","11:21","11:21","11:22"],
    ["08:15","08:15","08:16","08:16","08:17"],
  ]);
  expect(files.flatMap(f => f.review ? [[f.review.owner, f.review.reason,
    f.review.comment.author, f.review.comment.at, f.review.comment.text]] : [])).toEqual([
    [dana,"Column renamed",dana,"2026-12-14T14:31","Now mbr_id. Looks like the same IDs. Checking with IT."],
    [null,"Sent by mistake",sam,"2026-12-11T09:20","Ignore this one."],
    [dana,"Wrong type or format",dana,"2026-12-10T17:05","Complete now. ID column still wrong, and amounts have $ signs."],
    [dana,"Cut off or incomplete",dana,"2026-12-07T09:15","Export stopped partway. Asked IT to rerun."],
    [dana,"Cut off or incomplete",dana,"2026-11-06T15:40","Upload dropped. Sending again."],
  ]);
  expect(files[1].review?.takenAt).toBe("2026-12-14T14:20");
  expect(files[3].errors?.map(e => e.column)).toEqual(["member_id","mbr_id","billed_amount","paid_amount"]);
  expect(await getFile("med_nov.csv")).toEqual(files[5]);
  expect(await getFile("missing")).toBeUndefined();
  expect(await getVersions("Medical","November")).toEqual([files[1],files[2],files[3],files[5]]);
});

test("starting counts, schemas and November summary", async () => {
  expect(await getCounts()).toEqual({ all: 10, failed: 4, overdue: 1, loaded: 4, notProcessed: 1, reviews: 1, schedule: 1 });
  expect(await getNovemberSummary()).toMatchObject({
    ready: 1, total: 3, daysLeft: 4,
    boxes: [
      { first: "Version 3 stopped at the layout check", second: "In review with Dana Lee" },
      { first: "18,204 records", second: "Loaded Dec 7, first version" },
      { first: "Expected Dec 7, 5:00 PM", second: "Nothing received, 7 days late" },
    ],
  });
  expect(await getRequiredColumns("Medical")).toHaveLength(12);
  expect(await getRequiredColumns("Pharmacy")).toHaveLength(11);
  expect(await getRequiredColumns("Enrollment")).toHaveLength(7);
});

test("duplicates leave the latest failure open and v5 resolves all failures", () => {
  const base: Entry = { name: "copy", type: "Medical", month: "November", received: "2026-12-14T16:10", uploader: "Dana Lee" };
  const failures = [1,2,3,4].map(version => ({ ...base, version, name: "v" + version, failed: [4] }));
  const group = [...failures, { ...base, duplicateOf: 4 }];
  expect(derive(group)[1]).toMatchObject({ name: "v4", line: "Needs review" });
  const resolved = derive([...group, { ...base, name: "v5", version: 5, records: 1 }]);
  expect(resolved.slice(2).map(f => f.line)).toEqual(Array(4).fill("Resolved by v5"));
});

const snapshot = () => Promise.all([getFiles(), getNovemberSummary(), getCounts()]);
test("computer clock does not affect data", async () => {
  const before = await snapshot();
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date("2040-03-01T00:00Z"));
    expect(await snapshot()).toEqual(before);
  } finally {
    vi.useRealTimers();
  }
});

test("dates and results agree across time zones", async () => {
  const original = process.env.TZ;
  const expected = await snapshot();
  try {
    for (const [zone, offset] of [["UTC", 0], ["America/Los_Angeles", 480], ["Asia/Tokyo", -540]] as const) {
      process.env.TZ = zone;
      expect(new Date("2026-12-14T16:10Z").getTimezoneOffset()).toBe(offset);
      expect(await snapshot()).toEqual(expected);
    }
  } finally {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

const checked = (expected: string, check = "Match", actual = expected) => ({ expected, actual, check });

test("column checks follow schema order for all starting files", async () => {
  const files = await getFiles();
  const medical = [checked("claim_id"), checked("member_id", "Not found", ""),
    checked("", "Not expected", "mbr_id"), checked("service_date")];
  const wrong = "Wrong type. Needs a number, found $125.00";
  const ids = [...medical, checked("paid_amount")];
  expect(files.filter(f => f.result === "Failed").map(f => [f.name, f.expectedCount, f.columnChecks])).toEqual([
    ["med_nov_v3.csv", 12, ids],
    ["med_nov_fix.csv", 12, [...medical, checked("billed_amount", wrong), checked("paid_amount", wrong)]],
    ["med_nov.csv", 12, ids],
    ["rx_oct.csv", 11, ["claim_id", "member_id", "fill_date", "paid_amount"].map(name => checked(name))],
  ]);
  expect(files.filter(f => f.result !== "Failed").map(f => f.columnChecks)).toEqual([[], [], [], [], [], []]);
});

test("version 4 has only a service date format error", () => {
  const message = "Wrong format. Needs YYYY-MM-DD, found 14/11/2026";
  const [file] = derive([{ name: "med_nov_v4.csv", type: "Medical", month: "November", version: 4,
    received: "2026-12-14T16:10", uploader: "Dana Lee", failed: [4], errors: [{ column: "service_date", message }] }]);
  expect(file.columnChecks).toEqual([checked("claim_id"), checked("member_id"),
    checked("service_date", message), checked("paid_amount")]);
});

test("versions matches getVersions in file order for every type and month", async () => {
  const files = await getFiles();
  for (const type of ["Medical", "Pharmacy", "Enrollment"] as const) {
    for (const month of ["October", "November"] as const) {
      expect(versions(files, type, month)).toEqual(await getVersions(type, month));
    }
  }
});

test("preview rows for every failed file", async () => {
  const medical = "claim_id mbr_id provider_npi service_date service_end_date place_of_service procedure_code diagnosis_code_1 diagnosis_code_2 claim_type billed_amount paid_amount".split(" ");
  const pharmacy = "claim_id member_id pharmacy_npi prescriber_npi ndc fill_date refill_number days_supply quantity billed_amount paid_amount".split(" ");
  for (const [name, names, errors, source] of [
    ["med_nov_v3.csv", medical, ["mbr_id"], medicalRows],
    ["med_nov_fix.csv", medical, ["mbr_id", "billed_amount", "paid_amount"], medicalRows],
    ["med_nov.csv", medical, ["mbr_id"], medicalRows],
    ["rx_oct.csv", pharmacy, [], pharmacyRows],
  ] as const) {
    const preview = previewRows((await getFile(name))!);
    expect(preview.names).toEqual(names);
    expect(preview.errorColumns).toEqual(errors);
    expect(preview.rows).toHaveLength(20);
    preview.rows.forEach((row, i) => {
      expect(row).toHaveLength(names.length);
      expect(row).toEqual(source[i].map((value, j) =>
        name === "med_nov_fix.csv" && j >= 10 ? "$" + value : value));
    });
  }
});

test("all loaded previews match their schemas and contain 20 valid rows", async () => {
  for (const [name, source] of [
    ["rx_oct_v2.csv", pharmacyRows], ["rx_nov.csv", pharmacyRows],
    ["med_oct.csv", medicalRows], ["enroll_oct.csv", enrollmentRows],
  ] as const) {
    const file = (await getFile(name))!;
    const { names, rows, errorColumns } = previewRows(file);
    const schema = await getRequiredColumns(file.type);
    expect(names).toEqual(schema.map(column => column.name));
    expect(errorColumns).toEqual([]);
    expect(rows).toHaveLength(20);
    rows.forEach((row, i) => {
      expect(row).toHaveLength(names.length);
      const expected = [...source[i]];
      if (name === "med_oct.csv") {
        expected[0] = "C2610" + expected[0].slice(5);
        for (const j of [3, 4]) expected[j] = "2026-10-" + expected[j].slice(-2);
      }
      if (name === "rx_nov.csv") {
        expected[0] = "R2611" + expected[0].slice(5);
        expected[5] = "2026-11-" + (expected[5].endsWith("31") ? "30" : expected[5].slice(-2));
      }
      expect(row).toEqual(expected);
      schema.forEach(({ rule }, j) => {
        if (rule.startsWith("Date")) expect(new Date(row[j]).toISOString().slice(0, 10)).toBe(row[j]);
      });
    });
  }
});
